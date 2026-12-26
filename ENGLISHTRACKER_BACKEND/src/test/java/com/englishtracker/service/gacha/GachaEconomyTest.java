package com.englishtracker.service.gacha;

import static com.englishtracker.service.gacha.GachaEconomy.BagKind.KHAM_PHA;
import static com.englishtracker.service.gacha.GachaEconomy.BagKind.THUONG;
import static com.englishtracker.service.gacha.GachaEconomy.BagKind.WAIFU;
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
        assertEquals(440, GachaEconomy.bagPrice(WAIFU, 5, false));
        assertEquals(480, GachaEconomy.bagPrice(WAIFU, 3, false));
        assertEquals(550, GachaEconomy.bagPrice(WAIFU, 1, false));
    }

    @Test
    void weeklyDiscountTakesTenPercentRoundedDownToTens() {
        assertEquals(360, GachaEconomy.bagPrice(THUONG, 5, true));
        assertEquals(390, GachaEconomy.bagPrice(THUONG, 4, true));
        assertEquals(450, GachaEconomy.bagPrice(THUONG, 2, true));
        assertEquals(500, GachaEconomy.bagPrice(KHAM_PHA, 5, true));
        assertEquals(550, GachaEconomy.bagPrice(KHAM_PHA, 3, true));
        assertEquals(630, GachaEconomy.bagPrice(KHAM_PHA, 2, true));
        assertEquals(390, GachaEconomy.bagPrice(WAIFU, 5, true));
        assertEquals(430, GachaEconomy.bagPrice(WAIFU, 3, true));
        assertEquals(490, GachaEconomy.bagPrice(WAIFU, 2, true));
    }

    @Test
    void emptyPoolHasNoPrice() {
        assertThrows(IllegalArgumentException.class, () -> GachaEconomy.bagPrice(THUONG, 0, false));
    }

    @Test
    void questCoinsAddCompletionCorrectAnswersAndStreakBonuses() {
        assertEquals(235, quest(24, 20));
        assertEquals(0, quest(0, 0)); // nothing answered
        assertEquals(60 + 120 + 5, quest(24, 5));
        assertEquals(60 + 120 + 15, quest(24, 10));
        assertEquals(60 + 120 + 30, quest(24, 15));
        assertEquals(125, quest(10, 10)); // a perfect ten-word lesson: a chest every three or four
    }

    @Test
    void practiceCoinsShrinkWithEachAttemptAndStopAfterThree() {
        assertEquals(188, practice(235, 1));
        assertEquals(118, practice(235, 2));
        assertEquals(59, practice(235, 3));
        assertEquals(0, practice(235, 4));
        assertEquals(0, practice(235, 9));
        assertThrows(IllegalArgumentException.class, () -> practice(235, 0));
    }

    @Test
    void coinRatesRefuseValuesThatWouldPayNothingOrTooMuch() {
        assertThrows(IllegalArgumentException.class, () -> new GachaEconomy.CoinRates(0, 5, 80, 50, 25));
        assertThrows(IllegalArgumentException.class, () -> new GachaEconomy.CoinRates(60, 101, 80, 50, 25));
        assertThrows(IllegalArgumentException.class, () -> new GachaEconomy.CoinRates(60, 5, 80, 0, 25));
    }

    @Test
    void theBaseShrinksBelowHalfCorrectAndAZeroScorePaysNothing() {
        assertEquals(0, quest(0, 0, 10));
        assertEquals(0, quest(0, 0, 0));
        assertEquals(12 + 5, quest(1, 0, 10)); // 20% of the base
        assertEquals(48 + 20, quest(4, 0, 10));
        assertEquals(60 + 25, quest(5, 0, 10)); // half right keeps the whole base
        assertEquals(60 + 45, quest(9, 0, 10));
    }

    /** Every answer right, so the base is whole. */
    private static int quest(int correct, int streak) {
        return quest(correct, streak, correct);
    }

    private static int quest(int correct, int streak, int total) {
        return GachaEconomy.questCoins(correct, total, streak, GachaEconomy.CoinRates.DEFAULT);
    }

    private static int practice(int total, int attempt) {
        return GachaEconomy.practiceCoins(total, attempt, GachaEconomy.CoinRates.DEFAULT);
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
