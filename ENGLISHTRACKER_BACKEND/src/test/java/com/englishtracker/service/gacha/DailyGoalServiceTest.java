package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.service.gacha.DailyGoalService.DailyGoalResult;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class DailyGoalServiceTest {
    private final InMemoryGachaStore store = new InMemoryGachaStore();
    private final CoinService coins = new CoinService(store);
    private final DailyGoalService goals = new DailyGoalService(store, coins);
    private final UUID student = UUID.randomUUID();
    private static final LocalDate D = LocalDate.of(2026, 3, 2);

    @Test
    void fiftyCorrectWordsInADayPayOneHundredCoinsOnce() {
        DailyGoalResult first = goals.addCorrectWords(student, 30, D);
        assertFalse(first.goalReached());
        assertEquals(0, first.coinsGranted());
        DailyGoalResult second = goals.addCorrectWords(student, 20, D);
        assertTrue(second.goalReached());
        assertEquals(100, second.coinsGranted());
        DailyGoalResult third = goals.addCorrectWords(student, 40, D);
        assertTrue(third.goalReached());
        assertEquals(0, third.coinsGranted());
        assertEquals(100, coins.balance(student));
    }

    @Test
    void sevenConsecutiveGoalDaysGrantAFreeDiscoveryBagAndResetTheStreak() {
        for (int i = 0; i < 6; i++) {
            DailyGoalResult r = goals.addCorrectWords(student, 50, D.plusDays(i));
            assertEquals(i + 1, r.streakDays());
            assertFalse(r.freeKhamPhaGranted());
        }
        DailyGoalResult seventh = goals.addCorrectWords(student, 50, D.plusDays(6));
        assertTrue(seventh.freeKhamPhaGranted());
        assertEquals(0, seventh.streakDays());
        assertEquals(1, store.loadState(student).freeKhamPha());
    }

    @Test
    void missingADayResetsTheStreak() {
        goals.addCorrectWords(student, 50, D);
        goals.addCorrectWords(student, 50, D.plusDays(1));
        DailyGoalResult after = goals.addCorrectWords(student, 50, D.plusDays(3));
        assertEquals(1, after.streakDays());
    }

    @Test
    void wordsDoNotCarryOverToTheNextDay() {
        goals.addCorrectWords(student, 49, D);
        DailyGoalResult next = goals.addCorrectWords(student, 10, D.plusDays(1));
        assertFalse(next.goalReached());
    }
}
