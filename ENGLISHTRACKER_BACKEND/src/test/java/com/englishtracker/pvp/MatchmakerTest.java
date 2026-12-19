package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.common.ApiException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class MatchmakerTest {
    private final AtomicLong now = new AtomicLong(1_000_000);
    private final InMemoryRoomRegistry registry = new InMemoryRoomRegistry();
    private RoomService rooms;
    private Matchmaker mm;
    private final UUID a = UUID.randomUUID();
    private final UUID b = UUID.randomUUID();
    private final UUID c = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        CardSource cards = src -> {
            List<CardData> out = new ArrayList<>();
            for (int i = 0; i < 10; i++) out.add(new CardData("c" + i, "w" + i, null, List.of(), "nghĩa", "", null));
            return out;
        };
        rooms = new RoomService(registry, cards, now::get, new Random(1));
        mm = new Matchmaker(rooms, now::get);
    }

    @Test
    void theFirstPlayerWaitsAndTheSecondOneStartsARoom() {
        assertTrue(mm.enqueue(a, "A", "x").isEmpty());
        assertTrue(mm.isWaiting(a));
        Optional<Room> room = mm.enqueue(b, "B", "y");
        assertTrue(room.isPresent());
        assertEquals(2, room.get().players().size());
        assertEquals(a, room.get().hostId());
        assertEquals(Visibility.PRIVATE, room.get().visibility());
        assertFalse(mm.isWaiting(a));
        assertTrue(rooms.current(a).isPresent());
        assertTrue(rooms.current(b).isPresent());
    }

    @Test
    void queueingTwiceDoesNotMatchYouWithYourself() {
        mm.enqueue(a, "A", "x");
        assertTrue(mm.enqueue(a, "A", "x").isEmpty());
        assertTrue(mm.isWaiting(a));
    }

    @Test
    void leavingTheQueueRemovesYou() {
        mm.enqueue(a, "A", "x");
        mm.leave(a);
        assertFalse(mm.isWaiting(a));
        assertTrue(mm.enqueue(b, "B", "y").isEmpty());
    }

    @Test
    void aWaiterWhoGaveUpLongAgoIsNotMatched() {
        mm.enqueue(a, "A", "x");
        now.addAndGet(Matchmaker.TTL_MS + 1);
        assertTrue(mm.enqueue(b, "B", "y").isEmpty());
        assertFalse(mm.isWaiting(a));
    }

    @Test
    void aPlayerAlreadyInARoomCannotQueue() {
        rooms.create(a, "A", "x", Visibility.PRIVATE, new PvpSource(true, List.of()), "dojo");
        ApiException e = assertThrows(ApiException.class, () -> mm.enqueue(a, "A", "x"));
        assertEquals("ALREADY_IN_ROOM", e.getCode());
    }

    @Test
    void aWaiterWhoJoinedARoomMeanwhileIsSkipped() {
        mm.enqueue(a, "A", "x");
        rooms.create(a, "A", "x", Visibility.PRIVATE, new PvpSource(true, List.of()), "dojo");
        assertTrue(mm.enqueue(b, "B", "y").isEmpty());
        assertTrue(mm.enqueue(c, "C", "z").isPresent());
    }
}
