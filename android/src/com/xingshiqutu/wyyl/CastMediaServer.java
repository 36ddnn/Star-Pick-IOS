package com.xingshiqutu.wyyl;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Locale;

/**
 * 投放期间临时开的局域网媒体地址：只对本次随机路径响应，停止投放就关闭。
 * 在线歌曲优先走已有缓存/中转，本地歌曲直接从应用的音乐目录读。
 */
final class CastMediaServer {
  private final Object lock = new Object();
  private final SecureRandom random = new SecureRandom();
  private volatile ServerSocket server;
  private volatile String path = "";
  private volatile String source = "";
  private volatile String mime = "audio/mpeg";
  private volatile boolean running = false;

  void start(String value) throws IOException {
    stop();
    String target = value == null ? "" : value.trim();
    if (target.isEmpty()) throw new IOException("当前歌曲没有可投放的音频地址");
    String token = randomHex(16);
    String nextPath = "/cast/" + token + "/media";
    String nextMime = mimeFor(target);
    ServerSocket socket = new ServerSocket();
    try {
      socket.setReuseAddress(true);
      socket.bind(new InetSocketAddress(InetAddress.getByName("0.0.0.0"), 0), 16);
    } catch (IOException error) {
      try { socket.close(); } catch (Exception ignored) { }
      throw new IOException("无法建立本机媒体服务");
    }
    source = target;
    mime = nextMime;
    path = nextPath;
    server = socket;
    running = true;
    Thread worker = new Thread(new Runnable() {
      @Override public void run() {
        acceptLoop();
      }
    }, "cast-media-accept");
    worker.setDaemon(true);
    worker.start();
  }

  int port() {
    ServerSocket socket = server;
    return socket == null ? 0 : socket.getLocalPort();
  }

  String path() {
    return path;
  }

  String mime() {
    return mime;
  }

  void stop() {
    running = false;
    ServerSocket socket = server;
    server = null;
    if (socket != null) {
      try { socket.close(); } catch (Exception ignored) { }
    }
    path = "";
    source = "";
  }

  private void acceptLoop() {
    while (running) {
      ServerSocket socket = server;
      if (socket == null || socket.isClosed()) break;
      Socket client = null;
      try {
        client = socket.accept();
      } catch (Exception error) {
        if (!running || socket.isClosed()) break;
        continue;
      }
      final Socket peer = client;
      Thread task = new Thread(new Runnable() {
        @Override public void run() {
          handle(peer);
        }
      }, "cast-media");
      task.setDaemon(true);
      task.start();
    }
  }

  private void handle(Socket client) {
    try {
      client.setSoTimeout(20000);
      InputStream in = new BufferedInputStream(client.getInputStream());
      String head = readHead(in);
      if (head == null || head.isEmpty()) return;
      String[] lines = head.split("\r\n");
      String[] parts = lines[0].split(" ");
      if (parts.length < 2) return;
      String method = parts[0].toUpperCase(Locale.US);
      String target = parts[1];
      int question = target.indexOf('?');
      if (question >= 0) target = target.substring(0, question);
      String range = "";
      for (int i = 1; i < lines.length; i += 1) {
        int colon = lines[i].indexOf(':');
        if (colon <= 0) continue;
        String name = lines[i].substring(0, colon).trim().toLowerCase(Locale.US);
        if (name.equals("range")) range = lines[i].substring(colon + 1).trim();
      }
      if (!method.equals("GET") && !method.equals("HEAD")) {
        writeStatus(client, 405, "Method Not Allowed", "只支持 GET 和 HEAD");
        return;
      }
      if (!path.equals(target)) {
        writeStatus(client, 404, "Not Found", "该投放地址已失效");
        return;
      }
      String currentSource = source;
      String lower = currentSource.toLowerCase(Locale.US);
      if (lower.startsWith("http://") || lower.startsWith("https://")) {
        AudioCache.Entry cached = AudioCache.open(currentSource);
        if (cached != null && cached.serve(client, method, range)) return;
        AudioProxy.relayTo(client, method, currentSource, range);
        return;
      }
      if (lower.startsWith("file://")) {
        try { currentSource = android.net.Uri.parse(currentSource).getPath(); } catch (Exception ignored) { }
      }
      File file = currentSource == null ? null : new File(currentSource);
      if (file == null || !file.isFile() || file.length() <= 0) {
        writeStatus(client, 404, "Not Found", "歌曲文件不存在或已经失效");
        return;
      }
      serveFile(client, file, method, range);
    } catch (Exception ignored) {
      close(client);
    }
  }

  private void serveFile(Socket client, File file, String method, String range) throws IOException {
    long total = file.length();
    long begin = 0;
    long end = total - 1;
    boolean partial = false;
    if (range != null && range.toLowerCase(Locale.US).startsWith("bytes=")) {
      String spec = range.substring(6).trim();
      int comma = spec.indexOf(',');
      if (comma >= 0) spec = spec.substring(0, comma).trim();
      int dash = spec.indexOf('-');
      if (dash >= 0) {
        String from = spec.substring(0, dash).trim();
        String to = spec.substring(dash + 1).trim();
        try {
          if (from.isEmpty()) {
            long suffix = Long.parseLong(to);
            if (suffix > 0) {
              begin = Math.max(0, total - suffix);
              partial = true;
            }
          } else {
            begin = Long.parseLong(from);
            partial = true;
            if (!to.isEmpty()) end = Math.min(Long.parseLong(to), total - 1);
          }
        } catch (Exception ignored) {
          begin = 0;
          end = total - 1;
          partial = false;
        }
      }
    }
    if (begin < 0 || begin >= total || end < begin) {
      OutputStream out = client.getOutputStream();
      String headers = "HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */" + total
          + "\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
      out.write(headers.getBytes(StandardCharsets.ISO_8859_1));
      out.flush();
      close(client);
      return;
    }
    long length = end - begin + 1;
    StringBuilder headers = new StringBuilder();
    headers.append(partial ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
    headers.append("Content-Type: ").append(mime).append("\r\n");
    headers.append("Accept-Ranges: bytes\r\n");
    headers.append("Content-Length: ").append(length).append("\r\n");
    if (partial) headers.append("Content-Range: bytes ").append(begin).append('-').append(end).append('/').append(total).append("\r\n");
    headers.append("Cache-Control: no-store\r\nConnection: close\r\n\r\n");
    OutputStream out = client.getOutputStream();
    out.write(headers.toString().getBytes(StandardCharsets.ISO_8859_1));
    out.flush();
    if (method.equals("HEAD")) {
      close(client);
      return;
    }
    RandomAccessFile reader = null;
    try {
      reader = new RandomAccessFile(file, "r");
      reader.seek(begin);
      byte[] buffer = new byte[65536];
      long left = length;
      while (left > 0) {
        int want = (int) Math.min(buffer.length, left);
        int read = reader.read(buffer, 0, want);
        if (read <= 0) break;
        out.write(buffer, 0, read);
        left -= read;
      }
      out.flush();
    } finally {
      if (reader != null) {
        try { reader.close(); } catch (Exception ignored) { }
      }
      close(client);
    }
  }

  private static void writeStatus(Socket client, int code, String reason, String message) {
    try {
      byte[] body = message.getBytes(StandardCharsets.UTF_8);
      String headers = "HTTP/1.1 " + code + " " + reason + "\r\nContent-Type: text/plain; charset=utf-8\r\n"
          + "Content-Length: " + body.length + "\r\nConnection: close\r\n\r\n";
      OutputStream out = client.getOutputStream();
      out.write(headers.getBytes(StandardCharsets.ISO_8859_1));
      out.write(body);
      out.flush();
    } catch (Exception ignored) { }
    close(client);
  }

  private static String readHead(InputStream in) {
    ByteArrayOutputStream buffer = new ByteArrayOutputStream();
    try {
      int current;
      while ((current = in.read()) >= 0) {
        buffer.write(current);
        if (buffer.size() > 65536) break;
        if (buffer.size() >= 4) {
          byte[] bytes = buffer.toByteArray();
          int n = bytes.length;
          if (bytes[n - 4] == '\r' && bytes[n - 3] == '\n' && bytes[n - 2] == '\r' && bytes[n - 1] == '\n') break;
        }
      }
    } catch (Exception ignored) {
      return "";
    }
    return new String(buffer.toByteArray(), StandardCharsets.ISO_8859_1);
  }

  private String randomHex(int bytes) {
    byte[] data = new byte[bytes];
    random.nextBytes(data);
    StringBuilder out = new StringBuilder();
    for (int i = 0; i < data.length; i += 1) out.append(String.format(Locale.US, "%02x", data[i] & 0xff));
    return out.toString();
  }

  private static String mimeFor(String source) {
    String value = source == null ? "" : source.toLowerCase(Locale.US);
    int question = value.indexOf('?');
    if (question >= 0) value = value.substring(0, question);
    int hash = value.indexOf('#');
    if (hash >= 0) value = value.substring(0, hash);
    int dot = value.lastIndexOf('.');
    String ext = dot >= 0 ? value.substring(dot + 1) : "";
    if (ext.equals("mp3")) return "audio/mpeg";
    if (ext.equals("flac")) return "audio/flac";
    if (ext.equals("wav")) return "audio/wav";
    if (ext.equals("m4a") || ext.equals("mp4")) return "audio/mp4";
    if (ext.equals("aac")) return "audio/aac";
    if (ext.equals("ogg") || ext.equals("opus")) return "audio/ogg";
    if (ext.equals("wma")) return "audio/x-ms-wma";
    if (ext.equals("ape")) return "audio/x-ape";
    return "audio/mpeg";
  }

  private static void close(Socket socket) {
    try { if (socket != null) socket.close(); } catch (Exception ignored) { }
  }
}
