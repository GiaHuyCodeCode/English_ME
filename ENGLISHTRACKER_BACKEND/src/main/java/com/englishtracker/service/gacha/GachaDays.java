package com.englishtracker.service.gacha;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

/** The gacha day starts at 00:00 Vietnam time (UTC+7). */
public final class GachaDays {
    public static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");

    private GachaDays() {}

    public static LocalDate dayOf(Instant at) {
        return at.atZone(VIETNAM).toLocalDate();
    }
}
