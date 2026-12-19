package com.englishtracker.pvp;

import java.util.List;

/** One word of a duel with the hints it can give. The id is the card id. */
public record Question(String id, CardData card, List<PlannedHint> hints) {
    public static Question of(CardData card) {
        return new Question(card.id(), card, HintPlanner.plan(card));
    }
}
