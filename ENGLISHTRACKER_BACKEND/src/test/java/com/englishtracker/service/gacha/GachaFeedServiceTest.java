package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.service.gacha.GachaFeedService.FeedEvent;
import com.englishtracker.service.gacha.GachaFeedService.Profile;
import com.englishtracker.service.gacha.GachaStore.Opening;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class GachaFeedServiceTest {
    private final InMemoryGachaStore store = new InMemoryGachaStore();
    private final GachaCatalog catalog = new GachaCatalog();
    private final GachaFeedService feed = new GachaFeedService(store, catalog);
    private final UUID anna = UUID.randomUUID();
    private static final Instant SINCE = Instant.parse("2026-03-01T00:00:00Z");

    private String legendaryId() { return catalog.all().stream().filter(GachaCatalog.CatalogHero::legendary).findFirst().orElseThrow().id(); }
    private String plainId() { return catalog.all().stream().filter(h -> !h.legendary()).findFirst().orElseThrow().id(); }

    private void open(String hero, boolean isNew, int starBefore, int starAfter) {
        store.insertOpening(anna, "k" + System.nanoTime(),
                new Opening(0, "NORMAL", "SCHOOL", "ki", hero, isNew, 0, starBefore, starAfter, 0, 0, 0));
    }

    @Test
    void aLegendaryOpeningIsAnEvent() {
        store.setStudentName(anna, "Anna");
        open(legendaryId(), true, 1, 1);
        List<FeedEvent> events = feed.events(SINCE);
        assertEquals(1, events.size());
        assertEquals("LEGENDARY", events.get(0).kind());
        assertEquals("Anna", events.get(0).studentName());
    }

    @Test
    void reachingFourStarsIsAnEventButAPlainOpeningIsNot() {
        open(plainId(), true, 1, 1);
        open(plainId(), false, 3, 3);
        assertTrue(feed.events(SINCE).isEmpty());
        open(plainId(), false, 3, 4);
        assertEquals("STAR4", feed.events(SINCE).get(0).kind());
    }

    @Test
    void titleAndFrameFollowTheCollection() {
        store.setStudentName(anna, "Anna");
        assertNull(GachaFeedService.title(0, 0, 3));
        assertEquals("Legend Hunter", GachaFeedService.title(1, 0, 3));
        assertEquals("Four-Star Master", GachaFeedService.title(0, 1, 3));
        assertEquals("none", GachaFeedService.frame(1));
        assertEquals("bronze", GachaFeedService.frame(2));
        assertEquals("gold", GachaFeedService.frame(4));
        store.saveCard(anna, plainId(), 4, 1000);
        Profile p = feed.profiles().get(0);
        assertEquals("Anna", p.studentName());
        assertEquals("gold", p.frame());
    }
}
