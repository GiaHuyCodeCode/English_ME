package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Random;
import java.util.Set;

/**
 * Deals questions in random order without repeats until every usable card has been used, then reshuffles. Words the room
 * asked longest ago (or never) come first, so a new game in the same room does not repeat the last one while others are left.
 */
public final class DeckDealer {
    private static final int CHOICE_COUNT = 4;

    private final List<CardData> usable = new ArrayList<>();
    private final Random rng;
    private final QuestionSettings settings;
    private final WordHistory history;
    private final List<CardData> queue = new ArrayList<>();
    private String lastId;

    public DeckDealer(List<CardData> cards, Random rng) {
        this(cards, rng, QuestionSettings.DEFAULT);
    }

    public DeckDealer(List<CardData> cards, Random rng, QuestionSettings settings) {
        this(cards, rng, settings, new WordHistory());
    }

    /** A deck for the next game of the room `history` belongs to. */
    public DeckDealer(List<CardData> cards, Random rng, QuestionSettings settings, WordHistory history) {
        this.history = history;
        this.settings = settings;
        for (CardData c : cards) if (usable(c, settings)) usable.add(c);
        if (usable.isEmpty()) throw new IllegalArgumentException("no usable cards");
        this.rng = rng;
        history.startGame();
    }

    public static boolean usable(CardData c) {
        return usable(c, QuestionSettings.DEFAULT);
    }

    public static boolean usable(CardData c, QuestionSettings settings) {
        return c.word() != null && !c.word().isBlank() && !HintPlanner.plan(c, settings).isEmpty();
    }

    /** How many distinct words the deck holds. */
    public int size() { return usable.size(); }

    public Question next() {
        if (queue.isEmpty()) refill();
        CardData card = queue.remove(queue.size() - 1);
        lastId = card.id();
        history.asked(lastId);
        return Question.of(card, settings, settings.choices() ? choicesFor(card) : List.of());
    }

    /** The right word plus up to three other distinct words from the deck, in random order. */
    private List<String> choicesFor(CardData card) {
        List<String> out = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        out.add(card.word().trim());
        seen.add(card.word().trim().toLowerCase(Locale.ROOT));
        List<CardData> others = new ArrayList<>(usable);
        Collections.shuffle(others, rng);
        for (CardData o : others) {
            if (out.size() == CHOICE_COUNT) break;
            String w = o.word().trim();
            if (seen.add(w.toLowerCase(Locale.ROOT))) out.add(w);
        }
        Collections.shuffle(out, rng);
        return out;
    }

    private void refill() {
        queue.addAll(usable);
        Collections.shuffle(queue, rng);
        // Dealt from the end, and the sort keeps the shuffled order among words of the same game.
        queue.sort(Comparator.comparingInt((CardData c) -> history.lastGame(c.id())).reversed());
        int top = queue.size() - 1;
        if (queue.size() > 1 && queue.get(top).id().equals(lastId)) Collections.swap(queue, top, 0);
    }
}
