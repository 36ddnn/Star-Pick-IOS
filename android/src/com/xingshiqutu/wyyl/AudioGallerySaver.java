package com.xingshiqutu.wyyl;

import android.content.ContentValues;
import android.content.Context;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * 把音频文件写入系统音乐库。独立成类，便于在转码测试中直接验证 MediaStore 写入。
 */
final class AudioGallerySaver {
  static final class Result {
    boolean ok;
    String uri;
    String path;
    String name;
    String mime;
    long size;
    String error;
  }

  private AudioGallerySaver() {
  }

  static Result save(Context context, File source, String baseName, String extension, String mime) {
    Result result = new Result();
    Uri itemUri = null;
    File legacyFile = null;
    try {
      String name = baseName + extension;
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MUSIC + "/星拾取图");
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        itemUri = context.getContentResolver().insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, values);
        if (itemUri == null) throw new IOException("无法创建音乐文件");
        OutputStream output = context.getContentResolver().openOutputStream(itemUri);
        if (output == null) throw new IOException("无法写入音乐文件");
        copyFile(source, output);
        ContentValues done = new ContentValues();
        done.put(MediaStore.MediaColumns.IS_PENDING, 0);
        context.getContentResolver().update(itemUri, done, null, null);
        result.uri = itemUri.toString();
      } else {
        File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MUSIC), "星拾取图");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建音乐目录");
        legacyFile = new File(dir, name);
        int counter = 1;
        while (legacyFile.exists()) {
          legacyFile = new File(dir, baseName + "_" + counter + extension);
          counter++;
        }
        name = legacyFile.getName();
        FileOutputStream output = new FileOutputStream(legacyFile);
        copyFile(source, output);
        MediaScannerConnection.scanFile(context, new String[]{legacyFile.getAbsolutePath()}, new String[]{mime}, null);
        result.uri = Uri.fromFile(legacyFile).toString();
      }
      result.ok = true;
      result.path = "Music/星拾取图/" + name;
      result.name = name;
      result.mime = mime;
      result.size = source.length();
      return result;
    } catch (Exception error) {
      if (itemUri != null) {
        try { context.getContentResolver().delete(itemUri, null, null); } catch (Exception ignored) {}
      }
      if (legacyFile != null) legacyFile.delete();
      result.ok = false;
      result.error = error.getMessage() == null ? "保存失败" : error.getMessage();
      return result;
    }
  }

  private static void copyFile(File source, OutputStream output) throws IOException {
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
}
