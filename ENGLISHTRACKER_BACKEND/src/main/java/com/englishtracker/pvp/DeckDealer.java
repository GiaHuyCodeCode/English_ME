package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

/** Deals questions in random order without repeats until every usable card has been used, then reshuffles. */
public final class DeckDealer {
    private final List<CardData> usable = new ArrayList<>();
    private final Random rng;
    private final List<CardData> queue = new ArrayList<>();
    private String lastId;

    public DeckDealer(List<CardData> cards, Random rng) {
        for (CardData c : cards) if (usable(c)) usable.add(c);
        if (usable.isEmpty()) throw new IllegalArgumentException("no usable cards");
        this.rng = rng;
    }

    public static boolean usable(CardData c) {
        return c.word() != null && !c.word().isBlank() && !HintPlanner.plan(c).isEmpty();
    }

    public Question next() {
        if (queue.isEmpty()) refill();
        CardData card = queue.remove(queue.size() - 1);
        lastId = card.id();
        return Question.of(card);
    }

    private void refill() {
        queue.addAll(usable);
        Collections.shuffle(queue, rng);
        int top = queue.size() - 1;
        if (queue.size() > 1 && queue.get(top).id().equals(lastId)) Collections.swap(queue, top, 0);
    }
}
