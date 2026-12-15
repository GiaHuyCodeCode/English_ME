package com.englishtracker.service.gacha;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

/** Persistence the gacha services need. Implemented over PostgreSQL by {@link JdbcGachaStore}. */
public interface GachaStore {

    /** Sum of the student's coin ledger. */
    int balance(UUID student);

    boolean hasLedger(UUID student, String refKey);

    /** Appends a ledger row; returns {@code false} (and changes nothing) when {@code refKey} was already used. */
    boolean addLedger(UUID student, int delta, String reason, String refKey, Instant at);

    /** Takes a row lock on the student for the rest of the transaction, so concurrent spends queue up. */
    void lockStudent(UUID student);

    /** What a paid battle earned. */
    record StoredReward(int coins, int attemptNo) {}

    /** Marks a battle as paid; returns {@code false} when it already was. */
    boolean markSessionRewarded(UUID student, UUID sessionId);

    void recordReward(UUID student, UUID sessionId, int coins, int attemptNo);

    Optional<StoredReward> findReward(UUID student, UUID sessionId);

    /** Counts one more practice attempt of the lesson on that day and returns the new total. */
    int bumpPracticeAttempt(UUID student, String lessonId, LocalDate day);
}
