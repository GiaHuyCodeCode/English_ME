package com.englishtracker.pvp;

/** Every number that shapes a duel, in one place so balance changes touch only this file. */
public final class MatchRules {
    public static final int MAX_HP = 100;
    /** The third consecutive question won is an ultimate. */
    public static final int ULTI_STREAK = 3;
    public static final int MAX_CONSECUTIVE_TIMEOUTS = 3;
    /** Damage by hint tier reached when the winning answer was typed. */
    public static final int[] TIER_DAMAGE = {30, 22, 16, 12};
    public static final long[] HINT_REVEAL_MS = {0, 5_000, 10_000, 15_000};
    public static final long QUESTION_TIMEOUT_MS = 30_000;
    public static final long WRONG_LOCKOUT_MS = 1_000;
    /** After the first correct answer the server waits this long for the other player's answer to arrive. */
    public static final long JUDGE_WINDOW_MS = 250;
    public static final long RECONNECT_GRACE_MS = 10_000;
    public static final long MAX_LATENCY_COMP_MS = 300;
    public static final long ROOM_WAIT_EXPIRY_MS = 600_000;
    public static final long COUNTDOWN_MS = 3_000;
    public static final long BETWEEN_QUESTIONS_MS = 1_500;

    private MatchRules() {}

    public static int damageFor(int tier, boolean ulti) {
        int base = TIER_DAMAGE[Math.max(0, Math.min(tier, TIER_DAMAGE.length - 1))];
        return ulti ? base * 2 : base;
    }
}
