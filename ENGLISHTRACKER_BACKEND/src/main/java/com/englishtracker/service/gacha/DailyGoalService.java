package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaStore.Goal;
import com.englishtracker.service.gacha.GachaStore.State;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Daily goal: 50 correct words earns 100 coins; 7 goal days in a row earn a free Discovery bag. */
@Service
public class DailyGoalService {
    public static final int GOAL_WORDS = 50;
    public static final int GOAL_COINS = 100;
    public static final int STREAK_FOR_FREE_BAG = 7;

    public record DailyGoalResult(boolean goalReached, int coinsGranted, int streakDays, boolean freeKhamPhaGranted) {}

    private final GachaStore store;
    private final CoinService coins;

    public DailyGoalService(GachaStore store, CoinService coins) {
        this.store = store;
        this.coins = coins;
    }

    @Transactional
    public DailyGoalResult addCorrectWords(UUID student, int words, LocalDate day) {
        store.lockStudent(student);
        Goal g = store.loadGoal(student);
        int total = (day.equals(g.day()) ? g.words() : 0) + Math.max(0, words);
        boolean claimed = day.equals(g.day()) && g.claimed();
        int streak = g.streak();
        LocalDate last = g.lastDay();
        int coinsGranted = 0;
        boolean free = false;

        if (total >= GOAL_WORDS && !claimed) {
            claimed = true;
            if (coins.credit(student, GOAL_COINS, "DAILY_GOAL", "goal:" + day, day.atStartOfDay().toInstant(ZoneOffset.UTC))) {
                coinsGranted = GOAL_COINS;
            }
            streak = day.minusDays(1).equals(last) ? streak + 1 : 1;
            last = day;
            if (streak >= STREAK_FOR_FREE_BAG) {
                streak = 0;
                free = true;
                State s = store.loadState(student);
                store.saveState(student, new State(s.pity(), s.pityScope(), s.bagsDay(), s.bagsToday(),
                        s.starterLeft(), s.freeKhamPha() + 1, s.freeThuong()));
            }
        }
        store.saveGoal(student, new Goal(day, total, claimed, streak, last));
        return new DailyGoalResult(total >= GOAL_WORDS, coinsGranted, streak, free);
    }
}
