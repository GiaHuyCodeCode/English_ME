package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaStore.Card;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

/** What the class gets to see: big pulls, and the title and avatar frame each student has earned. */
@Service
public class GachaFeedService {
    public record FeedEvent(String studentName, String heroId, String kind, Instant at) {}
    public record Profile(UUID studentId, String studentName, String title, String frame) {}

    private final GachaStore store;
    private final GachaCatalog catalog;

    public GachaFeedService(GachaStore store, GachaCatalog catalog) {
        this.store = store;
        this.catalog = catalog;
    }

    /** Legendary pulls and the moment a hero reaches four stars; ordinary openings are not news. */
    public List<FeedEvent> events(Instant since) {
        List<FeedEvent> out = new ArrayList<>();
        for (GachaStore.FeedRow r : store.recentOpenings(since)) {
            GachaCatalog.CatalogHero hero = catalog.find(r.heroId());
            if (hero != null && hero.legendary() && r.isNew()) {
                out.add(new FeedEvent(r.studentName(), r.heroId(), "LEGENDARY", r.at()));
            } else if (r.starAfter() == 4 && r.starBefore() < 4) {
                out.add(new FeedEvent(r.studentName(), r.heroId(), "STAR4", r.at()));
            }
        }
        return out;
    }

    public List<Profile> profiles() {
        Map<UUID, String> names = store.studentNames();
        List<Profile> out = new ArrayList<>();
        for (Map.Entry<UUID, List<Card>> e : store.allCards().entrySet()) {
            int legendary = 0, four = 0, top = 1;
            for (Card c : e.getValue()) {
                GachaCatalog.CatalogHero h = catalog.find(c.heroId());
                if (h != null && h.legendary()) legendary++;
                if (c.star() >= 4) four++;
                top = Math.max(top, c.star());
            }
            if (legendary > 0) top = Math.max(top, 4);
            out.add(new Profile(e.getKey(), names.getOrDefault(e.getKey(), "?"), title(legendary, four, e.getValue().size()), frame(top)));
        }
        return out;
    }

    public static String title(int legendary, int fourStar, int heroes) {
        if (legendary >= 3) return "Legend Collector";
        if (legendary >= 1) return "Legend Hunter";
        if (fourStar >= 1) return "Four-Star Master";
        if (heroes >= 10) return "Collector";
        return null;
    }

    public static String frame(int topStar) {
        return topStar >= 4 ? "gold" : topStar == 3 ? "silver" : topStar == 2 ? "bronze" : "none";
    }
}
