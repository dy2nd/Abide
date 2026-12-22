package app.abide.vineyard;

import java.time.ZonedDateTime;

public final class ReminderScheduleTest {
    private static void check(boolean ok){
        if(!ok)throw new AssertionError();
    }

    public static void main(String[] args){
        for(String bad : new String[]{"", "8:00", "24:01", "23:60", "xx:xx", null, "00:00:12"})
            check(!ReminderSchedule.valid(bad));
        check(ReminderSchedule.valid("00:00") && ReminderSchedule.valid("23:59"));

        ZonedDateTime now=ZonedDateTime.parse("2026-03-07T14:00-07:00[America/Denver]");
        check(ReminderSchedule.next(now,"14:01").equals(now.plusMinutes(1)));
        check(ReminderSchedule.next(now,"14:00").equals(now.plusHours(23)));
        check(ReminderSchedule.next(now,"02:30").getHour()==3);
        ZonedDateTime first=ZonedDateTime.parse("2026-11-01T01:30-06:00[America/Denver]");
        check(ReminderSchedule.next(first,"01:30").equals(first.plusHours(25)));

        long due=now.toInstant().toEpochMilli();
        String day=now.toLocalDate().toString();
        check(ReminderSchedule.shouldNotify(now,due,"",""));
        check(!ReminderSchedule.shouldNotify(now,due,day,""));
        check(!ReminderSchedule.shouldNotify(now,due,"",day));
        check(!ReminderSchedule.shouldNotify(now.minusSeconds(1),due,"",""));
        check(ReminderSchedule.shouldNotify(now.plusMinutes(60),due,"",""));
        check(!ReminderSchedule.shouldNotify(now.plusMinutes(91),due,"",""));
        now=now.withHour(23).withMinute(59);
        check(!ReminderSchedule.shouldNotify(now.plusMinutes(3),now.toInstant().toEpochMilli(),"",""));
        System.out.println("Reminder clock, DST, deferral, suppression, deduplication and midnight passed");
    }
}
