package com.englishtracker.pvp;

import com.englishtracker.common.ApiException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.LongSupplier;
import org.springframework.http.HttpStatus;

/**
 * Random matchmaking: the first player waits, the next one is paired with the longest waiter in a fresh private room
 * (the waiter hosts, all words, default question settings). Both then meet in the ordinary waiting room.
 */
public class Matchmaker {
    static final long TTL_MS = 60_000;

    private record Waiter(String name, String avatar, long at) {}

    private final RoomService rooms;
    private final LongSupplier nowMs;
    private final Map<UUID, Waiter> queue = new LinkedHashMap<>();

    public Matchmaker(RoomService rooms, LongSupplier nowMs) {
        this.rooms = rooms;
        this.nowMs = nowMs;
    }

    /** Returns the new room when a partner was waiting, otherwise empty (the caller is now queued). */
    public synchronized Optional<Room> enqueue(UUID student, String name, String avatar) {
        if (rooms.current(student).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_IN_ROOM", "Bạn đang ở trong một phòng khác.");
        }
        long now = nowMs.getAsLong();
        queue.remove(student);
        queue.values().removeIf(w -> now - w.at() > TTL_MS);
        var it = queue.entrySet().iterator();
        while (it.hasNext()) {
            var e = it.next();
            UUID other = e.getKey();
            if (rooms.current(other).isPresent()) { it.remove(); continue; }
            Waiter w = e.getValue();
            Room room = rooms.create(other, w.name(), w.avatar(), Visibility.PRIVATE, new PvpSource(true, List.of()), null);
            try {
                room = rooms.join(room.code(), student, name, avatar);
            } catch (RuntimeException ex) {
                rooms.leave(other);
                throw ex;
            }
            it.remove();
            return Optional.of(room);
        }
        queue.put(student, new Waiter(name, avatar, now));
        return Optional.empty();
    }

    public synchronized boolean isWaiting(UUID student) {
        Waiter w = queue.get(student);
        if (w == null) return false;
        if (nowMs.getAsLong() - w.at() > TTL_MS) { queue.remove(student); return false; }
        return true;
    }

    public synchronized void leave(UUID student) { queue.remove(student); }
}
