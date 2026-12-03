package com.englishtracker.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class ClassRaidServiceTest {

    @Test
    void weekStartsOnMonday() {
        assertEquals(LocalDate.of(2026, 11, 30), ClassRaidService.weekStartOf(LocalDate.of(2026, 12, 3)));  // Thu
        assertEquals(LocalDate.of(2026, 11, 30), ClassRaidService.weekStartOf(LocalDate.of(2026, 11, 30))); // Mon
        assertEquals(LocalDate.of(2026, 11, 30), ClassRaidService.weekStartOf(LocalDate.of(2026, 12, 6)));  // Sun
    }

    @Test
    void bossHpScalesWithTheClassButNeverDropsBelowTheMinimum() {
        assertEquals(ClassRaidService.MIN_HP, ClassRaidService.maxHpFor(0));
        assertEquals(ClassRaidService.MIN_HP, ClassRaidService.maxHpFor(1));
        assertEquals(20 * ClassRaidService.HP_PER_STUDENT, ClassRaidService.maxHpFor(20));
    }

    @Test
    void hardWordBossComesOutOnWeekends() {
        assertTrue(ClassRaidService.isHardBossDay(LocalDate.of(2026, 12, 5)));  // Sat
        assertTrue(ClassRaidService.isHardBossDay(LocalDate.of(2026, 12, 6)));  // Sun
        assertFalse(ClassRaidService.isHardBossDay(LocalDate.of(2026, 12, 7))); // Mon
    }

    @Test
    void rankingDropsZeroDamageAndSortsHighestFirst() {
        UUID a = UUID.randomUUID();
        UUID b = UUID.randomUUID();
        UUID c = UUID.randomUUID();
        List<Map.Entry<UUID, Integer>> ranking = ClassRaidService.rank(Map.of(a, 12, b, 0, c, 40));
        assertEquals(List.of(c, a), ranking.stream().map(Map.Entry::getKey).toList());
    }
}
