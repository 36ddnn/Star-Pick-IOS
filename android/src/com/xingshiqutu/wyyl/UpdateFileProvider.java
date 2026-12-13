package com.xingshiqutu.wyyl;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.FileNotFoundException;

/** 只读更新包提供器，避免把应用私有路径交给安装器。 */
public class UpdateFileProvider extends ContentProvider {
  private static final String AUTHORITY_SUFFIX = ".updates";
  private static final String FILE_NAME = "xingshi-update.apk";

  public static Uri uriFor(Context context) {
    return new Uri.Builder()
        .scheme("content")
        .authority(context.getPackageName() + AUTHORITY_SUFFIX)
        .appendPath(FILE_NAME)
        .build();
  }

  public static File fileFor(Context context) {
    return new File(new File(context.getCacheDir(), "updates"), FILE_NAME);
  }

  @Override
  public boolean onCreate() {
    return true;
  }

  @Override
  public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
    Context context = getContext();
    if (context == null) throw new FileNotFoundException("no context");
    File file = fileFor(context);
    if (!file.isFile()) throw new FileNotFoundException("update missing");
    return ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
  }

  @Override
  public String getType(Uri uri) {
    return "application/vnd.android.package-archive";
  }

  @Override
  public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
    return null;
  }

  @Override
  public Uri insert(Uri uri, ContentValues values) {
    return null;
  }

  @Override
  public int delete(Uri uri, String selection, String[] selectionArgs) {
    return 0;
  }

  @Override
  public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) {
    return 0;
  }
}
