package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.pvp.MatchEvent.AnswerRejected;
import com.englishtracker.pvp.MatchEvent.HintRevealed;
import com.englishtracker.pvp.MatchEvent.MatchEnded;
import com.englishtracker.pvp.MatchEvent.QuestionResolved;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class MatchEngineTest {
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private MatchEngine engine;

    @BeforeEach
    void setUp() {
        engine = new MatchEngine(a, b);
    }

    private static Question q(String id) {
        return Question.of(new CardData(id, "heavy", "/ˈhevi/", List.of("weighty"), "nặng",
                "The box is heavy.", "http://x/y.mp3"));
    }

    /** Starts a question at {@code start}, lets {@code winner} answer at {@code start + elapsed}, and judges it. */
    private List<MatchEvent> win(UUID winner, String qid, long start, long elapsed) {
        engine.startQuestion(q(qid), start);
        engine.submit(winner, "heavy", start + elapsed, 0);
        return engine.tick(start + elapsed + MatchRules.JUDGE_WINDOW_MS);
    }

    private static QuestionResolved resolved(List<MatchEvent> events) {
        return events.stream().filter(QuestionResolved.class::isInstance).map(QuestionResolved.class::cast)
                .findFirst().orElseThrow();
    }

    @Test
    void startingAQuestionRevealsTierZeroAtOnce() {
        List<MatchEvent> events = engine.startQuestion(q("q1"), 10_000);
        assertEquals(1, events.size());
        assertEquals(0, ((HintRevealed) events.get(0)).hint().tier());
    }

    @Test
    void hintsAppearAtTheirTimeAndOnlyOnce() {
        engine.startQuestion(q("q1"), 0);
        assertTrue(engine.tick(4_999).isEmpty());
        List<MatchEvent> at5 = engine.tick(5_000);
        assertEquals(1, at5.size());
        assertEquals(1, ((HintRevealed) at5.get(0)).hint().tier());
        assertTrue(engine.tick(5_100).isEmpty());
    }

    @Test
    void aSkippedTickRevealsTheMissingTiersInOrder() {
        engine.startQuestion(q("q1"), 0);
        List<MatchEvent> events = engine.tick(15_000);
        assertEquals(List.of(1, 2, 3), events.stream().map(e -> ((HintRevealed) e).hint().tier()).toList());
    }

    @Test
    void theWinnerIsDecidedOnlyAfterTheJudgeWindow() {
        engine.startQuestion(q("q1"), 10_000);
        assertTrue(engine.submit(a, "heavy", 12_000, 0).isEmpty());
        assertTrue(engine.tick(12_249).isEmpty());
        QuestionResolved r = resolved(engine.tick(12_250));
        assertEquals(a, r.winner());
        assertEquals(0, r.tier());
        assertEquals(30, r.damage());
        assertFalse(r.ulti());
        assertEquals(70, engine.hp(b));
        assertEquals(100, engine.hp(a));
        assertEquals("heavy", r.answer());
    }

    @Test
    void theLowerCompensatedTimeWinsEvenIfItArrivedLater() {
        engine.startQuestion(q("q1"), 10_000);
        engine.submit(a, "heavy", 11_000, 0);        // effective 11_000
        engine.submit(b, "heavy", 11_100, 300);      // effective 10_800
        assertEquals(b, resolved(engine.tick(11_250)).winner());
    }

    @Test
    void equalCompensatedTimesGoToTheEarlierArrival() {
        engine.startQuestion(q("q1"), 10_000);
        engine.submit(a, "heavy", 11_000, 0);        // effective 11_000
        engine.submit(b, "heavy", 11_100, 100);      // effective 11_000
        assertEquals(a, resolved(engine.tick(11_250)).winner());
    }

    @Test
    void identicalArrivalsGoToTheFirstSubmitted() {
        engine.startQuestion(q("q1"), 10_000);
        engine.submit(b, "heavy", 11_000, 0);
        engine.submit(a, "heavy", 11_000, 0);
        assertEquals(b, resolved(engine.tick(11_250)).winner());
    }

    @Test
    void latencyCompensationIsCappedAndNeverGoesBeforeTheQuestionStart() {
        engine.startQuestion(q("q1"), 10_000);
        engine.submit(a, "heavy", 10_100, 5_000);    // capped at 300, then floored at the start (10_000)
        engine.submit(b, "heavy", 10_200, 0);
        assertEquals(a, resolved(engine.tick(10_350)).winner());
    }

    @Test
    void theTierFollowsTheCompensatedAnswerTime() {
        assertEquals(1, resolved(win(a, "q1", 0, 5_000)).tier());
        assertEquals(22, ((QuestionResolved) win(a, "q2", 100_000, 5_000).get(0)).damage());
        assertEquals(2, resolved(win(a, "q3", 200_000, 14_900)).tier());
        assertEquals(3, resolved(win(a, "q4", 300_000, 15_000)).tier());
    }

    @Test
    void aWrongAnswerLocksOnlyThatPlayerForOneSecond() {
        engine.startQuestion(q("q1"), 0);
        AnswerRejected wrong = (AnswerRejected) engine.submit(a, "light", 2_000, 0).get(0);
        assertEquals(AnswerRejected.Reason.WRONG, wrong.reason());
        assertEquals(1_000, wrong.lockMs());

        AnswerRejected locked = (AnswerRejected) engine.submit(a, "heavy", 2_400, 0).get(0);
        assertEquals(AnswerRejected.Reason.LOCKED, locked.reason());
        assertEquals(600, locked.lockMs());

        assertTrue(engine.submit(b, "light", 2_100, 0).get(0) instanceof AnswerRejected r
                && r.reason() == AnswerRejected.Reason.WRONG);

        assertTrue(engine.submit(a, "heavy", 3_000, 0).isEmpty());
        assertEquals(a, resolved(engine.tick(3_250)).winner());
    }

    @Test
    void aPlayerCannotRegisterTwoCorrectAnswers() {
        engine.startQuestion(q("q1"), 0);
        engine.submit(a, "heavy", 1_000, 0);
        assertTrue(engine.submit(a, "heavy", 1_050, 0).isEmpty());
        assertEquals(a, resolved(engine.tick(1_250)).winner());
    }

    @Test
    void theThirdWinInARowIsAnUltimateAndResetsTheStreak() {
        win(a, "q1", 0, 15_000);
        win(a, "q2", 100_000, 15_000);
        assertEquals(2, engine.streak(a));
        QuestionResolved third = resolved(win(a, "q3", 200_000, 15_000));
        assertTrue(third.ulti());
        assertEquals(24, third.damage());
        assertEquals(0, engine.streak(a));
        assertEquals(52, engine.hp(b));
    }

    @Test
    void losingAQuestionResetsTheLosersStreak() {
        win(a, "q1", 0, 15_000);
        win(b, "q2", 100_000, 15_000);
        assertEquals(0, engine.streak(a));
        assertEquals(1, engine.streak(b));
        assertFalse(resolved(win(a, "q3", 200_000, 15_000)).ulti());
    }

    @Test
    void zeroHealthEndsTheMatch() {
        win(a, "q1", 0, 1_000);
        win(a, "q2", 100_000, 1_000);
        List<MatchEvent> last = win(a, "q3", 200_000, 1_000);
        assertEquals(0, engine.hp(b));
        assertTrue(last.get(last.size() - 1) instanceof MatchEnded e
                && e.winner().equals(a) && e.reason() == MatchEnded.Reason.HP);
        assertTrue(engine.finished());
        assertEquals(a, engine.winner().orElseThrow());
        assertTrue(engine.submit(b, "heavy", 300_000, 0).isEmpty());
    }

    @Test
    void aQuestionNobodyAnswersTimesOutWithoutDamage() {
        engine.startQuestion(q("q1"), 0);
        assertTrue(engine.tick(29_999).stream().noneMatch(QuestionResolved.class::isInstance));
        QuestionResolved r = resolved(engine.tick(30_000));
        assertNull(r.winner());
        assertEquals(0, r.damage());
        assertEquals(100, engine.hp(a));
        assertEquals(100, engine.hp(b));
    }

    @Test
    void threeTimeoutsInARowAbandonTheMatch() {
        engine.startQuestion(q("q1"), 0);
        engine.tick(30_000);
        engine.startQuestion(q("q2"), 40_000);
        engine.tick(70_000);
        engine.startQuestion(q("q3"), 80_000);
        List<MatchEvent> events = engine.tick(110_000);
        MatchEnded ended = (MatchEnded) events.get(events.size() - 1);
        assertNull(ended.winner());
        assertEquals(MatchEnded.Reason.ABANDONED, ended.reason());
        assertTrue(engine.finished());
    }

    @Test
    void aWonQuestionResetsTheTimeoutCounter() {
        engine.startQuestion(q("q1"), 0);
        engine.tick(30_000);
        engine.startQuestion(q("q2"), 40_000);
        engine.tick(70_000);
        win(a, "q3", 80_000, 1_000);
        engine.startQuestion(q("q4"), 100_000);
        engine.tick(130_000);
        engine.startQuestion(q("q5"), 140_000);
        engine.tick(170_000);
        assertFalse(engine.finished());
    }

    @Test
    void answeringWithNoOpenQuestionIsRejected() {
        AnswerRejected r = (AnswerRejected) engine.submit(a, "heavy", 1_000, 0).get(0);
        assertEquals(AnswerRejected.Reason.NO_QUESTION, r.reason());
        win(a, "q1", 0, 1_000);
        assertEquals(AnswerRejected.Reason.NO_QUESTION,
                ((AnswerRejected) engine.submit(b, "heavy", 5_000, 0).get(0)).reason());
    }

    @Test
    void forfeitingGivesTheOtherPlayerTheMatch() {
        engine.startQuestion(q("q1"), 0);
        MatchEnded e = (MatchEnded) engine.forfeit(a).get(0);
        assertEquals(b, e.winner());
        assertEquals(MatchEnded.Reason.FORFEIT, e.reason());
        assertTrue(engine.forfeit(b).isEmpty());
    }

    @Test
    void wonQuestionsAreTrackedPerPlayer() {
        win(a, "q1", 0, 1_000);
        win(b, "q2", 100_000, 1_000);
        win(a, "q3", 200_000, 1_000);
        assertEquals(List.of("q1", "q3"), engine.wonQuestionIds().get(a));
        assertEquals(List.of("q2"), engine.wonQuestionIds().get(b));
        assertEquals(3, engine.resolvedWins());
    }
}
