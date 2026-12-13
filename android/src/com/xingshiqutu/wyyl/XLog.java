package com.xingshiqutu.wyyl;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.util.Log;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.text.SimpleDateFormat;
import java.util.ArrayDeque;
import java.util.Date;
import java.util.Deque;
import java.util.Locale;

/**
 * 日志版的运行日志：环形内存 + 追加文件。
 * 只有 versionName 以 "-log" 结尾的包才启用，正式包不写任何东西。
 * 设置页的「运行日志」读取 dump()，分享时走 shareText；调试时 adb pull files/run.log。
 */
public final class XLog {
  private static final String TAG = "XSPick";
  private static final int RING_MAX = 800;
  private static final long FILE_MAX = 512L * 1024L;
  private static final Object LOCK = new Object();
  private static final Deque<String> RING = new ArrayDeque<String>();
  private static final SimpleDateFormat STAMP = new SimpleDateFormat("MM-dd HH:mm:ss.SSS", Locale.US);

  private static boolean enabled = false;
  private static File logFile = null;
  private static String versionName = "";

  private XLog() {}

  public static void init(Context context) {
    try {
      versionName = versionName(context);
      enabled = versionName.endsWith("-log");
      logFile = new File(context.getFilesDir(), "run.log");
      if (!enabled) return;
      if (logFile.length() > FILE_MAX) {
        File old = new File(context.getFilesDir(), "run.old.log");
        if (old.exists()) old.delete();
        logFile.renameTo(old);
      }
      installCrashHandler();
      add("app", "==== log build start " + STAMP.format(new Date()) + " ====");
      add("app", "device=" + Build.MANUFACTURER + " " + Build.MODEL
          + " sdk=" + Build.VERSION.SDK_INT + " version=" + versionName);
    } catch (Throwable ignored) {
      enabled = false;
    }
  }

  public static boolean enabled() {
    return enabled;
  }

  public static void add(String tag, String message) {
    if (!enabled) return;
    String text = message == null ? "null" : message;
    String line;
    synchronized (LOCK) {
      line = STAMP.format(new Date()) + " [" + tag + "] " + text;
      RING.addLast(line);
      while (RING.size() > RING_MAX) RING.removeFirst();
      appendLine(line);
    }
    Log.d(TAG, line);
  }

  public static String dump() {
    if (!enabled) return "";
    synchronized (LOCK) {
      StringBuilder builder = new StringBuilder();
      for (String line : RING) builder.append(line).append('\n');
      return builder.toString();
    }
  }

  public static void clear() {
    if (!enabled) return;
    synchronized (LOCK) {
      RING.clear();
      try {
        if (logFile != null && logFile.exists()) logFile.delete();
      } catch (Throwable ignored) {
      }
    }
    add("app", "---- log cleared ----");
  }

  private static void appendLine(String line) {
    if (logFile == null) return;
    FileOutputStream out = null;
    try {
      if (logFile.length() > FILE_MAX) {
        File old = new File(logFile.getParentFile(), "run.old.log");
        if (old.exists()) old.delete();
        logFile.renameTo(old);
      }
      out = new FileOutputStream(logFile, true);
      out.write((line + "\n").getBytes("UTF-8"));
      out.flush();
    } catch (Throwable ignored) {
    } finally {
      if (out != null) {
        try {
          out.close();
        } catch (IOException ignored) {
        }
      }
    }
  }

  private static void installCrashHandler() {
    final Thread.UncaughtExceptionHandler previous = Thread.getDefaultUncaughtExceptionHandler();
    Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
      @Override
      public void uncaughtException(Thread thread, Throwable error) {
        try {
          StringWriter buffer = new StringWriter();
          error.printStackTrace(new PrintWriter(buffer));
          add("crash", "thread=" + thread.getName());
          add("crash", buffer.toString());
        } catch (Throwable ignored) {
        }
        if (previous != null) previous.uncaughtException(thread, error);
      }
    });
  }

  private static String versionName(Context context) {
    try {
      PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
      return info.versionName == null ? "" : info.versionName;
    } catch (Throwable ignored) {
      return "";
    }
  }
}
