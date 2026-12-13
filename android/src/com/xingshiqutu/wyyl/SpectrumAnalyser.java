package com.xingshiqutu.wyyl;

import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaPlayer;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;

/**
 * 频谱分析：用独立解码器读当前歌曲的 PCM，按播放位置给出 32 段能量。
 *
 * <p>不参与发声，也不申请录音权限；解码比播放快，跑到播放位置前 4 秒就停，
 * 播放器暂停时同样停住，只在播放推进后继续解码。
 */
final class SpectrumAnalyser {

  static final int BANDS = 32;

  private static final int FFT_SIZE = 1024;
  private static final int HOP_SIZE = 1024;
  private static final long AHEAD_US = 4000L * 1000L;
  private static final long KEEP_FRAMES = 600;
  private static final long MAX_FRAME_GAP_US = 250L * 1000L;

  private final String source;
  private final MediaPlayer player;
  private final Object lock = new Object();
  private final ArrayList<Frame> frames = new ArrayList<Frame>();
  private final float[] re = new float[FFT_SIZE];
  private final float[] im = new float[FFT_SIZE];

  private volatile boolean running = true;
  private volatile boolean ready = false;
  private Thread thread;

  private int sampleRate = 44100;
  private int channels = 2;
  private boolean floatPcm = false;
  private int[] bandLow = new int[BANDS];
  private int[] bandHigh = new int[BANDS];

  private float[] pcm = new float[FFT_SIZE * 4];
  private int pcmSize = 0;
  private long pcmStartUs = -1;
  private long lastHeadUs = -1;
  private final double[] peak = new double[BANDS];
  /** 最近样本的均方值（指数平滑），用于响度统一化估算电平。 */
  private volatile double loudMeanSquare = 0;

  SpectrumAnalyser(String source, MediaPlayer player) {
    this.source = source == null ? "" : source.trim();
    this.player = player;
  }

  void start() {
    if (source.isEmpty()) return;
    thread = new Thread(new Runnable() {
      @Override public void run() { loop(); }
    }, "xingshi-spectrum");
    thread.setDaemon(true);
    thread.start();
  }

  void stop() {
    running = false;
    Thread current = thread;
    thread = null;
    if (current != null) {
      try { current.join(300); } catch (InterruptedException ignored) { }
    }
    ready = false;
    synchronized (lock) { frames.clear(); }
  }


  int[] bandsAt(long positionMs) {
    if (!ready) return null;
    long target = Math.max(0, positionMs) * 1000L;
    synchronized (lock) {
      int size = frames.size();
      if (size == 0) return null;
      int low = 0;
      int high = size - 1;
      while (low < high) {
        int mid = (low + high) >>> 1;
        if (frames.get(mid).timeUs < target) low = mid + 1;
        else high = mid;
      }
      Frame best = frames.get(low);
      if (low > 0) {
        Frame before = frames.get(low - 1);
        if (Math.abs(before.timeUs - target) < Math.abs(best.timeUs - target)) best = before;
      }
      if (Math.abs(best.timeUs - target) > MAX_FRAME_GAP_US) return null;
      byte[] values = best.bands;
      int[] out = new int[values.length];
      for (int i = 0; i < values.length; i++) out[i] = values[i] & 0xFF;
      return out;
    }
  }

  // ---------------- decoding ----------------

  private void loop() {
    MediaExtractor extractor = null;
    MediaCodec codec = null;
    try {
      extractor = new MediaExtractor();
      extractor.setDataSource(source);
      int track = -1;
      for (int i = 0; i < extractor.getTrackCount(); i++) {
        MediaFormat format = extractor.getTrackFormat(i);
        String mime = format.getString(MediaFormat.KEY_MIME);
        if (mime != null && mime.startsWith("audio/")) { track = i; break; }
      }
      if (track < 0) return;
      extractor.selectTrack(track);
      MediaFormat format = extractor.getTrackFormat(track);
      if (format.containsKey(MediaFormat.KEY_SAMPLE_RATE)) sampleRate = format.getInteger(MediaFormat.KEY_SAMPLE_RATE);
      if (format.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) channels = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
      String mime = format.getString(MediaFormat.KEY_MIME);
      if (mime == null) return;
      buildBands();
      codec = MediaCodec.createDecoderByType(mime);
      codec.configure(format, null, null, 0);
      codec.start();
      ready = true;
      decode(extractor, codec);
    } catch (Exception error) {
      ready = false;
    } finally {
      if (codec != null) {
        try { codec.stop(); } catch (Exception ignored) { }
        try { codec.release(); } catch (Exception ignored) { }
      }
      if (extractor != null) {
        try { extractor.release(); } catch (Exception ignored) { }
      }
      ready = false;
    }
  }

  private void decode(MediaExtractor extractor, MediaCodec codec) {
    MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
    boolean inputDone = false;
    boolean drained = false;
    int idle = 0;
    while (running) {
      long head = playheadUs();
      if (head >= 0) {
        if (lastHeadUs >= 0) {
          long delta = head - lastHeadUs;
          if (delta < -800000L || delta > 2500000L) {
            lastHeadUs = head;
            reset(extractor, codec, head);
            inputDone = false;
            drained = false;
          }
        }
        lastHeadUs = head;
        long decodedEnd = decodedEndUs();
        if (decodedEnd > 0 && decodedEnd - head > AHEAD_US) {
          sleep(30);
          continue;
        }
      }
      if (drained) {
        sleep(30);
        continue;
      }

      boolean busy = false;
      if (!inputDone) {
        int inIndex = codec.dequeueInputBuffer(0);
        if (inIndex >= 0) {
          busy = true;
          ByteBuffer input = codec.getInputBuffer(inIndex);
          int size = input == null ? -1 : extractor.readSampleData(input, 0);
          if (size < 0) {
            codec.queueInputBuffer(inIndex, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
            inputDone = true;
          } else {
            codec.queueInputBuffer(inIndex, 0, size, extractor.getSampleTime(), 0);
            extractor.advance();
          }
        }
      }

      int outIndex = codec.dequeueOutputBuffer(info, 0);
      if (outIndex >= 0) {
        busy = true;
        if (info.size > 0) {
          ByteBuffer output = codec.getOutputBuffer(outIndex);
          if (output != null) {
            output.order(ByteOrder.nativeOrder());
            output.position(info.offset);
            output.limit(info.offset + info.size);
            consume(output, info.presentationTimeUs, info.size);
          }
        }
        codec.releaseOutputBuffer(outIndex, false);
        if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) drained = true;
      } else if (outIndex == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
        applyOutputFormat(codec.getOutputFormat());
        busy = true;
      }

      if (busy) idle = 0;
      else if (++idle > 8) sleep(6);
    }
  }

  private void reset(MediaExtractor extractor, MediaCodec codec, long positionUs) {
    try { extractor.seekTo(Math.max(0, positionUs), MediaExtractor.SEEK_TO_PREVIOUS_SYNC); } catch (Exception ignored) { }
    try { codec.flush(); } catch (Exception ignored) { }
    pcmSize = 0;
    pcmStartUs = -1;
    lastHeadUs = -1;
    synchronized (lock) { frames.clear(); }
  }

  private void applyOutputFormat(MediaFormat format) {
    try {
      if (format.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) {
        int value = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
        if (value > 0) channels = value;
      }
      if (format.containsKey(MediaFormat.KEY_SAMPLE_RATE)) {
        int value = format.getInteger(MediaFormat.KEY_SAMPLE_RATE);
        if (value > 0 && value != sampleRate) {
          sampleRate = value;
          buildBands();
        }
      }
      if (format.containsKey(MediaFormat.KEY_PCM_ENCODING)) {
        floatPcm = format.getInteger(MediaFormat.KEY_PCM_ENCODING) == 4;
      }
    } catch (Exception ignored) { }
  }

  private void consume(ByteBuffer buffer, long presentationUs, int bytes) {
    int count = channels > 0 ? channels : 2;
    int frameBytes = floatPcm ? 4 * count : 2 * count;
    if (frameBytes <= 0 || bytes < frameBytes) return;
    int total = bytes / frameBytes;
    for (int i = 0; i < total; i++) {
      float mixed = 0f;
      for (int c = 0; c < count; c++) {
        if (floatPcm) mixed += buffer.getFloat();
        else mixed += buffer.getShort() / 32768f;
      }
      // 起点跟随解码数据的时间戳，拖动进度条后帧时间才不会继续从 0 起算
      if (pcmSize == 0 && pcmStartUs < 0) {
        pcmStartUs = presentationUs - (long) i * 1000000L / Math.max(1, sampleRate);
        if (pcmStartUs < 0) pcmStartUs = 0;
      }
      append(mixed / count);
      if (pcmSize >= FFT_SIZE) emitFrame(presentationUs, i, total);
    }
  }

  private void append(float value) {
    double v = value;
    loudMeanSquare = loudMeanSquare * 0.9995 + v * v * 0.0005;
    if (pcmSize >= pcm.length) {
      float[] grown = new float[pcm.length * 2];
      System.arraycopy(pcm, 0, grown, 0, pcmSize);
      pcm = grown;
    }
    pcm[pcmSize++] = value;
  }

  double loudnessDb() {
    return 20.0 * Math.log10(Math.sqrt(loudMeanSquare) + 1e-7);
  }

  private void emitFrame(long presentationUs, int index, int total) {
    if (pcmStartUs < 0) pcmStartUs = 0;
    if (pcmSize < FFT_SIZE) return;
    for (int i = 0; i < FFT_SIZE; i++) {
      double window = 0.5 - 0.5 * Math.cos(2.0 * Math.PI * i / (FFT_SIZE - 1));
      re[i] = (float) (pcm[i] * window);
      im[i] = 0f;
    }
    fft(re, im);
    byte[] values = new byte[BANDS];
    int bins = FFT_SIZE / 2 + 1;
    for (int b = 0; b < BANDS; b++) {
      int low = Math.max(1, bandLow[b]);
      int high = Math.min(bins - 1, bandHigh[b]);
      double sum = 0;
      int count = 0;
      for (int k = low; k <= high; k++) {
        double mr = re[k];
        double mi = im[k];
        double magnitude = 2.0 * Math.sqrt(mr * mr + mi * mi) / FFT_SIZE;
        sum += magnitude * magnitude;
        count++;
      }
      double rms = count > 0 ? Math.sqrt(sum / count) : 0;
      double db = 20.0 * Math.log10(rms + 1e-7);
      double norm = (db + 72.0) / 52.0;
      if (norm < 0) norm = 0;
      if (norm > 1) norm = 1;
      if (norm > peak[b]) peak[b] = norm;
      else peak[b] *= 0.994;
      if (peak[b] < 0.14) peak[b] = 0.14;
      double shown = norm / peak[b];
      if (shown > 1) shown = 1;
      values[b] = (byte) Math.round(Math.pow(shown, 0.9) * 100.0);
    }
    for (int b = 1; b < BANDS; b++) {
      int previous = values[b - 1] & 0xFF;
      int current = values[b] & 0xFF;
      if (current == 0 && previous > 0) values[b] = (byte) Math.round(previous * 0.84);
    }
    long timeUs = pcmStartUs + HOP_SIZE * 1000000L / Math.max(1, sampleRate);
    synchronized (lock) {
      frames.add(new Frame(timeUs, values));
      while (frames.size() > KEEP_FRAMES) frames.remove(0);
    }
    System.arraycopy(pcm, HOP_SIZE, pcm, 0, pcmSize - HOP_SIZE);
    pcmSize -= HOP_SIZE;
    pcmStartUs = timeUs;
  }

  private long decodedEndUs() {
    if (pcmStartUs > 0) return pcmStartUs + pcmSize * 1000000L / Math.max(1, sampleRate);
    synchronized (lock) {
      if (!frames.isEmpty()) return frames.get(frames.size() - 1).timeUs;
    }
    return -1;
  }

  private long playheadUs() {
    MediaPlayer current = player;
    if (current == null) return -1;
    try {
      return Math.max(0, current.getCurrentPosition()) * 1000L;
    } catch (Exception error) {
      return -1;
    }
  }

  private void buildBands() {
    int bins = FFT_SIZE / 2 + 1;
    double low = 45.0;
    double high = Math.min(16000.0, sampleRate * 0.45);
    double step = Math.pow(high / low, 1.0 / BANDS);
    double freq = low;
    for (int b = 0; b < BANDS; b++) {
      int from = (int) Math.floor(freq * FFT_SIZE / sampleRate);
      int to = (int) Math.floor(freq * step * FFT_SIZE / sampleRate);
      if (from < 1) from = 1;
      if (to <= from) to = from + 1;
      if (from > bins - 1) from = bins - 1;
      if (to > bins - 1) to = bins - 1;
      bandLow[b] = from;
      bandHigh[b] = to;
      freq *= step;
    }
  }

  private static void sleep(long ms) {
    try { Thread.sleep(ms); } catch (InterruptedException ignored) { }
  }

  private static void fft(float[] re, float[] im) {
    int n = re.length;
    for (int i = 1, j = 0; i < n; i++) {
      int bit = n >> 1;
      for (; (j & bit) != 0; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        float temp = re[i];
        re[i] = re[j];
        re[j] = temp;
        temp = im[i];
        im[i] = im[j];
        im[j] = temp;
      }
    }
    for (int len = 2; len <= n; len <<= 1) {
      double angle = -2.0 * Math.PI / len;
      float wRe = (float) Math.cos(angle);
      float wIm = (float) Math.sin(angle);
      for (int i = 0; i < n; i += len) {
        float curRe = 1f;
        float curIm = 0f;
        int half = len >> 1;
        for (int k = 0; k < half; k++) {
          int a = i + k;
          int b = i + k + half;
          float uRe = re[a];
          float uIm = im[a];
          float vRe = re[b] * curRe - im[b] * curIm;
          float vIm = re[b] * curIm + im[b] * curRe;
          re[a] = uRe + vRe;
          im[a] = uIm + vIm;
          re[b] = uRe - vRe;
          im[b] = uIm - vIm;
          float nextRe = curRe * wRe - curIm * wIm;
          curIm = curRe * wIm + curIm * wRe;
          curRe = nextRe;
        }
      }
    }
  }

  private static final class Frame {
    final long timeUs;
    final byte[] bands;

    Frame(long timeUs, byte[] bands) {
      this.timeUs = timeUs;
      this.bands = bands;
    }
  }
}
