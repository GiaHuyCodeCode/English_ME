package com.englishtracker.common;

import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.time.LocalDate;
import static org.junit.jupiter.api.Assertions.*;

class DateTimeUtilsTest {
    @Test
    void parseYmdShouldAnchorAtVnNoonWithoutUtcDayShift() {
        Instant parsed = DateTimeUtils.parseCustomDate("2026-11-30");
        assertEquals("2026-11-30", DateTimeUtils.toLocalDateString(parsed));
    }

    @Test
    void parseLegacyFormatsShouldResolveCorrectLocalDate() {
        assertEquals(LocalDate.of(2026, 11, 28), DateTimeUtils.toLocalDateVn(DateTimeUtils.parseCustomDate("28/11/2026")));
        assertEquals(LocalDate.of(2026, 11, 28), DateTimeUtils.toLocalDateVn(DateTimeUtils.parseCustomDate("28112026")));
        assertEquals(LocalDate.of(2026, 11, 28), DateTimeUtils.toLocalDateVn(DateTimeUtils.parseCustomDate("281126")));
    }

    @Test
    void sr0500And2359ShouldStayOnSameVnCalendarDate() {
        LocalDate target = LocalDate.of(2026, 12, 1);
        assertEquals("2026-12-01", DateTimeUtils.toLocalDateString(DateTimeUtils.atVn0500(target)));
        assertEquals("2026-12-01", DateTimeUtils.toLocalDateString(DateTimeUtils.atVn2359(target)));
    }
}
