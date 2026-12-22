package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class MatchRunnerTest {
    private final AtomicLong now = new AtomicLong(1_000_000);
    private final ManualScheduler scheduler = new ManualScheduler(now);
    private final RecordingBroadcaster out = new RecordingBroadcaster();
    private final InMemoryRoomRegistry registry = new InMemoryRoomRegistry();
    private final List<CardData> deck = new ArrayList<>();
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private PvpRewardService rewards;
    private RoomService roomService;
    private MatchRunner runner;
    private Room room;

    @BeforeEach
    void setUp() {
        for (int i = 0; i < 10; i++) {
            deck.add(new CardData("c" + i, "word" + i, "/p/", List.of("syn" + i), "nghia" + i,
                    "This is word" + i + " here.", "http://a/" + i + ".mp3"));
        }
        CardSource cards = src -> deck;
        rewards = mock(PvpRewardService.class);
        when(rewards.settle(any())).thenReturn(Map.of(a, new PvpReward(30, false), b, new PvpReward(12, false)));
        roomService = new RoomService(registry, cards, now::get, new Random(3));
        runner = new MatchRunner(registry, roomService, cards, out, scheduler, now::get, rewards, new Random(5));
        room = roomService.create(a, "Anna", "🐱", Visibility.PUBLIC, new PvpSource(true, List.of()), "dojo");
        roomService.join(room.code(), b, "Bao", "🐶");
    }

    private void bothReady() {
        runner.onReady(a, true);
        runner.onReady(b, true);
    }

    /** Readies both players and runs the countdown; returns the time the first question started. */
    private long startFirstQuestion() {
        bothReady();
        long start = now.get() + MatchRules.COUNTDOWN_MS;
        scheduler.runUntil(start);
        return start;
    }

    private String currentQuestionId() {
        return (String) out.last(a, "question_start").data().get("questionId");
    }

    private String wordOf(String questionId) {
        return deck.stream().filter(c -> c.id().equals(questionId)).findFirst().orElseThrow().word();
    }

    private void answerCorrectlyAt(UUID who, long at) {
        scheduler.runUntil(at);
        runner.onAnswer(who, currentQuestionId(), wordOf(currentQuestionId()));
    }

    @Test
    void bothReadyStartsACountdownThenTheFirstQuestionWithTierZero() {
        bothReady();
        assertEquals("COUNTDOWN", out.last(a, "room").data().get("status"));
        assertEquals(MatchRules.COUNTDOWN_MS, out.last(a, "countdown").data().get("startsInMs"));
        assertEquals(0, out.count("question_start"));

        long start = now.get() + MatchRules.COUNTDOWN_MS;
        scheduler.runUntil(start);
        assertEquals("IN_MATCH", out.last(b, "room").data().get("status"));
        assertEquals(0, out.last(a, "question_start").data().get("index"));
        assertEquals(1, out.to(a, "hint").size());
        assertEquals(1, out.to(b, "hint").size());
        assertEquals(0, out.last(a, "hint").data().get("tier"));
    }

    @Test
    void laterHintsArriveOnlyAtTheirRevealTime() {
        long start = startFirstQuestion();
        scheduler.runUntil(start + 4_900);
        assertEquals(1, out.to(a, "hint").size());
        scheduler.runUntil(start + 5_100);
        assertEquals(2, out.to(a, "hint").size());
        assertEquals(1, out.last(a, "hint").data().get("tier"));
    }

    @Test
    void aCorrectAnswerResolvesAfterTheJudgeWindowAndNeverLeaksTheWordEarlier() {
        long start = startFirstQuestion();
        String word = wordOf(currentQuestionId());
        answerCorrectlyAt(a, start + 1_000);
        assertEquals(0, out.count("question_result"));
        scheduler.runUntil(start + 1_000 + MatchRules.JUDGE_WINDOW_MS + 10);

        for (UUID p : List.of(a, b)) {
            RecordingBroadcaster.Sent result = out.last(p, "question_result");
            assertEquals(a.toString(), result.data().get("winnerId"));
            assertEquals(word, result.data().get("answer"));
        }
        for (RecordingBroadcaster.Sent s : out.sent) {
            if (!s.type().equals("question_result")) {
                assertFalse(String.valueOf(s.message().data()).contains(word), s.type() + " leaked the word");
            }
        }
    }

    @Test
    void aWrongAnswerIsReportedOnlyToTheSender() {
        startFirstQuestion();
        runner.onAnswer(b, currentQuestionId(), "nonsense");
        assertEquals(1, out.to(b, "answer_rejected").size());
        assertEquals("WRONG", out.last(b, "answer_rejected").data().get("reason"));
        assertEquals(MatchRules.WRONG_LOCKOUT_MS, out.last(b, "answer_rejected").data().get("lockMs"));
        assertEquals(0, out.to(a, "answer_rejected").size());
    }

    @Test
    void anAnswerToAStaleQuestionIsIgnored() {
        startFirstQuestion();
        runner.onAnswer(b, "not-the-current-question", "nonsense");
        assertEquals(0, out.count("answer_rejected"));
    }

    @Test
    void zeroHealthEndsTheMatchPaysOnceAndFinishesTheRoom() {
        long t = startFirstQuestion();
        for (int round = 0; round < 3; round++) {
            answerCorrectlyAt(a, t + 500);
            t = t + 500 + MatchRules.JUDGE_WINDOW_MS + MatchRules.BETWEEN_QUESTIONS_MS + 50;
            scheduler.runUntil(t);
        }
        for (UUID p : List.of(a, b)) {
            Map<String, Object> end = out.last(p, "match_end").data();
            assertEquals("HP", end.get("reason"));
            assertEquals(a.toString(), end.get("winnerId"));
        }
        verify(rewards, times(1)).settle(any());
        assertEquals(RoomStatus.FINISHED, room.status());
        assertEquals("FINISHED", out.last(a, "room").data().get("status"));
    }

    @Test
    void aPlayerWhoReturnsInTimeIsBroughtUpToDate() {
        long start = startFirstQuestion();
        scheduler.runUntil(start + 6_000);
        runner.onDisconnected(a);
        RecordingBroadcaster.Sent seenByB = out.last(b, "room");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> players = (List<Map<String, Object>>) seenByB.data().get("players");
        assertEquals(false, players.stream().filter(p -> p.get("studentId").equals(a.toString())).findFirst().orElseThrow().get("connected"));

        scheduler.runUntil(start + 11_000);
        int before = out.sent.size();
        runner.onConnected(a);
        List<RecordingBroadcaster.Sent> mine = out.sent.subList(before, out.sent.size()).stream()
                .filter(s -> s.to().equals(a)).toList();
        assertEquals(List.of("room", "question_start", "hint", "hint", "hint", "state"),
                mine.stream().map(RecordingBroadcaster.Sent::type).toList());
        assertEquals(currentQuestionId(), mine.get(1).data().get("questionId"));

        scheduler.runUntil(start + 30_000 - 100);
        assertEquals(0, out.count("match_end"), "the grace timer was cancelled by the return");
    }

    @Test
    void aPlayerWhoStaysAwayForfeits() {
        long start = startFirstQuestion();
        runner.onDisconnected(a);
        scheduler.runUntil(start + MatchRules.RECONNECT_GRACE_MS + 100);
        Map<String, Object> end = out.last(b, "match_end").data();
        assertEquals("FORFEIT", end.get("reason"));
        assertEquals(b.toString(), end.get("winnerId"));
    }

    @Test
    void disconnectingInTheLobbyRemovesThePlayerAfterTheGraceWithoutAResult() {
        runner.onDisconnected(b);
        scheduler.runUntil(now.get() + MatchRules.RECONNECT_GRACE_MS + 100);
        assertEquals(RoomStatus.WAITING, room.status());
        assertEquals(1, room.players().size());
        assertEquals(0, out.count("match_end"));
    }

    @Test
    void leavingDuringAMatchIsAForfeit() {
        startFirstQuestion();
        runner.onLeave(b);
        Map<String, Object> end = out.last(a, "match_end").data();
        assertEquals("FORFEIT", end.get("reason"));
        assertEquals(a.toString(), end.get("winnerId"));
    }

    @Test
    void leavingTheLobbyReopensTheRoomAndTellsTheOtherPlayer() {
        runner.onLeave(b);
        assertEquals(RoomStatus.WAITING, room.status());
        assertEquals("WAITING", out.last(a, "room").data().get("status"));
    }

    @Test
    void choosingAHeroUnreadiesOnlyThePickerAndKeepsTheOthersHero() {
        runner.onHero(a, "luffy");
        runner.onReady(a, true);
        runner.onHero(b, "zoro");
        assertEquals("luffy", room.players().get(0).heroId());
        assertTrue(room.players().get(0).ready());
        assertEquals("zoro", room.players().stream().filter(p -> p.studentId().equals(b)).findFirst().orElseThrow().heroId());
        assertFalse(room.players().get(1).ready());
        assertEquals(RoomStatus.LOBBY, room.status());
        assertNotNull(out.last(a, "room"));
    }

    @Test
    void choosingAHeroDuringAMatchIsIgnored() {
        startFirstQuestion();
        runner.onHero(a, "luffy");
        assertNull(room.players().get(0).heroId());
    }

    @Test
    void threeTimeoutsInARowAbandonTheMatchButStillSettle() {
        long t = startFirstQuestion();
        scheduler.runUntil(t + 3 * (MatchRules.QUESTION_TIMEOUT_MS + MatchRules.BETWEEN_QUESTIONS_MS) + 1_000);
        assertEquals("ABANDONED", out.last(a, "match_end").data().get("reason"));
        verify(rewards, times(1)).settle(any());
    }

    @Test
    void aMeasuredRoundTripLetsTheSlowerConnectionWin() {
        long start = startFirstQuestion();
        runner.onRtt(b, 600);                        // one way 300 ms
        answerCorrectlyAt(a, start + 1_000);         // effective 1_000
        answerCorrectlyAt(b, start + 1_100);         // effective 800
        scheduler.runUntil(start + 1_500);
        assertEquals(b.toString(), out.last(a, "question_result").data().get("winnerId"));
    }

    @Test
    void choicesAreSentWithTheQuestionWhenTheRoomWantsThem() {
        registry.remove(room.code());
        room = roomService.create(UUID.randomUUID(), "C", "x", Visibility.PUBLIC, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.parse(null, true));
        UUID c = room.players().get(0).studentId();
        UUID d = UUID.randomUUID();
        roomService.join(room.code(), d, "D", "y");
        runner.onReady(c, true);
        runner.onReady(d, true);
        scheduler.runUntil(now.get() + MatchRules.COUNTDOWN_MS);
        @SuppressWarnings("unchecked")
        List<String> choices = (List<String>) out.last(c, "question_start").data().get("choices");
        String id = (String) out.last(c, "question_start").data().get("questionId");
        assertEquals(4, choices.size());
        assertTrue(choices.contains(wordOf(id)));
    }

    @Test
    void roomDataCarriesTheQuestionSettings() {
        @SuppressWarnings("unchecked")
        Map<String, Object> s = (Map<String, Object>) MatchRunner.roomData(room).get("settings");
        assertEquals(false, s.get("choices"));
        assertTrue(((List<?>) s.get("hints")).contains("PHONETIC"));
    }

    @Test
    void auditionRoomsAreHandedToTheAuditionRunner() {
        runner.audition(new AuditionRunner(registry, src -> deck, out, scheduler, now::get, new Random(9), runner::broadcastRoom));
        UUID host = UUID.randomUUID();
        UUID friend = UUID.randomUUID();
        Room r = roomService.create(host, "H", "x", Visibility.PUBLIC, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.DEFAULT, RoomMode.AUDITION, new AuditionSong("s", 100, 60));
        roomService.join(r.code(), friend, "F", "y");
        runner.onReady(host, true);
        runner.onReady(friend, true);
        assertEquals(1, out.to(host, "countdown").size());
        assertEquals(RoomStatus.COUNTDOWN, r.status());
        assertEquals("AUDITION", MatchRunner.roomData(r).get("mode"));
    }

    @Test
    void aSoloDancerCanReadyUpInAWaitingRoomAndStartAlone() {
        runner.audition(new AuditionRunner(registry, src -> deck, out, scheduler, now::get, new Random(9), runner::broadcastRoom));
        UUID solo = UUID.randomUUID();
        Room r = roomService.create(solo, "S", "x", Visibility.PRIVATE, new PvpSource(true, List.of()), "dojo",
                QuestionSettings.DEFAULT, RoomMode.AUDITION, new AuditionSong("s", 100, 60));
        assertEquals(RoomStatus.WAITING, r.status());
        runner.onReady(solo, true);
        assertEquals(RoomStatus.COUNTDOWN, r.status());
    }

    @Test
    void aDuelStillNeedsTwoPlayersBeforeReadyCounts() {
        UUID lonely = UUID.randomUUID();
        Room r = roomService.create(lonely, "L", "x", Visibility.PRIVATE, new PvpSource(true, List.of()), "dojo");
        runner.onReady(lonely, true);
        assertEquals(RoomStatus.WAITING, r.status());
        assertFalse(r.players().get(0).ready());
    }
}
