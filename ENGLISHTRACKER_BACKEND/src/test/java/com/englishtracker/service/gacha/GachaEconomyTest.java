package com.englishtracker.service.gacha;

import static com.englishtracker.service.gacha.GachaEconomy.BagKind.KHAM_PHA;
import static com.englishtracker.service.gacha.GachaEconomy.BagKind.NANG_SAO;
import static com.englishtracker.service.gacha.GachaEconomy.BagKind.THUONG;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class GachaEconomyTest {

    @Test
    void bagPriceFollowsPoolSizeTier() {
        assertEquals(400, GachaEconomy.bagPrice(THUONG, 10, false));
        assertEquals(400, GachaEconomy.bagPrice(THUONG, 5, false));
        assertEquals(440, GachaEconomy.bagPrice(THUONG, 4, false));
        assertEquals(440, GachaEconomy.bagPrice(THUONG, 3, false));
        assertEquals(500, GachaEconomy.bagPrice(THUONG, 2, false));
        assertEquals(500, GachaEconomy.bagPrice(THUONG, 1, false));
        assertEquals(560, GachaEconomy.bagPrice(KHAM_PHA, 6, false));
        assertEquals(620, GachaEconomy.bagPrice(KHAM_PHA, 3, false));
        assertEquals(700, GachaEconomy.bagPrice(KHAM_PHA, 2, false));
        assertEquals(440, GachaEconomy.bagPrice(NANG_SAO, 5, false));
        assertEquals(480, GachaEconomy.bagPrice(NANG_SAO, 3, false));
        assertEquals(550, GachaEconomy.bagPrice(NANG_SAO, 1, false));
    }

    @Test
    void weeklyDiscountTakesTenPercentRoundedDownToTens() {
        assertEquals(360, GachaEconomy.bagPrice(THUONG, 5, true));
        assertEquals(390, GachaEconomy.bagPrice(THUONG, 4, true));
        assertEquals(450, GachaEconomy.bagPrice(THUONG, 2, true));
        assertEquals(500, GachaEconomy.bagPrice(KHAM_PHA, 5, true));
        assertEquals(550, GachaEconomy.bagPrice(KHAM_PHA, 3, true));
        assertEquals(630, GachaEconomy.bagPrice(KHAM_PHA, 2, true));
        assertEquals(390, GachaEconomy.bagPrice(NANG_SAO, 5, true));
        assertEquals(430, GachaEconomy.bagPrice(NANG_SAO, 3, true));
        assertEquals(490, GachaEconomy.bagPrice(NANG_SAO, 2, true));
    }

    @Test
    void emptyPoolHasNoPrice() {
        assertThrows(IllegalArgumentException.class, () -> GachaEconomy.bagPrice(THUONG, 0, false));
    }

    @Test
    void questCoinsAddCompletionCorrectAnswersAndStreakBonuses() {
        assertEquals(111, GachaEconomy.questCoins(24, 20));
        assertEquals(20, GachaEconomy.questCoins(0, 0));
        assertEquals(20 + 36 + 5, GachaEconomy.questCoins(24, 5));
        assertEquals(20 + 36 + 15, GachaEconomy.questCoins(24, 10));
        assertEquals(20 + 36 + 30, GachaEconomy.questCoins(24, 15));
        assertEquals(20 + 29 + 15, GachaEconomy.questCoins(19, 10)); // 19 * 1.5 = 28.5 rounds up
    }

    @Test
    void practiceCoinsShrinkWithEachAttemptAndStopAfterThree() {
        assertEquals(44, GachaEconomy.practiceCoins(111, 1));
        assertEquals(28, GachaEconomy.practiceCoins(111, 2));
        assertEquals(11, GachaEconomy.practiceCoins(111, 3));
        assertEquals(0, GachaEconomy.practiceCoins(111, 4));
        assertEquals(0, GachaEconomy.practiceCoins(111, 9));
        assertThrows(IllegalArgumentException.class, () -> GachaEconomy.practiceCoins(111, 0));
    }

    @Test
    void starFollowsAccumulatedMastery() {
        assertEquals(1, GachaEconomy.starForMp(0));
        assertEquals(1, GachaEconomy.starForMp(99));
        assertEquals(2, GachaEconomy.starForMp(100));
        assertEquals(2, GachaEconomy.starForMp(399));
        assertEquals(3, GachaEconomy.starForMp(400));
        assertEquals(3, GachaEconomy.starForMp(999));
        assertEquals(4, GachaEconomy.starForMp(1000));
        assertEquals(4, GachaEconomy.starForMp(50000));
    }

    @Test
    void nextStarThresholdsEndAtFour() {
        assertEquals(100, GachaEconomy.mpForNextStar(1));
        assertEquals(400, GachaEconomy.mpForNextStar(2));
        assertEquals(1000, GachaEconomy.mpForNextStar(3));
        assertEquals(0, GachaEconomy.mpForNextStar(4));
    }
}
