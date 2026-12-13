package com.xingshiqutu.wyyl;

import android.media.AudioFormat;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.nio.ShortBuffer;
import java.util.Locale;

import de.sciss.jump3r.lowlevel.LameEncoder;

/**
 * 本地音频转码：MediaExtractor + MediaCodec 解码为 PCM，
 * 再按目标参数重采样/转声道，最终写成 WAV、MP3 或 M4A。
 *
 * 所有编码都在本机完成，不依赖服务端；输出文件是真实的目标格式，
 * 不是改后缀。
 */
final class AudioTranscoder {
  private static final int BLOCK_FRAMES = 4096;

  interface Progress {
    void onProgress(int percent);
  }

  static final class Options {
    String format = "mp3";
    int sampleRate = 0;
    int bitDepth = 16;
    int bitrate = 320;
    boolean keepParams = false;
  }

  static final class Result {
    String extension;
    String mime;
    long size;
    int sampleRate;
    int channels;
  }

  private AudioTranscoder() {}

  static String normalizeFormat(String value) {
    String format = value == null ? "" : value.trim().toLowerCase(Locale.US);
    if ("wav".equals(format)) return "wav";
    if ("m4a".equals(format) || "aac".equals(format)) return "m4a";
    return "mp3";
  }

  static Result transcode(File source, File target, Options options, Progress progress) throws IOException {
    if (source == null || !source.isFile() || source.length() <= 0) {
      throw new IOException("源音频为空");
    }
    Options opt = options == null ? new Options() : options;
    SourceInfo info = probe(source);
    String format = normalizeFormat(opt.format);

    int sourceRate = info.sampleRate > 0 ? info.sampleRate : 44100;
    int outRate = opt.keepParams || opt.sampleRate <= 0 ? sourceRate : opt.sampleRate;
    if (outRate < 8000) outRate = 8000;
    if (outRate > 48000) outRate = 48000;
    int outChannels = info.channels <= 1 ? 1 : 2;

    int outBits = 16;
    if ("wav".equals(format)) {
      if (opt.keepParams) {
        outBits = info.bits >= 24 ? 24 : 16;
      } else {
        outBits = opt.bitDepth == 24 ? 24 : 16;
      }
    }

    int requestedBitrate = opt.bitrate > 0 ? opt.bitrate : 0;
    int outBitrate;
    if (requestedBitrate <= 0) {
      outBitrate = "m4a".equals(format) ? 256 : 320;
    } else {
      outBitrate = Math.max(64, Math.min(320, requestedBitrate));
    }

    SampleSink sink;
    if ("wav".equals(format)) {
      sink = new WavSink(target, outRate, outChannels, outBits);
    } else if ("m4a".equals(format)) {
      sink = new AacSink(target, outRate, outChannels, outBitrate);
    } else {
      sink = new Mp3Sink(target, outRate, outChannels, outBitrate);
    }

    MediaExtractor extractor = new MediaExtractor();
    MediaCodec decoder = null;
    boolean finished = false;
    try {
      extractor.setDataSource(source.getAbsolutePath());
      int track = -1;
      MediaFormat inputFormat = null;
      for (int i = 0; i < extractor.getTrackCount(); i++) {
        MediaFormat candidate = extractor.getTrackFormat(i);
        String mime = candidate.getString(MediaFormat.KEY_MIME);
        if (mime != null && mime.startsWith("audio/")) {
          track = i;
          inputFormat = candidate;
          break;
        }
      }
      if (track < 0 || inputFormat == null) throw new IOException("源文件不是可解码的音频");

      extractor.selectTrack(track);
      String mime = inputFormat.getString(MediaFormat.KEY_MIME);
      decoder = MediaCodec.createDecoderByType(mime);
      decoder.configure(inputFormat, null, null, 0);
      decoder.start();

      MediaFormat outputFormat = inputFormat;
      int pcmEncoding = AudioFormat.ENCODING_PCM_16BIT;
      PcmPipeline pipeline = null;
      MediaCodec.BufferInfo bufferInfo = new MediaCodec.BufferInfo();
      boolean inputDone = false;
      boolean outputDone = false;
      int lastPercent = -1;
      long durationUs = info.durationUs > 0 ? info.durationUs : 1;

      while (!outputDone) {
        if (!inputDone) {
          int inputIndex = decoder.dequeueInputBuffer(10000);
          if (inputIndex >= 0) {
            ByteBuffer inputBuffer = decoder.getInputBuffer(inputIndex);
            if (inputBuffer == null) throw new IOException("解码器不可用");
            inputBuffer.clear();
            int size = extractor.readSampleData(inputBuffer, 0);
            if (size < 0) {
              decoder.queueInputBuffer(inputIndex, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
              inputDone = true;
            } else {
              decoder.queueInputBuffer(inputIndex, 0, size, extractor.getSampleTime(), 0);
              extractor.advance();
            }
          }
        }

        int outputIndex = decoder.dequeueOutputBuffer(bufferInfo, 10000);
        if (outputIndex == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
          outputFormat = decoder.getOutputFormat();
          pcmEncoding = readPcmEncoding(outputFormat);
          if (pipeline == null) {
            pipeline = new PcmPipeline(
                readSampleRate(outputFormat, sourceRate),
                readChannels(outputFormat, info.channels),
                outRate, outChannels, sink);
          }
        } else if (outputIndex >= 0) {
          ByteBuffer outputBuffer = decoder.getOutputBuffer(outputIndex);
          if (outputBuffer != null && bufferInfo.size > 0) {
            if (pipeline == null) {
              pipeline = new PcmPipeline(
                  readSampleRate(outputFormat, sourceRate),
                  readChannels(outputFormat, info.channels),
                  outRate, outChannels, sink);
            }
            feed(pipeline, outputBuffer, bufferInfo.offset, bufferInfo.size, pcmEncoding);
            int percent = (int) Math.min(99, Math.max(0, bufferInfo.presentationTimeUs * 100 / durationUs));
            if (percent != lastPercent) {
              lastPercent = percent;
              if (progress != null) progress.onProgress(percent);
            }
          }
          decoder.releaseOutputBuffer(outputIndex, false);
          if ((bufferInfo.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) outputDone = true;
        }
      }

      if (pipeline == null) throw new IOException("未能解码出音频数据");
      pipeline.flush();
      sink.finish();
      finished = true;

      if (progress != null) progress.onProgress(100);
      Result result = new Result();
      result.extension = "wav".equals(format) ? ".wav" : ("m4a".equals(format) ? ".m4a" : ".mp3");
      result.mime = "wav".equals(format) ? "audio/wav" : ("m4a".equals(format) ? "audio/mp4" : "audio/mpeg");
      result.size = target.length();
      result.sampleRate = outRate;
      result.channels = outChannels;
      if (result.size <= 0) throw new IOException("转码结果为空");
      return result;
    } catch (IOException error) {
      throw error;
    } catch (Exception error) {
      String message = error.getMessage();
      throw new IOException("音频转码失败" + (message == null || message.isEmpty() ? "" : "：" + message), error);
    } finally {
      if (decoder != null) {
        try { decoder.stop(); } catch (Exception ignored) {}
        decoder.release();
      }
      extractor.release();
      if (!finished) {
        try { sink.abort(); } catch (Exception ignored) {}
        target.delete();
      }
    }
  }

  private static SourceInfo probe(File source) throws IOException {
    MediaExtractor extractor = new MediaExtractor();
    try {
      extractor.setDataSource(source.getAbsolutePath());
      for (int i = 0; i < extractor.getTrackCount(); i++) {
        MediaFormat format = extractor.getTrackFormat(i);
        String mime = format.getString(MediaFormat.KEY_MIME);
        if (mime == null || !mime.startsWith("audio/")) continue;
        SourceInfo info = new SourceInfo();
        info.mime = mime;
        info.sampleRate = readSampleRate(format, 0);
        info.channels = readChannels(format, 2);
        if (format.containsKey(MediaFormat.KEY_DURATION)) {
          try { info.durationUs = format.getLong(MediaFormat.KEY_DURATION); } catch (Exception ignored) {}
        }
        try {
          if (format.containsKey(MediaFormat.KEY_PCM_ENCODING)) {
            int encoding = format.getInteger(MediaFormat.KEY_PCM_ENCODING);
            if (encoding == AudioFormat.ENCODING_PCM_8BIT) info.bits = 8;
            else if (encoding == AudioFormat.ENCODING_PCM_FLOAT) info.bits = 32;
            else info.bits = 16;
          }
        } catch (Exception ignored) {}
        return info;
      }
    } finally {
      extractor.release();
    }
    throw new IOException("源文件不是可解码的音频");
  }

  private static int readSampleRate(MediaFormat format, int fallback) {
    try {
      if (format.containsKey(MediaFormat.KEY_SAMPLE_RATE)) return format.getInteger(MediaFormat.KEY_SAMPLE_RATE);
    } catch (Exception ignored) {}
    return fallback;
  }

  private static int readChannels(MediaFormat format, int fallback) {
    try {
      if (format.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) return format.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
    } catch (Exception ignored) {}
    return fallback;
  }

  private static int readPcmEncoding(MediaFormat format) {
    try {
      if (format.containsKey(MediaFormat.KEY_PCM_ENCODING)) {
        return format.getInteger(MediaFormat.KEY_PCM_ENCODING);
      }
    } catch (Exception ignored) {}
    return AudioFormat.ENCODING_PCM_16BIT;
  }

  private static void feed(PcmPipeline pipeline, ByteBuffer buffer, int offset, int size, int encoding) throws IOException {
    if (size <= 0) return;
    if (encoding == AudioFormat.ENCODING_PCM_FLOAT) {
      int start = offset / 4;
      int end = (offset + size) / 4;
      if (end <= start) return;
      FloatBuffer floats = buffer.order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer();
      floats.position(start);
      floats.limit(end);
      float[] samples = new float[end - start];
      floats.get(samples);
      pipeline.feedFloats(samples, samples.length);
      return;
    }
    if (encoding == AudioFormat.ENCODING_PCM_8BIT) {
      int start = offset;
      int end = offset + size;
      if (end <= start) return;
      byte[] bytes = new byte[size];
      ByteBuffer copy = buffer.duplicate();
      copy.position(start);
      copy.get(bytes);
      pipeline.feedBytes(bytes, bytes.length);
      return;
    }
    int start = offset / 2;
    int end = (offset + size) / 2;
    if (end <= start) return;
    ShortBuffer shorts = buffer.order(ByteOrder.LITTLE_ENDIAN).asShortBuffer();
    shorts.position(start);
    shorts.limit(end);
    short[] samples = new short[end - start];
    shorts.get(samples);
    pipeline.feedShorts(samples, samples.length);
  }

  private interface SampleSink {
    void write(short[] pcm, int frames) throws IOException;
    void finish() throws IOException;
    void abort();
  }

  /** 16-bit 交错 PCM -> 目标采样率/声道，并写入 sink。 */
  private static final class PcmPipeline {
    private final int inChannels;
    private final int outChannels;
    private final int inRate;
    private final int outRate;
    private final double ratio;
    private final SampleSink sink;
    private final float[] pending;
    private final short[] output;
    private int pendingFrames;
    private int outputFrames;
    private double position;

    PcmPipeline(int inRate, int inChannels, int outRate, int outChannels, SampleSink sink) {
      this.inRate = inRate > 0 ? inRate : 44100;
      this.inChannels = Math.max(1, inChannels);
      this.outRate = outRate > 0 ? outRate : this.inRate;
      this.outChannels = Math.max(1, outChannels);
      this.ratio = (double) this.inRate / (double) this.outRate;
      this.sink = sink;
      this.pending = new float[(BLOCK_FRAMES + 256) * this.outChannels];
      this.output = new short[BLOCK_FRAMES * this.outChannels];
    }

    void feedShorts(short[] samples, int sampleCount) throws IOException {
      int frames = sampleCount / inChannels;
      int offset = 0;
      while (offset < frames) {
        int chunk = Math.min(BLOCK_FRAMES, frames - offset);
        appendShorts(samples, offset, chunk);
        offset += chunk;
        drain();
      }
    }

    void feedFloats(float[] samples, int sampleCount) throws IOException {
      int frames = sampleCount / inChannels;
      int offset = 0;
      while (offset < frames) {
        int chunk = Math.min(BLOCK_FRAMES, frames - offset);
        appendFloats(samples, offset, chunk);
        offset += chunk;
        drain();
      }
    }

    void feedBytes(byte[] samples, int sampleCount) throws IOException {
      int frames = sampleCount / inChannels;
      int offset = 0;
      while (offset < frames) {
        int chunk = Math.min(BLOCK_FRAMES, frames - offset);
        appendUnsignedBytes(samples, offset, chunk);
        offset += chunk;
        drain();
      }
    }

    private void appendShorts(short[] samples, int frameOffset, int frames) {
      int index = frameOffset * inChannels;
      for (int i = 0; i < frames; i++) {
        if (outChannels == 1) {
          float value;
          if (inChannels == 1) {
            value = samples[index] / 32768f;
          } else {
            float sum = 0f;
            for (int channel = 0; channel < inChannels; channel++) sum += samples[index + channel];
            value = sum / inChannels / 32768f;
          }
          pending[pendingFrames * outChannels] = value;
        } else if (inChannels == 1) {
          float value = samples[index] / 32768f;
          pending[pendingFrames * outChannels] = value;
          pending[pendingFrames * outChannels + 1] = value;
        } else {
          pending[pendingFrames * outChannels] = samples[index] / 32768f;
          pending[pendingFrames * outChannels + 1] = samples[index + 1] / 32768f;
        }
        pendingFrames++;
        index += inChannels;
      }
    }

    private void appendFloats(float[] samples, int frameOffset, int frames) {
      int index = frameOffset * inChannels;
      for (int i = 0; i < frames; i++) {
        if (outChannels == 1) {
          float value;
          if (inChannels == 1) {
            value = samples[index];
          } else {
            float sum = 0f;
            for (int channel = 0; channel < inChannels; channel++) sum += samples[index + channel];
            value = sum / inChannels;
          }
          pending[pendingFrames * outChannels] = value;
        } else if (inChannels == 1) {
          float value = samples[index];
          pending[pendingFrames * outChannels] = value;
          pending[pendingFrames * outChannels + 1] = value;
        } else {
          pending[pendingFrames * outChannels] = samples[index];
          pending[pendingFrames * outChannels + 1] = samples[index + 1];
        }
        pendingFrames++;
        index += inChannels;
      }
    }

    private void appendUnsignedBytes(byte[] samples, int frameOffset, int frames) {
      int index = frameOffset * inChannels;
      for (int i = 0; i < frames; i++) {
        if (outChannels == 1) {
          float value;
          if (inChannels == 1) {
            value = ((samples[index] & 0xff) - 128) / 128f;
          } else {
            float sum = 0f;
            for (int channel = 0; channel < inChannels; channel++) {
              sum += ((samples[index + channel] & 0xff) - 128) / 128f;
            }
            value = sum / inChannels;
          }
          pending[pendingFrames * outChannels] = value;
        } else if (inChannels == 1) {
          float value = ((samples[index] & 0xff) - 128) / 128f;
          pending[pendingFrames * outChannels] = value;
          pending[pendingFrames * outChannels + 1] = value;
        } else {
          pending[pendingFrames * outChannels] = ((samples[index] & 0xff) - 128) / 128f;
          pending[pendingFrames * outChannels + 1] = ((samples[index + 1] & 0xff) - 128) / 128f;
        }
        pendingFrames++;
        index += inChannels;
      }
    }

    private void drain() throws IOException {
      if (Math.abs(ratio - 1.0) < 1e-9) {
        for (int frame = 0; frame < pendingFrames; frame++) {
          for (int channel = 0; channel < outChannels; channel++) {
            output[outputFrames * outChannels + channel] =
                toShort(pending[frame * outChannels + channel]);
          }
          outputFrames++;
          if (outputFrames == BLOCK_FRAMES) writeOutput();
        }
        pendingFrames = 0;
        return;
      }
      while (position < pendingFrames - 1) {
        int index = (int) position;
        float fraction = (float) (position - index);
        for (int channel = 0; channel < outChannels; channel++) {
          float first = pending[index * outChannels + channel];
          float second = pending[(index + 1) * outChannels + channel];
          output[outputFrames * outChannels + channel] = toShort(first + (second - first) * fraction);
        }
        outputFrames++;
        if (outputFrames == BLOCK_FRAMES) writeOutput();
        position += ratio;
      }
      int drop = (int) Math.floor(position);
      if (drop > 0) {
        int remain = pendingFrames - drop;
        if (remain > 0) {
          System.arraycopy(pending, drop * outChannels, pending, 0, remain * outChannels);
          pendingFrames = remain;
          position -= drop;
        } else {
          pendingFrames = 0;
          position = 0;
        }
      }
    }

    void flush() throws IOException {
      if (pendingFrames > 0) {
        for (int frame = 0; frame < pendingFrames; frame++) {
          for (int channel = 0; channel < outChannels; channel++) {
            output[outputFrames * outChannels + channel] =
                toShort(pending[frame * outChannels + channel]);
          }
          outputFrames++;
          if (outputFrames == BLOCK_FRAMES) writeOutput();
        }
        pendingFrames = 0;
      }
      writeOutput();
    }

    private void writeOutput() throws IOException {
      if (outputFrames <= 0) return;
      sink.write(output, outputFrames);
      outputFrames = 0;
    }

    private short toShort(float value) {
      if (value > 1f) value = 1f;
      else if (value < -1f) value = -1f;
      return (short) Math.round(value * 32767f);
    }
  }

  private static final class WavSink implements SampleSink {
    private final File file;
    private final FileOutputStream output;
    private final int channels;
    private final int bits;
    private final int sampleRate;
    private long dataBytes;
    private boolean closed;

    WavSink(File target, int sampleRate, int channels, int bits) throws IOException {
      this.file = target;
      this.sampleRate = sampleRate;
      this.channels = channels;
      this.bits = bits;
      this.output = new FileOutputStream(target);
      writeHeader(0);
    }

    private void writeHeader(long dataSize) throws IOException {
      writeAscii("RIFF");
      writeInt((int) (36 + dataSize));
      writeAscii("WAVE");
      writeAscii("fmt ");
      writeInt(16);
      writeShort(1);
      writeShort(channels);
      writeInt(sampleRate);
      writeInt(sampleRate * channels * bits / 8);
      writeShort(channels * bits / 8);
      writeShort(bits);
      writeAscii("data");
      writeInt((int) dataSize);
    }

    private void writeAscii(String value) throws IOException {
      output.write(value.getBytes("ASCII"));
    }

    private void writeInt(int value) throws IOException {
      output.write(value & 0xff);
      output.write((value >> 8) & 0xff);
      output.write((value >> 16) & 0xff);
      output.write((value >> 24) & 0xff);
    }

    private void writeShort(int value) throws IOException {
      output.write(value & 0xff);
      output.write((value >> 8) & 0xff);
    }

    @Override
    public void write(short[] pcm, int frames) throws IOException {
      int samples = frames * channels;
      if (bits == 24) {
        byte[] buffer = new byte[samples * 3];
        int index = 0;
        for (int i = 0; i < samples; i++) {
          int value = pcm[i];
          buffer[index++] = (byte) value;
          buffer[index++] = (byte) (value >> 8);
          buffer[index++] = (byte) (value >> 16);
        }
        output.write(buffer);
        dataBytes += buffer.length;
      } else {
        byte[] buffer = new byte[samples * 2];
        int index = 0;
        for (int i = 0; i < samples; i++) {
          short value = pcm[i];
          buffer[index++] = (byte) value;
          buffer[index++] = (byte) (value >> 8);
        }
        output.write(buffer);
        dataBytes += buffer.length;
      }
    }

    @Override
    public void finish() throws IOException {
      if (closed) return;
      output.flush();
      output.close();
      closed = true;
      RandomAccessFile random = new RandomAccessFile(file, "rw");
      try {
        random.seek(4);
        random.write((int) (36 + dataBytes) & 0xff);
        random.write(((int) (36 + dataBytes) >> 8) & 0xff);
        random.write(((int) (36 + dataBytes) >> 16) & 0xff);
        random.write(((int) (36 + dataBytes) >> 24) & 0xff);
        random.seek(40);
        random.write((int) dataBytes & 0xff);
        random.write(((int) dataBytes >> 8) & 0xff);
        random.write(((int) dataBytes >> 16) & 0xff);
        random.write(((int) dataBytes >> 24) & 0xff);
      } finally {
        random.close();
      }
    }

    @Override
    public void abort() {
      if (closed) return;
      try { output.close(); } catch (Exception ignored) {}
      closed = true;
    }
  }

  private static final class Mp3Sink implements SampleSink {
    private final FileOutputStream output;
    private final LameEncoder encoder;
    private final byte[] pcmBuffer;
    private final byte[] mp3Buffer;
    private final int channels;
    private boolean closed;

    Mp3Sink(File target, int sampleRate, int channels, int bitrate) throws IOException {
      this.output = new FileOutputStream(target);
      this.channels = channels;
      javax.sound.sampled.AudioFormat format = new javax.sound.sampled.AudioFormat(
          javax.sound.sampled.AudioFormat.Encoding.PCM_SIGNED,
          sampleRate, 16, channels, channels * 2, sampleRate, false);
      try {
        this.encoder = new LameEncoder(format, bitrate,
            channels == 1 ? LameEncoder.CHANNEL_MODE_MONO : LameEncoder.CHANNEL_MODE_STEREO,
            LameEncoder.QUALITY_HIGH, false);
      } catch (Exception error) {
        try { output.close(); } catch (Exception ignored) {}
        throw new IOException("MP3 编码器初始化失败", error);
      }
      this.pcmBuffer = new byte[encoder.getPCMBufferSize()];
      this.mp3Buffer = new byte[encoder.getMP3BufferSize()];
    }

    @Override
    public void write(short[] pcm, int frames) throws IOException {
      int frameSize = channels * 2;
      int chunkFrames = Math.max(1, pcmBuffer.length / frameSize);
      int offset = 0;
      while (offset < frames) {
        int count = Math.min(chunkFrames, frames - offset);
        int bytes = count * frameSize;
        int source = offset * channels;
        for (int i = 0; i < count * channels; i++) {
          short value = pcm[source + i];
          pcmBuffer[i * 2] = (byte) value;
          pcmBuffer[i * 2 + 1] = (byte) (value >> 8);
        }
        int encoded = encoder.encodeBuffer(pcmBuffer, 0, bytes, mp3Buffer);
        if (encoded > 0) output.write(mp3Buffer, 0, encoded);
        offset += count;
      }
    }

    @Override
    public void finish() throws IOException {
      if (closed) return;
      int encoded = encoder.encodeFinish(mp3Buffer);
      if (encoded > 0) output.write(mp3Buffer, 0, encoded);
      encoder.close();
      output.flush();
      output.close();
      closed = true;
    }

    @Override
    public void abort() {
      if (closed) return;
      try { encoder.close(); } catch (Exception ignored) {}
      try { output.close(); } catch (Exception ignored) {}
      closed = true;
    }
  }

  private static final class AacSink implements SampleSink {
    private final MediaMuxer muxer;
    private final MediaCodec encoder;
    private final MediaCodec.BufferInfo bufferInfo = new MediaCodec.BufferInfo();
    private final int sampleRate;
    private final int channels;
    private final byte[] chunk;
    private int trackIndex = -1;
    private boolean muxerStarted;
    private long framesWritten;
    private boolean closed;

    AacSink(File target, int sampleRate, int channels, int bitrate) throws IOException {
      this.sampleRate = sampleRate;
      this.channels = channels;
      this.chunk = new byte[16384];
      MediaMuxer createdMuxer = null;
      MediaCodec createdEncoder = null;
      try {
        createdMuxer = new MediaMuxer(target.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
        MediaFormat format = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, sampleRate, channels);
        format.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
        format.setInteger(MediaFormat.KEY_BIT_RATE, bitrate * 1000);
        format.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
        createdEncoder = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
        createdEncoder.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        createdEncoder.start();
      } catch (Exception error) {
        if (createdEncoder != null) {
          try { createdEncoder.release(); } catch (Exception ignored) {}
        }
        if (createdMuxer != null) {
          try { createdMuxer.release(); } catch (Exception ignored) {}
        }
        throw new IOException("当前设备不支持 M4A（AAC）编码", error);
      }
      this.muxer = createdMuxer;
      this.encoder = createdEncoder;
    }

    @Override
    public void write(short[] pcm, int frames) throws IOException {
      int frameBytes = channels * 2;
      int offset = 0;
      while (offset < frames) {
        int inputIndex = encoder.dequeueInputBuffer(10000);
        if (inputIndex < 0) {
          drain(false);
          continue;
        }
        ByteBuffer input = encoder.getInputBuffer(inputIndex);
        if (input == null) throw new IOException("AAC 编码器不可用");
        input.clear();
        int maxFrames = input.remaining() / frameBytes;
        int count = Math.min(frames - offset, Math.min(maxFrames, chunk.length / frameBytes));
        if (count <= 0) throw new IOException("AAC 编码输入缓冲区不足");
        int source = offset * channels;
        for (int i = 0; i < count * channels; i++) {
          short value = pcm[source + i];
          chunk[i * 2] = (byte) value;
          chunk[i * 2 + 1] = (byte) (value >> 8);
        }
        int bytes = count * frameBytes;
        input.put(chunk, 0, bytes);
        long pts = framesWritten * 1000000L / sampleRate;
        encoder.queueInputBuffer(inputIndex, 0, bytes, pts, 0);
        framesWritten += count;
        offset += count;
        drain(false);
      }
    }

    private void drain(boolean untilEnd) throws IOException {
      int idle = 0;
      while (true) {
        int outputIndex = encoder.dequeueOutputBuffer(bufferInfo, untilEnd ? 10000 : 0);
        if (outputIndex == MediaCodec.INFO_TRY_AGAIN_LATER) {
          if (!untilEnd) return;
          idle++;
          if (idle > 500) throw new IOException("AAC 编码超时");
          continue;
        }
        idle = 0;
        if (outputIndex == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
          if (!muxerStarted) {
            trackIndex = muxer.addTrack(encoder.getOutputFormat());
            muxer.start();
            muxerStarted = true;
          }
          continue;
        }
        if (outputIndex < 0) continue;
        ByteBuffer output = encoder.getOutputBuffer(outputIndex);
        if ((bufferInfo.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) bufferInfo.size = 0;
        if (bufferInfo.size > 0 && muxerStarted) {
          output.position(bufferInfo.offset);
          output.limit(bufferInfo.offset + bufferInfo.size);
          muxer.writeSampleData(trackIndex, output, bufferInfo);
        }
        boolean end = (bufferInfo.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
        encoder.releaseOutputBuffer(outputIndex, false);
        if (end) return;
      }
    }

    @Override
    public void finish() throws IOException {
      if (closed) return;
      int inputIndex = encoder.dequeueInputBuffer(10000);
      if (inputIndex >= 0) {
        encoder.queueInputBuffer(inputIndex, 0, 0, framesWritten * 1000000L / sampleRate,
            MediaCodec.BUFFER_FLAG_END_OF_STREAM);
      }
      drain(true);
      if (!muxerStarted) throw new IOException("AAC 编码失败");
      encoder.stop();
      encoder.release();
      muxer.stop();
      muxer.release();
      closed = true;
    }

    @Override
    public void abort() {
      if (closed) return;
      try { encoder.stop(); } catch (Exception ignored) {}
      try { encoder.release(); } catch (Exception ignored) {}
      if (muxerStarted) {
        try { muxer.stop(); } catch (Exception ignored) {}
      }
      try { muxer.release(); } catch (Exception ignored) {}
      closed = true;
    }
  }

  private static final class SourceInfo {
    int sampleRate;
    int channels;
    long durationUs;
    int bits = 16;
    String mime;
  }
}

