package com.xingshiqutu.fenjuan;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.util.Arrays;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.security.MessageDigest;
import java.util.concurrent.atomic.AtomicInteger;

import org.json.JSONObject;

public class MainActivity extends Activity {

    private static final int REQ_PICK_FILE = 1001;
    private static final int REQ_WRITE_STORAGE = 1002;
    private static final int REQ_AUTO_PICK = 1003;
    private static final String FOLDER_NAME = "分卷制作工具";
    private static final int STATUS_BG = 0xFFFFFFFF;

    private WebView webView;
    private ValueCallback<Uri[]> pendingPick;
    private final AtomicInteger tokenSeq = new AtomicInteger(0);
    private final Map<Integer, Session> sessions = new HashMap<Integer, Session>();
    private final Object pickLock = new Object();
    private Uri pickedUri;
    private ParcelFileDescriptor pickedFd;
    private ParcelFileDescriptor.AutoCloseInputStream pickedStream;
    private FileChannel pickedChannel;

    private static final class Session {
        Uri uri;
        File legacyFile;
        OutputStream out;
        long written;
        long size;
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applyChromeColors();

        webView = new WebView(this);
        webView.setBackgroundColor(STATUS_BG);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingPick != null) {
                    pendingPick.onReceiveValue(null);
                    pendingPick = null;
                }
                pendingPick = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    startActivityForResult(Intent.createChooser(intent, "选择 .xsmusic 文件"), REQ_PICK_FILE);
                } catch (Exception error) {
                    pendingPick = null;
                    callback.onReceiveValue(null);
                    return false;
                }
                return true;
            }
        });
        webView.addJavascriptInterface(new SaveBridge(), "FenjuanNative");

        if (getIntent() != null && getIntent().getBooleanExtra("devtools", false)) {
            WebView.setWebContentsDebuggingEnabled(true);
        }

        setContentView(webView);
        webView.loadUrl("file:///android_asset/www/index.html");

        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_WRITE_STORAGE);
        }
    }

    private void applyChromeColors() {
        Window window = getWindow();
        window.setStatusBarColor(STATUS_BG);
        window.setNavigationBarColor(STATUS_BG);
        int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) {
            flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        window.getDecorView().setSystemUiVisibility(flags);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_AUTO_PICK) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                handleAutoPick(data.getData());
            }
            return;
        }
        if (requestCode == REQ_PICK_FILE) {
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    List<Uri> list = new ArrayList<Uri>();
                    for (int i = 0; i < count; i += 1) {
                        Uri uri = data.getClipData().getItemAt(i).getUri();
                        if (uri != null) {
                            list.add(uri);
                        }
                    }
                    if (!list.isEmpty()) {
                        results = list.toArray(new Uri[0]);
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            if (pendingPick != null) {
                pendingPick.onReceiveValue(results);
                pendingPick = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    private void handleAutoPick(final Uri uri) {
        closePickedReader();
        pickedUri = uri;
        try {
            getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } catch (Exception ignored) {
            // 不是持久授权也没关系，本次会话内仍可读。
        }
        String name = "未命名.xsmusic";
        long size = 0;
        android.database.Cursor cursor = null;
        try {
            cursor = getContentResolver().query(uri,
                    new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null);
            if (cursor != null && cursor.moveToFirst()) {
                int nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                int sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE);
                if (nameIndex >= 0 && !cursor.isNull(nameIndex)) {
                    name = cursor.getString(nameIndex);
                }
                if (sizeIndex >= 0 && !cursor.isNull(sizeIndex)) {
                    size = cursor.getLong(sizeIndex);
                }
            }
        } catch (Exception ignored) {
            // 查询失败时保底用默认名。
        } finally {
            if (cursor != null) {
                cursor.close();
            }
        }
        if (size <= 0) {
            size = measureSize(uri);
        }
        evaluateJs("window.__fenjuanPicked && window.__fenjuanPicked({name:" + quote(name) + ",size:" + size + "})");
        if (size > 0) {
            final Uri target = uri;
            new Thread(new Runnable() {
                @Override
                public void run() {
                    String sha = sha256Of(target);
                    if (sha != null && !sha.isEmpty()) {
                        evaluateJs("window.__fenjuanSha && window.__fenjuanSha(" + quote(sha) + ")");
                    }
                }
            }).start();
        }
    }

    private long measureSize(Uri uri) {
        InputStream input = null;
        try {
            input = getContentResolver().openInputStream(uri);
            if (input == null) {
                return 0;
            }
            long total = 0;
            byte[] buffer = new byte[64 * 1024];
            int read;
            while ((read = input.read(buffer)) > 0) {
                total += read;
            }
            return total;
        } catch (Exception error) {
            return 0;
        } finally {
            if (input != null) {
                try {
                    input.close();
                } catch (Exception ignored) {
                    // 忽略关闭异常。
                }
            }
        }
    }

    private String sha256Of(Uri uri) {
        InputStream input = null;
        try {
            input = getContentResolver().openInputStream(uri);
            if (input == null) {
                return "";
            }
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[64 * 1024];
            int read;
            while ((read = input.read(buffer)) > 0) {
                digest.update(buffer, 0, read);
            }
            byte[] bytes = digest.digest();
            StringBuilder builder = new StringBuilder(bytes.length * 2);
            for (int i = 0; i < bytes.length; i += 1) {
                int value = bytes[i] & 0xff;
                if (value < 16) {
                    builder.append('0');
                }
                builder.append(Integer.toHexString(value));
            }
            return builder.toString();
        } catch (Exception error) {
            return "";
        } finally {
            if (input != null) {
                try {
                    input.close();
                } catch (Exception ignored) {
                    // 忽略关闭异常。
                }
            }
        }
    }

    private FileChannel ensurePickedReader() {
        synchronized (pickLock) {
            if (pickedChannel != null) {
                return pickedChannel;
            }
            Uri uri = pickedUri;
            if (uri == null) {
                return null;
            }
            try {
                pickedFd = getContentResolver().openFileDescriptor(uri, "r");
                if (pickedFd == null) {
                    return null;
                }
                pickedStream = new ParcelFileDescriptor.AutoCloseInputStream(pickedFd);
                pickedChannel = pickedStream.getChannel();
                return pickedChannel;
            } catch (Exception error) {
                Log.e("Fenjuan", "open picked uri failed", error);
                closePickedReader();
                return null;
            }
        }
    }

    private void closePickedReader() {
        synchronized (pickLock) {
            if (pickedChannel != null) {
                try {
                    pickedChannel.close();
                } catch (Exception ignored) {
                    // 忽略关闭异常。
                }
                pickedChannel = null;
            }
            if (pickedStream != null) {
                try {
                    pickedStream.close();
                } catch (Exception ignored) {
                    // 忽略关闭异常。
                }
                pickedStream = null;
                pickedFd = null;
            }
            if (pickedFd != null) {
                try {
                    pickedFd.close();
                } catch (Exception ignored) {
                    // 忽略关闭异常。
                }
                pickedFd = null;
            }
        }
    }

    private void evaluateJs(final String script) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (webView != null) {
                    webView.evaluateJavascript(script, null);
                }
            }
        });
    }

    private static String quote(String text) {
        try {
            return JSONObject.quote(text == null ? "" : text);
        } catch (Exception error) {
            return "\"\"";
        }
    }

    @Override
    protected void onDestroy() {
        closeAllSessions();
        closePickedReader();
        if (webView != null) {
            webView.removeJavascriptInterface("FenjuanNative");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void closeAllSessions() {
        synchronized (sessions) {
            for (Session session : sessions.values()) {
                closeQuietly(session);
            }
            sessions.clear();
        }
    }

    private static void closeQuietly(Session session) {
        if (session == null) {
            return;
        }
        if (session.out != null) {
            try {
                session.out.close();
            } catch (Exception ignored) {
                // 保存失败时也要继续释放其他文件。
            }
            session.out = null;
        }
    }

    private String safeName(String raw) {
        String name = raw == null ? "" : raw.trim();
        if (name.isEmpty()) {
            name = "分卷";
        }
        name = name.replaceAll("[\\\\/:*?\"<>|\\u0000-\\u001f]", "_");
        if (name.length() > 90) {
            name = name.substring(0, 90);
        }
        return name;
    }

    private void showToast(final String text) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, text, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private final class SaveBridge {

        @JavascriptInterface
        public void pickFileAuto() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        startActivityForResult(intent, REQ_AUTO_PICK);
                    } catch (Exception error) {
                        showToast("打不开文件选择器");
                    }
                }
            });
        }

        @JavascriptInterface
        public String readChunk(long offset, long length) {
            try {
                FileChannel channel = ensurePickedReader();
                if (channel == null || length <= 0) {
                    return "err";
                }
                int want = (int) Math.min(length, 1024 * 1024);
                ByteBuffer buffer = ByteBuffer.allocate(want);
                synchronized (pickLock) {
                    if (pickedChannel == null) {
                        return "err";
                    }
                    pickedChannel.position(offset);
                    while (buffer.hasRemaining()) {
                        int read = pickedChannel.read(buffer);
                        if (read <= 0) {
                            break;
                        }
                    }
                }
                if (buffer.position() <= 0) {
                    return "err";
                }
                byte[] bytes = Arrays.copyOf(buffer.array(), buffer.position());
                return Base64.encodeToString(bytes, Base64.NO_WRAP);
            } catch (Exception error) {
                Log.e("Fenjuan", "readChunk failed", error);
                return "err";
            }
        }

        @JavascriptInterface
        public int beginSave(String displayName, long size) {
            if (size <= 0) {
                return -1;
            }
            String name = safeName(displayName);
            Session session = new Session();
            session.size = size;
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    // 同一目录下重名文件先删掉，避免 MediaStore 唯一约束报错。
                    try {
                        getContentResolver().delete(
                                MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                                MediaStore.MediaColumns.DISPLAY_NAME + "=? AND " + MediaStore.MediaColumns.RELATIVE_PATH + "=?",
                                new String[]{name, Environment.DIRECTORY_DOWNLOADS + "/" + FOLDER_NAME + "/"});
                    } catch (Exception ignored) {
                        // 删除失败时继续尝试插入，插入失败会走下面的失败分支。
                    }
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    values.put(MediaStore.MediaColumns.MIME_TYPE, "application/octet-stream");
                    values.put(MediaStore.MediaColumns.RELATIVE_PATH,
                            Environment.DIRECTORY_DOWNLOADS + "/" + FOLDER_NAME);
                    values.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        return -1;
                    }
                    session.uri = uri;
                    session.out = getContentResolver().openOutputStream(uri, "w");
                } else {
                    File dir = new File(Environment.getExternalStoragePublicDirectory(
                            Environment.DIRECTORY_DOWNLOADS), FOLDER_NAME);
                    if (!dir.exists() && !dir.mkdirs()) {
                        return -1;
                    }
                    File target = new File(dir, name);
                    session.legacyFile = target;
                    session.out = new FileOutputStream(target);
                }
                if (session.out == null) {
                    return -1;
                }
            } catch (Exception error) {
                closeQuietly(session);
                deleteQuietly(session);
                return -1;
            }
            int token = tokenSeq.incrementAndGet();
            synchronized (sessions) {
                sessions.put(token, session);
            }
            return token;
        }

        @JavascriptInterface
        public String writeChunk(int token, String base64) {
            Session session;
            synchronized (sessions) {
                session = sessions.get(token);
            }
            if (session == null || session.out == null) {
                return "err: 没有可写入的文件";
            }
            try {
                byte[] bytes = Base64.decode(base64 == null ? "" : base64, Base64.DEFAULT);
                session.out.write(bytes);
                session.written += bytes.length;
                if (session.written > session.size) {
                    throw new java.io.IOException("写入超出文件大小");
                }
                return "ok";
            } catch (Exception error) {
                closeQuietly(session);
                deleteQuietly(session);
                synchronized (sessions) {
                    sessions.remove(token);
                }
                return "err: " + (error.getMessage() == null ? "写入失败" : error.getMessage());
            }
        }

        @JavascriptInterface
        public String endSave(int token) {
            Session session;
            synchronized (sessions) {
                session = sessions.remove(token);
            }
            if (session == null) {
                return "err: 没有可写入的文件";
            }
            try {
                if (session.out != null) {
                    session.out.close();
                    session.out = null;
                }
                if (session.written != session.size) {
                    deleteQuietly(session);
                    return "err: 大小不一致";
                }
                if (session.uri != null && Build.VERSION.SDK_INT >= 29) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.IS_PENDING, 0);
                    getContentResolver().update(session.uri, values, null, null);
                }
                return "ok";
            } catch (Exception error) {
                closeQuietly(session);
                deleteQuietly(session);
                return "err: " + (error.getMessage() == null ? "保存失败" : error.getMessage());
            }
        }

        @JavascriptInterface
        public void abortSave(int token) {
            Session session;
            synchronized (sessions) {
                session = sessions.remove(token);
            }
            if (session == null) {
                return;
            }
            closeQuietly(session);
            deleteQuietly(session);
        }

        @JavascriptInterface
        public String folderLabel() {
            return Environment.DIRECTORY_DOWNLOADS + "/" + FOLDER_NAME;
        }

        @JavascriptInterface
        public void toast(String text) {
            showToast(text == null ? "" : text);
        }
    }

    private void deleteQuietly(Session session) {
        if (session == null) {
            return;
        }
        try {
            if (session.uri != null) {
                getContentResolver().delete(session.uri, null, null);
                session.uri = null;
            }
            if (session.legacyFile != null && session.legacyFile.exists() && !session.legacyFile.delete()) {
                // 删除失败不影响主流程，留给用户手动清理。
            }
        } catch (Exception ignored) {
            // 同上。
        }
    }
}
