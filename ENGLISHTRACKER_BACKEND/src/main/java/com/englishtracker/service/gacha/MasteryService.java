package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaStore.Card;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Mastery Points: +1 per correct word per hero per day, +60 per duplicate card; stars follow MP. */
@Service
public class MasteryService {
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
            int fresh = 0;
            for (String word : entry.getValue()) {
                if (store.markMasteryWord(student, entry.getKey(), word, day)) fresh++;
            }
            if (fresh == 0) continue;
            Card after = apply(student, card, fresh);
            changes.add(new StarChange(card.heroId(), card.star(), after.star(), after.mp()));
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
        int star = Math.max(card.star(), GachaEconomy.starForMp(total));
        store.saveCard(student, card.heroId(), star, total);
        return new Card(card.heroId(), star, total);
    }
}
