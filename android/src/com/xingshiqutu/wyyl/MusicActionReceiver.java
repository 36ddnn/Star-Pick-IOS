package com.xingshiqutu.wyyl;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** 通知栏与锁屏控制按钮转交给网页播放器处理。 */
public class MusicActionReceiver extends BroadcastReceiver {
  public static final String ACTION_PREV = "com.xingshiqutu.wyyl.MUSIC_PREV";
  public static final String ACTION_TOGGLE = "com.xingshiqutu.wyyl.MUSIC_TOGGLE";
  public static final String ACTION_NEXT = "com.xingshiqutu.wyyl.MUSIC_NEXT";
  public static final String ACTION_CLOSE = "com.xingshiqutu.wyyl.MUSIC_CLOSE";

  @Override
  public void onReceive(Context context, Intent intent) {
    if (intent == null) return;
    String action = intent.getAction();
    if (ACTION_PREV.equals(action)) MainActivity.dispatchMediaAction("prev");
    else if (ACTION_TOGGLE.equals(action)) MainActivity.dispatchMediaAction("toggle");
    else if (ACTION_NEXT.equals(action)) MainActivity.dispatchMediaAction("next");
    else if (ACTION_CLOSE.equals(action)) MainActivity.dispatchMediaAction("close");
  }
}
