package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.common.ApiException;
import com.englishtracker.service.gacha.GachaCatalog.CatalogHero;
import com.englishtracker.service.gacha.GachaCatalog.ScopeType;
import com.englishtracker.service.gacha.GachaConfigService.GachaConfig;
import com.englishtracker.service.gacha.GachaEconomy.BagKind;
import com.englishtracker.service.gacha.GachaService.OpenRequest;
import com.englishtracker.service.gacha.GachaService.OpenResult;
import java.time.Instant;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import java.util.random.RandomGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class GachaServiceTest {
    /** Always picks index 0, so the first unowned/owned hero of the pool comes out. */
    private static final RandomGenerator FIRST = new RandomGenerator() {
        @Override public long nextLong() { return 0; }
    };
    private static final Instant NOON = Instant.parse("2026-03-02T05:00:00Z");

    private InMemoryGachaStore store;
    private GachaCatalog catalog;
    private GachaConfigService config;
    private CoinService coins;
    private GachaService gacha;
    private final UUID student = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        store = new InMemoryGachaStore();
        catalog = new GachaCatalog();
        config = new GachaConfigService(store, catalog);
        coins = new CoinService(store);
        gacha = new GachaService(store, catalog, config, coins, new MasteryService(store));
        store.addLedger(student, 10_000, "TEST", "seed", NOON);
        // keep the automatic weekly school away from the schools these tests use
        config.update(new GachaConfig(Set.of(), "BI", "stage"));
    }

    private List<CatalogHero> pool(String school) { return catalog.pool(ScopeType.SCHOOL, school); }

    private OpenRequest bag(BagKind kind, String school, String key) {
        return new OpenRequest(kind, ScopeType.SCHOOL, school, key);
    }

    private ApiException failure(Runnable r) { return assertThrows(ApiException.class, r::run); }

    @Test
    void normalBagChargesThePriceAndCreatesAOneStarCard() {
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, "breathing", "k1"), NOON, new Random(1));
        assertTrue(r.isNew());
        assertEquals(10_000 - 400, r.coinsAfter());
        assertEquals(10_000 - 400, coins.balance(student));
        var card = store.findCard(student, r.heroId()).orElseThrow();
        assertEquals(1, card.star());
        assertEquals(0, card.mp());
        assertEquals(1, r.starAfter());
    }

    @Test
    void duplicateAddsSixtyMpAndNoNewCard() {
        String first = pool("archmage").get(0).id();
        store.saveCard(student, first, 1, 70);
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, "archmage", "k1"), NOON, FIRST);
        assertFalse(r.isNew());
        assertEquals(first, r.heroId());
        assertEquals(60, r.mpGained());
        assertEquals(1, r.starBefore());
        assertEquals(1, r.starAfter(), "the star waits for the student's upgrade");
        assertEquals(130, store.findCard(student, first).orElseThrow().mp());
        assertEquals(2, gacha.upgradeHero(student, first).star());
        assertThrows(Exception.class, () -> gacha.upgradeHero(student, first), "130 MP is not enough for star III");
    }

    private String schoolWithLegendary() {
        return catalog.all().stream().filter(CatalogHero::legendary).map(CatalogHero::school).findFirst().orElseThrow();
    }

    private void setPity(int pity) {
        var s = store.loadState(student);
        store.saveState(student, new GachaStore.State(pity, s.pityScope(), s.bagsDay(), s.bagsToday(), s.starterLeft(), s.freeKhamPha(), s.freeThuong()));
    }

    @Test
    void tenthPullWithoutALegendaryIsGuaranteedOneAndPityResets() {
        String school = schoolWithLegendary();
        setPity(9);
        // FIRST would pick the pool's first hero; the guarantee narrows the draw to legendaries only.
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, school, "g1"), NOON, FIRST);
        assertTrue(r.legendary());
        assertEquals(0, r.pityAfter());
    }

    @Test
    void pityCountsEveryPullAndAnEarlyLegendaryResetsIt() {
        String school = schoolWithLegendary();
        var nonLegend = pool(school).stream().filter(h -> !h.legendary()).toList();
        for (CatalogHero h : nonLegend) store.saveCard(student, h.id(), 1, 0);
        // every non-legendary hero owned: FIRST keeps drawing the first pool hero, a plain duplicate, so pity climbs
        int expected = 0;
        for (int i = 1; i <= 3; i++) {
            OpenResult r = gacha.open(student, bag(BagKind.THUONG, school, "c" + i), NOON, FIRST);
            if (r.legendary()) { assertEquals(0, r.pityAfter()); expected = 0; } else { expected++; assertEquals(expected, r.pityAfter()); }
        }
    }

    @Test
    void khamPhaCountsTowardsPityButStarUpgradeBagsDoNot() {
        String school = schoolWithLegendary();
        setPity(9);
        var legendsHere = pool(school).stream().filter(CatalogHero::legendary).toList();
        store.saveCard(student, pool(school).stream().filter(h -> !h.legendary()).findFirst().orElseThrow().id(), 1, 0);
        OpenResult up = gacha.open(student, bag(BagKind.NANG_SAO, school, "u1"), NOON, FIRST);
        assertEquals(9, up.pityAfter(), "an upgrade bag neither guarantees nor counts");
        OpenResult kp = gacha.open(student, bag(BagKind.KHAM_PHA, school, "k1"), NOON.plusSeconds(1), FIRST);
        assertTrue(kp.legendary());
        assertTrue(legendsHere.stream().anyMatch(h -> h.id().equals(kp.heroId())));
        assertEquals(0, kp.pityAfter());
    }

    @Test
    void pityStaysAtItsCapWhenTheScopeHasNoLegendaryToGive() {
        String school = catalog.schools().stream()
                .filter(sc -> pool(sc).stream().noneMatch(CatalogHero::legendary)).findFirst().orElse(null);
        if (school == null) return;
        setPity(9);
        for (CatalogHero h : pool(school)) store.saveCard(student, h.id(), 1, 0);
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, school, "n1"), NOON, FIRST);
        assertFalse(r.legendary());
        assertEquals(9, r.pityAfter());
    }

    @Test
    void aHeroTheStudentOwnsIsHalfAsLikelyAsANewOne() {
        var regular = pool("archmage").stream().filter(h -> !h.legendary()).toList();
        CatalogHero owned = regular.get(0);
        CatalogHero fresh = regular.get(1);
        assertEquals(2 * gacha.ticket(owned, Set.of(owned.id())), gacha.ticket(fresh, Set.of(owned.id())));
    }

    @Test
    void firstVisitOfTheDayPaysOneFreeLuuHanhBagAndOnlyOnce() {
        var stateService = new GachaStateService(store, catalog, config, coins);
        var day = java.time.LocalDate.of(2026, 3, 2);
        var first = stateService.stateFor(student, day);
        assertTrue(first.loginBag());
        assertEquals(1, first.freeThuong());
        var again = stateService.stateFor(student, day);
        assertFalse(again.loginBag());
        assertEquals(1, again.freeThuong());
        assertTrue(stateService.stateFor(student, day.plusDays(1)).loginBag());
        assertEquals(2, store.loadState(student).freeThuong());
    }

    @Test
    void sixthBagInADayIsRefusedAndStarterBagsDoNotCount() {
        for (int i = 0; i < 4; i++) gacha.openStarter(student, ScopeType.SCHOOL, "breathing", "s" + i, NOON, new Random(i));
        for (int i = 1; i <= 5; i++) gacha.open(student, bag(BagKind.THUONG, "breathing", "k" + i), NOON, new Random(i));
        int before = coins.balance(student);
        assertEquals("DAILY_LIMIT", failure(() -> gacha.open(student, bag(BagKind.THUONG, "breathing", "k6"), NOON, FIRST)).getCode());
        assertEquals(before, coins.balance(student));
    }

    @Test
    void limitResetsAtMidnightVietnamTime() {
        Instant lastSecond = Instant.parse("2026-03-02T16:59:59Z"); // 23:59:59 in Vietnam
        for (int i = 1; i <= 5; i++) gacha.open(student, bag(BagKind.THUONG, "breathing", "a" + i), lastSecond, new Random(i));
        assertEquals("DAILY_LIMIT", failure(() -> gacha.open(student, bag(BagKind.THUONG, "breathing", "a6"), lastSecond, FIRST)).getCode());
        Instant midnight = Instant.parse("2026-03-02T17:00:00Z"); // 00:00 next day
        assertDoesNotThrow(() -> gacha.open(student, bag(BagKind.THUONG, "breathing", "b1"), midnight, new Random(9)));
    }

    @Test
    void discoveryBagWithNothingLeftToDiscoverThrowsAndKeepsCoins() {
        for (CatalogHero h : pool("archmage")) store.saveCard(student, h.id(), 1, 0);
        int before = coins.balance(student);
        assertEquals("NO_NEW_HERO", failure(() -> gacha.open(student, bag(BagKind.KHAM_PHA, "archmage", "k"), NOON, FIRST)).getCode());
        assertEquals(before, coins.balance(student));
    }

    @Test
    void upgradeBagNeedsAnOwnedHero() {
        int before = coins.balance(student);
        assertEquals("NO_OWNED_HERO", failure(() -> gacha.open(student, bag(BagKind.NANG_SAO, "archmage", "k"), NOON, FIRST)).getCode());
        assertEquals(before, coins.balance(student));
    }

    @Test
    void upgradeBagGivesSixtyMpToAnOwnedHero() {
        String owned = pool("archmage").get(0).id();
        store.saveCard(student, owned, 1, 0);
        OpenResult r = gacha.open(student, bag(BagKind.NANG_SAO, "archmage", "k"), NOON, FIRST);
        assertEquals(owned, r.heroId());
        assertEquals(60, r.mpGained());
        assertEquals(10_000 - 440, r.coinsAfter());
    }

    @Test
    void discoveryBagOnlyGivesUnownedHeroes() {
        var heroes = pool("archmage");
        store.saveCard(student, heroes.get(0).id(), 1, 0);
        OpenResult r = gacha.open(student, bag(BagKind.KHAM_PHA, "archmage", "k"), NOON, FIRST);
        assertTrue(r.isNew());
        assertEquals(heroes.get(1).id(), r.heroId());
        assertEquals(10_000 - 560, r.coinsAfter());
    }

    @Test
    void aFreeThuongBagFromTheQuestBoardCostsNothingAndIsUsedUp() {
        var s = store.loadState(student);
        store.saveState(student, new GachaStore.State(s.pity(), s.pityScope(), s.bagsDay(), s.bagsToday(), s.starterLeft(), 0, 1));
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, "archmage", "board-free"), NOON, FIRST);
        assertEquals(10_000, r.coinsAfter());
        assertEquals(0, store.loadState(student).freeThuong());
        OpenResult paid = gacha.open(student, bag(BagKind.THUONG, "archmage", "board-paid"), NOON, FIRST);
        assertTrue(paid.coinsAfter() < 10_000, "the next one is charged");
    }

    @Test
    void freeDiscoveryBagCostsNothingUsesTheCreditAndStillCountsTowardsTheDailyLimit() {
        var s = store.loadState(student);
        store.saveState(student, new GachaStore.State(s.pity(), s.pityScope(), s.bagsDay(), s.bagsToday(), s.starterLeft(), 1, 0));
        OpenResult r = gacha.open(student, bag(BagKind.KHAM_PHA, "archmage", "free"), NOON, FIRST);
        assertEquals(10_000, r.coinsAfter());
        assertEquals(0, store.loadState(student).freeKhamPha());
        assertEquals(1, store.loadState(student).bagsToday());
        // the credit is gone: the next discovery bag is charged
        OpenResult paid = gacha.open(student, bag(BagKind.KHAM_PHA, "archmage", "paid"), NOON, FIRST);
        assertEquals(10_000 - 560, paid.coinsAfter());
    }

    @Test
    void animeBagIsRefusedUntilTheTeacherEnablesIt() {
        String work = catalog.all().get(0).work();
        OpenRequest req = new OpenRequest(BagKind.THUONG, ScopeType.ANIME, work, "k");
        assertEquals("SCOPE_DISABLED", failure(() -> gacha.open(student, req, NOON, FIRST)).getCode());
        config.update(new GachaConfig(Set.of(work), "BI", "stage"));
        assertDoesNotThrow(() -> gacha.open(student, req, NOON, FIRST));
    }

    @Test
    void notEnoughCoinsThrowsAndChangesNothing() {
        UUID poor = UUID.randomUUID();
        store.addLedger(poor, 399, "TEST", "seed", NOON);
        assertEquals("INSUFFICIENT_COINS", failure(() -> gacha.open(poor, bag(BagKind.THUONG, "breathing", "k"), NOON, FIRST)).getCode());
        assertEquals(399, coins.balance(poor));
        assertTrue(gacha.pending(poor).isEmpty());
    }

    @Test
    void sameIdempotencyKeyChargesOnceAndReturnsTheSameResult() {
        OpenResult a = gacha.open(student, bag(BagKind.THUONG, "breathing", "dup"), NOON, new Random(3));
        OpenResult b = gacha.open(student, bag(BagKind.THUONG, "breathing", "dup"), NOON, new Random(99));
        assertEquals(a, b);
        assertEquals(10_000 - 400, coins.balance(student));
        assertEquals(1, gacha.pending(student).size());
    }

    @Test
    void resultStaysPendingUntilAcknowledged() {
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, "breathing", "k"), NOON, new Random(3));
        assertEquals(List.of(r), gacha.pending(student));
        gacha.ack(student, r.openingId());
        assertTrue(gacha.pending(student).isEmpty());
    }

    @Test
    void weeklySchoolGetsTheTenPercentDiscount() {
        config.update(new GachaConfig(Set.of(), "BI", "breathing"));
        OpenResult r = gacha.open(student, bag(BagKind.THUONG, "breathing", "k"), NOON, new Random(1));
        assertEquals(10_000 - 360, r.coinsAfter());
    }

    @Test
    void starterBagIsFreeGivesANewHeroAndRunsOutAfterFour() {
        OpenResult r = gacha.openStarter(student, ScopeType.SCHOOL, "breathing", "s0", NOON, new Random(1));
        assertTrue(r.isNew());
        assertEquals(10_000, r.coinsAfter());
        for (int i = 1; i < 4; i++) gacha.openStarter(student, ScopeType.SCHOOL, "breathing", "s" + i, NOON, new Random(i + 1));
        assertEquals("STARTER_USED", failure(() -> gacha.openStarter(student, ScopeType.SCHOOL, "breathing", "s4", NOON, FIRST)).getCode());
    }

    @Test
    void anyHeroBagDrawsFromTheWholeCatalogAtTheFullPoolPrice() {
        OpenResult r = gacha.open(student, new OpenRequest(BagKind.THUONG, ScopeType.ALL, "all", "k-all"), NOON, new Random(7));
        assertTrue(r.isNew());
        assertEquals(10_000 - 400, r.coinsAfter());
        assertEquals(100, new GachaCatalog().pool(ScopeType.ALL, "all").size());
    }
}
