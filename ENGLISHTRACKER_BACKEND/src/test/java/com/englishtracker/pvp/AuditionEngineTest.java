package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.pvp.AuditionEngine.Judgment;
import com.englishtracker.pvp.AuditionEngine.Outcome;
import com.englishtracker.pvp.AuditionEngine.SubmitResult;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class AuditionEngineTest {
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private AuditionEngine engine;
    private static final long WINDOW = 10_000;

    private static Question q(String id, String word) {
        return Question.of(new CardData(id, word, null, List.of(), "nghĩa", "", null));
    }

    @BeforeEach
    void setUp() {
        engine = new AuditionEngine(List.of(a, b));
    }

    @Test
    void anAnswerInTheFirstFortyPercentIsPerfect() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        SubmitResult r = engine.submit(a, "Cat", 3_999);
        assertEquals(SubmitResult.Kind.ACCEPTED, r.kind());
        assertEquals(Judgment.PERFECT, r.outcome().judgment());
        assertEquals(100, r.outcome().points());
    }

    @Test
    void aLaterCorrectAnswerIsGood() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        SubmitResult r = engine.submit(a, "cat", 4_001);
        assertEquals(Judgment.GOOD, r.outcome().judgment());
        assertEquals(60, r.outcome().points());
    }

    @Test
    void everyoneCanScoreTheSameWord() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        assertEquals(SubmitResult.Kind.ACCEPTED, engine.submit(a, "cat", 1_000).kind());
        assertEquals(SubmitResult.Kind.ACCEPTED, engine.submit(b, "cat", 6_000).kind());
        assertTrue(engine.allJudged());
    }

    @Test
    void aSecondAnswerFromTheSamePlayerIsIgnored() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        engine.submit(a, "cat", 1_000);
        assertEquals(SubmitResult.Kind.IGNORED, engine.submit(a, "cat", 2_000).kind());
    }

    @Test
    void aWrongAnswerLocksTheInputForOneSecondThenAllowsARetry() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        SubmitResult w = engine.submit(a, "dog", 1_000);
        assertEquals(SubmitResult.Kind.WRONG, w.kind());
        assertEquals(1_000, w.lockMs());
        assertEquals(SubmitResult.Kind.LOCKED, engine.submit(a, "cat", 1_500).kind());
        assertEquals(Judgment.PERFECT, engine.submit(a, "cat", 2_100).outcome().judgment());
    }

    @Test
    void answersOutsideTheWindowAreIgnored() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        assertEquals(SubmitResult.Kind.IGNORED, engine.submit(a, "cat", WINDOW + 1).kind());
    }

    @Test
    void closingTheRoundMissesEveryoneWhoDidNotAnswer() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        engine.submit(a, "cat", 1_000);
        List<Outcome> out = engine.closeRound();
        assertEquals(2, out.size());
        assertEquals(Judgment.PERFECT, out.get(0).judgment());
        assertEquals(Judgment.MISS, out.get(1).judgment());
        assertEquals(0, out.get(1).points());
    }

    @Test
    void comboAddsABonusAndAMissResetsIt() {
        for (int i = 0; i < 3; i++) {
            engine.startRound(q("" + i, "w"), i * WINDOW, WINDOW);
            SubmitResult r = engine.submit(a, "w", i * WINDOW + 500);
            assertEquals(100 + 10 * i, r.outcome().points(), "round " + i);
            assertEquals(i + 1, r.outcome().combo());
            engine.closeRound();
        }
        engine.startRound(q("m", "w"), 3 * WINDOW, WINDOW);
        engine.closeRound();
        engine.startRound(q("n", "w"), 4 * WINDOW, WINDOW);
        assertEquals(100, engine.submit(a, "w", 4 * WINDOW + 500).outcome().points());
    }

    @Test
    void theComboBonusIsCappedAtFiftyPoints() {
        for (int i = 0; i < 9; i++) {
            engine.startRound(q("" + i, "w"), i * WINDOW, WINDOW);
            SubmitResult r = engine.submit(a, "w", i * WINDOW + 500);
            if (i >= 6) assertEquals(150, r.outcome().points());
            engine.closeRound();
        }
    }

    @Test
    void rankingOrdersByScoreAndTiesShareAPlace() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        engine.submit(a, "cat", 500);
        engine.submit(b, "cat", 500);
        engine.closeRound();
        engine.startRound(q("2", "dog"), WINDOW, WINDOW);
        engine.submit(a, "dog", WINDOW + 500);
        engine.closeRound();
        var ranking = engine.ranking();
        assertEquals(a, ranking.get(0).player());
        assertEquals(1, ranking.get(0).place());
        assertEquals(2, ranking.get(1).place());
        assertEquals(2, ranking.get(0).perfects());
        assertEquals(1, ranking.get(1).misses());
    }

    @Test
    void aRemovedPlayerNoLongerBlocksTheRoundFromClosingEarly() {
        engine.startRound(q("1", "cat"), 0, WINDOW);
        engine.submit(a, "cat", 500);
        assertFalse(engine.allJudged());
        engine.remove(b);
        assertTrue(engine.allJudged());
    }
}
