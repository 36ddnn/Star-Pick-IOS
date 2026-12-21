package com.xingshiqutu.wyyl;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;

import org.json.JSONArray;
import org.json.JSONObject;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.MulticastSocket;
import java.net.NetworkInterface;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;
import javax.xml.parsers.DocumentBuilderFactory;

/**
 * 局域网 DLNA 投放：发现同一网络里的媒体渲染器，把歌曲临时地址交给它播放。
 * 只实现播放所必需的 SSDP + AVTransport，不依赖外部库，也不申请新权限。
 */
final class DlnaCaster {
  private static final Object LOCK = new Object();
  private static final Map<String, Device> DISCOVERED = new LinkedHashMap<String, Device>();
  private static Device activeDevice;
  private static CastMediaServer activeServer;
  private static volatile boolean active = false;

  private DlnaCaster() {
  }

  static boolean isActive() {
    return active;
  }

  static JSONObject discover(Context context) {
    JSONObject out = new JSONObject();
    try {
      if (context == null) throw new IOException("无法读取网络状态");
      String ip = localIpv4(context);
      if (ip.isEmpty()) throw new IOException("请先连接与设备相同的 Wi-Fi");
      List<String> locations = ssdpLocations(ip);
      List<Device> found = new ArrayList<Device>();
      if (!locations.isEmpty()) {
        ExecutorService pool = Executors.newFixedThreadPool(Math.min(6, locations.size()));
        List<Future<Device>> jobs = new ArrayList<Future<Device>>();
        for (final String location : locations) {
          jobs.add(pool.submit(new Callable<Device>() {
            @Override public Device call() {
              return fetchDevice(location);
            }
          }));
        }
        long deadline = System.currentTimeMillis() + 6500;
        for (Future<Device> job : jobs) {
          try {
            long left = deadline - System.currentTimeMillis();
            Device device = job.get(Math.max(200, left), TimeUnit.MILLISECONDS);
            if (device != null) found.add(device);
          } catch (Exception ignored) {
            job.cancel(true);
          }
        }
        pool.shutdownNow();
      }
      Map<String, Device> unique = new LinkedHashMap<String, Device>();
      for (Device device : found) unique.put(device.id, device);
      List<Device> list = new ArrayList<Device>(unique.values());
      Collections.sort(list, new Comparator<Device>() {
        @Override public int compare(Device a, Device b) {
          return a.name.compareToIgnoreCase(b.name);
        }
      });
      synchronized (LOCK) {
        DISCOVERED.clear();
        DISCOVERED.putAll(unique);
      }
      JSONArray devices = new JSONArray();
      for (Device device : list) devices.put(device.json());
      out.put("ok", true);
      out.put("devices", devices);
    } catch (Exception error) {
      putError(out, error.getMessage());
    }
    return out;
  }

  static synchronized JSONObject start(Context context, String deviceId, String source, String title, String artist, String cover) {
    JSONObject out = new JSONObject();
    CastMediaServer server = null;
    try {
      if (context == null) throw new IOException("无法读取网络状态");
      String value = source == null ? "" : source.trim();
      if (value.isEmpty()) throw new IOException("当前歌曲没有可投放的音频地址");
      String ip = localIpv4(context);
      if (ip.isEmpty()) throw new IOException("请先连接与设备相同的 Wi-Fi");
      Device device;
      synchronized (LOCK) {
        device = DISCOVERED.get(deviceId == null ? "" : deviceId);
      }
      if (device == null) throw new IOException("设备已离线，请重新查找");
      stop();
      server = new CastMediaServer();
      server.start(value);
      String url = "http://" + ip + ":" + server.port() + server.path();
      String metadata = didl(title, artist, cover, url, server.mime());
      try {
        soap(device, "SetAVTransportURI",
            tag("InstanceID", "0") + tag("CurrentURI", xml(url)) + tag("CurrentURIMetaData", xml(metadata)));
        soap(device, "Play", tag("InstanceID", "0") + tag("Speed", "1"));
      } catch (Exception error) {
        try { soap(device, "Stop", tag("InstanceID", "0")); } catch (Exception ignored) { }
        server.stop();
        throw error;
      }
      synchronized (LOCK) {
        activeDevice = device;
        activeServer = server;
        active = true;
      }
      out.put("ok", true);
      out.put("device", device.json());
    } catch (Exception error) {
      if (server != null) server.stop();
      putError(out, error.getMessage());
    }
    return out;
  }

  static synchronized JSONObject stop() {
    final Device device;
    final CastMediaServer server;
    synchronized (LOCK) {
      device = activeDevice;
      server = activeServer;
      activeDevice = null;
      activeServer = null;
      active = false;
    }
    if (device != null) {
      // 停止指令是尽力而为：网络不好时不能卡住界面，本机媒体服务必须马上关掉。
      Thread worker = new Thread(new Runnable() {
        @Override public void run() {
          try { soap(device, "Stop", tag("InstanceID", "0")); } catch (Exception ignored) { }
        }
      }, "dlna-stop");
      worker.setDaemon(true);
      worker.start();
    }
    if (server != null) server.stop();
    return ok();
  }

  private static JSONObject ok() {
    JSONObject out = new JSONObject();
    try { out.put("ok", true); } catch (Exception ignored) { }
    return out;
  }

  private static void putError(JSONObject out, String message) {
    try {
      out.put("ok", false);
      out.put("message", message == null || message.trim().isEmpty() ? "设备操作失败" : message.trim());
    } catch (Exception ignored) { }
  }

  private static String tag(String name, String value) {
    return "<" + name + ">" + value + "</" + name + ">";
  }

  private static String didl(String title, String artist, String cover, String url, String mime) {
    String safeTitle = title == null || title.trim().isEmpty() ? "星拾音乐" : title.trim();
    String safeArtist = artist == null || artist.trim().isEmpty() ? "未知歌手" : artist.trim();
    StringBuilder out = new StringBuilder();
    out.append("<DIDL-Lite xmlns=\"urn:schemas-upnp-org:metadata-1-0/DIDL-Lite/\" ")
        .append("xmlns:dc=\"http://purl.org/dc/elements/1.1/\" ")
        .append("xmlns:upnp=\"urn:schemas-upnp-org:metadata-1-0/upnp/\">")
        .append("<item id=\"0\" parentID=\"0\" restricted=\"1\">")
        .append(tag("dc:title", xml(safeTitle)))
        .append(tag("dc:creator", xml(safeArtist)))
        .append(tag("upnp:artist", xml(safeArtist)))
        .append("<upnp:class>object.item.audioItem.musicTrack</upnp:class>");
    if (cover != null && (cover.startsWith("http://") || cover.startsWith("https://"))) {
      out.append(tag("upnp:albumArtURI", xml(cover.trim())));
    }
    out.append("<res protocolInfo=\"http-get:*:").append(xml(mime)).append(":*\">")
        .append(xml(url)).append("</res>")
        .append("</item></DIDL-Lite>");
    return out.toString();
  }

  private static void soap(Device device, String action, String args) throws IOException {
    String body = "<?xml version=\"1.0\" encoding=\"utf-8\"?>"
        + "<s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\" s:encodingStyle=\"http://schemas.xmlsoap.org/soap/encoding/\">"
        + "<s:Body><u:" + action + " xmlns:u=\"" + xml(device.serviceType) + "\">" + args + "</u:" + action + "></s:Body></s:Envelope>";
    Map<String, String> headers = new HashMap<String, String>();
    headers.put("Content-Type", "text/xml; charset=\"utf-8\"");
    headers.put("SOAPACTION", "\"" + device.serviceType + "#" + action + "\"");
    HttpResult res = HttpLite.request("POST", device.controlUrl, headers,
        body.getBytes(StandardCharsets.UTF_8), 65536, 3000, 5000);
    if (res.status >= 200 && res.status < 300) return;
    String message = faultMessage(res.body);
    if (message.isEmpty()) message = "设备拒绝了请求（HTTP " + res.status + "）";
    throw new IOException(message);
  }

  private static String faultMessage(byte[] body) {
    String text = new String(body, StandardCharsets.UTF_8);
    try {
      // 先取具体的 errorDescription；faultstring 往往只有一句泛泛的 UPnPError。
      String value = faultText(text, "errorDescription");
      if (value.isEmpty()) value = faultText(text, "faultstring");
      if (!value.isEmpty()) return value.length() > 100 ? value.substring(0, 100) : value;
    } catch (Exception ignored) { }
    if (text.contains(">714<") || text.contains(">715<") || text.contains(">716<")
        || text.contains(">717<") || text.contains(">718<")) {
      return "设备无法播放这首歌";
    }
    return "";
  }

  private static String faultText(String text, String name) {
    java.util.regex.Matcher matcher = java.util.regex.Pattern
        .compile("<(?:[^:>]+:)?" + name + "[^>]*>([\\s\\S]*?)</")
        .matcher(text);
    if (!matcher.find()) return "";
    return matcher.group(1)
        .replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"")
        .replace("&apos;", "'").replace("&amp;", "&").replaceAll("\\s+", " ").trim();
  }

  private static List<String> ssdpLocations(String ip) {
    List<String> found = new ArrayList<String>();
    MulticastSocket socket = null;
    try {
      socket = new MulticastSocket(null);
      socket.setReuseAddress(true);
      socket.bind(new InetSocketAddress(InetAddress.getByName(ip), 0));
      socket.setSoTimeout(500);
      socket.setTimeToLive(4);
      try {
        NetworkInterface network = NetworkInterface.getByInetAddress(InetAddress.getByName(ip));
        if (network != null) socket.setNetworkInterface(network);
      } catch (Exception ignored) { }
      String[] searchTypes = new String[] {
          "urn:schemas-upnp-org:device:MediaRenderer:1",
          "urn:schemas-upnp-org:service:AVTransport:1",
          "ssdp:all"
      };
      InetAddress group = InetAddress.getByName("239.255.255.250");
      long deadline = System.currentTimeMillis() + 3600;
      long nextSend = 0;
      int wave = 0;
      while (System.currentTimeMillis() < deadline) {
        long now = System.currentTimeMillis();
        if (wave < 2 && now >= nextSend) {
          for (String searchType : searchTypes) {
            byte[] payload = ("M-SEARCH * HTTP/1.1\r\n"
                + "HOST: 239.255.255.250:1900\r\n"
                + "MAN: \"ssdp:discover\"\r\n"
                + "MX: 1\r\n"
                + "ST: " + searchType + "\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1);
            try {
              socket.send(new DatagramPacket(payload, payload.length, group, 1900));
            } catch (Exception ignored) { }
          }
          wave += 1;
          nextSend = now + 1000;
        }
        try {
          byte[] buffer = new byte[8192];
          DatagramPacket packet = new DatagramPacket(buffer, buffer.length);
          socket.receive(packet);
          String text = new String(packet.getData(), packet.getOffset(), packet.getLength(), StandardCharsets.ISO_8859_1);
          String location = "";
          String[] lines = text.split("\r\n");
          for (int i = 0; i < lines.length; i += 1) {
            String line = lines[i];
            if (line.toLowerCase(Locale.US).startsWith("location:")) {
              location = line.substring(line.indexOf(':') + 1).trim();
              break;
            }
          }
          if (!location.isEmpty() && !found.contains(location)) found.add(location);
        } catch (SocketTimeoutException ignored) {
        } catch (Exception ignored) { }
      }
    } catch (Exception ignored) {
    } finally {
      if (socket != null) {
        try { socket.close(); } catch (Exception ignored) { }
      }
    }
    return found;
  }

  private static Device fetchDevice(String location) {
    try {
      String current = location;
      HttpResult res = null;
      for (int hop = 0; hop < 4; hop += 1) {
        URL url = new URL(current);
        if (!isLocalUrl(url)) return null;
        res = HttpLite.request("GET", current, null, null, 262144, 3000, 4000);
        if (res.status >= 300 && res.status < 400) {
          String redirect = res.header("location");
          if (redirect == null || redirect.isEmpty()) return null;
          current = new URL(url, redirect).toString();
          continue;
        }
        break;
      }
      if (res == null || res.status != 200 || res.body.length == 0) return null;
      DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
      factory.setNamespaceAware(true);
      try { factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true); } catch (Exception ignored) { }
      try { factory.setFeature("http://xml.org/sax/features/external-general-entities", false); } catch (Exception ignored) { }
      try { factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false); } catch (Exception ignored) { }
      try { factory.setXIncludeAware(false); } catch (Exception ignored) { }
      try { factory.setExpandEntityReferences(false); } catch (Exception ignored) { }
      Document doc = factory.newDocumentBuilder().parse(new ByteArrayInputStream(res.body));
      Element root = doc.getDocumentElement();
      if (root == null) return null;
      Element deviceEl = directChild(root, "device");
      if (deviceEl == null) return null;
      String name = shorten(textOf(deviceEl, "friendlyName"), 80);
      String model = shorten(textOf(deviceEl, "modelName"), 60);
      String manufacturer = shorten(textOf(deviceEl, "manufacturer"), 60);
      String udn = shorten(textOf(deviceEl, "UDN"), 100);
      if (name.isEmpty()) name = model.isEmpty() ? manufacturer : model;
      if (name.isEmpty()) name = "DLNA 设备";
      Element services = directChild(deviceEl, "serviceList");
      if (services == null) return null;
      String serviceType = "";
      String controlUrl = "";
      for (Element service : childElements(services, "service")) {
        String type = textOf(service, "serviceType");
        String url = textOf(service, "controlURL");
        if (type.contains(":service:AVTransport:") && !url.isEmpty()) {
          serviceType = type.trim();
          controlUrl = url.trim();
          break;
        }
      }
      if (serviceType.isEmpty() || controlUrl.isEmpty()) return null;
      String base = textOf(root, "URLBase").trim();
      if (base.isEmpty()) base = current;
      URL resolved = new URL(new URL(base), controlUrl);
      if (!resolved.getProtocol().equalsIgnoreCase("http") && !resolved.getProtocol().equalsIgnoreCase("https")) return null;
      if (!isLocalUrl(resolved)) return null;
      Device device = new Device();
      device.name = name;
      device.model = model;
      device.manufacturer = manufacturer;
      device.udn = udn;
      device.serviceType = serviceType;
      device.controlUrl = resolved.toString();
      device.id = hashId(device.serviceType + "|" + device.controlUrl);
      return device;
    } catch (Exception ignored) {
      return null;
    }
  }

  private static boolean isLocalUrl(URL url) {
    try {
      String protocol = url.getProtocol();
      if (!"http".equalsIgnoreCase(protocol) && !"https".equalsIgnoreCase(protocol)) return false;
      String host = url.getHost();
      if (host == null || host.isEmpty()) return false;
      InetAddress[] addresses = InetAddress.getAllByName(host);
      if (addresses.length == 0) return false;
      for (int i = 0; i < addresses.length; i += 1) {
        InetAddress address = addresses[i];
        if (!address.isLoopbackAddress() && !address.isSiteLocalAddress() && !address.isLinkLocalAddress()) return false;
      }
      return true;
    } catch (Exception ignored) {
      return false;
    }
  }

  private static String localIpv4(Context context) {
    String fallback = "";
    try {
      ConnectivityManager manager = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
      if (manager != null) {
        Network network = manager.getActiveNetwork();
        NetworkCapabilities caps = network == null ? null : manager.getNetworkCapabilities(network);
        if (caps != null && (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
            || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) {
          LinkProperties properties = manager.getLinkProperties(network);
          if (properties != null) {
            for (LinkAddress address : properties.getLinkAddresses()) {
              InetAddress value = address.getAddress();
              if (value instanceof Inet4Address && !value.isLoopbackAddress() && !value.isLinkLocalAddress()) {
                return value.getHostAddress();
              }
            }
          }
        }
      }
    } catch (Exception ignored) { }
    try {
      Enumeration<NetworkInterface> networks = NetworkInterface.getNetworkInterfaces();
      while (networks != null && networks.hasMoreElements()) {
        NetworkInterface network = networks.nextElement();
        if (!network.isUp() || network.isLoopback()) continue;
        String name = network.getName().toLowerCase(Locale.US);
        if (name.startsWith("rmnet") || name.startsWith("tun") || name.startsWith("ppp")
            || name.startsWith("ccmni") || name.contains("dummy")) continue;
        boolean prefer = name.contains("wlan") || name.contains("wifi")
            || name.startsWith("eth") || name.contains("swlan");
        Enumeration<InetAddress> addresses = network.getInetAddresses();
        while (addresses.hasMoreElements()) {
          InetAddress address = addresses.nextElement();
          if (address instanceof Inet4Address && !address.isLoopbackAddress()
              && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
            if (prefer) return address.getHostAddress();
            if (fallback.isEmpty()) fallback = address.getHostAddress();
          }
        }
      }
    } catch (Exception ignored) { }
    return fallback;
  }

  private static String hashId(String value) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      byte[] bytes = digest.digest(value.getBytes(StandardCharsets.UTF_8));
      StringBuilder out = new StringBuilder();
      for (int i = 0; i < 12; i += 1) out.append(String.format(Locale.US, "%02x", bytes[i] & 0xff));
      return out.toString();
    } catch (Exception ignored) {
      return Integer.toHexString(value.hashCode());
    }
  }

  private static Element directChild(Element parent, String name) {
    NodeList nodes = parent.getChildNodes();
    for (int i = 0; i < nodes.getLength(); i += 1) {
      Node node = nodes.item(i);
      if (node.getNodeType() == Node.ELEMENT_NODE && name.equalsIgnoreCase(localName(node))) return (Element) node;
    }
    return null;
  }

  private static List<Element> childElements(Element parent, String name) {
    List<Element> out = new ArrayList<Element>();
    NodeList nodes = parent.getChildNodes();
    for (int i = 0; i < nodes.getLength(); i += 1) {
      Node node = nodes.item(i);
      if (node.getNodeType() == Node.ELEMENT_NODE && name.equalsIgnoreCase(localName(node))) out.add((Element) node);
    }
    return out;
  }

  private static String textOf(Element parent, String name) {
    Element child = directChild(parent, name);
    if (child == null) return "";
    String text = child.getTextContent();
    return text == null ? "" : text.trim();
  }

  private static String localName(Node node) {
    String name = node.getLocalName();
    if (name == null) name = node.getNodeName();
    if (name == null) return "";
    int colon = name.indexOf(':');
    return colon >= 0 ? name.substring(colon + 1) : name;
  }

  private static String shorten(String value, int max) {
    String text = value == null ? "" : value.trim();
    return text.length() > max ? text.substring(0, max) : text;
  }

  private static String xml(String value) {
    if (value == null) return "";
    return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        .replace("\"", "&quot;").replace("'", "&apos;");
  }

  private static final class Device {
    String id = "";
    String name = "";
    String model = "";
    String manufacturer = "";
    String udn = "";
    String serviceType = "";
    String controlUrl = "";

    JSONObject json() {
      JSONObject out = new JSONObject();
      try {
        out.put("id", id);
        out.put("name", name);
        out.put("model", model);
        out.put("manufacturer", manufacturer);
      } catch (Exception ignored) { }
      return out;
    }
  }

  private static final class HttpResult {
    int status = 0;
    Map<String, String> headers = new HashMap<String, String>();
    byte[] body = new byte[0];

    String header(String name) {
      String value = headers.get(name.toLowerCase(Locale.US));
      return value == null ? "" : value;
    }
  }

  private static final class HttpLite {
    static HttpResult request(String method, String urlText, Map<String, String> extraHeaders,
        byte[] body, int maxBytes, int connectMs, int readMs) throws IOException {
      Socket socket = new Socket();
      HttpResult out = new HttpResult();
      try {
        URL url = new URL(urlText);
        String protocol = url.getProtocol().toLowerCase(Locale.US);
        if (!protocol.equals("http") && !protocol.equals("https")) throw new IOException("不支持的设备地址");
        String host = url.getHost();
        int port = url.getPort() > 0 ? url.getPort() : (protocol.equals("https") ? 443 : 80);
        socket.connect(new InetSocketAddress(host, port), connectMs);
        socket.setSoTimeout(readMs);
        if (protocol.equals("https")) {
          SSLSocket ssl = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault())
              .createSocket(socket, host, port, true);
          ssl.startHandshake();
          socket = ssl;
        }
        OutputStream rawOut = new BufferedOutputStream(socket.getOutputStream());
        String file = url.getFile();
        if (file == null || file.isEmpty()) file = "/";
        StringBuilder request = new StringBuilder();
        request.append(method).append(' ').append(file).append(" HTTP/1.1\r\n");
        request.append("Host: ").append(host);
        if (port != (protocol.equals("https") ? 443 : 80)) request.append(':').append(port);
        request.append("\r\nAccept: */*\r\nAccept-Encoding: identity\r\nConnection: close\r\n");
        if (extraHeaders != null) {
          for (Map.Entry<String, String> header : extraHeaders.entrySet()) {
            request.append(header.getKey()).append(": ").append(header.getValue()).append("\r\n");
          }
        }
        if (body != null && body.length > 0) request.append("Content-Length: ").append(body.length).append("\r\n");
        request.append("\r\n");
        rawOut.write(request.toString().getBytes(StandardCharsets.ISO_8859_1));
        if (body != null && body.length > 0) rawOut.write(body);
        rawOut.flush();
        InputStream in = new BufferedInputStream(socket.getInputStream());
        String statusLine = readLine(in);
        if (statusLine == null || statusLine.isEmpty()) throw new IOException("设备没有回应");
        String[] parts = statusLine.split(" ", 3);
        if (parts.length < 2) throw new IOException("设备返回了无法识别的数据");
        try { out.status = Integer.parseInt(parts[1].trim()); } catch (Exception ignored) { throw new IOException("设备返回了无法识别的数据"); }
        while (true) {
          String line = readLine(in);
          if (line == null || line.isEmpty()) break;
          int colon = line.indexOf(':');
          if (colon <= 0) continue;
          out.headers.put(line.substring(0, colon).trim().toLowerCase(Locale.US), line.substring(colon + 1).trim());
        }
        if ("HEAD".equalsIgnoreCase(method)) {
          out.body = new byte[0];
        } else if (out.header("transfer-encoding").toLowerCase(Locale.US).contains("chunked")) {
          out.body = readChunked(in, maxBytes);
        } else {
          int length = -1;
          try { length = Integer.parseInt(out.header("content-length")); } catch (Exception ignored) { }
          if (length >= 0) out.body = readFixed(in, Math.min(length, maxBytes));
          else out.body = readToEnd(in, maxBytes);
        }
        return out;
      } finally {
        try { socket.close(); } catch (Exception ignored) { }
      }
    }

    private static String readLine(InputStream in) throws IOException {
      ByteArrayOutputStream buffer = new ByteArrayOutputStream();
      int current;
      while ((current = in.read()) >= 0) {
        if (current == '\n') break;
        if (current != '\r') buffer.write(current);
        if (buffer.size() > 65536) throw new IOException("设备响应过长");
      }
      if (buffer.size() == 0 && current < 0) return null;
      return new String(buffer.toByteArray(), StandardCharsets.ISO_8859_1);
    }

    private static byte[] readFixed(InputStream in, int length) throws IOException {
      if (length <= 0) return new byte[0];
      byte[] data = new byte[length];
      int total = 0;
      while (total < length) {
        int read = in.read(data, total, length - total);
        if (read <= 0) break;
        total += read;
      }
      if (total == length) return data;
      byte[] out = new byte[total];
      System.arraycopy(data, 0, out, 0, total);
      return out;
    }

    private static byte[] readToEnd(InputStream in, int maxBytes) throws IOException {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] buffer = new byte[8192];
      int read;
      while (out.size() < maxBytes && (read = in.read(buffer, 0, Math.min(buffer.length, maxBytes - out.size()))) > 0) {
        out.write(buffer, 0, read);
      }
      return out.toByteArray();
    }

    private static byte[] readChunked(InputStream in, int maxBytes) throws IOException {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      while (out.size() < maxBytes) {
        String line = readLine(in);
        if (line == null) break;
        int cut = line.indexOf(';');
        if (cut >= 0) line = line.substring(0, cut);
        int size;
        try { size = Integer.parseInt(line.trim(), 16); } catch (Exception ignored) { break; }
        if (size <= 0) break;
        byte[] chunk = readFixed(in, Math.min(size, maxBytes - out.size()));
        out.write(chunk, 0, chunk.length);
        if (chunk.length < size) break;
        readLine(in);
      }
      return out.toByteArray();
    }
  }
}
