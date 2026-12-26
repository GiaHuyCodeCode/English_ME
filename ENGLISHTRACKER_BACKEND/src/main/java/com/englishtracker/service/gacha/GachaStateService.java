package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaCatalog.ScopeType;
import com.englishtracker.service.gacha.GachaEconomy.BagKind;
import com.englishtracker.service.gacha.GachaStore.Card;
import com.englishtracker.service.gacha.GachaStore.Goal;
import com.englishtracker.service.gacha.GachaStore.State;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Builds the one read model the gacha screens need: wallet, chest, counters, shop prices and settings. */
@Service
public class GachaStateService {
    public record ShopEntry(ScopeType scopeType, String scopeId, int size, int owned, boolean weekly,
                            Map<BagKind, Integer> prices) {}

    public record GoalView(int words, int target, boolean claimed, int streak) {}

    public record ConfigView(String factMode, String weeklySchool, java.util.Set<String> animeEnabled,
                             GachaEconomy.CoinRates coins) {}

    public record StateView(int coins, List<Card> cards, int pity, String pityScope, int bagsToday,
                            int starterLeft, int freeKhamPha, int freeThuong, GoalView goal, List<ShopEntry> shop,
                            ConfigView config, String playStyle, boolean loginBag) {}

    private final GachaStore store;
    private final GachaCatalog catalog;
    private final GachaConfigService config;
    private final CoinService coins;

    public GachaStateService(GachaStore store, GachaCatalog catalog, GachaConfigService config, CoinService coins) {
        this.store = store;
        this.catalog = catalog;
        this.config = config;
        this.coins = coins;
    }

    /** The first visit of each day pays one free Luu Hanh bag (one row per student and day, so it pays once). */
    static final String LOGIN_KEY = "login:";

    @Transactional
    public StateView stateFor(UUID student, LocalDate day) {
        boolean loginBag = store.claimBoardReward(student, LOGIN_KEY + day);
        if (loginBag) {
            store.lockStudent(student);
            State cur = store.loadState(student);
            store.saveState(student, new State(cur.pity(), cur.pityScope(), cur.bagsDay(), cur.bagsToday(),
                    cur.starterLeft(), cur.freeKhamPha(), cur.freeThuong() + 1));
        }
        State s = store.loadState(student);
        Goal g = store.loadGoal(student);
        var cfg = config.get();
        String weekly = config.currentWeeklySchool(day);
        List<Card> cards = store.cards(student);
        var ownedIds = cards.stream().map(Card::heroId).collect(java.util.stream.Collectors.toSet());

        List<ShopEntry> shop = new ArrayList<>();
        shop.add(entry(ScopeType.ALL, GachaCatalog.ALL_ID, ownedIds, false));
        for (String school : catalog.schools()) {
            shop.add(entry(ScopeType.SCHOOL, school, ownedIds, school.equals(weekly)));
        }
        for (String work : catalog.works()) {
            if (cfg.animeEnabled().contains(work)) shop.add(entry(ScopeType.ANIME, work, ownedIds, false));
        }
        boolean goalToday = day.equals(g.day());
        // The stored count only moves when a goal is reached, so a missed day is noticed here.
        boolean streakAlive = g.lastDay() != null && !g.lastDay().isBefore(day.minusDays(1));
        return new StateView(coins.balance(student), cards,
                s.pity(), s.pityScope(),
                day.equals(s.bagsDay()) ? s.bagsToday() : 0,
                s.starterLeft(), s.freeKhamPha(), s.freeThuong(),
                new GoalView(goalToday ? g.words() : 0, DailyGoalService.GOAL_WORDS, goalToday && g.claimed(), streakAlive ? g.streak() : 0),
                shop, new ConfigView(cfg.factMode(), weekly, cfg.animeEnabled(), cfg.coins()), store.loadPlayStyle(student), loginBag);
    }

    private ShopEntry entry(ScopeType type, String id, java.util.Set<String> ownedIds, boolean weekly) {
        var pool = catalog.pool(type, id);
        int owned = (int) pool.stream().filter(h -> ownedIds.contains(h.id())).count();
        Map<BagKind, Integer> prices = new java.util.EnumMap<>(BagKind.class);
        for (BagKind k : BagKind.values()) prices.put(k, GachaEconomy.bagPrice(k, pool.size(), weekly));
        return new ShopEntry(type, id, pool.size(), owned, weekly, prices);
    }

    @Transactional
    public void savePlayStyle(UUID student, String json) {
        store.savePlayStyle(student, json);
    }
}
