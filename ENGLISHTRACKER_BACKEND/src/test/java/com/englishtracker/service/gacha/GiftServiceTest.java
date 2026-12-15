package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.common.ApiException;
import com.englishtracker.service.gacha.GiftService.GiftResult;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class GiftServiceTest {
    private final InMemoryGachaStore store = new InMemoryGachaStore();
    private final GiftService gifts = new GiftService(store, new MasteryService(store));
    private final UUID from = UUID.randomUUID();
    private final UUID to = UUID.randomUUID();
    private static final LocalDate D = LocalDate.of(2026, 3, 2);

    private String code(Runnable r) { return assertThrows(ApiException.class, r::run).getCode(); }

    @Test
    void recipientWithoutTheHeroGetsAOneStarCard() {
        store.saveCard(from, "zoro", 4, 1200);
        GiftResult r = gifts.gift(from, to, "zoro", D);
        assertTrue(r.recipientIsNew());
        assertEquals(1, store.findCard(to, "zoro").orElseThrow().star());
        assertEquals(1, r.recipientStar());
    }

    @Test
    void recipientWhoOwnsTheHeroGetsSixtyMp() {
        store.saveCard(from, "zoro", 4, 1200);
        store.saveCard(to, "zoro", 1, 10);
        GiftResult r = gifts.gift(from, to, "zoro", D);
        assertFalse(r.recipientIsNew());
        assertEquals(70, store.findCard(to, "zoro").orElseThrow().mp());
    }

    @Test
    void onlyAFourStarHeroCanBeGifted() {
        store.saveCard(from, "zoro", 3, 900);
        assertEquals("NOT_MAX_STAR", code(() -> gifts.gift(from, to, "zoro", D)));
        assertEquals("NOT_MAX_STAR", code(() -> gifts.gift(from, to, "unowned", D)));
        assertTrue(store.findCard(to, "zoro").isEmpty());
    }

    @Test
    void cannotGiftToYourself() {
        store.saveCard(from, "zoro", 4, 1200);
        assertEquals("SELF_GIFT", code(() -> gifts.gift(from, from, "zoro", D)));
    }

    @Test
    void fourthGiftInADayIsRefusedButTheNextDayWorks() {
        store.saveCard(from, "zoro", 4, 1200);
        for (int i = 0; i < 3; i++) gifts.gift(from, UUID.randomUUID(), "zoro", D);
        assertEquals("GIFT_LIMIT", code(() -> gifts.gift(from, to, "zoro", D)));
        assertDoesNotThrow(() -> gifts.gift(from, to, "zoro", D.plusDays(1)));
    }
}
