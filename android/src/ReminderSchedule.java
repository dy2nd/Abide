package app.abide.vineyard;

import java.time.LocalTime;
import java.time.ZonedDateTime;

// Use local wall time each day. Across DST the next delay may be 23 or
// 25 hours. The earlier occurrence wins if a clock repeats an hour.
final class ReminderSchedule {
    static boolean valid(String time) {
        return time != null && time.matches("([01][0-9]|2[0-3]):[0-5][0-9]");
    }

    static ZonedDateTime next(ZonedDateTime now, String time) {
        LocalTime at = LocalTime.parse(time);
        ZonedDateTime today = now.toLocalDate().atTime(at).atZone(now.getZone());
        if (today.isAfter(now)) return today;
        return now.toLocalDate().plusDays(1).atTime(at).atZone(now.getZone());
    }

    static boolean shouldNotify(ZonedDateTime now, long due, String practiced, String sent) {
        long age = now.toInstant().toEpochMilli() - due;
        String day = now.toLocalDate().toString();
        return due > 0 && age >= 0 && age <= 90 * 60_000L
                && now.minusNanos(age * 1_000_000L).toLocalDate().equals(now.toLocalDate())
                && !day.equals(practiced) && !day.equals(sent);
    }
}
