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
            assertEquals(100, rows);
            assertEquals(rows, catalog.all().size());
        }
    }

    @Test
    void schoolPoolMatchesTheJson() {
        List<CatalogHero> breathing = catalog.pool(ScopeType.SCHOOL, "breathing");
        assertEquals(10, breathing.size());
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
    void tierRatesAddUpAndFamousHeroesAreRarer() {
        int total = catalog.all().stream().mapToInt(catalog::weight).sum();
        // integer rounding loses a few tickets per tier at most
        assertTrue(Math.abs(total - 100 * 10_000) < 100, "total tickets " + total);
        CatalogHero top = catalog.all().stream().filter(h -> h.tier() == 8).findFirst().orElseThrow();
        CatalogHero common = catalog.all().stream().filter(h -> h.tier() == 1).findFirst().orElseThrow();
        assertTrue(catalog.weight(top) < catalog.weight(common));
        for (int t = 1; t < 8; t++) {
            int lower = t;
            int heroLow = catalog.all().stream().filter(h -> h.tier() == lower).mapToInt(catalog::weight).findFirst().orElseThrow();
            int heroHigh = catalog.all().stream().filter(h -> h.tier() == lower + 1).mapToInt(catalog::weight).findFirst().orElseThrow();
            assertTrue(heroHigh < heroLow, "tier " + (lower + 1) + " must be rarer than " + lower);
        }
        assertTrue(catalog.all().stream().allMatch(h -> h.tier() >= 1 && h.tier() <= 8));
    }
}
