package com.englishtracker.pvp;

import java.util.UUID;

/** A runner for a room mode that every player plays at once (Audition, Racing). Duel rooms use {@link MatchRunner} directly. */
public interface ModeRunner {
    void maybeStart(Room room);

    boolean running(Room room);

    void onAnswer(Room room, UUID student, String questionId, String text);

    void syncQuestion(Room room, UUID student);

    void onLeave(Room room, UUID student);
}
