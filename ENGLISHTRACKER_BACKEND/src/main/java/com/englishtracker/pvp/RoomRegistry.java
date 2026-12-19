package com.englishtracker.pvp;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

/** Where rooms live. In memory today; a shared store later would implement this without touching the rules. */
public interface RoomRegistry {
    Optional<Room> find(String code);
    void put(Room room);
    void remove(String code);
    Collection<Room> all();
    Optional<Room> findByPlayer(UUID studentId);
}
