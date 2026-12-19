package com.englishtracker.pvp;

/** What a duel pays. Pure numbers; {@link PvpRewardService} decides who is eligible. */
public final class PvpEconomy {
    public static final int WIN_COINS = 30;
    public static final int LOSS_COINS = 12;
    public static final int FORFEIT_WIN_COINS = 15;
    /** A match where fewer than this many questions were won (both players together) pays nothing. */
    public static final int MIN_WON_QUESTIONS = 3;
    public static final int DAILY_REWARDED_MATCHES = 10;

    public enum Outcome { WIN, LOSS, FORFEIT_WIN, FORFEIT_LOSS, ABANDONED }

    private PvpEconomy() {}

    public static int coins(Outcome outcome) {
        return switch (outcome) {
            case WIN -> WIN_COINS;
            case LOSS -> LOSS_COINS;
            case FORFEIT_WIN -> FORFEIT_WIN_COINS;
            case FORFEIT_LOSS, ABANDONED -> 0;
        };
    }
}
