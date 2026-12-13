package com.xingshiqutu.wyyl;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.util.Log;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 把静态封面 JPEG 与一段视频合成为安卓相册可识别的「动态照片」（Motion Photo）。
 *
 * 文件结构：JPEG 头（含 XMP，必要时含厂商 Exif）→ JPEG 图像数据 → 视频。
 * XMP 声明主图与视频，读取方从文件末尾按视频长度回推起点。
 */
public final class MotionPhotoWriter {
  private static final String TAG = "XingshiMotion";
  private static final byte[] XMP_IDENTIFIER =
      "http://ns.adobe.com/xap/1.0/\u0000".getBytes(java.nio.charset.Charset.forName("US-ASCII"));

  // 116 字节 OPPO/realme 相册识别动态照片所需的 Exif APP1（UserComment=oplus_8388608）。
  private static final String OPPO_EXIF_HEX =
      "FFE100724578696600004D4D002A0000000800040100000400000001000005A001010004000000010000043C"
          + "87690004000000010000003E011200030000000100000000000000000002928600020000000E0000005C"
          + "920800040000000100000000000000006F706C75735F3833383836303800";

  private MotionPhotoWriter() {
  }

  public static String resolveProtocol(String requested, String manufacturer) {
    String value = requested == null ? "auto" : requested.trim().toLowerCase(Locale.ROOT);
    if (!"auto".equals(value) && !value.isEmpty()) return value;
    String brand = manufacturer == null ? "" : manufacturer.trim().toLowerCase(Locale.ROOT);
    if (brand.contains("oppo") || brand.contains("realme") || brand.contains("oneplus")) return "oppo";
    if (brand.contains("xiaomi") || brand.contains("redmi") || brand.contains("poco")) return "xiaomi";
    if (brand.contains("samsung")) return "samsung";
    if (brand.contains("vivo") || brand.contains("iqoo")) return "vivo";
    if (brand.contains("huawei") || brand.contains("honor")) return "huawei";
    return "google";
  }

  /**
   * @return null 表示成功；否则为可直接展示给用户的错误原因
   */
  public static String write(File stillInput, File motionInput, File output, String protocol) {
    if (motionInput == null || !motionInput.isFile() || motionInput.length() <= 0) {
      return "动图视频为空，无法合成";
    }
    File still = null;
    File motion = null;
    try {
      still = ensureJpeg(stillInput, output.getParentFile());
      if (still == null) return "封面不是有效图片，无法合成动态照片";
      motion = ensureMp4(motionInput, output.getParentFile());
      if (motion == null) return "动图视频转封装失败";

      int insertAt = jfifEndOffset(still);
      int[] size = jpegSize(still);
      String xmp = xmpPacket(protocol, motion.length());
      byte[] exif = "oppo".equals(protocol) ? oppoExif(size[0], size[1]) : null;

      FileInputStream stillStream = null;
      FileInputStream motionStream = null;
      FileOutputStream out = null;
      try {
        stillStream = new FileInputStream(still);
        motionStream = new FileInputStream(motion);
        out = new FileOutputStream(output);
        copyPrefix(stillStream, out, insertAt);
        out.write(app1Segment(xmp));
        if (exif != null) out.write(exif);
        copyRest(stillStream, out);
        byte[] buffer = new byte[64 * 1024];
        int read;
        while ((read = motionStream.read(buffer)) != -1) out.write(buffer, 0, read);
        out.flush();
      } finally {
        if (out != null) try { out.close(); } catch (Exception ignored) { }
        if (stillStream != null) try { stillStream.close(); } catch (Exception ignored) { }
        if (motionStream != null) try { motionStream.close(); } catch (Exception ignored) { }
      }
      if (output.length() <= 0) return "动态照片写入失败";
      return null;
    } catch (Exception error) {
      Log.w(TAG, "motion photo failed: " + error.getMessage());
      return error.getMessage() == null ? "动态照片合成失败" : error.getMessage();
    } finally {
      if (still != null && !still.equals(stillInput)) still.delete();
      if (motion != null && !motion.equals(motionInput)) motion.delete();
    }
  }

  private static File ensureJpeg(File input, File dir) {
    if (input == null || !input.isFile() || input.length() <= 0) return null;
    if (isJpeg(input)) return input;
    Bitmap bitmap = null;
    try {
      bitmap = BitmapFactory.decodeFile(input.getAbsolutePath());
      if (bitmap == null) return null;
      File out = new File(dir, "still_" + System.nanoTime() + ".jpg");
      FileOutputStream stream = new FileOutputStream(out);
      boolean ok;
      try {
        ok = bitmap.compress(Bitmap.CompressFormat.JPEG, 92, stream);
      } finally {
        stream.close();
      }
      return ok && out.length() > 0 ? out : null;
    } catch (Exception error) {
      return null;
    } finally {
      if (bitmap != null) bitmap.recycle();
    }
  }

  private static boolean isJpeg(File file) {
    FileInputStream stream = null;
    try {
      stream = new FileInputStream(file);
      byte[] head = new byte[3];
      return stream.read(head) >= 2 && (head[0] & 0xFF) == 0xFF && (head[1] & 0xFF) == 0xD8;
    } catch (Exception error) {
      return false;
    } finally {
      if (stream != null) try { stream.close(); } catch (Exception ignored) { }
    }
  }

  /** 视频在容器里声明为 video/mp4；MOV 等先无重编码换封装。 */
  private static File ensureMp4(File input, File dir) {
    if (isMp4(input)) return input;
    File out = new File(dir, "motion_" + System.nanoTime() + ".mp4");
    if (remuxToMp4(input, out)) return out;
    out.delete();
    return null;
  }

  private static boolean isMp4(File file) {
    FileInputStream stream = null;
    try {
      stream = new FileInputStream(file);
      byte[] head = new byte[12];
      if (stream.read(head) < 12) return false;
      if (!(head[4] == 'f' && head[5] == 't' && head[6] == 'y' && head[7] == 'p')) return false;
      // .mov 也以 ftyp 开头，必须按 major brand 排除 QuickTime，否则 XMP 声明 video/mp4 却塞入 MOV。
      String brand = new String(head, 8, 4, StandardCharsets.US_ASCII);
      return "isom".equals(brand) || "iso2".equals(brand) || "iso4".equals(brand)
          || "iso5".equals(brand) || "iso6".equals(brand) || "mp41".equals(brand)
          || "mp42".equals(brand) || "avc1".equals(brand) || "dash".equals(brand)
          || "M4V ".equals(brand);
    } catch (Exception error) {
      return false;
    } finally {
      if (stream != null) try { stream.close(); } catch (Exception ignored) { }
    }
  }

  private static boolean remuxToMp4(File input, File output) {
    MediaExtractor extractor = new MediaExtractor();
    MediaMuxer muxer = null;
    java.util.HashMap<Integer, Integer> trackMap = new java.util.HashMap<Integer, Integer>();
    try {
      extractor.setDataSource(input.getAbsolutePath());
      muxer = new MediaMuxer(output.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
      for (int i = 0; i < extractor.getTrackCount(); i++) {
        MediaFormat format = extractor.getTrackFormat(i);
        String mime = format.getString(MediaFormat.KEY_MIME);
        if (mime == null) continue;
        if (!mime.startsWith("video/") && !mime.startsWith("audio/")) continue;
        int target = muxer.addTrack(format);
        trackMap.put(i, target);
        if (mime.startsWith("video/") && format.containsKey(MediaFormat.KEY_ROTATION)) {
          try { muxer.setOrientationHint(format.getInteger(MediaFormat.KEY_ROTATION)); } catch (Exception ignored) { }
        }
      }
      if (trackMap.isEmpty()) return false;
      for (Integer source : trackMap.keySet()) extractor.selectTrack(source);
      muxer.start();
      ByteBuffer buffer = ByteBuffer.allocate(4 * 1024 * 1024);
      MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
      while (true) {
        int size = extractor.readSampleData(buffer, 0);
        if (size < 0) break;
        int source = extractor.getSampleTrackIndex();
        Integer target = trackMap.get(source);
        if (target != null) {
          info.offset = 0;
          info.size = size;
          info.presentationTimeUs = extractor.getSampleTime();
          info.flags = extractor.getSampleFlags();
          muxer.writeSampleData(target, buffer, info);
        }
        if (!extractor.advance()) break;
      }
      muxer.stop();
      return output.length() > 0;
    } catch (Exception error) {
      Log.w(TAG, "remux failed: " + error.getMessage());
      return false;
    } finally {
      try { extractor.release(); } catch (Exception ignored) { }
      if (muxer != null) try { muxer.release(); } catch (Exception ignored) { }
    }
  }

  private static int jfifEndOffset(File file) throws IOException {
    FileInputStream stream = new FileInputStream(file);
    try {
      byte[] head = new byte[6];
      int read = stream.read(head);
      if (read < 6 || (head[0] & 0xFF) != 0xFF || (head[1] & 0xFF) != 0xD8) return 2;
      if ((head[2] & 0xFF) != 0xFF || (head[3] & 0xFF) != 0xE0) return 2;
      int length = ((head[4] & 0xFF) << 8) | (head[5] & 0xFF);
      return 4 + length;
    } finally {
      stream.close();
    }
  }

  private static int[] jpegSize(File file) {
    BitmapFactory.Options options = new BitmapFactory.Options();
    options.inJustDecodeBounds = true;
    BitmapFactory.decodeFile(file.getAbsolutePath(), options);
    return new int[]{options.outWidth, options.outHeight};
  }

  private static byte[] oppoExif(int width, int height) {
    byte[] bytes = new byte[OPPO_EXIF_HEX.length() / 2];
    for (int i = 0; i < bytes.length; i++) {
      bytes[i] = (byte) Integer.parseInt(OPPO_EXIF_HEX.substring(i * 2, i * 2 + 2), 16);
    }
    if (width > 0 && height > 0) {
      bytes[28] = (byte) (width >>> 24);
      bytes[29] = (byte) (width >>> 16);
      bytes[30] = (byte) (width >>> 8);
      bytes[31] = (byte) width;
      bytes[40] = (byte) (height >>> 24);
      bytes[41] = (byte) (height >>> 16);
      bytes[42] = (byte) (height >>> 8);
      bytes[43] = (byte) height;
    }
    return bytes;
  }

  private static byte[] app1Segment(String xmp) {
    byte[] xmpBytes = xmp.getBytes(java.nio.charset.Charset.forName("UTF-8"));
    int payload = XMP_IDENTIFIER.length + xmpBytes.length;
    int length = payload + 2;
    byte[] segment = new byte[4 + payload];
    segment[0] = (byte) 0xFF;
    segment[1] = (byte) 0xE1;
    segment[2] = (byte) (length >>> 8);
    segment[3] = (byte) length;
    System.arraycopy(XMP_IDENTIFIER, 0, segment, 4, XMP_IDENTIFIER.length);
    System.arraycopy(xmpBytes, 0, segment, 4 + XMP_IDENTIFIER.length, xmpBytes.length);
    return segment;
  }

  private static String xmpPacket(String protocol, long videoLength) {
    StringBuilder xml = new StringBuilder();
    xml.append("<x:xmpmeta xmlns:x=\"adobe:ns:meta/\">\n");
    xml.append(" <rdf:RDF xmlns:rdf=\"http://www.w3.org/1999/02/22-rdf-syntax-ns#\">\n");
    xml.append("  <rdf:Description rdf:about=\"\"\n");
    xml.append("    xmlns:GCamera=\"http://ns.google.com/photos/1.0/camera/\"\n");
    xml.append("    xmlns:OpCamera=\"http://ns.oplus.com/photos/1.0/camera/\"\n");
    xml.append("    xmlns:Container=\"http://ns.google.com/photos/1.0/container/\"\n");
    xml.append("    xmlns:Item=\"http://ns.google.com/photos/1.0/container/item/\"\n");
    xml.append("   GCamera:MotionPhoto=\"1\"\n");
    xml.append("   GCamera:MotionPhotoVersion=\"1\"\n");
    xml.append("   GCamera:MotionPhotoPresentationTimestampUs=\"0\"\n");
    if ("xiaomi".equals(protocol)) {
      xml.append("   GCamera:MicroVideo=\"1\"\n");
      xml.append("   GCamera:MicroVideoVersion=\"1\"\n");
      xml.append("   GCamera:MicroVideoOffset=\"").append(videoLength).append("\"\n");
      xml.append("   GCamera:MicroVideoPresentationTimestampUs=\"0\"\n");
    }
    if ("oppo".equals(protocol)) {
      xml.append("   OpCamera:MotionPhotoPrimaryPresentationTimestampUs=\"0\"\n");
      xml.append("   OpCamera:MotionPhotoOwner=\"oplus\"\n");
      xml.append("   OpCamera:OLivePhotoVersion=\"2\"\n");
      xml.append("   OpCamera:VideoLength=\"").append(videoLength).append("\"\n");
    }
    xml.append("   >\n");
    xml.append("   <Container:Directory>\n");
    xml.append("    <rdf:Seq>\n");
    xml.append("     <rdf:li rdf:parseType=\"Resource\">\n");
    xml.append("      <Container:Item Item:Mime=\"image/jpeg\" Item:Semantic=\"Primary\" Item:Length=\"0\" Item:Padding=\"0\"/>\n");
    xml.append("     </rdf:li>\n");
    xml.append("     <rdf:li rdf:parseType=\"Resource\">\n");
    xml.append("      <Container:Item Item:Mime=\"video/mp4\" Item:Semantic=\"MotionPhoto\" Item:Length=\"").append(videoLength).append("\" Item:Padding=\"0\"/>\n");
    xml.append("     </rdf:li>\n");
    xml.append("    </rdf:Seq>\n");
    xml.append("   </Container:Directory>\n");
    xml.append("  </rdf:Description>\n");
    xml.append(" </rdf:RDF>\n");
    xml.append("</x:xmpmeta>");
    return xml.toString();
  }

  private static void copyPrefix(FileInputStream in, FileOutputStream out, int count) throws IOException {
    byte[] buffer = new byte[64 * 1024];
    int remaining = count;
    while (remaining > 0) {
      int read = in.read(buffer, 0, Math.min(buffer.length, remaining));
      if (read <= 0) break;
      out.write(buffer, 0, read);
      remaining -= read;
    }
  }

  private static void copyRest(FileInputStream in, FileOutputStream out) throws IOException {
    byte[] buffer = new byte[64 * 1024];
    int read;
    while ((read = in.read(buffer)) != -1) out.write(buffer, 0, read);
  }
}
