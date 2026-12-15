package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.englishtracker.service.gacha.RewardService.RewardResult;
import com.englishtracker.service.gacha.RewardService.SessionKind;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class RewardServiceTest {
    // 23:59:59 on 1 Jan and 00:00:01 on 2 Jan, Vietnam time (UTC+7)
    private static final Instant BEFORE_MIDNIGHT = Instant.parse("2026-01-01T16:59:59Z");
    private static final Instant AFTER_MIDNIGHT = Instant.parse("2026-01-01T17:00:01Z");

    private final InMemoryGachaStore store = new InMemoryGachaStore();
    private final CoinService coins = new CoinService(store);
    private final RewardService rewards = new RewardService(coins, store);
    private final UUID student = UUID.randomUUID();

    private RewardResult practice(String lesson, int correct, int streak, Instant at) {
        return rewards.awardSession(student, UUID.randomUUID(), SessionKind.PRACTICE, lesson, correct, streak, at);
    }

    @Test
    void aPerfectQuestPays111() {
        RewardResult r = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(111, r.coins());
        assertEquals(111, coins.balance(student));
    }

    @Test
    void aQuestPaysOnlyOncePerAssignmentAndLaterRunsCountAsPractice() {
        rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 20, BEFORE_MIDNIGHT);
        RewardResult again = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(44, again.coins());
        assertEquals(1, again.attemptNo());
    }

    @Test
    void practiceShrinksPerAttemptThenStops() {
        assertEquals(44, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).coins());
        assertEquals(28, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).coins());
        assertEquals(11, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).coins());
        RewardResult fourth = practice("lesson-a", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(0, fourth.coins());
        assertTrue(fourth.capped());
        assertEquals(44 + 28 + 11, coins.balance(student));
    }

    @Test
    void differentLessonsHaveTheirOwnAttempts() {
        practice("lesson-a", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(1, practice("lesson-b", 24, 20, BEFORE_MIDNIGHT).attemptNo());
    }

    @Test
    void attemptsResetAtMidnightVietnamTime() {
        practice("lesson-a", 24, 20, BEFORE_MIDNIGHT);
        practice("lesson-a", 24, 20, BEFORE_MIDNIGHT);
        RewardResult next = practice("lesson-a", 24, 20, AFTER_MIDNIGHT);
        assertEquals(1, next.attemptNo());
        assertEquals(44, next.coins());
    }

    @Test
    void aStreakLongerThanTheCorrectAnswersIsCutToTheAnswers() {
        RewardResult r = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-2", 5, 20, BEFORE_MIDNIGHT);
        assertEquals(20 + 8 + 5, r.coins()); // 5 correct answers can hold a streak of at most 5
    }

    @Test
    void finishingTheSameSessionTwiceDoesNotPayTwice() {
        UUID session = UUID.randomUUID();
        RewardResult first = rewards.awardSession(student, session, SessionKind.PRACTICE, "lesson-a", 24, 20, BEFORE_MIDNIGHT);
        RewardResult retry = rewards.awardSession(student, session, SessionKind.PRACTICE, "lesson-a", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(44, first.coins());
        assertEquals(first, retry); // the retry is told what was paid, not paid again
        assertEquals(44, coins.balance(student));
    }

    @Test
    void rewardForReturnsWhatAFinishedSessionWasPaid() {
        UUID session = UUID.randomUUID();
        assertNull(rewards.rewardFor(student, session));
        RewardResult paid = rewards.awardSession(student, session, SessionKind.QUEST, "quest-9", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(paid, rewards.rewardFor(student, session));
    }
}
