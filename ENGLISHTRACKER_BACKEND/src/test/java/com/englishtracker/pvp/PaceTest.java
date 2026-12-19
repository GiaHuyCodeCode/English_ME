package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class PaceTest {
    @Test
    void noPaceMeansNormalAndNamesAreCaseInsensitive() {
        assertEquals(Pace.NORMAL, Pace.parse(null));
        assertEquals(Pace.NORMAL, Pace.parse(" "));
        assertEquals(Pace.FAST, Pace.parse("fast"));
        assertEquals(Pace.SLOW, Pace.parse("SLOW"));
        assertThrows(IllegalArgumentException.class, () -> Pace.parse("warp"));
    }

    @Test
    void fasterPacesGiveLessTimeInEveryMode() {
        assertTrue(Pace.FAST.duelTimeoutMs() < Pace.NORMAL.duelTimeoutMs() && Pace.NORMAL.duelTimeoutMs() < Pace.SLOW.duelTimeoutMs());
        assertTrue(Pace.FAST.auditionMinWindowMs() < Pace.NORMAL.auditionMinWindowMs() && Pace.NORMAL.auditionMinWindowMs() < Pace.SLOW.auditionMinWindowMs());
        assertTrue(Pace.FAST.racingWindowMs() < Pace.NORMAL.racingWindowMs() && Pace.NORMAL.racingWindowMs() < Pace.SLOW.racingWindowMs());
        assertEquals(MatchRules.QUESTION_TIMEOUT_MS, Pace.NORMAL.duelTimeoutMs());
        assertEquals(RacingRunner.WINDOW_MS, Pace.NORMAL.racingWindowMs());
        assertEquals(AuditionRunner.MIN_WINDOW_MS, Pace.NORMAL.auditionMinWindowMs());
    }

    @Test
    void settingsCarryThePaceAndDefaultToNormal() {
        assertEquals(Pace.NORMAL, QuestionSettings.parse(null, null).pace());
        assertEquals(Pace.SLOW, QuestionSettings.parse(List.of("MEANING"), false, "slow").pace());
        assertThrows(IllegalArgumentException.class, () -> QuestionSettings.parse(null, null, "warp"));
    }

    @Test
    void auditionWindowsStayWholeBarsAndGrowWithThePace() {
        long bar = 8 * AuditionRunner.beatMs(123);
        long fast = AuditionRunner.windowMs(123, Pace.FAST.auditionMinWindowMs());
        long normal = AuditionRunner.windowMs(123, Pace.NORMAL.auditionMinWindowMs());
        long slow = AuditionRunner.windowMs(123, Pace.SLOW.auditionMinWindowMs());
        assertTrue(fast < normal && normal < slow);
        for (long w : List.of(fast, normal, slow)) assertEquals(0, w % bar);
        assertEquals(AuditionRunner.windowMs(123), normal);
    }

    @Test
    void aFasterDuelTimesOutSooner() {
        UUID a = UUID.randomUUID();
        UUID b = UUID.randomUUID();
        assertEquals(Pace.FAST.duelTimeoutMs(), new MatchEngine(a, b, Pace.FAST.duelTimeoutMs()).questionTimeoutMs());
        assertEquals(MatchRules.QUESTION_TIMEOUT_MS, new MatchEngine(a, b).questionTimeoutMs());
    }

    @Test
    void aCustomSecondsPerWordOverridesThePaceInEveryMode() {
        QuestionSettings s = QuestionSettings.parse(null, null, "SLOW", 20);
        assertEquals(20_000, s.duelTimeoutMs());
        assertEquals(20_000, s.auditionMinWindowMs());
        assertEquals(20_000, s.racingWindowMs());
        assertEquals(Pace.SLOW.duelTimeoutMs(), QuestionSettings.parse(null, null, "SLOW").duelTimeoutMs());
    }

    @Test
    void customSecondsOutsideTheRangeAreRejected() {
        assertThrows(IllegalArgumentException.class, () -> QuestionSettings.parse(null, null, null, 4));
        assertThrows(IllegalArgumentException.class, () -> QuestionSettings.parse(null, null, null, 91));
        assertEquals(5_000, QuestionSettings.parse(null, null, null, 5).racingWindowMs());
        assertEquals(90_000, QuestionSettings.parse(null, null, null, 90).racingWindowMs());
    }
}
