package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.pvp.AuditionEngine.Judgment;
import com.englishtracker.pvp.RacingEngine.CornerOutcome;
import com.englishtracker.pvp.RacingEngine.Item;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class RacingEngineTest {
    private static final long W = 9_000;
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private RacingEngine race;

    private static Question q(String w) {
        return Question.of(new CardData(w, w, null, List.of(), "nghĩa", "", null));
    }

    @BeforeEach
    void setUp() {
        race = new RacingEngine(List.of(a, b), new Random(1));
    }

    /** Gain of a correct word typed `at` ms into the window, before combo and scaling (8 corners = scale 1). */
    private static int gainAt(long at) { return RacingEngine.BASE_GAIN + Math.round(RacingEngine.SPEED_RATE * (W - at) / 1000f); }

    private CornerOutcome of(List<CornerOutcome> out, UUID who) {
        return out.stream().filter(o -> o.player().equals(who)).findFirst().orElseThrow();
    }

    /** Plays one corner for one racer: the word opens at `t0`, they answer `at` ms in (or never when null). */
    private CornerOutcome run(RacingEngine r, UUID who, String word, long t0, Long at) {
        r.open(who, q(word), t0, W);
        if (at != null) r.submit(who, word, t0 + at);
        return r.closeCorner(who);
    }

    /** Plays corner `i` for both racers, each on their own clock. */
    private List<CornerOutcome> corner(int i, Long aAt, Long bAt) {
        long t0 = i * 100_000L;
        return List.of(run(race, a, "w" + i, t0, aAt), run(race, b, "w" + i, t0 + 777, bAt));
    }

    @Test
    void gainGrowsWithTheSecondsLeft() {
        assertEquals(42, of(corner(0, 0L, null), a).delta());
        assertEquals(33, of(corner(2, 4_500L, null), a).delta() - 4); // second correct in a row carries +4 combo
        assertEquals(24, of(corner(4, W, null), a).delta() - 8); // third: +8 combo, an answer at the last millisecond gets the base only
    }

    @Test
    void sameMomentSameGain() {
        List<CornerOutcome> out = corner(0, 3_000L, 3_000L);
        assertEquals(of(out, a).delta(), of(out, b).delta());
    }

    @Test
    void positionsStartOnTheCheckpointGrid() {
        assertEquals(RacingEngine.SEGMENT, race.position(a));
        for (int i = 0; i < RacingEngine.CORNERS; i++) run(race, a, "w" + i, i * 100_000L, null);
        assertEquals(RacingEngine.TRACK_LENGTH - RacingEngine.MAX_BEHIND, race.position(a), "misses stack up behind the finish, but only so far");
    }

    @Test
    void perfectGoodAndMissMoveYouForwardMoreOrBack() {
        List<CornerOutcome> out = corner(0, 500L, 8_000L);
        assertEquals(Judgment.PERFECT, of(out, a).judgment());
        assertEquals(gainAt(500), of(out, a).delta());
        assertEquals(gainAt(8_000), of(out, b).delta());
        List<CornerOutcome> next = corner(1, null, 500L);
        assertEquals(-20, of(next, a).delta());
    }

    @Test
    void theGapAddsToTheCheckpointPosition() {
        corner(0, 500L, null);
        assertEquals(RacingEngine.SEGMENT * 2 + gainAt(500), race.position(a));
        assertEquals(RacingEngine.SEGMENT * 2 - 20, race.position(b));
    }

    @Test
    void aWrongTryDoesNotMoveYouAndAMissCannotPushYouBehindTheStart() {
        race.open(a, q("w0"), 0, W);
        assertEquals(AuditionEngine.SubmitResult.Kind.WRONG, race.submit(a, "zzz", 100).kind());
        race.closeCorner(a);
        for (int i = 1; i < 30; i++) run(race, a, "w" + i, i * 100_000L, null);
        assertTrue(race.gap(a) >= -RacingEngine.MAX_BEHIND);
    }

    @Test
    void comboAddsABonus() {
        corner(0, 500L, null);
        CornerOutcome second = of(corner(1, 500L, null), a);
        assertEquals(gainAt(500) + 4, second.delta());
    }

    @Test
    void mysteryBoxesOnlyAppearAtBoxCornersAndOnlyForPlayersWhoAnswered() {
        for (int i = 0; i < RacingEngine.CORNERS; i++) {
            List<CornerOutcome> out = corner(i, 500L, null);
            assertEquals(RacingEngine.hasMysteryBox(i), of(out, a).item() != null, "corner " + i);
            assertNull(of(out, b).item());
        }
    }

    @Test
    void aBoostAddsDistanceAndTheShieldDoesNotAndSlowNeverStaysWithTheLeader() {
        boolean sawBoost = false, sawShield = false;
        for (int seed = 0; seed < 60; seed++) {
            RacingEngine r = new RacingEngine(List.of(a, b), new Random(seed));
            run(r, a, "w", 0L, null); // corner 0: a stumbles, so b below is never ahead
            int start = r.gap(a);
            CornerOutcome oa = run(r, a, "x", 100_000L, 100L); // corner 1 carries a box
            // b has not moved, so a is already in front once back on form and a slow prize turns into a boost.
            if (oa.item() == Item.BOOST) { sawBoost = true; assertEquals(start + gainAt(100) + RacingEngine.BOOST, r.gap(a)); }
            if (oa.item() == Item.SHIELD) { sawShield = true; assertEquals(start + gainAt(100), r.gap(a)); }
            assertNotEquals(Item.SLOW_LEADER, oa.item());
        }
        assertTrue(sawBoost && sawShield);
    }

    @Test
    void aSlowPrizeHitsTheLeaderWhenYouAreBehind() {
        boolean hit = false;
        for (int seed = 0; seed < 100 && !hit; seed++) {
            RacingEngine r = new RacingEngine(List.of(a, b), new Random(seed));
            run(r, b, "w", 0L, 100L); // b is quick at corner 0 (+gain), and is now heading to corner 1
            run(r, b, "x", 50_000L, null); // and stumbles on corner 1 (-20) but still stays ahead of a's checkpoint
            run(r, a, "w", 0L, null); // a: -20 at corner 0
            CornerOutcome oa = run(r, a, "x", 100_000L, 8_000L); // a answers corner 1 late: a box
            if (oa.item() == Item.SLOW_LEADER) {
                hit = true;
                assertEquals(gainAt(100) - 20 - RacingEngine.SLOW, r.gap(b));
            }
        }
        assertTrue(hit, "slow was drawn at least once");
    }

    @Test
    void aShieldCancelsTheNextStumble() {
        for (int seed = 0; seed < 200; seed++) {
            RacingEngine r = new RacingEngine(List.of(a, b), new Random(seed));
            run(r, a, "w", 0L, 100L);
            CornerOutcome oa = run(r, a, "x", 100_000L, 100L); // corner 1 carries a box
            if (oa.item() != Item.SHIELD) continue;
            int before = r.gap(a);
            CornerOutcome miss = run(r, a, "y", 200_000L, null);
            assertEquals(0, miss.delta());
            assertEquals(before, r.gap(a));
            assertEquals(-20, run(r, a, "z", 300_000L, null).delta());
            return;
        }
        fail("never drew a shield");
    }

    @Test
    void racersRunOnClocksOfTheirOwn() {
        run(race, a, "w0", 0L, 100L);
        run(race, a, "w1", 5_000L, 100L);
        assertEquals(2, race.corner(a));
        assertEquals(0, race.corner(b), "b has not moved: nobody waits for anybody");
        run(race, b, "w0", 20_000L, null);
        assertEquals(1, race.corner(b));
        assertFalse(race.allFinished());
    }

    @Test
    void theRaceIsOverOnceEveryRacerStillInIsHome() {
        for (int i = 0; i < RacingEngine.CORNERS; i++) run(race, a, "w" + i, i * 10_000L, 100L);
        assertTrue(race.finished(a));
        assertFalse(race.allFinished());
        race.remove(b);
        assertTrue(race.allFinished());
    }

    @Test
    void theRankingFollowsPositionAndTiesShareAPlace() {
        corner(0, 500L, 500L);
        assertEquals(1, race.ranking().get(0).place());
        assertEquals(1, race.ranking().get(1).place());
        corner(1, 500L, null);
        var r = race.ranking();
        assertEquals(a, r.get(0).player());
        assertEquals(2, r.get(1).place());
    }

    @Test
    void whoeverCrossesTheLineFirstWinsWhateverTheirPoints() {
        corner(0, 500L, null); // a is far ahead on points
        race.arrive(b, 1_000);
        race.arrive(a, 2_000);
        var r = race.ranking();
        assertEquals(b, r.get(0).player());
        assertEquals(1, r.get(0).place());
        assertEquals(2, r.get(1).place());
    }

    @Test
    void terrainFollowsTheThirdsOfTheTrack() {
        assertEquals(0, RacingEngine.terrainAt(0));
        assertEquals(0, RacingEngine.terrainAt(RacingEngine.TRACK_LENGTH / 3 - 1));
        assertEquals(1, RacingEngine.terrainAt(RacingEngine.TRACK_LENGTH / 3 + 1));
        assertEquals(2, RacingEngine.terrainAt(RacingEngine.TRACK_LENGTH));
        assertEquals(2, RacingEngine.terrainAt(RacingEngine.TRACK_LENGTH + 500));
        assertEquals(0, RacingEngine.terrainAt(-50));
    }

    @Test
    void aRemovedPlayerStopsBeingTracked() {
        race.remove(b);
        race.open(b, q("q"), 0, W);
        assertEquals(AuditionEngine.SubmitResult.Kind.IGNORED, race.submit(b, "q", 10).kind());
        assertEquals(1, race.activePlayers());
    }

    @Test
    void oneCornerPerWordWithinTheLimits() {
        assertEquals(RacingEngine.MIN_CORNERS, RacingEngine.cornersFor(2));
        assertEquals(17, RacingEngine.cornersFor(17));
        assertEquals(RacingEngine.MAX_CORNERS, RacingEngine.cornersFor(400));
    }

    @Test
    void longRacesScaleTheGainsSoTheTrackStillFits() {
        RacingEngine long20 = new RacingEngine(List.of(a, b), new Random(1), 20);
        int best = 0;
        for (int i = 0; i < 20; i++) {
            long t0 = i * 100_000L;
            run(long20, a, "w" + i, t0, 100L);
        }
        best = long20.gap(a);
        // 8 corners of perfect answers earn about 8*60 + items; 20 corners must stay in the same ballpark.
        assertTrue(best < 700, "gap was " + best);
        assertEquals(RacingEngine.TRACK_LENGTH, long20.position(a) - long20.gap(a));
    }

    @Test
    void mysteryBoxesSitOnEverySecondCornerExceptTheLast() {
        assertEquals(List.of(1, 3, 5), new RacingEngine(List.of(a, b), new Random(1), 8).mysteryCorners());
        assertEquals(List.of(1, 3, 5, 7, 9, 11, 13, 15, 17), new RacingEngine(List.of(a, b), new Random(1), 20).mysteryCorners());
    }
}
