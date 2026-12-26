package com.englishtracker.service.gacha;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Pays coins when a battle finishes. Numbers come from {@link GachaEconomy}. */
@Service
public class RewardService {
    /** {@code REVIEW} is self-review: practice pay, but the base once a day however many batches it takes. */
    public enum SessionKind { QUEST, PRACTICE, REVIEW }

    /** {@code attemptNo} is 0 for a paid quest; {@code capped} is true once practice stops paying (attempt 4 on). */
    public record RewardResult(int coins, int attemptNo, boolean capped) {}

    private final CoinService coins;
    private final GachaStore store;

    public RewardService(CoinService coins, GachaStore store) {
        this.coins = coins;
        this.store = store;
    }

    /**
     * A quest pays its full amount once per assignment; any later run of the same lesson counts as practice.
     * The streak is capped by the number of correct answers, since a longer one cannot be true.
     */
    @Transactional
    public RewardResult awardSession(UUID student, UUID sessionId, SessionKind kind, String lessonId,
                                     int correct, int total, int streakMax, Instant at) {
        if (!store.markSessionRewarded(student, sessionId)) return rewardFor(student, sessionId);
        int streak = Math.max(0, Math.min(streakMax, correct));
        GachaEconomy.CoinRates rates = store.loadConfig().coins();
        int base = GachaEconomy.questCoins(correct, total, streak, rates);

        RewardResult result;
        if (base == 0) {
            // Nothing right: pay nothing, and keep the one-time quest and the day's practice attempts for a real run.
            result = new RewardResult(0, 0, false);
        } else if (kind == SessionKind.QUEST && coins.credit(student, base, "QUEST", "quest:" + lessonId, at)) {
            result = new RewardResult(base, 0, false);
        } else {
            int attempt = store.bumpPracticeAttempt(student, lessonId, GachaDays.dayOf(at));
            int amount = GachaEconomy.practiceCoins(base, attempt, rates);
            int basePay = 0;
            if (kind == SessionKind.REVIEW) {
                // A backlog is reviewed in batches; splitting it must not multiply the base.
                int withoutBase = GachaEconomy.practiceCoins(
                        base - GachaEconomy.baseCoins(correct, total, rates), attempt, rates);
                basePay = amount - withoutBase;
                amount = withoutBase;
                if (basePay > 0 && !coins.credit(student, basePay, "PRACTICE", "review-base:" + GachaDays.dayOf(at), at)) {
                    basePay = 0;
                }
            }
            if (amount > 0) coins.credit(student, amount, "PRACTICE", "practice:" + sessionId, at);
            amount += basePay;
            result = new RewardResult(amount, attempt, attempt > 3);
        }
        store.recordReward(student, sessionId, result.coins(), result.attemptNo());
        return result;
    }

    /** What a finished battle was paid, or {@code null} when it was never paid. */
    @Transactional(readOnly = true)
    public RewardResult rewardFor(UUID student, UUID sessionId) {
        return store.findReward(student, sessionId)
                .map(r -> new RewardResult(r.coins(), r.attemptNo(), r.attemptNo() > 3))
                .orElse(null);
    }
}
