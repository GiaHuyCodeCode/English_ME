package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public class InMemoryRoomRegistry implements RoomRegistry {
    private final Map<String, Room> rooms = new ConcurrentHashMap<>();

    @Override public Optional<Room> find(String code) { return Optional.ofNullable(rooms.get(code)); }
    @Override public void put(Room room) { rooms.put(room.code(), room); }
    @Override public void remove(String code) { rooms.remove(code); }
    @Override public Collection<Room> all() { return new ArrayList<>(rooms.values()); }

    @Override
    public Optional<Room> findByPlayer(UUID studentId) {
        return rooms.values().stream()
                .filter(r -> r.players().stream().anyMatch(p -> p.studentId().equals(studentId)))
                .findFirst();
    }
}
