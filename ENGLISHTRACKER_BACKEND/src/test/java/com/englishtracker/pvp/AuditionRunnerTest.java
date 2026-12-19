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

class AuditionRunnerTest {
    private static final int BPM = 120; // beat = 500 ms, window = 16 beats = 8000 ms -> too short, so 24 beats = 12000 ms
    private static final long LEAD_IN = 4 * 500;
    private static final long WINDOW = 12_000;

    private final AtomicLong now = new AtomicLong(1_000_000);
    private final ManualScheduler scheduler = new ManualScheduler(now);
    private final RecordingBroadcaster out = new RecordingBroadcaster();
    private final InMemoryRoomRegistry registry = new InMemoryRoomRegistry();
    private final List<CardData> deck = new ArrayList<>();
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private final UUID c = UUID.randomUUID();
    private RoomService roomService;
    private AuditionRunner runner;
    private Room room;

    @BeforeEach
    void setUp() {
        for (int i = 0; i < 12; i++) {
            deck.add(new CardData("c" + i, "word" + i, "/p/", List.of("syn" + i), "nghia" + i,
                    "This is word" + i + " here.", "http://a/" + i + ".mp3"));
        }
        CardSource cards = src -> deck;
        roomService = new RoomService(registry, cards, now::get, new Random(3));
        runner = new AuditionRunner(registry, cards, out, scheduler, now::get, new Random(5), r -> { });
        // 12 s windows: 90 s song => (90 000 - 2 000) / 12 000 = 7 rounds
        room = roomService.create(a, "Anna", "x", Visibility.PUBLIC, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.DEFAULT, RoomMode.AUDITION, new AuditionSong("s", BPM, 90));
        roomService.join(room.code(), b, "Bao", "y");
        roomService.join(room.code(), c, "Chi", "z");
    }

    private void ready(UUID who) {
        room.setPlayers(room.players().stream().map(p -> p.studentId().equals(who) ? p.withReady(true) : p).toList());
    }

    private void everyoneReadyAndStart() {
        for (UUID u : List.of(a, b, c)) ready(u);
        runner.maybeStart(room);
    }

    private long firstWindowAt() { return now.get() + MatchRules.COUNTDOWN_MS + LEAD_IN; }

    private String qid(UUID who) { return (String) out.last(who, "question_start").data().get("questionId"); }

    private String wordOf(String id) { return deck.stream().filter(x -> x.id().equals(id)).findFirst().orElseThrow().word(); }

    @Test
    void itWaitsForEveryoneAndForAtLeastTwoPlayers() {
        ready(a);
        ready(b);
        runner.maybeStart(room);
        assertEquals(0, out.count("countdown"));
        ready(c);
        runner.maybeStart(room);
        assertEquals(3, out.count("countdown"));
        assertEquals(RoomStatus.COUNTDOWN, room.status());
    }

    @Test
    void afterTheCountdownTheSongStartsAndEveryoneGetsTheSameWord() {
        everyoneReadyAndStart();
        long start = firstWindowAt();
        scheduler.runUntil(now.get() + MatchRules.COUNTDOWN_MS);
        Map<String, Object> st = out.last(a, "audition_start").data();
        assertEquals(7, st.get("rounds"));
        assertEquals(WINDOW, st.get("windowMs"));
        assertEquals(LEAD_IN, st.get("leadInMs"));
        @SuppressWarnings("unchecked")
        Map<String, Object> zone = (Map<String, Object>) st.get("zone");
        assertEquals(63, zone.get("from"));
        assertEquals(78, zone.get("to"));
        assertEquals(5, zone.get("marker"));
        scheduler.runUntil(start - 1);
        assertNull(out.last(a, "question_start"), "no word during the lead-in");
        scheduler.runUntil(start);
        assertEquals(qid(a), qid(b));
        assertEquals(qid(a), qid(c));
        assertEquals(WINDOW, out.last(a, "question_start").data().get("timeoutMs"));
        assertEquals(RoomStatus.IN_MATCH, room.status());
    }

    @Test
    void aCorrectAnswerIsJudgedAtOnceAndShownToEveryone() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + WINDOW * 70 / 100);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        for (UUID u : List.of(a, b, c)) {
            Map<String, Object> j = out.last(u, "audition_judgment").data();
            assertEquals(a.toString(), j.get("playerId"));
            assertEquals("PERFECT", j.get("judgment"));
            assertEquals(100, j.get("points"));
        }
    }

    @Test
    void theMomentOnThePlayersOwnMarkerIsWhatCounts() {
        everyoneReadyAndStart();
        // The server sees the answer 800 ms after the window opened to the zone's far side; the player pressed 600 ms earlier by their own clock.
        scheduler.runUntil(firstWindowAt() + WINDOW * 80 / 100);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)), WINDOW * 80 / 100 - 600L);
        assertEquals("PERFECT", out.last(a, "audition_judgment").data().get("judgment"));
    }

    @Test
    void aClaimedTimeCannotMoveAnAnswerMoreThanTheCompensationLimit() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + WINDOW * 95 / 100);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)), 0L);
        assertEquals("MISS", out.last(a, "audition_judgment").data().get("judgment"));
    }

    @Test
    void aCorrectAnswerBeforeTheZoneIsAMiss() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + 500);
        runner.onAnswer(room, a, qid(a), wordOf(qid(a)));
        assertEquals("MISS", out.last(a, "audition_judgment").data().get("judgment"));
    }

    @Test
    void aWrongAnswerIsRejectedOnlyToThePlayerWhoTypedIt() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + 500);
        runner.onAnswer(room, b, qid(b), "nonsense");
        assertEquals("WRONG", out.last(b, "answer_rejected").data().get("reason"));
        assertNull(out.last(a, "answer_rejected"));
    }

    @Test
    void theWindowClosesOnTheBeatGridAndTheNextWordFollowsAtOnce() {
        everyoneReadyAndStart();
        long first = firstWindowAt();
        scheduler.runUntil(first + 500);
        String firstId = qid(a);
        runner.onAnswer(room, a, firstId, wordOf(firstId));
        scheduler.runUntil(first + WINDOW);
        Map<String, Object> round = out.last(b, "audition_round").data();
        assertEquals(firstId, round.get("questionId"));
        assertEquals(wordOf(firstId), round.get("answer"));
        @SuppressWarnings("unchecked") List<Map<String, Object>> results = (List<Map<String, Object>>) round.get("results");
        assertEquals(3, results.size());
        assertEquals("MISS", results.stream().filter(r -> r.get("playerId").equals(b.toString())).findFirst().orElseThrow().get("judgment"));
        assertNotEquals(firstId, qid(b));
    }

    @Test
    void eachWordShowsExactlyOneHintFromTheStart() {
        everyoneReadyAndStart();
        long first = firstWindowAt();
        for (int r = 0; r < 3; r++) {
            int before = out.to(a, "hint").size();
            scheduler.runUntil(first + r * WINDOW + WINDOW - 1);
            assertEquals(1, out.to(a, "hint").size() - before, "round " + r);
        }
    }

    @Test
    void everyoneSeesTheSameSingleHint() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt());
        var ha = out.last(a, "hint").data();
        assertEquals(ha, out.last(b, "hint").data());
        assertEquals(0, ha.get("tier"));
    }

    @Test
    void aWrongAnswerIsShownToEveryoneWithoutTheTypedText() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + 500);
        runner.onAnswer(room, b, qid(b), "nonsense");
        for (UUID u : List.of(a, b, c)) {
            Map<String, Object> w = out.last(u, "audition_wrong").data();
            assertEquals(b.toString(), w.get("playerId"));
            assertEquals(qid(a), w.get("questionId"));
            assertFalse(w.containsValue("nonsense"));
        }
        runner.onAnswer(room, b, qid(b), "nonsense"); // locked: no second broadcast
        assertEquals(1, out.to(a, "audition_wrong").size());
    }

    @Test
    void theSongEndsWithARankingAndTheRoomFinishes() {
        everyoneReadyAndStart();
        long first = firstWindowAt();
        for (int r = 0; r < 7; r++) {
            scheduler.runUntil(first + r * WINDOW + 500);
            String id = qid(a);
            runner.onAnswer(room, a, id, wordOf(id));
        }
        scheduler.runUntil(first + 7 * WINDOW);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> ranking = (List<Map<String, Object>>) out.last(b, "audition_end").data().get("ranking");
        assertEquals(3, ranking.size());
        assertEquals(a.toString(), ranking.get(0).get("playerId"));
        assertEquals(1, ranking.get(0).get("place"));
        assertEquals("Anna", ranking.get(0).get("name"));
        assertEquals(RoomStatus.FINISHED, room.status());
    }

    @Test
    void leavingMidSongRemovesThePlayerAndTheSongGoesOn() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + 500);
        runner.onLeave(room, c);
        assertEquals(2, room.players().size());
        assertTrue(roomService.current(c).isEmpty());
        scheduler.runUntil(firstWindowAt() + WINDOW);
        assertEquals(2, ((List<?>) out.last(a, "audition_round").data().get("results")).size());
    }

    @Test
    void theSongEndsEarlyWhenFewerThanTwoPlayersRemain() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + 500);
        runner.onLeave(room, b);
        runner.onLeave(room, c);
        assertNotNull(out.last(a, "audition_end"));
        assertEquals(RoomStatus.FINISHED, room.status());
    }

    @Test
    void aPlayerWhoReconnectsMidWindowGetsTheOpenQuestionBack() {
        everyoneReadyAndStart();
        scheduler.runUntil(firstWindowAt() + 3_000);
        int before = out.to(b, "question_start").size();
        runner.syncQuestion(room, b);
        assertEquals(before + 1, out.to(b, "question_start").size());
        assertEquals(WINDOW - 3_000, out.last(b, "question_start").data().get("timeoutMs"));
    }

    @Test
    void aSinglePlayerCanDanceAlone() {
        UUID solo = UUID.randomUUID();
        Room mine = roomService.create(solo, "Solo", "x", Visibility.PRIVATE, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.DEFAULT, RoomMode.AUDITION, new AuditionSong("s", BPM, 90));
        mine.setPlayers(mine.players().stream().map(p -> p.withReady(true)).toList());
        long start = now.get() + MatchRules.COUNTDOWN_MS;
        runner.maybeStart(mine);
        scheduler.runUntil(start + 100);
        assertEquals(RoomStatus.IN_MATCH, mine.status());
        runner.onLeave(mine, solo);
        assertFalse(runner.running(mine), "the show ends when the only dancer leaves");
    }
}
