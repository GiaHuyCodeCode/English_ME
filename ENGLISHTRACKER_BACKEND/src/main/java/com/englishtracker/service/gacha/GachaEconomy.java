package com.englishtracker.service.gacha;

/** Prices, coin rewards and mastery thresholds of the Túi Mê gacha. Pure functions: the numbers live only here. */
public final class GachaEconomy {

    public enum BagKind { THUONG, KHAM_PHA, WAIFU }

    /** Rows are pool-size tiers (5+ heroes, 3-4, 1-2); columns are THUONG, KHAM_PHA, WAIFU. */
    private static final int[][] PRICES = {
        {400, 560, 440},
        {440, 620, 480},
        {500, 700, 550},
    };

    /** Mastery points at which a hero reaches star 2, 3 and 4. */
    private static final int[] STAR_MP = {100, 400, 1000};

    /** Quarters of a mastery point a word earns for its 1st, 2nd and 3rd credit of the day; nothing after the third. */
    private static final int[] MASTERY_QUARTERS = {4, 2, 1};

    /** What a finished battle pays; the teacher edits these in settings. Practice values are percent of the quest total. */
    public record CoinRates(int base, int perCorrect, int practice1, int practice2, int practice3) {
        public static final CoinRates DEFAULT = new CoinRates(60, 5, 80, 50, 25);

        public CoinRates {
            if (base < 1 || base > 1000 || perCorrect < 0 || perCorrect > 100)
                throw new IllegalArgumentException("base must be 1-1000 and perCorrect 0-100");
            for (int percent : new int[] {practice1, practice2, practice3})
                if (percent < 1 || percent > 100) throw new IllegalArgumentException("practice percent must be 1-100");
        }
    }

    private GachaEconomy() {}

    /** Price of one bag for a pool of {@code poolSize} heroes; the weekly school takes 10% off, rounded down to tens. */
    public static int bagPrice(BagKind kind, int poolSize, boolean weeklyDiscount) {
        if (poolSize < 1) throw new IllegalArgumentException("pool is empty");
        int tier = poolSize >= 5 ? 0 : poolSize >= 3 ? 1 : 2;
        int price = PRICES[tier][kind.ordinal()];
        return weeklyDiscount ? (int) Math.floor(price * 0.9 / 10) * 10 : price;
    }

    /**
     * Coins for finishing a quest battle: the base, plus a rate per correct answer, plus streak bonuses (5, 10, 15, 25).
     * The base is whole from half the answers right, and shrinks to nothing below that, so guessing through pays little.
     */
    public static int questCoins(int correct, int total, int streakMax, CoinRates rates) {
        if (correct < 0 || streakMax < 0 || total < correct) throw new IllegalArgumentException("bad counts");
        int bonus = 0;
        if (streakMax >= 5) bonus += 5;
        if (streakMax >= 10) bonus += 10;
        if (streakMax >= 15) bonus += 15;
        if (streakMax >= 20) bonus += 25;
        return baseCoins(correct, total, rates) + rates.perCorrect() * correct + bonus;
    }

    /** The base part of {@link #questCoins}. */
    public static int baseCoins(int correct, int total, CoinRates rates) {
        return total == 0 ? 0 : (int) Math.round(rates.base() * Math.min(1.0, 2.0 * correct / total));
    }

    /** Coins for a practice battle: a percent of the quest-equivalent total, nothing from the fourth attempt. */
    public static int practiceCoins(int questEquivalentCoins, int attemptNo, CoinRates rates) {
        if (attemptNo < 1) throw new IllegalArgumentException("attempts start at 1");
        if (attemptNo > 3) return 0;
        int percent = attemptNo == 1 ? rates.practice1() : attemptNo == 2 ? rates.practice2() : rates.practice3();
        return (int) Math.round(questEquivalentCoins * percent / 100.0);
    }

    /** Most times one word may earn mastery for one hero in a day. */
    public static int masteryCreditsPerDay() { return MASTERY_QUARTERS.length; }

    /** Quarters of a mastery point for the {@code credit}-th (1-based) correct answer of a word that day, 0 past the cap. */
    public static int masteryQuarters(int credit) {
        if (credit < 1) throw new IllegalArgumentException("credits start at 1");
        return credit > MASTERY_QUARTERS.length ? 0 : MASTERY_QUARTERS[credit - 1];
    }

    public static int starForMp(int mp) {
        int star = 1;
        for (int threshold : STAR_MP) if (mp >= threshold) star++;
        return star;
    }

    /** Accumulated mastery needed for the next star, or 0 once the hero is at star 4. */
    public static int mpForNextStar(int star) {
        return star >= 1 && star <= STAR_MP.length ? STAR_MP[star - 1] : 0;
    }
}
