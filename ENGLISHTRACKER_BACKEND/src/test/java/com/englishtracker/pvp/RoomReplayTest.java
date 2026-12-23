package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

import com.englishtracker.common.ApiException;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** One room played again and again: ranking, waiting room, new settings, next game. */
class RoomReplayTest {
    private final AtomicLong now = new AtomicLong(1_000_000);
    private final ManualScheduler scheduler = new ManualScheduler(now);
    private final RecordingBroadcaster out = new RecordingBroadcaster();
    private final InMemoryRoomRegistry registry = new InMemoryRoomRegistry();
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private final PvpSource all = new PvpSource(true, List.of());
    private final QuestionSettings five = QuestionSettings.parse(null, null, null, 5, 5);
    private RoomService service;
    private MatchRunner runner;
    private Room room;

    @BeforeEach
    void setUp() {
        List<CardData> deck = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            deck.add(new CardData("c" + i, "word" + i, "/p/", List.of("syn" + i), "nghia" + i, "This is word" + i + " here.", "http://a/" + i + ".mp3"));
        }
        CardSource cards = src -> deck;
        service = new RoomService(registry, cards, now::get, new Random(3));
        runner = new MatchRunner(registry, service, cards, out, scheduler, now::get, mock(PvpRewardService.class), new Random(5));
        runner.audition(new AuditionRunner(registry, cards, out, scheduler, now::get, new Random(5), runner::broadcastRoom));
        runner.racing(new RacingRunner(registry, cards, out, scheduler, now::get, new Random(5), runner::broadcastRoom));
        room = service.create(a, "Anna", "x", Visibility.PUBLIC, all, null, five, RoomMode.RACING, null);
        service.join(room.code(), b, "Bao", "y");
    }

    private void play() {
        runner.onReady(a, true);
        runner.onReady(b, true);
        assertEquals(RoomStatus.COUNTDOWN, room.status());
        for (int i = 0; i < 600 && room.status() != RoomStatus.FINISHED; i++) scheduler.runUntil(now.get() + 1_000);
        assertEquals(RoomStatus.FINISHED, room.status());
    }

    @Test
    void aRoomPlaysARaceThenAnAuditionWithTheSamePlayers() {
        String code = room.code();
        play();
        assertNotNull(out.last(a, "race_end"));
        assertSame(room, runner.returnToRoom(a));
        assertEquals(RoomStatus.LOBBY, room.status());
        assertSame(room, runner.returnToRoom(b));
        runner.configure(a, Visibility.PUBLIC, all, null, five, RoomMode.AUDITION, new AuditionSong("s", 120, 90));
        play();
        assertNotNull(out.last(b, "audition_end"));
        assertEquals(code, room.code());
        // Old games' closing timers must not shut a room that is still in use.
        runner.returnToRoom(b);
        scheduler.runUntil(now.get() + RacingRunner.ROOM_LINGER_MS + 1_000);
        assertTrue(registry.find(code).isPresent());
        play();
    }

    @Test
    void aRoomNobodyReturnsToCloses() {
        play();
        scheduler.runUntil(now.get() + RacingRunner.ROOM_LINGER_MS + 1_000);
        assertTrue(registry.find(room.code()).isEmpty());
        assertEquals("ROOM_NOT_FOUND", assertThrows(ApiException.class, () -> runner.returnToRoom(a)).getCode());
    }

    @Test
    void onePlayerLeavingTheRankingDoesNotStopTheOtherFromReturning() {
        play();
        runner.onLeave(a);
        runner.returnToRoom(b);
        assertEquals(RoomStatus.WAITING, room.status());
        assertEquals(b, room.hostId());
    }

    @Test
    void theNextGameWaitsForAPlayerStillLookingAtTheRanking() {
        play();
        runner.returnToRoom(a);
        runner.onReady(a, true);
        assertEquals(RoomStatus.LOBBY, room.status());
    }

    @Test
    void theSecondGameOpensWithTheWordsTheFirstDidNotAsk() {
        play();
        List<String> first = asked();
        assertEquals(5, first.size());
        runner.returnToRoom(a);
        runner.returnToRoom(b);
        play();
        List<String> second = asked().subList(5, 10);
        // Eight words, five a game: the three left over come first.
        assertTrue(java.util.Collections.disjoint(first, second.subList(0, 3)), first + " then " + second);
    }

    private List<String> asked() {
        return out.to(a, "question_start").stream().map(m -> (String) m.data().get("questionId")).toList();
    }
}
