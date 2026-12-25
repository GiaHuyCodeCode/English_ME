package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.service.gacha.GachaCatalog.CatalogHero;
import com.englishtracker.service.gacha.GachaCatalog.ScopeType;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.InputStream;
import java.util.List;
import org.junit.jupiter.api.Test;

class GachaCatalogTest {
    private final GachaCatalog catalog = new GachaCatalog();

    @Test
    void holdsEveryHeroOfTheExportedJson() throws Exception {
        try (InputStream in = getClass().getResourceAsStream("/gacha/hero-catalog.json")) {
            int rows = new ObjectMapper().readTree(in).size();
            assertEquals(150, rows);
            assertEquals(rows, catalog.all().size());
        }
    }

    @Test
    void schoolPoolMatchesTheJson() {
        List<CatalogHero> breathing = catalog.pool(ScopeType.SCHOOL, "breathing");
        assertEquals(11, breathing.size());
        assertTrue(breathing.stream().allMatch(h -> h.school().equals("breathing")));
    }

    @Test
    void animePoolGroupsByWork() {
        List<CatalogHero> sao = catalog.pool(ScopeType.ANIME, "Sword Art Online");
        assertFalse(sao.isEmpty());
        assertTrue(sao.stream().allMatch(h -> h.work().equals("Sword Art Online")));
    }

    @Test
    void unknownScopeIsEmptyAndSchoolsAreTwentyFour() {
        assertTrue(catalog.pool(ScopeType.SCHOOL, "nope").isEmpty());
        assertEquals(24, catalog.schools().size());
    }

    @Test
    void weightsAddUpToOneHundredPercent() {
        int total = catalog.all().stream().mapToInt(catalog::weight).sum();
        assertTrue(Math.abs(total - 100 * 10_000) < 100, "total tickets " + total);
    }

    @Test
    void everyNonLegendaryHeroHasTheSameWeight() {
        long distinct = catalog.all().stream().filter(h -> !h.legendary()).mapToInt(catalog::weight).distinct().count();
        assertEquals(1, distinct);
    }

    @Test
    void legendaryHeroesShareTwoPercent() {
        int legendary = catalog.all().stream().filter(CatalogHero::legendary).mapToInt(catalog::weight).sum();
        assertTrue(Math.abs(legendary - GachaCatalog.LEGENDARY_RATE_PERCENT * 10_000) < 100, "legendary tickets " + legendary);
        assertTrue(catalog.all().stream().anyMatch(CatalogHero::legendary));
    }

    @Test
    void catalogJsonHasNoTier() throws Exception {
        try (InputStream in = getClass().getResourceAsStream("/gacha/hero-catalog.json")) {
            assertFalse(new ObjectMapper().readTree(in).get(0).has("tier"));
        }
    }

    @Test
    void catalogMarksExactlySixtySevenFemaleHeroesAndTwentyNineFemaleLegendaries() {
        long females = catalog.all().stream().filter(CatalogHero::female).count();
        long femaleLegendaries = catalog.all().stream().filter(h -> h.female() && h.legendary()).count();
        assertEquals(67, females);
        assertEquals(29, femaleLegendaries);
        assertEquals(64, catalog.all().stream().filter(CatalogHero::legendary).count());
    }
}
