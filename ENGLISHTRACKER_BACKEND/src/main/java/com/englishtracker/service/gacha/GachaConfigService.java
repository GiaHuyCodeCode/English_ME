package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaStore.StoredConfig;
import java.time.LocalDate;
import java.util.Set;
import org.springframework.stereotype.Service;

/** Teacher-controlled gacha settings: visible anime bags, fact language, weekly school. */
@Service
public class GachaConfigService {
    /** {@code coins} left out of an update keeps the current rates. */
    public record GachaConfig(Set<String> animeEnabled, String factMode, String weeklySchool,
                              GachaEconomy.CoinRates coins) {}

    private final GachaStore store;
    private final GachaCatalog catalog;

    public GachaConfigService(GachaStore store, GachaCatalog catalog) {
        this.store = store;
        this.catalog = catalog;
    }

    public GachaConfig get() {
        StoredConfig c = store.loadConfig();
        return new GachaConfig(Set.copyOf(c.animeEnabled()), c.factMode(), c.weeklySchool(), c.coins());
    }

    /** Callers must already be teacher-authorised (the controller enforces it). */
    public GachaConfig update(GachaConfig next) {
        if (!"EN".equals(next.factMode()) && !"BI".equals(next.factMode()))
            throw new IllegalArgumentException("factMode must be EN or BI");
        if (next.weeklySchool() != null && !catalog.schools().contains(next.weeklySchool()))
            throw new IllegalArgumentException("Unknown school: " + next.weeklySchool());
        var works = catalog.works();
        for (String w : next.animeEnabled())
            if (!works.contains(w)) throw new IllegalArgumentException("Unknown anime: " + w);
        store.saveConfig(new StoredConfig(Set.copyOf(next.animeEnabled()), next.factMode(), next.weeklySchool(),
                next.coins() != null ? next.coins() : store.loadConfig().coins()));
        return get();
    }

    /** The pinned school, or an automatic rotation by Monday-aligned week number over the 24 schools. */
    public String currentWeeklySchool(LocalDate day) {
        String pinned = store.loadConfig().weeklySchool();
        if (pinned != null) return pinned;
        long week = Math.floorDiv(day.toEpochDay() + 3, 7L);
        var schools = catalog.schools();
        return schools.get((int) Math.floorMod(week, (long) schools.size()));
    }
}
