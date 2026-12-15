package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.englishtracker.common.ApiException;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CoinServiceTest {
    private static final Instant NOW = Instant.parse("2026-01-01T03:00:00Z");
    private final UUID student = UUID.randomUUID();
    private final CoinService coins = new CoinService(new InMemoryGachaStore());

    @Test
    void creditAddsToBalance() {
        assertTrue(coins.credit(student, 120, "QUEST", "quest:a", NOW));
        assertEquals(120, coins.balance(student));
    }

    @Test
    void creditWithTheSameKeyAppliesOnce() {
        assertTrue(coins.credit(student, 120, "QUEST", "quest:a", NOW));
        assertFalse(coins.credit(student, 120, "QUEST", "quest:a", NOW));
        assertEquals(120, coins.balance(student));
    }

    @Test
    void debitSubtractsAndRefusesToGoNegative() {
        coins.credit(student, 400, "QUEST", "quest:a", NOW);
        coins.debit(student, 400, "BAG", "bag:1", NOW);
        assertEquals(0, coins.balance(student));
        ApiException e = assertThrows(ApiException.class, () -> coins.debit(student, 1, "BAG", "bag:2", NOW));
        assertEquals("INSUFFICIENT_COINS", e.getCode());
        assertEquals(0, coins.balance(student));
    }

    @Test
    void repeatedDebitWithTheSameKeyChargesOnceAndDoesNotFailAfterwards() {
        coins.credit(student, 450, "QUEST", "quest:a", NOW);
        coins.debit(student, 400, "BAG", "bag:1", NOW);
        coins.debit(student, 400, "BAG", "bag:1", NOW); // retry: balance is now 50, must not throw
        assertEquals(50, coins.balance(student));
    }

    @Test
    void amountsMustBePositive() {
        assertThrows(IllegalArgumentException.class, () -> coins.credit(student, 0, "X", "k", NOW));
        assertThrows(IllegalArgumentException.class, () -> coins.debit(student, -5, "X", "k", NOW));
    }
}
