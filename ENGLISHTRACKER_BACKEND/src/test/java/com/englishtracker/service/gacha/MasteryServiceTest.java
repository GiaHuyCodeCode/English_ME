package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.service.gacha.MasteryService.StarChange;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class MasteryServiceTest {
    private final InMemoryGachaStore store = new InMemoryGachaStore();
    private final MasteryService mastery = new MasteryService(store);
    private final UUID student = UUID.randomUUID();
    private static final LocalDate DAY = LocalDate.of(2026, 3, 2);

    private static List<String> words(int n) { return IntStream.range(0, n).mapToObj(i -> "w" + i).toList(); }

    @Test
    void oneHundredFiftyDistinctWordsMakeTheHeroReadyButKeepItsStar() {
        store.saveCard(student, "zoro", 1, 0);
        List<StarChange> changes = mastery.recordWords(student, Map.of("zoro", words(150)), DAY);
        assertEquals(1, changes.size());
        assertEquals(new StarChange("zoro", 1, 2, 150), changes.get(0));
        assertEquals(1, store.findCard(student, "zoro").orElseThrow().star(), "MP alone never raises the star");
    }

    @Test
    void upgradeRaisesOneStarOnlyWhenReady() {
        store.saveCard(student, "zoro", 1, 99);
        assertNull(mastery.upgrade(student, "zoro"));
        store.saveCard(student, "zoro", 1, 450);
        GachaStore.Card up = mastery.upgrade(student, "zoro");
        assertEquals(2, up.star());
        assertEquals(3, mastery.upgrade(student, "zoro").star());
        assertEquals(3, store.findCard(student, "zoro").orElseThrow().star());
        assertNull(mastery.upgrade(student, "zoro"), "450 MP is star III at most");
    }

    @Test
    void relearningAWordTheSameDayPaysLessAndStopsAfterThreeCredits() {
        store.saveCard(student, "zoro", 1, 0);
        // 1st credit = 1 MP, 2nd = 0.5, 3rd = 0.25, then nothing: four runs of the same four words.
        int[] expectedMp = {4, 6, 7, 7};
        for (int run = 0; run < 4; run++) {
            mastery.recordWords(student, Map.of("zoro", words(4)), DAY);
            assertEquals(expectedMp[run], store.findCard(student, "zoro").orElseThrow().mp(), "run " + (run + 1));
        }
    }

    @Test
    void partsOfAPointAreCarriedUntilTheyAddUp() {
        store.saveCard(student, "zoro", 1, 0);
        mastery.recordWords(student, Map.of("zoro", List.of("a")), DAY);
        mastery.recordWords(student, Map.of("zoro", List.of("a")), DAY); // +0.5: carried
        assertEquals(1, store.findCard(student, "zoro").orElseThrow().mp());
        mastery.recordWords(student, Map.of("zoro", List.of("a")), DAY); // +0.25: 0.75 carried
        assertEquals(1, store.findCard(student, "zoro").orElseThrow().mp());
        mastery.recordWords(student, Map.of("zoro", List.of("b")), DAY); // +1 more: 2.75 in all
        assertEquals(2, store.findCard(student, "zoro").orElseThrow().mp());
    }

    @Test
    void firstCreditOfANewDayIsFullAgain() {
        store.saveCard(student, "zoro", 1, 0);
        mastery.recordWords(student, Map.of("zoro", List.of("a")), DAY);
        mastery.recordWords(student, Map.of("zoro", List.of("a")), DAY.plusDays(1));
        assertEquals(2, store.findCard(student, "zoro").orElseThrow().mp());
    }

    @Test
    void unownedHeroIsIgnoredAndCreatesNoCard() {
        List<StarChange> changes = mastery.recordWords(student, Map.of("ghost", words(5)), DAY);
        assertTrue(changes.isEmpty());
        assertTrue(store.findCard(student, "ghost").isEmpty());
    }

    @Test
    void starCapsAtFourButMpKeepsCounting() {
        store.saveCard(student, "zoro", 3, 990);
        List<StarChange> changes = mastery.recordWords(student, Map.of("zoro", words(30)), DAY);
        assertEquals(new StarChange("zoro", 3, 4, 1020), changes.get(0));
        assertEquals(3, store.findCard(student, "zoro").orElseThrow().star());
        assertEquals(4, mastery.upgrade(student, "zoro").star());
        mastery.recordWords(student, Map.of("zoro", words(30)), DAY.plusDays(1));
        assertEquals(4, store.findCard(student, "zoro").orElseThrow().star());
    }

    @Test
    void addMpUsedByDuplicateCardsReturnsTheUpdatedCard() {
        store.saveCard(student, "zoro", 1, 70);
        GachaStore.Card card = mastery.addMp(student, "zoro", 60);
        assertEquals(130, card.mp());
        assertEquals(1, card.star(), "a duplicate adds MP; the upgrade is the student's to press");
        assertTrue(MasteryService.ready(card));
    }
}
