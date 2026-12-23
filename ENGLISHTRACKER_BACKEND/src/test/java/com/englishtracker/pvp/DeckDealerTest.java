package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;

class DeckDealerTest {
    private static CardData card(String id) {
        return new CardData(id, "word" + id, null, List.of(), "nghĩa " + id, "", null);
    }

    private static List<CardData> cards(int n) {
        List<CardData> out = new ArrayList<>();
        for (int i = 0; i < n; i++) out.add(card("c" + i));
        return out;
    }

    @Test
    void dealsEveryCardOnceBeforeRepeating() {
        DeckDealer dealer = new DeckDealer(cards(5), new Random(1));
        Set<String> seen = new HashSet<>();
        for (int i = 0; i < 5; i++) seen.add(dealer.next().id());
        assertEquals(5, seen.size());
    }

    @Test
    void aReshuffleNeverRepeatsTheLastCardStraightAway() {
        for (long seed = 0; seed < 50; seed++) {
            DeckDealer dealer = new DeckDealer(cards(5), new Random(seed));
            String last = null;
            for (int i = 0; i < 5; i++) last = dealer.next().id();
            assertNotEquals(last, dealer.next().id(), "seed " + seed);
        }
    }

    @Test
    void skipsCardsThatCannotBeAsked() {
        List<CardData> all = new ArrayList<>(cards(3));
        all.add(new CardData("blank", " ", null, List.of(), "nghĩa", "", null));
        DeckDealer dealer = new DeckDealer(all, new Random(2));
        for (int i = 0; i < 12; i++) {
            String id = dealer.next().id();
            assertNotEquals("blank", id);
        }
    }

    @Test
    void refusesADeckWithNothingUsable() {
        assertThrows(IllegalArgumentException.class,
                () -> new DeckDealer(List.of(new CardData("x", "", null, List.of(), "", "", null)), new Random()));
    }

    @Test
    void aSeededRandomGivesTheSameOrder() {
        DeckDealer first = new DeckDealer(cards(6), new Random(42));
        DeckDealer second = new DeckDealer(cards(6), new Random(42));
        for (int i = 0; i < 8; i++) assertEquals(first.next().id(), second.next().id());
    }

    @Test
    void aSingleCardDeckKeepsDealingThatCard() {
        DeckDealer dealer = new DeckDealer(cards(1), new Random());
        assertEquals("c0", dealer.next().id());
        assertEquals("c0", dealer.next().id());
    }

    private static Set<String> game(int deck, int words, long seed, WordHistory history) {
        DeckDealer dealer = new DeckDealer(cards(deck), new Random(seed), QuestionSettings.DEFAULT, history);
        Set<String> out = new java.util.LinkedHashSet<>();
        for (int i = 0; i < words; i++) assertTrue(out.add(dealer.next().id()), "a word came up twice in one game");
        return out;
    }

    @Test
    void theNextGameAsksOtherWordsWhileTheDeckHasThem() {
        for (long seed = 0; seed < 50; seed++) {
            WordHistory history = new WordHistory();
            Set<String> last = Set.of();
            Set<String> all = new HashSet<>();
            for (int g = 0; g < 6; g++) {
                Set<String> now = game(40, 16, seed * 10 + g, history);
                assertTrue(java.util.Collections.disjoint(last, now), "seed " + seed + " game " + g);
                last = now;
                all.addAll(now);
                if (g == 2) assertEquals(40, all.size(), "every word comes up before any is left out for long");
            }
        }
    }

    @Test
    void playingTheWholeDeckAgainComesInAnotherOrder() {
        WordHistory history = new WordHistory();
        assertNotEquals(List.copyOf(game(20, 20, 1, history)), List.copyOf(game(20, 20, 2, history)));
    }

    @Test
    void everyWordIsAsLikelyToOpenAGame() {
        int[] first = new int[10];
        Random rng = new Random(7);
        for (int i = 0; i < 20_000; i++) first[Integer.parseInt(new DeckDealer(cards(10), rng).next().id().substring(1))]++;
        for (int n : first) assertEquals(2_000, n, 250);
    }
}
