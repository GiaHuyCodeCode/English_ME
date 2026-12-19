package com.englishtracker.pvp;

import java.util.List;

/** One word of a duel with the hints it can give. The id is the card id. {@code choices} is empty unless the room picks from options. */
public record Question(String id, CardData card, List<PlannedHint> hints, List<String> choices) {
    public Question(String id, CardData card, List<PlannedHint> hints) {
        this(id, card, hints, List.of());
    }

    public static Question of(CardData card) {
        return new Question(card.id(), card, HintPlanner.plan(card));
    }

    public static Question of(CardData card, QuestionSettings settings, List<String> choices) {
        return new Question(card.id(), card, HintPlanner.plan(card, settings), choices);
    }
}
