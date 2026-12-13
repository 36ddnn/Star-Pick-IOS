package com.xingshiqutu.wyyl;

import android.content.Context;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * 音频本地缓存：一边把在线音频写到本地，一边让播放器从本地文件读。
 * 下完的文件不再按时间淘汰，只按用户设置的「最多几首 / 多大」清理；没下完的残片 2 小时后清掉。
 */
final class AudioCache {
  private static final String UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
  private static final long PART_KEEP_MS = 2L * 3600L * 1000L;
  private static final long MAX_BYTES_DEFAULT = 2L * 1024L * 1024L * 1024L;
  static final long PRIME_BYTES = 256L * 1024L;

  private static File dir;
  private static volatile int limitCount = 200;
  private static volatile long limitBytes = MAX_BYTES_DEFAULT;

  // count <= 0 表示不限首数，bytes <= 0 表示不限体积
  static void setLimits(int count, long bytes) {
    limitCount = count < 0 ? 0 : count;
    limitBytes = bytes < 0 ? 0 : bytes;
  }

  private AudioCache() {
  }

  static synchronized void init(Context context) {
    if (dir != null || context == null) return;
    File base = context.getCacheDir();
    dir = new File(base, "audio");
    if (!dir.exists()) dir.mkdirs();
  }

  static Entry open(String url) {
    if (dir == null || url == null) return null;
    String key = hash(stableKey(url));
    if (key == null) return null;
    Entry entry = new Entry(url, key);
    entry.reload();
    return entry;
  }

  // 取一条缓存并确保它已经在下载，给「下载歌曲」和导出用
  static Entry ensure(String url) {
    Entry entry = open(url);
    if (entry != null) entry.start();
    return entry;
  }

  // 标成常驻：清扫不再按 72 小时或容量淘汰它；没收完的不许标
  static boolean pin(Entry entry) {
    if (entry == null) return false;
    if (entry.bin == null || !entry.bin.exists() || entry.bin.length() <= 0) return false;
    entry.complete = true;
    entry.total = entry.bin.length();
    entry.pinned = true;
    entry.writeMeta();
    entry.touch();
    return true;
  }

  static File fileFor(String url) {
    Entry entry = open(url);
    if (entry == null) return null;
    if (entry.complete && entry.bin != null && entry.bin.exists()) return entry.bin;
    return null;
  }

  static void sweep() {
    File folder = dir;
    if (folder == null) return;
    File[] files = folder.listFiles();
    if (files == null) return;
    long now = System.currentTimeMillis();
    List<Entry> alive = new ArrayList<>();
    long total = 0;
    for (File file : files) {
      String name = file.getName();
      if (!name.endsWith(".meta")) continue;
      String key = name.substring(0, name.length() - 5);
      Entry entry = new Entry("", key);
      entry.reload();
      if (entry.bin != null && entry.bin.exists()) {
        // 常驻标记还挂在空文件上（下载中断留下的）就一并清掉，别让它永远占名额
        if (entry.bin.length() <= 0) {
          cleanup(entry);
          continue;
        }
        total += entry.bin.length();
        alive.add(entry);
      } else if (entry.part != null && entry.part.exists()) {
        if (now - entry.part.lastModified() > PART_KEEP_MS) cleanup(entry);
      } else {
        cleanup(entry);
      }
    }
    if (alive.isEmpty()) return;
    alive.sort(new Comparator<Entry>() {
      @Override public int compare(Entry a, Entry b) {
        return Long.compare(a.bin.lastModified(), b.bin.lastModified());
      }
    });
    int count = alive.size();
    // 先按首数：超出上限时从最久没播放的开始删
    if (limitCount > 0 && count > limitCount) {
      for (Entry entry : alive) {
        if (count <= limitCount) break;
        if (entry.pinned) continue;
        total -= entry.bin.length();
        cleanup(entry);
        count -= 1;
      }
    }
    // 再按体积
    if (limitBytes > 0 && total > limitBytes) {
      for (Entry entry : alive) {
        if (total <= limitBytes) break;
        if (!entry.bin.exists() || entry.pinned) continue;
        long size = entry.bin.length();
        cleanup(entry);
        total -= size;
      }
    }
  }

  static void cleanup(Entry entry) {
    if (entry == null) return;
    if (entry.bin != null) entry.bin.delete();
    if (entry.part != null) entry.part.delete();
    if (entry.meta != null) entry.meta.delete();
  }

  // 音源直链带时效签名，同一首歌每次都不一样的只有查询串，路径是稳定的
  private static String stableKey(String url) {
    String value = url == null ? "" : url.trim();
    int cut = value.indexOf('#');
    if (cut >= 0) value = value.substring(0, cut);
    cut = value.indexOf('?');
    if (cut >= 0) value = value.substring(0, cut);
    return value;
  }

  private static String hash(String value) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      byte[] bytes = digest.digest(value.getBytes("UTF-8"));
      StringBuilder out = new StringBuilder();
      for (int i = 0; i < 16; i += 1) out.append(String.format(Locale.US, "%02x", bytes[i]));
      return out.toString();
    } catch (Exception error) {
      return null;
    }
  }

  static final class Entry {
    String url;
    final String key;
    File bin;
    File part;
    File meta;
    String type = "audio/mpeg";
    volatile long total = -1;
    volatile long written = 0;
    volatile boolean complete = false;
    volatile boolean failed = false;
    volatile boolean started = false;
    volatile boolean pinned = false;

    Entry(String url, String key) {
      this.url = url;
      this.key = key;
    }

    void reload() {
      if (dir == null) return;
      bin = new File(dir, key + ".bin");
      part = new File(dir, key + ".part");
      meta = new File(dir, key + ".meta");
      String[] lines = readMeta(meta);
      if (lines != null) {
        for (String line : lines) {
          int eq = line.indexOf('=');
          if (eq <= 0) continue;
          String name = line.substring(0, eq).trim();
          String value = line.substring(eq + 1).trim();
          if (name.equals("type") && !value.isEmpty()) type = value;
          if (name.equals("total")) {
            try { total = Long.parseLong(value); } catch (Exception ignored) { }
          }
          if (name.equals("complete")) complete = value.equals("1");
          if (name.equals("pinned")) pinned = value.equals("1");
        }
      }
      if (bin.exists() && bin.length() > 0) {
        complete = true;
        total = bin.length();
        written = total;
      } else if (part.exists()) {
        written = part.length();
        complete = false;
      } else {
        complete = false;
      }
    }

    File serveFile() {
      return complete && bin.exists() ? bin : (part.exists() ? part : null);
    }

    boolean touch() {
      File file = serveFile();
      if (file == null) return false;
      file.setLastModified(System.currentTimeMillis());
      return true;
    }

    long available() {
      File file = serveFile();
      return file == null ? 0 : file.length();
    }

    synchronized void start() {
      if (started || failed) return;
      started = true;
      Thread worker = new Thread(new Runnable() {
        @Override public void run() {
          download();
        }
      }, "audio-cache");
      worker.setDaemon(true);
      worker.start();
    }

    private void download() {
      long have = written;
      for (int hop = 0; hop < 6; hop += 1) {
        Socket upstream = null;
        try {
          URL parsed = new URL(url);
          boolean secure = "https".equalsIgnoreCase(parsed.getProtocol());
          String host = parsed.getHost();
          int targetPort = parsed.getPort() > 0 ? parsed.getPort() : (secure ? 443 : 80);
          upstream = new Socket();
          upstream.connect(new InetSocketAddress(host, targetPort), 15000);
          upstream.setSoTimeout(30000);
          if (secure) {
            SSLSocket ssl = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(upstream, host, targetPort, true);
            ssl.startHandshake();
            upstream = ssl;
          }
          String file = parsed.getFile() == null || parsed.getFile().isEmpty() ? "/" : parsed.getFile();
          StringBuilder request = new StringBuilder();
          request.append("GET ").append(file).append(" HTTP/1.1\r\n");
          request.append("Host: ").append(host).append("\r\n");
          request.append("User-Agent: ").append(UA).append("\r\n");
          request.append("Accept: */*\r\n");
          request.append("Accept-Encoding: identity\r\n");
          request.append("Connection: close\r\n");
          if (have > 0) request.append("Range: bytes=").append(have).append("-\r\n");
          request.append("\r\n");
          OutputStream out = upstream.getOutputStream();
          out.write(request.toString().getBytes("ISO-8859-1"));
          out.flush();

          InputStream in = new BufferedInputStream(upstream.getInputStream());
          String status = readLine(in);
          if (status == null) break;
          long contentStart = 0;
          long contentTotal = -1;
          String location = "";
          String contentType = "";
          String line;
          while ((line = readLine(in)) != null && !line.isEmpty()) {
            int colon = line.indexOf(':');
            if (colon <= 0) continue;
            String name = line.substring(0, colon).trim().toLowerCase(Locale.US);
            String value = line.substring(colon + 1).trim();
            if (name.equals("location")) location = value;
            if (name.equals("content-type")) contentType = value;
            if (name.equals("content-length")) {
              try { contentTotal = Long.parseLong(value); } catch (Exception ignored) { }
            }
            if (name.equals("content-range")) {
              int slash = value.lastIndexOf('/');
              if (slash > 0) {
                try { contentTotal = Long.parseLong(value.substring(slash + 1).trim()); } catch (Exception ignored) { }
              }
              int dash = value.indexOf('-');
              if (dash > 0) {
                String head = value.substring(0, dash).replace("bytes", "").trim();
                try { contentStart = Long.parseLong(head); } catch (Exception ignored) { }
              }
              if (contentTotal >= 0) total = contentTotal;
            }
          }
          if (status.contains(" 30") && !location.isEmpty()) {
            closeQuietly(upstream);
            url = new URL(new URL(url), location).toString();
            continue;
          }
          boolean partial = status.contains(" 206");
          FileOutputStream stream;
          if (partial && contentStart > 0) {
            stream = new FileOutputStream(part, true);
          } else {
            stream = new FileOutputStream(part, false);
            have = 0;
          }
          if (contentType != null && !contentType.isEmpty()) type = contentType;
          if (total < 0 && contentTotal >= 0) total = contentStart + contentTotal;
          writeMeta();
          byte[] buffer = new byte[32768];
          int read;
          long writtenNow = have;
          while ((read = in.read(buffer)) > 0) {
            stream.write(buffer, 0, read);
            writtenNow += read;
            written = writtenNow;
          }
          stream.flush();
          stream.close();
          closeQuietly(upstream);
          if (total < 0) total = written;
          if (written >= total && total > 0 && part.length() > 0) {
            if (bin.exists()) bin.delete();
            if (part.renameTo(bin)) {
              complete = true;
            }
          }
          writeMeta();
          synchronized (this) { notifyAll(); }
          return;
        } catch (Exception error) {
          closeQuietly(upstream);
          failed = true;
          synchronized (this) { notifyAll(); }
          return;
        }
      }
      failed = true;
      synchronized (this) { notifyAll(); }
    }

    synchronized boolean waitHeader(long millis) {
      long deadline = System.currentTimeMillis() + millis;
      while (total <= 0 && !failed && !complete) {
        long left = deadline - System.currentTimeMillis();
        if (left <= 0) break;
        try { wait(Math.min(200, left)); } catch (InterruptedException ignored) { break; }
      }
      return total > 0 || complete;
    }

    synchronized boolean waitBytes(long offset, long millis) {
      long deadline = System.currentTimeMillis() + millis;
      while (available() <= offset && !failed) {
        long left = deadline - System.currentTimeMillis();
        if (left <= 0) return complete || available() > offset;
        try { wait(Math.min(150, left)); } catch (InterruptedException ignored) { break; }
      }
      return available() > offset || failed;
    }

    boolean serve(Socket client, String method, String range) {
      if (!complete) start();
      if (total <= 0 && !complete) {
        if (!waitHeader(6000)) return false;
      }
      File file = serveFile();
      if (file == null) return false;
      long end = total > 0 ? total - 1 : -1;
      long begin = 0;
      boolean hasRange = false;
      if (range != null && range.toLowerCase(Locale.US).startsWith("bytes=")) {
        String spec = range.substring(6).trim();
        int dash = spec.indexOf('-');
        if (dash >= 0) {
          String from = spec.substring(0, dash).trim();
          String to = spec.substring(dash + 1).trim();
          try {
            if (!from.isEmpty()) {
              begin = Long.parseLong(from);
              hasRange = true;
            }
            if (!to.isEmpty()) end = Long.parseLong(to);
          } catch (Exception ignored) { }
        }
      }
      if (end < 0 || (total > 0 && end > total - 1)) end = total > 0 ? total - 1 : -1;
      long length = end >= 0 ? end - begin + 1 : -1;
      try {
        OutputStream out = client.getOutputStream();
        StringBuilder head = new StringBuilder();
        head.append(hasRange ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
        head.append("Content-Type: ").append(type).append("\r\n");
        head.append("Accept-Ranges: bytes\r\n");
        if (length >= 0) head.append("Content-Length: ").append(length).append("\r\n");
        if (hasRange && total > 0) head.append("Content-Range: bytes ").append(begin).append('-').append(end).append('/').append(total).append("\r\n");
        head.append("Connection: close\r\n\r\n");
        out.write(head.toString().getBytes("ISO-8859-1"));
        out.flush();
        if (method.equals("HEAD")) {
          client.close();
          return true;
        }
        RandomAccessFile reader = new RandomAccessFile(serveFile(), "r");
        long position = begin;
        long served = 0;
        long limit = end >= 0 ? end : Long.MAX_VALUE;
        while (position <= limit) {
          long avail = available();
          if (avail <= position) {
            if (!waitBytes(position, 20000)) break;
            continue;
          }
          long count = Math.min(limit - position + 1, avail - position);
          if (count <= 0) break;
          count = Math.min(count, 65536);
          byte[] buffer = new byte[(int) count];
          reader.seek(position);
          int read = reader.read(buffer, 0, (int) count);
          if (read <= 0) break;
          out.write(buffer, 0, read);
          out.flush();
          position += read;
          served += read;
        }
        reader.close();
        client.close();
        touch();
        return true;
      } catch (Exception error) {
        closeQuietly(client);
        return true;
      }
    }

    private void writeMeta() {
      try {
        StringBuilder text = new StringBuilder();
        text.append("type=").append(type).append('\n');
        text.append("total=").append(total).append('\n');
        text.append("complete=").append(complete ? "1" : "0").append('\n');
        text.append("pinned=").append(pinned ? "1" : "0").append('\n');
        text.append("url=").append(url).append('\n');
        FileOutputStream out = new FileOutputStream(meta);
        out.write(text.toString().getBytes("UTF-8"));
        out.close();
      } catch (Exception ignored) { }
    }

    private static String[] readMeta(File file) {
      if (file == null || !file.exists()) return null;
      try {
        RandomAccessFile reader = new RandomAccessFile(file, "r");
        byte[] bytes = new byte[(int) Math.min(reader.length(), 4096)];
        reader.readFully(bytes);
        reader.close();
        return new String(bytes, "UTF-8").split("\n");
      } catch (Exception error) {
        return null;
      }
    }

    private static String readLine(InputStream in) throws IOException {
      StringBuilder out = new StringBuilder();
      int current;
      while ((current = in.read()) >= 0) {
        if (current == '\n') break;
        if (current != '\r') out.append((char) current);
      }
      if (out.length() == 0 && current < 0) return null;
      return out.toString();
    }

    private static void closeQuietly(java.io.Closeable closeable) {
      if (closeable == null) return;
      try { closeable.close(); } catch (Exception ignored) { }
    }
  }
}
