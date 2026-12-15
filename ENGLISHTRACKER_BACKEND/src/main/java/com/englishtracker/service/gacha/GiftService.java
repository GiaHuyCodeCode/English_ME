package com.englishtracker.service.gacha;

import com.englishtracker.common.ApiException;
import com.englishtracker.service.gacha.GachaStore.Card;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Gift cards: a classmate receives a one-star hero, or +60 MP if they already own it. */
@Service
public class GiftService {
    public static final int DAILY_GIFTS = 3;

    public record GiftResult(String heroId, boolean recipientIsNew, int recipientStar, int giftsLeft) {}

    private final GachaStore store;
    private final MasteryService mastery;

    public GiftService(GachaStore store, MasteryService mastery) {
        this.store = store;
        this.mastery = mastery;
    }

    @Transactional
    public GiftResult gift(UUID from, UUID to, String heroId, LocalDate day) {
        if (from.equals(to)) throw new ApiException(HttpStatus.BAD_REQUEST, "SELF_GIFT", "You cannot gift to yourself.");
        store.lockStudent(from);
        Card mine = store.findCard(from, heroId).orElse(null);
        if (mine == null || mine.star() < 4)
            throw new ApiException(HttpStatus.CONFLICT, "NOT_MAX_STAR", "Only a 4-star hero can be gifted.");
        int sent = store.giftsSent(from, day);
        if (sent >= DAILY_GIFTS) throw new ApiException(HttpStatus.CONFLICT, "GIFT_LIMIT", "You have sent all of today's gifts.");

        Card theirs = store.findCard(to, heroId).orElse(null);
        boolean isNew = theirs == null;
        int star;
        if (isNew) {
            store.saveCard(to, heroId, 1, 0);
            star = 1;
        } else {
            star = mastery.addMp(to, heroId, GachaService.DUPLICATE_MP).star();
        }
        store.saveGiftsSent(from, day, sent + 1);
        return new GiftResult(heroId, isNew, star, DAILY_GIFTS - sent - 1);
    }
}
