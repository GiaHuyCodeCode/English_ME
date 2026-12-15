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

    public record CatalogHero(String id, String school, String work, boolean legendary, int tier) {}

    /** Share of all pulls, in percent, that lands on each recognition tier (index = tier, 1 Hidden Gem to 8 Mythic). */
    public static final int[] TIER_RATE_PERCENT = {0, 19, 22, 21, 17, 11, 6, 3, 1};

    private final List<CatalogHero> heroes;
    private final List<String> schools;
    private final int[] tierSize = new int[TIER_RATE_PERCENT.length];

    public GachaCatalog() {
        try (InputStream in = GachaCatalog.class.getResourceAsStream("/gacha/hero-catalog.json")) {
            if (in == null) throw new IllegalStateException("gacha/hero-catalog.json is missing");
            heroes = List.copyOf(Arrays.asList(new ObjectMapper().readValue(in, CatalogHero[].class)));
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read gacha/hero-catalog.json", e);
        }
        for (CatalogHero h : heroes) tierSize[h.tier()]++;
        schools = heroes.stream().map(CatalogHero::school).distinct().sorted().toList();
    }

    public List<CatalogHero> all() { return heroes; }

    /** Sorted school ids; the weekly rotation walks this list. */
    public List<String> schools() { return schools; }

    /**
     * Drop weight of one hero: its tier's rate split evenly over the tier's heroes in the whole catalog. Integer
     * "tickets" so a draw only needs {@code nextInt}.
     */
    public int weight(CatalogHero hero) {
        return TIER_RATE_PERCENT[hero.tier()] * 10_000 / tierSize[hero.tier()];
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
