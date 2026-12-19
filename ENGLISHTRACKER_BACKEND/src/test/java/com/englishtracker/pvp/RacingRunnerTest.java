package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class RacingRunnerTest {
    private static final long CRUISE = RacingRunner.CRUISE_MS;
    private static final long WINDOW = RacingRunner.WINDOW_MS;
    private static final long LAP = CRUISE + WINDOW;

    private final AtomicLong now = new AtomicLong(1_000_000);
    private final ManualScheduler scheduler = new ManualScheduler(now);
    private final RecordingBroadcaster out = new RecordingBroadcaster();
    private final InMemoryRoomRegistry registry = new InMemoryRoomRegistry();
    private final List<CardData> deck = new ArrayList<>();
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private final UUID c = UUID.randomUUID();
    private RoomService roomService;
    private RacingRunner runner;
    private Room room;
    private static final int DECK = 12;
    /** Points are scaled by 8 / corners, and the track is cut into one segment per corner. */
    private static final int SEG = RacingEngine.TRACK_LENGTH / DECK;
    private static final int GAIN = Math.round((RacingEngine.BASE_GAIN + RacingEngine.SPEED_RATE * 8.5f) * 8f / DECK);
    private static final int LOSS = Math.round(20 * 8f / DECK);
    private long t0;

    @BeforeEach
    void setUp() {
        for (int i = 0; i < DECK; i++) {
            deck.add(new CardData("c" + i, "word" + i, "/p/", List.of("syn" + i), "nghia" + i,
                    "This is word" + i + " here.", "http://a/" + i + ".mp3"));
        }
        CardSource cards = src -> deck;
        roomService = new RoomService(registry, cards, now::get, new Random(3));
        runner = new RacingRunner(registry, cards, out, scheduler, now::get, new Random(5), r -> { });
        room = roomService.create(a, "Anna", "x", Visibility.PUBLIC, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.DEFAULT, RoomMode.RACING, null);
        roomService.join(room.code(), b, "Bao", "y");
        roomService.join(room.code(), c, "Chi", "z");
    }

    private void start() {
        for (UUID u : List.of(a, b, c)) {
            room.setPlayers(room.players().stream().map(p -> p.studentId().equals(u) ? p.withReady(true) : p).toList());
        }
        t0 = now.get() + MatchRules.COUNTDOWN_MS;
        runner.maybeStart(room);
    }

    private long windowOpens(int corner) { return t0 + corner * LAP + CRUISE; }

    private String qid(UUID who) { return (String) out.last(who, "question_start").data().get("questionId"); }

    private String wordOf(String id) { return deck.stream().filter(x -> x.id().equals(id)).findFirst().orElseThrow().word(); }

    @Test
    void aRacingRoomTakesFourPlayers() {
        assertEquals(4, room.capacity());
        roomService.join(room.code(), UUID.randomUUID(), "D", "x");
        assertThrows(com.englishtracker.common.ApiException.class, () -> roomService.join(room.code(), UUID.randomUUID(), "E", "x"));
    }

    @Test
    void theRaceStartsWithACruiseThenTheCornerWord() {
        start();
        scheduler.runUntil(t0);
        Map<String, Object> st = out.last(a, "race_start").data();
        assertEquals(DECK, st.get("corners")); // one corner per word
        assertEquals(List.of(1, 3, 5, 7, 9), st.get("mysteryCorners"));
        assertEquals(CRUISE, st.get("cruiseMs"));
        assertEquals(WINDOW, st.get("windowMs"));
        Map<String, Object> cruise = out.last(a, "race_cruise").data();
        assertEquals(0, cruise.get("corner"));
        assertEquals(CRUISE, cruise.get("cruiseMs"));
        scheduler.runUntil(windowOpens(0) - 1);
        assertNull(out.last(a, "question_start"), "no word while cruising");
        scheduler.runUntil(windowOpens(0));
        assertEquals(qid(a), qid(c));
        assertEquals(WINDOW, out.last(a, "question_start").data().get("timeoutMs"));
        assertEquals(1, out.to(a, "hint").size());
    }

    @Test
    void aCorrectAnswerIsBroadcastAtOnceAndAWrongOneOnlyAsAMarker() {
        start();
        scheduler.runUntil(windowOpens(0) + 500);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        runner.onAnswer(room, b, qid(b), "nope");
        for (UUID u : List.of(a, b, c)) {
            assertEquals("PERFECT", out.last(u, "race_judgment").data().get("judgment"));
            assertTrue(((Number) out.last(u, "race_judgment").data().get("elapsedMs")).longValue() >= 0);
            assertEquals(b.toString(), out.last(u, "race_wrong").data().get("playerId"));
        }
        assertEquals("WRONG", out.last(b, "answer_rejected").data().get("reason"));
    }

    @Test
    void closingACornerMovesEveryoneAndTheNextCruiseStartsAtOnce() {
        start();
        scheduler.runUntil(windowOpens(0) + 500);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        scheduler.runUntil(windowOpens(0) + WINDOW);
        Map<String, Object> corner = out.last(b, "race_corner").data();
        @SuppressWarnings("unchecked") List<Map<String, Object>> results = (List<Map<String, Object>>) corner.get("results");
        Map<String, Object> ra = results.stream().filter(r -> r.get("playerId").equals(a.toString())).findFirst().orElseThrow();
        assertEquals(GAIN, ra.get("delta"));
        assertEquals(SEG + GAIN, ra.get("position"));
        Map<String, Object> cruise = out.last(a, "race_cruise").data();
        assertEquals(1, cruise.get("corner"));
        @SuppressWarnings("unchecked") Map<String, Object> pos = (Map<String, Object>) cruise.get("positions");
        assertEquals(SEG * 2 + GAIN, pos.get(a.toString()));
        assertEquals(SEG * 2 - LOSS, pos.get(b.toString()));
    }

    @Test
    void afterTheLastCornerTheRankingIsSentAndTheRoomFinishes() {
        start();
        for (int k = 0; k < DECK; k++) {
            scheduler.runUntil(windowOpens(k) + 500);
            runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        }
        scheduler.runUntil(windowOpens(DECK - 1) + WINDOW);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> ranking = (List<Map<String, Object>>) out.last(b, "race_end").data().get("ranking");
        assertEquals(3, ranking.size());
        assertEquals(a.toString(), ranking.get(0).get("playerId"));
        assertEquals(1, ranking.get(0).get("place"));
        assertEquals("Anna", ranking.get(0).get("name"));
        assertEquals(RoomStatus.FINISHED, room.status());
    }

    @Test
    void leavingMidRaceRemovesThePlayerAndTheRaceEndsWithFewerThanTwo() {
        start();
        scheduler.runUntil(windowOpens(0) + 500);
        runner.onLeave(room, c);
        assertEquals(2, room.players().size());
        runner.onLeave(room, b);
        assertNotNull(out.last(a, "race_end"));
        assertEquals(RoomStatus.FINISHED, room.status());
    }

    @Test
    void aReconnectingPlayerGetsTheOpenWordAndTheCurrentPositions() {
        start();
        scheduler.runUntil(windowOpens(0) + 3_000);
        runner.syncQuestion(room, b);
        assertEquals(WINDOW - 3_000, out.last(b, "question_start").data().get("timeoutMs"));
        assertNotNull(out.last(b, "race_cruise"));
    }

    @Test
    void aSinglePlayerCanRaceAlone() {
        UUID solo = UUID.randomUUID();
        Room mine = roomService.create(solo, "Solo", "x", Visibility.PRIVATE, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.DEFAULT, RoomMode.RACING, null);
        mine.setPlayers(mine.players().stream().map(p -> p.withReady(true)).toList());
        long start = now.get() + MatchRules.COUNTDOWN_MS;
        runner.maybeStart(mine);
        scheduler.runUntil(start + CRUISE + 100);
        assertEquals(DECK, out.last(solo, "race_start").data().get("corners"));
        runner.onLeave(mine, solo);
        assertFalse(runner.running(mine), "the race ends when the only racer leaves");
    }
}
