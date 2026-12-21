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
    private static final long DRIFT = RacingRunner.DRIFT_MS;
    private static final long CRASH = RacingRunner.CRASH_MS;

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

    /** When a racer who runs straight on (never answers) meets corner `corner`: miss, crash, cruise, repeat. */
    private long windowOpens(int corner) { return t0 + CRUISE + corner * (WINDOW + CRASH + CRUISE); }

    private long ownCruises(UUID who) {
        return out.to(who, "race_cruise").stream().filter(m -> who.toString().equals(m.data().get("playerId"))).count();
    }

    private String qid(UUID who) { return (String) out.last(who, "question_start").data().get("questionId"); }

    private String wordOf(String id) { return deck.stream().filter(x -> x.id().equals(id)).findFirst().orElseThrow().word(); }

    @Test
    void aRacingRoomTakesFourPlayers() {
        assertEquals(4, room.capacity());
        roomService.join(room.code(), UUID.randomUUID(), "D", "x");
        assertThrows(com.englishtracker.common.ApiException.class, () -> roomService.join(room.code(), UUID.randomUUID(), "E", "x"));
    }

    @Test
    void theRaceStartsWithACruiseThenEachRacersOwnCornerWord() {
        start();
        scheduler.runUntil(t0);
        Map<String, Object> st = out.last(a, "race_start").data();
        assertEquals(DECK, st.get("corners")); // one corner per word
        assertEquals(List.of(1, 3, 5, 7, 9), st.get("mysteryCorners"));
        assertEquals(CRUISE, st.get("cruiseMs"));
        assertEquals(WINDOW, st.get("windowMs"));
        for (UUID u : List.of(a, b, c)) {
            Map<String, Object> cruise = out.last(u, "race_cruise").data();
            assertEquals(0, cruise.get("corner"));
            assertEquals(CRUISE, cruise.get("cruiseMs"));
        }
        scheduler.runUntil(windowOpens(0) - 1);
        assertNull(out.last(a, "question_start"), "no word while cruising");
        scheduler.runUntil(windowOpens(0));
        assertEquals(qid(a), qid(c));
        assertEquals(WINDOW, out.last(a, "question_start").data().get("timeoutMs"));
        assertEquals(1, out.to(a, "hint").size());
        assertTrue(out.to(c, "race_window").stream().anyMatch(m -> a.toString().equals(m.data().get("playerId"))), "everyone is told a racer's word is open");
    }

    @Test
    void aRightAnswerSendsTheRacerTheRestOfTheWordCard() {
        start();
        scheduler.runUntil(windowOpens(0) + 500);
        String id = qid(a);
        runner.onAnswer(room, a, id, wordOf(id));
        assertEquals(id, out.last(a, "audition_learn").data().get("questionId"));
        assertEquals(wordOf(id), out.last(a, "audition_learn").data().get("word"));
        assertTrue(out.to(b, "audition_learn").isEmpty(), "other racers get no card");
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
    void aRightWordClosesOnlyThatRacersCornerAtOnceAndTheRacerRunsOnWithoutWaiting() {
        start();
        scheduler.runUntil(windowOpens(0) + 500);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        Map<String, Object> corner = out.last(b, "race_corner").data();
        assertEquals(a.toString(), corner.get("playerId"));
        @SuppressWarnings("unchecked") List<Map<String, Object>> results = (List<Map<String, Object>>) corner.get("results");
        assertEquals(1, results.size());
        assertEquals(GAIN, results.get(0).get("delta"));
        assertEquals(SEG + GAIN, results.get(0).get("position"));
        assertNull(corner.get("answer"), "others have not met this word yet");
        assertEquals(wordOf(qid(a)), out.last(a, "race_corner").data().get("answer"), "the racer it belongs to sees it");
        // a runs on after the drift; b and c are still on their own word.
        scheduler.runUntil(windowOpens(0) + 500 + DRIFT);
        Map<String, Object> cruise = out.last(c, "race_cruise").data();
        assertEquals(a.toString(), cruise.get("playerId"));
        assertEquals(1, cruise.get("corner"));
        @SuppressWarnings("unchecked") Map<String, Object> pos = (Map<String, Object>) cruise.get("positions");
        assertEquals(SEG * 2 + GAIN, pos.get(a.toString()));
        scheduler.runUntil(windowOpens(0) + 500 + DRIFT + CRUISE);
        assertEquals(2, out.to(a, "question_start").size(), "a's second word opens although b and c never answered the first");
        assertEquals(1, out.to(b, "question_start").size());
    }

    @Test
    void aMissIsScoredWhenTheRacersOwnWindowRunsOutAndTheyCrashBeforeRunningOn() {
        start();
        scheduler.runUntil(windowOpens(0) + WINDOW);
        Map<String, Object> corner = out.last(a, "race_corner").data();
        @SuppressWarnings("unchecked") List<Map<String, Object>> results = (List<Map<String, Object>>) corner.get("results");
        assertEquals("MISS", results.get(0).get("judgment"));
        assertEquals(-LOSS, results.get(0).get("delta"));
        assertEquals(SEG - LOSS, results.get(0).get("position"));
        assertEquals(1, ownCruises(a), "the racer is still down after the crash");
        scheduler.runUntil(windowOpens(0) + WINDOW + CRASH);
        assertEquals(2, ownCruises(a));
    }

    @Test
    void afterTheLastCornerOfEveryoneTheRankingIsSentAndTheRoomFinishes() {
        start();
        // a answers every word at once; b and c just run into every obstacle.
        for (int k = 0; k < DECK; k++) {
            long open = t0 + CRUISE + k * (DRIFT + CRUISE);
            scheduler.runUntil(open + 500);
            runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        }
        assertNull(out.last(b, "race_end"), "b and c are not home yet");
        scheduler.runUntil(t0 + CRUISE + DECK * (WINDOW + CRASH + CRUISE) + CRUISE + 1);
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
    void aReconnectingPlayerGetsTheirOpenWordAndEveryRacersState() {
        start();
        scheduler.runUntil(windowOpens(0) + 3_000);
        runner.syncQuestion(room, b);
        assertEquals(WINDOW - 3_000, out.last(b, "question_start").data().get("timeoutMs"));
        assertEquals(3_000L, ((Number) out.last(b, "race_window").data().get("elapsedMs")).longValue());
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
