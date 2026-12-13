package com.xingshiqutu.wyyl;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.text.InputType;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** 用户主动开启后显示的悬浮窗，提供与主页一致的粘贴、解析、保存和复制操作。 */
public class FloatingService extends Service {
  private static final String CHANNEL_ID = "xingshi_floating";
  private static final int NOTIFICATION_ID = 7301;
  private static final int TEXT = 0xFF0B1F3A;
  private static final int MUTED = 0xFF65758C;
  private static final int LINE = 0xFFDDE4EF;
  private static final int SURFACE = 0xFFF3F6FB;
  private static final int ACCENT = 0xFF022161;

  private final Handler main = new Handler(Looper.getMainLooper());
  private WindowManager windowManager;
  private FrameLayout bubble;
  private LinearLayout panel;
  private WindowManager.LayoutParams bubbleParams;
  private WindowManager.LayoutParams panelParams;
  private boolean attached = false;
  private boolean panelShown = false;
  private EditText input;
  private TextView statusView;
  private TextView resultTitle;
  private LinearLayout resultActions;
  private TextView copyButton;
  private LinearLayout allList;
  private TextView allToggle;
  private JSONArray items = new JSONArray();
  private String directUrl = "";
  private String currentTitle = "";
  private boolean parsing = false;
  private boolean cfgDirect = false;
  private boolean cfgAutoSave = false;
  private boolean cfgShowTitle = true;
  private boolean cfgShowLink = true;
  private boolean cfgTapClose = true;

  @Override
  public void onCreate() {
    super.onCreate();
    startAsForeground();
  }

  private void startAsForeground() {
    try {
      NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
      if (Build.VERSION.SDK_INT >= 26 && manager != null) {
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, getString(R.string.floating_channel), NotificationManager.IMPORTANCE_LOW);
        channel.setDescription("保持快捷悬浮窗在后台可用");
        channel.setShowBadge(false);
        manager.createNotificationChannel(channel);
      }
      Intent open = new Intent(this, MainActivity.class);
      open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
      PendingIntent pending = PendingIntent.getActivity(this, 0, open,
          Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE : PendingIntent.FLAG_UPDATE_CURRENT);
      Notification.Builder builder = Build.VERSION.SDK_INT >= 26
          ? new Notification.Builder(this, CHANNEL_ID)
          : new Notification.Builder(this);
      builder.setContentTitle(getString(R.string.floating_title))
          .setContentText(getString(R.string.floating_text))
          .setSmallIcon(R.mipmap.ic_launcher)
          .setContentIntent(pending)
          .setOngoing(true)
          .setShowWhen(false);
      Notification notification = builder.build();
      if (Build.VERSION.SDK_INT >= 34) {
        startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      } else {
        startForeground(NOTIFICATION_ID, notification);
      }
    } catch (Exception ignored) {
    }
  }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    SharedPreferences prefs = getSharedPreferences("xingshi_prefs", Context.MODE_PRIVATE);
    boolean enabled = prefs.getBoolean("floating_enabled", false);
    if (!enabled || !Settings.canDrawOverlays(this)) {
      stopSelf();
      return START_NOT_STICKY;
    }
    loadConfig();
    showBubble();
    return START_STICKY;
  }

  private void loadConfig() {
    try {
      SharedPreferences prefs = getSharedPreferences("xingshi_prefs", Context.MODE_PRIVATE);
      JSONObject config = new JSONObject(prefs.getString("floating_config", "{}"));
      cfgDirect = config.optBoolean("directParse", false);
      cfgAutoSave = config.optBoolean("autoSave", false);
      cfgShowTitle = config.optBoolean("showTitle", true);
      cfgShowLink = config.optBoolean("showLink", true);
      cfgTapClose = config.optBoolean("tapClose", true);
    } catch (Exception ignored) {
      cfgDirect = false;
      cfgAutoSave = false;
      cfgShowTitle = true;
      cfgShowLink = true;
      cfgTapClose = true;
    }
  }

  private int dp(float value) {
    return Math.round(value * getResources().getDisplayMetrics().density);
  }

  private void textSize(TextView view, float size) {
    view.setTextSize(TypedValue.COMPLEX_UNIT_SP, size);
  }

  private GradientDrawable roundRect(int fill, int stroke, float radius) {
    GradientDrawable shape = new GradientDrawable();
    shape.setShape(GradientDrawable.RECTANGLE);
    shape.setColor(fill);
    shape.setCornerRadius(dp(radius));
    if (stroke != 0) shape.setStroke(dp(1), stroke);
    return shape;
  }

  private void showBubble() {
    if (attached) return;
    try {
      windowManager = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
      if (windowManager == null) return;
      DisplayMetrics metrics = getResources().getDisplayMetrics();
      int size = dp(32);
      bubble = new FrameLayout(this);
      GradientDrawable shape = new GradientDrawable();
      shape.setShape(GradientDrawable.OVAL);
      shape.setColor(Color.TRANSPARENT);
      shape.setStroke(dp(1), TEXT);
      bubble.setBackground(shape);
      bubble.setElevation(dp(4));

      ImageView mark = new ImageView(this);
      mark.setImageResource(R.drawable.ic_floating_spark);
      FrameLayout.LayoutParams markParams = new FrameLayout.LayoutParams(dp(18), dp(18));
      markParams.gravity = Gravity.CENTER;
      bubble.addView(mark, markParams);
      bubble.setContentDescription("星拾取图悬浮窗");

      int type = Build.VERSION.SDK_INT >= 26
          ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
          : WindowManager.LayoutParams.TYPE_PHONE;
      bubbleParams = new WindowManager.LayoutParams(
          size, size, type,
          WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
              | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS
              | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
          PixelFormat.TRANSLUCENT);
      bubbleParams.gravity = Gravity.TOP | Gravity.START;
      bubbleParams.x = Math.max(dp(8), metrics.widthPixels - size - dp(10));
      bubbleParams.y = Math.round(metrics.heightPixels * 0.56f);

      bubble.setOnTouchListener(new View.OnTouchListener() {
        private int startX;
        private int startY;
        private float touchX;
        private float touchY;
        private long downAt;
        private boolean moved;

        @Override
        public boolean onTouch(View view, MotionEvent event) {
          switch (event.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
              startX = bubbleParams.x;
              startY = bubbleParams.y;
              touchX = event.getRawX();
              touchY = event.getRawY();
              downAt = System.currentTimeMillis();
              moved = false;
              view.animate().scaleX(0.94f).scaleY(0.94f).setDuration(90).start();
              return true;
            case MotionEvent.ACTION_MOVE: {
              float dx = event.getRawX() - touchX;
              float dy = event.getRawY() - touchY;
              if (Math.abs(dx) > dp(5) || Math.abs(dy) > dp(5)) moved = true;
              if (moved) {
                int width = bubble.getWidth() > 0 ? bubble.getWidth() : size;
                int height = bubble.getHeight() > 0 ? bubble.getHeight() : size;
                int maxX = Math.max(0, metrics.widthPixels - width);
                int maxY = Math.max(0, metrics.heightPixels - height);
                bubbleParams.x = Math.min(Math.max(startX + (int) dx, 0), maxX);
                bubbleParams.y = Math.min(Math.max(startY + (int) dy, 0), maxY);
                try { windowManager.updateViewLayout(bubble, bubbleParams); } catch (Exception ignored) {}
              }
              return true;
            }
            case MotionEvent.ACTION_UP:
              view.animate().scaleX(1f).scaleY(1f).setDuration(160).start();
              long held = System.currentTimeMillis() - downAt;
              if (!moved && held < 650) {
                if (authActive()) {
                  showPanel();
                } else {
                  promptForAuth();
                }
              } else if (!moved && held >= 650) {
                openApp("");
              }
              return true;
            case MotionEvent.ACTION_CANCEL:
              view.animate().scaleX(1f).scaleY(1f).setDuration(120).start();
              return true;
          }
          return false;
        }
      });

      windowManager.addView(bubble, bubbleParams);
      attached = true;
    } catch (Exception ignored) {
      stopSelf();
    }
  }

  private TextView actionButton(String label, boolean primary) {
    TextView button = new TextView(this);
    button.setText(label);
    button.setGravity(Gravity.CENTER);
    textSize(button, 12);
    button.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
    button.setTextColor(primary ? Color.WHITE : TEXT);
    button.setBackground(roundRect(primary ? ACCENT : SURFACE, primary ? 0 : LINE, 6));
    button.setPadding(dp(8), 0, dp(8), 0);
    return button;
  }

  private void showPanel() {
    if (!authActive()) {
      promptForAuth();
      return;
    }
    loadConfig();
    try {
      if (panel == null) buildPanel();
      if (panelShown) return;
      DisplayMetrics metrics = getResources().getDisplayMetrics();
      int width = Math.min(dp(304), metrics.widthPixels - dp(24));
      panel.measure(
          View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
          View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
      int height = Math.max(dp(120), panel.getMeasuredHeight());
      int type = Build.VERSION.SDK_INT >= 26
          ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
          : WindowManager.LayoutParams.TYPE_PHONE;
      panelParams = new WindowManager.LayoutParams(
          width, WindowManager.LayoutParams.WRAP_CONTENT, type,
          WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
              | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
              | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
          PixelFormat.TRANSLUCENT);
      panelParams.gravity = Gravity.TOP | Gravity.START;
      panel.setOnTouchListener(new View.OnTouchListener() {
        @Override public boolean onTouch(View view, MotionEvent event) {
          if (cfgTapClose && event.getActionMasked() == MotionEvent.ACTION_OUTSIDE) {
            hidePanel();
            return true;
          }
          return false;
        }
      });

      int size = dp(32);
      int gap = dp(8);
      int margin = dp(8);
      int minY = statusBarHeight() + dp(4);
      int maxX = Math.max(margin, metrics.widthPixels - width - margin);
      int maxY = Math.max(minY, metrics.heightPixels - height - margin);

      int x = bubbleParams.x + (size - width) / 2;
      panelParams.x = Math.min(Math.max(x, margin), maxX);

      int above = bubbleParams.y - height - gap;
      if (above >= minY) {
        panelParams.y = above;
      } else {
        panelParams.y = Math.min(maxY, Math.max(minY, bubbleParams.y + size + gap));
      }
      panelParams.y = Math.min(Math.max(panelParams.y, minY), maxY);
      panelParams.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE;
      windowManager.addView(panel, panelParams);
      panelShown = true;
      bubble.setVisibility(View.GONE);
    } catch (Exception error) {
      toastInPanel("悬浮窗打开失败");
    }
  }

  private int statusBarHeight() {
    int id = getResources().getIdentifier("status_bar_height", "dimen", "android");
    return id > 0 ? getResources().getDimensionPixelSize(id) : dp(24);
  }

  private void hidePanel() {
    try {
      if (panel != null && panelShown) windowManager.removeView(panel);
    } catch (Exception ignored) { }
    panelShown = false;
    if (bubble != null) bubble.setVisibility(View.VISIBLE);
  }

  private void buildPanel() {
    panel = new LinearLayout(this);
    panel.setOrientation(LinearLayout.VERTICAL);
    panel.setPadding(dp(12), dp(10), dp(12), dp(12));
    panel.setBackground(roundRect(0xFFFFFFFF, LINE, 16));
    panel.setElevation(dp(14));

    LinearLayout head = new LinearLayout(this);
    head.setOrientation(LinearLayout.HORIZONTAL);
    head.setGravity(Gravity.CENTER_VERTICAL);
    TextView title = new TextView(this);
    title.setText("星拾取图");
    title.setTextColor(TEXT);
    textSize(title, 14);
    title.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
    LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(0, dp(32), 1);
    head.addView(title, titleParams);
    title.setContentDescription("拖动标题移动悬浮窗");
    title.setOnTouchListener(new View.OnTouchListener() {
      private int startX;
      private int startY;
      private float downX;
      private float downY;
      private boolean moved;

      @Override
      public boolean onTouch(View view, MotionEvent event) {
        if (panelParams == null) return false;
        switch (event.getActionMasked()) {
          case MotionEvent.ACTION_DOWN:
            startX = panelParams.x;
            startY = panelParams.y;
            downX = event.getRawX();
            downY = event.getRawY();
            moved = false;
            return true;
          case MotionEvent.ACTION_MOVE: {
            float dx = event.getRawX() - downX;
            float dy = event.getRawY() - downY;
            if (Math.abs(dx) > dp(3) || Math.abs(dy) > dp(3)) moved = true;
            if (!moved) return true;
            DisplayMetrics metrics = getResources().getDisplayMetrics();
            int maxX = Math.max(dp(8), metrics.widthPixels - panel.getWidth() - dp(8));
            int maxY = Math.max(dp(8), metrics.heightPixels - panel.getHeight() - dp(8));
            panelParams.x = Math.min(Math.max(startX + (int) dx, dp(8)), maxX);
            panelParams.y = Math.min(Math.max(startY + (int) dy, statusBarHeight() + dp(4)), maxY);
            try { windowManager.updateViewLayout(panel, panelParams); } catch (Exception ignored) { }
            return true;
          }
          case MotionEvent.ACTION_UP:
          case MotionEvent.ACTION_CANCEL:
            return true;
        }
        return false;
      }
    });
    TextView close = new TextView(this);
    close.setText("收起");
    close.setTextColor(MUTED);
    textSize(close, 12);
    close.setGravity(Gravity.CENTER);
    close.setPadding(dp(8), 0, 0, 0);
    close.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { hidePanel(); }
    });
    head.addView(close, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(32)));
    panel.addView(head);

    input = new EditText(this);
    input.setHint("粘贴短视频链接");
    input.setHintTextColor(MUTED);
    input.setTextColor(TEXT);
    input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
    input.setMinLines(2);
    input.setMaxLines(4);
    input.setGravity(Gravity.TOP | Gravity.START);
    textSize(input, 13);
    input.setPadding(dp(10), dp(8), dp(10), dp(8));
    input.setBackground(roundRect(SURFACE, 0, 10));
    LinearLayout.LayoutParams inputParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    inputParams.topMargin = dp(8);
    panel.addView(input, inputParams);

    LinearLayout actions = new LinearLayout(this);
    actions.setOrientation(LinearLayout.HORIZONTAL);
    actions.setGravity(Gravity.CENTER_VERTICAL);
    LinearLayout.LayoutParams actionsParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(36));
    actionsParams.topMargin = dp(8);
    TextView paste = actionButton("粘贴", false);
    TextView parse = actionButton("解析", true);
    TextView clear = actionButton("清空", false);
    LinearLayout.LayoutParams itemParams = new LinearLayout.LayoutParams(0, dp(36), 1);
    itemParams.rightMargin = dp(6);
    actions.addView(paste, itemParams);
    LinearLayout.LayoutParams parseParams = new LinearLayout.LayoutParams(0, dp(36), 1.25f);
    parseParams.rightMargin = dp(6);
    actions.addView(parse, parseParams);
    actions.addView(clear, new LinearLayout.LayoutParams(0, dp(36), 1));
    panel.addView(actions, actionsParams);

    statusView = new TextView(this);
    statusView.setText("粘贴链接后点击解析");
    statusView.setTextColor(MUTED);
    textSize(statusView, 11);
    statusView.setPadding(0, dp(8), 0, 0);
    panel.addView(statusView);

    resultTitle = new TextView(this);
    resultTitle.setTextColor(TEXT);
    textSize(resultTitle, 13);
    resultTitle.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
    resultTitle.setMaxLines(2);
    resultTitle.setVisibility(View.GONE);
    LinearLayout.LayoutParams resultTitleParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    resultTitleParams.topMargin = dp(8);
    panel.addView(resultTitle, resultTitleParams);

    resultActions = new LinearLayout(this);
    resultActions.setOrientation(LinearLayout.HORIZONTAL);
    resultActions.setVisibility(View.GONE);
    LinearLayout.LayoutParams resultParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(36));
    resultParams.topMargin = dp(8);
    TextView save = actionButton("保存", true);
    TextView copy = actionButton("复制直链", false);
    copyButton = copy;
    allToggle = actionButton("全部内容", false);
    LinearLayout.LayoutParams saveParams = new LinearLayout.LayoutParams(0, dp(36), 1);
    saveParams.rightMargin = dp(6);
    resultActions.addView(save, saveParams);
    LinearLayout.LayoutParams copyParams = new LinearLayout.LayoutParams(0, dp(36), 1.2f);
    copyParams.rightMargin = dp(6);
    resultActions.addView(copy, copyParams);
    resultActions.addView(allToggle, new LinearLayout.LayoutParams(0, dp(36), 1.2f));
    panel.addView(resultActions, resultParams);

    ScrollView allScroll = new ScrollView(this);
    allScroll.setVisibility(View.GONE);
    allList = new LinearLayout(this);
    allList.setOrientation(LinearLayout.VERTICAL);
    allScroll.addView(allList);
    LinearLayout.LayoutParams allParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(180));
    allParams.topMargin = dp(8);
    panel.addView(allScroll, allParams);
    final ScrollView allScrollRef = allScroll;

    paste.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { pasteClipboard(); }
    });
    parse.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { startParse(); }
    });
    clear.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { clearInput(); }
    });
    save.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { saveItem(0); }
    });
    copy.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { copyDirect(); }
    });
    allToggle.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) {
        if (items.length() == 0) {
          toastInPanel("暂无解析内容");
          return;
        }
        allScrollRef.setVisibility(allScrollRef.getVisibility() == View.VISIBLE ? View.GONE : View.VISIBLE);
      }
    });
  }

  private void pasteClipboard() {
    loadConfig();
    try {
      ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
      if (cm == null || !cm.hasPrimaryClip()) {
        toastInPanel("剪切板为空");
        return;
      }
      ClipData clip = cm.getPrimaryClip();
      if (clip == null || clip.getItemCount() == 0) {
        toastInPanel("剪切板为空");
        return;
      }
      CharSequence text = clip.getItemAt(0).coerceToText(this);
      String value = text == null ? "" : text.toString().trim();
      if (value.isEmpty()) {
        toastInPanel("剪切板为空");
        return;
      }
      input.setText(value);
      input.setSelection(value.length());
      items = new JSONArray();
      directUrl = "";
      currentTitle = "";
      resultTitle.setVisibility(View.GONE);
      resultActions.setVisibility(View.GONE);
      allList.removeAllViews();
      if (cfgDirect) {
        startParse();
      } else {
        statusView.setText("已粘贴，点击解析");
      }
    } catch (Exception error) {
      toastInPanel("粘贴失败");
    }
  }

  private void clearInput() {
    input.setText("");
    items = new JSONArray();
    directUrl = "";
    currentTitle = "";
    resultTitle.setVisibility(View.GONE);
    resultActions.setVisibility(View.GONE);
    allList.removeAllViews();
    statusView.setText("已清空");
  }

  private void startParse() {
    if (parsing) return;
    loadConfig();
    if (!authActive()) {
      promptForAuth();
      return;
    }
    String raw = input.getText() == null ? "" : input.getText().toString();
    final String url = extractUrl(raw);
    if (url.isEmpty()) {
      statusView.setText("请先粘贴短视频链接");
      return;
    }
    String[] account = loadAccount();
    if (account == null) {
      statusView.setText("请先打开应用并完成一次解析");
      return;
    }
    parsing = true;
    statusView.setText("正在解析，请稍候…");
    final String uid = account[0];
    final String key = account[1];
    new Thread(new Runnable() {
      @Override public void run() {
        try {
          String endpoint = "https://api.videoparse.cn/home/api?type=dsp&uid=" + URLEncoder.encode(uid, "UTF-8")
              + "&key=" + URLEncoder.encode(key, "UTF-8") + "&url=" + URLEncoder.encode(url, "UTF-8");
          String body = readUrl(endpoint);
          JSONObject json = new JSONObject(body);
          final int code = json.optInt("code", 0);
          if (code != 200) {
            final String message = json.optString("msg", "解析失败");
            main.post(new Runnable() {
              @Override public void run() {
                parsing = false;
                statusView.setText(message);
              }
            });
            return;
          }
          final JSONObject data = json.optJSONObject("data");
          if (data != null) consumeCountUse();
          main.post(new Runnable() {
            @Override public void run() {
              parsing = false;
              renderResult(data);
            }
          });
        } catch (final Exception error) {
          main.post(new Runnable() {
            @Override public void run() {
              parsing = false;
              statusView.setText("解析失败，请检查网络或剩余点数");
            }
          });
        }
      }
    }).start();
  }

  private JSONObject loadAppData() {
    try {
      File file = new File(getFilesDir(), "xingshi-data.json");
      if (!file.exists()) return null;
      return new JSONObject(readFile(file));
    } catch (Exception error) {
      return null;
    }
  }

  private boolean authActive() {
    JSONObject data = loadAppData();
    if (data == null) return false;
    JSONObject auth = data.optJSONObject("auth");
    if (auth == null) return false;
    if ("count".equals(auth.optString("mode", "time"))) {
      return auth.optInt("remaining", 0) > 0;
    }
    long expiresAt = auth.optLong("expiresAt", 0L);
    return expiresAt > System.currentTimeMillis();
  }

  private void consumeCountUse() {
    JSONObject data = loadAppData();
    if (data == null) return;
    JSONObject auth = data.optJSONObject("auth");
    if (auth == null || !"count".equals(auth.optString("mode", "time"))) return;
    int remaining = Math.max(0, auth.optInt("remaining", 0));
    if (remaining <= 0) return;
    try {
      auth.put("remaining", remaining - 1);
      writeAppData(data);
    } catch (Exception ignored) {
    }
  }

  private void writeAppData(JSONObject data) throws Exception {
    File target = new File(getFilesDir(), "xingshi-data.json");
    File temp = new File(getFilesDir(), "xingshi-data.json.tmp");
    java.io.FileOutputStream output = new java.io.FileOutputStream(temp);
    try {
      output.write(data.toString().getBytes("UTF-8"));
      output.flush();
      output.getFD().sync();
    } finally {
      output.close();
    }
    if (!temp.renameTo(target)) {
      temp.delete();
      throw new java.io.IOException("rename failed");
    }
  }

  private void promptForAuth() {
    hidePanel();
    Toast.makeText(this, "授权已过期，请打开应用重新授权", Toast.LENGTH_SHORT).show();
    openApp("open_auth");
  }

  private String[] loadAccount() {
    JSONObject data = loadAppData();
    if (data == null) return null;
    JSONObject api = data.optJSONObject("api");
    if (api == null) return null;
    String uid = api.optString("uid", "");
    String key = api.optString("key", "");
    if (uid.isEmpty() || key.isEmpty()) return null;
    return new String[]{uid, key};
  }

  private String readFile(File file) throws Exception {
    BufferedReader reader = new BufferedReader(new InputStreamReader(new java.io.FileInputStream(file), "UTF-8"));
    StringBuilder builder = new StringBuilder();
    String line;
    while ((line = reader.readLine()) != null) builder.append(line);
    reader.close();
    return builder.toString();
  }

  private String readUrl(String address) throws Exception {
    HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
    connection.setConnectTimeout(15000);
    connection.setReadTimeout(30000);
    connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36");
    connection.setRequestProperty("Accept", "application/json,text/plain,*/*");
    try {
      int code = connection.getResponseCode();
      InputStream stream = code >= 400 ? connection.getErrorStream() : connection.getInputStream();
      if (stream == null) throw new IllegalStateException("empty response");
      BufferedReader reader = new BufferedReader(new InputStreamReader(stream, "UTF-8"));
      StringBuilder builder = new StringBuilder();
      char[] buffer = new char[4096];
      int count;
      while ((count = reader.read(buffer)) != -1) {
        builder.append(buffer, 0, count);
        if (builder.length() > 6 * 1024 * 1024) throw new IllegalStateException("response too large");
      }
      reader.close();
      return builder.toString();
    } finally {
      connection.disconnect();
    }
  }

  private void renderResult(JSONObject data) {
    if (data == null) {
      statusView.setText("解析结果为空");
      return;
    }
    loadConfig();
    currentTitle = data.optString("title", "未命名内容");
    List<JSONObject> list = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    collectMedia(list, seen, data.opt("live_photo"), "live");
    collectMedia(list, seen, data.opt("video"), "video");
    collectMedia(list, seen, data.opt("images"), "image");
    if (list.isEmpty()) collectMedia(list, seen, data.opt("cover"), "cover");
    items = new JSONArray();
    for (JSONObject item : list) items.put(item);
    directUrl = firstDirect(list);
    resultTitle.setText(currentTitle + "\n共 " + items.length() + " 项内容");
    resultTitle.setVisibility(cfgShowTitle ? View.VISIBLE : View.GONE);
    resultActions.setVisibility(View.VISIBLE);
    if (copyButton != null) {
      copyButton.setVisibility(cfgShowLink && !directUrl.isEmpty() ? View.VISIBLE : View.GONE);
    }
    statusView.setText(cfgAutoSave && items.length() > 0 ? "解析成功，正在自动保存…" : "解析成功");
    allList.removeAllViews();
    for (int i = 0; i < items.length(); i++) {
      JSONObject item = items.optJSONObject(i);
      if (item == null) continue;
      final int index = i;
      LinearLayout row = new LinearLayout(this);
      row.setOrientation(LinearLayout.HORIZONTAL);
      row.setGravity(Gravity.CENTER_VERTICAL);
      row.setPadding(0, dp(5), 0, dp(5));
      TextView label = new TextView(this);
      String kind = item.optString("kind", "media");
      label.setText((kind.equals("image") ? "图片 " : kind.equals("cover") ? "封面 " : kind.equals("live") ? "实况 " : "视频 ") + (i + 1));
      label.setTextColor(TEXT);
      textSize(label, 11);
      row.addView(label, new LinearLayout.LayoutParams(0, dp(30), 1));
      TextView save = actionButton("保存", false);
      save.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
      save.setOnClickListener(new View.OnClickListener() {
        @Override public void onClick(View v) { saveItem(index); }
      });
      row.addView(save, new LinearLayout.LayoutParams(dp(64), dp(30)));
      allList.addView(row);
    }
    if (cfgAutoSave && items.length() > 0) {
      main.postDelayed(new Runnable() {
        @Override public void run() {
          saveItem(0);
        }
      }, 220);
    }
  }

  private void collectMedia(List<JSONObject> out, Set<String> seen, Object value, String kind) {
    if (value == null || value == JSONObject.NULL) return;
    if (value instanceof JSONArray) {
      JSONArray array = (JSONArray) value;
      for (int i = 0; i < array.length(); i++) {
        collectMedia(out, seen, array.opt(i), kind);
      }
      return;
    }
    if (value instanceof JSONObject) {
      JSONObject object = (JSONObject) value;
      String url = firstString(object, new String[]{"video", "url", "image", "cover", "src"});
      if (url.isEmpty()) return;
      String title = object.optString("title", currentTitle);
      addMedia(out, seen, url, kind, title);
      return;
    }
    String url = String.valueOf(value);
    addMedia(out, seen, url, kind, currentTitle);
  }

  private String firstString(JSONObject object, String[] keys) {
    for (String key : keys) {
      String value = object.optString(key, "");
      if (!value.isEmpty()) return value;
    }
    return "";
  }

  private void addMedia(List<JSONObject> out, Set<String> seen, String rawUrl, String kind, String title) {
    String url = mediaUrl(rawUrl);
    if (url.isEmpty() || seen.contains(url)) return;
    seen.add(url);
    try {
      JSONObject item = new JSONObject();
      item.put("kind", kind);
      item.put("url", url);
      item.put("title", title == null || title.isEmpty() ? currentTitle : title);
      out.add(item);
    } catch (Exception ignored) { }
  }

  private String mediaUrl(String raw) {
    String value = raw == null ? "" : raw.trim();
    if (value.startsWith("//")) value = "https:" + value;
    if (value.startsWith("http://")) value = "https://" + value.substring(7);
    if (!value.startsWith("https://")) return "";
    return value;
  }

  private String firstDirect(List<JSONObject> list) {
    for (JSONObject item : list) {
      String kind = item.optString("kind", "");
      if (kind.equals("video") || kind.equals("live")) {
        String url = item.optString("url", "");
        if (!url.isEmpty()) return url;
      }
    }
    for (JSONObject item : list) {
      String url = item.optString("url", "");
      if (!url.isEmpty()) return url;
    }
    return "";
  }

  private String extractUrl(String text) {
    if (text == null) return "";
    java.util.regex.Matcher matcher = java.util.regex.Pattern.compile("https?://[^\\s]+").matcher(text);
    if (!matcher.find()) return "";
    return matcher.group().replaceAll("[，。！？、；：\"'”’）】》]+$", "");
  }

  private void saveItem(int index) {
    if (!authActive()) {
      promptForAuth();
      return;
    }
    if (items.length() == 0) {
      toastInPanel("暂无可保存内容");
      return;
    }
    JSONObject item = items.optJSONObject(index);
    if (item == null) return;
    final String url = item.optString("url", "");
    final String kind = item.optString("kind", "video");
    final String title = item.optString("title", currentTitle);
    if (url.isEmpty()) {
      toastInPanel("内容地址无效");
      return;
    }
    statusView.setText("正在保存…");
    new Thread(new Runnable() {
      @Override public void run() {
        try {
          String path = downloadToGallery(url, kind, title);
          final String message = path.isEmpty() ? "保存失败，请检查存储权限" : "已保存到 " + path;
          main.post(new Runnable() {
            @Override public void run() { statusView.setText(message); }
          });
        } catch (final Exception error) {
          final String detail;
          if (error instanceof SecurityException) {
            detail = "缺少存储权限，请打开应用授权";
          } else if (error.getMessage() != null && error.getMessage().startsWith("HTTP ")) {
            detail = "资源地址已失效或被拒绝访问";
          } else {
            detail = "保存失败，请检查网络或存储空间";
          }
          main.post(new Runnable() {
            @Override public void run() { statusView.setText(detail); }
          });
        }
      }
    }).start();
  }

  private String downloadToGallery(String address, String kind, String title) throws Exception {
    if (address == null || !(address.startsWith("https://") || address.startsWith("http://"))) {
      throw new IllegalArgumentException("bad url");
    }
    if (Build.VERSION.SDK_INT < 29
        && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
      throw new SecurityException("storage permission");
    }
    boolean image = kind.equals("image") || kind.equals("cover");
    String mime = image ? guessImageMime(address) : "video/mp4";
    if (!MediaDomainPolicy.allows(this, address, image ? "image" : "video")) {
      throw new IllegalArgumentException("domain not allowed");
    }
    HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
    connection.setConnectTimeout(15000);
    connection.setReadTimeout(45000);
    connection.setInstanceFollowRedirects(true);
    applyMediaHeaders(connection, address);
    InputStream stream = null;
    try {
      int code = connection.getResponseCode();
      if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);
      String contentType = connection.getContentType();
      if (image && contentType != null) {
        String value = contentType.split(";")[0].trim().toLowerCase();
        if (value.startsWith("image/")) mime = value;
      }
      stream = connection.getInputStream();
      String extension = image
          ? (mime.contains("png") ? "png" : mime.contains("webp") ? "webp" : mime.contains("gif") ? "gif" : "jpg")
          : "mp4";
      String name = safeName(title) + "_" + System.currentTimeMillis() + "." + extension;
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DCIM + "/星拾取图");
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri collection = image ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Video.Media.EXTERNAL_CONTENT_URI;
        ContentResolver resolver = getContentResolver();
        Uri uri = resolver.insert(collection, values);
        if (uri == null) throw new IllegalStateException("insert failed");
        try {
          OutputStream output = resolver.openOutputStream(uri);
          if (output == null) throw new IllegalStateException("open failed");
          copy(stream, output);
          values.clear();
          values.put(MediaStore.MediaColumns.IS_PENDING, 0);
          resolver.update(uri, values, null, null);
        } catch (Exception error) {
          try { resolver.delete(uri, null, null); } catch (Exception ignored) { }
          throw error;
        }
        return "DCIM/星拾取图/" + name;
      }
      File folder = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DCIM), "星拾取图");
      if (!folder.exists() && !folder.mkdirs()) throw new IllegalStateException("mkdir failed");
      File target = new File(folder, name);
      FileOutputStream output = new FileOutputStream(target);
      copy(stream, output);
      return "DCIM/星拾取图/" + name;
    } finally {
      if (stream != null) {
        try { stream.close(); } catch (Exception ignored) { }
      }
      connection.disconnect();
    }
  }

  private void applyMediaHeaders(HttpURLConnection connection, String address) {
    String host = "";
    try { host = new URL(address).getHost().toLowerCase(); } catch (Exception ignored) { }
    connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36");
    connection.setRequestProperty("Accept", "*/*");
    String referer = "";
    if (host.contains("bilibili") || host.contains("bilivideo") || host.contains("hdslb")) {
      referer = "https://www.bilibili.com/";
    } else if (host.contains("douyin") || host.contains("byteimg") || host.contains("ixigua") || host.contains("bytedance")) {
      referer = "https://www.douyin.com/";
    } else if (host.contains("kuaishou") || host.contains("kwaicdn") || host.contains("yximgs")) {
      referer = "https://www.kuaishou.com/";
    } else if (host.contains("xiaohongshu") || host.contains("xhscdn")) {
      referer = "https://www.xiaohongshu.com/";
    } else if (host.contains("weibo") || host.contains("weibocdn")) {
      referer = "https://weibo.com/";
    }
    if (!referer.isEmpty()) connection.setRequestProperty("Referer", referer);
  }

  private void copy(InputStream input, OutputStream output) throws Exception {
    byte[] buffer = new byte[8192];
    int count;
    while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
    output.flush();
    output.close();
    input.close();
  }

  private String guessImageMime(String address) {
    String value = address.toLowerCase();
    if (value.contains(".png")) return "image/png";
    if (value.contains(".webp")) return "image/webp";
    if (value.contains(".gif")) return "image/gif";
    return "image/jpeg";
  }

  private String safeName(String title) {
    String value = title == null ? "星拾取图" : title.trim();
    value = value.replaceAll("[\\\\/:*?\"<>|\\r\\n]+", "_");
    if (value.length() > 32) value = value.substring(0, 32);
    return value.isEmpty() ? "星拾取图" : value;
  }

  private void copyDirect() {
    if (directUrl.isEmpty()) {
      toastInPanel("暂无可用直链");
      return;
    }
    try {
      ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
      if (cm != null) {
        cm.setPrimaryClip(ClipData.newPlainText("星拾取图", directUrl));
        toastInPanel("直链已复制");
      }
    } catch (Exception error) {
      toastInPanel("复制失败");
    }
  }

  private void toastInPanel(String message) {
    if (statusView != null) statusView.setText(message);
    android.widget.Toast.makeText(this, message, android.widget.Toast.LENGTH_SHORT).show();
  }

  private void openApp(String action) {
    try {
      Intent intent = new Intent(this, MainActivity.class);
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
      if (action != null && !action.isEmpty()) intent.putExtra("floating_action", action);
      startActivity(intent);
    } catch (Exception ignored) {
    }
  }

  @Override
  public void onDestroy() {
    try {
      if (panel != null && panelShown && windowManager != null) windowManager.removeView(panel);
    } catch (Exception ignored) { }
    try {
      if (bubble != null && attached && windowManager != null) windowManager.removeView(bubble);
    } catch (Exception ignored) { }
    attached = false;
    panelShown = false;
    bubble = null;
    panel = null;
    try {
      NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
      if (manager != null) manager.cancel(NOTIFICATION_ID);
    } catch (Exception ignored) {
    }
    super.onDestroy();
  }

  @Override
  public IBinder onBind(Intent intent) {
    return null;
  }
}
