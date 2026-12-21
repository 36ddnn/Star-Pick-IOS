package com.xingshiqutu.wyyl;

import android.util.Base64;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * 本机音频中转：把 http/https 音频地址转成本机 http 地址交给 MediaPlayer，
 * 由本类带上直链需要的请求头去取流，支持 Range 与 302 跳转。
 */
final class AudioProxy {
  private static final String UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
  private static ServerSocket server;
  private static int port = 0;

  private AudioProxy() {
  }

  static synchronized String wrap(String url) {
    if (url == null) return null;
    String target = url.trim();
    if (target.isEmpty()) return null;
    if (!target.startsWith("http://") && !target.startsWith("https://")) return target;
    if (target.startsWith("http://127.0.0.1") || target.startsWith("http://localhost")) return target;
    if (!ensureStarted()) return target;
    String encoded = Base64.encodeToString(target.getBytes(StandardCharsets.UTF_8), Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
    return "http://127.0.0.1:" + port + "/p/" + encoded;
  }

  /**
   * 把本机中转地址还原成上游地址，供频谱分析找到对应的缓存文件。
   */
  static String origin(String proxyUrl) {
    if (proxyUrl == null) return "";
    String value = proxyUrl.trim();
    int index = value.indexOf("/p/");
    if (index < 0) return "";
    String token = value.substring(index + 3);
    int cut = token.indexOf('?');
    if (cut >= 0) token = token.substring(0, cut);
    try {
      return new String(Base64.decode(token, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING), StandardCharsets.UTF_8);
    } catch (Exception error) {
      return "";
    }
  }

  /** 投放时直接把本机媒体请求转给上游，复用同一套请求头和跳转处理。 */
  static void relayTo(Socket client, String method, String url, String range) {
    relay(client, method, url, range);
  }

  private static boolean ensureStarted() {
    if (server != null && !server.isClosed()) return true;
    try {
      ServerSocket socket = new ServerSocket();
      socket.setReuseAddress(true);
      socket.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), 0));
      server = socket;
      port = socket.getLocalPort();
      Thread worker = new Thread(new Runnable() {
        @Override public void run() {
          while (server != null && !server.isClosed()) {
            Socket client = null;
            try {
              client = server.accept();
            } catch (Exception ignored) {
              break;
            }
            final Socket peer = client;
            Thread task = new Thread(new Runnable() {
              @Override public void run() {
                handle(peer);
              }
            }, "audio-proxy");
            task.setDaemon(true);
            task.start();
          }
        }
      }, "audio-proxy-accept");
      worker.setDaemon(true);
      worker.start();
      return true;
    } catch (Exception error) {
      server = null;
      port = 0;
      return false;
    }
  }

  private static void handle(Socket client) {
    try {
      client.setSoTimeout(20000);
      InputStream in = new BufferedInputStream(client.getInputStream());
      String head = readHead(in);
      if (head == null || head.isEmpty()) {
        close(client);
        return;
      }
      String[] lines = head.split("\r\n");
      String requestLine = lines[0];
      String[] parts = requestLine.split(" ");
      if (parts.length < 2) {
        close(client);
        return;
      }
      String method = parts[0].toUpperCase(Locale.US);
      String path = parts[1];
      String range = "";
      for (int i = 1; i < lines.length; i += 1) {
        int colon = lines[i].indexOf(':');
        if (colon <= 0) continue;
        String name = lines[i].substring(0, colon).trim().toLowerCase(Locale.US);
        String value = lines[i].substring(colon + 1).trim();
        if (name.equals("range")) range = value;
      }
      int marker = path.indexOf("/p/");
      if (marker < 0) {
        writeError(client, 404, "not found");
        return;
      }
      String token = path.substring(marker + 3);
      int query = token.indexOf('?');
      if (query >= 0) token = token.substring(0, query);
      while (token.endsWith("/")) token = token.substring(0, token.length() - 1);
      String target = new String(Base64.decode(token, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING), StandardCharsets.UTF_8);
      if (!target.startsWith("http://") && !target.startsWith("https://")) {
        writeError(client, 400, "bad target");
        return;
      }
      AudioCache.Entry cached = AudioCache.open(target);
      if (cached != null && cached.serve(client, method, range)) return;
      relay(client, method, target, range);
    } catch (Exception ignored) {
      close(client);
    }
  }

  private static void relay(Socket client, String method, String startUrl, String range) {
    String current = startUrl;
    for (int hop = 0; hop < 6; hop += 1) {
      Socket upstream = null;
      try {
        URL url = new URL(current);
        boolean secure = "https".equalsIgnoreCase(url.getProtocol());
        String host = url.getHost();
        int targetPort = url.getPort() > 0 ? url.getPort() : (secure ? 443 : 80);
        upstream = new Socket();
        upstream.connect(new InetSocketAddress(host, targetPort), 15000);
        upstream.setSoTimeout(20000);
        if (secure) {
          SSLSocket ssl = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(upstream, host, targetPort, true);
          ssl.startHandshake();
          upstream = ssl;
        }
        String file = url.getFile() == null || url.getFile().isEmpty() ? "/" : url.getFile();
        StringBuilder request = new StringBuilder();
        request.append(method).append(' ').append(file).append(" HTTP/1.1\r\n");
        request.append("Host: ").append(host).append("\r\n");
        request.append("User-Agent: ").append(UA).append("\r\n");
        request.append("Accept: */*\r\n");
        request.append("Accept-Encoding: identity\r\n");
        request.append("Connection: close\r\n");
        if (range != null && !range.isEmpty()) request.append("Range: ").append(range).append("\r\n");
        request.append("\r\n");
        OutputStream out = upstream.getOutputStream();
        out.write(request.toString().getBytes(StandardCharsets.ISO_8859_1));
        out.flush();

        InputStream up = new BufferedInputStream(upstream.getInputStream());
        String statusLine = readLine(up);
        if (statusLine == null) {
          writeError(client, 502, "upstream closed");
          close(upstream);
          return;
        }
        boolean redirect = statusLine.contains(" 30") || statusLine.contains(" 301") || statusLine.contains(" 302") || statusLine.contains(" 303") || statusLine.contains(" 307") || statusLine.contains(" 308");
        String location = "";
        StringBuilder responseHead = new StringBuilder();
        responseHead.append(statusLine).append("\r\n");
        while (true) {
          String line = readLine(up);
          if (line == null || line.isEmpty()) break;
          int colon = line.indexOf(':');
          if (colon > 0) {
            String name = line.substring(0, colon).trim().toLowerCase(Locale.US);
            if (name.equals("location")) location = line.substring(colon + 1).trim();
            if (name.equals("connection") || name.equals("transfer-encoding") || name.equals("content-encoding")) {
              if (!name.equals("transfer-encoding")) responseHead.append(line).append("\r\n");
              continue;
            }
          }
          responseHead.append(line).append("\r\n");
        }
        responseHead.append("\r\n");
        if (redirect && !location.isEmpty()) {
          close(upstream);
          current = location.startsWith("http") ? location : new URL(new URL(current), location).toString();
          continue;
        }
        OutputStream toClient = client.getOutputStream();
        toClient.write(responseHead.toString().getBytes(StandardCharsets.ISO_8859_1));
        toClient.flush();
        byte[] buffer = new byte[16384];
        int read;
        while ((read = up.read(buffer)) > 0) {
          toClient.write(buffer, 0, read);
          toClient.flush();
        }
        close(upstream);
        close(client);
        return;
      } catch (Exception error) {
        close(upstream);
        try {
          writeError(client, 502, "upstream error");
        } catch (Exception ignored) {
        }
        close(client);
        return;
      }
    }
    writeError(client, 508, "too many redirects");
  }

  private static String readHead(InputStream in) {
    ByteArrayOutputStream buffer = new ByteArrayOutputStream();
    int previous = 0;
    int current;
    try {
      while ((current = in.read()) >= 0) {
        buffer.write(current);
        if (previous == '\r' && current == '\n') {
          if (buffer.size() >= 4) {
            byte[] bytes = buffer.toByteArray();
            int n = bytes.length;
            if (bytes[n - 4] == '\r' && bytes[n - 3] == '\n') break;
          }
        }
        previous = current;
        if (buffer.size() > 65536) break;
      }
    } catch (Exception ignored) {
      return null;
    }
    return new String(buffer.toByteArray(), StandardCharsets.ISO_8859_1).trim();
  }

  private static String readLine(InputStream in) {
    ByteArrayOutputStream buffer = new ByteArrayOutputStream();
    int current;
    try {
      while ((current = in.read()) >= 0) {
        if (current == '\n') break;
        if (current != '\r') buffer.write(current);
      }
    } catch (Exception ignored) {
      return null;
    }
    if (buffer.size() == 0 && current < 0) return null;
    return new String(buffer.toByteArray(), StandardCharsets.ISO_8859_1);
  }

  private static void writeError(Socket client, int code, String message) {
    try {
      String body = message;
      String head = "HTTP/1.1 " + code + " Error\r\nContent-Type: text/plain\r\nContent-Length: " + body.length() + "\r\nConnection: close\r\n\r\n";
      OutputStream out = client.getOutputStream();
      out.write(head.getBytes(StandardCharsets.ISO_8859_1));
      out.write(body.getBytes(StandardCharsets.ISO_8859_1));
      out.flush();
    } catch (Exception ignored) {
    }
    close(client);
  }

  private static void close(Socket socket) {
    try {
      if (socket != null) socket.close();
    } catch (Exception ignored) {
    }
  }
}
