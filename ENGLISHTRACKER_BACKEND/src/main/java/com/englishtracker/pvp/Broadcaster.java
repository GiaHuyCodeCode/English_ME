package com.englishtracker.pvp;

import java.util.UUID;

/** Delivers a message to a student's current connection, if they have one. Must never throw. */
public interface Broadcaster {
    void send(UUID student, ServerMessage message);
}
