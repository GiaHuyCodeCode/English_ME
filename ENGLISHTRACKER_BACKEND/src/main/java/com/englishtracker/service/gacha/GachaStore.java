package com.englishtracker.service.gacha;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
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

    /** A hero the student owns. */
    record Card(String heroId, int star, int mp) {}

    Optional<Card> findCard(UUID student, String heroId);

    /** Inserts the card or overwrites its star and MP. */
    void saveCard(UUID student, String heroId, int star, int mp);

    /**
     * Counts one more correct answer of the word for that hero on that day, up to {@code maxCredits}. Returns which
     * credit of the day this is (1 = the first), or 0 when the word has already used them all.
     */
    int claimMasteryCredit(UUID student, String heroId, String wordId, LocalDate day, int maxCredits);

    /**
     * Adds quarters of a mastery point to the hero's carry and returns the whole points that came out of it
     * (the rest stays carried for the next call).
     */
    int addMpQuarters(UUID student, String heroId, int quarters);

    /** Records that the board named by {@code boardKey} was paid; {@code false} when it already had been. */
    boolean claimBoardReward(UUID student, String boardKey);

    /** The teacher's gacha settings (single row). */
    record StoredConfig(java.util.Set<String> animeEnabled, String factMode, String weeklySchool,
                        GachaEconomy.CoinRates coins) {}

    StoredConfig loadConfig();

    void saveConfig(StoredConfig config);

    /** Per-student gacha counters. {@code pityScope} is the "TYPE:id" the pity counter belongs to. */
    record State(int pity, String pityScope, LocalDate bagsDay, int bagsToday, int starterLeft, int freeKhamPha, int freeThuong) {
        public static State fresh() { return new State(0, null, null, 0, 4, 0, 0); }
    }

    State loadState(UUID student);

    void saveState(UUID student, State state);

    List<Card> cards(UUID student);

    /** Teacher test tool: removes every hero, opening and mastery record and resets the bag counters. Coins stay. */
    void resetHeroes(UUID student);

    /** One stored bag opening. {@code id} is 0 until inserted. */
    record Opening(long id, String bagKind, String scopeType, String scopeId, String heroId, boolean isNew,
                   int mpGained, int starBefore, int starAfter, int pityBefore, int pityAfter, int coinsAfter) {}

    Optional<Opening> findOpening(UUID student, String idempotencyKey);

    /** Stores the opening as not yet acknowledged and returns its id. */
    long insertOpening(UUID student, String idempotencyKey, Opening opening);

    List<Opening> pendingOpenings(UUID student);

    void ackOpening(UUID student, long openingId);

    /** Daily word goal progress and the 7-day streak. */
    record Goal(LocalDate day, int words, boolean claimed, int streak, LocalDate lastDay) {
        public static Goal fresh() { return new Goal(null, 0, false, 0, null); }
    }

    Goal loadGoal(UUID student);

    void saveGoal(UUID student, Goal goal);

    /** Gifts the student has sent on that day. */
    int giftsSent(UUID student, LocalDate day);

    void saveGiftsSent(UUID student, LocalDate day, int count);

    /** The student's remembered battle setup (opaque JSON from the client), or {@code null}. */
    String loadPlayStyle(UUID student);

    void savePlayStyle(UUID student, String json);

    /** One opening, as the class feed sees it. */
    record FeedRow(UUID student, String studentName, String heroId, boolean isNew, int starBefore, int starAfter, Instant at) {}

    List<FeedRow> recentOpenings(Instant since);

    java.util.Map<UUID, List<Card>> allCards();

    java.util.Map<UUID, String> studentNames();
}
