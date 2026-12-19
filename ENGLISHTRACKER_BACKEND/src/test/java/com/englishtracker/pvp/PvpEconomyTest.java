package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.englishtracker.pvp.PvpEconomy.Outcome;
import org.junit.jupiter.api.Test;

class PvpEconomyTest {
    @Test
    void coinsPerOutcome() {
        assertEquals(30, PvpEconomy.coins(Outcome.WIN));
        assertEquals(12, PvpEconomy.coins(Outcome.LOSS));
        assertEquals(15, PvpEconomy.coins(Outcome.FORFEIT_WIN));
        assertEquals(0, PvpEconomy.coins(Outcome.FORFEIT_LOSS));
        assertEquals(0, PvpEconomy.coins(Outcome.ABANDONED));
    }

    @Test
    void limits() {
        assertEquals(3, PvpEconomy.MIN_WON_QUESTIONS);
        assertEquals(10, PvpEconomy.DAILY_REWARDED_MATCHES);
    }
}
