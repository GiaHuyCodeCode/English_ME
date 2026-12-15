package com.englishtracker.service.gacha;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/** Unit-test double for {@link GachaStore}: same contract, plain maps. */
class InMemoryGachaStore implements GachaStore {
    private final Map<UUID, Integer> balances = new HashMap<>();
    private final Set<String> ledgerKeys = new HashSet<>();
    private final Map<String, StoredReward> rewarded = new HashMap<>();
    private final Map<String, Integer> attempts = new HashMap<>();

    @Override public int balance(UUID student) { return balances.getOrDefault(student, 0); }

    @Override public boolean hasLedger(UUID student, String refKey) { return ledgerKeys.contains(student + "|" + refKey); }

    @Override public boolean addLedger(UUID student, int delta, String reason, String refKey, Instant at) {
        if (!ledgerKeys.add(student + "|" + refKey)) return false;
        balances.merge(student, delta, Integer::sum);
        return true;
    }

    @Override public void lockStudent(UUID student) {}

    @Override public boolean markSessionRewarded(UUID student, UUID sessionId) {
        return rewarded.putIfAbsent(student + "|" + sessionId, new StoredReward(0, 0)) == null;
    }

    @Override public void recordReward(UUID student, UUID sessionId, int coins, int attemptNo) {
        rewarded.put(student + "|" + sessionId, new StoredReward(coins, attemptNo));
    }

    @Override public Optional<StoredReward> findReward(UUID student, UUID sessionId) {
        return Optional.ofNullable(rewarded.get(student + "|" + sessionId));
    }

    @Override public int bumpPracticeAttempt(UUID student, String lessonId, LocalDate day) {
        return attempts.merge(student + "|" + lessonId + "|" + day, 1, Integer::sum);
    }
}
