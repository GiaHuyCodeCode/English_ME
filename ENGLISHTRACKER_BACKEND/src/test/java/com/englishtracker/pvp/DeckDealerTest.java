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
        all.add(new CardData("empty", "word", null, List.of(), "", "", null));
        DeckDealer dealer = new DeckDealer(all, new Random(2));
        for (int i = 0; i < 12; i++) {
            String id = dealer.next().id();
            assertNotEquals("blank", id);
            assertNotEquals("empty", id);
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
}
