package com.xingshiqutu.wyyl;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.database.Cursor;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.Icon;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioManager;
import android.media.ExifInterface;
import android.media.MediaMetadataRetriever;
import android.media.audiofx.Equalizer;
import android.media.MediaPlayer;
import android.media.MediaScannerConnection;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.Proxy;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.os.StatFs;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.util.Log;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.PixelCopy;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.ShortBuffer;

import org.json.JSONArray;
import org.json.JSONObject;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.CookieHandler;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.io.ByteArrayInputStream;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.TimeUnit;

public class MainActivity extends Activity {
  private static final String TAG = "Xingshi";
  private static final String APP_HOST = "appassets.local";
  private static final String DATA_FILE = "xingshi-data.json";
  // 内置接口地址/密钥加密资源：web/assets/secrets.dat，格式 "XSSEC1" + 12 字节 IV + AES-256-GCM 密文与 tag。
  private static final String SECRETS_ASSET = "www/assets/secrets.dat";
  private static final String[] SECRETS_KEY_PARTS = { "7a993f8a97f9f31f", "ee05db51cd0b3061", "5a5cbca157ad0dec", "47f81f13ec9fd924" };
  private static final byte[] SOUND_MAGIC = { 'X', 'S', 'S', 'C', '1' };
  private static final String SOUND_KEY_ALIAS = "xingshi_sound_v1";
  private static final int SOUND_GCM_IV = 12;
  private static final String PREFS = "xingshi_prefs";
  private static final String UPDATE_DIR = "updates";
  private static final String UPDATE_FILE = "xingshi-update.apk";
  private static final int MAX_HTTP_BYTES = 6 * 1024 * 1024;
  private static final int MAX_UPDATE_BYTES = 120 * 1024 * 1024;
  private static final long PARALLEL_DOWNLOAD_BYTES = 8L * 1024 * 1024;
  private static final int PARALLEL_DOWNLOAD_THREADS = 4;
  /** 音视频保存不再限制单个文件大小，只要求设备留出这段余量。 */
  private static final long DISK_HEADROOM_BYTES = 16L * 1024 * 1024;

  private WebView webView;
  private final Handler main = new Handler(Looper.getMainLooper());
  private final ExecutorService io = Executors.newFixedThreadPool(4);
  private boolean pageReady = false;
  private final Object secretsLock = new Object();
  private volatile String appSecretsCache = null;
  private String pendingAction = "";
  private static final int REQ_PICK_IMAGE = 4101;
  private static final int REQ_PICK_AUDIO = 4102;
  private static final int REQ_PICK_LYRICS = 4103;
  private static final int REQ_PICK_PACK = 4104;
  private static final int REQ_PICK_SOURCE = 4105;
  private static final int REQ_PLATFORM_LOGIN = 4106;
  private static final int REQ_PICK_FOLDER = 4108;
  private static final int REQ_BROWSER = 4109;
  private static final String ACTION_UNINSTALL = "com.xingshiqutu.wyyl.UNINSTALL";
  private String pendingImageId = "";
  private int pendingImageMax = 1024;
  private int pendingImageQuality = 84;
  private String pendingMusicId = "";
  private String pendingMusicKind = "";
  private String pendingSourceId = "";
  private String pendingLoginId = "";
  private String pendingFolderId = "";
  private Bridge bridge;
  private volatile MediaPlayer musicPlayer;
  private volatile String musicTrackId = "";
  private volatile String musicSourcePath = "";
  private volatile boolean musicPrepared = false;
  private volatile boolean musicCompleted = false;
  private volatile int musicVolume = 70;
  private volatile int musicGainPercent = 100;
  private volatile boolean musicLoudnessNormalize = true;
  private volatile double musicNormGainDb = 0;
  private long musicNormLoggedAt = 0;
  private final Handler musicNormHandler = new Handler(Looper.getMainLooper());
  private Runnable musicNormTask;
  private android.media.audiofx.LoudnessEnhancer musicLoudness = null;
  private int musicLoudnessSession = -1;
  private android.media.audiofx.DynamicsProcessing musicLimiter = null;
  private int musicLimiterSession = -1;
  private volatile int pendingSeekMs = 0;
  private Runnable musicPrepareWatch = null;
  private volatile MediaPlayer musicPlayerB;
  private volatile boolean musicFading = false;
  private volatile String musicFadeTrackId = "";
  private long musicFadeStart = 0L;
  private int musicFadeMs = 0;
  private final Handler musicFadeHandler = new Handler(Looper.getMainLooper());
  private volatile SpectrumAnalyser musicSpectrum;
  private static Equalizer musicEq;
  private static boolean musicEqOn = false;
  private static int[] musicEqBands = new int[] { 0, 0, 0, 0, 0 };
  private volatile String demoPackState = "idle";
  private volatile long demoPackRead = 0L;
  private volatile long demoPackTotal = 0L;
  private volatile String demoPackError = "";
  private volatile boolean demoPackCancel = false;
  private volatile Thread demoPackThread;
  private File demoPackFile;
  private SensorManager tiltSensorManager;
  private Sensor tiltAccel;
  private SensorEventListener tiltListener;
  private long lastTiltEmit = 0L;
  private static final int REQ_NOTIFICATIONS = 4104;
  private static final int NOTIF_MUSIC = 7401;
  private static final String CHANNEL_MUSIC = "music_playback";
  private static MainActivity instance;
  private static boolean videoStageCleared = false;
  private MediaSession musicSession;
  private String pendingNotificationId = "";
  private String musicTitle = "";
  private String musicArtist = "";
  private String musicLyricLine = "";
  private long[] musicLyricTimes = new long[0];
  private String[] musicLyricTexts = new String[0];
  private String[] musicLyricTransTexts = new String[0];
  private long musicLyricOffset = 0;
  private final Handler lyricHandler = new Handler(Looper.getMainLooper());
  private Runnable lyricTick;
  private FrameLayout desktopLyricRoot;
  private LinearLayout desktopLyricBar;
  private LinearLayout desktopLyricDot;
  private TextView desktopLyricLabel;
  private TextView desktopLyricText;
  private TextView desktopLyricTrans;
  private TextView desktopLyricClose;
  private View desktopLyricTail;
  private boolean desktopLyricOn = false;
  private volatile boolean desktopLyricPageVisible = false;
  private boolean desktopLyricWanted = false;
  private boolean desktopLyricWantedLoaded = false;
  private boolean desktopLyricExpanded = false;
  private String musicTransLine = "";
  private WindowManager.LayoutParams desktopLyricParams;
  private String pendingMusicOptions = "";
  private volatile boolean musicPlaying = false;

  private Bitmap musicArt;
  private boolean musicNotifActive = false;
  private volatile boolean castActive = false;
  private volatile String castDeviceName = "";
  private final ExecutorService castIo = Executors.newSingleThreadExecutor();
  private final Handler musicStateHandler = new Handler(Looper.getMainLooper());
  private final Runnable musicStateTick = new Runnable() {
    @Override public void run() {
      if (!musicNotifActive || !musicPlaying) return;
      updateMusicSession(true);
      musicStateHandler.postDelayed(this, 1000);
    }
  };

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    instance = this;
    if (!videoStageCleared) {
      videoStageCleared = true;
      clearVideoStage();
    }
    setupMusicSession();
    AudioCache.init(getApplicationContext());
    XLog.init(getApplicationContext());
    SharedPreferences cachePrefs = getSharedPreferences("xingshi_music", MODE_PRIVATE);
    AudioCache.setLimits(cachePrefs.getInt("cache_limit_count", 200), cachePrefs.getLong("cache_limit_bytes", 2L * 1024L * 1024L * 1024L));
    Thread cacheSweep = new Thread(new Runnable() {
      @Override public void run() {
        AudioCache.sweep();
      }
    }, "audio-cache-sweep");
    cacheSweep.setDaemon(true);
    cacheSweep.start();
    CookieHandler.setDefault(new CookieManager(null, CookiePolicy.ACCEPT_ALL));
    boolean darkTheme = getSharedPreferences("xingshi_prefs", MODE_PRIVATE).getBoolean("theme_dark", false);
    int chromeColor = darkTheme ? 0xFF121418 : 0xFFF5F5F5;
    Window window = getWindow();
    window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
    window.setStatusBarColor(0x00000000);
    window.setNavigationBarColor(chromeColor);
    if (Build.VERSION.SDK_INT >= 28) {
      window.setNavigationBarDividerColor(chromeColor);
      WindowManager.LayoutParams windowParams = window.getAttributes();
      windowParams.layoutInDisplayCutoutMode =
          WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      window.setAttributes(windowParams);
    }
    if (Build.VERSION.SDK_INT >= 23) {
      int uiFlags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
      if (!darkTheme) uiFlags |= (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
      window.getDecorView().setSystemUiVisibility(uiFlags);
    }
    window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);

    pendingAction = getIntent() == null ? "" : getIntent().getStringExtra("floating_action");
    if (pendingAction == null) pendingAction = "";
    if (getIntent() != null && ACTION_UNINSTALL.equals(getIntent().getAction())) pendingAction = "uninstall";

    webView = new WebView(this);
    webView.setBackgroundColor(chromeColor);
    webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
    webView.setLongClickable(false);
    webView.setHapticFeedbackEnabled(false);
    WebSettings settings = webView.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setDatabaseEnabled(true);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    settings.setAllowFileAccessFromFileURLs(false);
    settings.setAllowUniversalAccessFromFileURLs(false);
    // 实况动图需要无声自动循环播放；播放器本身仍只在用户点击后起播。
    settings.setMediaPlaybackRequiresUserGesture(false);
    settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    settings.setCacheMode(WebSettings.LOAD_DEFAULT);
    settings.setTextZoom(100);
    settings.setSupportZoom(false);
    settings.setBuiltInZoomControls(false);
    settings.setDisplayZoomControls(false);
    settings.setUseWideViewPort(false);
    settings.setLoadWithOverviewMode(false);
    settings.setJavaScriptCanOpenWindowsAutomatically(false);
    if (Build.VERSION.SDK_INT >= 26) {
      settings.setSafeBrowsingEnabled(true);
    }
    // 仅可调试包开放远程调试，发布包关闭，避免 USB 调试下被外部工具调用桥接能力。
    boolean debuggable = (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0;
    if (debuggable) {
      WebView.setWebContentsDebuggingEnabled(true);
    }

    bridge = new Bridge();
    webView.addJavascriptInterface(bridge, "XingshiNative");
    webView.setWebViewClient(new LocalClient());
    webView.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onConsoleMessage(android.webkit.ConsoleMessage message) {
        Log.d(TAG, message.message() + " @" + message.lineNumber());
        return true;
      }
    });
    setContentView(webView);
    webView.loadUrl("https://" + APP_HOST + "/index.html");
    io.execute(new Runnable() {
      @Override public void run() {
        migrateSoundSources();
      }
    });
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    String action = intent == null ? "" : intent.getStringExtra("floating_action");
    if (intent != null && ACTION_UNINSTALL.equals(intent.getAction())) action = "uninstall";
    if (action != null && !action.isEmpty()) {
      pendingAction = action;
      deliverPendingAction();
    }
  }

  @Override
  public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
    super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    if (requestCode != REQ_NOTIFICATIONS) return;
    boolean granted = grantResults != null && grantResults.length > 0
        && grantResults[0] == PackageManager.PERMISSION_GRANTED;
    String id = pendingNotificationId == null ? "" : pendingNotificationId;
    pendingNotificationId = "";
    JSONObject out = new JSONObject();
    try {
      out.put("ok", granted);
      if (!granted) out.put("error", "未允许通知权限，无法在通知栏显示播放状态");
    } catch (Exception ignored) { }
    emit(id, out);
  }

  @Override
  public void onConfigurationChanged(Configuration newConfig) {
    super.onConfigurationChanged(newConfig);
    final boolean dark = (newConfig.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    if (webView != null) {
      webView.post(new Runnable() {
        @Override public void run() {
          if (webView != null) {
            webView.evaluateJavascript("window.__xsSystemTheme&&window.__xsSystemTheme(" + dark + ")", null);
          }
        }
      });
    }
  }

  @Override
  protected void onResume() {
    super.onResume();
    final String state = envJson().toString();
    main.postDelayed(new Runnable() {
      @Override public void run() {
        if (webView != null) {
          webView.evaluateJavascript("window.__nativeResume&&window.__nativeResume(" + JSONObject.quote(state) + ")", null);
          webView.evaluateJavascript("window.__nativeAdReward&&window.__nativeAdReward()", null);
        }
      }
    }, 180);
  }

  @Override
  protected void onPause() {
    super.onPause();
    // 从音乐播放页直接退回桌面时，播放页已经不可见，桌面歌词要重新露出来
    desktopLyricPageVisible = false;
    if (desktopLyricWanted && musicPlaying && musicLyricTexts.length > 0) {
      showDesktopLyric();
    }
  }

  @Override
  public void onBackPressed() {
    if (webView == null) {
      super.onBackPressed();
      return;
    }
    webView.evaluateJavascript("(function(){try{return window.__appBack?String(window.__appBack()):'false'}catch(e){return 'false'}})()", value -> {
      if (value == null || value.equals("null") || value.equals("\"false\"") || value.equals("false")) {
        finish();
      }
    });
  }

  @Override
  protected void onActivityResult(int requestCode, int resultCode, Intent data) {
    super.onActivityResult(requestCode, resultCode, data);
    if (requestCode == REQ_PLATFORM_LOGIN) {
      handlePlatformLogin(resultCode, data);
      return;
    }
    if (requestCode == REQ_PICK_AUDIO || requestCode == REQ_PICK_LYRICS || requestCode == REQ_PICK_PACK) {
      handleMusicPick(requestCode, resultCode, data);
      return;
    }
    if (requestCode == REQ_PICK_SOURCE) {
      handleSoundSourcePick(resultCode, data);
      return;
    }
    if (requestCode == REQ_PICK_FOLDER) {
      if (bridge != null) bridge.handleFolderPick(resultCode, data);
      return;
    }
    if (requestCode == REQ_BROWSER) {
      if (resultCode == RESULT_OK && data != null && data.getBooleanExtra("open_wechat_dialog", false) && webView != null) {
        webView.post(new Runnable() {
          @Override public void run() {
            webView.evaluateJavascript("window.__openWechatDialog&&window.__openWechatDialog()", null);
          }
        });
      }
      if (webView != null) {
        webView.post(new Runnable() {
          @Override public void run() {
            webView.evaluateJavascript("window.__nativeAdReward&&window.__nativeAdReward()", null);
          }
        });
      }
      return;
    }
    if (requestCode != REQ_PICK_IMAGE) return;
    final String id = pendingImageId == null ? "" : pendingImageId;
    final int maxSize = pendingImageMax;
    final int quality = pendingImageQuality;
    pendingImageId = "";
    if (id.isEmpty()) return;
    if (resultCode != RESULT_OK || data == null || data.getData() == null) {
      JSONObject cancelled = new JSONObject();
      try {
        cancelled.put("ok", false);
        cancelled.put("cancelled", true);
      } catch (Exception ignored) { }
      emit(id, cancelled);
      return;
    }
    final Uri uri = data.getData();
    final String mime = getContentResolver().getType(uri);
    if (mime == null || !mime.toLowerCase(Locale.ROOT).startsWith("image/")) {
      JSONObject invalid = new JSONObject();
      try {
        invalid.put("ok", false);
        invalid.put("error", "请选择图片文件");
      } catch (Exception ignored) { }
      emit(id, invalid);
      return;
    }
    io.execute(new Runnable() {
      @Override public void run() {
        JSONObject out = new JSONObject();
        try {
          Bitmap bitmap = readBitmap(uri, maxSize);
          if (bitmap == null) throw new IllegalStateException("无法读取图片");
          int width = bitmap.getWidth();
          int height = bitmap.getHeight();
          ByteArrayOutputStream bytes = new ByteArrayOutputStream();
          bitmap.compress(Bitmap.CompressFormat.JPEG, quality, bytes);
          bitmap.recycle();
          String encoded = Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP);
          out.put("ok", true);
          out.put("dataUrl", "data:image/jpeg;base64," + encoded);
          out.put("width", width);
          out.put("height", height);
        } catch (Exception error) {
          try {
            out.put("ok", false);
            out.put("error", error.getMessage() == null ? "读取图片失败" : error.getMessage());
          } catch (Exception ignored) { }
        }
        emit(id, out);
      }
    });
  }

  private Bitmap readBitmap(Uri uri, int maxSize) throws IOException {
    BitmapFactory.Options bounds = new BitmapFactory.Options();
    bounds.inJustDecodeBounds = true;
    InputStream probe = getContentResolver().openInputStream(uri);
    BitmapFactory.decodeStream(probe, null, bounds);
    if (probe != null) probe.close();
    int sample = 1;
    int longest = Math.max(bounds.outWidth, bounds.outHeight);
    while (longest / sample > maxSize * 2) sample *= 2;
    BitmapFactory.Options options = new BitmapFactory.Options();
    options.inSampleSize = sample;
    InputStream input = getContentResolver().openInputStream(uri);
    Bitmap bitmap = BitmapFactory.decodeStream(input, null, options);
    if (input != null) input.close();
    if (bitmap == null) return null;
    int orientation = ExifInterface.ORIENTATION_NORMAL;
    try {
      InputStream exifInput = getContentResolver().openInputStream(uri);
      if (exifInput != null) {
        ExifInterface exif = new ExifInterface(exifInput);
        orientation = exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
        exifInput.close();
      }
    } catch (Exception ignored) { }
    int rotate = 0;
    if (orientation == ExifInterface.ORIENTATION_ROTATE_90) rotate = 90;
    else if (orientation == ExifInterface.ORIENTATION_ROTATE_180) rotate = 180;
    else if (orientation == ExifInterface.ORIENTATION_ROTATE_270) rotate = 270;
    if (rotate != 0) {
      Matrix matrix = new Matrix();
      matrix.postRotate(rotate);
      Bitmap rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
      if (rotated != bitmap) bitmap.recycle();
      bitmap = rotated;
    }
    int width = bitmap.getWidth();
    int height = bitmap.getHeight();
    int longestSide = Math.max(width, height);
    if (longestSide > maxSize) {
      float scale = (float) maxSize / (float) longestSide;
      Bitmap scaled = Bitmap.createScaledBitmap(bitmap, Math.max(1, Math.round(width * scale)),
          Math.max(1, Math.round(height * scale)), true);
      if (scaled != bitmap) bitmap.recycle();
      bitmap = scaled;
    }
    return bitmap;
  }

  // ---------------- music player ----------------

  private File musicDir() {
    File dir = new File(getFilesDir(), "music");
    if (!dir.isDirectory()) dir.mkdirs();
    return dir;
  }

  private File soundDir() {
    File dir = new File(getFilesDir(), "sound");
    if (!dir.isDirectory()) dir.mkdirs();
    return dir;
  }

  // ---------------- 密钥/音源加密 ----------------

  private static byte[] appSecretsKey() {
    StringBuilder hex = new StringBuilder();
    for (String part : SECRETS_KEY_PARTS) hex.append(part);
    String text = hex.toString();
    byte[] out = new byte[text.length() / 2];
    for (int i = 0; i < out.length; i += 1) {
      out[i] = (byte) Integer.parseInt(text.substring(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  private static byte[] decryptSecretAsset(byte[] data) throws Exception {
    byte[] magic = "XSSEC1".getBytes(StandardCharsets.US_ASCII);
    if (data == null || data.length < magic.length + SOUND_GCM_IV + 16) throw new IOException("内置配置损坏");
    for (int i = 0; i < magic.length; i += 1) {
      if (data[i] != magic[i]) throw new IOException("内置配置格式错误");
    }
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(appSecretsKey(), "AES"),
        new GCMParameterSpec(128, data, magic.length, SOUND_GCM_IV));
    int offset = magic.length + SOUND_GCM_IV;
    return cipher.doFinal(data, offset, data.length - offset);
  }

  private String appSecretsJson() {
    if (appSecretsCache != null) return appSecretsCache;
    synchronized (secretsLock) {
      if (appSecretsCache != null) return appSecretsCache;
      String result = "{}";
      try {
        byte[] raw = readAllBytes(getAssets().open(SECRETS_ASSET), 2 * 1024 * 1024);
        result = new String(decryptSecretAsset(raw), StandardCharsets.UTF_8);
      } catch (Exception error) {
        Log.w(TAG, "appSecrets failed: " + error.getMessage());
      }
      appSecretsCache = result;
      return result;
    }
  }

  private static byte[] readAllBytes(InputStream stream, int maxBytes) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    try {
      byte[] buffer = new byte[8192];
      int read;
      int total = 0;
      while ((read = stream.read(buffer)) != -1) {
        total += read;
        if (total > maxBytes) throw new IOException("文件过大");
        out.write(buffer, 0, read);
      }
    } finally {
      try { stream.close(); } catch (Exception ignored) { }
    }
    return out.toByteArray();
  }

  private static SecretKey soundSourceKey() throws Exception {
    KeyStore keyStore = KeyStore.getInstance("AndroidKeyStore");
    keyStore.load(null);
    if (keyStore.containsAlias(SOUND_KEY_ALIAS)) {
      return (SecretKey) keyStore.getKey(SOUND_KEY_ALIAS, null);
    }
    KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
    generator.init(new KeyGenParameterSpec.Builder(SOUND_KEY_ALIAS,
        KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .build());
    return generator.generateKey();
  }

  private static boolean isSoundEncrypted(byte[] data) {
    if (data == null || data.length < SOUND_MAGIC.length) return false;
    for (int i = 0; i < SOUND_MAGIC.length; i += 1) {
      if (data[i] != SOUND_MAGIC[i]) return false;
    }
    return true;
  }

  private static byte[] encryptSoundBytes(byte[] plain) throws Exception {
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.ENCRYPT_MODE, soundSourceKey());
    byte[] iv = cipher.getIV();
    byte[] body = cipher.doFinal(plain);
    ByteArrayOutputStream out = new ByteArrayOutputStream(SOUND_MAGIC.length + iv.length + body.length);
    out.write(SOUND_MAGIC);
    out.write(iv);
    out.write(body);
    return out.toByteArray();
  }

  // 兼容旧版本留下的明文音源：没有魔数就按明文返回。
  private static byte[] decryptSoundBytes(byte[] data) throws Exception {
    if (!isSoundEncrypted(data)) return data;
    if (data.length < SOUND_MAGIC.length + SOUND_GCM_IV + 16) throw new IOException("播放来源文件损坏");
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.DECRYPT_MODE, soundSourceKey(),
        new GCMParameterSpec(128, data, SOUND_MAGIC.length, SOUND_GCM_IV));
    int offset = SOUND_MAGIC.length + SOUND_GCM_IV;
    try {
      return cipher.doFinal(data, offset, data.length - offset);
    } catch (Exception error) {
      throw new IOException("播放来源解密失败");
    }
  }

  private static void writeSoundFile(File target, byte[] encrypted) throws IOException {
    File tmp = new File(target.getParentFile(), target.getName() + ".tmp");
    OutputStream stream = new FileOutputStream(tmp);
    try {
      stream.write(encrypted);
    } finally {
      try { stream.close(); } catch (Exception ignored) { }
    }
    if (!tmp.renameTo(target)) {
      if (target.isFile()) target.delete();
      if (!tmp.renameTo(target)) {
        tmp.delete();
        throw new IOException("保存播放来源失败");
      }
    }
  }

  private void migrateSoundSources() {
    File[] files = soundDir().listFiles();
    if (files == null) return;
    for (File file : files) {
      try {
        if (file == null || !file.isFile() || !file.getName().endsWith(".js")) continue;
        byte[] data = readFileBytes(file, 4 * 1024 * 1024 + 64);
        if (isSoundEncrypted(data)) continue;
        writeSoundFile(file, encryptSoundBytes(data));
      } catch (Exception ignored) { }
    }
  }

  private static void musicEqRelease() {
    Equalizer eq = musicEq;
    musicEq = null;
    if (eq != null) {
      try { eq.setEnabled(false); } catch (Exception ignored) { }
      try { eq.release(); } catch (Exception ignored) { }
    }
  }

  // 界面上 10 段（31Hz~16kHz）按对数频率映射到设备均衡器实际的段数
  private static final int[] MUSIC_EQ_FREQ_HZ = { 31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000 };

  private static double musicEqPosition(int centerHz) {
    int count = MUSIC_EQ_FREQ_HZ.length;
    double x = Math.log(Math.max(20, centerHz)) / Math.log(2.0);
    double first = Math.log(MUSIC_EQ_FREQ_HZ[0]) / Math.log(2.0);
    if (x <= first) return 0;
    for (int i = 0; i < count - 1; i += 1) {
      double low = Math.log(MUSIC_EQ_FREQ_HZ[i]) / Math.log(2.0);
      double high = Math.log(MUSIC_EQ_FREQ_HZ[i + 1]) / Math.log(2.0);
      if (x <= high) return i + (x - low) / (high - low);
    }
    return count - 1;
  }

  private void musicEqApply(MediaPlayer player) {
    musicEqRelease();
    if (!musicEqOn || player == null) return;
    try {
      Equalizer eq = new Equalizer(0, player.getAudioSessionId());
      int bands = eq.getNumberOfBands();
      if (bands <= 0) { eq.release(); return; }
      short[] range = eq.getBandLevelRange();
      int[] levels = musicEqBands;
      int count = levels.length;
      boolean byFrequency = count == MUSIC_EQ_FREQ_HZ.length;
      for (int i = 0; i < bands; i += 1) {
        float pos;
        if (byFrequency) {
          pos = (float) musicEqPosition(eq.getCenterFreq((short) i) / 1000);
        } else {
          pos = bands > 1 ? (float) i * (count - 1) / (bands - 1) : 0f;
        }
        if (pos < 0) pos = 0;
        if (pos > count - 1) pos = count - 1;
        int low = (int) Math.floor(pos);
        int high = Math.min(count - 1, low + 1);
        float ratio = pos - low;
        float db = levels[low] * (1f - ratio) + levels[high] * ratio;
        short level = (short) Math.round(db * 100f);
        if (level < range[0]) level = range[0];
        if (level > range[1]) level = range[1];
        eq.setBandLevel((short) i, level);
      }
      eq.setEnabled(true);
      musicEq = eq;
    } catch (Exception error) {
      musicEqRelease();
    }
  }

  private void musicRelease() {
    if (musicPrepareWatch != null) {
      musicStateHandler.removeCallbacks(musicPrepareWatch);
      musicPrepareWatch = null;
    }
    musicSpectrumStop();
    musicFadeCancel();
    musicEqRelease();
    MediaPlayer player = musicPlayer;
    musicPlayer = null;
    musicPrepared = false;
    musicCompleted = false;
    if (player != null) {
      try { player.reset(); } catch (Exception ignored) { }
      try { player.release(); } catch (Exception ignored) { }
    }
    try {
      AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
      if (am != null) am.abandonAudioFocus(null);
    } catch (Exception ignored) { }
  }

  private void musicSpectrumStart(String source) {
    musicSpectrumStop();
    String target = spectrumMediaPath(source);
    if (target.isEmpty()) return;
    MediaPlayer player = musicPlayer;
    if (player == null) return;
    SpectrumAnalyser analyser = new SpectrumAnalyser(target, player);
    musicSpectrum = analyser;
    analyser.start();
  }

  /**
   * 频谱要读本地文件：本地歌曲直接用路径，在线歌曲等缓存写完之后再用缓存文件，
   * 缓存没下完时返回空，等下一帧再试。
   */
  private String spectrumMediaPath(String source) {
    String local = localMediaPath(source);
    if (!local.isEmpty()) return local;
    if (source == null) return "";
    String value = source.trim();
    if (value.isEmpty()) return "";
    java.io.File file = AudioCache.fileFor(value);
    if (file == null) {
      String origin = AudioProxy.origin(value);
      if (!origin.isEmpty()) file = AudioCache.fileFor(origin);
    }
    return file == null || !file.exists() ? "" : file.getAbsolutePath();
  }

  // 频谱分析器缺失时按需重建：WebView 重载、接管原生播放、播放器就绪晚于页面渲染都可能落空
  private void musicSpectrumEnsure() {
    if (musicSpectrum != null) return;
    String source = musicSourcePath;
    if (source == null || source.isEmpty()) return;
    if (musicPlayer == null || !musicPrepared) return;
    musicSpectrumStart(source);
  }

  /**
   * 把播放源换算成本地文件路径：直链返回空，本地路径与 127.0.0.1 / appassets 的本地视频地址都能还原。
   */
  private String localMediaPath(String source) {
    if (source == null) return "";
    String value = source.trim();
    if (value.isEmpty()) return "";
    String lower = value.toLowerCase(java.util.Locale.US);
    if (lower.startsWith("file://")) {
      try { value = Uri.parse(value).getPath(); } catch (Exception ignored) { }
      return value == null ? "" : value.trim();
    }
    if (lower.startsWith("http://127.0.0.1:") || lower.startsWith("https://appassets.local/")) {
      try {
        String query = Uri.parse(value).getQueryParameter("path");
        if (query != null && !query.trim().isEmpty()) return query.trim();
      } catch (Exception ignored) { }
      return "";
    }
    if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("content://")) return "";
    return value;
  }

  private void musicSpectrumStop() {
    SpectrumAnalyser analyser = musicSpectrum;
    musicSpectrum = null;
    if (analyser != null) analyser.stop();
  }

  private void musicFadeCancel() {
    musicFading = false;
    musicFadeHandler.removeCallbacksAndMessages(null);
    MediaPlayer extra = musicPlayerB;
    musicPlayerB = null;
    musicFadeMs = 0;
    musicFadeTrackId = "";
    if (extra != null) {
      try { extra.reset(); } catch (Exception ignored) { }
      try { extra.release(); } catch (Exception ignored) { }
    }
  }

  private JSONObject musicStatusJson() {
    JSONObject out = new JSONObject();
    try {
      MediaPlayer player = musicPlayer;
      boolean prepared = musicPrepared && player != null;
      boolean playing = false;
      int position = 0;
      int duration = 0;
      if (prepared) {
        try { playing = player.isPlaying(); } catch (Exception ignored) { }
        try { position = Math.max(0, player.getCurrentPosition()); } catch (Exception ignored) { }
        try { duration = Math.max(0, player.getDuration()); } catch (Exception ignored) { }
      }
      out.put("ok", true);
      out.put("trackId", musicTrackId == null ? "" : musicTrackId);
      out.put("prepared", prepared);
      out.put("completed", musicCompleted);
      out.put("playing", playing);
      out.put("position", position);
      out.put("duration", duration);
      out.put("volume", musicVolume);
    } catch (Exception error) {
      return fail(error.getMessage());
    }
    return out;
  }

  // ---------------- media notification ----------------

  private NotificationManager notifManager() {
    return (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
  }

  private void setupMusicSession() {
    try {
      musicSession = new MediaSession(this, "XingshiMusic");
      musicSession.setCallback(new MediaSession.Callback() {
        @Override public void onPlay() { dispatchMediaAction("play"); }
        @Override public void onPause() { dispatchMediaAction("pause"); }
        @Override public void onSkipToNext() { dispatchMediaAction("next"); }
        @Override public void onSkipToPrevious() { dispatchMediaAction("prev"); }
        @Override public void onSeekTo(long position) { dispatchMediaAction("seek:" + position); }
        @Override public void onStop() { dispatchMediaAction("close"); }
      });
    } catch (Exception ignored) {
      musicSession = null;
    }
  }

  static void dispatchMediaAction(final String action) {
    final MainActivity activity = instance;
    if (activity == null || action == null || action.isEmpty()) return;
    activity.runOnUiThread(new Runnable() {
      @Override public void run() {
        if (activity.webView == null) return;
        try {
          activity.webView.evaluateJavascript(
              "window.__nativeMediaAction&&window.__nativeMediaAction(" + JSONObject.quote(action) + ")", null);
        } catch (Exception ignored) { }
      }
    });
  }

  private void ensureMusicChannel() {
    if (Build.VERSION.SDK_INT < 26) return;
    try {
      NotificationManager manager = notifManager();
      if (manager == null || manager.getNotificationChannel(CHANNEL_MUSIC) != null) return;
      NotificationChannel channel = new NotificationChannel(
          CHANNEL_MUSIC, "音乐播放", NotificationManager.IMPORTANCE_LOW);
      channel.setDescription("显示正在播放的歌曲，并提供播放控制");
      channel.setShowBadge(false);
      channel.setSound(null, null);
      channel.enableVibration(false);
      manager.createNotificationChannel(channel);
    } catch (Exception ignored) { }
  }

  private boolean canPostNotifications() {
    if (Build.VERSION.SDK_INT < 33) return true;
    try {
      return checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED;
    } catch (Exception ignored) {
      return true;
    }
  }

  private Bitmap decodeCoverBitmap(String cover) {
    if (cover == null || cover.isEmpty()) return null;
    try {
      int comma = cover.indexOf(',');
      String encoded = cover.startsWith("data:") && comma > 0 ? cover.substring(comma + 1) : cover;
      byte[] bytes = Base64.decode(encoded, Base64.DEFAULT);
      if (bytes == null || bytes.length == 0) return null;
      BitmapFactory.Options probe = new BitmapFactory.Options();
      probe.inJustDecodeBounds = true;
      BitmapFactory.decodeByteArray(bytes, 0, bytes.length, probe);
      int sample = 1;
      while (probe.outWidth > 0 && probe.outWidth / (sample * 2) >= 512) sample *= 2;
      BitmapFactory.Options options = new BitmapFactory.Options();
      options.inSampleSize = sample;
      options.inPreferredConfig = Bitmap.Config.ARGB_8888;
      return BitmapFactory.decodeByteArray(bytes, 0, bytes.length, options);
    } catch (Exception ignored) {
      return null;
    }
  }

  private Bitmap appIconBitmap() {
    try {
      return BitmapFactory.decodeResource(getResources(), R.mipmap.ic_launcher);
    } catch (Exception ignored) {
      return null;
    }
  }

  private PendingIntent musicActionPending(String action, int requestCode) {
    Intent intent = new Intent(this, MusicActionReceiver.class).setAction(action);
    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
    return PendingIntent.getBroadcast(this, requestCode, intent, flags);
  }

  private Notification.Action musicNotificationAction(int iconRes, String title, String action, int requestCode) {
    return new Notification.Action.Builder(
        Icon.createWithResource(this, iconRes), title, musicActionPending(action, requestCode)).build();
  }

  private void showMusicNotification(String id, String title, String artist, String cover, boolean playing) {
    ensureMusicChannel();
    if (!canPostNotifications()) {
      JSONObject out = new JSONObject();
      try {
        out.put("ok", false);
        out.put("needPermission", true);
      } catch (Exception ignored) { }
      emit(id, out);
      return;
    }
    musicTitle = title == null ? "" : title;
    musicArtist = artist == null ? "" : artist;
    musicLyricLine = "";
    musicPlaying = playing;
    musicArt = decodeCoverBitmap(cover);
    postMusicNotification();
    emit(id, ok());
  }

  private void postMusicNotification() {
    Bitmap large = musicArt != null ? musicArt : appIconBitmap();
    try {
      boolean casting = castActive;
      Intent open = new Intent(this, MainActivity.class);
      open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
      int flags = PendingIntent.FLAG_UPDATE_CURRENT;
      if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
      PendingIntent content = PendingIntent.getActivity(this, 0, open, flags);

      Notification.Builder builder = Build.VERSION.SDK_INT >= 26
          ? new Notification.Builder(this, CHANNEL_MUSIC)
          : new Notification.Builder(this);
      builder.setSmallIcon(R.drawable.ic_stat_music)
          .setContentTitle(musicTitle.isEmpty() ? "星拾音乐" : musicTitle)
          .setContentText(casting
              ? "正在投放到 " + (castDeviceName.isEmpty() ? "设备" : castDeviceName)
              : notificationArtist())
          .setContentIntent(content)
          .setOnlyAlertOnce(true)
          .setOngoing(musicPlaying || casting)
          .setAutoCancel(false)
          .setShowWhen(false)
          .setColor(0xFF022161)
          .setVisibility(Notification.VISIBILITY_PUBLIC)
          .setDeleteIntent(musicActionPending(MusicActionReceiver.ACTION_CLOSE, 4));
      if (large != null) builder.setLargeIcon(large);
      if (casting) {
        builder.addAction(musicNotificationAction(
            R.drawable.ic_music_stop, "停止投放", MusicActionReceiver.ACTION_CLOSE, 5));
      } else {
        builder.addAction(musicNotificationAction(R.drawable.ic_music_prev, "上一首", MusicActionReceiver.ACTION_PREV, 1));
        builder.addAction(musicNotificationAction(
            musicPlaying ? R.drawable.ic_music_pause : R.drawable.ic_music_play,
            musicPlaying ? "暂停" : "播放", MusicActionReceiver.ACTION_TOGGLE, 2));
        builder.addAction(musicNotificationAction(R.drawable.ic_music_next, "下一首", MusicActionReceiver.ACTION_NEXT, 3));
      }
      if (musicSession != null) {
        Notification.MediaStyle style = new Notification.MediaStyle()
            .setMediaSession(musicSession.getSessionToken());
        if (casting) style.setShowActionsInCompactView(0);
        else style.setShowActionsInCompactView(0, 1, 2);
        builder.setStyle(style);
      }
      Notification notification = builder.build();
      NotificationManager manager = notifManager();
      if (manager != null) manager.notify(NOTIF_MUSIC, notification);
      musicNotifActive = true;
      // 有歌在播就挂前台服务，避免息屏/长时间后台被系统回收
      if (musicPlaying || casting) MusicPlaybackService.start(this, notification);
      updateMusicSession(!casting && musicPlaying);
    } catch (Exception ignored) { }
  }

  private String notificationArtist() {
    return musicLyricLine == null || musicLyricLine.isEmpty() ? musicArtist : musicLyricLine;
  }

  private static final java.util.regex.Pattern LYRIC_STAMP =
      java.util.regex.Pattern.compile("\\[(\\d{1,3}):(\\d{1,2})(?:[.:](\\d{1,3}))?\\]");

  private void parseMusicLyric(String text) {
    parseMusicLyric(text, "");
  }

  private void parseMusicLyric(String text, String transText) {
    java.util.HashMap<Long, String> map = readLyricMap(text);
    ArrayList<Long> times = new ArrayList<Long>(map.keySet());
    java.util.Collections.sort(times);
    long[] stampArray = new long[times.size()];
    String[] textArray = new String[times.size()];
    for (int i = 0; i < times.size(); i += 1) {
      stampArray[i] = times.get(i).longValue();
      textArray[i] = map.get(times.get(i));
    }
    musicLyricTimes = stampArray;
    musicLyricTexts = textArray;
    musicLyricLine = "";
    musicTransLine = "";
    musicLyricTransTexts = alignLyricTranslation(transText, stampArray);
  }

  private java.util.HashMap<Long, String> readLyricMap(String raw) {
    java.util.HashMap<Long, String> map = new java.util.HashMap<Long, String>();
    String[] rows = (raw == null ? "" : raw).split("\\r?\\n");
    for (int i = 0; i < rows.length; i += 1) {
      String row = rows[i] == null ? "" : rows[i].trim();
      if (row.length() < 4 || row.charAt(0) != '[') continue;
      int close = row.lastIndexOf(']');
      if (close <= 0) continue;
      String stamps = row.substring(0, close + 1);
      String body = row.substring(close + 1).trim();
      if (body.isEmpty()) continue;
      java.util.regex.Matcher matcher = LYRIC_STAMP.matcher(stamps);
      while (matcher.find()) {
        int minutes = Integer.parseInt(matcher.group(1));
        int seconds = Integer.parseInt(matcher.group(2));
        String frac = matcher.group(3);
        long ms = minutes * 60000L + seconds * 1000L;
        if (frac != null) {
          int value = Integer.parseInt(frac);
          if (frac.length() == 1) value *= 100;
          else if (frac.length() == 2) value *= 10;
          ms += value;
        }
        map.put(Long.valueOf(ms), body);
      }
    }
    return map;
  }

  // 双语歌词：按时间把翻译行对齐到原文行，差 900ms 内算同一句
  private String[] alignLyricTranslation(String transText, long[] stamps) {
    if (stamps.length == 0) return new String[0];
    java.util.HashMap<Long, String> map = readLyricMap(transText);
    if (map.isEmpty()) return new String[0];
    ArrayList<Long> keys = new ArrayList<Long>(map.keySet());
    java.util.Collections.sort(keys);
    String[] out = new String[stamps.length];
    for (int i = 0; i < stamps.length; i += 1) {
      String best = "";
      long bestDiff = 900L;
      for (int k = 0; k < keys.size(); k += 1) {
        long diff = Math.abs(keys.get(k).longValue() - stamps[i]);
        if (diff < bestDiff) {
          bestDiff = diff;
          String line = map.get(keys.get(k));
          best = line == null ? "" : line;
        }
      }
      out[i] = best;
    }
    return out;
  }

  private void startLyricTicker() {
    if (lyricTick != null) return;
    lyricTick = new Runnable() {
      @Override public void run() {
        tickLyric();
        if (lyricTick == this) lyricHandler.postDelayed(this, 350);
      }
    };
    lyricHandler.post(lyricTick);
  }

  private void stopLyricTicker() {
    if (lyricTick != null) lyricHandler.removeCallbacks(lyricTick);
    lyricTick = null;
  }

  private void tickLyric() {
    if (!desktopLyricWantedLoaded) {
      desktopLyricWantedLoaded = true;
      desktopLyricWanted = getSharedPreferences("xingshi_music", MODE_PRIVATE).getBoolean("desktop_lyric_wanted", false);
    }
    MediaPlayer player = musicPlayer;
    boolean playing = false;
    if (player != null && musicPrepared) {
      try {
        playing = player.isPlaying();
      } catch (Exception ignored) { }
    }
    if (desktopLyricWanted) {
      if (!playing) {
        hideDesktopLyric();
      } else if (musicLyricTexts.length > 0 && !desktopLyricOn) {
        showDesktopLyric();
      }
    }
    if (desktopLyricOn && (!playing || musicLyricTexts.length == 0)) {
      hideDesktopLyric();
      if (!playing) return;
    }
    if (musicLyricTexts.length == 0) return;
    if (player == null || !musicPrepared) return;
    int position;
    try {
      position = player.getCurrentPosition();
    } catch (Exception ignored) {
      return;
    }
    long target = position - musicLyricOffset;
    int index = -1;
    int low = 0;
    int high = musicLyricTimes.length - 1;
    while (low <= high) {
      int mid = (low + high) / 2;
      if (musicLyricTimes[mid] <= target) {
        index = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    applyLyricLine(lyricLineAt(index), transLineAt(index));
  }

  // 翻译行与原文行按时间对齐，同一时刻才有内容；没有就返回空串
  private String transLineAt(int index) {
    if (musicLyricTransTexts.length == 0) return "";
    int idx = Math.max(0, Math.min(index, musicLyricTransTexts.length - 1));
    String value = musicLyricTransTexts[idx];
    return value == null ? "" : value.trim();
  }

  // 当前时间点没有歌词（前奏、间奏）时，回退到最近一句非空歌词，避免悬浮窗空一行
  private String lyricLineAt(int index) {
    if (musicLyricTexts.length == 0) return "";
    int start = Math.max(0, Math.min(index, musicLyricTexts.length - 1));
    for (int i = start; i >= 0; i -= 1) {
      String line = musicLyricTexts[i];
      if (line != null && line.trim().length() > 0) return line.trim();
    }
    return "";
  }

  private void applyLyricLine(String line) {
    applyLyricLine(line, musicTransLine);
  }

  private void applyLyricLine(String line, String transLine) {
    String value = line == null ? "" : line.trim();
    String trans = transLine == null ? "" : transLine.trim();
    if (value.equals(musicLyricLine) && trans.equals(musicTransLine)) return;
    musicLyricLine = value;
    musicTransLine = trans;
    if (musicNotifActive) postMusicNotification();
    if (desktopLyricText != null) desktopLyricText.setText(value);
    if (desktopLyricTrans != null) {
      desktopLyricTrans.setText(trans);
      desktopLyricTrans.setVisibility(trans.length() > 0 ? View.VISIBLE : View.GONE);
    }
  }

  private GradientDrawable roundFill(int color, float radius) {
    GradientDrawable shape = new GradientDrawable();
    shape.setShape(GradientDrawable.RECTANGLE);
    shape.setColor(color);
    shape.setCornerRadius(radius);
    return shape;
  }

  private void ensureDesktopLyricView() {
    if (desktopLyricRoot != null) return;
    final float density = getResources().getDisplayMetrics().density;
    FrameLayout root = new FrameLayout(this);

    LinearLayout bar = new LinearLayout(this);
    bar.setOrientation(LinearLayout.HORIZONTAL);
    bar.setGravity(Gravity.CENTER_VERTICAL);
    bar.setBackground(roundFill(0xEE000000, 22 * density));
    bar.setPadding((int) (7 * density), (int) (8 * density), (int) (18 * density), (int) (8 * density));
    bar.setMinimumHeight((int) (44 * density));

    LinearLayout dot = new LinearLayout(this);
    dot.setGravity(Gravity.CENTER);
    dot.setBackground(roundFill(0xFF2E7D4F, 8 * density));
    LinearLayout.LayoutParams dotParams = new LinearLayout.LayoutParams((int) (16 * density), (int) (16 * density));
    dotParams.setMargins(0, 0, (int) (10 * density), 0);
    dot.setLayoutParams(dotParams);

    TextView dotLabel = new TextView(this);
    dotLabel.setText("");
    dotLabel.setTextColor(0xFFFFFFFF);
    dotLabel.setTextSize(11);
    dotLabel.setGravity(Gravity.CENTER);
    dot.addView(dotLabel, new LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.MATCH_PARENT));

    LinearLayout column = new LinearLayout(this);
    column.setOrientation(LinearLayout.VERTICAL);
    column.setGravity(Gravity.CENTER_VERTICAL);

    TextView text = new TextView(this);
    text.setTextColor(0xFFFFFFFF);
    text.setTextSize(15);
    text.setSingleLine(true);
    text.setHorizontallyScrolling(true);
    text.setEllipsize(android.text.TextUtils.TruncateAt.MARQUEE);
    text.setMarqueeRepeatLimit(-1);
    text.setMaxWidth((int) (280 * density));
    text.setSelected(true);
    text.setText("");

    TextView trans = new TextView(this);
    trans.setTextColor(0xCCFFFFFF);
    trans.setTextSize(12);
    trans.setSingleLine(true);
    trans.setHorizontallyScrolling(true);
    trans.setEllipsize(android.text.TextUtils.TruncateAt.MARQUEE);
    trans.setMarqueeRepeatLimit(-1);
    trans.setMaxWidth((int) (280 * density));
    trans.setSelected(true);
    trans.setVisibility(View.GONE);
    trans.setText("");

    column.addView(text);
    column.addView(trans);

    bar.addView(dot);
    bar.addView(column);

    root.addView(bar, new FrameLayout.LayoutParams(
        LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT));

    root.setOnTouchListener(new View.OnTouchListener() {
      float startX;
      float startY;
      int startParamX;
      int startParamY;
      boolean dragging;

      @Override public boolean onTouch(View view, MotionEvent event) {
        WindowManager.LayoutParams params = desktopLyricParams;
        if (params == null) return false;
        int action = event.getActionMasked();
        if (action == MotionEvent.ACTION_OUTSIDE) {
          return true;
        }
        if (action == MotionEvent.ACTION_DOWN) {
          startX = event.getRawX();
          startY = event.getRawY();
          startParamX = params.x;
          startParamY = params.y;
          dragging = false;
          return true;
        }
        if (action == MotionEvent.ACTION_MOVE) {
          float dx = event.getRawX() - startX;
          float dy = event.getRawY() - startY;
          if (!dragging && (Math.abs(dx) > 10 * density || Math.abs(dy) > 10 * density)) dragging = true;
          if (dragging) {
            params.x = clampDesktopLyricX(startParamX + (int) dx);
            params.y = clampDesktopLyricY(startParamY + (int) dy);
            applyDesktopLyricParams(params);
          }
          return true;
        }
        if (action == MotionEvent.ACTION_UP) {
          return true;
        }
        return false;
      }
    });

    desktopLyricRoot = root;
    desktopLyricBar = bar;
    desktopLyricDot = dot;
    desktopLyricLabel = dotLabel;
    desktopLyricText = text;
    desktopLyricTrans = trans;
  }

  private int clampDesktopLyricX(int x) {
    if (desktopLyricRoot == null) return Math.max(0, x);
    int limit = Math.max(0, getResources().getDisplayMetrics().widthPixels - desktopLyricRoot.getWidth());
    return Math.max(0, Math.min(x, limit));
  }

  private int clampDesktopLyricY(int y) {
    if (desktopLyricRoot == null) return Math.max(0, y);
    int limit = Math.max(0, getResources().getDisplayMetrics().heightPixels - desktopLyricRoot.getHeight());
    return Math.max(0, Math.min(y, limit));
  }

  
  private void setDesktopLyricExpanded(boolean expanded) {
    desktopLyricExpanded = expanded;
  }

  private WindowManager windowManager() {
    return (WindowManager) getSystemService(Context.WINDOW_SERVICE);
  }

  private void applyDesktopLyricParams(WindowManager.LayoutParams params) {
    if (desktopLyricRoot == null) return;
    WindowManager manager = windowManager();
    if (manager == null) return;
    try {
      manager.updateViewLayout(desktopLyricRoot, params);
    } catch (Exception ignored) { }
  }

  private void showDesktopLyric() {
    if (desktopLyricPageVisible) return;
    ensureDesktopLyricView();
    if (desktopLyricRoot == null) return;
    if (desktopLyricOn) return;
    WindowManager manager = windowManager();
    if (manager == null) return;
    SharedPreferences prefs = getSharedPreferences("xingshi_music", MODE_PRIVATE);
    int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
        ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        : WindowManager.LayoutParams.TYPE_PHONE;
    WindowManager.LayoutParams params = new WindowManager.LayoutParams(
        (int) (352 * getResources().getDisplayMetrics().density),
        WindowManager.LayoutParams.WRAP_CONTENT,
        type,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
            | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
            | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH
            | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        android.graphics.PixelFormat.TRANSLUCENT);
    params.gravity = Gravity.TOP | Gravity.START;
    params.x = prefs.getInt("desktop_lyric_x", (int) (16 * getResources().getDisplayMetrics().density));
    params.y = prefs.getInt("desktop_lyric_y", (int) (220 * getResources().getDisplayMetrics().density));
    desktopLyricParams = params;
    try {
      manager.addView(desktopLyricRoot, params);
    } catch (Exception ignored) {
      return;
    }
    desktopLyricOn = true;
    desktopLyricWanted = true;
    getSharedPreferences("xingshi_music", MODE_PRIVATE).edit().putBoolean("desktop_lyric_wanted", true).apply();
    params.x = clampDesktopLyricX(params.x);
    params.y = clampDesktopLyricY(params.y);
    applyDesktopLyricParams(params);
    if (desktopLyricText != null) desktopLyricText.setText(musicLyricLine);
    if (desktopLyricTrans != null) {
      desktopLyricTrans.setText(musicTransLine);
      desktopLyricTrans.setVisibility(musicTransLine.length() > 0 ? View.VISIBLE : View.GONE);
    }
  }

  private void hideDesktopLyric() {
    if (desktopLyricRoot == null || !desktopLyricOn) return;
    setDesktopLyricExpanded(false);
    WindowManager manager = windowManager();
    if (manager != null) {
      try {
        manager.removeView(desktopLyricRoot);
      } catch (Exception ignored) { }
    }
    if (desktopLyricParams != null) {
      getSharedPreferences("xingshi_music", MODE_PRIVATE).edit()
          .putInt("desktop_lyric_x", desktopLyricParams.x)
          .putInt("desktop_lyric_y", desktopLyricParams.y)
          .apply();
    }
    desktopLyricOn = false;
  }

  
  private void updateMusicSession(boolean playing) {
    if (musicSession == null) return;
    try {
      MediaMetadata.Builder meta = new MediaMetadata.Builder();
      meta.putString(MediaMetadata.METADATA_KEY_TITLE, musicTitle);
      meta.putString(MediaMetadata.METADATA_KEY_ARTIST, notificationArtist());
      if (musicArt != null) meta.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, musicArt);
      long position = 0;
      long duration = 0;
      MediaPlayer player = musicPlayer;
      if (player != null && musicPrepared) {
        try { position = Math.max(0, player.getCurrentPosition()); } catch (Exception ignored) { }
        try { duration = Math.max(0, player.getDuration()); } catch (Exception ignored) { }
      }
      if (duration > 0) meta.putLong(MediaMetadata.METADATA_KEY_DURATION, duration);
      musicSession.setMetadata(meta.build());
      PlaybackState.Builder state = new PlaybackState.Builder()
          .setActions(PlaybackState.ACTION_PLAY
              | PlaybackState.ACTION_PAUSE
              | PlaybackState.ACTION_PLAY_PAUSE
              | PlaybackState.ACTION_SKIP_TO_NEXT
              | PlaybackState.ACTION_SKIP_TO_PREVIOUS
              | PlaybackState.ACTION_SEEK_TO)
          .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, position, playing ? 1f : 0f);
      musicSession.setPlaybackState(state.build());
      musicSession.setActive(true);
      musicStateHandler.removeCallbacks(musicStateTick);
      if (playing && musicNotifActive) musicStateHandler.postDelayed(musicStateTick, 1000);
    } catch (Exception ignored) { }
  }

  private void clearMusicNotification() {
    try {
      NotificationManager manager = notifManager();
      if (manager != null) manager.cancel(NOTIF_MUSIC);
    } catch (Exception ignored) { }
    musicStateHandler.removeCallbacks(musicStateTick);
    musicNotifActive = false;
    musicArt = null;
    MusicPlaybackService.stop(this);
    try {
      if (musicSession != null) musicSession.setActive(false);
    } catch (Exception ignored) { }
  }

  private void handleMusicPick(int requestCode, int resultCode, Intent data) {
    final String id = pendingMusicId == null ? "" : pendingMusicId;
    final String kind = pendingMusicKind == null ? "" : pendingMusicKind;
    pendingMusicId = "";
    pendingMusicKind = "";
    if (id.isEmpty()) return;
    if (resultCode != RESULT_OK || data == null || data.getData() == null) {
      JSONObject cancelled = new JSONObject();
      try {
        cancelled.put("ok", false);
        cancelled.put("cancelled", true);
      } catch (Exception ignored) { }
      emit(id, cancelled);
      return;
    }
    if ("pack".equals(kind) || requestCode == REQ_PICK_PACK) {
      final Uri packUri = data.getData();
      io.execute(new Runnable() {
        @Override public void run() {
          emit(id, readPackFile(packUri));
        }
      });
      return;
    }
    if ("lyrics".equals(kind) || requestCode == REQ_PICK_LYRICS) {
      final Uri uri = data.getData();
      io.execute(new Runnable() {
        @Override public void run() {
          emit(id, readLyricsFile(uri));
        }
      });
      return;
    }
    final Uri uri = data.getData();
    final String options = pendingMusicOptions;
    io.execute(new Runnable() {
      @Override public void run() {
        emit(id, importAudioFile(uri, options, id));
      }
    });
  }

  private JSONObject importAudioFile(Uri uri, String optionsJson) {
    return importAudioFile(uri, optionsJson, "");
  }

  private JSONObject importAudioFile(Uri uri, String optionsJson, String jobId) {
    JSONObject out = new JSONObject();
    File target = null;
    try {
      String display = queryDisplayName(uri);
      String mime = getContentResolver().getType(uri);
      if (isVideoSource(display, mime)) {
        JSONObject spec;
        try {
          spec = new JSONObject(optionsJson == null || optionsJson.trim().isEmpty() ? "{}" : optionsJson);
        } catch (Exception error) {
          spec = new JSONObject();
        }
        // 播放列表导入视频时先问一句：转成音频，还是直接按视频加入
        if (spec.optBoolean("askVideo", false)) return stageVideo(uri, display, mime, jobId);
        return importVideoAsAudio(uri, display, mime, optionsJson, jobId);
      }
      String ext = audioExtension(display, mime);
      String base = "m" + System.currentTimeMillis() + "-" + (int) (Math.random() * 900 + 100);
      target = new File(musicDir(), base + "." + ext);
      importProgress(jobId, 1, 0, -1, "copy");
      final String progressJob = jobId;
      long bytes = copyToFile(uri, target, 0, new CopyListener() {
        @Override public void onProgress(long done, long fileTotal) {
          int percent = fileTotal > 0
            ? (int) Math.min(88, done * 88 / fileTotal)
            : Math.min(88, (int) (done / (2 * 1024 * 1024)) * 3);
          importProgress(progressJob, percent, done, fileTotal, "copy");
        }
      });
      importProgress(jobId, 94, bytes, bytes, "probe");
      out.put("ok", true);
      out.put("path", target.getAbsolutePath());
      out.put("name", display == null || display.trim().isEmpty() ? target.getName() : display);
      out.put("size", bytes);
      out.put("ext", ext);
      out.put("mime", mime == null ? "" : mime);
      MediaMetadataRetriever retriever = new MediaMetadataRetriever();
      try {
        retriever.setDataSource(target.getAbsolutePath());
        String title = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE);
        String artist = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST);
        String duration = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
        if (title != null && !title.trim().isEmpty()) out.put("title", title.trim());
        if (artist != null && !artist.trim().isEmpty()) out.put("artist", artist.trim());
        long ms = 0;
        try { ms = Long.parseLong(duration == null ? "" : duration.trim()); } catch (Exception ignored) { }
        if (ms > 0) out.put("duration", ms);
      } catch (Exception ignored) {
      } finally {
        try { retriever.release(); } catch (Exception ignored) { }
      }
      importProgress(jobId, 100, bytes, bytes, "probe");
    } catch (Exception error) {
      if (target != null && target.exists()) target.delete();
      return fail(error.getMessage() == null ? "导入音频失败" : error.getMessage());
    }
    return out;
  }

  private static boolean isVideoSource(String display, String mime) {
    String type = mime == null ? "" : mime.toLowerCase(Locale.ROOT);
    if (type.startsWith("video/")) return true;
    String name = display == null ? "" : display.toLowerCase(Locale.ROOT);
    int dot = name.lastIndexOf('.');
    if (dot < 0 || dot >= name.length() - 1) return false;
    String ext = name.substring(dot + 1);
    return ext.matches("mp4|m4v|mkv|mov|webm|avi|flv|ts|3gp|wmv|mpeg|mpg");
  }

  private JSONObject importVideoAsAudio(Uri uri, String display, String mime, String optionsJson, final String jobId) {
    File source = null;
    File output = null;
    try {
      JSONObject spec = new JSONObject(optionsJson == null || optionsJson.trim().isEmpty() ? "{}" : optionsJson);
      String format = spec.optString("audioFormat", "mp3").toLowerCase(Locale.ROOT);
      if (!"mp3".equals(format) && !"wav".equals(format) && !"m4a".equals(format)) format = "mp3";
      File dir = new File(getCacheDir(), "music");
      if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建缓存目录");
      String token = "v" + System.currentTimeMillis() + "-" + (int) (Math.random() * 900 + 100);
      source = new File(dir, token + ".source");
      output = new File(dir, token + ".output");
      importProgress(jobId, 1, 0, -1, "copy");
      copyToFile(uri, source, 0, new CopyListener() {
        @Override public void onProgress(long done, long fileTotal) {
          int percent = fileTotal > 0
            ? (int) Math.min(30, done * 30 / fileTotal)
            : Math.min(30, (int) (done / (2 * 1024 * 1024)));
          importProgress(jobId, percent, done, fileTotal, "copy");
        }
      });
      requireFreeSpace(source.length());
      final long sourceBytes = source.length();
      importProgress(jobId, 32, sourceBytes, sourceBytes, "transcode");
      AudioTranscoder.Options options = new AudioTranscoder.Options();
      options.format = format;
      options.sampleRate = spec.optInt("audioSampleRate", 0);
      options.bitDepth = spec.optInt("audioBitDepth", 16);
      options.bitrate = spec.optInt("audioBitrate", 192);
      options.keepParams = spec.optBoolean("audioKeepParams", false);
      AudioTranscoder.Result transcoded;
      try {
        transcoded = AudioTranscoder.transcode(source, output, options, new AudioTranscoder.Progress() {
          @Override public void onProgress(int percent) {
            importProgress(jobId, 32 + Math.min(62, percent * 62 / 100), sourceBytes, sourceBytes, "transcode");
          }
        });
      } catch (Exception error) {
        throw new IOException("视频转音频失败：" + (error.getMessage() == null ? "无法解码音轨" : error.getMessage()));
      }
      importProgress(jobId, 96, 0, -1, "probe");
      File audio = new File(musicDir(), token + "." + transcoded.extension);
      if (!output.renameTo(audio)) {
        copyFile(output, audio);
      }
      String rawName = display == null || display.trim().isEmpty() ? "导入音频" : display.trim();
      String stem = rawName.replaceAll("\\.[^.]+$", "");
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("path", audio.getAbsolutePath());
      out.put("name", stem + "." + transcoded.extension);
      out.put("title", stem);
      out.put("size", audio.length());
      out.put("ext", transcoded.extension);
      out.put("mime", transcoded.mime == null ? "" : transcoded.mime);
      out.put("converted", true);
      out.put("audioFormat", format);
      out.put("audioSampleRate", transcoded.sampleRate);
      out.put("audioChannels", transcoded.channels);
      MediaMetadataRetriever retriever = new MediaMetadataRetriever();
      try {
        retriever.setDataSource(audio.getAbsolutePath());
        String duration = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
        long ms = 0;
        try { ms = Long.parseLong(duration == null ? "" : duration.trim()); } catch (Exception ignored) { }
        if (ms > 0) out.put("duration", ms);
      } catch (Exception ignored) {
      } finally {
        try { retriever.release(); } catch (Exception ignored) { }
      }
      importProgress(jobId, 100, 0, -1, "probe");
      return out;
    } catch (Exception error) {
      return fail(error.getMessage() == null ? "视频转音频失败" : error.getMessage());
    } finally {
      if (source != null) source.delete();
      if (output != null) output.delete();
    }
  }

  // ---------------- 视频加入播放列表 ----------------
  // 导入视频时先落到暂存区，用户选「转码成音频」或「直接添加视频」后再入库。

  private File videoStageDir() {
    File dir = new File(getCacheDir(), "video-stage");
    if (!dir.isDirectory()) dir.mkdirs();
    return dir;
  }

  private void cleanVideoStage() {
    File[] files = videoStageDir().listFiles();
    if (files == null) return;
    long edge = System.currentTimeMillis() - 6L * 60L * 60L * 1000L;
    for (File file : files) {
      if (file.isFile() && file.lastModified() < edge) file.delete();
    }
  }

  // 进程启动时清空暂存区：上一次进程被杀（转码中/复制中）留下的临时视频没有 token 能再取回。
  private void clearVideoStage() {
    File[] files = videoStageDir().listFiles();
    if (files == null) return;
    for (File file : files) {
      if (file.isFile()) file.delete();
    }
  }

  private static String videoExtFor(String display, String mime) {
    String name = display == null ? "" : display.toLowerCase(Locale.ROOT);
    int dot = name.lastIndexOf('.');
    if (dot >= 0 && dot < name.length() - 1) {
      String ext = name.substring(dot + 1);
      if (ext.matches("mp4|m4v|mkv|mov|webm|avi|flv|ts|3gp|wmv|mpeg|mpg")) {
        return "m4v".equals(ext) ? "mp4" : ext;
      }
    }
    String type = mime == null ? "" : mime.toLowerCase(Locale.ROOT);
    if (type.contains("webm")) return "webm";
    if (type.contains("matroska")) return "mkv";
    if (type.contains("quicktime")) return "mov";
    return "mp4";
  }

  private static String videoMimeFor(String ext) {
    String name = ext == null ? "" : ext.toLowerCase(Locale.ROOT);
    if ("webm".equals(name)) return "video/webm";
    if ("mkv".equals(name)) return "video/x-matroska";
    if ("mov".equals(name)) return "video/quicktime";
    if ("3gp".equals(name)) return "video/3gpp";
    return "video/mp4";
  }

  private long mediaDuration(File file) {
    MediaMetadataRetriever retriever = new MediaMetadataRetriever();
    try {
      retriever.setDataSource(file.getAbsolutePath());
      String value = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
      try { return Long.parseLong(value == null ? "" : value.trim()); } catch (Exception ignored) { return 0; }
    } catch (Exception error) {
      return 0;
    } finally {
      try { retriever.release(); } catch (Exception ignored) { }
    }
  }

  private JSONObject stageVideo(Uri uri, String display, String mime, final String jobId) {
    File staged = null;
    try {
      cleanVideoStage();
      String token = "v" + System.currentTimeMillis() + "-" + (int) (Math.random() * 900 + 100);
      staged = new File(videoStageDir(), token + ".source");
      importProgress(jobId, 1, 0, -1, "copy");
      long bytes = copyToFile(uri, staged, 0, new CopyListener() {
        @Override public void onProgress(long done, long fileTotal) {
          int percent = fileTotal > 0
            ? (int) Math.min(97, done * 97 / fileTotal)
            : Math.min(97, (int) (done / (2 * 1024 * 1024)) * 2);
          importProgress(jobId, percent, done, fileTotal, "copy");
        }
      });
      String rawName = display == null || display.trim().isEmpty() ? "导入视频" : display.trim();
      String stem = rawName.replaceAll("\\.[^.]+$", "");
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("videoChoice", true);
      out.put("token", token);
      out.put("name", stem + "." + videoExtFor(display, mime));
      out.put("title", stem);
      out.put("size", bytes);
      out.put("mime", mime == null ? "" : mime);
      importProgress(jobId, 99, bytes, bytes, "probe");
      long duration = mediaDuration(staged);
      if (duration > 0) out.put("duration", duration);
      importProgress(jobId, 100, bytes, bytes, "probe");
      return out;
    } catch (Exception error) {
      if (staged != null && staged.exists()) staged.delete();
      return fail(error.getMessage() == null ? "读取视频失败" : error.getMessage());
    }
  }

  private File videoStageFile(String token) throws IOException {
    if (token == null || !token.matches("[A-Za-z0-9-]{4,64}")) throw new IOException("导入已失效，请重新选择文件");
    File file = new File(videoStageDir(), token + ".source");
    if (!file.isFile()) throw new IOException("导入已失效，请重新选择文件");
    return file;
  }

  // mode: video 原样入库；audio 转码入库；cancel 放弃
  private JSONObject videoCommit(String token, String mode, String optionsJson, final String jobId) {
    File staged = null;
    File output = null;
    try {
      staged = videoStageFile(token);
      if ("cancel".equals(mode)) {
        staged.delete();
        return ok();
      }
      if (!"video".equals(mode) && !"audio".equals(mode)) throw new IOException("导入方式无效");
      JSONObject spec;
      try {
        spec = new JSONObject(optionsJson == null || optionsJson.trim().isEmpty() ? "{}" : optionsJson);
      } catch (Exception error) {
        spec = new JSONObject();
      }
      String display = spec.optString("name", "").trim();
      String mime = spec.optString("mime", "").trim();
      String rawName = display.isEmpty() ? "导入视频" : display;
      String stem = rawName.replaceAll("\\.[^.]+$", "");
      if ("video".equals(mode)) {
        String ext = videoExtFor(display, mime);
        requireFreeSpace(staged.length());
        File target = new File(musicDir(), token + "." + ext);
        importProgress(jobId, 12, 0, -1, "copy");
        if (!staged.renameTo(target)) copyFile(staged, target);
        staged.delete();
        importProgress(jobId, 62, 0, -1, "probe");
        JSONObject out = new JSONObject();
        out.put("ok", true);
        out.put("path", target.getAbsolutePath());
        out.put("name", stem + "." + ext);
        out.put("title", stem);
        out.put("size", target.length());
        out.put("ext", ext);
        out.put("mime", videoMimeFor(ext));
        out.put("video", true);
        out.put("coverLocked", true);
        long duration = mediaDuration(target);
        if (duration > 0) out.put("duration", duration);
        importProgress(jobId, 84, 0, -1, "thumbnail");
        String cover = thumbnailData(Uri.fromFile(target).toString(), videoMimeFor(ext));
        if (cover != null && !cover.isEmpty()) out.put("cover", cover);
        importProgress(jobId, 100, 0, -1, "thumbnail");
        return out;
      }
      String format = spec.optString("audioFormat", "mp3").toLowerCase(Locale.ROOT);
      if (!"mp3".equals(format) && !"wav".equals(format) && !"m4a".equals(format)) format = "mp3";
      output = new File(getCacheDir(), token + ".output");
      AudioTranscoder.Options options = new AudioTranscoder.Options();
      options.format = format;
      options.sampleRate = spec.optInt("audioSampleRate", 0);
      options.bitDepth = spec.optInt("audioBitDepth", 16);
      options.bitrate = spec.optInt("audioBitrate", 192);
      options.keepParams = spec.optBoolean("audioKeepParams", false);
      final long stagedBytes = staged.length();
      importProgress(jobId, 4, stagedBytes, stagedBytes, "transcode");
      AudioTranscoder.Result transcoded;
      try {
        transcoded = AudioTranscoder.transcode(staged, output, options, new AudioTranscoder.Progress() {
          @Override public void onProgress(int percent) {
            importProgress(jobId, 4 + Math.min(90, percent * 90 / 100), stagedBytes, stagedBytes, "transcode");
          }
        });
      } catch (Exception error) {
        throw new IOException("视频转音频失败：" + (error.getMessage() == null ? "无法解码音轨" : error.getMessage()));
      }
      File audio = new File(musicDir(), token + "." + transcoded.extension);
      if (!output.renameTo(audio)) copyFile(output, audio);
      staged.delete();
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("path", audio.getAbsolutePath());
      out.put("name", stem + "." + transcoded.extension);
      out.put("title", stem);
      out.put("size", audio.length());
      out.put("ext", transcoded.extension);
      out.put("mime", transcoded.mime == null ? "" : transcoded.mime);
      out.put("converted", true);
      out.put("audioFormat", format);
      out.put("audioSampleRate", transcoded.sampleRate);
      out.put("audioChannels", transcoded.channels);
      long duration = mediaDuration(audio);
      if (duration > 0) out.put("duration", duration);
      importProgress(jobId, 100, 0, -1, "probe");
      return out;
    } catch (Exception error) {
      return fail(error.getMessage() == null ? "导入视频失败" : error.getMessage());
    } finally {
      if (output != null) output.delete();
      // 转码/入库结束后暂存视频没有别的用途：成功、失败、取消一律删掉，避免占着缓存。
      if (staged != null && staged.exists()) staged.delete();
    }
  }

  private void copyFile(File from, File to) throws IOException {
    java.io.InputStream input = new java.io.FileInputStream(from);
    try {
      java.io.OutputStream output = new java.io.FileOutputStream(to);
      try {
        byte[] buffer = new byte[64 * 1024];
        int read;
        while ((read = input.read(buffer)) > 0) output.write(buffer, 0, read);
      } finally {
        try { output.close(); } catch (Exception ignored) { }
      }
    } finally {
      try { input.close(); } catch (Exception ignored) { }
    }
  }

  private JSONObject readLyricsFile(Uri uri) {
    try {
      String display = queryDisplayName(uri);
      byte[] bytes = readBytesLimited(uri, 512 * 1024);
      String text = decodeText(bytes);
      if (text != null && text.startsWith("\uFEFF")) text = text.substring(1);
      if (text == null || text.trim().isEmpty()) throw new IOException("歌词文件为空");
      int control = 0;
      int limit = Math.min(text.length(), 4000);
      for (int i = 0; i < limit; i++) {
        char c = text.charAt(i);
        if (c < 32 && c != '\n' && c != '\r' && c != '\t') control++;
      }
      if (control > 40) throw new IOException("请选择歌词文本文件");
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("text", text);
      out.put("name", display == null ? "歌词" : display);
      return out;
    } catch (Exception error) {
      return fail(error.getMessage() == null ? "读取歌词失败" : error.getMessage());
    }
  }

  private void handlePlatformLogin(int resultCode, Intent data) {
    final String id = pendingLoginId == null ? "" : pendingLoginId;
    pendingLoginId = "";
    if (id.isEmpty()) return;
    JSONObject out = new JSONObject();
    try {
      if (resultCode != RESULT_OK || data == null) {
        out.put("ok", false);
        out.put("cancelled", true);
      } else {
        String cookies = data.getStringExtra("cookies");
        out.put("ok", true);
        out.put("cookies", cookies == null ? "{}" : cookies);
      }
    } catch (Exception error) {
      out = fail(error.getMessage());
    }
    emit(id, out);
  }

  private void handleSoundSourcePick(int resultCode, Intent data) {
    final String id = pendingSourceId == null ? "" : pendingSourceId;
    pendingSourceId = "";
    if (id.isEmpty()) return;
    if (resultCode != RESULT_OK || data == null || data.getData() == null) {
      JSONObject cancelled = new JSONObject();
      try {
        cancelled.put("ok", false);
        cancelled.put("cancelled", true);
      } catch (Exception ignored) { }
      emit(id, cancelled);
      return;
    }
    final Uri uri = data.getData();
    io.execute(new Runnable() {
      @Override public void run() {
        emit(id, readSoundSourceFile(uri));
      }
    });
  }

  private JSONObject readSoundSourceFile(Uri uri) {
    File target = null;
    try {
      String display = queryDisplayName(uri);
      byte[] bytes = readBytesLimited(uri, 4 * 1024 * 1024);
      if (bytes == null || bytes.length == 0) throw new IOException("文件是空的");
      String text = decodeText(bytes);
      if (text == null) text = new String(bytes, StandardCharsets.UTF_8);
      if (text.startsWith("\uFEFF")) text = text.substring(1);
      if (text.trim().isEmpty()) throw new IOException("文件是空的");
      String key = "s" + System.currentTimeMillis() + "-" + (int) (Math.random() * 900 + 100);
      target = new File(soundDir(), key + ".js");
      writeSoundFile(target, encryptSoundBytes(text.getBytes(StandardCharsets.UTF_8)));
      String name = display == null ? "" : display.trim();
      if (name.isEmpty()) name = "播放来源";
      name = name.replaceAll("(?i)\\.js$", "");
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("key", key);
      out.put("name", name);
      out.put("size", target.length());
      out.put("text", text);
      out.put("at", text.trim().startsWith("@"));
      return out;
    } catch (Exception error) {
      if (target != null && target.isFile()) target.delete();
      return fail(error.getMessage() == null ? "读取播放来源失败" : error.getMessage());
    }
  }

  private static String safeSoundKey(String key) {
    String clean = key == null ? "" : key.replaceAll("[^A-Za-z0-9_-]", "");
    return clean.isEmpty() ? "source" : clean;
  }

  private static byte[] readFileBytes(File file, int maxBytes) throws IOException {
    long length = file.length();
    if (length > maxBytes) throw new IOException("播放来源文件超过 " + (maxBytes / 1024 / 1024) + "MB");
    ByteArrayOutputStream out = new ByteArrayOutputStream((int) Math.max(64, length));
    InputStream stream = new FileInputStream(file);
    try {
      byte[] buffer = new byte[8192];
      int read;
      long total = 0;
      while ((read = stream.read(buffer)) != -1) {
        total += read;
        if (total > maxBytes) throw new IOException("播放来源文件过大");
        out.write(buffer, 0, read);
      }
    } finally {
      try { stream.close(); } catch (Exception ignored) { }
    }
    return out.toByteArray();
  }

  private String queryDisplayName(Uri uri) {
    String name = "";
    try {
      android.database.Cursor cursor = getContentResolver().query(uri,
        new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null);
      if (cursor != null) {
        try {
          if (cursor.moveToFirst()) name = cursor.getString(0);
        } finally {
          cursor.close();
        }
      }
    } catch (Exception ignored) { }
    return name == null ? "" : name;
  }

  private static String audioExtension(String display, String mime) {
    String name = display == null ? "" : display.toLowerCase(Locale.ROOT);
    int dot = name.lastIndexOf('.');
    if (dot >= 0 && dot < name.length() - 1) {
      String ext = name.substring(dot + 1);
      if (ext.matches("[a-z0-9]{2,5}")) return ext;
    }
    String type = mime == null ? "" : mime.toLowerCase(Locale.ROOT);
    if (type.contains("mpeg")) return "mp3";
    if (type.contains("mp4") || type.contains("m4a")) return "m4a";
    if (type.contains("flac")) return "flac";
    if (type.contains("wav")) return "wav";
    if (type.contains("ogg")) return "ogg";
    if (type.contains("opus")) return "opus";
    if (type.contains("aac")) return "aac";
    if (type.contains("amr")) return "amr";
    return "mp3";
  }

  /** 取内部存储与外部私有目录里较小的剩余空间，避免写满任一卷。 */
  private long freeSpaceBytes() {
    long best = 0;
    File[] dirs = new File[]{ getCacheDir(), getFilesDir(), getExternalFilesDir(null) };
    for (int i = 0; i < dirs.length; i++) {
      long free = 0;
      try { free = dirs[i] == null ? 0 : dirs[i].getUsableSpace(); } catch (Exception ignored) { }
      if (free > 0 && (best == 0 || free < best)) best = free;
    }
    return best;
  }

  private void requireFreeSpace(long needBytes) throws IOException {
    if (needBytes <= 0) return;
    long free = freeSpaceBytes();
    if (free > 0 && needBytes + DISK_HEADROOM_BYTES > free) throw new IOException("存储空间不足，请清理后再试");
  }

  /** 每写入约 4MB 检查一次剩余空间，返回新的检查点。 */
  private long guardFreeSpace(long written, long lastCheck) throws IOException {
    if (written - lastCheck < 4L * 1024 * 1024) return lastCheck;
    if (freeSpaceBytes() < DISK_HEADROOM_BYTES) throw new IOException("存储空间不足，请清理后再试");
    return written;
  }

  /** maxBytes <= 0 表示不限制大小，只受剩余空间约束。 */
  private long copyToFile(Uri uri, File target, long maxBytes) throws IOException {
    return copyToFile(uri, target, maxBytes, null);
  }

  private long copyToFile(Uri uri, File target, long maxBytes, CopyListener listener) throws IOException {
    InputStream input = getContentResolver().openInputStream(uri);
    if (input == null) throw new IOException("无法读取文件");
    long expected = listener == null ? -1 : contentSize(uri);
    FileOutputStream output = new FileOutputStream(target);
    long total = 0;
    long checked = 0;
    long reported = 0;
    if (listener != null) listener.onProgress(0, expected);
    try {
      byte[] buffer = new byte[64 * 1024];
      int read;
      while ((read = input.read(buffer)) > 0) {
        total += read;
        if (maxBytes > 0 && total > maxBytes) throw new IOException("文件过大");
        checked = guardFreeSpace(total, checked);
        output.write(buffer, 0, read);
        if (listener != null && (total - reported >= 256 * 1024 || (expected > 0 && total >= expected))) {
          reported = total;
          listener.onProgress(total, expected);
        }
      }
      output.getFD().sync();
    } finally {
      try { input.close(); } catch (Exception ignored) { }
      try { output.close(); } catch (Exception ignored) { }
    }
    if (total <= 0) throw new IOException("音频文件为空");
    if (listener != null) listener.onProgress(total, expected > 0 ? expected : total);
    return total;
  }

  private interface CopyListener { void onProgress(long done, long total); }

  /** 导入进度：phase 取 copy / transcode / probe / thumbnail，JS 侧映射成文案。 */
  private void importProgress(String jobId, int percent, long done, long total, String phase) {
    if (jobId == null || jobId.isEmpty()) return;
    progressDetail(jobId, percent, done, total, 1, phase);
  }

  /** 供导入进度用的字节总数，取不到时返回 -1。 */
  private long contentSize(Uri uri) {
    try {
      android.database.Cursor cursor = getContentResolver().query(uri,
        new String[] { OpenableColumns.SIZE }, null, null, null);
      if (cursor != null) {
        try {
          if (cursor.moveToFirst() && !cursor.isNull(0)) {
            long size = cursor.getLong(0);
            if (size > 0) return size;
          }
        } finally {
          cursor.close();
        }
      }
    } catch (Exception ignored) {
    }
    return -1;
  }

  private byte[] readBytesLimited(Uri uri, int maxBytes) throws IOException {
    InputStream input = getContentResolver().openInputStream(uri);
    if (input == null) throw new IOException("无法读取文件");
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    try {
      byte[] buffer = new byte[32 * 1024];
      int read;
      while ((read = input.read(buffer)) > 0) {
        if (out.size() + read > maxBytes) throw new IOException("文件过大");
        out.write(buffer, 0, read);
      }
    } finally {
      try { input.close(); } catch (Exception ignored) { }
    }
    return out.toByteArray();
  }

  private static String decodeText(byte[] bytes) {
    try {
      String utf8 = new String(bytes, "UTF-8");
      if (utf8.indexOf('\uFFFD') < 0) return utf8;
      return new String(bytes, "GBK");
    } catch (Exception ignored) {
      return new String(bytes);
    }
  }

  @Override
  protected void onDestroy() {
    stopLyricTicker();
    hideDesktopLyric();
    musicRelease();
    // 不等正在进行的局域网请求：销毁时只把断开投放交给后台线程，避免卡住主线程。
    new Thread(new Runnable() {
      @Override public void run() { DlnaCaster.stop(); }
    }, "dlna-stop-destroy").start();
    clearMusicNotification();
    if (musicSession != null) {
      try { musicSession.release(); } catch (Exception ignored) { }
      musicSession = null;
    }
    if (instance == this) instance = null;
    io.shutdownNow();
    castIo.shutdownNow();
    if (webView != null) {
      webView.removeJavascriptInterface("XingshiNative");
      webView.destroy();
    }
    super.onDestroy();
  }

  private void deliverPendingAction() {
    if (!pageReady || pendingAction == null || pendingAction.isEmpty() || webView == null) return;
    final String action = pendingAction;
    pendingAction = "";
    main.post(new Runnable() {
      @Override public void run() {
        webView.evaluateJavascript("window.__nativeAction&&window.__nativeAction(" + JSONObject.quote(action) + ")", null);
      }
    });
  }

  private class LocalClient extends WebViewClient {
    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
      Uri uri = request.getUrl();
      if (uri != null && APP_HOST.equalsIgnoreCase(uri.getHost())) {
        if ("/__media".equals(uri.getPath())) return serveMedia(uri, request);
        if ("/__localvideo".equals(uri.getPath())) return serveLocalVideo(uri, request);
        return serveAsset(uri);
      }
      return null;
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
      Uri uri = request.getUrl();
      if (uri == null) return true;
      if (APP_HOST.equalsIgnoreCase(uri.getHost())) return false;
      openExternalUrl(uri.toString());
      return true;
    }

    @Override
    public void onPageFinished(WebView view, String url) {
      super.onPageFinished(view, url);
      view.evaluateJavascript("(function(){try{var h=XingshiNative.statusBarHeight();if(h>0)document.documentElement.style.setProperty('--safe-top',h+'px');}catch(e){}})()", null);
    }
  }

  private WebResourceResponse serveAsset(Uri uri) {
    String path = uri.getPath();
    if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
    try {
      path = URLDecoder.decode(path, "UTF-8");
    } catch (Exception ignored) {
    }
    if (path.contains("..")) {
      return new WebResourceResponse("text/plain", "UTF-8", new java.io.ByteArrayInputStream("forbidden".getBytes()));
    }
    String relative = path.startsWith("/") ? path.substring(1) : path;
    if ("assets/secrets.dat".equals(relative)) {
      return new WebResourceResponse("text/plain", "UTF-8", new java.io.ByteArrayInputStream("not found".getBytes()));
    }
    try {
      InputStream stream = getAssets().open("www/" + relative);
      String mime = guessMime(relative);
      Map<String, String> headers = new HashMap<>();
      headers.put("Cache-Control", "no-store");
      headers.put("Access-Control-Allow-Origin", "*");
      WebResourceResponse response = new WebResourceResponse(mime, mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") ? "UTF-8" : null, stream);
      response.setResponseHeaders(headers);
      return response;
    } catch (IOException error) {
      return new WebResourceResponse("text/plain", "UTF-8", new java.io.ByteArrayInputStream("not found".getBytes()));
    }
  }

  // 本地视频走本机回环 HTTP 服务：WebView 的 shouldInterceptRequest 对「大偏移量小分片」
  // 的 206 响应会直接丢弃（进度永不加载），本机服务不经过拦截器，Range 与拖动都正常。
  private static java.net.ServerSocket localMediaServer;
  private static int localMediaPort;
  private static final String localMediaToken = java.util.UUID.randomUUID().toString().replace("-", "");

  private synchronized int ensureLocalMediaServer() {
    if (localMediaServer != null) return localMediaPort;
    try {
      java.net.ServerSocket server = new java.net.ServerSocket(0, 16, java.net.InetAddress.getByName("127.0.0.1"));
      localMediaServer = server;
      localMediaPort = server.getLocalPort();
      Thread thread = new Thread(new Runnable() {
        @Override public void run() {
          localMediaAccept();
        }
      }, "xingshi-local-media");
      thread.setDaemon(true);
      thread.start();
    } catch (Exception error) {
      localMediaPort = 0;
    }
    return localMediaPort;
  }

  private void localMediaAccept() {
    while (true) {
      java.net.Socket socket;
      try {
        socket = localMediaServer.accept();
      } catch (Exception error) {
        if (localMediaServer == null || localMediaServer.isClosed()) return;
        continue;
      }
      final java.net.Socket client = socket;
      io.execute(new Runnable() {
        @Override public void run() {
          try {
            localMediaServe(client);
          } catch (Exception ignored) {
          } finally {
            try { client.close(); } catch (Exception ignored) {
            }
          }
        }
      });
    }
  }

  private void localMediaServe(java.net.Socket socket) throws IOException {
    socket.setSoTimeout(20000);
    InputStream input = socket.getInputStream();
    java.io.ByteArrayOutputStream head = new java.io.ByteArrayOutputStream();
    while (head.size() < 8192) {
      int value = input.read();
      if (value < 0) return;
      head.write(value);
      int size = head.size();
      if (size >= 4) {
        byte[] tail = head.toByteArray();
        if (tail[size - 4] == '\r' && tail[size - 3] == '\n'
          && tail[size - 2] == '\r' && tail[size - 1] == '\n') break;
      }
    }
    byte[] raw = head.toByteArray();
    String[] lines = new String(raw, "ISO-8859-1").split("\r?\n");
    if (lines.length == 0) return;
    String[] request = lines[0].trim().split(" ");
    if (request.length < 2) return;
    String method = request[0];
    String target = request[1];
    String range = null;
    for (int index = 1; index < lines.length; index++) {
      int colon = lines[index].indexOf(':');
      if (colon <= 0) continue;
      if ("range".equalsIgnoreCase(lines[index].substring(0, colon).trim())) {
        range = lines[index].substring(colon + 1).trim();
      }
    }
    java.io.OutputStream output = socket.getOutputStream();
    int mark = target.indexOf('?');
    String query = mark >= 0 ? target.substring(mark + 1) : "";
    String pathValue = null;
    String token = null;
    for (String pair : query.split("&")) {
      int equals = pair.indexOf('=');
      if (equals <= 0) continue;
      String key = pair.substring(0, equals);
      if ("path".equals(key)) {
        try {
          pathValue = java.net.URLDecoder.decode(pair.substring(equals + 1), "UTF-8");
        } catch (Exception ignored) {
        }
      } else if ("t".equals(key)) {
        token = pair.substring(equals + 1);
      }
    }
    if (!localMediaToken.equals(token)) {
      localMediaReply(output, 403, "Forbidden");
      return;
    }
    if (pathValue == null || pathValue.isEmpty()) {
      localMediaReply(output, 400, "Bad Request");
      return;
    }
    File file = new File(pathValue);
    String base = musicDir().getCanonicalPath() + File.separator;
    if (!file.getCanonicalPath().startsWith(base) || !file.isFile()) {
      localMediaReply(output, 403, "Forbidden");
      return;
    }
    long size = file.length();
    String name = file.getName();
    int dot = name.lastIndexOf('.');
    String mime = videoMimeFor(dot >= 0 ? name.substring(dot + 1) : "");
    long start = 0;
    long end = size - 1;
    boolean partial = range != null && range.toLowerCase(Locale.ROOT).startsWith("bytes=");
    if (partial) {
      String value = range.trim().substring(6);
      int dash = value.indexOf('-');
      if (dash >= 0) {
        String left = value.substring(0, dash).trim();
        String right = value.substring(dash + 1).trim();
        try {
          if (!left.isEmpty()) {
            start = Long.parseLong(left);
            if (!right.isEmpty()) end = Long.parseLong(right);
          } else if (!right.isEmpty()) {
            start = Math.max(0, size - Long.parseLong(right));
          }
        } catch (Exception ignored) {
        }
      }
      if (end >= size || end < start) end = size - 1;
      if (start < 0) start = 0;
      if (start > end) {
        localMediaReply(output, 416, "Range Not Satisfiable");
        return;
      }
    }
    long length = Math.max(0, end - start + 1);
    java.io.RandomAccessFile handle = new java.io.RandomAccessFile(file, "r");
    try {
      StringBuilder header = new StringBuilder();
      header.append("HTTP/1.1 ").append(partial ? "206 Partial Content" : "200 OK").append("\r\n");
      header.append("Content-Type: ").append(mime).append("\r\n");
      header.append("Accept-Ranges: bytes\r\n");
      header.append("Content-Length: ").append(length).append("\r\n");
      if (partial) {
        header.append("Content-Range: bytes ").append(start).append('-').append(end)
          .append('/').append(size).append("\r\n");
      }
      header.append("Cache-Control: no-store\r\n");
      header.append("Connection: close\r\n\r\n");
      output.write(header.toString().getBytes("ISO-8859-1"));
      if (!"HEAD".equalsIgnoreCase(method)) {
        handle.seek(start);
        byte[] buffer = new byte[64 * 1024];
        long left = length;
        while (left > 0) {
          int read = handle.read(buffer, 0, (int) Math.min(buffer.length, left));
          if (read <= 0) break;
          output.write(buffer, 0, read);
          left -= read;
        }
      }
      output.flush();
    } finally {
      handle.close();
    }
  }

  private void localMediaReply(java.io.OutputStream output, int status, String reason) throws IOException {
    String body = reason;
    String header = "HTTP/1.1 " + status + " " + reason + "\r\n"
      + "Content-Type: text/plain; charset=utf-8\r\n"
      + "Content-Length: " + body.getBytes("UTF-8").length + "\r\n"
      + "Connection: close\r\n\r\n";
    output.write(header.getBytes("ISO-8859-1"));
    output.write(body.getBytes("UTF-8"));
    output.flush();
  }

  // 本地视频按 Range 提供，供 <video> 播放与拖动进度
  private WebResourceResponse serveLocalVideo(Uri uri, WebResourceRequest request) {
    try {
      String raw = uri.getQueryParameter("path");
      if (raw == null || raw.trim().isEmpty()) throw new IOException("missing path");
      File file = new File(raw.trim());
      String base = musicDir().getCanonicalPath() + File.separator;
      if (!file.getCanonicalPath().startsWith(base) || !file.isFile()) throw new IOException("forbidden");
      long size = file.length();
      String name = file.getName();
      int dot = name.lastIndexOf('.');
      String mime = videoMimeFor(dot >= 0 ? name.substring(dot + 1) : "");
      String range = request.getRequestHeaders().get("Range");
      long start = 0;
      long end = size - 1;
      boolean partial = range != null && range.trim().toLowerCase(Locale.ROOT).startsWith("bytes=");
      if (partial) {
        String value = range.trim().substring(6);
        int dash = value.indexOf('-');
        if (dash >= 0) {
          String left = value.substring(0, dash).trim();
          String right = value.substring(dash + 1).trim();
          try {
            if (!left.isEmpty()) {
              start = Long.parseLong(left);
              if (!right.isEmpty()) end = Long.parseLong(right);
            } else if (!right.isEmpty()) {
              start = Math.max(0, size - Long.parseLong(right));
            }
          } catch (Exception ignored) {
          }
        }
        if (end >= size || end < start) end = size - 1;
        if (start < 0) start = 0;
      }
      java.io.FileInputStream input = new java.io.FileInputStream(file);
      long skipped = 0;
      while (skipped < start) {
        long step = input.skip(start - skipped);
        if (step <= 0) break;
        skipped += step;
      }
      long length = Math.max(0, end - start + 1);
      Map<String, String> headers = new HashMap<>();
      headers.put("Accept-Ranges", "bytes");
      if (partial) {
        headers.put("Content-Range", "bytes " + start + "-" + end + "/" + size);
        headers.put("Content-Length", String.valueOf(length));
        return new WebResourceResponse(mime, null, 206, "Partial Content", headers, new BoundedStream(input, length));
      }
      headers.put("Content-Length", String.valueOf(size));
      return new WebResourceResponse(mime, null, 200, "OK", headers, new BoundedStream(input, size));
    } catch (Exception error) {
      return new WebResourceResponse("text/plain", "UTF-8", new java.io.ByteArrayInputStream("not found".getBytes()));
    }
  }

  private static class BoundedStream extends java.io.FilterInputStream {
    private long remaining;
    BoundedStream(java.io.InputStream input, long limit) {
      super(input);
      remaining = limit;
    }
    @Override public int read() throws IOException {
      if (remaining <= 0) return -1;
      int value = super.read();
      if (value >= 0) remaining--;
      return value;
    }
    @Override public int read(byte[] buffer, int offset, int length) throws IOException {
      if (remaining <= 0) return -1;
      int read = super.read(buffer, offset, (int) Math.min((long) length, remaining));
      if (read > 0) remaining -= read;
      return read;
    }
    @Override public int available() throws IOException {
      long left = remaining;
      long real = super.available();
      if (real >= 0 && real < left) left = real;
      return left > Integer.MAX_VALUE ? Integer.MAX_VALUE : (int) left;
    }
  }

  private String guessMime(String path) {
    String lower = path.toLowerCase(Locale.ROOT);
    if (lower.endsWith(".html")) return "text/html";
    if (lower.endsWith(".css")) return "text/css";
    if (lower.endsWith(".js")) return "application/javascript";
    if (lower.endsWith(".json")) return "application/json";
    if (lower.endsWith(".svg")) return "image/svg+xml";
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".gif")) return "image/gif";
    if (lower.endsWith(".woff2")) return "font/woff2";
    if (lower.endsWith(".woff")) return "font/woff";
    if (lower.endsWith(".mp4")) return "video/mp4";
    if (lower.endsWith(".m4v")) return "video/mp4";
    if (lower.endsWith(".webm")) return "video/webm";
    if (lower.endsWith(".m3u8")) return "application/vnd.apple.mpegurl";
    return "application/octet-stream";
  }

  private String mediaReferer(String raw) {
    try {
      URL url = new URL(raw);
      String host = url.getHost() == null ? "" : url.getHost().toLowerCase(Locale.ROOT);
      if (host.endsWith("bilibili.com") || host.endsWith("bilivideo.com") || host.endsWith("hdslb.com")) {
        return "https://www.bilibili.com/";
      }
      if (host.endsWith("douyin.com") || host.endsWith("douyinvod.com") || host.endsWith("douyinpic.com")
        || host.endsWith("byteimg.com") || host.endsWith("ixigua.com")) {
        return "https://www.douyin.com/";
      }
      if (host.endsWith("kuaishou.com") || host.endsWith("kwaicdn.com") || host.endsWith("yximgs.com")) {
        return "https://www.kuaishou.com/";
      }
      if (host.endsWith("xiaohongshu.com") || host.endsWith("xhscdn.com")) {
        return "https://www.xiaohongshu.com/";
      }
      if (host.endsWith("weibo.com") || host.endsWith("weibocdn.com")) {
        return "https://weibo.com/";
      }
      return url.getProtocol() + "://" + host + "/";
    } catch (Exception error) {
      return "https://www.bilibili.com/";
    }
  }

  private void applyMediaHeaders(HttpURLConnection conn, String raw) {
    conn.setRequestProperty("User-Agent",
      "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36");
    conn.setRequestProperty("Accept", "*/*");
    conn.setRequestProperty("Accept-Language", "zh-CN,zh;q=0.9,en;q=0.8");
    conn.setRequestProperty("Referer", mediaReferer(raw));
  }

  /**
   * Same-origin media proxy. Video CDNs commonly reject requests whose Referer is
   * appassets.local, and a &lt;video&gt; element cannot set headers by itself, so
   * playback goes through this handler with Range support.
   */
  private WebResourceResponse serveMedia(Uri uri, WebResourceRequest request) {
    String raw = uri.getQueryParameter("url");
    String type = uri.getQueryParameter("type");
    if (raw == null || raw.isEmpty() || !isSafeRemoteUrl(raw)
        || !MediaDomainPolicy.allowsAny(this, raw)) {
      return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden",
        new HashMap<String, String>(), new java.io.ByteArrayInputStream("forbidden".getBytes()));
    }
    HttpURLConnection conn = null;
    try {
      URL target = new URL(raw);
      conn = (HttpURLConnection) target.openConnection();
      conn.setConnectTimeout(15000);
      conn.setReadTimeout(45000);
      conn.setInstanceFollowRedirects(true);
      applyMediaHeaders(conn, raw);
      String range = null;
      for (Map.Entry<String, String> entry : request.getRequestHeaders().entrySet()) {
        if (entry.getKey() != null && "range".equalsIgnoreCase(entry.getKey())) {
          range = entry.getValue();
          break;
        }
      }
      if (range != null) conn.setRequestProperty("Range", range);
      boolean head = "HEAD".equalsIgnoreCase(request.getMethod());
      if (head) {
        // Bilibili and several CDNs answer HEAD with 403; use a GET probe instead.
        conn.setRequestMethod("GET");
        conn.setRequestProperty("Range", "bytes=0-1");
      }
      conn.connect();
      int status = conn.getResponseCode();
      if (status < 200 || status >= 400) {
        return new WebResourceResponse("text/plain", "UTF-8", 502, "Bad Gateway",
          new HashMap<String, String>(), new java.io.ByteArrayInputStream(("media HTTP " + status).getBytes()));
      }
      String contentType = conn.getContentType();
      if (contentType == null || contentType.isEmpty()) contentType = guessMime(target.getPath());
      int semicolon = contentType.indexOf(';');
      if (semicolon > 0) contentType = contentType.substring(0, semicolon);
      Map<String, String> headers = new HashMap<>();
      headers.put("Access-Control-Allow-Origin", "*");
      headers.put("Cache-Control", "no-store");
      headers.put("Accept-Ranges", "bytes");
      String contentRange = conn.getHeaderField("Content-Range");
      long length = conn.getContentLengthLong();
      if (head) {
        conn.disconnect();
        // HEAD 只用于探测：正文为空，长度必须写 0，否则播放器会判定为截断数据。
        headers.put("Content-Length", "0");
        return new WebResourceResponse(contentType, null, 200, "OK",
          headers, new java.io.ByteArrayInputStream(new byte[0]));
      }
      if (contentRange != null) headers.put("Content-Range", contentRange);
      if (length >= 0) headers.put("Content-Length", String.valueOf(length));
      InputStream body = conn.getInputStream();
      final HttpURLConnection held = conn;
      InputStream wrapped = new FilterInputStream(body) {
        @Override public void close() throws IOException {
          try { super.close(); } finally { held.disconnect(); }
        }
      };
      return new WebResourceResponse(contentType, null, status, status == 206 ? "Partial Content" : "OK",
        headers, wrapped);
    } catch (Exception error) {
      if (conn != null) conn.disconnect();
      String message = error.getMessage() == null ? "media error" : error.getMessage();
      return new WebResourceResponse("text/plain", "UTF-8", 502, "Bad Gateway",
        new HashMap<String, String>(), new java.io.ByteArrayInputStream(message.getBytes()));
    }
  }

  private void emit(String id, JSONObject payload) {
    if (webView == null) return;
    final String js = "window.__nativeResult&&window.__nativeResult(" + JSONObject.quote(id) + "," + payload.toString() + ")";
    main.post(new Runnable() {
      @Override public void run() {
        if (webView != null) webView.evaluateJavascript(js, null);
      }
    });
  }

  private void progress(String id, int percent) {
    if (webView == null) return;
    final int p = Math.max(0, Math.min(100, percent));
    main.post(new Runnable() {
      @Override public void run() {
        if (webView != null) webView.evaluateJavascript("window.__nativeProgress&&window.__nativeProgress(" + JSONObject.quote(id) + "," + p + ")", null);
      }
    });
  }

  private void progressDetail(String id, int percent, long downloaded, long total, int threads, String phase) {
    progressDetail(id, percent, downloaded, total, threads, phase, -1);
  }

  /** stagePercent：当前阶段（下载/转码）自身的百分比，供页面上两条独立进度条使用。 */
  private void progressDetail(String id, int percent, long downloaded, long total, int threads, String phase, int stagePercent) {
    if (webView == null) return;
    JSONObject payload = new JSONObject();
    try {
      payload.put("percent", Math.max(0, Math.min(100, percent)));
      payload.put("stagePercent", Math.max(0, Math.min(100, stagePercent >= 0 ? stagePercent : percent)));
      payload.put("downloaded", Math.max(0, downloaded));
      payload.put("total", Math.max(0, total));
      payload.put("threads", Math.max(1, threads));
      payload.put("phase", phase == null ? "download" : phase);
    } catch (Exception ignored) {
    }
    final String js = "window.__nativeProgressDetail&&window.__nativeProgressDetail(" +
      JSONObject.quote(id) + "," + payload.toString() + ")";
    main.post(new Runnable() {
      @Override public void run() {
        if (webView != null) webView.evaluateJavascript(js, null);
      }
    });
  }

  private static JSONObject fail(String message) {
    JSONObject out = new JSONObject();
    try {
      out.put("ok", false);
      out.put("error", message == null ? "unknown" : message);
    } catch (Exception ignored) {
    }
    return out;
  }

  private static JSONObject ok() {
    JSONObject out = new JSONObject();
    try {
      out.put("ok", true);
    } catch (Exception ignored) {
    }
    return out;
  }

  private JSONObject envJson() {
    JSONObject out = new JSONObject();
    try {
      PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
      out.put("ok", true);
      out.put("version", info.versionName);
      out.put("versionCode", Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode);
      out.put("packageName", getPackageName());
      out.put("sdk", Build.VERSION.SDK_INT);
      out.put("model", Build.MODEL);
      out.put("manufacturer", Build.MANUFACTURER);
      out.put("storage", hasAllFilesAccess());
      out.put("overlay", Settings.canDrawOverlays(this));
      out.put("install", canInstallPackages());
      boolean network = isNetworkAvailable();
      boolean vpn = isVpnActive();
      boolean proxy = isProxyActive();
      out.put("network", network);
      out.put("vpn", vpn);
      out.put("proxy", proxy);
      out.put("blockReason", !network ? "no_network" : (vpn ? "vpn" : (proxy ? "proxy" : "")));
      out.put("dataPath", dataFile().getAbsolutePath());
      out.put("rootFlagPath", rootFlagFile().getAbsolutePath());
    } catch (Exception error) {
      return fail(error.getMessage());
    }
    return out;
  }

  private File dataFile() {
    return new File(getFilesDir(), DATA_FILE);
  }

  private File rootFlagFile() {
    return new File(Environment.getExternalStorageDirectory(), ".xingshiqutu/free.json");
  }

  private boolean hasAllFilesAccess() {
    if (Build.VERSION.SDK_INT >= 30) {
      return Environment.isExternalStorageManager();
    }
    return checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
  }

  private boolean canInstallPackages() {
    if (Build.VERSION.SDK_INT >= 26) return getPackageManager().canRequestPackageInstalls();
    return true;
  }

  private boolean isNetworkAvailable() {
    try {
      ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
      if (cm == null) return false;
      if (Build.VERSION.SDK_INT >= 23) {
        Network active = cm.getActiveNetwork();
        NetworkCapabilities caps = active == null ? null : cm.getNetworkCapabilities(active);
        if (caps == null) return false;
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
          && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
      }
      NetworkInfo info = cm.getActiveNetworkInfo();
      return info != null && info.isConnected();
    } catch (Exception ignored) {
      return false;
    }
  }

  private boolean isVpnActive() {
    try {
      ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
      if (cm == null) return false;
      for (Network network : cm.getAllNetworks()) {
        NetworkCapabilities caps = cm.getNetworkCapabilities(network);
        if (caps != null && caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN)) return true;
      }
    } catch (Exception ignored) {
      return false;
    }
    return false;
  }

  private boolean isProxyActive() {
    try {
      String host = Proxy.getDefaultHost();
      if (host != null && host.trim().length() > 0) return true;
    } catch (Exception ignored) {
      // Continue with the connectivity manager checks below.
    }
    try {
      String httpHost = System.getProperty("http.proxyHost");
      String httpsHost = System.getProperty("https.proxyHost");
      if ((httpHost != null && httpHost.trim().length() > 0)
        || (httpsHost != null && httpsHost.trim().length() > 0)) return true;
    } catch (Exception ignored) {
      // Property access is best effort.
    }
    try {
      ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
      Network active = cm == null ? null : cm.getActiveNetwork();
      LinkProperties links = active == null ? null : cm.getLinkProperties(active);
      return links != null && links.getHttpProxy() != null;
    } catch (Exception ignored) {
      return false;
    }
  }

  private void toast(final String message) {
    main.post(new Runnable() {
      @Override public void run() {
        Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show();
      }
    });
  }

  private boolean isSafeRemoteUrl(String raw) {
    try {
      URL url = new URL(raw);
      if (!"https".equalsIgnoreCase(url.getProtocol())) return false;
      String host = url.getHost();
      if (host == null) return false;
      String h = host.toLowerCase(Locale.ROOT);
      if (h.equals("localhost") || h.endsWith(".local") || h.equals("0.0.0.0")) return false;
      if (h.matches("^127\\.\\d+\\.\\d+\\.\\d+$")) return false;
      if (h.matches("^10\\.\\d+\\.\\d+\\.\\d+$")) return false;
      if (h.matches("^192\\.168\\.\\d+\\.\\d+$")) return false;
      if (h.matches("^172\\.(1[6-9]|2\\d|3[01])\\.\\d+\\.\\d+$")) return false;
      return true;
    } catch (Exception error) {
      return false;
    }
  }

  private boolean isAllowedApiHost(String host) {
    if (host == null) return false;
    String h = host.toLowerCase(Locale.ROOT);
    if (h.equals("api.videoparse.cn") || h.equals("gitee.com") || h.equals("raw.gitee.com") || h.equals("www.gitee.com") || h.equals("suo.run") || h.equals("www.boltp.com") || h.equals("boltp.com")) return true;
    // 内置接口域名不写死在代码里，从加密配置里取。
    try {
      JSONObject secrets = new JSONObject(appSecretsJson());
      Iterator<String> names = secrets.keys();
      while (names.hasNext()) {
        String value = secrets.optString(names.next(), "");
        if (!value.startsWith("https://")) continue;
        try {
          String secretHost = new URL(value).getHost().toLowerCase(Locale.ROOT);
          if (h.equals(secretHost)) return true;
        } catch (Exception ignored) { }
      }
    } catch (Exception ignored) { }
    return false;
  }

  private void openExternalUrl(String url) {
    try {
      Uri uri = Uri.parse(url);
      Intent intent = new Intent(Intent.ACTION_VIEW, uri);
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      startActivity(intent);
    } catch (Exception error) {
      toast("没有可打开该链接的应用");
    }
  }

  private static String readAll(InputStream input, int maxBytes) throws IOException {
    return readAll(input, maxBytes, null);
  }

  private static String readAll(InputStream input, int maxBytes, String contentType) throws IOException {
    BufferedInputStream buffered = new BufferedInputStream(input);
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    byte[] buffer = new byte[8192];
    int total = 0;
    int read;
    while ((read = buffered.read(buffer)) != -1) {
      total += read;
      if (total > maxBytes) throw new IOException("response too large");
      output.write(buffer, 0, read);
    }
    byte[] bytes = output.toByteArray();
    String utf8 = new String(bytes, StandardCharsets.UTF_8);
    if (utf8.indexOf('\uFFFD') < 0) return utf8;
    String charset = null;
    if (contentType != null) {
      String low = contentType.toLowerCase(Locale.ROOT);
      int at = low.indexOf("charset=");
      if (at >= 0) {
        charset = low.substring(at + 8).trim();
        int semi = charset.indexOf(';');
        if (semi >= 0) charset = charset.substring(0, semi);
        charset = charset.replace("\"", "").trim();
      }
    }
    try {
      if (charset != null && !charset.isEmpty() && !charset.startsWith("utf")) return new String(bytes, charset);
      return new String(bytes, "GBK");
    } catch (Exception error) {
      return new String(bytes, "GBK");
    }
  }

    private static final long MUSIC_PACK_MAX = 80L * 1024L * 1024L;

    private JSONObject readPackFile(Uri uri) {
      JSONObject out = new JSONObject();
      try {
        String display = queryDisplayName(uri);
        long size = querySize(uri);
        if (size > MUSIC_PACK_MAX) throw new IOException("数据包超过 80MB");
        File temp = new File(getCacheDir(), "music-pack.tmp");
        InputStream input = getContentResolver().openInputStream(uri);
        if (input == null) throw new IOException("无法读取数据包");
        OutputStream output = new FileOutputStream(temp);
        byte[] chunk = new byte[65536];
        long total = 0;
        int read;
        try {
          while ((read = input.read(chunk)) > 0) {
            total += read;
            if (total > MUSIC_PACK_MAX) throw new IOException("数据包超过 80MB");
            output.write(chunk, 0, read);
          }
        } finally {
          try { output.close(); } catch (Exception ignored) { }
          try { input.close(); } catch (Exception ignored) { }
        }
        if (total <= 0) throw new IOException("数据包是空的");
        out.put("ok", true);
        out.put("name", display == null || display.trim().isEmpty() ? "星拾数据包.xsmusic" : display);
        out.put("size", total);
        out.put("path", temp.getAbsolutePath());
      } catch (Exception error) {
        out = fail(error.getMessage() == null ? "读取数据包失败" : error.getMessage());
      }
      return out;
    }

    // 大包按块回读，避免 readPackFile 一次性 base64 撑爆内存（44MB 包曾在这里 OOM）
    private String readPackChunkBase64(int offset, int length) {
      File temp = new File(getCacheDir(), "music-pack.tmp");
      if (!temp.exists() || length <= 0) return "";
      RandomAccessFile raf = null;
      try {
        raf = new RandomAccessFile(temp, "r");
        long size = raf.length();
        if (offset < 0 || offset >= size) return "";
        int len = (int) Math.min(length, size - offset);
        byte[] buffer = new byte[len];
        raf.seek(offset);
        raf.readFully(buffer);
        return android.util.Base64.encodeToString(buffer, android.util.Base64.NO_WRAP);
      } catch (Exception error) {
        return "";
      } finally {
        if (raf != null) { try { raf.close(); } catch (Exception ignored) { } }
      }
    }

    private long querySize(Uri uri) {
      try {
        android.database.Cursor cursor = getContentResolver().query(uri, new String[] { android.provider.OpenableColumns.SIZE }, null, null, null);
        if (cursor != null) {
          try {
            if (cursor.moveToFirst()) return cursor.getLong(0);
          } finally { cursor.close(); }
        }
      } catch (Exception ignored) { }
      return 0;
    }


  private class Bridge {
    @JavascriptInterface
    public String appSecrets() {
      return appSecretsJson();
    }

    @JavascriptInterface
    public String getEnv() {
      return envJson().toString();
    }

    @JavascriptInterface
    public String takeLaunchAction() {
      String action = pendingAction == null ? "" : pendingAction;
      pendingAction = "";
      return action;
    }

    @JavascriptInterface
    public void nativeReady() {
      pageReady = true;
    }

    @JavascriptInterface
    public String captureBackdrop(int maxWidth) {
      final String[] out = new String[] { "" };
      final CountDownLatch latch = new CountDownLatch(1);
      final int limit = maxWidth <= 0 ? 720 : Math.min(maxWidth, 1080);
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          try {
            if (webView == null || webView.getWidth() <= 0 || webView.getHeight() <= 0) {
              latch.countDown();
              return;
            }
            final int width = webView.getWidth();
            final int height = webView.getHeight();
            final Bitmap shot = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
            final int[] location = new int[2];
            webView.getLocationInWindow(location);
            try {
              PixelCopy.request(getWindow(), new Rect(location[0], location[1], location[0] + width, location[1] + height), shot,
                new PixelCopy.OnPixelCopyFinishedListener() {
                  @Override
                  public void onPixelCopyFinished(int copyResult) {
                    if (copyResult == PixelCopy.SUCCESS) {
                      out[0] = backdropEncode(shot, limit);
                    } else {
                      out[0] = backdropDraw(limit);
                    }
                    shot.recycle();
                    latch.countDown();
                  }
                }, new Handler(Looper.getMainLooper()));
            } catch (Throwable error) {
              out[0] = backdropDraw(limit);
              shot.recycle();
              latch.countDown();
            }
          } catch (Throwable error) {
            latch.countDown();
          }
        }
      });
      try {
        latch.await(4, TimeUnit.SECONDS);
      } catch (Throwable ignored) {
      }
      return out[0] == null ? "" : out[0];
    }

    private String backdropDraw(int limit) {
      try {
        int width = webView.getWidth();
        int height = webView.getHeight();
        Bitmap shot = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
        webView.draw(new Canvas(shot));
        String encoded = backdropEncode(shot, limit);
        shot.recycle();
        return encoded;
      } catch (Throwable error) {
        return "";
      }
    }

    private String backdropEncode(Bitmap shot, int limit) {
      try {
        int width = shot.getWidth();
        int height = shot.getHeight();
        if (width <= 0 || height <= 0) return "";
        int target = Math.min(limit, width);
        Bitmap scaled = shot;
        if (target < width) {
          int height2 = Math.max(1, Math.round(height * (target / (float) width)));
          scaled = Bitmap.createScaledBitmap(shot, target, height2, true);
        }
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        scaled.compress(Bitmap.CompressFormat.JPEG, 62, buffer);
        if (scaled != shot) scaled.recycle();
        return "data:image/jpeg;base64," + Base64.encodeToString(buffer.toByteArray(), Base64.NO_WRAP);
      } catch (Throwable error) {
        return "";
      }
    }

    @JavascriptInterface
    public String getData() {
      try {
        File file = dataFile();
        if (!file.isFile()) return "{}";
        return readAll(new FileInputStream(file), 4 * 1024 * 1024);
      } catch (Exception error) {
        return "{}";
      }
    }

    @JavascriptInterface
    public String saveData(String json) {
      JSONObject out = new JSONObject();
      try {
        JSONObject parsed = new JSONObject(json == null ? "{}" : json);
        File temp = new File(getFilesDir(), DATA_FILE + ".tmp");
        FileOutputStream stream = new FileOutputStream(temp);
        stream.write(parsed.toString().getBytes("UTF-8"));
        stream.getFD().sync();
        stream.close();
        File target = dataFile();
        if (target.exists() && !target.delete()) {
          throw new IOException("cannot replace data file");
        }
        if (!temp.renameTo(target)) throw new IOException("cannot write data file");
        out.put("ok", true);
        out.put("path", target.getAbsolutePath());
        out.put("bytes", target.length());
      } catch (Exception error) {
        return fail(error.getMessage()).toString();
      }
      return out.toString();
    }

    // 软件语言的简繁转换交给系统的 ICU 转写器：不用在 JS 里维护上千条字表，
    // 也不会把「一简对多繁」的字转错（干/乾/幹 这类由 ICU 自己判断）。
    private android.icu.text.Transliterator HANT_TRANS = null;
    private android.icu.text.Transliterator HANS_TRANS = null;

    private android.icu.text.Transliterator scriptTrans(boolean toTraditional) {
      try {
        if (toTraditional) {
          if (HANT_TRANS == null) {
            try {
              HANT_TRANS = android.icu.text.Transliterator.getInstance("Simplified-Traditional");
            } catch (Exception first) {
              HANT_TRANS = android.icu.text.Transliterator.getInstance("Hans-Hant");
            }
          }
          return HANT_TRANS;
        }
        if (HANS_TRANS == null) {
          try {
            HANS_TRANS = android.icu.text.Transliterator.getInstance("Traditional-Simplified");
          } catch (Exception first) {
            HANS_TRANS = android.icu.text.Transliterator.getInstance("Hant-Hans");
          }
        }
        return HANS_TRANS;
      } catch (Exception error) {
        return null;
      }
    }

    private String convertScript(String text, boolean toTraditional) {
      if (text == null || text.length() == 0) return text == null ? "" : text;
      android.icu.text.Transliterator trans = scriptTrans(toTraditional);
      if (trans == null) return text;
      try {
        return trans.transliterate(text);
      } catch (Exception error) {
        return text;
      }
    }

    @JavascriptInterface
    public String toHant(String text) {
      return convertScript(text, true);
    }

    @JavascriptInterface
    public String toHans(String text) {
      return convertScript(text, false);
    }
    @JavascriptInterface
    public void diskStats(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            StatFs stat = new StatFs(Environment.getDataDirectory().getAbsolutePath());
            long total = stat.getTotalBytes();
            long free = stat.getAvailableBytes();
            long app = 0;
            try {
              app += new File(getPackageCodePath()).length();
              app += dirSize(getFilesDir());
              app += dirSize(getCacheDir());
              File externalFiles = getExternalFilesDir(null);
              app += dirSize(externalFiles);
            } catch (Exception ignored) { }
            long used = Math.max(0, total - free);
            if (app > used) app = used;
            out.put("ok", true);
            out.put("total", total);
            out.put("free", free);
            out.put("app", app);
            out.put("other", Math.max(0, used - app));
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void scanAppCache(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            progress(id, 6);
            File cache = getCacheDir();
            File external = getExternalCacheDir();
            File updates = new File(cache, "updates");
            long cacheBytes = dirSize(cache);
            progress(id, 34);
            long externalBytes = external == null ? 0 : dirSize(external);
            progress(id, 56);
            long updateBytes = dirSize(updates);
            progress(id, 68);
            int cookies = 0;
            String cookie = android.webkit.CookieManager.getInstance().getCookie("https://api.videoparse.cn");
            if (cookie != null && !cookie.trim().isEmpty()) cookies = cookie.split(";").length;
            progress(id, 80);
            int cacheFiles = countFiles(cache) + (external == null ? 0 : countFiles(external));
            progress(id, 94);
            out.put("ok", true);
            out.put("cacheBytes", cacheBytes);
            out.put("externalBytes", externalBytes);
            out.put("updateBytes", updateBytes);
            out.put("cacheFiles", cacheFiles);
            out.put("cookies", cookies);
            progress(id, 100);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void clearAppCache(final String id) {
      final File cache = getCacheDir();
      final File external = getExternalCacheDir();
      final long before = dirSize(cache) + (external == null ? 0 : dirSize(external));
      runOnUiThread(new Runnable() {
        @Override public void run() {
          try {
            if (webView != null) webView.clearCache(true);
            WebStorage.getInstance().deleteAllData();
            android.webkit.CookieManager.getInstance().removeAllCookies(null);
            android.webkit.CookieManager.getInstance().flush();
          } catch (Exception ignored) { }
          new Thread(new Runnable() {
            @Override public void run() {
              deleteContents(cache);
              if (external != null) deleteContents(external);
              JSONObject out = new JSONObject();
              try {
                out.put("ok", true);
                out.put("freed", Math.max(0, before));
              } catch (Exception error) {
                out = fail(error.getMessage());
              }
              emit(id, out);
            }
          }).start();
        }
      });
    }

    @JavascriptInterface
    public void uninstallApp(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          try {
            File dcim = new File(Environment.getExternalStorageDirectory(), "DCIM/星拾取图");
            deleteContents(dcim);
            dcim.delete();
            File flagDir = new File(Environment.getExternalStorageDirectory(), ".xingshiqutu");
            deleteContents(flagDir);
            flagDir.delete();
            File externalFiles = getExternalFilesDir(null);
            deleteContents(externalFiles);
            File externalCache = getExternalCacheDir();
            deleteContents(externalCache);
          } catch (Exception ignored) { }
          runOnUiThread(new Runnable() {
            @Override public void run() {
              JSONObject out = new JSONObject();
              try {
                out.put("ok", true);
                Intent intent = new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + getPackageName()));
                startActivity(intent);
              } catch (Exception error) {
                out = fail(error.getMessage());
              }
              emit(id, out);
            }
          });
        }
      }).start();
    }

    @JavascriptInterface
    public void openAppSettings(final String id) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            out.put("ok", true);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      });
    }

    private long dirSize(File file) {
      if (file == null || !file.exists()) return 0;
      if (file.isFile()) return file.length();
      long total = 0;
      File[] children = file.listFiles();
      if (children != null) for (File child : children) total += dirSize(child);
      return total;
    }

    private int countFiles(File file) {
      if (file == null || !file.exists()) return 0;
      if (file.isFile()) return 1;
      int total = 0;
      File[] children = file.listFiles();
      if (children != null) for (File child : children) total += countFiles(child);
      return total;
    }

    private void deleteContents(File file) {
      if (file == null || !file.exists()) return;
      File[] children = file.listFiles();
      if (children == null) return;
      for (File child : children) {
        if (child.isDirectory()) {
          deleteContents(child);
          child.delete();
        } else {
          child.delete();
        }
      }
    }

    @JavascriptInterface
    public String getRootFlag() {
      JSONObject out = new JSONObject();
      File file = rootFlagFile();
      try {
        out.put("ok", true);
        out.put("path", file.getAbsolutePath());
        out.put("storage", hasAllFilesAccess());
        out.put("exists", file.isFile());
        if (file.isFile()) {
          out.put("data", new JSONObject(readAll(new FileInputStream(file), 1024 * 1024)));
        }
      } catch (Exception error) {
        return fail(error.getMessage()).toString();
      }
      return out.toString();
    }

    @JavascriptInterface
    public String saveRootFlag(String json) {
      JSONObject out = new JSONObject();
      File file = rootFlagFile();
      try {
        if (!hasAllFilesAccess()) {
          out.put("ok", false);
          out.put("needStorage", true);
          out.put("path", file.getAbsolutePath());
          return out.toString();
        }
        JSONObject parsed = new JSONObject(json == null ? "{}" : json);
        File dir = file.getParentFile();
        if (dir == null || (!dir.isDirectory() && !dir.mkdirs())) {
          throw new IOException("cannot create root directory");
        }
        File temp = new File(dir, "free.json.tmp");
        FileOutputStream stream = new FileOutputStream(temp);
        stream.write(parsed.toString().getBytes("UTF-8"));
        stream.getFD().sync();
        stream.close();
        if (file.exists() && !file.delete()) throw new IOException("cannot replace root flag");
        if (!temp.renameTo(file)) throw new IOException("cannot write root flag");
        out.put("ok", true);
        out.put("path", file.getAbsolutePath());
      } catch (Exception error) {
        out = fail(error.getMessage());
        try {
          out.put("path", file.getAbsolutePath());
          out.put("needStorage", !hasAllFilesAccess());
        } catch (Exception ignored) {
        }
      }
      return out.toString();
    }

    @JavascriptInterface
    public boolean hasStorageAccess() {
      return hasAllFilesAccess();
    }

    @JavascriptInterface
    public boolean requestStorageAccess() {
      main.post(new Runnable() {
        @Override public void run() {
          if (Build.VERSION.SDK_INT >= 30) {
            try {
              Intent intent = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                  Uri.parse("package:" + getPackageName()));
              startActivity(intent);
            } catch (Exception error) {
              try {
                startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION));
              } catch (Exception ignored) {
                toast("请在本机设置中授予文件访问权限");
              }
            }
          } else if (Build.VERSION.SDK_INT >= 23) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 8101);
          }
        }
      });
      return hasAllFilesAccess();
    }

    @JavascriptInterface
    public boolean hasOverlayAccess() {
      return Settings.canDrawOverlays(MainActivity.this);
    }

    @JavascriptInterface
    public boolean requestOverlayAccess() {
      main.post(new Runnable() {
        @Override public void run() {
          try {
            Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getPackageName()));
            startActivity(intent);
          } catch (Exception error) {
            try {
              startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION));
            } catch (Exception ignored) {
              toast("请在本机设置中授予悬浮窗权限");
            }
          }
        }
      });
      return Settings.canDrawOverlays(MainActivity.this);
    }

    @JavascriptInterface
    public boolean canInstallPackages() {
      return MainActivity.this.canInstallPackages();
    }

    @JavascriptInterface
    public boolean requestInstallPermission() {
      main.post(new Runnable() {
        @Override public void run() {
          try {
            startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getPackageName())));
          } catch (Exception ignored) {
            toast("请在本机设置中允许安装应用");
          }
        }
      });
      return canInstallPackages();
    }

    @JavascriptInterface
    public boolean isNetworkAvailable() {
      return MainActivity.this.isNetworkAvailable();
    }

    @JavascriptInterface
    public void getNetworkTime(String id) {
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            long network = fetchServerDate("https://api.videoparse.cn/");
            if (network <= 0) network = fetchServerDate("https://gitee.com/dingyiyun/Star-Pick/raw/master/latest.json");
            if (network > 0) {
              out.put("ok", true);
              out.put("time", network);
              out.put("source", "network");
            } else {
              out.put("ok", false);
              out.put("time", System.currentTimeMillis());
              out.put("source", "local");
              out.put("error", "无法获取网络时间");
            }
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("time", System.currentTimeMillis());
              out.put("source", "local");
              out.put("error", error.getMessage());
            } catch (Exception ignored) {
            }
          }
          emit(id, out);
        }
      });
    }

    @JavascriptInterface
    public void httpFetch(String id, String method, String url, String body, String contentType, String headersJson) {
      io.execute(new Runnable() {
        @Override public void run() {
          emit(id, performHttpOpen(method, url, body, contentType, headersJson));
        }
      });
    }

    @JavascriptInterface
    public void httpRequest(String id, String method, String url, String body, String contentType, String headersJson) {
      io.execute(new Runnable() {
        @Override public void run() {
          emit(id, performHttp(method, url, body, contentType, headersJson));
        }
      });
    }

    @JavascriptInterface
    public void fetchImageData(String id, String url) {
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          HttpURLConnection connection = null;
          try {
            String target = String.valueOf(url == null ? "" : url).trim();
            if (target.startsWith("http://")) target = "https://" + target.substring(7);
            if (!isSafeRemoteUrl(target)) throw new IOException("不支持的图片地址");
            connection = (HttpURLConnection) new URL(target).openConnection();
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(25000);
            connection.setInstanceFollowRedirects(true);
            connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36");
            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) throw new IOException("HTTP " + status);
            String mime = connection.getContentType();
            if (mime == null || !mime.startsWith("image/")) mime = "image/jpeg";
            InputStream input = connection.getInputStream();
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            byte[] chunk = new byte[8192];
            int total = 0;
            int read;
            while ((read = input.read(chunk)) != -1) {
              total += read;
              if (total > 4 * 1024 * 1024) throw new IOException("图片过大");
              buffer.write(chunk, 0, read);
            }
            input.close();
            out.put("ok", true);
            out.put("mime", mime);
            out.put("dataUrl", "data:" + mime + ";base64," +
                Base64.encodeToString(buffer.toByteArray(), Base64.NO_WRAP));
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("error", error.getMessage() == null ? "图片读取失败" : error.getMessage());
            } catch (Exception ignored) {
            }
          } finally {
            if (connection != null) connection.disconnect();
          }
          emit(id, out);
        }
      });
    }

    @JavascriptInterface
    public void classifyImage(String id, String dataUrl) {
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          HttpURLConnection connection = null;
          try {
            if (dataUrl == null) throw new IOException("缺少图片");
            int comma = dataUrl.indexOf(',');
            if (comma < 0) throw new IOException("图片格式错误");
            byte[] image = Base64.decode(dataUrl.substring(comma + 1), Base64.DEFAULT);
            if (image.length == 0 || image.length > 8 * 1024 * 1024) throw new IOException("图片过大");
            String boundary = "----Xingshi" + System.currentTimeMillis();
            ByteArrayOutputStream body = new ByteArrayOutputStream();
            String head = "--" + boundary + "\r\n" +
                "Content-Disposition: form-data; name=\"image\"; filename=\"upload.jpg\"\r\n" +
                "Content-Type: image/jpeg\r\n\r\n";
            body.write(head.getBytes("UTF-8"));
            body.write(image);
            body.write(("\r\n--" + boundary + "--\r\n").getBytes("UTF-8"));
            byte[] payload = body.toByteArray();
            connection = (HttpURLConnection) new URL("https://www.boltp.com/nsfw").openConnection();
            connection.setRequestMethod("POST");
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(30000);
            connection.setDoOutput(true);
            connection.setFixedLengthStreamingMode(payload.length);
            connection.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + boundary);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36");
            OutputStream stream = connection.getOutputStream();
            stream.write(payload);
            stream.close();
            int status = connection.getResponseCode();
            InputStream input = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
            String text = input == null ? "" : readAll(input, 256 * 1024);
            out.put("ok", status >= 200 && status < 300);
            out.put("status", status);
            out.put("body", text);
            if (status < 200 || status >= 300) out.put("error", "HTTP " + status);
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("error", error.getMessage() == null ? "图片检测失败" : error.getMessage());
            } catch (Exception ignored) {
            }
          } finally {
            if (connection != null) connection.disconnect();
          }
          emit(id, out);
        }
      });
    }

    @JavascriptInterface
    public void downloadMedia(String id, String specJson) {
      io.execute(new Runnable() {
        @Override public void run() {
          // 以前直接 emit(saveMedia(...))：一旦抛了未捕获的异常，线程静默死掉，
          // 页面就永远停在「0% · 等待响应」。兜一层，出错也要回一个结果。
          try {
            emit(id, saveMedia(id, specJson));
          } catch (Throwable error) {
            String message = error.getMessage() == null ? "保存失败" : error.getMessage();
            emit(id, fail(message));
          }
        }
      });
    }

    @JavascriptInterface
    public void downloadUpdate(String id, String url, int expectedVersionCode) {
      io.execute(new Runnable() {
        @Override public void run() {
          emit(id, fetchUpdate(id, url, expectedVersionCode));
        }
      });
    }

    @JavascriptInterface
    public String installUpdate() {
      JSONObject out = new JSONObject();
      try {
        if (!canInstallPackages()) {
          out.put("ok", false);
          out.put("needInstall", true);
          return out.toString();
        }
        File file = new File(new File(getCacheDir(), UPDATE_DIR), UPDATE_FILE);
        if (!file.isFile()) throw new IOException("更新包不存在");
        Uri uri = UpdateFileProvider.uriFor(MainActivity.this);
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri, "application/vnd.android.package-archive");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        out.put("ok", true);
      } catch (Exception error) {
        try {
          out.put("ok", false);
          out.put("error", error.getMessage());
        } catch (Exception ignored) {
        }
      }
      return out.toString();
    }

    @JavascriptInterface
    public String getClipboard() {
      try {
        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm == null || !cm.hasPrimaryClip()) return "";
        ClipData clip = cm.getPrimaryClip();
        if (clip == null || clip.getItemCount() == 0) return "";
        CharSequence text = clip.getItemAt(0).coerceToText(MainActivity.this);
        return text == null ? "" : text.toString();
      } catch (Exception error) {
        return "";
      }
    }

    @JavascriptInterface
    public boolean copyText(String text) {
      final String value = text == null ? "" : text;
      try {
        runOnUiThread(new Runnable() {
          @Override public void run() {
            try {
              ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
              if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("星拾取图", value));
            } catch (Exception ignored) { }
          }
        });
        return true;
      } catch (Exception error) {
        return false;
      }
    }

    @JavascriptInterface
    public int statusBarHeight() {
      int resId = getResources().getIdentifier("status_bar_height", "dimen", "android");
      if (resId <= 0) return 0;
      int px = getResources().getDimensionPixelSize(resId);
      float density = getResources().getDisplayMetrics().density;
      return density > 0 ? Math.round(px / density) : px;
    }

    @JavascriptInterface
    public boolean systemDark() {
      return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    @JavascriptInterface
    public void setTheme(final boolean dark) {
      getSharedPreferences("xingshi_prefs", MODE_PRIVATE).edit().putBoolean("theme_dark", dark).apply();
      runOnUiThread(new Runnable() {
        @Override public void run() {
          int color = dark ? 0xFF121418 : 0xFFF5F5F5;
          Window window = getWindow();
          window.setStatusBarColor(0x00000000);
          window.setNavigationBarColor(color);
          if (Build.VERSION.SDK_INT >= 28) window.setNavigationBarDividerColor(color);
          if (Build.VERSION.SDK_INT >= 23) {
            int uiFlags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
            if (!dark) uiFlags |= (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            window.getDecorView().setSystemUiVisibility(uiFlags);
          }
          if (webView != null) webView.setBackgroundColor(color);
        }
      });
    }

    @JavascriptInterface
    public void setBarHidden(final boolean hidden) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          try {
            boolean dark = getSharedPreferences("xingshi_prefs", MODE_PRIVATE).getBoolean("theme_dark", false);
            int flags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
            if (!dark) flags |= (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            if (hidden) {
              // 横屏：整条状态栏收起，画面占满整块屏幕
              flags |= View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            }
            Window window = getWindow();
            window.setStatusBarColor(0x00000000);
            window.getDecorView().setSystemUiVisibility(flags);
          } catch (Exception ignored) { }
        }
      });
    }

    @JavascriptInterface
    public void setOrientation(String mode) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          try {
            if ("auto".equals(mode)) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR);
            else if ("landscape".equals(mode)) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
            else setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
          } catch (Exception ignored) { }
        }
      });
    }

    @JavascriptInterface
    public void stopTilt(String id) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          try {
            if (tiltSensorManager != null && tiltListener != null) tiltSensorManager.unregisterListener(tiltListener);
            emit(id, ok());
          } catch (Exception error) {
            emit(id, ok());
          }
        }
      });
    }

    @JavascriptInterface
    public void pickImage(String id, int maxSize, int quality) {
      final String requestId = id == null ? "" : id;
      final int imageMax = Math.max(256, Math.min(2048, maxSize));
      final int imageQuality = Math.max(50, Math.min(96, quality));
      runOnUiThread(new Runnable() {
        @Override public void run() {
          pendingImageId = requestId;
          pendingImageMax = imageMax;
          pendingImageQuality = imageQuality;
          Intent intent;
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            intent = new Intent(MediaStore.ACTION_PICK_IMAGES);
          } else {
            intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
          }
          intent.setType("image/*");
          if (intent.resolveActivity(getPackageManager()) == null) {
            intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
            intent.setType("image/*");
          }
          if (intent.resolveActivity(getPackageManager()) == null) {
            JSONObject unavailable = new JSONObject();
            try {
              unavailable.put("ok", false);
              unavailable.put("error", "未找到可用相册");
            } catch (Exception ignored) { }
            emit(requestId, unavailable);
            return;
          }
          startActivityForResult(intent, REQ_PICK_IMAGE);
        }
      });
    }

    @JavascriptInterface
    public void pickMusic(String id, String kind) {
      pickMusic(id, kind, "");
    }

    @JavascriptInterface
    public void pickMusic(final String id, final String kind, final String optionsJson) {
      final String requestId = id == null ? "" : id;
      final String pickKind = "lyrics".equals(kind) ? "lyrics" : ("pack".equals(kind) ? "pack" : "audio");
      runOnUiThread(new Runnable() {
        @Override public void run() {
          pendingMusicId = requestId;
          pendingMusicKind = pickKind;
          pendingMusicOptions = optionsJson == null ? "" : optionsJson;
          boolean lyrics = "lyrics".equals(pickKind);
          boolean pack = "pack".equals(pickKind);
          Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
          intent.addCategory(Intent.CATEGORY_OPENABLE);
          if (lyrics || pack) {
            // .lrc often has no registered MIME type, so show every file instead of
            // filtering by MIME and hiding the file the user actually picked.
            intent.setType("*/*");
          } else {
            intent.setType("*/*");
            intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "audio/*", "video/*" });
          }
          if (intent.resolveActivity(getPackageManager()) == null) {
            intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType(lyrics ? "*/*" : "audio/*");
          }
          if (intent.resolveActivity(getPackageManager()) == null) {
            JSONObject out = new JSONObject();
            try {
              out.put("ok", false);
              out.put("error", "未找到可用的文件选择器");
            } catch (Exception ignored) { }
            emit(requestId, out);
            return;
          }
          try {
            startActivityForResult(intent, lyrics ? REQ_PICK_LYRICS : (pack ? REQ_PICK_PACK : REQ_PICK_AUDIO));
          } catch (Exception error) {
            JSONObject out = new JSONObject();
            try {
              out.put("ok", false);
              out.put("error", "无法打开文件选择器");
            } catch (Exception ignored) { }
            emit(requestId, out);
          }
        }
      });
    }

    @JavascriptInterface
    public void pickSoundSource(final String id) {
      final String requestId = id == null ? "" : id;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          pendingSourceId = requestId;
          Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
          intent.addCategory(Intent.CATEGORY_OPENABLE);
          // 音源脚本通常是 .js，MIME 注册不统一，放开所有文件让用户自己选。
          intent.setType("*/*");
          if (intent.resolveActivity(getPackageManager()) == null) {
            intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("*/*");
          }
          if (intent.resolveActivity(getPackageManager()) == null) {
            emit(requestId, fail("未找到可用的文件选择器"));
            return;
          }
          try {
            startActivityForResult(intent, REQ_PICK_SOURCE);
          } catch (Exception error) {
            emit(requestId, fail("无法打开文件选择器"));
          }
        }
      });
    }

    // 用户在「其他配置」抽屉里直接粘贴配置内容时，把文本落成音源文件，
    // 省掉「先存成文件再去文件选择器里找」这一步。key 命名规则与文件导入保持一致。
    @JavascriptInterface
    public void writeSoundSource(final String id, final String name, final String text) {
      final String requestId = id == null ? "" : id;
      final String label = name == null ? "" : name.trim();
      final String body = text == null ? "" : text;
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out;
          File target = null;
          try {
            String content = body.startsWith("\uFEFF") ? body.substring(1) : body;
            if (content.trim().isEmpty()) throw new IOException("配置内容是空的");
            if (content.length() > 4 * 1024 * 1024) throw new IOException("配置内容超过 4MB");
            String key = "s" + System.currentTimeMillis() + "-" + (int) (Math.random() * 900 + 100);
            target = new File(soundDir(), key + ".js");
            writeSoundFile(target, encryptSoundBytes(content.getBytes(StandardCharsets.UTF_8)));
            String display = label.isEmpty() ? "播放来源" : label.replaceAll("(?i)\\.js$", "");
            out = new JSONObject();
            out.put("ok", true);
            out.put("key", key);
            out.put("name", display);
            out.put("size", target.length());
            out.put("at", content.trim().startsWith("@"));
          } catch (Exception error) {
            if (target != null && target.isFile()) target.delete();
            out = fail(error.getMessage() == null ? "保存播放来源失败" : error.getMessage());
          }
          emit(requestId, out);
        }
      });
    }
    @JavascriptInterface
    public void platformLogin(final String id, final String url, final String hostsJson, final String title) {
      final String requestId = id == null ? "" : id;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          pendingLoginId = requestId;
          Intent intent = new Intent(MainActivity.this, LoginActivity.class);
          intent.putExtra(LoginActivity.EXTRA_URL, url == null ? "" : url);
          intent.putExtra(LoginActivity.EXTRA_TITLE, title == null ? "" : title);
          intent.putExtra(LoginActivity.EXTRA_HOSTS, hostsJson == null ? "[]" : hostsJson);
          try {
            startActivityForResult(intent, REQ_PLATFORM_LOGIN);
          } catch (Exception error) {
            emit(requestId, fail("无法打开登录页面"));
          }
        }
      });
    }

    @JavascriptInterface
    public void readSoundSource(String id, String key) {
      final String requestId = id == null ? "" : id;
      final String sourceKey = safeSoundKey(key);
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out;
          try {
            File file = new File(soundDir(), sourceKey + ".js");
            if (!file.isFile()) throw new IOException("播放来源文件不存在");
            byte[] raw = readFileBytes(file, 4 * 1024 * 1024 + 64);
            byte[] bytes = decryptSoundBytes(raw);
            if (!isSoundEncrypted(raw)) {
              try { writeSoundFile(file, encryptSoundBytes(raw)); } catch (Exception ignored) { }
            }
            out = new JSONObject();
            out.put("ok", true);
            out.put("text", decodeText(bytes));
            out.put("name", sourceKey);
            out.put("size", bytes.length);
          } catch (Exception error) {
            out = fail(error.getMessage() == null ? "读取播放来源失败" : error.getMessage());
          }
          emit(requestId, out);
        }
      });
    }

    @JavascriptInterface
    public void deleteSoundSource(String id, String key) {
      final String requestId = id == null ? "" : id;
      final String sourceKey = safeSoundKey(key);
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File file = new File(soundDir(), sourceKey + ".js");
            if (file.isFile()) file.delete();
            out.put("ok", true);
          } catch (Exception error) {
            out = fail("删除播放来源失败");
          }
          emit(requestId, out);
        }
      });
    }

  // 读本地音频的真实参数（采样率 / 位深 / 码率 / 容器），用来判断这首的音质
  // 导入时做一次真正的解码分析：读 30 秒 PCM 算带宽/动态；需要时再顺带生成整首的振幅包络
  @JavascriptInterface
  public String musicAnalyzeFile(String path, String optionsJson) {
    JSONObject out = new JSONObject();
    boolean wantEnvelope = false;
    try {
      JSONObject options = new JSONObject(optionsJson == null || optionsJson.trim().isEmpty() ? "{}" : optionsJson);
      wantEnvelope = options.optInt("envelope", 0) == 1;
    } catch (Exception ignored) { }
    MediaExtractor extractor = new MediaExtractor();
    MediaCodec codec = null;
    try {
      File file = new File(path == null ? "" : path);
      if (!file.isFile()) { out.put("ok", false); return out.toString(); }
      extractor.setDataSource(file.getAbsolutePath());
      int track = -1;
      MediaFormat format = null;
      for (int i = 0; i < extractor.getTrackCount(); i++) {
        MediaFormat candidate = extractor.getTrackFormat(i);
        String trackMime = candidate.getString(MediaFormat.KEY_MIME);
        if (trackMime != null && trackMime.startsWith("audio/")) { track = i; format = candidate; break; }
      }
      if (track < 0 || format == null) { out.put("ok", false); return out.toString(); }
      extractor.selectTrack(track);
      String mime = format.getString(MediaFormat.KEY_MIME);
      int sampleRate = format.containsKey(MediaFormat.KEY_SAMPLE_RATE) ? format.getInteger(MediaFormat.KEY_SAMPLE_RATE) : 44100;
      int channels = format.containsKey(MediaFormat.KEY_CHANNEL_COUNT) ? format.getInteger(MediaFormat.KEY_CHANNEL_COUNT) : 2;
      if (channels < 1) channels = 1;
      codec = MediaCodec.createDecoderByType(mime == null ? "audio/mp4a-latm" : mime);
      codec.configure(format, null, null, 0);
      codec.start();
      MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
      boolean inputDone = false;
      boolean outputDone = false;
      long analyzeLimit = (long) sampleRate * channels * 30L;
      long envelopeLimit = (long) sampleRate * channels * 60L * 20L;
      long total = 0;
      long nextWindow = (long) sampleRate * channels * 2L;
      long stepSamples = (long) Math.max(1, sampleRate * channels / 20);
      int peak = 0;
      double sumSq = 0;
      long count = 0;
      double[] window = new double[4096];
      int windowFill = 0;
      java.util.List<double[]> spectra = new java.util.ArrayList<double[]>();
      java.util.List<Double> envelope = wantEnvelope ? new java.util.ArrayList<Double>() : null;
      double frameSq = 0;
      long frameCount = 0;
      while (!outputDone && total < envelopeLimit) {
        if (!inputDone) {
          int inIndex = codec.dequeueInputBuffer(10000);
          if (inIndex >= 0) {
            ByteBuffer input = codec.getInputBuffer(inIndex);
            int size = input == null ? -1 : extractor.readSampleData(input, 0);
            if (size < 0) {
              codec.queueInputBuffer(inIndex, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
              inputDone = true;
            } else {
              codec.queueInputBuffer(inIndex, 0, size, extractor.getSampleTime(), 0);
              extractor.advance();
            }
          }
        }
        int outIndex = codec.dequeueOutputBuffer(info, 10000);
        if (outIndex >= 0) {
          if (info.size > 0) {
            ByteBuffer output = codec.getOutputBuffer(outIndex);
            if (output != null) {
              output.position(info.offset);
              output.limit(info.offset + info.size);
              ShortBuffer pcm = output.order(ByteOrder.LITTLE_ENDIAN).asShortBuffer();
              while (pcm.hasRemaining()) {
                short sample = pcm.get();
                int magnitude = sample < 0 ? -sample : sample;
                if (total < analyzeLimit) {
                  if (magnitude > peak) peak = magnitude;
                  sumSq += (double) sample * (double) sample;
                  count++;
                  if (total >= nextWindow) {
                    window[windowFill++] = sample;
                    if (windowFill >= window.length) {
                      spectra.add(magnitudeSpectrum(window));
                      windowFill = 0;
                      nextWindow = total + (long) sampleRate * channels * 4L;
                      if (spectra.size() >= 4) nextWindow = Long.MAX_VALUE;
                    }
                  }
                }
                if (envelope != null) {
                  frameSq += (double) sample * (double) sample;
                  frameCount++;
                  if (frameCount >= stepSamples) {
                    envelope.add(Math.sqrt(frameSq / frameCount));
                    frameSq = 0;
                    frameCount = 0;
                  }
                }
                total++;
              }
            }
          }
          codec.releaseOutputBuffer(outIndex, false);
          if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) outputDone = true;
        }
      }
      if (count <= 0) { out.put("ok", false); return out.toString(); }
      double rms = Math.sqrt(sumSq / count);
      double crest = peak > 0 && rms > 0 ? 20.0 * Math.log10((peak / 32768.0) / (rms / 32768.0)) : 0;
      out.put("ok", true);
      out.put("sampleRate", sampleRate);
      out.put("channels", channels);
      out.put("crestDb", Math.round(crest * 10) / 10.0);
      double bandwidth = 0;
      if (!spectra.isEmpty()) {
        int half = 4096 / 2;
        double[] average = new double[half];
        for (double[] spectrum : spectra) {
          for (int i = 0; i < half && i < spectrum.length; i++) average[i] += spectrum[i];
        }
        for (int i = 0; i < half; i++) average[i] /= spectra.size();
        double max = 0;
        for (double value : average) if (value > max) max = value;
        double threshold = max * 0.004;
        int top = 0;
        for (int i = half - 1; i > 1; i--) {
          double smooth = Math.max(Math.max(average[i], average[i - 1]), average[i - 2]);
          if (smooth > threshold) { top = i; break; }
        }
        bandwidth = (double) top * sampleRate / 4096.0;
      }
      out.put("bandwidth", Math.round(bandwidth));
      if (envelope != null && !envelope.isEmpty()) {
        double envelopeMax = 0;
        for (double value : envelope) if (value > envelopeMax) envelopeMax = value;
        if (envelopeMax > 0) {
          byte[] bytes = new byte[envelope.size()];
          for (int i = 0; i < envelope.size(); i++) {
            int level = (int) Math.round(envelope.get(i) / envelopeMax * 255.0);
            bytes[i] = (byte) Math.max(0, Math.min(255, level));
          }
          out.put("envelopeStepMs", 50);
          out.put("envelope", Base64.encodeToString(bytes, Base64.NO_WRAP));
        }
      }
    } catch (Exception error) {
      try { out.put("ok", false); } catch (Exception ignored) { }
    } finally {
      try { if (codec != null) { codec.stop(); codec.release(); } } catch (Exception ignored) { }
      try { extractor.release(); } catch (Exception ignored) { }
    }
    return out.toString();
  }

  // 4096 点 FFT，返回幅度谱（只留前半）
  private double[] magnitudeSpectrum(double[] samples) {
    int n = samples.length;
    double[] re = new double[n];
    double[] im = new double[n];
    for (int i = 0; i < n; i++) {
      double hann = 0.5 - 0.5 * Math.cos(2.0 * Math.PI * i / (n - 1));
      re[i] = samples[i] * hann;
    }
    for (int i = 1, j = 0; i < n; i++) {
      int bit = n >> 1;
      for (; (j & bit) != 0; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { double t = re[i]; re[i] = re[j]; re[j] = t; }
    }
    for (int len = 2; len <= n; len <<= 1) {
      double angle = -2.0 * Math.PI / len;
      double wRe = Math.cos(angle);
      double wIm = Math.sin(angle);
      for (int start = 0; start < n; start += len) {
        double cRe = 1;
        double cIm = 0;
        for (int k = 0; k < len / 2; k++) {
          int a = start + k;
          int b = a + len / 2;
          double vRe = re[b] * cRe - im[b] * cIm;
          double vIm = re[b] * cIm + im[b] * cRe;
          re[b] = re[a] - vRe;
          im[b] = im[a] - vIm;
          re[a] = re[a] + vRe;
          im[a] = im[a] + vIm;
          double nextRe = cRe * wRe - cIm * wIm;
          cIm = cRe * wIm + cIm * wRe;
          cRe = nextRe;
        }
      }
    }
    double[] mag = new double[n / 2];
    for (int i = 0; i < mag.length; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
    return mag;
  }
  
  // 同一套分析的异步版本：给「补算节奏数据」用，避免拖住主线程
  @JavascriptInterface
  public void musicAnalyzeFileAsync(String requestId, final String path, final String optionsJson) {
    final String id = requestId == null ? "" : requestId;
    new Thread(new Runnable() {
      public void run() {
        JSONObject out;
        try {
          out = new JSONObject(musicAnalyzeFile(path, optionsJson));
        } catch (Throwable error) {
          out = fail("节奏分析失败");
        }
        emit(id, out);
      }
    }).start();
  }

  @JavascriptInterface
  public String musicProbeFile(String path) {
    JSONObject out = new JSONObject();
    MediaMetadataRetriever retriever = new MediaMetadataRetriever();
    try {
      File file = new File(path == null ? "" : path);
      if (!file.isFile()) { out.put("ok", false); return out.toString(); }
      retriever.setDataSource(file.getAbsolutePath());
      out.put("ok", true);
      String mime = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_MIMETYPE);
      String rate = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_SAMPLERATE);
      String bitrate = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE);
      if (mime != null) out.put("mime", mime);
      if (rate != null) { try { out.put("sampleRate", Long.parseLong(rate.trim())); } catch (Exception ignored) { } }
      if (bitrate != null) { try { out.put("bitrate", Long.parseLong(bitrate.trim())); } catch (Exception ignored) { } }
      if (Build.VERSION.SDK_INT >= 31) {
        try {
          String bits = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITS_PER_SAMPLE);
          if (bits != null) out.put("bits", Long.parseLong(bits.trim()));
        } catch (Exception ignored) { }
      }
    } catch (Exception error) {
      try { out.put("ok", false); } catch (Exception ignored) { }
    } finally {
      try { retriever.release(); } catch (Exception ignored) { }
    }
    return out.toString();
  }

    @JavascriptInterface
    public void musicEqualizer(String json) {
      try {
        JSONObject obj = new JSONObject(json == null ? "{}" : json);
        musicEqOn = obj.optBoolean("enabled", false);
        JSONArray list = obj.optJSONArray("bands");
        if (list != null && list.length() > 0 && list.length() <= 20) {
          int[] next = new int[list.length()];
          for (int i = 0; i < next.length; i += 1) {
            next[i] = Math.max(-10, Math.min(10, list.optInt(i, 0)));
          }
          musicEqBands = next;
        }
      } catch (Exception ignored) { }
      final MediaPlayer player = musicPlayer;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          if (player != null && musicPrepared) musicEqApply(player);
          else musicEqRelease();
        }
      });
    }

    // 先把开头一段缓存到本地再播：返回本机代理地址，播放器从本地文件读，后台继续下完整首
    
    // 下载歌曲：下完整首缓存并标成常驻，之后清扫不会动它
    @JavascriptInterface
    public void audioCacheKeep(final String id, final String url) {
      final String requestId = id == null ? "" : id;
      final String target = url == null ? "" : url.trim();
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            if (!target.startsWith("http://") && !target.startsWith("https://")) {
              out.put("ok", false);
              out.put("error", "这首没有在线地址");
              emit(requestId, out);
              return;
            }
            AudioCache.Entry entry = AudioCache.ensure(target);
            if (entry == null) {
              out.put("ok", false);
              out.put("error", "无法建立缓存");
              emit(requestId, out);
              return;
            }
            long deadline = System.currentTimeMillis() + 120000;
            while (System.currentTimeMillis() < deadline) {
              if (entry.complete) break;
              if (entry.failed) break;
              try { Thread.sleep(120); } catch (InterruptedException ignored) { break; }
            }
            if (!entry.complete || entry.bin == null || !entry.bin.exists() || entry.bin.length() <= 0) {
              out.put("ok", false);
              out.put("error", entry.failed ? "下载中断，稍后再试" : "下载没完成，稍后再试");
              emit(requestId, out);
              return;
            }
            if (!AudioCache.pin(entry)) {
              out.put("ok", false);
              out.put("error", "缓存落地失败，稍后再试");
              emit(requestId, out);
              return;
            }
            out.put("ok", true);
            out.put("bytes", entry.available());
            out.put("pinned", true);
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("error", error.getMessage() == null ? "下载失败" : error.getMessage());
            } catch (Exception ignored) { }
          }
          emit(requestId, out);
        }
      });
    }

    
    // 缓存上限：count<=0 表示不限首数，bytes<=0 表示不限体积
    @JavascriptInterface
    public void audioCacheLimits(final String id, final String count, final String bytes) {
      final String requestId = id == null ? "" : id;
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            int maxCount = 0;
            long maxBytes = 0;
            try { maxCount = Integer.parseInt(count == null ? "" : count.trim()); } catch (Exception ignored) { }
            try { maxBytes = Long.parseLong(bytes == null ? "" : bytes.trim()); } catch (Exception ignored) { }
            if (maxCount > 0) maxCount = Math.max(100, Math.min(2000, maxCount));
            if (maxBytes > 0) maxBytes = Math.max(100L * 1024L * 1024L, Math.min(64L * 1024L * 1024L * 1024L, maxBytes));
            AudioCache.setLimits(maxCount, maxBytes);
            getSharedPreferences("xingshi_music", MODE_PRIVATE).edit()
              .putInt("cache_limit_count", maxCount)
              .putLong("cache_limit_bytes", maxBytes)
              .apply();
            AudioCache.sweep();
            out.put("ok", true);
            out.put("count", maxCount);
            out.put("bytes", maxBytes);
          } catch (Exception error) {
            try { out.put("ok", false); } catch (Exception ignored) { }
          }
          emit(requestId, out);
        }
      });
    }

    // 删除歌曲时把它的本地缓存一起清掉
    @JavascriptInterface
    public void audioCacheDrop(final String id, final String url) {
      final String requestId = id == null ? "" : id;
      final String target = url == null ? "" : url.trim();
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            AudioCache.Entry entry = AudioCache.open(target);
            if (entry != null) AudioCache.cleanup(entry);
            out.put("ok", true);
          } catch (Exception error) {
            try { out.put("ok", false); } catch (Exception ignored) { }
          }
          emit(requestId, out);
        }
      });
    }

    // 缓存是否已经下完（只查文件，不触发下载），用于点歌时优先走本地
    @JavascriptInterface
    public void audioCacheDone(final String id, final String url) {
      final String requestId = id == null ? "" : id;
      final String target = url == null ? "" : url.trim();
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File file = AudioCache.fileFor(target);
            out.put("ok", true);
            out.put("done", file != null && file.exists());
            out.put("path", file != null && file.exists() ? file.getAbsolutePath() : "");
          } catch (Exception error) {
            try { out.put("ok", false); } catch (Exception ignored) { }
          }
          emit(requestId, out);
        }
      });
    }

    // 查询已导入音源的首字符是不是「@」（@ 开头的音源不要求登录）
    
    // 让用户挑一个目录，返回可写权限的 tree uri
    
    // 把选中的歌曲写进用户挑的目录：音频 + 歌词，文件名用「歌名 - 歌手」
    @JavascriptInterface
    public void exportSongs(final String id, final String treeUri, final String itemsJson) {
      final String requestId = id == null ? "" : id;
      final String tree = treeUri == null ? "" : treeUri.trim();
      final String payload = itemsJson == null ? "[]" : itemsJson;
      io.execute(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          JSONArray failed = new JSONArray();
          int saved = 0;
          try {
            JSONArray items = new JSONArray(payload);
            if (tree.isEmpty()) {
              saved = exportToDownloads(items, failed);
              out.put("ok", saved > 0);
              out.put("saved", saved);
              out.put("failed", failed);
              out.put("target", "download");
              if (saved == 0) out.put("error", "没能写进下载目录");
              emit(requestId, out);
              return;
            }
            Uri treeDoc = Uri.parse(tree);
            String treeId = DocumentsContract.getTreeDocumentId(treeDoc);
            Uri parent = DocumentsContract.buildDocumentUriUsingTree(treeDoc, treeId);
            for (int i = 0; i < items.length(); i += 1) {
              JSONObject item = items.optJSONObject(i);
              if (item == null) continue;
              String display = exportDisplayName(item);
              File source = exportSource(item);
              if (source == null || !source.exists()) {
                failed.put(item.optString("name", display));
                continue;
              }
              String mime = item.optString("mime", "audio/mpeg");
              if (mime == null || mime.isEmpty()) mime = "audio/mpeg";
              try {
                writeToTree(parent, display, mime, source);
                saved += 1;
              } catch (Exception error) {
                failed.put(item.optString("name", display));
                continue;
              }
              String lyrics = item.optString("lyrics", "");
              if (lyrics != null && !lyrics.trim().isEmpty()) {
                try {
                  String lrcName = stripExtension(display) + ".lrc";
                  writeBytesToTree(parent, lrcName, "text/plain", lyrics.getBytes("UTF-8"));
                } catch (Exception ignored) { }
              }
            }
            out.put("ok", true);
            out.put("saved", saved);
            out.put("failed", failed);
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("error", error.getMessage() == null ? "保存失败" : error.getMessage());
              out.put("saved", saved);
            } catch (Exception ignored) { }
          }
          emit(requestId, out);
        }
      });
    }

    private void handleFolderPick(int resultCode, Intent data) {
      final String id = pendingFolderId == null ? "" : pendingFolderId;
      pendingFolderId = "";
      if (id.isEmpty()) return;
      if (resultCode != RESULT_OK || data == null || data.getData() == null) {
        JSONObject cancelled = new JSONObject();
        try {
          cancelled.put("ok", false);
          cancelled.put("cancelled", true);
        } catch (Exception ignored) { }
        emit(id, cancelled);
        return;
      }
      final Uri uri = data.getData();
      JSONObject out = new JSONObject();
      try {
        getContentResolver().takePersistableUriPermission(uri,
          Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
      } catch (Exception ignored) { }
      try {
        out.put("ok", true);
        out.put("uri", uri.toString());
        out.put("name", treeDisplayName(uri));
      } catch (Exception error) {
        try { out.put("ok", false); } catch (Exception ignored) { }
      }
      emit(id, out);
    }

    private void closeQuietly(java.io.Closeable closeable) {
      if (closeable == null) return;
      try { closeable.close(); } catch (Exception ignored) { }
    }

    private String treeDisplayName(Uri uri) {
      String fallback = "所选目录";
      try {
        String treeId = DocumentsContract.getTreeDocumentId(uri);
        int colon = treeId.indexOf(':');
        if (colon >= 0 && colon + 1 < treeId.length()) return treeId.substring(colon + 1);
        Cursor cursor = getContentResolver().query(
          DocumentsContract.buildDocumentUriUsingTree(uri, treeId),
          new String[] { DocumentsContract.Document.COLUMN_DISPLAY_NAME }, null, null, null);
        if (cursor != null) {
          try {
            if (cursor.moveToFirst()) {
              String name = cursor.getString(0);
              if (name != null && !name.trim().isEmpty()) return name.trim();
            }
          } finally {
            cursor.close();
          }
        }
      } catch (Exception ignored) { }
      return fallback;
    }

    // 系统选择器不可用时的兜底：写进公共音乐目录「Music/星拾」
    // 直接写进「下载/星拾」：音频 + 同名 .lrc，重名先删旧的，避免出现「(1)」
    private int exportToDownloads(JSONArray items, JSONArray failed) {
      int saved = 0;
      for (int i = 0; i < items.length(); i += 1) {
        JSONObject item = items.optJSONObject(i);
        if (item == null) continue;
        String display = exportDisplayName(item);
        String name = item.optString("name", display);
        File source = exportSource(item);
        if (source == null || !source.exists()) {
          try { failed.put(name); } catch (Exception ignored) { }
          continue;
        }
        try {
          writeToDownloads(display, source);
          saved += 1;
          String lyrics = item.optString("lyrics", "");
          if (lyrics != null && !lyrics.trim().isEmpty()) {
            writeBytesToDownloads(stripExtension(display) + ".lrc", "application/octet-stream", lyrics.getBytes("UTF-8"));
          }
        } catch (Exception error) {
          try { failed.put(name); } catch (Exception ignored) { }
        }
      }
      return saved;
    }

    private final String EXPORT_DIR = Environment.DIRECTORY_DOWNLOADS + "/星拾";

    private void writeToDownloads(String display, File source) throws IOException {
      InputStream in = new FileInputStream(source);
      try {
        writeStreamToDownloads(display, guessMime(display), in);
      } finally {
        closeQuietly(in);
      }
    }

    private void writeBytesToDownloads(String display, String mime, byte[] bytes) throws IOException {
      writeStreamToDownloads(display, mime, new ByteArrayInputStream(bytes));
    }

    private void writeStreamToDownloads(String display, String mime, InputStream in) throws IOException {
      String safeName = sanitizeFileName(display);
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, EXPORT_DIR);
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri target = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
        if (target == null) throw new IOException("无法创建下载条目");
        try {
          OutputStream out = getContentResolver().openOutputStream(target, "wt");
          if (out == null) throw new IOException("无法写入下载目录");
          try {
            copyStream(in, out);
          } finally {
            closeQuietly(out);
          }
          try {
            ContentValues done = new ContentValues();
            done.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(target, done, null, null);
          } catch (Exception ignored) { }
        } catch (Exception error) {
          try { getContentResolver().delete(target, null, null); } catch (Exception ignored) { }
          throw error instanceof IOException ? (IOException) error : new IOException(error.getMessage());
        }
        return;
      }
      File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "星拾");
      if (!dir.exists() && !dir.mkdirs() && !dir.isDirectory()) throw new IOException("无法创建下载目录");
      File outFile = new File(dir, safeName);
      if (outFile.exists()) outFile.delete();
      FileOutputStream out = new FileOutputStream(outFile);
      try {
        copyStream(in, out);
      } finally {
        closeQuietly(out);
      }
    }

    private void copyStream(InputStream in, OutputStream out) throws IOException {
      byte[] buffer = new byte[65536];
      int read;
      while ((read = in.read(buffer)) > 0) out.write(buffer, 0, read);
      out.flush();
    }

    private String guessMime(String display) {
      String lower = display == null ? "" : display.toLowerCase(Locale.ROOT);
      if (lower.endsWith(".flac")) return "audio/flac";
      if (lower.endsWith(".m4a") || lower.endsWith(".aac")) return "audio/mp4";
      if (lower.endsWith(".ogg")) return "audio/ogg";
      if (lower.endsWith(".wav")) return "audio/wav";
      return "audio/mpeg";
    }

    
    private File exportSource(JSONObject item) {
      String path = item.optString("path", "");
      if (path != null && !path.trim().isEmpty()) {
        File file = new File(path.trim());
        if (file.exists()) return file;
      }
      String url = item.optString("url", "");
      if (url == null || url.trim().isEmpty()) return null;
      File cached = AudioCache.fileFor(url.trim());
      if (cached != null) return cached;
      AudioCache.Entry entry = AudioCache.ensure(url.trim());
      if (entry == null) return null;
      long deadline = System.currentTimeMillis() + 60000;
      while (System.currentTimeMillis() < deadline) {
        if (entry.complete) break;
        if (entry.failed) return null;
        try { Thread.sleep(120); } catch (InterruptedException ignored) { return null; }
      }
      return entry.complete ? entry.bin : null;
    }

    private String exportDisplayName(JSONObject item) {
      String title = item.optString("name", "").trim();
      String artist = item.optString("artist", "").trim();
      if (title.isEmpty()) title = "未命名音频";
      String base = artist.isEmpty() ? title : (title + " - " + artist);
      String ext = audioExtension(item.optString("path", ""), item.optString("mime", "audio/mpeg"));
      return sanitizeFileName(base) + "." + ext;
    }

    private String sanitizeFileName(String value) {
      String name = value == null ? "" : value.replaceAll("[\\\\/:*?\"<>|\\r\\n]+", "_").trim();
      if (name.length() > 80) name = name.substring(0, 80).trim();
      return name.isEmpty() ? "未命名音频" : name;
    }

    private String stripExtension(String name) {
      int dot = name == null ? -1 : name.lastIndexOf('.');
      return dot > 0 ? name.substring(0, dot) : (name == null ? "" : name);
    }

    private void writeToTree(Uri parent, String display, String mime, File source) throws IOException {
      Uri doc = DocumentsContract.createDocument(getContentResolver(), parent, mime, display);
      if (doc == null) throw new IOException("无法创建文件");
      OutputStream out = getContentResolver().openOutputStream(doc, "wt");
      if (out == null) throw new IOException("无法写入文件");
      FileInputStream in = new FileInputStream(source);
      try {
        byte[] buffer = new byte[65536];
        int read;
        while ((read = in.read(buffer)) > 0) out.write(buffer, 0, read);
        out.flush();
      } finally {
        closeQuietly(in);
        closeQuietly(out);
      }
    }

    private void writeBytesToTree(Uri parent, String display, String mime, byte[] bytes) throws IOException {
      Uri doc = DocumentsContract.createDocument(getContentResolver(), parent, mime, display);
      if (doc == null) throw new IOException("无法创建文件");
      OutputStream out = getContentResolver().openOutputStream(doc, "wt");
      if (out == null) throw new IOException("无法写入文件");
      try {
        out.write(bytes);
        out.flush();
      } finally {
        closeQuietly(out);
      }
    }

    @JavascriptInterface
    public void musicLoad(String id, String src, String trackId, int volume) {
      final String requestId = id == null ? "" : id;
      final String source = src == null ? "" : src.trim();
      final String track = trackId == null ? "" : trackId;
      final int level = Math.max(0, Math.min(100, volume));
      runOnUiThread(new Runnable() {
        @Override public void run() {
          musicRelease();
          musicTrackId = track;
          musicSourcePath = source;
          musicVolume = level;
          XLog.add("play.load", "track=" + track + " src=" + briefSource(source));
          if (source.isEmpty()) {
            emit(requestId, fail("音频地址为空"));
            return;
          }
          try {
            MediaPlayer player = new MediaPlayer();
            player.setAudioStreamType(AudioManager.STREAM_MUSIC);
            boolean remote = source.startsWith("http://") || source.startsWith("https://");
            if (remote) player.setDataSource(AudioProxy.wrap(source));
            else player.setDataSource(new File(source).getAbsolutePath());
            applyMusicGain();
            // 音量只由系统媒体音量控制；播放器内部保持 1.0，避免和系统音量叠乘变小。
            player.setVolume(1f, 1f);
            player.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
              @Override public void onPrepared(MediaPlayer mp) {
                musicPrepared = true;
                musicCompleted = false;
                XLog.add("play.ok", "track=" + track + " duration=" + mp.getDuration());
                applyMusicGain();
                try {
                  if (pendingSeekMs > 0) { mp.seekTo(pendingSeekMs); pendingSeekMs = 0; }
                } catch (Exception ignored) { }
                try { mp.start(); } catch (Exception ignored) { }
                try {
                  AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                  if (am != null) am.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
                } catch (Exception ignored) { }
                emit(requestId, ok());
                musicSpectrumStart(source);
                musicEqApply(mp);
                musicNormStart();
              }
            });
            player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
              @Override public boolean onError(MediaPlayer mp, int what, int extra) {
                musicPrepared = false;
                XLog.add("play.error", "track=" + track + " what=" + what + " extra=" + extra);
                emit(requestId, fail("无法播放该音频，请检查文件或直链"));
                return true;
              }
            });
            player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
              @Override public void onCompletion(MediaPlayer mp) {
                musicCompleted = true;
                // 后台时 JS 定时器会被系统节流，这里主动通知一次，保证自动播下一首
                if (webView != null) {
                  webView.post(new Runnable() {
                    @Override public void run() {
                      try {
                        webView.evaluateJavascript("window.__musicTrackEnded&&window.__musicTrackEnded()", null);
                      } catch (Exception ignored) { }
                    }
                  });
                }
              }
            });
            musicPlayer = player;
            player.prepareAsync();
            // 连接成功但服务器迟迟不发数据时 prepareAsync 会一直挂着；
            // 22 秒看门狗兜底报错并释放，避免界面永远停在「正在加载歌曲」
            final MediaPlayer watched = player;
            musicPrepareWatch = new Runnable() {
              @Override public void run() {
                if (musicPlayer != watched || musicPrepared) return;
                XLog.add("play.timeout", "track=" + track);
                emit(requestId, fail("播放超时，请检查网络后重试"));
                musicRelease();
              }
            };
            musicStateHandler.postDelayed(musicPrepareWatch, 22000);
          } catch (Exception error) {
            musicRelease();
            emit(requestId, fail(error.getMessage() == null ? "无法播放该音频" : error.getMessage()));
          }
        }
      });
    }

    @JavascriptInterface
    public void musicCrossfade(String src, String trackId, int ms) {
      final String source = src == null ? "" : src.trim();
      final String track = trackId == null ? "" : trackId;
      final int duration = Math.max(300, Math.min(30000, ms));
      if (source.isEmpty()) return;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          final MediaPlayer oldPlayer = musicPlayer;
          if (oldPlayer == null || !musicPrepared) return;
          musicFadeCancel();
          final float base = 1f;
          try {
            final MediaPlayer next = new MediaPlayer();
            next.setAudioStreamType(AudioManager.STREAM_MUSIC);
            boolean remote = source.startsWith("http://") || source.startsWith("https://");
            if (remote) next.setDataSource(AudioProxy.wrap(source));
            else next.setDataSource(new File(source).getAbsolutePath());
            next.setVolume(0f, 0f);
            next.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
              @Override public void onPrepared(final MediaPlayer mp) {
                musicPlayerB = mp;
                musicFading = true;
                musicFadeTrackId = track;
                musicFadeMs = duration;
                musicFadeStart = SystemClock.elapsedRealtime();
                try { mp.start(); } catch (Exception ignored) { }
                final Runnable step = new Runnable() {
                  @Override public void run() {
                    if (!musicFading || musicPlayerB != mp) return;
                    long elapsed = SystemClock.elapsedRealtime() - musicFadeStart;
                    float ratio = musicFadeMs <= 0 ? 1f : Math.min(1f, elapsed / (float) musicFadeMs);
                    try { oldPlayer.setVolume(base * (1f - ratio), base * (1f - ratio)); } catch (Exception ignored) { }
                    try { mp.setVolume(base * ratio, base * ratio); } catch (Exception ignored) { }
                    if (ratio < 1f) {
                      musicFadeHandler.postDelayed(this, 40);
                      return;
                    }
                    musicFading = false;
                    musicPlayerB = null;
                    musicPlayer = mp;
                    musicPrepared = true;
                    musicCompleted = false;
                    musicTrackId = track;
                    musicSourcePath = source;
                    try { oldPlayer.reset(); } catch (Exception ignored) { }
                    try { oldPlayer.release(); } catch (Exception ignored) { }
                    musicSpectrumStart(source);
                    musicEqApply(mp);
                    updateMusicSession(musicPlaying);
                  }
                };
                musicFadeHandler.postDelayed(step, 40);
              }
            });
            next.setOnErrorListener(new MediaPlayer.OnErrorListener() {
              @Override public boolean onError(MediaPlayer mp, int what, int extra) {
                musicFadeCancel();
                return true;
              }
            });
            musicPlayerB = next;
            next.prepareAsync();
          } catch (Exception ignored) {
            musicFadeCancel();
          }
        }
      });
    }

    @JavascriptInterface
    public String musicStatus() {
      return musicStatusJson().toString();
    }

    @JavascriptInterface
    public String musicSpectrum() {
      JSONObject out = new JSONObject();
      try {
        musicSpectrumEnsure();
        SpectrumAnalyser analyser = musicSpectrum;
        MediaPlayer player = musicPlayer;
        int position = 0;
        try {
          if (player != null) position = Math.max(0, player.getCurrentPosition());
        } catch (Exception ignored) { }
        int[] bands = analyser == null ? null : analyser.bandsAt(position);
        if (bands == null) {
          out.put("ok", false);
          return out.toString();
        }
        JSONArray array = new JSONArray();
        for (int i = 0; i < bands.length; i++) array.put(bands[i]);
        out.put("ok", true);
        out.put("position", position);
        out.put("bands", array);
      } catch (Exception error) {
        try { out.put("ok", false); } catch (Exception ignored) { }
      }
      return out.toString();
    }

    @JavascriptInterface
    public String castDiscover(final String id) {
      final String requestId = id == null ? "" : id;
      castIo.execute(new Runnable() {
        @Override public void run() {
          emit(requestId, DlnaCaster.discover(MainActivity.this));
        }
      });
      return "";
    }

    @JavascriptInterface
    public String castStart(final String id, final String deviceId, final String source,
                            final String title, final String artist, final String cover) {
      final String requestId = id == null ? "" : id;
      castIo.execute(new Runnable() {
        @Override public void run() {
          JSONObject out;
          try {
            String target = source == null ? "" : source;
            String origin = AudioProxy.origin(target);
            if (origin != null && !origin.isEmpty()) target = origin;
            String local = localMediaPath(target);
            if (local != null && !local.isEmpty()) target = local;
            out = DlnaCaster.start(MainActivity.this, deviceId, target, title, artist, cover);
          } catch (Exception error) {
            out = new JSONObject();
            try {
              out.put("ok", false);
              out.put("message", error.getMessage() == null ? "投放失败" : error.getMessage());
            } catch (Exception ignored) { }
          }
          final JSONObject result = out;
          final boolean succeeded = result.optBoolean("ok", false);
          JSONObject device = result.optJSONObject("device");
          final String name = device == null ? "" : device.optString("name", "");
          runOnUiThread(new Runnable() {
            @Override public void run() {
              if (succeeded) {
                castActive = true;
                castDeviceName = name;
              } else if (!DlnaCaster.isActive()) {
                castActive = false;
                castDeviceName = "";
              }
              if (musicNotifActive) postMusicNotification();
              emit(requestId, result);
            }
          });
        }
      });
      return "";
    }

    @JavascriptInterface
    public String castStop(final String id) {
      final String requestId = id == null ? "" : id;
      castIo.execute(new Runnable() {
        @Override public void run() {
          final JSONObject out = DlnaCaster.stop();
          runOnUiThread(new Runnable() {
            @Override public void run() {
              castActive = false;
              castDeviceName = "";
              if (musicNotifActive) postMusicNotification();
              emit(requestId, out);
            }
          });
        }
      });
      return "";
    }

    private void refreshMusicSession(final boolean playing) {
      runOnUiThread(new Runnable() {
        @Override public void run() { updateMusicSession(playing); }
      });
    }

    @JavascriptInterface
    public String musicPause() {
      MediaPlayer player = musicPlayer;
      if (player != null && musicPrepared) {
        try { player.pause(); } catch (Exception ignored) { }
      }
      musicPlaying = false;
      refreshMusicSession(false);
      return musicStatusJson().toString();
    }

    @JavascriptInterface
    public String musicResume() {
      MediaPlayer player = musicPlayer;
      if (player != null && musicPrepared) {
        try {
          musicCompleted = false;
          player.start();
        } catch (Exception ignored) { }
      }
      musicPlaying = true;
      refreshMusicSession(true);
      return musicStatusJson().toString();
    }

    @JavascriptInterface
    public String musicSeek(int ms) {
      MediaPlayer player = musicPlayer;
      if (player == null || !musicPrepared) {
        pendingSeekMs = Math.max(0, ms);
        return musicStatusJson().toString();
      }
      if (player != null && musicPrepared) {
        int duration = 0;
        try { duration = player.getDuration(); } catch (Exception ignored) { }
        int target = Math.max(0, duration > 0 ? Math.min(duration, ms) : ms);
        try { player.seekTo(target); } catch (Exception ignored) { }
        musicCompleted = false;
      }
      refreshMusicSession(musicPlaying);
      return musicStatusJson().toString();
    }

    // 音量增益：>100% 用 LoudnessEnhancer 提升输出电平（200%≈+6dB、300%≈+9.5dB、500%≈+14dB）
    private void applyMusicGain() {
      try {
        if (musicGainPercent <= 100) {
          try { if (musicLimiter != null) musicLimiter.setEnabled(false); } catch (Throwable ignored) { }
          if (!musicLoudnessNormalize && musicLoudness != null) {
            try { musicLoudness.setEnabled(false); } catch (Throwable ignored) { }
          }
          return;
        }
        MediaPlayer current = musicPlayer;
        if (current == null) return;
        int session = current.getAudioSessionId();
        if (musicLoudness == null || musicLoudnessSession != session) {
          try { if (musicLoudness != null) musicLoudness.release(); } catch (Throwable ignored) { }
          musicLoudness = new android.media.audiofx.LoudnessEnhancer(session);
          musicLoudnessSession = session;
        }
        double db = 20.0 * Math.log10(musicGainPercent / 100.0);
        musicLoudness.setTargetGain((int) Math.round(db * 100));
        musicLoudness.setEnabled(true);
        applyMusicLimiter(session);
      } catch (Throwable ignored) {
      }
    }

    // 高增益档的软限幅：DynamicsProcessing 的 Limiter 级（API 28+），限制峰值避免数字削顶
    private void applyMusicLimiter(int session) {
      if (Build.VERSION.SDK_INT < 28) return;
      try {
        if (musicLimiter != null && musicLimiterSession == session) {
          musicLimiter.setEnabled(true);
          return;
        }
        try { if (musicLimiter != null) musicLimiter.release(); } catch (Throwable ignored) { }
        musicLimiter = null;
        android.media.audiofx.DynamicsProcessing.Config cfg = new android.media.audiofx.DynamicsProcessing.Config.Builder(
            0, // VARIANT_FAVORING_EFFECT
            2, false, 0, false, 0, false, 0, true).build();
        for (int ch = 0; ch < 2; ch++) {
          android.media.audiofx.DynamicsProcessing.Limiter lim = cfg.getChannelByChannelIndex(ch).getLimiter();
          if (lim == null) continue;
          lim.setEnabled(true);
          lim.setAttackTime(4f);
          lim.setReleaseTime(90f);
          lim.setRatio(12f);
          lim.setThreshold(-4f);
          lim.setPostGain(0f);
        }
        musicLimiter = new android.media.audiofx.DynamicsProcessing(0, session, cfg);
        musicLimiterSession = session;
        musicLimiter.setEnabled(true);
      } catch (Throwable ignored) {
      }
    }

    @JavascriptInterface
    public boolean musicSetLoudnessNormalize(boolean on) {
      musicLoudnessNormalize = on;
      musicNormGainDb = 0;
      if (on) {
        runOnUiThread(new Runnable() { @Override public void run() { musicNormStart(); } });
      } else {
        runOnUiThread(new Runnable() {
          @Override public void run() {
            musicNormStop();
            if (musicLoudness != null) { try { musicLoudness.setEnabled(false); } catch (Throwable ignored) { } }
            applyMusicGain();
          }
        });
      }
      return musicLoudnessNormalize;
    }

    private void musicNormStart() {
      musicNormStop();
      if (musicPlayer == null) return;
      musicNormTask = new Runnable() {
        @Override public void run() {
          if (!musicLoudnessNormalize || musicPlayer == null) { musicNormTask = null; return; }
          if (!musicPlaying) { musicNormHandler.postDelayed(this, 600); return; }
          SpectrumAnalyser analyser = musicSpectrum;
          if (analyser != null) {
            double db = analyser.loudnessDb();
            if (db > -70 && db < 0) {
              double target = -18.0 - db;
              if (target < -9) target = -9;
              if (target > 15) target = 15;
              musicNormGainDb += (target - musicNormGainDb) * 0.25;
              applyMusicNormGain();
            }
          }
          musicNormHandler.postDelayed(this, 600);
        }
      };
      musicNormHandler.postDelayed(musicNormTask, 600);
    }

    private void musicNormStop() {
      if (musicNormTask != null) musicNormHandler.removeCallbacks(musicNormTask);
      musicNormTask = null;
    }

    private void applyMusicNormGain() {
      try {
        MediaPlayer current = musicPlayer;
        if (current == null) return;
        int session = current.getAudioSessionId();
        if (musicLoudness == null || musicLoudnessSession != session) {
          try { if (musicLoudness != null) musicLoudness.release(); } catch (Throwable ignored) { }
          musicLoudness = new android.media.audiofx.LoudnessEnhancer(session);
          musicLoudnessSession = session;
        }
        musicLoudness.setTargetGain((int) Math.round(musicNormGainDb * 100));
        musicLoudness.setEnabled(true);
      } catch (Throwable ignored) { }
    }

    @JavascriptInterface
    public int musicSetGain(int percent) {
      musicGainPercent = Math.max(100, Math.min(500, percent));
      runOnUiThread(new Runnable() {
        @Override public void run() {
          applyMusicGain();
        }
      });
      return musicGainPercent;
    }

    @JavascriptInterface
    public void musicSetVolume(int percent) {
      musicVolume = Math.max(0, Math.min(100, percent));
      try {
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
          int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
          int index = Math.round(max * (musicVolume / 100f));
          am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.max(0, Math.min(max, index)), 0);
        }
      } catch (Exception ignored) { }
    }

    @JavascriptInterface
    public int musicGetVolume() {
      try {
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
          int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
          int cur = am.getStreamVolume(AudioManager.STREAM_MUSIC);
          if (max > 0) return Math.round(cur * 100f / max);
        }
      } catch (Exception ignored) { }
      return musicVolume;
    }

    private void startDemoThread(final Runnable task) {
      Thread thread = new Thread(task);
      thread.setDaemon(true);
      demoPackThread = thread;
      thread.start();
    }

    @JavascriptInterface
    public void musicDemoProbe(final String url) {
      demoPackCancel = false;
      demoPackError = "";
      demoPackRead = 0L;
      demoPackTotal = 0L;
      demoPackState = "probing";
      startDemoThread(new Runnable() {
        @Override public void run() {
          HttpURLConnection conn = null;
          try {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(20000);
            conn.setRequestMethod("HEAD");
            conn.setRequestProperty("User-Agent", "Xingshi/1.3.5");
            conn.connect();
            long len = conn.getContentLengthLong();
            if (len <= 0) {
              conn.disconnect();
              conn = (HttpURLConnection) new URL(url).openConnection();
              conn.setConnectTimeout(15000);
              conn.setReadTimeout(20000);
              conn.setRequestProperty("User-Agent", "Xingshi/1.3.5");
              conn.setRequestProperty("Range", "bytes=0-0");
              conn.connect();
              String range = conn.getHeaderField("Content-Range");
              if (range != null && range.indexOf('/') >= 0) {
                try { len = Long.parseLong(range.substring(range.lastIndexOf('/') + 1)); } catch (Exception ignored) { }
              }
            }
            demoPackTotal = Math.max(0L, len);
            demoPackState = "probed";
          } catch (Exception e) {
            demoPackError = e.getMessage() == null ? "网络错误" : e.getMessage();
            demoPackState = "error";
          } finally {
            if (conn != null) conn.disconnect();
          }
        }
      });
    }

    @JavascriptInterface
    public void musicDemoStart(final String url) {
      demoPackCancel = false;
      demoPackError = "";
      demoPackRead = 0L;
      demoPackState = "downloading";
      startDemoThread(new Runnable() {
        @Override public void run() {
          HttpURLConnection conn = null;
          FileOutputStream out = null;
          InputStream in = null;
          File tmp = new File(getCacheDir(), "demo-pack.xsmusic.tmp");
          try {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("User-Agent", "Xingshi/1.3.5");
            conn.connect();
            long total = conn.getContentLengthLong();
            if (total > 0) demoPackTotal = total;
            in = new BufferedInputStream(conn.getInputStream());
            out = new FileOutputStream(tmp);
            byte[] buffer = new byte[16384];
            long read = 0L;
            int count;
            while ((count = in.read(buffer)) > 0) {
              if (demoPackCancel) break;
              out.write(buffer, 0, count);
              read += count;
              demoPackRead = read;
            }
            out.flush();
            out.close();
            out = null;
            in.close();
            in = null;
            if (demoPackCancel) {
              demoPackState = "cancelled";
              tmp.delete();
              return;
            }
            if (demoPackTotal <= 0) demoPackTotal = read;
            File dst = new File(getCacheDir(), "demo-pack.xsmusic");
            if (dst.exists()) dst.delete();
            if (!tmp.renameTo(dst)) {
              FileInputStream copyIn = new FileInputStream(tmp);
              FileOutputStream copyOut = new FileOutputStream(dst);
              byte[] copyBuf = new byte[16384];
              int copyCount;
              while ((copyCount = copyIn.read(copyBuf)) > 0) copyOut.write(copyBuf, 0, copyCount);
              copyOut.flush();
              copyOut.close();
              copyIn.close();
              tmp.delete();
            }
            demoPackFile = dst;
            demoPackState = "done";
          } catch (Exception e) {
            demoPackError = e.getMessage() == null ? "下载失败" : e.getMessage();
            demoPackState = "error";
          } finally {
            try { if (out != null) out.close(); } catch (Exception ignored) { }
            try { if (in != null) in.close(); } catch (Exception ignored) { }
            if (conn != null) conn.disconnect();
          }
        }
      });
    }

    // 分卷同时下载：所有分卷并发拉取到 cache/demo-parts，全部完成后在原生侧拼成整包，
    // 供 musicDemoChunk 按块回读，WebView 不必同时持有 20MB 以上的中间数据。
    @JavascriptInterface
    public void musicDemoStartParts(final String specJson) {
      demoPackCancel = false;
      demoPackError = "";
      demoPackRead = 0L;
      demoPackTotal = 0L;
      demoPackState = "downloading";
      startDemoThread(new Runnable() {
        @Override public void run() {
          File dir = new File(getCacheDir(), "demo-parts");
          try {
            JSONObject spec = new JSONObject(specJson == null || specJson.isEmpty() ? "{}" : specJson);
            String base = spec.optString("base", "");
            JSONArray list = spec.optJSONArray("parts");
            if (list == null || list.length() == 0) throw new Exception("演示包分卷信息缺失");
            final int count = list.length();
            final String[] urls = new String[count];
            final long[] sizes = new long[count];
            long total = 0L;
            for (int i = 0; i < count; i += 1) {
              JSONObject part = list.getJSONObject(i);
              String name = part.optString("name", "");
              sizes[i] = Math.max(0L, part.optLong("size", 0L));
              urls[i] = base + Uri.encode(name);
              total += sizes[i];
            }
            demoPackTotal = total;
            if (dir.exists()) {
              File[] old = dir.listFiles();
              if (old != null) for (File file : old) file.delete();
            } else {
              dir.mkdirs();
            }
            final File dirFinal = dir;
            final AtomicLong done = new AtomicLong(0L);
            final AtomicReference<String> error = new AtomicReference<String>(null);
            Thread[] threads = new Thread[count];
            for (int i = 0; i < count; i += 1) {
              final int index = i;
              threads[i] = new Thread(new Runnable() {
                @Override public void run() {
                  if (demoPackCancel || error.get() != null) return;
                  HttpURLConnection conn = null;
                  InputStream in = null;
                  FileOutputStream out = null;
                  File target = new File(dirFinal, "part" + index);
                  try {
                    conn = (HttpURLConnection) new URL(urls[index]).openConnection();
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(60000);
                    conn.setRequestProperty("User-Agent", "Xingshi/1.3.7");
                    conn.connect();
                    in = new BufferedInputStream(conn.getInputStream());
                    out = new FileOutputStream(target);
                    byte[] buffer = new byte[65536];
                    long got = 0L;
                    int countRead;
                    while ((countRead = in.read(buffer)) > 0) {
                      if (demoPackCancel) break;
                      out.write(buffer, 0, countRead);
                      got += countRead;
                      done.addAndGet(countRead);
                      demoPackRead = done.get();
                    }
                    out.flush();
                    if (demoPackCancel) return;
                    if (sizes[index] > 0 && got != sizes[index]) {
                      throw new Exception("第 " + (index + 1) + " 卷不完整");
                    }
                  } catch (Exception e) {
                    if (!demoPackCancel) {
                      error.compareAndSet(null, e.getMessage() == null ? "下载失败" : e.getMessage());
                    }
                  } finally {
                    try { if (out != null) out.close(); } catch (Exception ignored) { }
                    try { if (in != null) in.close(); } catch (Exception ignored) { }
                    if (conn != null) conn.disconnect();
                  }
                }
              });
              threads[i].start();
            }
            for (Thread thread : threads) thread.join();
            if (demoPackCancel) {
              demoPackState = "cancelled";
              File[] leftover = dir.listFiles();
              if (leftover != null) for (File file : leftover) file.delete();
              return;
            }
            String failure = error.get();
            if (failure != null) throw new Exception(failure);
            File dst = new File(getCacheDir(), "demo-pack.xsmusic");
            if (dst.exists()) dst.delete();
            FileOutputStream join = new FileOutputStream(dst);
            try {
              byte[] buffer = new byte[262144];
              for (int i = 0; i < count; i += 1) {
                FileInputStream partIn = new FileInputStream(new File(dirFinal, "part" + i));
                try {
                  int countRead;
                  while ((countRead = partIn.read(buffer)) > 0) join.write(buffer, 0, countRead);
                } finally {
                  try { partIn.close(); } catch (Exception ignored) { }
                }
              }
              join.flush();
            } finally {
              try { join.close(); } catch (Exception ignored) { }
            }
            File[] leftover = dir.listFiles();
            if (leftover != null) for (File file : leftover) file.delete();
            dir.delete();
            demoPackFile = dst;
            demoPackState = "done";
          } catch (Exception e) {
            demoPackError = e.getMessage() == null ? "下载失败" : e.getMessage();
            demoPackState = "error";
            File[] stale = dir.listFiles();
            if (stale != null) for (File file : stale) file.delete();
          }
        }
      });
    }

    @JavascriptInterface
    public void musicDemoCancel() {
      demoPackCancel = true;
    }

    @JavascriptInterface
    public String musicDemoProgress() {
      JSONObject out = new JSONObject();
      try {
        out.put("state", demoPackState);
        out.put("read", demoPackRead);
        out.put("total", demoPackTotal);
        out.put("error", demoPackError);
      } catch (Exception ignored) { }
      return out.toString();
    }

    @JavascriptInterface
    public String musicDemoContent() {
      File file = demoPackFile;
      if (file == null || !file.exists()) return "";
      if (file.length() > 4L * 1024L * 1024L) return "";
      FileInputStream in = null;
      ByteArrayOutputStream out = null;
      try {
        in = new FileInputStream(file);
        out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int count;
        while ((count = in.read(buffer)) > 0) out.write(buffer, 0, count);
        return new String(out.toByteArray(), "UTF-8");
      } catch (Exception e) {
        return "";
      } finally {
        try { if (in != null) in.close(); } catch (Exception ignored) { }
        try { if (out != null) out.close(); } catch (Exception ignored) { }
      }
    }

    // 手动导入的大包：Java 先落缓存文件，JS 再按块取，避免一次性 base64 把进程撑爆。
    @JavascriptInterface
    public String readPackChunk(int offset, int length) {
      return readPackChunkBase64(offset, length);
    }

    // 分块读取已下载的演示包，避免一次性把几十 MB 的 base64 字符串塞进 WebView。
    @JavascriptInterface
    public String musicDemoChunk(int offset, int length) {      File file = demoPackFile;
      if (file == null || !file.exists() || offset < 0 || length <= 0) return "";
      RandomAccessFile raf = null;
      try {
        raf = new RandomAccessFile(file, "r");
        long size = raf.length();
        if (offset >= size) return "";
        int want = (int) Math.min((long) length, size - offset);
        byte[] buffer = new byte[want];
        raf.seek(offset);
        int read = 0;
        while (read < want) {
          int count = raf.read(buffer, read, want - read);
          if (count <= 0) break;
          read += count;
        }
        if (read <= 0) return "";
        return Base64.encodeToString(buffer, 0, read, Base64.NO_WRAP);
      } catch (Exception e) {
        return "";
      } finally {
        try { if (raf != null) raf.close(); } catch (Exception ignored) { }
      }
    }

    @JavascriptInterface
    public void musicStop() {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          musicRelease();
          musicTrackId = "";
        }
      });
    }

    @JavascriptInterface
    public void musicNotify(final String id, final String title, final String artist, final String cover, final boolean playing) {
      final String requestId = id == null ? "" : id;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          showMusicNotification(requestId, title, artist, cover, playing);
        }
      });
    }

    @JavascriptInterface
    public void musicArtistLine(final String text) {
      final String line = text == null ? "" : text.trim();
      runOnUiThread(new Runnable() {
        @Override public void run() {
          applyLyricLine(line);
        }
      });
    }

    // 整段 LRC 交给原生：应用退到后台时 WebView 的定时器会被限流，
    // 通知栏和桌面歌词改由原生按 MediaPlayer 的播放进度推进，不再定住。
    @JavascriptInterface
    public void musicLyricPage(final boolean visible) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          desktopLyricPageVisible = visible;
          if (visible) {
            hideDesktopLyric();
          } else if (desktopLyricWanted && musicPlaying && musicLyricTexts.length > 0) {
            showDesktopLyric();
          }
        }
      });
    }

    @JavascriptInterface
    public void musicLyricTrack(final String lrc, final long offsetMs) {
      musicLyricTrack(lrc, offsetMs, "");
    }

    @JavascriptInterface
    public void musicLyricTrack(final String lrc, final long offsetMs, final String transLrc) {
      final String text = lrc == null ? "" : lrc;
      final String transText = transLrc == null ? "" : transLrc;
      final long offset = offsetMs;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          parseMusicLyric(text, transText);
          musicLyricOffset = offset;
          startLyricTicker();
        }
      });
    }

    @JavascriptInterface
    public void desktopLyricToggle(final String id, final boolean on) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          if (!on) {
            hideDesktopLyric();
            emit(id, ok());
            return;
          }
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(MainActivity.this)) {
            JSONObject out = new JSONObject();
            try {
              out.put("ok", false);
              out.put("needPermission", true);
            } catch (Exception ignored) { }
            emit(id, out);
            return;
          }
          if (musicLyricTexts.length == 0) {
            JSONObject out = new JSONObject();
            try {
              out.put("ok", false);
              out.put("noLyric", true);
            } catch (Exception ignored) { }
            emit(id, out);
            return;
          }
          desktopLyricWanted = true;
          getSharedPreferences("xingshi_music", MODE_PRIVATE).edit().putBoolean("desktop_lyric_wanted", true).apply();
          showDesktopLyric();
          emit(id, ok());
        }
      });
    }

    @JavascriptInterface
    public void desktopLyricSettings() {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return;
          if (openOverlaySettings()) return;
          if (openOverlaySettingsGeneric()) return;
          openAppDetailsSettings();
        }
      });
    }

    private boolean openOverlaySettings() {
      try {
        Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:" + getPackageName()));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        return true;
      } catch (Exception error) {
        return false;
      }
    }

    private boolean openOverlaySettingsGeneric() {
      try {
        Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        return true;
      } catch (Exception error) {
        return false;
      }
    }

    private void openAppDetailsSettings() {
      try {
        Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:" + getPackageName()));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
      } catch (Exception ignored) { }
    }

    @JavascriptInterface
    public void importSavedAudio(final String id, final String uriText) {
      io.execute(new Runnable() {
        @Override public void run() {
          try {
            String text = uriText == null ? "" : uriText.trim();
            if (text.isEmpty()) { emit(id, fail("文件地址不可用")); return; }
            Uri uri;
            if (text.startsWith("content://") || text.startsWith("file://")) uri = Uri.parse(text);
            else uri = Uri.fromFile(new File(text));
            if (uri == null) { emit(id, fail("文件地址不可用")); return; }
            if ("file".equals(uri.getScheme())) {
              String path = uri.getPath();
              if (path == null || !new File(path).exists()) { emit(id, fail("文件不存在")); return; }
            }
            emit(id, importAudioFile(uri, "{}"));
          } catch (Exception error) {
            emit(id, fail(error.getMessage() == null ? "导入失败" : error.getMessage()));
          }
        }
      });
    }

    @JavascriptInterface
    public void musicVideoCommit(final String id, final String token, final String mode, final String options) {
      final String requestId = id == null ? "" : id;
      io.execute(new Runnable() {
        @Override public void run() {
          emit(requestId, videoCommit(token, mode, options, requestId));
        }
      });
    }

    @JavascriptInterface
    public String musicVideoUrl(String path) {
      try {
        if (path == null || path.trim().isEmpty()) return "";
        File file = new File(path.trim());
        String base = musicDir().getCanonicalPath() + File.separator;
        if (!file.getCanonicalPath().startsWith(base) || !file.isFile()) return "";
        int port = ensureLocalMediaServer();
        if (port > 0) {
          return "http://127.0.0.1:" + port + "/media?t=" + localMediaToken
            + "&path=" + Uri.encode(file.getAbsolutePath());
        }
        return "https://" + APP_HOST + "/__localvideo?path=" + Uri.encode(file.getAbsolutePath());
      } catch (Exception error) {
        return "";
      }
    }

    @JavascriptInterface
    public void musicNotifyClear(final String id) {
      final String requestId = id == null ? "" : id;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          clearMusicNotification();
          emit(requestId, ok());
        }
      });
    }

    @JavascriptInterface
    public void requestNotificationPermission(final String id) {
      final String requestId = id == null ? "" : id;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          if (canPostNotifications()) {
            emit(requestId, ok());
            return;
          }
          if (Build.VERSION.SDK_INT < 33) {
            emit(requestId, ok());
            return;
          }
          pendingNotificationId = requestId;
          try {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIFICATIONS);
          } catch (Exception error) {
            pendingNotificationId = "";
            emit(requestId, fail("无法请求通知权限"));
          }
        }
      });
    }

    @JavascriptInterface
    public void musicCacheStats(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File[] files = musicDir().listFiles();
            long bytes = 0;
            int count = 0;
            if (files != null) {
              for (File file : files) {
                if (file.isFile()) {
                  bytes += file.length();
                  count++;
                }
              }
            }
            out.put("ok", true);
            out.put("bytes", bytes);
            out.put("count", count);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void clearMusicCache(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File[] files = musicDir().listFiles();
            long bytes = 0;
            int count = 0;
            if (files != null) {
              for (File file : files) {
                if (file.isFile()) {
                  bytes += file.length();
                  if (file.delete()) count++;
                }
              }
            }
            out.put("ok", true);
            out.put("bytes", bytes);
            out.put("deleted", count);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void audioCacheStats(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File dir = new File(getCacheDir(), "audio");
            long bytes = 0;
            int count = 0;
            File[] files = dir.listFiles();
            if (files != null) {
              for (File file : files) {
                if (file.isFile() && file.getName().endsWith(".bin")) {
                  bytes += file.length();
                  count++;
                }
              }
            }
            out.put("ok", true);
            out.put("bytes", bytes);
            out.put("count", count);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void audioCacheClear(final String id) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File dir = new File(getCacheDir(), "audio");
            long bytes = 0;
            int deleted = 0;
            File[] files = dir.listFiles();
            if (files != null) {
              for (File file : files) {
                if (!file.isFile()) continue;
                bytes += file.length();
                if (file.delete()) deleted++;
              }
            }
            out.put("ok", true);
            out.put("bytes", bytes);
            out.put("deleted", deleted);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void exportLyrics(final String id, final String fileName, final String content) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            String name = fileName == null ? "" : fileName.trim();
            if (name.isEmpty()) name = "星拾歌词";
            String[] bad = {"\\", "/", ":", "*", "?", "\"", "<", ">", "|"};
            for (int i = 0; i < bad.length; i++) name = name.replace(bad[i], "_");
            if (!name.toLowerCase().endsWith(".lrc")) name = name + ".lrc";
            byte[] data = content == null ? new byte[0] : content.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            if (Build.VERSION.SDK_INT >= 29) {
              ContentValues values = new ContentValues();
              values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
              values.put(MediaStore.MediaColumns.MIME_TYPE, "text/x-lrc");
              values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
              Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
              if (uri == null) throw new IOException("无法在下载目录创建文件");
              java.io.OutputStream stream = getContentResolver().openOutputStream(uri);
              if (stream == null) throw new IOException("无法写入文件");
              stream.write(data);
              stream.close();
              ContentValues rename = new ContentValues();
              rename.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
              try { getContentResolver().update(uri, rename, null, null); } catch (Exception ignored2) { }
            } else {
              File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
              if (!dir.exists() && !dir.mkdirs()) throw new IOException("无法创建下载目录");
              File file = new File(dir, name);
              java.io.FileOutputStream fos = new java.io.FileOutputStream(file);
              fos.write(data);
              fos.close();
              MediaScannerConnection.scanFile(MainActivity.this, new String[]{file.getAbsolutePath()}, null, null);
            }
            out.put("ok", true);
            out.put("path", "下载/" + name);
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("error", error.getMessage() == null ? "导出失败" : error.getMessage());
            } catch (Exception ignored) { }
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void exportMusicPack(final String id, final String fileName, final String base64) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            String name = fileName == null ? "" : fileName.trim();
            if (name.isEmpty()) name = "星拾数据包.xsmusic";
            String[] bad = { "\\", "/", "*", "?", "\"", "<", ">", "|" };
            for (int i = 0; i < bad.length; i++) name = name.replace(bad[i], "_");
            byte[] data = android.util.Base64.decode(base64 == null ? "" : base64, android.util.Base64.DEFAULT);
            if (Build.VERSION.SDK_INT >= 29) {
              ContentValues values = new ContentValues();
              values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
              values.put(MediaStore.MediaColumns.MIME_TYPE, "application/octet-stream");
              values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
              Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
              if (uri == null) throw new IOException("无法在下载目录创建文件");
              OutputStream stream = getContentResolver().openOutputStream(uri);
              if (stream == null) throw new IOException("无法写入文件");
              stream.write(data);
              stream.close();
            } else {
              File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
              if (!dir.exists() && !dir.mkdirs()) throw new IOException("无法创建下载目录");
              File file = new File(dir, name);
              FileOutputStream fos = new FileOutputStream(file);
              fos.write(data);
              fos.close();
              MediaScannerConnection.scanFile(MainActivity.this, new String[] { file.getAbsolutePath() }, null, null);
            }
            out.put("ok", true);
            out.put("path", "下载/" + name);
            out.put("size", data.length);
          } catch (Exception error) {
            out = fail(error.getMessage() == null ? "导出数据包失败" : error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void readMusicFileBase64(final String id, final String path) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File dir = musicDir().getCanonicalFile();
            File target = new File(path == null ? "" : path).getCanonicalFile();
            if (!target.getPath().startsWith(dir.getPath() + File.separator)) throw new IOException("路径无效");
            if (!target.isFile()) throw new IOException("音频文件不存在");
            if (target.length() > 200L * 1024L * 1024L) throw new IOException("音频文件过大");
            FileInputStream input = new FileInputStream(target);
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            byte[] chunk = new byte[65536];
            int read;
            while ((read = input.read(chunk)) > 0) buffer.write(chunk, 0, read);
            input.close();
            out.put("ok", true);
            out.put("base64", android.util.Base64.encodeToString(buffer.toByteArray(), android.util.Base64.NO_WRAP));
            out.put("size", target.length());
          } catch (Exception error) {
            out = fail(error.getMessage() == null ? "读取音频失败" : error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void writeMusicFileBase64(final String id, final String name, final String base64) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            byte[] data = android.util.Base64.decode(base64 == null ? "" : base64, android.util.Base64.DEFAULT);
            if (data.length == 0) throw new IOException("音频数据为空");
            String clean = name == null || name.trim().isEmpty() ? "audio" : name.trim();
            String[] bad = { "\\", "/", "*", "?", "\"", "<", ">", "|" };
            for (int i = 0; i < bad.length; i++) clean = clean.replace(bad[i], "_");
            if (clean.length() > 80) clean = clean.substring(clean.length() - 80);
            String base = "m" + System.currentTimeMillis() + "-" + (int) (Math.random() * 900 + 100);
            String ext = "";
            int dot = clean.lastIndexOf('.');
            if (dot > 0 && clean.length() - dot <= 6) ext = clean.substring(dot);
            File target = new File(musicDir(), base + ext);
            FileOutputStream fos = new FileOutputStream(target);
            fos.write(data);
            fos.close();
            out.put("ok", true);
            out.put("path", target.getAbsolutePath());
            out.put("name", clean);
            out.put("size", data.length);
          } catch (Exception error) {
            out = fail(error.getMessage() == null ? "写入音频失败" : error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void deleteMusicFile(final String id, final String path) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            File dir = musicDir().getCanonicalFile();
            File target = new File(path == null ? "" : path).getCanonicalFile();
            if (!target.getPath().startsWith(dir.getPath() + File.separator)) throw new IOException("路径无效");
            long bytes = target.exists() ? target.length() : 0;
            boolean deleted = !target.exists() || target.delete();
            out.put("ok", deleted);
            out.put("bytes", bytes);
            out.put("deleted", deleted);
          } catch (Exception error) {
            out = fail(error.getMessage());
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void copyTextAsync(String id, String text) {
      final String value = text == null ? "" : text;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm == null) throw new IllegalStateException("clipboard unavailable");
            cm.setPrimaryClip(ClipData.newPlainText("星拾取图", value));
            out.put("ok", true);
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("error", error.getMessage() == null ? "copy failed" : error.getMessage());
            } catch (Exception ignored) { }
          }
          emit(id, out);
        }
      });
    }

    @JavascriptInterface
    public void deleteSavedMedia(final String id, final String recordsJson) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          JSONArray deleted = new JSONArray();
          JSONArray failed = new JSONArray();
          try {
            JSONArray records = new JSONArray(recordsJson == null ? "[]" : recordsJson);
            for (int i = 0; i < records.length(); i++) {
              JSONObject record = records.optJSONObject(i);
              if (record == null) continue;
              int index = record.optInt("i", i);
              boolean removed = deleteMediaTarget(record.optString("uri"))
                || deleteMediaTarget(record.optString("secondaryUri"))
                || deleteMediaTarget(record.optString("path"))
                || deleteMediaTarget(record.optString("secondaryPath"));
              if (removed) deleted.put(index); else failed.put(index);
            }
            out.put("ok", failed.length() == 0);
            out.put("deleted", deleted);
            out.put("failed", failed);
            out.put("error", failed.length() == 0 ? "" : "部分素材文件删除失败");
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("deleted", deleted);
              out.put("failed", failed);
              out.put("error", error.getMessage() == null ? "delete failed" : error.getMessage());
            } catch (Exception ignored) { }
          }
          emit(id, out);
        }
      }).start();
    }

    @JavascriptInterface
    public void deleteSavedFile(final String id, final String uriText, final String pathText) {
      new Thread(new Runnable() {
        @Override public void run() {
          JSONObject out = new JSONObject();
          try {
            String[] targets = { uriText == null ? "" : uriText.trim(), pathText == null ? "" : pathText.trim() };
            boolean existed = false;
            boolean deleted = false;
            for (String target : targets) {
              if (target.isEmpty()) continue;
              if (target.startsWith("content://")) {
                Uri uri = Uri.parse(target);
                try {
                  getContentResolver().openFileDescriptor(uri, "r").close();
                  existed = true;
                } catch (Exception ignored) { continue; }
                try {
                  int rows = getContentResolver().delete(uri, null, null);
                  if (rows > 0) deleted = true;
                } catch (Exception ignored) { }
              } else {
                File file;
                if (target.startsWith("file://")) file = new File(Uri.parse(target).getPath());
                else if (target.startsWith("/")) file = new File(target);
                else file = new File(Environment.getExternalStorageDirectory(), target);
                if (!file.exists()) continue;
                existed = true;
                if (file.delete()) deleted = true;
              }
              if (deleted) break;
            }
            out.put("ok", !existed || deleted);
            out.put("existed", existed);
            out.put("deleted", deleted);
            out.put("error", existed && !deleted ? "无法删除源文件" : "");
          } catch (Exception error) {
            try {
              out.put("ok", false);
              out.put("existed", false);
              out.put("deleted", false);
              out.put("error", error.getMessage() == null ? "删除失败" : error.getMessage());
            } catch (Exception ignored) { }
          }
          emit(id, out);
        }
      }).start();
    }

    private boolean deleteMediaTarget(String target) {
      String value = target == null ? "" : target.trim();
      if (value.isEmpty()) return false;
      try {
        if (value.startsWith("content://")) {
          int rows = getContentResolver().delete(Uri.parse(value), null, null);
          return rows > 0;
        }
        File file;
        if (value.startsWith("file://")) file = new File(Uri.parse(value).getPath());
        else if (value.startsWith("/")) file = new File(value);
        else file = new File(Environment.getExternalStorageDirectory(), value);
        return file.exists() && file.delete();
      } catch (Exception ignored) {
        return false;
      }
    }

    @JavascriptInterface
    public boolean shareText(String text) {
      try {
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_TEXT, text);
        startActivity(Intent.createChooser(intent, "分享应用"));
        return true;
      } catch (Exception error) {
        toast("没有可用的分享应用");
        return false;
      }
    }

    @JavascriptInterface
    public boolean isLogBuild() {
      return XLog.enabled();
    }

    @JavascriptInterface
    public void appLog(String tag, String message) {
      XLog.add(tag == null || tag.isEmpty() ? "js" : tag, message);
    }

    @JavascriptInterface
    public String logText() {
      return XLog.dump();
    }

    @JavascriptInterface
    public void clearLog() {
      XLog.clear();
    }

    @JavascriptInterface
    public boolean shareLog() {
      try {
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_SUBJECT, "星拾运行日志");
        intent.putExtra(Intent.EXTRA_TEXT, XLog.dump());
        startActivity(Intent.createChooser(intent, "分享运行日志"));
        return true;
      } catch (Exception error) {
        toast("没有可用的分享应用");
        return false;
      }
    }

    private String briefSource(String url) {
      if (url == null || url.isEmpty()) return "";
      String text = url;
      try {
        java.net.URL parsed = new java.net.URL(url);
        text = parsed.getHost() + parsed.getPath();
      } catch (Exception ignored) {
      }
      if (text.length() > 120) text = text.substring(0, 120) + "…";
      return text;
    }

    @JavascriptInterface
    public boolean openBrowser(String url) {
      if (url == null) return false;
      if (!(url.startsWith("https://") || url.startsWith("http://"))) return false;
      try {
        Intent intent = new Intent(MainActivity.this, BrowserActivity.class);
        intent.putExtra("url", url);
        startActivityForResult(intent, REQ_BROWSER);
        return true;
      } catch (Exception e) {
        return false;
      }
    }

    @JavascriptInterface
    public boolean openAdBrowser(String url) {
      if (url == null) return false;
      if (!(url.startsWith("https://") || url.startsWith("http://"))) return false;
      try {
        Intent intent = new Intent(MainActivity.this, BrowserActivity.class);
        intent.putExtra("url", url);
        intent.putExtra("ad_reward", true);
        startActivityForResult(intent, REQ_BROWSER);
        return true;
      } catch (Exception e) {
        return false;
      }
    }

    @JavascriptInterface
    public int consumeAdRewards() {
      SharedPreferences prefs = getSharedPreferences("browser_guard", MODE_PRIVATE);
      int pending = prefs.getInt("ad_reward_pending", 0);
      if (pending > 0) prefs.edit().putInt("ad_reward_pending", 0).apply();
      return pending;
    }

    @JavascriptInterface
    public boolean openUrl(String url) {
      if (url == null) return false;
      if (!(url.startsWith("https://") || url.startsWith("http://"))) return false;
      openExternalUrl(url);
      return true;
    }

    @JavascriptInterface
    public boolean openEmail(String address) {
      String target = address == null ? "" : address.trim();
      if (target.isEmpty()) return false;
      try {
        Intent intent = new Intent(Intent.ACTION_SENDTO, Uri.fromParts("mailto", target, null));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        return true;
      } catch (Exception error) {
        toast("未找到可用的邮件应用");
        return false;
      }
    }

    @JavascriptInterface
    public boolean openWechat() {
      try {
        Intent intent = getPackageManager().getLaunchIntentForPackage("com.tencent.mm");
        if (intent != null) {
          startActivity(intent);
          return true;
        }
      } catch (Exception ignored) {
      }
      openExternalUrl("https://weixin.qq.com/");
      return false;
    }

    @JavascriptInterface
    public String getAppInfo() {
      return envJson().toString();
    }

    @JavascriptInterface
    public boolean openFile(String uriString) {
      try {
        Uri uri = Uri.parse(uriString);
        String mime = getContentResolver().getType(uri);
        if (mime == null) mime = "application/octet-stream";
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri, mime);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        return true;
      } catch (Exception error) {
        toast("没有可打开该文件的应用");
        return false;
      }
    }

    @JavascriptInterface
    public boolean openDirectory() {
      try {
        Uri uri = Uri.parse("content://com.android.externalstorage.documents/document/primary%3ADCIM%2F" + Uri.encode("星拾取图"));
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri, "vnd.android.document/directory");
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        return true;
      } catch (Exception first) {
        try {
          Intent intent = new Intent(Intent.ACTION_VIEW);
          intent.setDataAndType(Uri.parse("content://com.android.externalstorage.documents/root/primary"), "vnd.android.document/directory");
          startActivity(intent);
          return true;
        } catch (Exception error) {
          toast("没有可打开文件目录的应用");
          return false;
        }
      }
    }

    @JavascriptInterface
    public String setFloating(String id, boolean enabled, String configJson) {
      JSONObject out = new JSONObject();
      try {
        SharedPreferences prefs = getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (enabled && !Settings.canDrawOverlays(MainActivity.this)) {
          out.put("ok", false);
          out.put("needOverlay", true);
          return out.toString();
        }
        prefs.edit()
            .putBoolean("floating_enabled", enabled)
            .putString("floating_config", configJson == null ? "{}" : configJson)
            .apply();
        Intent service = new Intent(MainActivity.this, FloatingService.class);
        if (enabled) {
          if (Build.VERSION.SDK_INT >= 26) startForegroundService(service); else startService(service);
        } else {
          stopService(service);
        }
        out.put("ok", true);
        out.put("enabled", enabled);
      } catch (Exception error) {
        try {
          out.put("ok", false);
          out.put("error", error.getMessage());
        } catch (Exception ignored) {
        }
      }
      return out.toString();
    }

    @JavascriptInterface
    public boolean isFloatingEnabled() {
      return getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean("floating_enabled", false)
          && Settings.canDrawOverlays(MainActivity.this);
    }

    @JavascriptInterface
    public String getFloatingConfig() {
      return getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("floating_config", "{}");
    }

    @JavascriptInterface
    public void finishApp() {
      main.post(new Runnable() {
        @Override public void run() {
          if (Build.VERSION.SDK_INT >= 21) finishAndRemoveTask(); else finish();
        }
      });
    }

    @JavascriptInterface
    public void toastNative(String message) {
      toast(message);
    }
  }

  private long fetchServerDate(String urlString) {
    HttpURLConnection conn = null;
    try {
      URL url = new URL(urlString);
      conn = (HttpURLConnection) url.openConnection();
      conn.setRequestMethod("HEAD");
      conn.setConnectTimeout(8000);
      conn.setReadTimeout(10000);
      conn.setInstanceFollowRedirects(true);
      conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36");
      conn.setRequestProperty("Cache-Control", "no-cache");
      conn.connect();
      long date = conn.getHeaderFieldDate("Date", 0L);
      if (date <= 0) {
        String raw = conn.getHeaderField("Date");
        if (raw != null) {
          try {
            SimpleDateFormat format = new SimpleDateFormat("EEE, dd MMM yyyy HH:mm:ss zzz", Locale.US);
            Date parsed = format.parse(raw);
            if (parsed != null) date = parsed.getTime();
          } catch (Exception ignored) {
          }
        }
      }
      return date;
    } catch (Exception error) {
      return 0;
    } finally {
      if (conn != null) conn.disconnect();
    }
  }

  private JSONObject performHttp(String method, String urlString, String body, String contentType, String headersJson) {
    return performHttp(method, urlString, body, contentType, headersJson, true);
  }

  private JSONObject performHttpOpen(String method, String urlString, String body, String contentType, String headersJson) {
    return performHttp(method, urlString, body, contentType, headersJson, false);
  }

  private JSONObject performHttp(String method, String urlString, String body, String contentType, String headersJson, boolean restricted) {
    JSONObject out = new JSONObject();
    HttpURLConnection conn = null;
    try {
      if (urlString == null) throw new IOException("缺少地址");
      URL url = new URL(urlString);
      String host = url.getHost();
      if (!"https".equalsIgnoreCase(url.getProtocol()) || (restricted && !isAllowedApiHost(host))) {
        throw new IOException("不允许的接口地址");
      }
      conn = (HttpURLConnection) url.openConnection();
      String verb = method == null || method.isEmpty() ? "GET" : method.toUpperCase(Locale.ROOT);
      conn.setRequestMethod(verb);
      conn.setConnectTimeout(20000);
      conn.setReadTimeout(45000);
      conn.setInstanceFollowRedirects(true);
      conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36");
      conn.setRequestProperty("Accept", "application/json,text/plain,text/html,*/*");
      conn.setRequestProperty("Accept-Language", "zh-CN,zh;q=0.9");
      if (headersJson != null && !headersJson.isEmpty()) {
        try {
          JSONObject headers = new JSONObject(headersJson);
          Iterator<String> keys = headers.keys();
          while (keys.hasNext()) {
            String key = keys.next();
            conn.setRequestProperty(key, headers.optString(key));
          }
        } catch (Exception ignored) {
        }
      }
      if (body != null && !"GET".equals(verb) && !"HEAD".equals(verb)) {
        conn.setDoOutput(true);
        if (contentType != null && !contentType.isEmpty()) conn.setRequestProperty("Content-Type", contentType);
        byte[] data = body.getBytes("UTF-8");
        conn.setFixedLengthStreamingMode(data.length);
        OutputStream stream = conn.getOutputStream();
        stream.write(data);
        stream.close();
      }
      int status = conn.getResponseCode();
      InputStream input = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
      String text = input == null ? "" : readAll(input, MAX_HTTP_BYTES, conn.getContentType());
      long date = conn.getHeaderFieldDate("Date", 0L);
      out.put("ok", true);
      out.put("status", status);
      out.put("body", text);
      out.put("date", date);
      out.put("url", conn.getURL().toString());
      out.put("contentType", conn.getContentType() == null ? "" : conn.getContentType());
    } catch (Exception error) {
      try {
        out.put("ok", false);
        out.put("error", error.getMessage() == null ? error.getClass().getSimpleName() : error.getMessage());
      } catch (Exception ignored) {
      }
    } finally {
      if (conn != null) conn.disconnect();
    }
    return out;
  }

  private String sanitizeName(String title) {
    return sanitizeName(title, 38);
  }

  private String sanitizeName(String title, int max) {
    String clean = title == null ? "" : title;
    clean = clean.replaceAll("[\\\\/:*?\"<>|\\r\\n\\t]", " ");
    clean = clean.replaceAll("\\s+", " ").trim();
    if (max > 0 && clean.length() > max) clean = clean.substring(0, max).trim();
    if (clean.isEmpty()) clean = "星拾取图";
    return clean;
  }

  /** 背景音乐文件名固定以「背景音乐」结尾；标题过长时只截断标题部分。 */
  private String musicName(String rawTitle) {
    String suffix = "背景音乐";
    String clean = sanitizeName(rawTitle, 38);
    if (clean.endsWith(suffix)) return clean;
    String head = rawTitle == null ? "" : rawTitle;
    if (head.endsWith(suffix)) head = head.substring(0, head.length() - suffix.length());
    head = sanitizeName(head, 30);
    if ("星拾取图".equals(head)) head = "";
    return head + suffix;
  }

  /** 音频链接经常返回 audio/mp4；统一成音乐扩展名，避免出现 .mp4.m4a。 */
  private String audioExtensionFor(String mime, String urlString) {
    if (mime != null) {
      String lower = mime.toLowerCase(Locale.ROOT);
      if (lower.contains("mpeg") || lower.contains("mp3")) return ".mp3";
      if (lower.contains("wav")) return ".wav";
      if (lower.contains("flac")) return ".flac";
      if (lower.contains("ogg") || lower.contains("opus")) return ".ogg";
      if (lower.contains("aac")) return ".aac";
      if (lower.contains("m4a") || lower.contains("mp4") || lower.contains("mp4a")) return ".m4a";
    }
    String ext = extensionFor(mime, urlString);
    return ".mp4".equals(ext) ? ".m4a" : ext;
  }

  private String audioMimeFor(String headerMime, String extension) {
    if (".mp3".equals(extension)) return "audio/mpeg";
    if (".m4a".equals(extension)) return "audio/mp4";
    if (".aac".equals(extension)) return "audio/aac";
    if (".ogg".equals(extension)) return "audio/ogg";
    if (".wav".equals(extension)) return "audio/wav";
    if (".flac".equals(extension)) return "audio/flac";
    String mime = mimeFor(headerMime, extension);
    return mime.startsWith("audio/") ? mime : "audio/mpeg";
  }

  private String extensionFor(String mime, String urlString) {
    if (mime != null) {
      String lower = mime.toLowerCase(Locale.ROOT);
      if (lower.contains("m4a") || lower.contains("mp4a")) return ".m4a";
      if (lower.contains("mp4")) return ".mp4";
      if (lower.contains("quicktime")) return ".mov";
      if (lower.contains("webm")) return ".webm";
      if (lower.contains("mpeg") || lower.contains("mp3")) return ".mp3";
      if (lower.contains("aac")) return ".aac";
      if (lower.contains("ogg") || lower.contains("opus")) return ".ogg";
      if (lower.contains("wav")) return ".wav";
      if (lower.contains("flac")) return ".flac";
      if (lower.contains("png")) return ".png";
      if (lower.contains("webp")) return ".webp";
      if (lower.contains("gif")) return ".gif";
      if (lower.contains("jpeg") || lower.contains("jpg")) return ".jpg";
      if (lower.contains("m4v")) return ".m4v";
    }
    String path = urlString == null ? "" : urlString;
    int query = path.indexOf('?');
    if (query >= 0) path = path.substring(0, query);
    String ext = MimeTypeMap.getFileExtensionFromUrl(path);
    if (ext != null && ext.matches("(?i)(mp4|mov|webm|m4v|jpg|jpeg|png|webp|gif|mp3|m4a|aac|ogg|wav|flac)")) return "." + ext.toLowerCase(Locale.ROOT);
    return ".bin";
  }

  private String mimeFor(String headerMime, String extension) {
    if (headerMime != null && headerMime.contains("/")) {
      String base = headerMime.split(";")[0].trim().toLowerCase(Locale.ROOT);
      if (base.startsWith("video/") || base.startsWith("image/") || base.startsWith("audio/")) return base;
    }
    if (".mp4".equals(extension) || ".m4v".equals(extension)) return "video/mp4";
    if (".mov".equals(extension)) return "video/quicktime";
    if (".webm".equals(extension)) return "video/webm";
    if (".png".equals(extension)) return "image/png";
    if (".webp".equals(extension)) return "image/webp";
    if (".gif".equals(extension)) return "image/gif";
    if (".mp3".equals(extension)) return "audio/mpeg";
    if (".m4a".equals(extension)) return "audio/mp4";
    if (".aac".equals(extension)) return "audio/aac";
    if (".ogg".equals(extension)) return "audio/ogg";
    if (".wav".equals(extension)) return "audio/wav";
    if (".flac".equals(extension)) return "audio/flac";
    return "image/jpeg";
  }

  private JSONObject saveMedia(String id, String specJson) {
    JSONObject out = new JSONObject();
    try {
      JSONObject spec = new JSONObject(specJson == null ? "{}" : specJson);
      String url = spec.optString("url", "");
      String imageUrl = spec.optString("imageUrl", "");
      String rawTitle = spec.optString("saveTitle", "").trim();
      if (rawTitle.isEmpty()) rawTitle = spec.optString("title", "星拾取图");
      String kind = spec.optString("kind", "video");
      boolean music = "music".equals(kind);
      String title = music ? musicName(rawTitle) : sanitizeName(rawTitle);
      int index = spec.optInt("index", 0);
      String protocol = MotionPhotoWriter.resolveProtocol(spec.optString("liveProtocol", "auto"), Build.MANUFACTURER);
      String primaryType = ("image".equals(kind) || "cover".equals(kind)) ? "image" : "video";
      String audioFormat = spec.optString("audioFormat", "").trim().toLowerCase(Locale.US);
      boolean primaryAllowed = music
          ? MediaDomainPolicy.allowsAny(this, url)
          : MediaDomainPolicy.allows(this, url, primaryType);
      if (!isSafeRemoteUrl(url) || !primaryAllowed) {
        throw new IOException("资源域名不在允许列表");
      }
      if (!imageUrl.isEmpty()
          && (!isSafeRemoteUrl(imageUrl) || !MediaDomainPolicy.allows(this, imageUrl, "image"))) {
        throw new IOException("图片域名不在允许列表");
      }
      if (!hasAllFilesAccess() && Build.VERSION.SDK_INT < 30) {
        out.put("ok", false);
        out.put("needStorage", true);
        return out;
      }
      String stamp = new SimpleDateFormat("HHmmss", Locale.US).format(new Date());
      String suffix = index > 0 ? "_" + index : "";
      // 背景音乐只保留「作品标题 + 背景音乐」，不再追加时分秒。
      String base = music ? title : title + "_" + stamp + suffix;

      if ("live".equals(kind) && !imageUrl.isEmpty()) {
        return saveMotionPhoto(id, url, imageUrl, base, protocol);
      }

      if (music && !audioFormat.isEmpty()) {
        return saveTranscodedMusic(id, url, base, spec, audioFormat);
      }

      DownloadResult primary = downloadOne(id, url, base, kind, true);
      if (!primary.ok) {
        out = fail(primary.error);
        return out;
      }
      String thumb = thumbnailData(primary.uri, primary.mime);
      out.put("ok", true);
      out.put("uri", primary.uri);
      out.put("path", primary.path);
      out.put("name", primary.name);
      out.put("mime", primary.mime);
      out.put("size", primary.size);
      out.put("thumb", thumb);
      out.put("kind", kind);
      out.put("title", title);
      out.put("savedAt", System.currentTimeMillis());
    } catch (Exception error) {
      out = fail(error.getMessage());
    }
    return out;
  }

  /** 背景音乐转码：先下载源音频，本地解码并按设置重新编码，再写入音乐库。 */
  private JSONObject saveTranscodedMusic(String jobId, String url, String base, JSONObject spec, String format) throws Exception {
    if (!"mp3".equals(format) && !"wav".equals(format) && !"m4a".equals(format)) {
      throw new IOException("不支持的背景音乐格式：" + format);
    }
    File dir = new File(getCacheDir(), "music");
    if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建缓存目录");
    String token = System.currentTimeMillis() + "_" + Math.abs((url + base).hashCode());
    File source = new File(dir, token + ".source");
    File target = new File(dir, token + ".output");
    try {
      DownloadResult downloaded = downloadToCache(jobId, url, source, 0, 62);
      if (!downloaded.ok) throw new IOException(downloaded.error);
      requireFreeSpace(Math.max(8L * 1024 * 1024, source.length() / 3));
      AudioTranscoder.Options options = new AudioTranscoder.Options();
      options.format = format;
      options.sampleRate = spec.optInt("audioSampleRate", 0);
      options.bitDepth = spec.optInt("audioBitDepth", 16);
      options.bitrate = spec.optInt("audioBitrate", 320);
      options.keepParams = spec.optBoolean("audioKeepParams", false);
      AudioTranscoder.Result transcoded = AudioTranscoder.transcode(source, target, options,
          new AudioTranscoder.Progress() {
            @Override
            public void onProgress(int percent) {
              int stage = Math.max(0, Math.min(100, percent));
              int overall = 62 + stage * 34 / 100;
              progress(jobId, overall);
              progressDetail(jobId, overall, 0, 0, 1, "transcode", stage);
            }
          });
      DownloadResult saved = saveAudioToGallery(this, target, base, transcoded.extension, transcoded.mime);
      if (!saved.ok) throw new IOException(saved.error);
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("uri", saved.uri);
      out.put("path", saved.path);
      out.put("name", saved.name);
      out.put("mime", saved.mime);
      out.put("size", saved.size);
      out.put("thumb", "");
      out.put("kind", "music");
      out.put("title", base);
      out.put("savedAt", System.currentTimeMillis());
      out.put("transcoded", true);
      out.put("audioFormat", format);
      out.put("audioSampleRate", transcoded.sampleRate);
      out.put("audioChannels", transcoded.channels);
      return out;
    } finally {
      source.delete();
      target.delete();
    }
  }

  static DownloadResult saveAudioToGallery(Context context, File source, String baseName, String extension, String mime) {
    AudioGallerySaver.Result saved = AudioGallerySaver.save(context, source, baseName, extension, mime);
    DownloadResult result = new DownloadResult();
    result.ok = saved.ok;
    result.uri = saved.uri;
    result.path = saved.path;
    result.name = saved.name;
    result.mime = saved.mime;
    result.size = saved.size;
    result.error = saved.error;
    return result;
  }

  /** 实况：下载原视频和封面到缓存，合成为动态照片后只写入一张 JPEG。 */
  private JSONObject saveMotionPhoto(String jobId, String videoUrl, String coverUrl, String base, String protocol) throws Exception {
    File dir = new File(getCacheDir(), "motion");
    if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建缓存目录");
    String token = System.currentTimeMillis() + "_" + Math.abs(base.hashCode());
    File video = new File(dir, token + ".video");
    File cover = new File(dir, token + ".cover");
    File output = new File(dir, token + ".jpg");
    try {
      DownloadResult downloadedVideo = downloadToCache(jobId, videoUrl, video, 0, 82);
      if (!downloadedVideo.ok) throw new IOException(downloadedVideo.error);
      DownloadResult downloadedCover = downloadToCache(jobId, coverUrl, cover, 82, 100);
      if (!downloadedCover.ok) throw new IOException(downloadedCover.error);
      String error = MotionPhotoWriter.write(cover, video, output, protocol);
      if (error != null) {
        throw new IOException("动态照片合成失败：" + error + "。可在解析设置中切换实况保存协议");
      }
      DownloadResult saved = saveFileToGallery(output, base, "image/jpeg");
      if (!saved.ok) throw new IOException(saved.error);
      JSONObject out = new JSONObject();
      out.put("ok", true);
      out.put("uri", saved.uri);
      out.put("path", saved.path);
      out.put("name", saved.name);
      out.put("mime", "image/jpeg");
      out.put("size", saved.size);
      out.put("thumb", thumbnailData(saved.uri, "image/jpeg"));
      out.put("kind", "live");
      out.put("title", base);
      out.put("savedAt", System.currentTimeMillis());
      out.put("motion", true);
      out.put("protocol", protocol);
      return out;
    } finally {
      video.delete();
      cover.delete();
      output.delete();
    }
  }

  private DownloadResult downloadToCache(String jobId, String urlString, File target, int startPercent, int endPercent) {
    DownloadResult result = new DownloadResult();
    HttpURLConnection conn = null;
    try {
      URL url = new URL(urlString);
      conn = (HttpURLConnection) url.openConnection();
      conn.setConnectTimeout(20000);
      conn.setReadTimeout(90000);
      conn.setInstanceFollowRedirects(true);
      applyMediaHeaders(conn, urlString);
      conn.connect();
      int status = conn.getResponseCode();
      if (status < 200 || status >= 300) throw new IOException("下载失败 HTTP " + status);
      long total = conn.getContentLengthLong();
      requireFreeSpace(total);
      InputStream input = conn.getInputStream();
      FileOutputStream output = new FileOutputStream(target);
      byte[] buffer = new byte[32768];
      long written = 0;
      long checked = 0;
      int lastPercent = -1;
      long lastDetailAt = 0;
      try {
        int read;
        while ((read = input.read(buffer)) != -1) {
          output.write(buffer, 0, read);
          written += read;
          checked = guardFreeSpace(written, checked);
          if (total > 0) {
            int stage = (int) Math.min(100, written * 100 / total);
            int percent = startPercent + (int) (written * (endPercent - startPercent) / total);
            if (percent >= lastPercent + 6) {
              lastPercent = percent;
              progress(jobId, Math.min(endPercent, percent));
            }
            long now = SystemClock.elapsedRealtime();
            if (now - lastDetailAt > 200 || written >= total) {
              lastDetailAt = now;
              progressDetail(jobId, Math.min(endPercent, percent), written, total, 1, "download", stage);
            }
          } else {
            // 没有 Content-Length 时也要报已下载量，别让进度条死在起点。
            long nowUnknown = SystemClock.elapsedRealtime();
            if (nowUnknown - lastDetailAt > 250) {
              lastDetailAt = nowUnknown;
              progressDetail(jobId, startPercent, written, 0, 1, "download", 0);
            }
          }
        }
      } finally {
        output.flush();
        output.close();
        input.close();
      }
      if (written <= 0) throw new IOException("下载内容为空");
      result.ok = true;
      result.file = target;
      result.size = written;
      result.mime = "";
      return result;
    } catch (Exception error) {
      target.delete();
      result.ok = false;
      result.error = error.getMessage() == null ? "下载失败" : error.getMessage();
      return result;
    } finally {
      if (conn != null) conn.disconnect();
    }
  }

  private DownloadResult saveFileToGallery(File source, String baseName, String mime) {
    DownloadResult result = new DownloadResult();
    Uri itemUri = null;
    File legacyFile = null;
    try {
      String extension = ".jpg";
      String name = baseName + extension;
      ContentResolver resolver = getContentResolver();
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DCIM + "/星拾取图");
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        itemUri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        if (itemUri == null) throw new IOException("无法创建媒体文件");
        OutputStream output = resolver.openOutputStream(itemUri);
        if (output == null) throw new IOException("无法写入媒体文件");
        copyFile(source, output);
        ContentValues done = new ContentValues();
        done.put(MediaStore.MediaColumns.IS_PENDING, 0);
        resolver.update(itemUri, done, null, null);
        result.uri = itemUri.toString();
      } else {
        File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DCIM), "星拾取图");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建保存目录");
        legacyFile = new File(dir, name);
        int counter = 1;
        while (legacyFile.exists()) {
          legacyFile = new File(dir, baseName + "_" + counter + extension);
          counter++;
        }
        name = legacyFile.getName();
        FileOutputStream output = new FileOutputStream(legacyFile);
        copyFile(source, output);
        MediaScannerConnection.scanFile(this, new String[]{legacyFile.getAbsolutePath()}, new String[]{mime}, null);
        result.uri = Uri.fromFile(legacyFile).toString();
      }
      result.ok = true;
      result.path = "DCIM/星拾取图/" + name;
      result.name = name;
      result.mime = mime;
      result.size = source.length();
      return result;
    } catch (Exception error) {
      if (itemUri != null) {
        try { getContentResolver().delete(itemUri, null, null); } catch (Exception ignored) {}
      }
      if (legacyFile != null) legacyFile.delete();
      result.ok = false;
      result.error = error.getMessage() == null ? "保存失败" : error.getMessage();
      return result;
    }
  }

  private void copyFile(File source, OutputStream output) throws IOException {
    FileInputStream input = new FileInputStream(source);
    try {
      byte[] buffer = new byte[32768];
      int read;
      while ((read = input.read(buffer)) != -1) output.write(buffer, 0, read);
      output.flush();
    } finally {
      input.close();
      output.close();
    }
  }

  static class DownloadResult {
    boolean ok;
    String error;
    String uri;
    String path;
    String name;
    String mime;
    long size;
    File file;
  }

  private boolean supportsRange(String urlString) {
    HttpURLConnection conn = null;
    try {
      URL url = new URL(urlString);
      conn = (HttpURLConnection) url.openConnection();
      conn.setConnectTimeout(15000);
      conn.setReadTimeout(20000);
      conn.setInstanceFollowRedirects(true);
      applyMediaHeaders(conn, urlString);
      conn.setRequestProperty("Range", "bytes=0-0");
      conn.connect();
      int status = conn.getResponseCode();
      return status == 206;
    } catch (Exception ignored) {
      return false;
    } finally {
      if (conn != null) conn.disconnect();
    }
  }

  private long downloadToFileParallel(String jobId, String urlString, File target, long total) throws Exception {
    requireFreeSpace(total);
    final AtomicLong downloaded = new AtomicLong(0);
    final AtomicReference<String> failure = new AtomicReference<>(null);
    int count = PARALLEL_DOWNLOAD_THREADS;
    long chunk = (total + count - 1) / count;
    Thread[] workers = new Thread[count];
    for (int i = 0; i < count; i++) {
      final long start = i * chunk;
      final long end = Math.min(total - 1, start + chunk - 1);
      if (start > end) continue;
      workers[i] = new Thread(new Runnable() {
        @Override public void run() {
          HttpURLConnection conn = null;
          try {
            URL url = new URL(urlString);
            conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(20000);
            conn.setReadTimeout(90000);
            conn.setInstanceFollowRedirects(true);
            applyMediaHeaders(conn, urlString);
            conn.setRequestProperty("Range", "bytes=" + start + "-" + end);
            conn.connect();
            int status = conn.getResponseCode();
            if (status != 206) throw new IOException("服务器不支持分段下载");
            RandomAccessFile output = new RandomAccessFile(target, "rw");
            try {
              output.seek(start);
              InputStream input = conn.getInputStream();
              byte[] buffer = new byte[65536];
              long position = start;
              long checked = start;
              int read;
              try {
                while (position <= end && (read = input.read(buffer)) != -1) {
                  int write = (int) Math.min(read, end - position + 1);
                  output.write(buffer, 0, write);
                  position += write;
                  long done = downloaded.addAndGet(write);
                  checked = guardFreeSpace(done, checked);
                }
              } finally {
                input.close();
              }
            } finally {
              output.close();
            }
          } catch (Exception error) {
            failure.compareAndSet(null, error.getMessage() == null ? "分段下载失败" : error.getMessage());
          } finally {
            if (conn != null) conn.disconnect();
          }
        }
      }, "download-" + (i + 1));
      workers[i].start();
    }
    long lastDetailAt = 0;
    while (true) {
      boolean alive = false;
      for (Thread worker : workers) {
        if (worker != null && worker.isAlive()) { alive = true; break; }
      }
      if (!alive) break;
      long done = downloaded.get();
      long now = SystemClock.elapsedRealtime();
      if (now - lastDetailAt > 200) {
        lastDetailAt = now;
        int percent = total > 0 ? (int) Math.min(99, done * 100 / total) : 0;
        progress(jobId, percent);
        progressDetail(jobId, percent, done, total, count, "download", percent);
      }
      Thread.sleep(120);
    }
    for (Thread worker : workers) {
      if (worker != null) worker.join();
    }
    if (failure.get() != null) throw new IOException(failure.get());
    if (target.length() != total) throw new IOException("下载文件不完整");
    return total;
  }

  private DownloadResult downloadOne(String jobId, String urlString, String baseName, String kind, boolean report) throws Exception {
    DownloadResult result = new DownloadResult();
    HttpURLConnection conn = null;
    Uri itemUri = null;
    File legacyFile = null;
    File cacheFile = null;
    String mediaType = ("image".equals(kind) || "cover".equals(kind)) ? "image" : ("music".equals(kind) ? "audio" : "video");
    boolean relaxedDomains = "music".equals(kind);
    boolean domainAllowed = relaxedDomains
        ? MediaDomainPolicy.allowsAny(this, urlString)
        : MediaDomainPolicy.allows(this, urlString, mediaType);
    if (!isSafeRemoteUrl(urlString) || !domainAllowed) {
      throw new IOException("资源域名不在允许列表");
    }
    try {
      URL url = new URL(urlString);
      conn = (HttpURLConnection) url.openConnection();
      conn.setConnectTimeout(20000);
      conn.setReadTimeout(90000);
      conn.setInstanceFollowRedirects(true);
      applyMediaHeaders(conn, urlString);
      conn.connect();
      int status = conn.getResponseCode();
      if (status < 200 || status >= 300) throw new IOException("下载失败 HTTP " + status);
      long total = conn.getContentLengthLong();
      requireFreeSpace(total);
      String headerMime = conn.getContentType();
      boolean music = "music".equals(kind);
      String ext = music ? audioExtensionFor(headerMime, urlString) : extensionFor(headerMime, urlString);
      String mime = music ? audioMimeFor(headerMime, ext) : mimeFor(headerMime, ext);
      boolean isVideo = mime.startsWith("video/");
      boolean isAudio = mime.startsWith("audio/");
      String folder = isAudio ? Environment.DIRECTORY_MUSIC : Environment.DIRECTORY_DCIM;
      String name = baseName + ext;
      boolean parallel = report && total >= PARALLEL_DOWNLOAD_BYTES && supportsRange(urlString);
      if (parallel) {
        if (conn != null) {
          conn.disconnect();
          conn = null;
        }
        cacheFile = new File(getCacheDir(), "download-" + jobId + ".part");
        if (cacheFile.exists() && !cacheFile.delete()) throw new IOException("无法创建下载缓存");
        downloadToFileParallel(jobId, urlString, cacheFile, total);
      }
      ContentResolver resolver = getContentResolver();
      OutputStream output;
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, folder + "/星拾取图");
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri collection = isVideo
            ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI
            : (isAudio ? MediaStore.Audio.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
        itemUri = resolver.insert(collection, values);
        if (itemUri == null) throw new IOException("无法创建媒体文件");
        output = resolver.openOutputStream(itemUri);
        if (output == null) throw new IOException("无法写入媒体文件");
      } else {
        File dir = new File(Environment.getExternalStoragePublicDirectory(folder), "星拾取图");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建保存目录");
        legacyFile = new File(dir, name);
        int counter = 1;
        while (legacyFile.exists()) {
          legacyFile = new File(dir, baseName + "_" + counter + ext);
          counter++;
        }
        name = legacyFile.getName();
        output = new FileOutputStream(legacyFile);
      }
      InputStream input = parallel ? new FileInputStream(cacheFile) : conn.getInputStream();
      byte[] buffer = new byte[32768];
      long written = 0;
      long checked = 0;
      int read;
      int lastPercent = -1;
      long lastDetailAt = 0;
      while ((read = input.read(buffer)) != -1) {
        output.write(buffer, 0, read);
        written += read;
        checked = guardFreeSpace(written, checked);
        if (report && total > 0) {
          int percent = parallel ? 99 : (int) Math.min(99, written * 100 / total);
          if (percent != lastPercent) {
            lastPercent = percent;
            progress(jobId, percent);
          }
          long now = SystemClock.elapsedRealtime();
          if (now - lastDetailAt > 200 || written >= total) {
            lastDetailAt = now;
            int stage = (int) Math.min(100, written * 100 / total);
            progressDetail(jobId, percent, written, total, parallel ? PARALLEL_DOWNLOAD_THREADS : 1, parallel ? "save" : "download", stage);
          }
        } else if (report) {
          // 服务器没给 Content-Length（B 站一类 CDN 会 chunked 返回），算不出百分比，
          // 但已下载量要照常上报，否则页面只能停在「0% · 等待响应」。
          long now = SystemClock.elapsedRealtime();
          if (now - lastDetailAt > 250) {
            lastDetailAt = now;
            progressDetail(jobId, 0, written, 0, 1, "download", 0);
          }
        }
      }
      output.flush();
      output.close();
      input.close();
      if (report) {
        progress(jobId, 100);
        progressDetail(jobId, 100, written, total > 0 ? total : written, parallel ? PARALLEL_DOWNLOAD_THREADS : 1, "done");
      }
      if (Build.VERSION.SDK_INT >= 29 && itemUri != null) {
        ContentValues done = new ContentValues();
        done.put(MediaStore.MediaColumns.IS_PENDING, 0);
        resolver.update(itemUri, done, null, null);
        result.uri = itemUri.toString();
      } else if (legacyFile != null) {
        MediaScannerConnection.scanFile(this, new String[]{legacyFile.getAbsolutePath()}, new String[]{mime}, null);
        result.uri = Uri.fromFile(legacyFile).toString();
      }
      result.path = (isAudio ? "Music/" : "DCIM/") + "星拾取图/" + name;
      result.name = name;
      result.mime = mime;
      result.size = written;
      result.ok = true;
      return result;
    } catch (Exception error) {
      if (itemUri != null) {
        try { getContentResolver().delete(itemUri, null, null); } catch (Exception ignored) {}
      }
      if (legacyFile != null) {
        try { legacyFile.delete(); } catch (Exception ignored) {}
      }
      result.ok = false;
      result.error = error.getMessage() == null ? "保存失败" : error.getMessage();
      return result;
    } finally {
      if (conn != null) conn.disconnect();
      if (cacheFile != null) cacheFile.delete();
    }
  }

  private String thumbnailData(String uriString, String mime) {
    Bitmap bitmap = null;
    Bitmap scaled = null;
    MediaMetadataRetriever retriever = null;
    try {
      if (uriString == null || uriString.isEmpty()) return "";
      Uri uri = Uri.parse(uriString);
      if (mime != null && mime.startsWith("video/")) {
        retriever = new MediaMetadataRetriever();
        retriever.setDataSource(this, uri);
        bitmap = retriever.getFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC);
      } else {
        ContentResolver resolver = getContentResolver();
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        InputStream probe = resolver.openInputStream(uri);
        BitmapFactory.decodeStream(probe, null, bounds);
        if (probe != null) probe.close();
        int sample = 1;
        int maxSide = Math.max(bounds.outWidth, bounds.outHeight);
        while (maxSide / sample > 720) sample *= 2;
        BitmapFactory.Options options = new BitmapFactory.Options();
        options.inSampleSize = sample;
        InputStream stream = resolver.openInputStream(uri);
        bitmap = BitmapFactory.decodeStream(stream, null, options);
        if (stream != null) stream.close();
      }
      if (bitmap == null) return "";
      int width = bitmap.getWidth();
      int height = bitmap.getHeight();
      int target = 360;
      float ratio = Math.min((float) target / width, (float) target / height);
      if (ratio > 0 && ratio < 1f) {
        scaled = Bitmap.createScaledBitmap(bitmap, Math.max(1, (int) (width * ratio)), Math.max(1, (int) (height * ratio)), true);
      } else {
        scaled = bitmap;
      }
      ByteArrayOutputStream output = new ByteArrayOutputStream();
      scaled.compress(Bitmap.CompressFormat.JPEG, 76, output);
      String encoded = Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP);
      return "data:image/jpeg;base64," + encoded;
    } catch (Exception error) {
      Log.w(TAG, "thumbnail failed: " + error.getMessage());
      return "";
    } finally {
      if (retriever != null) {
        try { retriever.release(); } catch (Exception ignored) {}
      }
      if (scaled != null && scaled != bitmap) scaled.recycle();
      if (bitmap != null) bitmap.recycle();
    }
  }

  private JSONObject fetchUpdate(String id, String urlString, int expectedVersionCode) {
    JSONObject out = new JSONObject();
    HttpURLConnection conn = null;
    File file = new File(new File(getCacheDir(), UPDATE_DIR), UPDATE_FILE);
    try {
      if (!isSafeRemoteUrl(urlString)) throw new IOException("不安全的更新地址");
      URL url = new URL(urlString);
      String host = url.getHost().toLowerCase(Locale.ROOT);
      if (!(host.equals("gitee.com") || host.equals("raw.gitee.com") || host.equals("www.gitee.com"))) {
        throw new IOException("更新包必须来自 Gitee");
      }
      if (!url.getPath().contains("/dingyiyun/Star-Pick/")) throw new IOException("更新包仓库不匹配");
      File dir = file.getParentFile();
      if (dir == null || (!dir.isDirectory() && !dir.mkdirs())) throw new IOException("无法创建更新目录");
      if (file.exists() && !file.delete()) throw new IOException("无法替换更新包");
      conn = (HttpURLConnection) url.openConnection();
      conn.setConnectTimeout(20000);
      conn.setReadTimeout(90000);
      conn.setInstanceFollowRedirects(true);
      conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36");
      conn.connect();
      int status = conn.getResponseCode();
      if (status < 200 || status >= 300) throw new IOException("下载失败 HTTP " + status);
      long total = conn.getContentLengthLong();
      if (total > MAX_UPDATE_BYTES) throw new IOException("更新包过大");
      InputStream input = conn.getInputStream();
      FileOutputStream output = new FileOutputStream(file);
      byte[] buffer = new byte[32768];
      long written = 0;
      int read;
      int lastPercent = -1;
      while ((read = input.read(buffer)) != -1) {
        output.write(buffer, 0, read);
        written += read;
        if (written > MAX_UPDATE_BYTES) throw new IOException("更新包过大");
        if (total > 0) {
          int percent = (int) (written * 100 / total);
          if (percent >= lastPercent + 5) {
            lastPercent = percent;
            progress(id, percent);
          }
        }
      }
      output.flush();
      output.close();
      input.close();

      PackageManager pm = getPackageManager();
      PackageInfo archive = pm.getPackageArchiveInfo(file.getAbsolutePath(), PackageManager.GET_SIGNATURES);
      if (archive == null) throw new IOException("更新包无法解析");
      if (!getPackageName().equals(archive.packageName)) throw new IOException("更新包包名不匹配");
      long archiveCode = Build.VERSION.SDK_INT >= 28 ? archive.getLongVersionCode() : archive.versionCode;
      if (archiveCode <= (Build.VERSION.SDK_INT >= 28
          ? pm.getPackageInfo(getPackageName(), 0).getLongVersionCode()
          : pm.getPackageInfo(getPackageName(), 0).versionCode)) {
        throw new IOException("更新包版本不高于当前版本");
      }
      if (expectedVersionCode > 0 && archiveCode != expectedVersionCode) throw new IOException("更新包版本不匹配");
      PackageInfo current = pm.getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES);
      String currentSig = signatureDigest(current.signatures);
      String archiveSig = signatureDigest(archive.signatures);
      if (currentSig.isEmpty() || !currentSig.equals(archiveSig)) throw new IOException("更新包签名不一致");
      out.put("ok", true);
      out.put("ready", true);
      out.put("bytes", written);
      out.put("versionCode", archiveCode);
      out.put("versionName", archive.versionName);
    } catch (Exception error) {
      try { if (file.exists()) file.delete(); } catch (Exception ignored) {}
      out = fail(error.getMessage());
    } finally {
      if (conn != null) conn.disconnect();
    }
    return out;
  }

  private String signatureDigest(Signature[] signatures) {
    try {
      if (signatures == null || signatures.length == 0) return "";
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      byte[] hash = digest.digest(signatures[0].toByteArray());
      StringBuilder builder = new StringBuilder();
      for (byte b : hash) builder.append(String.format("%02x", b));
      return builder.toString();
    } catch (Exception error) {
      return "";
    }
  }
}
