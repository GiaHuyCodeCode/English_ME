package com.englishtracker.service.gacha;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.List;
import org.springframework.stereotype.Component;

/** The 100 gacha heroes, read once from {@code gacha/hero-catalog.json} (exported from the TypeScript catalog). */
@Component
public class GachaCatalog {
    public enum ScopeType { SCHOOL, ANIME, ALL }

    /** The scope id of the one bag shelf that draws from every hero. */
    public static final String ALL_ID = "all";

    public record CatalogHero(String id, String school, String work, boolean legendary, boolean female) {}

    /** Share of all pulls, in percent, that lands on a legendary hero; every other hero shares the rest equally. */
    public static final int LEGENDARY_RATE_PERCENT = 2;

    private final List<CatalogHero> heroes;
    private final List<String> schools;
    private final int legendaryCount;
    private final int regularCount;

    public GachaCatalog() {
        try (InputStream in = GachaCatalog.class.getResourceAsStream("/gacha/hero-catalog.json")) {
            if (in == null) throw new IllegalStateException("gacha/hero-catalog.json is missing");
            heroes = List.copyOf(Arrays.asList(new ObjectMapper().readValue(in, CatalogHero[].class)));
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read gacha/hero-catalog.json", e);
        }
        legendaryCount = (int) heroes.stream().filter(CatalogHero::legendary).count();
        regularCount = heroes.size() - legendaryCount;
        schools = heroes.stream().map(CatalogHero::school).distinct().sorted().toList();
    }

    public List<CatalogHero> all() { return heroes; }

    /** Sorted school ids; the weekly rotation walks this list. */
    public List<String> schools() { return schools; }

    /**
     * Drop weight of one hero, in integer "tickets" so a draw only needs {@code nextInt}: the legendary rate split
     * over the legendary heroes, the rest split equally over all the others. No hero is rarer than another of its kind.
     */
    public int weight(CatalogHero hero) {
        return hero.legendary()
                ? LEGENDARY_RATE_PERCENT * 10_000 / Math.max(1, legendaryCount)
                : (100 - LEGENDARY_RATE_PERCENT) * 10_000 / Math.max(1, regularCount);
    }

    public List<String> works() { return heroes.stream().map(CatalogHero::work).distinct().sorted().toList(); }

    public List<CatalogHero> pool(ScopeType type, String scopeId) {
        if (type == ScopeType.ALL) return ALL_ID.equals(scopeId) ? heroes : List.of();
        return heroes.stream()
                .filter(h -> (type == ScopeType.SCHOOL ? h.school() : h.work()).equals(scopeId))
                .toList();
    }

    public CatalogHero find(String heroId) {
        return heroes.stream().filter(h -> h.id().equals(heroId)).findFirst().orElse(null);
    }
}
