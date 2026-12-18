package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaStore.Card;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Mastery Points: a correct word earns 1 MP for its first credit of the day, then 0.5 and 0.25 when it is learned
 * again (never more than 3 credits per word, hero and day); duplicate cards add MP directly. MP never raises a star on
 * its own: when a hero has enough MP the student upgrades it by hand (see {@link #upgrade}).
 */
@Service
public class MasteryService {
    /** A hero that just became ready: {@code starAfter} is the star the student can upgrade it to. */
    public record StarChange(String heroId, int starBefore, int starAfter, int mpAfter) {}

    private final GachaStore store;

    public MasteryService(GachaStore store) {
        this.store = store;
    }

    /** Credits correct words to owned heroes only; unowned heroes are ignored. */
    @Transactional
    public List<StarChange> recordWords(UUID student, Map<String, List<String>> wordIdsByHero, LocalDate day) {
        List<StarChange> changes = new ArrayList<>();
        for (var entry : wordIdsByHero.entrySet()) {
            Card card = store.findCard(student, entry.getKey()).orElse(null);
            if (card == null) continue;
            int quarters = 0;
            for (String word : entry.getValue()) {
                int credit = store.claimMasteryCredit(student, entry.getKey(), word, day, GachaEconomy.masteryCreditsPerDay());
                if (credit > 0) quarters += GachaEconomy.masteryQuarters(credit);
            }
            if (quarters == 0) continue;
            int whole = store.addMpQuarters(student, entry.getKey(), quarters);
            Card after = whole > 0 ? apply(student, card, whole) : card;
            int readyStar = GachaEconomy.starForMp(after.mp());
            boolean wasReady = GachaEconomy.starForMp(card.mp()) > card.star();
            if (whole > 0 && readyStar > card.star() && !wasReady) {
                changes.add(new StarChange(card.heroId(), card.star(), readyStar, after.mp()));
            }
        }
        return changes;
    }

    /** Adds MP to an owned hero (used by duplicate cards) and returns the updated card. */
    @Transactional
    public Card addMp(UUID student, String heroId, int mp) {
        Card card = store.findCard(student, heroId)
                .orElseThrow(() -> new IllegalStateException("Hero not owned: " + heroId));
        return apply(student, card, mp);
    }

    private Card apply(UUID student, Card card, int mp) {
        int total = card.mp() + mp;
        store.saveCard(student, card.heroId(), card.star(), total);
        return new Card(card.heroId(), card.star(), total);
    }

    /** Whether the hero has enough MP for its next star. */
    public static boolean ready(Card card) {
        return card.star() < 4 && GachaEconomy.starForMp(card.mp()) > card.star();
    }

    /** Raises an owned hero by one star once its MP allows it; {@code null} when it is not ready. */
    @Transactional
    public Card upgrade(UUID student, String heroId) {
        Card card = store.findCard(student, heroId).orElse(null);
        if (card == null || !ready(card)) return null;
        store.saveCard(student, heroId, card.star() + 1, card.mp());
        return new Card(heroId, card.star() + 1, card.mp());
    }
}
