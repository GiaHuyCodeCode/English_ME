package com.englishtracker.service.gacha;

import com.englishtracker.common.ApiException;
import com.englishtracker.service.gacha.GachaCatalog.CatalogHero;
import com.englishtracker.service.gacha.GachaCatalog.ScopeType;
import com.englishtracker.service.gacha.GachaEconomy.BagKind;
import com.englishtracker.service.gacha.GachaStore.Card;
import com.englishtracker.service.gacha.GachaStore.Opening;
import com.englishtracker.service.gacha.GachaStore.State;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Opens bags: validates, charges, picks the hero, applies pity and daily limits, and stores the result before it is shown. */
@Service
public class GachaService {
    public static final int PITY_BAG = 10;
    public static final int DUPLICATE_MP = 60;
    private static final String STARTER = "STARTER";

    public record OpenRequest(BagKind kind, ScopeType scopeType, String scopeId, String idempotencyKey) {}

    public record OpenResult(long openingId, String heroId, boolean isNew, int mpGained, int starBefore, int starAfter,
                             int pityAfter, int coinsAfter, boolean legendary) {}

    private final GachaStore store;
    private final GachaCatalog catalog;
    private final GachaConfigService config;
    private final CoinService coins;
    private final MasteryService mastery;

    public GachaService(GachaStore store, GachaCatalog catalog, GachaConfigService config, CoinService coins,
                        MasteryService mastery) {
        this.store = store;
        this.catalog = catalog;
        this.config = config;
        this.coins = coins;
        this.mastery = mastery;
    }

    @Transactional
    public OpenResult open(UUID student, OpenRequest req, Instant at, RandomGenerator rng) {
        store.lockStudent(student);
        var existing = store.findOpening(student, req.idempotencyKey());
        if (existing.isPresent()) return toResult(existing.get());

        LocalDate day = GachaDays.dayOf(at);
        State state = store.loadState(student);
        int bagsToday = day.equals(state.bagsDay()) ? state.bagsToday() : 0;
        // No daily cap: bags are paid for with coins or earned as free credits.

        List<CatalogHero> pool = poolFor(req.scopeType(), req.scopeId());
        Set<String> owned = ownedIds(student);
        List<CatalogHero> unowned = pool.stream().filter(h -> !owned.contains(h.id())).toList();
        List<CatalogHero> waifuPool = pool.stream().filter(CatalogHero::female).toList();
        if (req.kind() == BagKind.KHAM_PHA && unowned.isEmpty())
            throw conflict("NO_NEW_HERO", "You already own every hero here.");
        if (req.kind() == BagKind.WAIFU && waifuPool.isEmpty())
            throw conflict("NO_WAIFU_IN_SCOPE", "Không có hero nữ trong phạm vi này.");

        boolean weekly = req.scopeType() == ScopeType.SCHOOL && req.scopeId().equals(config.currentWeeklySchool(day));
        boolean freeKham = req.kind() == BagKind.KHAM_PHA && state.freeKhamPha() > 0;
        boolean freeThuong = req.kind() == BagKind.THUONG && state.freeThuong() > 0;
        boolean free = freeKham || freeThuong;
        if (!free) {
            int price = GachaEconomy.bagPrice(req.kind(), pool.size(), weekly);
            coins.debit(student, price, "BAG", "bag:" + req.idempotencyKey(), at);
        }

        String scopeKey = req.scopeType() + ":" + req.scopeId();
        // Pity: every PITY_BAG-th hero bag without a legendary is guaranteed to be one. The counter is global (not per scope)
        // and counts Thuong, Kham Pha and Waifu bags; a pool with no legendary to give just keeps the counter at its cap.
        int pityBefore = state.pity();
        boolean counts = true;
        List<CatalogHero> legendPool = legendaryChoices(req.kind(), pool, unowned, waifuPool);
        boolean guaranteed = counts && pityBefore + 1 >= PITY_BAG && !legendPool.isEmpty();
        CatalogHero hero;
        switch (req.kind()) {
            case KHAM_PHA -> hero = guaranteed ? pick(legendPool, rng) : pick(unowned, rng);
            case WAIFU -> hero = pickWaifu(waifuPool, guaranteed, rng);
            default -> hero = guaranteed ? pick(legendPool, rng) : pickFavouringNew(pool, owned, rng);
        }
        Applied applied = apply(student, hero.id());

        int pityAfter = pityBefore;
        if (counts) pityAfter = hero.legendary() ? 0 : Math.min(PITY_BAG - 1, pityBefore + 1);
        store.saveState(student, new State(pityAfter, scopeKey, day, bagsToday + 1, state.starterLeft(),
                freeKham ? state.freeKhamPha() - 1 : state.freeKhamPha(),
                freeThuong ? state.freeThuong() - 1 : state.freeThuong()));
        return record(student, req.idempotencyKey(), req.kind().name(), req, hero, applied, pityBefore, pityAfter);
    }

    /** The legendary heroes a bag could guarantee: female legendaries for Waifu, unowned first for others (only unowned for Kham Pha). */
    private static List<CatalogHero> legendaryChoices(BagKind kind, List<CatalogHero> pool,
                                                      List<CatalogHero> unowned, List<CatalogHero> waifuPool) {
        if (kind == BagKind.WAIFU) {
            return waifuPool.stream().filter(CatalogHero::legendary).toList();
        }
        List<CatalogHero> fresh = unowned.stream().filter(CatalogHero::legendary).toList();
        if (kind == BagKind.KHAM_PHA || !fresh.isEmpty()) return fresh;
        return pool.stream().filter(CatalogHero::legendary).toList();
    }

    /** Uniform female-only draw: 2% legendary waifus (or 100% on pity), 98% regular waifus; no unowned weighting. */
    private static CatalogHero pickWaifu(List<CatalogHero> waifuPool, boolean guaranteed, RandomGenerator rng) {
        List<CatalogHero> waifuLegend = waifuPool.stream().filter(CatalogHero::legendary).toList();
        List<CatalogHero> waifuRegular = waifuPool.stream().filter(h -> !h.legendary()).toList();
        if (guaranteed && !waifuLegend.isEmpty()) {
            return waifuLegend.get(rng.nextInt(waifuLegend.size()));
        }
        if (waifuLegend.isEmpty()) {
            return waifuRegular.get(rng.nextInt(waifuRegular.size()));
        }
        if (waifuRegular.isEmpty()) {
            return waifuLegend.get(rng.nextInt(waifuLegend.size()));
        }
        boolean hitLegend = rng.nextInt(100) < GachaCatalog.LEGENDARY_RATE_PERCENT;
        return hitLegend
                ? waifuLegend.get(rng.nextInt(waifuLegend.size()))
                : waifuRegular.get(rng.nextInt(waifuRegular.size()));
    }

    /** One of the four free opening bags: always a new hero while the pool has one; not counted in the daily limit. */
    @Transactional
    public OpenResult openStarter(UUID student, ScopeType type, String scopeId, String key, Instant at, RandomGenerator rng) {
        store.lockStudent(student);
        var existing = store.findOpening(student, key);
        if (existing.isPresent()) return toResult(existing.get());
        State state = store.loadState(student);
        if (state.starterLeft() <= 0) throw conflict("STARTER_USED", "The free starter bags are used up.");

        List<CatalogHero> pool = poolFor(type, scopeId);
        Set<String> owned = ownedIds(student);
        List<CatalogHero> unowned = pool.stream().filter(h -> !owned.contains(h.id())).toList();
        CatalogHero hero = pick(unowned.isEmpty() ? pool : unowned, rng);
        Applied applied = apply(student, hero.id());
        store.saveState(student, new State(state.pity(), state.pityScope(), state.bagsDay(), state.bagsToday(),
                state.starterLeft() - 1, state.freeKhamPha(), state.freeThuong()));
        return record(student, key, STARTER, new OpenRequest(null, type, scopeId, key), hero, applied,
                state.pity(), state.pity());
    }

    /** Upgrades a hero by one star on the student's request, once its MP is enough. */
    @Transactional
    public Card upgradeHero(UUID student, String heroId) {
        store.lockStudent(student);
        Card card = mastery.upgrade(student, heroId);
        if (card == null) throw conflict("NOT_READY", "This hero cannot be upgraded yet.");
        return card;
    }

    @Transactional
    public void ack(UUID student, long openingId) {
        store.ackOpening(student, openingId);
    }

    @Transactional(readOnly = true)
    public List<OpenResult> pending(UUID student) {
        List<OpenResult> out = new ArrayList<>();
        for (Opening o : store.pendingOpenings(student)) out.add(toResult(o));
        return out;
    }

    private record Applied(boolean isNew, int mpGained, int starBefore, int starAfter) {}

    private Applied apply(UUID student, String heroId) {
        Card card = store.findCard(student, heroId).orElse(null);
        if (card == null) {
            store.saveCard(student, heroId, 1, 0);
            return new Applied(true, 0, 1, 1);
        }
        Card after = mastery.addMp(student, heroId, DUPLICATE_MP);
        return new Applied(false, DUPLICATE_MP, card.star(), after.star());
    }

    private OpenResult record(UUID student, String key, String bagKind, OpenRequest req, CatalogHero hero,
                              Applied a, int pityBefore, int pityAfter) {
        Opening draft = new Opening(0, bagKind, req.scopeType().name(), req.scopeId(), hero.id(), a.isNew,
                a.mpGained, a.starBefore, a.starAfter, pityBefore, pityAfter, coins.balance(student));
        long id = store.insertOpening(student, key, draft);
        return toResult(new Opening(id, draft.bagKind(), draft.scopeType(), draft.scopeId(), draft.heroId(),
                draft.isNew(), draft.mpGained(), draft.starBefore(), draft.starAfter(), draft.pityBefore(),
                draft.pityAfter(), draft.coinsAfter()));
    }

    private OpenResult toResult(Opening o) {
        CatalogHero hero = catalog.find(o.heroId());
        return new OpenResult(o.id(), o.heroId(), o.isNew(), o.mpGained(), o.starBefore(), o.starAfter(),
                o.pityAfter(), o.coinsAfter(), hero != null && hero.legendary());
    }

    private List<CatalogHero> poolFor(ScopeType type, String scopeId) {
        if (type == ScopeType.ANIME && !config.get().animeEnabled().contains(scopeId))
            throw new ApiException(HttpStatus.FORBIDDEN, "SCOPE_DISABLED", "This anime bag is not available.");
        List<CatalogHero> pool = catalog.pool(type, scopeId);
        if (pool.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_SCOPE", "Unknown bag.");
        return pool;
    }

    private Set<String> ownedIds(UUID student) {
        return store.cards(student).stream().map(Card::heroId).collect(Collectors.toSet());
    }

    /** A weighted draw: every regular hero is equally likely; legendary ones share {@link GachaCatalog#LEGENDARY_RATE_PERCENT} %. */
    private CatalogHero pick(List<CatalogHero> from, RandomGenerator rng) {
        int total = 0;
        for (CatalogHero h : from) total += catalog.weight(h);
        int roll = rng.nextInt(total);
        for (CatalogHero h : from) {
            roll -= catalog.weight(h);
            if (roll < 0) return h;
        }
        return from.get(from.size() - 1);
    }

    /** Heroes the student does not own yet count double in a Luu Hanh bag, so a duplicate is the harder result. */
    static final int NEW_HERO_BONUS = 2;

    private CatalogHero pickFavouringNew(List<CatalogHero> from, Set<String> owned, RandomGenerator rng) {
        int total = 0;
        for (CatalogHero h : from) total += ticket(h, owned);
        int roll = rng.nextInt(total);
        for (CatalogHero h : from) {
            roll -= ticket(h, owned);
            if (roll < 0) return h;
        }
        return from.get(from.size() - 1);
    }

    int ticket(CatalogHero h, Set<String> owned) {
        return catalog.weight(h) * (owned.contains(h.id()) ? 1 : NEW_HERO_BONUS);
    }

    private static ApiException conflict(String code, String message) {
        return new ApiException(HttpStatus.CONFLICT, code, message);
    }
}
