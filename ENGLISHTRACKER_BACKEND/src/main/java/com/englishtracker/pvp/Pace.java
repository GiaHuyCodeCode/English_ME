package com.englishtracker.pvp;

/** How long a room gives for one word. Chosen by the host; NORMAL is what rooms had before the choice existed. */
public enum Pace {
    FAST(15_000, 6_000, 6_000),
    NORMAL(30_000, 9_000, 9_000),
    SLOW(45_000, 14_000, 14_000);

    private final long duelTimeoutMs;
    private final long auditionMinWindowMs;
    private final long racingWindowMs;

    Pace(long duelTimeoutMs, long auditionMinWindowMs, long racingWindowMs) {
        this.duelTimeoutMs = duelTimeoutMs;
        this.auditionMinWindowMs = auditionMinWindowMs;
        this.racingWindowMs = racingWindowMs;
    }

    /** A duel question ends after this long without a winner. */
    public long duelTimeoutMs() { return duelTimeoutMs; }

    /** Audition words last at least this long, rounded up to whole bars of the song. */
    public long auditionMinWindowMs() { return auditionMinWindowMs; }

    /** The answer window of one Racing corner. */
    public long racingWindowMs() { return racingWindowMs; }

    /** Null or empty means NORMAL; anything else must name a pace. */
    public static Pace parse(String name) {
        if (name == null || name.isBlank()) return NORMAL;
        try {
            return valueOf(name.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("unknown pace: " + name);
        }
    }
}
