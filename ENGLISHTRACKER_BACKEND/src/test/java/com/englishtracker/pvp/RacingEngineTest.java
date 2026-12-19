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

    /** Plays corner `i` (0-based): a answers at `aAt` (or never when null), b likewise. */
    private List<CornerOutcome> corner(int i, Long aAt, Long bAt) {
        long t0 = i * 100_000L;
        race.startCorner(q("w" + i), i, t0, W);
        if (aAt != null) race.submit(a, "w" + i, t0 + aAt);
        if (bAt != null) race.submit(b, "w" + i, t0 + bAt);
        return race.closeCorner();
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
        assertEquals(RacingEngine.SEGMENT, race.position(a, 0));
        assertEquals(RacingEngine.TRACK_LENGTH, race.position(a, RacingEngine.CORNERS - 1));
    }

    @Test
    void perfectGoodAndMissMoveYouForwardMoreOrBack() {
        List<CornerOutcome> out = corner(0, 500L, 8_000L);
        assertEquals(Judgment.PERFECT, of(out, a).judgment());
        assertEquals(gainAt(500), of(out, a).delta());
        assertEquals(gainAt(8_000), of(out, b).delta());
        List<CornerOutcome> next = corner(2, null, 500L);
        assertEquals(-20, of(next, a).delta());
    }

    @Test
    void theGapAddsToTheCheckpointPosition() {
        corner(0, 500L, null);
        assertEquals(RacingEngine.SEGMENT * 2 + gainAt(500), race.position(a, 1));
        assertEquals(RacingEngine.SEGMENT * 2 - 20, race.position(b, 1));
    }

    @Test
    void aWrongTryDoesNotMoveYouAndAMissCannotPushYouBehindTheStart() {
        race.startCorner(q("w0"), 0, 0, W);
        assertEquals(AuditionEngine.SubmitResult.Kind.WRONG, race.submit(a, "zzz", 100).kind());
        race.closeCorner();
        for (int i = 1; i < 30; i++) corner(i, null, null);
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
            r.startCorner(q("x"), 1, 0, W);
            r.submit(a, "x", 100);
            CornerOutcome oa = r.closeCorner().stream().filter(o -> o.player().equals(a)).findFirst().orElseThrow();
            // a leads (b missed), so a slow prize turns into a boost.
            if (oa.item() == Item.BOOST) { sawBoost = true; assertEquals(gainAt(100) + RacingEngine.BOOST, r.gap(a)); }
            if (oa.item() == Item.SHIELD) { sawShield = true; assertEquals(gainAt(100), r.gap(a)); }
            assertNotEquals(Item.SLOW_LEADER, oa.item());
        }
        assertTrue(sawBoost && sawShield);
    }

    @Test
    void aSlowPrizeHitsTheLeaderWhenYouAreBehind() {
        boolean hit = false;
        for (int seed = 0; seed < 100 && !hit; seed++) {
            RacingEngine r = new RacingEngine(List.of(a, b), new Random(seed));
            r.startCorner(q("w"), 0, 0, W);
            r.submit(b, "w", 100);
            r.closeCorner(); // b +40, a -20
            r.startCorner(q("x"), 1, 100_000, W);
            r.submit(a, "x", 108_000);
            CornerOutcome oa = r.closeCorner().stream().filter(o -> o.player().equals(a)).findFirst().orElseThrow();
            if (oa.item() == Item.SLOW_LEADER) {
                hit = true;
                assertEquals(gainAt(100) - 20 - RacingEngine.SLOW, r.gap(b)); // b missed corner 1, then got slowed
            }
        }
        assertTrue(hit, "slow was drawn at least once");
    }

    @Test
    void aShieldCancelsTheNextStumble() {
        for (int seed = 0; seed < 200; seed++) {
            RacingEngine r = new RacingEngine(List.of(a, b), new Random(seed));
            r.startCorner(q("x"), 1, 0, W);
            r.submit(a, "x", 100);
            CornerOutcome oa = r.closeCorner().stream().filter(o -> o.player().equals(a)).findFirst().orElseThrow();
            if (oa.item() != Item.SHIELD) continue;
            int before = r.gap(a);
            r.startCorner(q("y"), 2, 100_000, W);
            CornerOutcome miss = r.closeCorner().stream().filter(o -> o.player().equals(a)).findFirst().orElseThrow();
            assertEquals(0, miss.delta());
            assertEquals(before, r.gap(a));
            r.startCorner(q("z"), 3, 200_000, W);
            assertEquals(-20, r.closeCorner().stream().filter(o -> o.player().equals(a)).findFirst().orElseThrow().delta());
            return;
        }
        fail("never drew a shield");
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
        race.startCorner(q("q"), 0, 0, W);
        assertEquals(1, race.closeCorner().size());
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
            long20.startCorner(q("w" + i), i, t0, W);
            long20.submit(a, "w" + i, t0 + 100);
            long20.closeCorner();
        }
        best = long20.gap(a);
        // 8 corners of perfect answers earn about 8*60 + items; 20 corners must stay in the same ballpark.
        assertTrue(best < 700, "gap was " + best);
        assertEquals(TRACKLESS_SEGMENT(20), long20.position(a, 0) - long20.gap(a));
    }

    private static int TRACKLESS_SEGMENT(int corners) { return RacingEngine.TRACK_LENGTH / corners; }

    @Test
    void mysteryBoxesSitOnEverySecondCornerExceptTheLast() {
        assertEquals(List.of(1, 3, 5), new RacingEngine(List.of(a, b), new Random(1), 8).mysteryCorners());
        assertEquals(List.of(1, 3, 5, 7, 9, 11, 13, 15, 17), new RacingEngine(List.of(a, b), new Random(1), 20).mysteryCorners());
    }
}
