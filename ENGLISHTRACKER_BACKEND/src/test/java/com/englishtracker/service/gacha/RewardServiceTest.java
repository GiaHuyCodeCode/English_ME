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
        return rewards.awardSession(student, UUID.randomUUID(), SessionKind.PRACTICE, lesson, correct, correct, streak, at);
    }

    private RewardResult review(String batch, int correct, Instant at) {
        return rewards.awardSession(student, UUID.randomUUID(), SessionKind.REVIEW, batch, correct, correct, 0, at);
    }

    @Test
    void selfReviewBatchesShareOneBasePayPerDay() {
        // 60 base + 40 x 5 = 260, at 80 % for the first run of a word set.
        assertEquals(208, review("batch-1", 40, BEFORE_MIDNIGHT).coins());
        // Later batches that day earn their correct answers only: 200 at 80 %.
        assertEquals(160, review("batch-2", 40, BEFORE_MIDNIGHT).coins());
        assertEquals(160, review("batch-3", 40, BEFORE_MIDNIGHT).coins());
        assertEquals(528, coins.balance(student));
        // A new day pays the base again.
        assertEquals(208, review("batch-4", 40, BEFORE_MIDNIGHT.plusSeconds(86_400)).coins());
    }

    @Test
    void aPerfectQuestPays235() {
        RewardResult r = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 24, 20, BEFORE_MIDNIGHT);
        assertEquals(235, r.coins());
        assertEquals(235, coins.balance(student));
    }

    @Test
    void aQuestPaysOnlyOncePerAssignmentAndLaterRunsCountAsPractice() {
        rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 24, 20, BEFORE_MIDNIGHT);
        RewardResult again = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 24, 20, BEFORE_MIDNIGHT);
        assertEquals(188, again.coins());
        assertEquals(1, again.attemptNo());
    }

    @Test
    void practiceShrinksPerAttemptThenStops() {
        assertEquals(188, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).coins());
        assertEquals(118, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).coins());
        assertEquals(59, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).coins());
        RewardResult fourth = practice("lesson-a", 24, 20, BEFORE_MIDNIGHT);
        assertEquals(0, fourth.coins());
        assertTrue(fourth.capped());
        assertEquals(188 + 118 + 59, coins.balance(student));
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
        assertEquals(188, next.coins());
    }

    @Test
    void aStreakLongerThanTheCorrectAnswersIsCutToTheAnswers() {
        RewardResult r = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-2", 5, 5, 20, BEFORE_MIDNIGHT);
        assertEquals(60 + 25 + 5, r.coins()); // 5 correct answers can hold a streak of at most 5
    }

    @Test
    void finishingTheSameSessionTwiceDoesNotPayTwice() {
        UUID session = UUID.randomUUID();
        RewardResult first = rewards.awardSession(student, session, SessionKind.PRACTICE, "lesson-a", 24, 24, 20, BEFORE_MIDNIGHT);
        RewardResult retry = rewards.awardSession(student, session, SessionKind.PRACTICE, "lesson-a", 24, 24, 20, BEFORE_MIDNIGHT);
        assertEquals(188, first.coins());
        assertEquals(first, retry); // the retry is told what was paid, not paid again
        assertEquals(188, coins.balance(student));
    }

    @Test
    void rewardForReturnsWhatAFinishedSessionWasPaid() {
        UUID session = UUID.randomUUID();
        assertNull(rewards.rewardFor(student, session));
        RewardResult paid = rewards.awardSession(student, session, SessionKind.QUEST, "quest-9", 24, 24, 20, BEFORE_MIDNIGHT);
        assertEquals(paid, rewards.rewardFor(student, session));
    }

    @Test
    void aRunWithNothingRightPaysNothingAndKeepsTheQuestForARealAttempt() {
        RewardResult none = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 0, 10, 0, BEFORE_MIDNIGHT);
        assertEquals(0, none.coins());
        assertEquals(0, none.attemptNo());
        assertEquals(0, coins.balance(student));
        RewardResult real = rewards.awardSession(student, UUID.randomUUID(), SessionKind.QUEST, "quest-1", 24, 24, 20, BEFORE_MIDNIGHT);
        assertEquals(235, real.coins());
        assertEquals(0, real.attemptNo());
    }

    @Test
    void aRunWithNothingRightDoesNotUseUpAPracticeAttempt() {
        rewards.awardSession(student, UUID.randomUUID(), SessionKind.PRACTICE, "lesson-a", 0, 10, 0, BEFORE_MIDNIGHT);
        assertEquals(1, practice("lesson-a", 24, 20, BEFORE_MIDNIGHT).attemptNo());
    }
}
