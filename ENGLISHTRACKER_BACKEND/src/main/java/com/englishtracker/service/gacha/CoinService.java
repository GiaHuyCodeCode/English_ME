package com.englishtracker.service.gacha;

import com.englishtracker.common.ApiException;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The coin wallet: an append-only ledger where each {@code refKey} applies once. */
@Service
public class CoinService {
    private final GachaStore store;

    public CoinService(GachaStore store) {
        this.store = store;
    }

    public int balance(UUID student) {
        return store.balance(student);
    }

    /** Adds coins; returns {@code false} when this {@code refKey} was already credited. */
    @Transactional
    public boolean credit(UUID student, int amount, String reason, String refKey, Instant at) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        return store.addLedger(student, amount, reason, refKey, at);
    }

    /** Spends coins. A retry with the same {@code refKey} does nothing, even if the balance has since dropped. */
    @Transactional
    public void debit(UUID student, int amount, String reason, String refKey, Instant at) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        store.lockStudent(student);
        if (store.hasLedger(student, refKey)) return;
        if (store.balance(student) < amount) {
            throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_COINS", "Not enough coins.");
        }
        store.addLedger(student, -amount, reason, refKey, at);
    }
}
