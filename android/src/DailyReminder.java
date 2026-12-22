package app.abide.vineyard;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.time.ZonedDateTime;

/** One device-local alarm. The notification never contains account or verse data. */
public final class DailyReminder extends BroadcastReceiver {
    private static final String CHANNEL = "daily_practice";
    private static final String ACTION = "app.abide.vineyard.PRACTICE_REMINDER";
    private static final int ID = 1701;
    private static final int FLAGS = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE);
    }

    private static NotificationManager notifications(Context context) {
        return context.getSystemService(NotificationManager.class);
    }

    private static boolean allowed(Context context) {
        NotificationManager manager = notifications(context);
        NotificationChannel channel = manager.getNotificationChannel(CHANNEL);
        return manager.areNotificationsEnabled() && channel != null
                && channel.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    static synchronized String current(Context context) {
        String time = prefs(context).getString("time", "");
        return ReminderSchedule.valid(time) && allowed(context) ? time : "";
    }

    private static PendingIntent alarm(Context context, long due) {
        Intent intent = new Intent(context, DailyReminder.class).setAction(ACTION).putExtra("due", due);
        return PendingIntent.getBroadcast(context, ID, intent, FLAGS);
    }

    private static void cancel(Context context) {
        prefs(context).edit().remove("time").remove("due").apply();
        context.getSystemService(AlarmManager.class).cancel(alarm(context, 0));
        notifications(context).cancel(ID);
    }

    private static void schedule(Context context, String time, ZonedDateTime now) {
        long due = ReminderSchedule.next(now, time).toInstant().toEpochMilli();
        // Inexact by design. No exact-alarm access, network request or polling.
        context.getSystemService(AlarmManager.class).setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP, due, alarm(context, due));
        prefs(context).edit().putString("time", time).putLong("due", due).apply();
    }

    static synchronized boolean set(Context context, String time) {
        if ("".equals(time)) {
            cancel(context);
            return true;
        }
        if (!ReminderSchedule.valid(time)) return false;
        notifications(context).createNotificationChannel(new NotificationChannel(
                CHANNEL, "Daily practice", NotificationManager.IMPORTANCE_DEFAULT));
        if (!allowed(context)) {
            cancel(context);
            return false;
        }
        schedule(context, time, ZonedDateTime.now());
        return true;
    }

    static synchronized void practiced(Context context, boolean done) {
        String day = done ? ZonedDateTime.now().toLocalDate().toString() : "";
        SharedPreferences settings = prefs(context);
        if (!day.equals(settings.getString("practiced", ""))) {
            settings.edit().putString("practiced", day).apply();
            if (done) notifications(context).cancel(ID);
        }
    }

    private static void show(Context context) {
        PendingIntent tap = PendingIntent.getActivity(context, ID, new Intent(context, MainActivity.class), FLAGS);
        Notification notice = new Notification.Builder(context, CHANNEL)
                .setSmallIcon(R.drawable.reminder)
                .setContentTitle("A moment in the vineyard")
                .setContentText("Take a quiet minute to practice a verse when you’re ready.")
                .setContentIntent(tap).setAutoCancel(true)
                .setTimeoutAfter(90 * 60_000L)
                .build();
        notifications(context).notify(ID, notice);
    }

    static synchronized void refresh(Context context, Intent intent) {
        SharedPreferences settings = prefs(context);
        if (!settings.contains("time")) return;
        String time = current(context);
        if (time.isEmpty()) {
            cancel(context);
            return;
        }
        ZonedDateTime now = ZonedDateTime.now();
        if (intent != null && ACTION.equals(intent.getAction())) {
            long due = intent.getLongExtra("due", 0);
            if (due != settings.getLong("due", -1)) return;
            if (ReminderSchedule.shouldNotify(now, due, settings.getString("practiced", ""),
                    settings.getString("sent", ""))) {
                try {
                    show(context);
                    settings.edit().putString("sent", now.toLocalDate().toString()).apply();
                } catch (SecurityException denied) {
                    cancel(context);
                    return;
                }
            }
        }
        schedule(context, time, now);
    }

    @Override public void onReceive(Context context, Intent intent) {
        refresh(context, intent);
    }
}
