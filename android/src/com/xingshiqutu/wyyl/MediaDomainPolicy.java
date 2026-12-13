package com.xingshiqutu.wyyl;

import android.content.Context;
import android.content.res.AssetManager;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Media CDN allow-list. Only hosts shipped under assets/domains may be proxied or
 * written to the gallery, so a tampered parse response cannot turn the app into a
 * generic downloader.
 *
 * <p>CDN pools rotate host names constantly (v3-dy-o, v3-dy-ov, v26-web, …), so a
 * literal host comparison rejects valid media and playback dies with HTTP 403.
 * Entries are therefore matched against their registrable suffix as well: a listing
 * for {@code v11-o.douyinvod.com} also accepts {@code v3-web.douyinvod.com} and
 * {@code douyinvod.com}, but never an unrelated host such as {@code douyinvod.com.evil}.
 */
public final class MediaDomainPolicy {
  private static final Set<String> VIDEO = new HashSet<>();
  private static final Set<String> IMAGE = new HashSet<>();
  private static final Set<String> VIDEO_SUFFIX = new HashSet<>();
  private static final Set<String> IMAGE_SUFFIX = new HashSet<>();
  private static boolean loaded = false;

  private MediaDomainPolicy() {
  }

  public static synchronized boolean allows(Context context, String address, String type) {
    if (address == null || address.isEmpty()) return false;
    load(context);
    String host = hostOf(address);
    if (host.isEmpty()) return false;
    if ("image".equals(type)) return matches(host, IMAGE, IMAGE_SUFFIX);
    if ("video".equals(type)) return matches(host, VIDEO, VIDEO_SUFFIX);
    return matches(host, VIDEO, VIDEO_SUFFIX) || matches(host, IMAGE, IMAGE_SUFFIX);
  }

  /** Playback only reads bytes, so a poster served from a video CDN (or the reverse) is fine. */
  public static synchronized boolean allowsAny(Context context, String address) {
    if (address == null || address.isEmpty()) return false;
    load(context);
    String host = hostOf(address);
    if (host.isEmpty()) return false;
    return matches(host, VIDEO, VIDEO_SUFFIX) || matches(host, IMAGE, IMAGE_SUFFIX);
  }

  private static boolean matches(String host, Set<String> exact, Set<String> suffix) {
    if (exact.contains(host)) return true;
    return suffix.contains(suffixOf(host));
  }

  /** "com.cn" and friends are public suffixes; a bare suffix there would allow every Chinese domain. */
  private static final Set<String> MULTI_LEVEL = new HashSet<>(Arrays.asList(
    "com.cn", "net.cn", "org.cn", "gov.cn", "edu.cn", "ac.cn",
    "com.hk", "com.tw", "com.sg", "com.au", "co.uk", "co.jp", "com.br"));

  private static String suffixOf(String host) {
    String[] parts = host.split("\\.");
    if (parts.length < 2) return host;
    int n = parts.length;
    String last2 = parts[n - 2] + "." + parts[n - 1];
    if (MULTI_LEVEL.contains(last2)) {
      return n >= 3 ? parts[n - 3] + "." + last2 : host;
    }
    return last2;
  }

  private static String hostOf(String address) {
    try {
      URL url = new URL(address);
      String scheme = url.getProtocol();
      if (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme)) return "";
      String host = url.getHost();
      return host == null ? "" : host.toLowerCase(Locale.US);
    } catch (Exception error) {
      return "";
    }
  }

  private static void load(Context context) {
    if (loaded || context == null) return;
    AssetManager assets = context.getAssets();
    read(assets, "domains/video_domains.txt", VIDEO, VIDEO_SUFFIX);
    read(assets, "domains/image_domains.txt", IMAGE, IMAGE_SUFFIX);
    loaded = true;
  }

  private static void read(AssetManager assets, String path, Set<String> target, Set<String> suffix) {
    BufferedReader reader = null;
    try {
      reader = new BufferedReader(new InputStreamReader(assets.open(path), "UTF-8"));
      String line;
      while ((line = reader.readLine()) != null) {
        line = line.trim();
        if (line.isEmpty() || line.startsWith("#")) continue;
        int scheme = line.indexOf("://");
        if (scheme >= 0) line = line.substring(scheme + 3);
        int slash = line.indexOf('/');
        if (slash >= 0) line = line.substring(0, slash);
        int colon = line.indexOf(':');
        if (colon >= 0) line = line.substring(0, colon);
        line = line.toLowerCase(Locale.US);
        if (!line.isEmpty()) {
          target.add(line);
          suffix.add(suffixOf(line));
        }
      }
    } catch (Exception ignored) {
    } finally {
      if (reader != null) {
        try {
          reader.close();
        } catch (Exception ignored) { }
      }
    }
  }
}
