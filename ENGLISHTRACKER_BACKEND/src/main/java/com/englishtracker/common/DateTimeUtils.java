package com.englishtracker.common;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class DateTimeUtils {
    public static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Pattern YMD_ONLY = Pattern.compile("^(\\d{4})-(\\d{1,2})-(\\d{1,2})$");
    private static final Pattern SLASH_OR_DASH = Pattern.compile("^(\\d{1,2})[/\\-](\\d{1,2})[/\\-](\\d{2,4})$");

    private DateTimeUtils() {}

    public static LocalDate todayVn() {
        return LocalDate.now(ZONE_VN);
    }

    public static LocalDate toLocalDateVn(Instant instant) {
        return instant == null ? todayVn() : instant.atZone(ZONE_VN).toLocalDate();
    }

    public static String toLocalDateString(Instant instant) {
        return toLocalDateVn(instant).format(DateTimeFormatter.ISO_LOCAL_DATE);
    }

    public static Instant atVnNoon(LocalDate date) {
        return date.atTime(LocalTime.NOON).atZone(ZONE_VN).toInstant();
    }

    public static Instant atVn0500(LocalDate date) {
        return date.atTime(5, 0, 0).atZone(ZONE_VN).toInstant();
    }

    public static Instant atVn2359(LocalDate date) {
        return date.atTime(23, 59, 59, 999_000_000).atZone(ZONE_VN).toInstant();
    }

    public static int hourVn(Instant instant) {
        return instant.atZone(ZONE_VN).getHour();
    }

    /**
     * Timezone-safe date parser mirroring src/lib/utils.ts parseCustomDate().
     * Date-only strings (YYYY-MM-DD, DDMMYYYY, DD/MM/YYYY) are anchored at 12:00:00 Asia/Ho_Chi_Minh
     * to prevent UTC offset day shifts.
     */
    public static Instant parseCustomDate(String raw) {
        if (raw == null || raw.isBlank()) {
            return Instant.now();
        }
        String s = raw.trim();

        // Pure 8 digits: DDMMYYYY
        if (s.matches("^\\d{8}$")) {
            int dd = Integer.parseInt(s.substring(0, 2));
            int mm = Integer.parseInt(s.substring(2, 4));
            int yyyy = Integer.parseInt(s.substring(4, 8));
            return atVnNoon(LocalDate.of(yyyy, mm, dd));
        }
        // Pure 6 digits: DDMMYY
        if (s.matches("^\\d{6}$")) {
            int dd = Integer.parseInt(s.substring(0, 2));
            int mm = Integer.parseInt(s.substring(2, 4));
            int yyyy = 2000 + Integer.parseInt(s.substring(4, 6));
            return atVnNoon(LocalDate.of(yyyy, mm, dd));
        }

        Matcher ymd = YMD_ONLY.matcher(s);
        if (ymd.matches()) {
            int y = Integer.parseInt(ymd.group(1));
            int m = Integer.parseInt(ymd.group(2));
            int d = Integer.parseInt(ymd.group(3));
            return atVnNoon(LocalDate.of(y, m, d));
        }

        Matcher slash = SLASH_OR_DASH.matcher(s);
        if (slash.matches()) {
            int first = Integer.parseInt(slash.group(1));
            int second = Integer.parseInt(slash.group(2));
            int year = Integer.parseInt(slash.group(3));
            if (year < 100) year += 2000;
            int day = first;
            int month = second;
            if (second > 12 && first <= 12) {
                month = first;
                day = second;
            }
            return atVnNoon(LocalDate.of(year, month, day));
        }

        try {
            return Instant.parse(s);
        } catch (Exception ignored) {}

        try {
            return OffsetDateTime.parse(s).toInstant();
        } catch (Exception ignored) {}

        try {
            LocalDateTime ldt = LocalDateTime.parse(s);
            return ZonedDateTime.of(ldt, ZONE_VN).toInstant();
        } catch (Exception ignored) {}

        return Instant.now();
    }
}
