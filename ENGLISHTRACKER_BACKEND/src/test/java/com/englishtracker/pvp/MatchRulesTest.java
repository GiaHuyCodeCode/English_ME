package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class MatchRulesTest {
    @Test
    void damageFollowsTheTierTable() {
        assertEquals(30, MatchRules.damageFor(0, false));
        assertEquals(22, MatchRules.damageFor(1, false));
        assertEquals(12, MatchRules.damageFor(3, false));
    }

    @Test
    void tiersPastTheTableUseTheLastValue() {
        assertEquals(12, MatchRules.damageFor(9, false));
    }

    @Test
    void anUltimateDoublesTheDamage() {
        assertEquals(60, MatchRules.damageFor(0, true));
    }
}
