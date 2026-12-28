package app.abide.vineyard;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.os.Bundle;
import android.util.AtomicFile;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

/** A local snapshot of the village, without verse wording or account information. */
public final class VillageWidget extends AppWidgetProvider {
    private static final String TAG = "VillageWidget";
    private static final int VERSION = 2;
    static final Executor UPDATES = Executors.newSingleThreadExecutor();

    private static AtomicFile cache(Context context) {
        return new AtomicFile(new File(context.getNoBackupFilesDir(), "village-widget.bin"));
    }

    // Read just the headers from the background JS bridge thread. The APK
    // may contain new artwork even when the user has not practiced since.
    static synchronized boolean hasSnapshot(Context context, int verses, int days, String scene) {
        AtomicFile file = cache(context);
        try (DataInputStream in = new DataInputStream(file.openRead())) {
            long installed = context.getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0).lastUpdateTime;
            if (file.getBaseFile().lastModified() < installed || in.readInt() != VERSION
                    || in.readInt() != verses || in.readInt() != days
                    || !in.readUTF().equals(scene)) return false;
            int square = in.readInt();
            if (square <= 0 || square > 8 * 1024 * 1024 || in.skipBytes(square) != square) return false;
            int wide = in.readInt();
            return wide > 0 && wide <= 8 * 1024 * 1024 && in.available() == wide;
        } catch (IOException | android.content.pm.PackageManager.NameNotFoundException error) {
            return false;
        }
    }

    // Called on a worker thread. The caller retains ownership of both bitmaps.
    public static synchronized void publish(Context context, Bitmap square, Bitmap wide,
                                            int verses, int days, String scene) {
        AtomicFile file = cache(context);
        FileOutputStream stream = null;
        try {
            // Commit the matching counts and both images in one transaction.
            stream = file.startWrite();
            DataOutputStream out = new DataOutputStream(stream);
            out.writeInt(VERSION);
            out.writeInt(verses);
            out.writeInt(days);
            out.writeUTF(scene);
            writeImage(out, square);
            writeImage(out, wide);
            out.flush();
            file.finishWrite(stream);
        } catch (IOException | RuntimeException error) {
            if (stream != null) file.failWrite(stream);
            Log.w(TAG, "Could not store the widget snapshot", error);
            return;
        }
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, VillageWidget.class));
        update(context, manager, ids, square, wide, verses, days);
    }

    static synchronized void clear(Context context) {
        cache(context).delete();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, VillageWidget.class));
        update(context, manager, ids, null, null, 0, 0);
    }

    @Override public void onDisabled(Context context) {
        WidgetRefreshService.cancel(context);
    }

    private static void writeImage(DataOutputStream out, Bitmap image) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        if (!image.compress(Bitmap.CompressFormat.PNG, 100, bytes)) {
            throw new IOException("Image encoding failed");
        }
        out.writeInt(bytes.size());
        bytes.writeTo(out);
    }

    private static Bitmap readImage(DataInputStream in, int width, int height) throws IOException {
        int size = in.readInt();
        if (size <= 0 || size > 8 * 1024 * 1024) throw new IOException("Invalid image length");
        byte[] bytes = new byte[size];
        in.readFully(bytes);
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(bytes, 0, size, bounds);
        if (bounds.outWidth != width || bounds.outHeight != height)
            throw new IOException("Unexpected snapshot dimensions");
        Bitmap image = BitmapFactory.decodeByteArray(bytes, 0, size);
        if (image == null) throw new IOException("Image decoding failed");
        return image;
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        // A launcher can request updates during startup, before Abide has run.
        WidgetRefreshService.ensureScheduled(context);
        PendingResult pending = goAsync();
        Context app = context.getApplicationContext();
        UPDATES.execute(() -> {
            try {
                restore(app, manager, ids);
            } finally {
                if (pending != null) pending.finish();
            }
        });
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager,
                                          int id, Bundle options) {
        onUpdate(context, manager, new int[]{id});
    }

    private static synchronized void restore(Context context, AppWidgetManager manager, int[] ids) {
        try (DataInputStream in = new DataInputStream(cache(context).openRead())) {
            int version = in.readInt();
            if (version != VERSION && version != 1) throw new IOException("Unknown snapshot version");
            int verses = in.readInt();
            int days = in.readInt();
            if (verses < 0 || verses > 32000 || days < 0 || days > 50000)
                throw new IOException("Invalid snapshot totals");
            if (version == VERSION && !in.readUTF().matches("[01]{1,256}"))
                throw new IOException("Invalid scene key");
            Bitmap square = readImage(in, 450, 450);
            Bitmap wide = readImage(in, 800, 400);
            if (in.read() != -1) throw new IOException("Unexpected snapshot data");
            update(context, manager, ids, square, wide, verses, days);
        } catch (IOException error) {
            cache(context).delete();
            // Empty or damaged cache. The starter layout still opens the village.
            update(context, manager, ids, null, null, 0, 0);
        }
    }

    private static void update(Context context, AppWidgetManager manager, int[] ids,
                               Bitmap square, Bitmap wide, int verses, int days) {
        if (ids.length == 0) return;
        Intent open = new Intent(context, MainActivity.class)
                .putExtra("village", true)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent launch = PendingIntent.getActivity(context, 1, open,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        boolean landscape = context.getResources().getConfiguration().orientation
                == Configuration.ORIENTATION_LANDSCAPE;
        for (int id : ids) {
            try {
                RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.village_widget);
                views.setOnClickPendingIntent(R.id.village_widget, launch);
                if (square != null && wide != null) {
                    Bundle options = manager.getAppWidgetOptions(id);
                    // Launcher sizes are in dp. Subtract the frame and the totals row.
                    int width = Math.max(1, options.getInt(landscape
                            ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH
                            : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180) - 14);
                    int height = Math.max(1, options.getInt(landscape
                            ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT
                            : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 180) - 42);
                    // Pick the aspect ratio that fills more of the available
                    // area without cropping the newest property on resize.
                    Bitmap art = (double) width * width >= 2d * height * height ? wide : square;
                    views.setImageViewBitmap(R.id.village_art,
                            rounded(art, width, height, context.getResources().getDisplayMetrics()));
                    views.setViewVisibility(R.id.village_start, View.GONE);
                    views.setViewVisibility(R.id.village_totals, View.VISIBLE);
                    views.setTextViewText(R.id.village_verses, verses + (verses == 1 ? " verse" : " verses"));
                    views.setTextViewText(R.id.village_trees, days + (days == 1 ? " day" : " days"));
                    views.setContentDescription(R.id.village_widget,
                            "Open Abide. Verses learned, " + verses + ". Practice days, " + days + ".");
                } else {
                    // Launchers may reapply the same layout, so explicitly replace
                    // all content previously displayed for the signed-in account.
                    views.setImageViewResource(R.id.village_art, R.drawable.icon);
                    views.setViewVisibility(R.id.village_totals, View.GONE);
                    views.setViewVisibility(R.id.village_start, View.VISIBLE);
                    views.setTextViewText(R.id.village_verses, "");
                    views.setTextViewText(R.id.village_trees, "");
                    views.setContentDescription(R.id.village_widget, "Open your village in Abide");
                }
                manager.updateAppWidget(id, views);
            } catch (RuntimeException error) {
                // A launcher may remove a widget while its image is being prepared.
                Log.w(TAG, "Could not refresh a widget", error);
            }
        }
    }

    private static Bitmap rounded(Bitmap source, int width, int height, DisplayMetrics display) {
        // Limit the payload to one display of pixels. Fit the original aspect
        // ratio in both the bitmap and the host ImageView, even on resize.
        float sx = width * display.density / source.getWidth();
        float sy = height * display.density / source.getHeight();
        double budget = (double) display.widthPixels * display.heightPixels;
        float limit = (float) Math.sqrt(budget / source.getWidth() / source.getHeight());
        float scale = Math.min(Math.min(1f, limit), Math.min(sx, sy));
        int w = Math.max(1, Math.round(source.getWidth() * scale));
        int h = Math.max(1, Math.round(source.getHeight() * scale));
        Bitmap result = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        BitmapShader shader = new BitmapShader(source, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
        Matrix matrix = new Matrix();
        matrix.setScale(scale, scale);
        shader.setLocalMatrix(matrix);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        paint.setShader(shader);
        float radius = Math.min(16f * display.density, Math.min(w, h) * .12f);
        new Canvas(result).drawRoundRect(0, 0, w, h, radius, radius, paint);
        return result;
    }
}
