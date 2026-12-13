package com.xingshiqutu.wyyl;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

/** 平台网页登录：加载官方登录页，用户登录后取回 Cookie。 */
public class LoginActivity extends Activity {
  public static final String EXTRA_URL = "url";
  public static final String EXTRA_TITLE = "title";
  public static final String EXTRA_HOSTS = "hosts";

  /** 手机 / 电脑 / 平板 三套 UA，顺序即切换顺序。 */
  private static final String[] UA_LIST = {
    "Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A.230901.001) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Linux; Android 13; SM-X700 Build/TP1A.220624.014) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
  };
  private static final String[] UA_NAMES = { "手机", "电脑", "平板" };
  private static final int UA_DESKTOP = 1;

  private WebView web;
  private ProgressBar bar;
  private boolean returned;
  private int uaMode = UA_DESKTOP;
  private SharedPreferences uaPrefs;
  private String uaPrefKey;
  private Button uaButton;
  private LinearLayout skin;
  private EditText skinPhone;
  private EditText skinCode;
  private Button skinSend;
  private String loginTitle = "登录";
  private final Handler skinHandler = new Handler();
  private int skinCountdown;
  private boolean skinChecked;
  private boolean isNetease;
  private boolean qrRequested;
  private boolean qrHandled;
  private android.app.Dialog qrDialog;
  private final Handler qrHandler = new Handler(Looper.getMainLooper());

  private int dp(int value) {
    return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics()));
  }

  @Override protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    Intent intent = getIntent();
    String url = intent.getStringExtra(EXTRA_URL);
    String title = intent.getStringExtra(EXTRA_TITLE);
    if (title == null || title.isEmpty()) title = "登录";
    loginTitle = title;

    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setBackgroundColor(0xFFF4F5F7);

    LinearLayout head = new LinearLayout(this);
    head.setOrientation(LinearLayout.HORIZONTAL);
    head.setGravity(Gravity.CENTER_VERTICAL);
    head.setPadding(dp(12), dp(8), dp(8), dp(8));
    head.setBackgroundColor(0xFFFFFFFF);

    Button back = new Button(this);
    back.setText("返回");
    back.setAllCaps(false);
    back.setTextSize(15);
    back.setBackground(null);
    back.setTextColor(0xFF5B6478);
    back.setPadding(dp(12), dp(6), dp(12), dp(6));
    back.setMinWidth(0);
    back.setMinimumWidth(0);
    back.setMinHeight(0);
    back.setMinimumHeight(0);
    back.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) {
        setResult(RESULT_CANCELED);
        finish();
      }
    });
    head.addView(back, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    TextView label = new TextView(this);
    label.setText(title);
    label.setTextSize(17);
    label.setTypeface(Typeface.DEFAULT_BOLD);
    label.setTextColor(0xFF1F2A44);
    LinearLayout.LayoutParams labelParams = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
    labelParams.setMargins(dp(4), 0, dp(8), 0);
    label.setGravity(Gravity.CENTER_VERTICAL);
    head.addView(label, labelParams);

    // 切换 UA：手机 / 电脑 / 平板，记住上次选择，点击后按新 UA 重新加载页面
    uaPrefs = getSharedPreferences("xingshi.login", MODE_PRIVATE);
    uaPrefKey = "ua_" + title;
    // 网易云登录页固定手机 UA（手机页直接手机号+验证码），扫码按钮再临时切电脑版；
    // 其它平台仍按用户上次选择，默认电脑版。
    boolean netease = (url != null && url.indexOf("163.com") >= 0)
        || (title != null && (title.indexOf("网易云") >= 0 || title.indexOf("芸芸") >= 0));
    isNetease = netease;
    int defaultUa = netease ? 0 : UA_DESKTOP;
    uaMode = netease ? 0 : uaPrefs.getInt(uaPrefKey, defaultUa);
    if (uaMode < 0 || uaMode >= UA_LIST.length) uaMode = defaultUa;
    uaButton = new Button(this);
    uaButton.setAllCaps(false);
    uaButton.setTextSize(15);
    uaButton.setBackground(null);
    uaButton.setTextColor(0xFF5B6478);
    uaButton.setPadding(dp(12), dp(6), dp(12), dp(6));
    uaButton.setMinWidth(0);
    uaButton.setMinimumWidth(0);
    uaButton.setMinHeight(0);
    uaButton.setMinimumHeight(0);
    renderUaButton();
    uaButton.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) {
        switchUa();
      }
    });
    LinearLayout.LayoutParams uaParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    uaParams.setMargins(0, 0, dp(4), 0);
    head.addView(uaButton, uaParams);

    Button done = new Button(this);
    done.setText("完成");
    done.setAllCaps(false);
    done.setTextSize(15);
    done.setTextColor(0xFFFFFFFF);
    GradientDrawable doneBg = new GradientDrawable();
    doneBg.setColor(0xFF1F3A8A);
    doneBg.setCornerRadius(dp(10));
    done.setBackground(doneBg);
    done.setPadding(dp(16), dp(8), dp(16), dp(8));
    done.setMinWidth(0);
    done.setMinimumWidth(0);
    done.setMinHeight(0);
    done.setMinimumHeight(0);
    done.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) {
        collectCookies();
      }
    });
    LinearLayout.LayoutParams doneParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    doneParams.setMargins(0, 0, dp(4), 0);
    head.addView(done, doneParams);
    root.addView(head, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
    bar.setMax(100);
    bar.setProgress(0);
    bar.setVisibility(View.GONE);
    LinearLayout.LayoutParams barParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(2));
    root.addView(bar, barParams);

    web = new WebView(this);
    WebSettings settings = web.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setDatabaseEnabled(true);
    settings.setLoadWithOverviewMode(true);
    settings.setUseWideViewPort(true);
    // 登录页允许双指缩放，方便把验证码输入框放大看清
    settings.setSupportZoom(true);
    settings.setBuiltInZoomControls(true);
    settings.setDisplayZoomControls(false);
    settings.setTextZoom(100);
    settings.setSupportMultipleWindows(false);
    settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    // 按当前 UA 模式加载：手机版入口常藏在 App 里，电脑版能扫码/输密码
    settings.setUserAgentString(UA_LIST[uaMode]);
    CookieManager cookies = CookieManager.getInstance();
    cookies.setAcceptCookie(true);
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
      cookies.setAcceptThirdPartyCookies(web, true);
    }
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onProgressChanged(WebView view, int progress) {
        if (bar == null) return;
        bar.setProgress(progress);
        bar.setVisibility(progress >= 100 ? View.GONE : View.VISIBLE);
      }
    });
    web.addJavascriptInterface(new QrBridge(), "__xsLoginNative");
    web.setWebViewClient(new WebViewClient() {
      @Override public void onPageFinished(WebView view, String pageUrl) {
        try { view.evaluateJavascript(JS_ZOOM_ENABLE, null); } catch (Exception ignored) { }
        injectLoginBridge(0);
      }
    });
    FrameLayout stage = new FrameLayout(this);
    stage.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    buildSkin(stage);
    root.addView(stage, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

    setContentView(root);
    if (url != null && !url.isEmpty()) web.loadUrl(url);
  }


  /** 打开页面缩放：部分平台把 viewport 锁成 user-scalable=no，这里改回来。 */
  private static final String JS_ZOOM_ENABLE =
      "(function(){try{var m=document.querySelector('meta[name=viewport]');" +
      "if(!m){m=document.createElement('meta');m.setAttribute('name','viewport');document.head.appendChild(m);}" +
      "m.setAttribute('content','width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes');" +
      "document.documentElement.style.touchAction='pan-x pan-y pinch-zoom';}catch(e){}})();";

  /** 页内登录桥：把手机号/验证码写进网页表单，并触发获取验证码与登录按钮。 */
  private static final String JS_LOGIN_BRIDGE =
    "(function(){if(window.__xsLogin)return 'ready';" +
    "function q(a){for(var i=0;i<a.length;i++){var e=document.querySelector(a[i]);if(e)return e}return null}" +
    "function phone(){return q(['input[type=tel]','input[placeholder*=\"手机\"]','input[placeholder*=\"手机号\"]','input[placeholder*=\"账号\"]','input[name*=\"phone\"]','input[name*=\"mobile\"]','input[name*=\"username\"]'])}" +
    "function code(){return q(['input[placeholder*=\"验证码\"]','input[name*=\"code\"]','input[placeholder*=\"密码\"]','input[type=password]'])}" +
    "function setv(el,v){try{var d=Object.getOwnPropertyDescriptor(el.__proto__,'value');if(d&&d.set)d.set.call(el,v);else el.value=v}catch(e){el.value=v}" +
    "el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}" +
    "function clickt(arr){var all=document.querySelectorAll('button,a,span,div');for(var i=0;i<all.length;i++){var t=(all[i].innerText||'').trim();if(!t||t.length>12)continue;for(var j=0;j<arr.length;j++){if(t.indexOf(arr[j])>=0){try{all[i].click();return true}catch(e){}}}}return false}" +
    "window.__xsLogin={probe:function(){return (phone()&&code())?'1':'0'},openPhone:function(){var go=function(){clickt(['手机号登录','手机登录','手机号登录/注册'])};clickt(['我已阅读并同意','已阅读并同意','服务条款']);setTimeout(function(){clickt(['同意并继续','同意并登录'])},400);setTimeout(go,1200);setTimeout(function(){clickt(['同意并继续'])},1900);setTimeout(go,2600);return '1'},fill:function(p,c){var a=phone(),b=code();if(a&&p)setv(a,p);if(b&&c)setv(b,c);return (a?1:0)+(b?1:0)},send:function(){return clickt(['获取验证码','发送验证码','获取短信验证码'])?'1':'0'},submit:function(){return clickt(['登录','立即登录'])?'1':'0'},switchQr:function(){return clickt(['扫码登录','二维码登录','扫码'])?'1':'0'}};" +
    "return 'init'})()";

  private void injectLoginBridge(final int attempt) {
    if (web == null) return;
    if (isNetease) {
      if (skin != null) skin.setVisibility(View.GONE);
      return;
    }
    web.evaluateJavascript(JS_LOGIN_BRIDGE + "; window.__xsLogin ? window.__xsLogin.probe() : '0'", new android.webkit.ValueCallback<String>() {
      @Override public void onReceiveValue(String value) {
        final boolean ready = value != null && value.indexOf("1") >= 0;
        skinChecked = true;
        if (ready) {
          if (skin != null) skin.setVisibility(View.VISIBLE);
          return;
        }
        if (attempt < 6) {
          // 网易云要依次点「同意」和「手机号登录」，分几次探。
          callJs(JS_LOGIN_BRIDGE + "; window.__xsLogin ? window.__xsLogin.openPhone() : '0'", null);
          if (attempt == 0 && skinSend != null) skinSend.setText("获取验证码");
          skinHandler.postDelayed(new Runnable() {
            @Override public void run() { injectLoginBridge(attempt + 1); }
          }, 1800);
        } else if (skin != null) {
          skin.setVisibility(View.GONE);
        }
      }
    });
  }

  private void callJs(String expression, android.webkit.ValueCallback<String> callback) {
    if (web == null) { if (callback != null) callback.onReceiveValue("0"); return; }
    try { web.evaluateJavascript(expression, callback); } catch (Exception e) { if (callback != null) callback.onReceiveValue("0"); }
  }


  /** 网易云等平台用扫码登录：网页自带二维码，这里只做引导与入口。 */
  private void buildQrSkin(FrameLayout stage) {
    skin = new LinearLayout(this);
    skin.setOrientation(LinearLayout.VERTICAL);
    skin.setBackgroundColor(0xFFFFFFFF);
    skin.setPadding(dp(24), dp(28), dp(24), dp(24));
    skin.setVisibility(View.GONE);

    TextView heading = new TextView(this);
    heading.setText("扫码登录" + (loginTitle.isEmpty() ? "" : " · " + loginTitle));
    heading.setTextSize(22);
    heading.setTypeface(Typeface.DEFAULT_BOLD);
    heading.setTextColor(0xFF14202E);
    skin.addView(heading, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    TextView hint = new TextView(this);
    hint.setText("点下面按钮，网页会切到电脑版并显示二维码，用对应音乐 App 扫一扫即可登录；也可以直接用网页登录。");
    hint.setTextSize(13);
    hint.setTextColor(0xFF6B7486);
    hint.setLineSpacing(dp(3), 1f);
    LinearLayout.LayoutParams hintParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    hintParams.setMargins(0, dp(8), 0, dp(22));
    skin.addView(hint, hintParams);

    Button showQr = new Button(this);
    showQr.setAllCaps(false);
    showQr.setText("显示网页二维码");
    showQr.setTextSize(16);
    showQr.setTextColor(0xFFFFFFFF);
    GradientDrawable qrBg = new GradientDrawable();
    qrBg.setColor(0xFF1F3A8A);
    qrBg.setCornerRadius(dp(10));
    showQr.setBackground(qrBg);
    showQr.setPadding(0, dp(12), 0, dp(12));
    showQr.setMinHeight(0);
    showQr.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) {
        qrRequested = true;
        skin.setVisibility(View.GONE);
        // 手机版登录页没有二维码入口，切到电脑版才会出现扫码登录页。
        uaMode = UA_DESKTOP;
        if (!isNetease && uaPrefs != null && uaPrefKey != null) {
          uaPrefs.edit().putInt(uaPrefKey, UA_DESKTOP).apply();
        }
        renderUaButton();
        if (web != null) {
          web.getSettings().setUserAgentString(UA_LIST[uaMode]);
          web.reload();
        }
      }
    });
    skin.addView(showQr, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    Button webMode = new Button(this);
    webMode.setAllCaps(false);
    webMode.setText("网页自行登录");
    webMode.setTextSize(15);
    webMode.setTextColor(0xFF1F3A8A);
    GradientDrawable webBg = new GradientDrawable();
    webBg.setColor(0x00000000);
    webBg.setStroke(dp(1), 0x331F3A8A);
    webBg.setCornerRadius(dp(10));
    webMode.setBackground(webBg);
    webMode.setPadding(0, dp(12), 0, dp(12));
    webMode.setMinHeight(0);
    LinearLayout.LayoutParams webParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    webParams.setMargins(0, dp(12), 0, 0);
    webMode.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { skin.setVisibility(View.GONE); }
    });
    skin.addView(webMode, webParams);

    TextView tip = new TextView(this);
    tip.setText("扫码后网页会自动跳到已登录状态，再点右上角「完成」");
    tip.setTextSize(12);
    tip.setTextColor(0xFF8A93A5);
    tip.setGravity(Gravity.CENTER);
    tip.setPadding(0, dp(12), 0, 0);
    skin.addView(tip, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    stage.addView(skin, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
  }

  private void buildSkin(FrameLayout stage) {
    if (isNetease) { buildQrSkin(stage); return; }
    skin = new LinearLayout(this);
    skin.setOrientation(LinearLayout.VERTICAL);
    skin.setBackgroundColor(0xFFFFFFFF);
    skin.setPadding(dp(24), dp(28), dp(24), dp(24));
    skin.setVisibility(View.GONE);

    TextView heading = new TextView(this);
    heading.setText("登录" + loginTitle);
    heading.setTextSize(22);
    heading.setTypeface(Typeface.DEFAULT_BOLD);
    heading.setTextColor(0xFF14202E);
    skin.addView(heading, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    TextView hint = new TextView(this);
    hint.setText("手机号登录，验证码会发送到你的手机");
    hint.setTextSize(13);
    hint.setTextColor(0xFF6B7486);
    LinearLayout.LayoutParams hintParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    hintParams.setMargins(0, dp(6), 0, dp(20));
    skin.addView(hint, hintParams);

    skinPhone = new EditText(this);
    skinPhone.setHint("手机号");
    skinPhone.setTextSize(16);
    skinPhone.setSingleLine(true);
    skinPhone.setInputType(android.text.InputType.TYPE_CLASS_PHONE);
    skinPhone.setBackground(fieldBg());
    skinPhone.setPadding(dp(14), dp(12), dp(14), dp(12));
    LinearLayout.LayoutParams phoneParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    phoneParams.setMargins(0, 0, 0, dp(12));
    skin.addView(skinPhone, phoneParams);

    LinearLayout codeRow = new LinearLayout(this);
    codeRow.setOrientation(LinearLayout.HORIZONTAL);
    codeRow.setGravity(Gravity.CENTER_VERTICAL);
    skinCode = new EditText(this);
    skinCode.setHint("验证码");
    skinCode.setTextSize(16);
    skinCode.setSingleLine(true);
    skinCode.setInputType(android.text.InputType.TYPE_CLASS_NUMBER);
    skinCode.setBackground(fieldBg());
    skinCode.setPadding(dp(14), dp(12), dp(14), dp(12));
    LinearLayout.LayoutParams codeParams = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
    codeParams.setMargins(0, 0, dp(10), 0);
    codeRow.addView(skinCode, codeParams);

    skinSend = new Button(this);
    skinSend.setAllCaps(false);
    skinSend.setText("获取验证码");
    skinSend.setTextSize(14);
    skinSend.setTextColor(0xFF1F3A8A);
    skinSend.setBackground(fieldBg());
    skinSend.setPadding(dp(12), dp(10), dp(12), dp(10));
    skinSend.setMinWidth(0);
    skinSend.setMinHeight(0);
    skinSend.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { sendCodeFromSkin(); }
    });
    codeRow.addView(skinSend, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    LinearLayout.LayoutParams rowParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    rowParams.setMargins(0, 0, 0, dp(18));
    skin.addView(codeRow, rowParams);

    Button submit = new Button(this);
    submit.setAllCaps(false);
    submit.setText("登录");
    submit.setTextSize(16);
    submit.setTextColor(0xFFFFFFFF);
    GradientDrawable submitBg = new GradientDrawable();
    submitBg.setColor(0xFF1F3A8A);
    submitBg.setCornerRadius(dp(10));
    submit.setBackground(submitBg);
    submit.setPadding(0, dp(12), 0, dp(12));
    submit.setMinHeight(0);
    submit.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { submitSkinLogin(); }
    });
    skin.addView(submit, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    Button webMode = new Button(this);
    webMode.setAllCaps(false);
    webMode.setText("网页自行登录");
    webMode.setTextSize(15);
    webMode.setTextColor(0xFF1F3A8A);
    GradientDrawable webBg = new GradientDrawable();
    webBg.setColor(0x00000000);
    webBg.setStroke(dp(1), 0x331F3A8A);
    webBg.setCornerRadius(dp(10));
    webMode.setBackground(webBg);
    webMode.setPadding(0, dp(12), 0, dp(12));
    webMode.setMinHeight(0);
    LinearLayout.LayoutParams webParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    webParams.setMargins(0, dp(12), 0, 0);
    webMode.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { skin.setVisibility(View.GONE); }
    });
    skin.addView(webMode, webParams);

    TextView tip = new TextView(this);
    tip.setText("网页登录更适合扫码或第三方账号");
    tip.setTextSize(12);
    tip.setTextColor(0xFF8A93A5);
    tip.setGravity(Gravity.CENTER);
    tip.setPadding(0, dp(10), 0, 0);
    skin.addView(tip, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    stage.addView(skin, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
  }

  private GradientDrawable fieldBg() {
    GradientDrawable bg = new GradientDrawable();
    bg.setColor(0xFFF2F4F8);
    bg.setCornerRadius(dp(10));
    return bg;
  }

  private void sendCodeFromSkin() {
    final String phone = skinPhone == null ? "" : skinPhone.getText().toString().trim();
    if (phone.length() < 6) { android.widget.Toast.makeText(this, "请先填手机号", android.widget.Toast.LENGTH_SHORT).show(); return; }
    callJs("(function(){var b=window.__xsLogin;if(!b)return '0';b.fill('" + phone.replace("'", "") + "','');return b.send()})()", new android.webkit.ValueCallback<String>() {
      @Override public void onReceiveValue(String value) {
        if (value != null && value.indexOf("1") >= 0) startSendCountdown();
        else android.widget.Toast.makeText(LoginActivity.this, "网页暂不支持自动发送，请点「改用网页登录」", android.widget.Toast.LENGTH_SHORT).show();
      }
    });
  }

  private void startSendCountdown() {
    skinCountdown = 60;
    if (skinSend != null) skinSend.setEnabled(false);
    skinHandler.post(new Runnable() {
      @Override public void run() {
        if (skinSend == null) return;
        if (skinCountdown <= 0) { skinSend.setText("获取验证码"); skinSend.setEnabled(true); return; }
        skinSend.setText(skinCountdown + "s");
        skinCountdown -= 1;
        skinHandler.postDelayed(this, 1000);
      }
    });
  }

  private void submitSkinLogin() {
    String phone = skinPhone == null ? "" : skinPhone.getText().toString().trim();
    String code = skinCode == null ? "" : skinCode.getText().toString().trim();
    if (phone.length() < 6 || code.isEmpty()) {
      android.widget.Toast.makeText(this, "请填手机号和验证码", android.widget.Toast.LENGTH_SHORT).show();
      return;
    }
    callJs("(function(){var b=window.__xsLogin;if(!b)return '0';b.fill('" + phone.replace("'", "") + "','" + code.replace("'", "") + "');return b.submit()})()", new android.webkit.ValueCallback<String>() {
      @Override public void onReceiveValue(String value) {
        if (value != null && value.indexOf("1") >= 0) android.widget.Toast.makeText(LoginActivity.this, "已提交登录，成功后点右上角「完成」", android.widget.Toast.LENGTH_LONG).show();
        else android.widget.Toast.makeText(LoginActivity.this, "网页登录按钮没找到，请点「改用网页登录」", android.widget.Toast.LENGTH_SHORT).show();
      }
    });
  }


  /** 网页把二维码图片（data: 或 http 地址）回传进来，原生弹窗展示。 */
  public class QrBridge {
    @android.webkit.JavascriptInterface
    public void qr(final String data, final String tip) {
      runOnUiThread(new Runnable() {
        @Override public void run() { showQrDialog(data, tip); }
      });
    }

    @android.webkit.JavascriptInterface
    public void none() {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          if (isNetease && !qrHandled && skin != null && !qrRequested) skin.setVisibility(View.VISIBLE);
        }
      });
    }
  }

  private static final String JS_QR_SCAN =
    "(function(){if(window.__xsQrSent)return '0';" +
    "var named=[],cands=[];" +
    "function ok(w,h){return w>=90&&h>=90&&w<620&&h<620&&Math.abs(w-h)<60}" +
    "document.querySelectorAll('img').forEach(function(im){var s=im.currentSrc||im.src;if(!s)return;var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!ok(w,h))return;if(/qr|code|login/i.test(s))named.push(s);else cands.push(s)});" +
    "document.querySelectorAll('canvas').forEach(function(c){try{if(!ok(c.width,c.height))return;cands.push(c.toDataURL('image/png'))}catch(e){}});" +
    "if(!named.length){document.querySelectorAll('*').forEach(function(el){var bg=getComputedStyle(el).backgroundImage;if(bg&&bg.indexOf('url(')===0){var u=bg.slice(5,-2);if(/qr|code|login/i.test(u))named.push(u)}})}" +
    "var pick=named[0]||cands[0]||'';" +
    "if(!pick){try{window.__xsLoginNative.none()}catch(e){};return '0'}" +
    "window.__xsQrSent=1;try{window.__xsLoginNative.qr(pick,'')}catch(e){};return '1'})()";

  
  private void showQrDialog(String data, String tip) {
    if (data == null || data.isEmpty() || qrHandled || isFinishing()) return;
    final String payload = data.trim();
    new Thread(new Runnable() {
      @Override public void run() {
        android.graphics.Bitmap bitmap = decodeQr(payload);
        if (bitmap == null) return;
        runOnUiThread(new Runnable() {
          @Override public void run() { buildQrDialog(bitmap); }
        });
      }
    }, "xingshi-login-qr").start();
  }

  private android.graphics.Bitmap decodeQr(String payload) {
    try {
      if (payload.startsWith("data:image")) {
        int comma = payload.indexOf(',');
        if (comma < 0) return null;
        byte[] bytes = android.util.Base64.decode(payload.substring(comma + 1), android.util.Base64.DEFAULT);
        return android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
      }
      java.net.URL url = new java.net.URL(payload);
      java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
      conn.setConnectTimeout(6000);
      conn.setReadTimeout(6000);
      conn.setRequestProperty("User-Agent", UA_LIST[uaMode]);
      java.io.InputStream in = conn.getInputStream();
      android.graphics.Bitmap bmp = android.graphics.BitmapFactory.decodeStream(in);
      in.close();
      conn.disconnect();
      return bmp;
    } catch (Exception error) {
      return null;
    }
  }

  private void buildQrDialog(android.graphics.Bitmap bitmap) {
    if (qrHandled || isFinishing()) return;
    qrHandled = true;
    final android.app.Dialog dialog = new android.app.Dialog(this);
    dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);

    LinearLayout card = new LinearLayout(this);
    card.setOrientation(LinearLayout.VERTICAL);
    card.setPadding(dp(20), dp(18), dp(20), dp(16));
    GradientDrawable cardBg = new GradientDrawable();
    cardBg.setColor(0xFFFFFFFF);
    cardBg.setCornerRadius(dp(16));
    card.setBackground(cardBg);

    LinearLayout head = new LinearLayout(this);
    head.setOrientation(LinearLayout.HORIZONTAL);
    head.setGravity(Gravity.CENTER_VERTICAL);
    TextView title = new TextView(this);
    title.setText("扫码登录" + (loginTitle.isEmpty() ? "" : " · " + loginTitle));
    title.setTextSize(18);
    title.setTextColor(0xFF14202E);
    title.setTypeface(Typeface.DEFAULT_BOLD);
    head.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
    TextView close = new TextView(this);
    close.setText("×");
    close.setTextSize(22);
    close.setTextColor(0xFF6B7486);
    close.setGravity(Gravity.CENTER);
    close.setPadding(dp(8), 0, dp(2), 0);
    close.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { dialog.dismiss(); }
    });
    head.addView(close, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    card.addView(head, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

    ImageView qr = new ImageView(this);
    qr.setImageBitmap(bitmap);
    qr.setScaleType(ImageView.ScaleType.FIT_CENTER);
    LinearLayout.LayoutParams qrParams = new LinearLayout.LayoutParams(dp(210), dp(210));
    qrParams.topMargin = dp(14);
    qrParams.gravity = Gravity.CENTER_HORIZONTAL;
    card.addView(qr, qrParams);

    TextView hint = new TextView(this);
    hint.setText("用对应音乐 App 扫一扫，登录后点右上角「完成」");
    hint.setTextSize(13);
    hint.setTextColor(0xFF787C84);
    hint.setGravity(Gravity.CENTER);
    LinearLayout.LayoutParams hintParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    hintParams.topMargin = dp(10);
    card.addView(hint, hintParams);

    LinearLayout actions = new LinearLayout(this);
    actions.setOrientation(LinearLayout.HORIZONTAL);
    LinearLayout.LayoutParams actionsParams = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    actionsParams.topMargin = dp(18);

    Button webMode = new Button(this);
    webMode.setAllCaps(false);
    webMode.setText("网页自行登录");
    webMode.setTextSize(14);
    webMode.setTextColor(0xFF1F3A8A);
    GradientDrawable webBg = new GradientDrawable();
    webBg.setColor(0xFFF0F2F5);
    webBg.setCornerRadius(dp(10));
    webMode.setBackground(webBg);
    webMode.setMinHeight(0);
    webMode.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { dialog.dismiss(); }
    });
    LinearLayout.LayoutParams webParams = new LinearLayout.LayoutParams(0, dp(44), 1f);
    actions.addView(webMode, webParams);

    Button complete = new Button(this);
    complete.setAllCaps(false);
    complete.setText("我知道了");
    complete.setTextSize(14);
    complete.setTextColor(0xFFFFFFFF);
    GradientDrawable doneBg = new GradientDrawable();
    doneBg.setColor(0xFF022161);
    doneBg.setCornerRadius(dp(10));
    complete.setBackground(doneBg);
    complete.setMinHeight(0);
    complete.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View view) { dialog.dismiss(); }
    });
    LinearLayout.LayoutParams doneParams = new LinearLayout.LayoutParams(0, dp(44), 1f);
    doneParams.leftMargin = dp(10);
    actions.addView(complete, doneParams);
    card.addView(actions, actionsParams);

    dialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener() {
      @Override public void onDismiss(android.content.DialogInterface d) { qrDialog = null; }
    });
    dialog.setContentView(card);
    android.view.Window window = dialog.getWindow();
    if (window != null) {
      window.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT));
      android.view.WindowManager.LayoutParams lp = window.getAttributes();
      lp.width = Math.min(getResources().getDisplayMetrics().widthPixels - dp(48), dp(340));
      lp.height = android.view.WindowManager.LayoutParams.WRAP_CONTENT;
      window.setAttributes(lp);
    }
    dialog.show();
    qrDialog = dialog;
  }

  private void renderUaButton() {
    if (uaButton == null) return;
    String next = UA_NAMES[(uaMode + 1) % UA_NAMES.length];
    uaButton.setText("切到" + next);
    uaButton.setContentDescription("当前" + UA_NAMES[uaMode] + "版页面，点按切换到" + next);
  }

  private void switchUa() {
    uaMode = (uaMode + 1) % UA_LIST.length;
    if (uaPrefs != null && uaPrefKey != null) uaPrefs.edit().putInt(uaPrefKey, uaMode).apply();
    renderUaButton();
    if (web != null) {
      web.getSettings().setUserAgentString(UA_LIST[uaMode]);
      web.reload();
    }
  }

  private void collectCookies() {
    if (returned) return;
    returned = true;
    JSONObject out = new JSONObject();
    try {
      CookieManager manager = CookieManager.getInstance();
      String raw = getIntent().getStringExtra(EXTRA_HOSTS);
      JSONArray hosts = new JSONArray(raw == null || raw.isEmpty() ? "[]" : raw);
      for (int i = 0; i < hosts.length(); i += 1) {
        String host = hosts.optString(i, "");
        if (host.isEmpty()) continue;
        String value = manager.getCookie("https://" + host);
        if (value != null && !value.trim().isEmpty()) out.put(host, value);
      }
      manager.flush();
    } catch (Exception ignored) { }
    Intent data = new Intent();
    data.putExtra("cookies", out.toString());
    setResult(RESULT_OK, data);
    finish();
  }

  @Override public void onBackPressed() {
    if (web != null && web.canGoBack()) {
      web.goBack();
      return;
    }
    if (returned) {
      super.onBackPressed();
      return;
    }
    setResult(RESULT_CANCELED);
    finish();
  }

  @Override protected void onDestroy() {
    try {
      if (web != null) {
        web.stopLoading();
        web.destroy();
      }
    } catch (Exception ignored) { }
    super.onDestroy();
  }
}
