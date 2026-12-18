package com.xingshiqutu.wyyl;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.DownloadListener;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public class BrowserActivity extends Activity {
    private static final String[][] VIDEO_TARGETS = {
        {"douyin.com", "com.ss.android.ugc.aweme"},
        {"douyin.com", "com.ss.android.ugc.aweme.lite"},
        {"iesdouyin.com", "com.ss.android.ugc.aweme"},
        {"kuaishou.com", "com.smile.gifmaker"},
        {"kuaishou.com", "com.kuaishou.nebula"},
        {"gifshow.com", "com.smile.gifmaker"},
        {"bilibili.com", "tv.danmaku.bili"},
        {"bilibili.com", "com.bilibili.app.in"},
        {"b23.tv", "tv.danmaku.bili"},
        {"b23.tv", "com.bilibili.app.in"},
        {"xiaohongshu.com", "com.xingin.xhs"},
        {"xhslink.com", "com.xingin.xhs"},
        {"weibo.com", "com.sina.weibo"},
        {"weibo.cn", "com.sina.weibo"},
        {"ixigua.com", "com.ss.android.article.video"}
    };
    private static final String PREFS_NAME = "browser_guard";
    private static final String PREF_BLOCK_DOWNLOADS = "block_downloads";
    private static final String PREF_BLOCKED_PAGE = "blocked_download_page";
    private static final String PREF_AD_REWARD_PENDING = "ad_reward_pending";
    private static final long AD_TOTAL_MS = 28000L;
    private static final long AD_REWARD_MS = 20000L;
    private static final long AD_IDLE_MS = 5000L;
    private static final long AD_TICK_MS = 200L;
    // 企业微信域名：App 内无法真正跳转微信/企业微信，命中后停在当前页并弹出官方群聊二维码
    private static final String WECHAT_WORK_HOST = "work.weixin.qq.com";
    private static final String FEISHU_HIDE_HEADER_JS =
        "(function(){"
        + "var id='__xingshi_feishu_header_hidden';"
        + "var css='.navigation-bar-wrapper,.navigation-bar.navigation-bar__suite,"
        + ".navigation-bar__suite,.navigation-bar-suite-header-v2,.suite-nav-bar,"
        + ".suite-header,.docx-header,.wiki-header,.docs-header,.lark-header,"
        + "[data-testid=\"suite-nav-bar\"]{display:none!important;height:0!important;"
        + "min-height:0!important;visibility:hidden!important;}';"
        + "var apply=function(){var old=document.getElementById(id);if(old)old.remove();"
        + "var s=document.createElement('style');s.id=id;s.type='text/css';s.appendChild(document.createTextNode(css));"
        + "(document.head||document.documentElement).appendChild(s);"
        + "var list=document.querySelectorAll('.navigation-bar-wrapper,.navigation-bar.navigation-bar__suite,"
        + ".navigation-bar__suite,.navigation-bar-suite-header-v2');"
        + "for(var i=0;i<list.length;i++){list[i].style.setProperty('display','none','important');"
        + "list[i].style.setProperty('visibility','hidden','important');}};"
        + "apply();setInterval(apply,1200);"
        + "})();";
    private WebView webView;
    private ProgressBar progress;
    private TextView titleView;
    private SharedPreferences prefs;
    private AlertDialog downloadDialog;
    private android.app.Dialog groupDialog;
    private String currentPageUrl;
    private FrameLayout loadingOverlay;
    private static final int REQUEST_FILE_CHOOSER = 4201;
    private ValueCallback<Uri[]> filePathCallback;

    private boolean adRewardMode;
    private boolean adTimerStarted;
    private boolean adRewardGranted;
    private boolean adPaused;
    private long adRemainingMs = AD_TOTAL_MS;
    private long adLastTickAt;
    private long adLastInteractionAt;
    private TextView adTimerView;
    private FrameLayout adIdleOverlay;
    private boolean adIdleShown;
    private long adOverlayTouchStartAt;
    private float adOverlayTouchStartX;
    private float adOverlayTouchStartY;
    private boolean adOverlayMoved;
    private long adResumeAt;
    private Handler adHandler;
    private final Runnable adTick = new Runnable() {
        @Override public void run() {
            if (!adRewardMode || !adTimerStarted || adPaused) {
                adLastTickAt = SystemClock.uptimeMillis();
                scheduleAdTick();
                return;
            }
            long nowMs = SystemClock.uptimeMillis();
            long delta = nowMs - adLastTickAt;
            adLastTickAt = nowMs;
            if (delta < 0) delta = 0;
            boolean waiting = adResumeAt > 0 && nowMs < adResumeAt;
            boolean idle = adLastInteractionAt > 0 && nowMs - adLastInteractionAt > AD_IDLE_MS;
            if (!idle && !waiting) {
                adRemainingMs = Math.max(0L, adRemainingMs - delta);
            } else if (idle && !adRewardGranted) {
                showAdIdlePrompt(true);
            }
            long elapsed = AD_TOTAL_MS - adRemainingMs;
            if (!adRewardGranted && elapsed >= AD_REWARD_MS) {
                grantAdReward();
            }
            updateAdTimerText();
            if (adRemainingMs > 0L) scheduleAdTick();
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        int statusBar = 0;
        int resId = getResources().getIdentifier("status_bar_height", "dimen", "android");
        if (resId > 0) statusBar = getResources().getDimensionPixelSize(resId);
        android.view.Window window = getWindow();
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.setStatusBarColor(Color.TRANSPARENT);
        if (android.os.Build.VERSION.SDK_INT >= 23) {
            window.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
        String url = getIntent().getStringExtra("url");
        if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) {
            finish();
            return;
        }
        adRewardMode = getIntent().getBooleanExtra("ad_reward", false);
        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        currentPageUrl = url;
        if (isWechatWorkUrl(url)) {
            FrameLayout blank = new FrameLayout(this);
            blank.setBackgroundColor(Color.rgb(245, 245, 245));
            setContentView(blank);
            showGroupChatDialog();
            return;
        }
        String blockedPage = prefs.getString(PREF_BLOCKED_PAGE, "");
        if (blockedPage.length() > 0 && blockedPage.equals(url)) {
            Toast.makeText(this, "该页面已被拒绝访问", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }
        if (openInVideoApp(url)) {
            finish();
            return;
        }

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(245, 245, 245));
        root.setPadding(0, statusBar, 0, 0);

        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(4), 0, dp(12), 0);
        bar.setBackgroundColor(Color.rgb(245, 245, 245));

        TextView back = new TextView(this);
        back.setText("‹");
        back.setTextSize(30);
        back.setGravity(Gravity.CENTER);
        back.setTextColor(Color.rgb(2, 33, 97));
        back.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                if (adRewardMode) { finish(); return; }
                if (webView != null && webView.canGoBack()) webView.goBack();
                else finish();
            }
        });
        bar.addView(back, new LinearLayout.LayoutParams(dp(44), dp(48)));

        titleView = new TextView(this);
        titleView.setText("星拾浏览器");
        titleView.setTextSize(16);
        titleView.setTextColor(Color.rgb(20, 28, 38));
        titleView.setSingleLine(true);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(0, dp(48), 1f);
        titleView.setGravity(Gravity.CENTER_VERTICAL);
        bar.addView(titleView, titleParams);

        TextView close = new TextView(this);
        close.setText("关闭");
        close.setTextSize(14);
        close.setTextColor(Color.rgb(2, 33, 97));
        close.setGravity(Gravity.CENTER);
        close.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { finish(); }
        });
        bar.addView(close, new LinearLayout.LayoutParams(dp(52), dp(48)));
        root.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(48)));

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(Color.rgb(2, 33, 97)));
        progress.setProgressBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(225, 227, 232)));
        root.addView(progress, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(2)));

        FrameLayout holder = new FrameLayout(this);
        webView = new WebView(this);
        loadingOverlay = buildLoadingOverlay();
        holder.addView(loadingOverlay, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        webView.setVisibility(View.INVISIBLE);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, String requestUrl) {
                return handleNavigatingUrl(requestUrl);
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleNavigatingUrl(request.getUrl() == null ? null : request.getUrl().toString());
            }

            @Override public void onPageStarted(WebView view, String pageUrl, android.graphics.Bitmap favicon) {
                if (isWechatWorkUrl(pageUrl)) {
                    view.stopLoading();
                    showGroupChatDialog();
                    return;
                }
                if (pageUrl != null && !pageUrl.equals("about:blank")) currentPageUrl = pageUrl;
                showPageLoading(true);
            }

            @Override public void onPageFinished(WebView view, String pageUrl) {
                String title = view.getTitle();
                if (title != null && title.trim().length() > 0 && !"about:blank".equals(title)) {
                    titleView.setText(title.trim());
                } else {
                    titleView.setText("星拾浏览器");
                }
                applyFeishuHeaderGuard(currentPageUrl);
                scheduleFeishuHeaderGuard(1200);
                scheduleFeishuHeaderGuard(3500);
                revealLoadedPage(currentPageUrl, isFeishuHost(currentPageUrl) ? 380 : 120);
                if (adRewardMode && !adTimerStarted) startAdTimer();
            }

            @Override public void onPageCommitVisible(WebView view, String pageUrl) {
                applyFeishuHeaderGuard(pageUrl);
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                // 主框架加载失败时保留浏览器与错误页，不再直接退出。
                if (request != null && request.isForMainFrame()) {
                    showPageLoading(false);
                    Toast.makeText(BrowserActivity.this, "页面加载失败，可点返回或关闭", Toast.LENGTH_SHORT).show();
                }
            }

            @Override public void onReceivedSslError(WebView view, android.webkit.SslErrorHandler handler, SslError error) {
                handler.cancel();
                showPageLoading(false);
                Toast.makeText(BrowserActivity.this, "证书校验失败，已阻止访问", Toast.LENGTH_SHORT).show();
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request,
                    android.webkit.WebResourceResponse errorResponse) {
                // 4xx/5xx 交给网页自己展示，保留导航栏让用户可以返回或关闭。
                if (request != null && request.isForMainFrame()) showPageLoading(false);
            }
        });
        webView.setDownloadListener(new DownloadListener() {
            @Override public void onDownloadStart(String url, String userAgent, String contentDisposition,
                    String mimeType, long contentLength) {
                handleDownloadAttempt();
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int newProgress) {
                progress.setProgress(newProgress);
                progress.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
            }

            @Override public boolean onShowFileChooser(WebView view,
                    ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                    filePathCallback = null;
                }
                filePathCallback = callback;
                Intent intent = buildFileChooserIntent(params);
                try {
                    startActivityForResult(Intent.createChooser(intent, "选择文件"), REQUEST_FILE_CHOOSER);
                    return true;
                } catch (ActivityNotFoundException e) {
                    filePathCallback = null;
                    if (callback != null) callback.onReceiveValue(null);
                    Toast.makeText(BrowserActivity.this, "没有可用的文件选择器", Toast.LENGTH_SHORT).show();
                    return false;
                }
            }
        });
        holder.addView(webView, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        loadingOverlay.bringToFront();
        if (adRewardMode) {
            attachAdTimerView(holder);
            attachAdIdleOverlay(holder);
            webView.setOnTouchListener(new View.OnTouchListener() {
                @Override public boolean onTouch(View v, MotionEvent event) {
                    recordAdInteraction();
                    return false;
                }
            });
        }
        root.addView(holder, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        setContentView(root);
        webView.loadUrl(url);
        scheduleFeishuHeaderGuard(1200);
        scheduleFeishuHeaderGuard(3500);
    }

    private void attachAdIdleOverlay(FrameLayout holder) {
        FrameLayout overlay = new FrameLayout(this);
        overlay.setBackgroundColor(Color.argb(150, 15, 22, 30));
        overlay.setVisibility(View.GONE);
        overlay.setClickable(true);
        overlay.setOnTouchListener(new View.OnTouchListener() {
            @Override public boolean onTouch(View v, MotionEvent event) {
                int action = event.getActionMasked();
                if (action == MotionEvent.ACTION_DOWN) {
                    adOverlayTouchStartAt = SystemClock.uptimeMillis();
                    adOverlayTouchStartX = event.getX();
                    adOverlayTouchStartY = event.getY();
                    adOverlayMoved = false;
                } else if (action == MotionEvent.ACTION_MOVE) {
                    float dx = event.getX() - adOverlayTouchStartX;
                    float dy = event.getY() - adOverlayTouchStartY;
                    if (Math.hypot(dx, dy) > dp(8)) adOverlayMoved = true;
                } else if (action == MotionEvent.ACTION_UP) {
                    if (adOverlayMoved) resumeAdAfterSwipe();
                }
                return true;
            }
        });

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER_HORIZONTAL);
        box.setPadding(dp(32), 0, dp(32), 0);

        TextView message = new TextView(this);
        message.setText("需要正常浏览广告才可以增加次数");
        message.setTextSize(18);
        message.setTextColor(Color.WHITE);
        message.setGravity(Gravity.CENTER);
        box.addView(message, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView hint = new TextView(this);
        hint.setText("滑动屏幕后继续");
        hint.setTextSize(14);
        hint.setTextColor(Color.rgb(225, 230, 238));
        hint.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams hintParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        hintParams.topMargin = dp(12);
        box.addView(hint, hintParams);

        FrameLayout.LayoutParams boxParams = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        boxParams.gravity = Gravity.CENTER;
        overlay.addView(box, boxParams);

        holder.addView(overlay, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        overlay.setVisibility(View.GONE);
        adIdleOverlay = overlay;
    }

    private void showAdIdlePrompt(boolean show) {
        if (adIdleShown == show) return;
        adIdleShown = show;
        if (adIdleOverlay != null) {
            adIdleOverlay.setVisibility(show ? View.VISIBLE : View.GONE);
        }
    }

    private void attachAdTimerView(FrameLayout holder) {
        adTimerView = new TextView(this);
        adTimerView.setText(adTimerText());
        adTimerView.setTextSize(13);
        adTimerView.setTextColor(Color.WHITE);
        adTimerView.setGravity(Gravity.CENTER);
        adTimerView.setPadding(dp(12), dp(6), dp(12), dp(6));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.argb(190, 20, 28, 38));
        bg.setCornerRadius(dp(16));
        adTimerView.setBackground(bg);
        adTimerView.setOnTouchListener(new View.OnTouchListener() {
            @Override public boolean onTouch(View v, MotionEvent event) {
                recordAdInteraction();
                return true;
            }
        });
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        lp.topMargin = dp(12);
        holder.addView(adTimerView, lp);
    }

    private String adTimerText() {
        if (adRewardGranted) return "已获得 3 次解析机会";
        long seconds = (adRemainingMs + 999L) / 1000L;
        return "剩余 " + seconds + " 秒";
    }

    private void updateAdTimerText() {
        if (adTimerView != null) adTimerView.setText(adTimerText());
    }

    private void startAdTimer() {
        adTimerStarted = true;
        adPaused = false;
        showAdIdlePrompt(false);
        if (adHandler == null) adHandler = new Handler(Looper.getMainLooper());
        long nowMs = SystemClock.uptimeMillis();
        adLastTickAt = nowMs;
        adLastInteractionAt = nowMs;
        adResumeAt = 0;
        updateAdTimerText();
        scheduleAdTick();
    }

    private void scheduleAdTick() {
        if (adHandler == null) return;
        adHandler.removeCallbacks(adTick);
        adHandler.postDelayed(adTick, AD_TICK_MS);
    }

    private void recordAdInteraction() {
        if (!adRewardMode || adRewardGranted) return;
        adResumeAt = 0;
        adLastInteractionAt = SystemClock.uptimeMillis();
        showAdIdlePrompt(false);
    }

    private void resumeAdAfterSwipe() {
        if (!adRewardMode || adRewardGranted) return;
        long resumeAt = SystemClock.uptimeMillis() + 1000L;
        adResumeAt = resumeAt;
        adLastInteractionAt = resumeAt;
        showAdIdlePrompt(false);
    }

    private void grantAdReward() {
        if (adRewardGranted) return;
        adRewardGranted = true;
        showAdIdlePrompt(false);
        SharedPreferences sp = prefs != null ? prefs : getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        int pending = sp.getInt(PREF_AD_REWARD_PENDING, 0);
        sp.edit().putInt(PREF_AD_REWARD_PENDING, pending + 1).apply();
        Intent result = new Intent();
        result.putExtra("ad_reward_granted", true);
        setResult(RESULT_OK, result);
        updateAdTimerText();
    }

    private FrameLayout buildLoadingOverlay() {
        FrameLayout overlay = new FrameLayout(this);
        overlay.setBackgroundColor(Color.rgb(245, 245, 245));

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER_HORIZONTAL);
        box.setPadding(dp(32), dp(24), dp(32), dp(24));

        ProgressBar spinner = new ProgressBar(this);
        spinner.setIndeterminate(true);
        spinner.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(Color.rgb(2, 33, 97)));
        LinearLayout.LayoutParams spinnerParams = new LinearLayout.LayoutParams(dp(40), dp(40));
        spinnerParams.gravity = Gravity.CENTER_HORIZONTAL;
        box.addView(spinner, spinnerParams);

        TextView loadingTitle = new TextView(this);
        loadingTitle.setText("疯狂加载中");
        loadingTitle.setTextSize(17);
        loadingTitle.setTextColor(Color.rgb(20, 28, 38));
        loadingTitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        titleParams.topMargin = dp(16);
        box.addView(loadingTitle, titleParams);

        FrameLayout.LayoutParams boxParams = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        boxParams.gravity = Gravity.CENTER;
        overlay.addView(box, boxParams);
        return overlay;
    }

    private void showPageLoading(boolean show) {
        if (loadingOverlay != null) loadingOverlay.setVisibility(show ? View.VISIBLE : View.GONE);
        if (webView != null) webView.setVisibility(show ? View.INVISIBLE : View.VISIBLE);
    }

    private void revealLoadedPage(final String expectedUrl, long delayMs) {
        if (webView == null) return;
        webView.postDelayed(new Runnable() {
            @Override public void run() {
                if (webView == null) return;
                String now = currentPageUrl == null ? "" : currentPageUrl;
                String expected = expectedUrl == null ? "" : expectedUrl;
                if (now.equals(expected)) showPageLoading(false);
            }
        }, delayMs);
    }

    private boolean isFeishuHost(String url) {
        if (url == null) return false;
        String host = Uri.parse(url).getHost();
        if (host == null) return false;
        host = host.toLowerCase();
        return host.equals("feishu.cn") || host.endsWith(".feishu.cn");
    }

    private void applyFeishuHeaderGuard(String pageUrl) {
        if (webView == null || !isFeishuHost(pageUrl)) return;
        webView.evaluateJavascript(FEISHU_HIDE_HEADER_JS, null);
    }

    private void scheduleFeishuHeaderGuard(long delayMs) {
        if (webView == null) return;
        webView.postDelayed(new Runnable() {
            @Override public void run() {
                if (webView != null) applyFeishuHeaderGuard(currentPageUrl);
            }
        }, delayMs);
    }

    private boolean isWechatWorkUrl(String url) {
        if (url == null) return false;
        String lower = url.toLowerCase(java.util.Locale.ROOT);
        String prefix = "https://" + WECHAT_WORK_HOST;
        String plain = "http://" + WECHAT_WORK_HOST;
        if (!lower.startsWith(prefix) && !lower.startsWith(plain)) return false;
        int at = lower.indexOf("://") + 3;
        int hostEnd = lower.indexOf('/', at);
        String hostPort = hostEnd < 0 ? lower.substring(at) : lower.substring(at, hostEnd);
        return hostPort.equals(WECHAT_WORK_HOST) || hostPort.startsWith(WECHAT_WORK_HOST + ":");
    }

    private void showGroupChatDialog() {
        if (isFinishing() || (groupDialog != null && groupDialog.isShowing())) return;
        final android.app.Dialog dialog = new android.app.Dialog(this);
        dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(20), dp(20), dp(20), dp(16));
        android.graphics.drawable.GradientDrawable cardBg = new android.graphics.drawable.GradientDrawable();
        cardBg.setColor(Color.WHITE);
        cardBg.setCornerRadius(dp(16));
        card.setBackground(cardBg);

        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        TextView title = new TextView(this);
        title.setText("官方群聊");
        title.setTextSize(18);
        title.setTextColor(Color.rgb(20, 24, 30));
        title.getPaint().setFakeBoldText(true);
        head.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        TextView close = new TextView(this);
        close.setText("×");
        close.setTextSize(22);
        close.setTextColor(Color.rgb(120, 124, 132));
        close.setGravity(Gravity.CENTER);
        close.setPadding(dp(8), 0, dp(2), 0);
        head.addView(close, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        card.addView(head, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        ImageView qr = new ImageView(this);
        qr.setImageResource(R.drawable.wechat_group_qr);
        qr.setScaleType(ImageView.ScaleType.FIT_CENTER);
        LinearLayout.LayoutParams qrParams = new LinearLayout.LayoutParams(dp(210), dp(210));
        qrParams.topMargin = dp(14);
        qrParams.gravity = Gravity.CENTER_HORIZONTAL;
        card.addView(qr, qrParams);

        TextView hint = new TextView(this);
        hint.setText("截图保存使用微信扫一扫，马上进入群聊");
        hint.setTextSize(13);
        hint.setTextColor(Color.rgb(120, 124, 132));
        hint.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams hintParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        hintParams.topMargin = dp(10);
        card.addView(hint, hintParams);

        LinearLayout actions = new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams actionsParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        actionsParams.topMargin = dp(18);

        TextView later = new TextView(this);
        later.setText("稍后");
        later.setTextSize(14);
        later.setTextColor(Color.rgb(32, 36, 44));
        later.setGravity(Gravity.CENTER);
        android.graphics.drawable.GradientDrawable laterBg = new android.graphics.drawable.GradientDrawable();
        laterBg.setColor(Color.rgb(240, 242, 245));
        laterBg.setCornerRadius(dp(10));
        later.setBackground(laterBg);
        actions.addView(later, new LinearLayout.LayoutParams(0, dp(44), 1f));

        TextView jump = new TextView(this);
        jump.setText("跳转微信");
        jump.setTextSize(14);
        jump.setTextColor(Color.WHITE);
        jump.setGravity(Gravity.CENTER);
        android.graphics.drawable.GradientDrawable jumpBg = new android.graphics.drawable.GradientDrawable();
        jumpBg.setColor(Color.rgb(2, 33, 97));
        jumpBg.setCornerRadius(dp(10));
        jump.setBackground(jumpBg);
        LinearLayout.LayoutParams jumpParams = new LinearLayout.LayoutParams(0, dp(44), 1f);
        jumpParams.leftMargin = dp(10);
        actions.addView(jump, jumpParams);
        card.addView(actions, actionsParams);

        close.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { dialog.dismiss(); }
        });

        later.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { dialog.dismiss(); }
        });
        jump.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                openWechatApp();
                dialog.dismiss();
            }
        });
        dialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener() {
            @Override public void onDismiss(android.content.DialogInterface d) { groupDialog = null; }
        });
        dialog.setContentView(card);
        android.view.Window window = dialog.getWindow();
        if (window != null) {
            window.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(Color.TRANSPARENT));
            android.view.WindowManager.LayoutParams lp = window.getAttributes();
            lp.width = Math.min(getResources().getDisplayMetrics().widthPixels - dp(48), dp(320));
            lp.height = android.view.WindowManager.LayoutParams.WRAP_CONTENT;
            window.setAttributes(lp);
        }
        dialog.show();
        groupDialog = dialog;
    }

    private void openWechatApp() {
        try {
            Intent launch = getPackageManager().getLaunchIntentForPackage("com.tencent.mm");
            if (launch != null) {
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(launch);
                return;
            }
        } catch (Exception ignored) { }
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("weixin://"));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, "未安装微信或无法打开", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (adRewardMode) {
            adPaused = false;
            adLastTickAt = SystemClock.uptimeMillis();
            if (adTimerStarted) adLastInteractionAt = adLastTickAt;
            adResumeAt = 0;
            showAdIdlePrompt(false);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (adRewardMode) adPaused = true;
    }

    private boolean handleNavigatingUrl(String url) {
        if (url == null || url.length() == 0) return true;
        if (isWechatWorkUrl(url)) {
            if (webView != null) webView.stopLoading();
            showGroupChatDialog();
            return true;
        }
        String lower = url.toLowerCase();
        String blockedPage = prefs == null ? "" : prefs.getString(PREF_BLOCKED_PAGE, "");
        if (blockedPage.length() > 0 && blockedPage.equals(url)) {
            Toast.makeText(this, "该页面已被拒绝访问", Toast.LENGTH_SHORT).show();
            finish();
            return true;
        }
        if (lower.startsWith("http://") || lower.startsWith("https://")) {
            return openInVideoApp(url);
        }
        if (lower.startsWith("javascript:") || lower.startsWith("about:") || lower.startsWith("data:")
                || lower.startsWith("blob:") || lower.startsWith("file:") || lower.startsWith("content:")) {
            return true;
        }
        return openExternalApp(url);
    }

    private boolean openExternalApp(String url) {
        try {
            Intent intent;
            if (url.startsWith("intent:")) {
                intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
            } else {
                Uri uri = Uri.parse(url);
                if (uri.getScheme() == null) return true;
                intent = new Intent(Intent.ACTION_VIEW, uri);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, "未找到可打开该链接的应用", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private void handleDownloadAttempt() {
        if (prefs != null && prefs.getBoolean(PREF_BLOCK_DOWNLOADS, false)) {
            Toast.makeText(this, "该网页下载已被拦截", Toast.LENGTH_SHORT).show();
            return;
        }
        if (isFinishing() || (downloadDialog != null && downloadDialog.isShowing())) return;
        downloadDialog = new AlertDialog.Builder(this)
            .setTitle("安全提醒")
            .setMessage("该网页正在下载程序，系统已拦截，是否需要打开浏览器访问该页面下载？")
            .setNegativeButton("关闭页面", new android.content.DialogInterface.OnClickListener() {
                @Override public void onClick(android.content.DialogInterface dialog, int which) {
                    finish();
                }
            })
            .setPositiveButton("浏览器访问", new android.content.DialogInterface.OnClickListener() {
                @Override public void onClick(android.content.DialogInterface dialog, int which) {
                    if (openInExternalBrowser()) finish();
                }
            })
            .setNeutralButton("不再提醒", new android.content.DialogInterface.OnClickListener() {
                @Override public void onClick(android.content.DialogInterface dialog, int which) {
                    if (prefs != null) {
                        prefs.edit()
                            .putBoolean(PREF_BLOCK_DOWNLOADS, true)
                            .putString(PREF_BLOCKED_PAGE, currentPageUrl == null ? "" : currentPageUrl)
                            .apply();
                    }
                    Toast.makeText(BrowserActivity.this, "以后将拒绝访问该下载页面", Toast.LENGTH_SHORT).show();
                }
            })
            .create();
        downloadDialog.setCanceledOnTouchOutside(false);
        downloadDialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener() {
            @Override public void onDismiss(android.content.DialogInterface dialog) {
                downloadDialog = null;
            }
        });
        downloadDialog.show();
    }

    private boolean openInExternalBrowser() {
        String target = currentPageUrl;
        if (target == null || !(target.startsWith("http://") || target.startsWith("https://"))) {
            Toast.makeText(this, "无法获取当前页面地址", Toast.LENGTH_SHORT).show();
            return false;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(target));
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            return true;
        } catch (Exception e) {
            Toast.makeText(this, "无法打开浏览器", Toast.LENGTH_SHORT).show();
            return false;
        }
    }

    private boolean openInVideoApp(String url) {
        if (url == null) return false;
        Uri uri = Uri.parse(url);
        String scheme = uri.getScheme();
        if (scheme == null) return false;
        scheme = scheme.toLowerCase();
        if (!scheme.equals("http") && !scheme.equals("https")) return false;
        String host = uri.getHost();
        if (host == null) return false;
        host = host.toLowerCase();
        for (String[] target : VIDEO_TARGETS) {
            String domain = target[0];
            if (host.equals(domain) || host.endsWith("." + domain)) {
                if (tryOpenVideoApp(target[1], uri)) return true;
            }
        }
        return false;
    }

    private boolean tryOpenVideoApp(String packageName, Uri uri) {
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        intent.setPackage(packageName);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            startActivity(intent);
            return true;
        } catch (Exception ignored) {
            return false;
        }
    }

    private Intent buildFileChooserIntent(WebChromeClient.FileChooserParams params) {
        Intent intent = null;
        if (params != null) {
            try {
                intent = params.createIntent();
            } catch (Exception ignored) {
                intent = null;
            }
        }
        if (intent == null) {
            intent = new Intent(Intent.ACTION_GET_CONTENT);
        }
        if (intent.getAction() == null) {
            intent.setAction(Intent.ACTION_GET_CONTENT);
        }
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        String type = intent.getType();
        if (type == null || type.trim().isEmpty()) {
            intent.setType("*/*");
        }
        boolean multiple = params != null
            && params.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE;
        if (multiple) intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        return intent;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQUEST_FILE_CHOOSER) {
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                ClipData clipData = data.getClipData();
                if (clipData != null && clipData.getItemCount() > 0) {
                    results = new Uri[clipData.getItemCount()];
                    for (int i = 0; i < clipData.getItemCount(); i++) {
                        results[i] = clipData.getItemAt(i).getUri();
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{ data.getData() };
                }
            }
            ValueCallback<Uri[]> callback = filePathCallback;
            filePathCallback = null;
            if (callback != null) callback.onReceiveValue(results);
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onBackPressed() {
        if (adRewardMode) {
            finish();
            return;
        }
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (downloadDialog != null) {
            downloadDialog.dismiss();
            downloadDialog = null;
        }
        if (groupDialog != null) {
            groupDialog.dismiss();
            groupDialog = null;
        }
        if (filePathCallback != null) {
            filePathCallback.onReceiveValue(null);
            filePathCallback = null;
        }
        if (adHandler != null) {
            adHandler.removeCallbacks(adTick);
            adHandler = null;
        }
        if (webView != null) {
            webView.loadUrl("about:blank");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
