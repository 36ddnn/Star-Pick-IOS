package com.xingshiqutu.wyyl;

import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

// 播放期间把进程挂到前台：没有前台服务时，息屏或长时间后台会被系统当作可回收进程杀掉，
// 音乐随之中断，下次打开又回到首页。这里只负责“保持前台”这件事，播放器仍在 MainActivity。
public class MusicPlaybackService extends Service {
  public static final int NOTIF_ID = 7401;
  private static Notification pending;
  private static volatile boolean active = false;

  
  public static void start(Context context, Notification notification) {
    if (context == null || notification == null) return;
    if (active) return;
    pending = notification;
    try {
      Intent intent = new Intent(context, MusicPlaybackService.class);
      if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(intent);
      else context.startService(intent);
    } catch (Exception ignored) { }
  }

  public static void stop(Context context) {
    pending = null;
    active = false;
    if (context == null) return;
    try { context.stopService(new Intent(context, MusicPlaybackService.class)); } catch (Exception ignored) { }
  }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    Notification notification = pending;
    if (notification == null) {
      stopSelf();
      return START_NOT_STICKY;
    }
    try {
      if (Build.VERSION.SDK_INT >= 29) {
        startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
      } else {
        startForeground(NOTIF_ID, notification);
      }
      active = true;
    } catch (Exception ignored) {
      stopSelf();
    }
    return START_NOT_STICKY;
  }

  @Override
  public void onDestroy() {
    active = false;
    pending = null;
    super.onDestroy();
  }

  @Override
  public IBinder onBind(Intent intent) {
    return null;
  }
}
