package com.englishtracker.pvp;

import com.englishtracker.pvp.AuditionEngine.Judgment;
import com.englishtracker.pvp.AuditionEngine.SubmitResult;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

/**
 * Racing: every racer runs the same corners at their own pace and nobody waits for anybody. The word typed at a corner
 * decides how far ahead or behind the corner's checkpoint a racer ends up; a racer's position is the checkpoint they are
 * heading to plus their running gap.
 */
public final class RacingEngine {
    public enum Item { BOOST, SLOW_LEADER, SHIELD }

    public record CornerOutcome(UUID player, Judgment judgment, int delta, int combo, Item item, int gap) {}

    public record RaceStanding(UUID player, int gap, int place, int perfects, int goods, int misses) {}

    /** Corner count the point values below are tuned for; longer races scale every gain and loss down. */
    public static final int CORNERS = 8;
    public static final int MIN_CORNERS = 5;
    public static final int MAX_CORNERS = 60;
    public static final int TRACK_LENGTH = 1000;
    public static final int SEGMENT = TRACK_LENGTH / CORNERS;
    static final int MISS_LOSS = 20;
    /** A correct word is worth BASE_GAIN plus SPEED_RATE metres for every second left in the window. */
    static final int BASE_GAIN = 24;
    static final int SPEED_RATE = 2;
    static final int COMBO_STEP = 4;
    static final int COMBO_CAP = 5;
    static final int BOOST = 30;
    static final int SLOW = 30;
    /** What a boost takes off, and a slow prize adds to, the racer's next cruise. */
    static final long ITEM_MS = 1_500;
    /** What a shield saves on a stumble: the time of the crash itself. */
    static final long SHIELD_MS = 900;
    /** A stumble never drops anyone further than this behind their checkpoint. */
    static final int MAX_BEHIND = 100;

    private static final class Lane {
        int gap, combo, perfects, goods, misses;
        /** Corners already closed: the index of the corner the racer is heading to or standing at. */
        int done;
        boolean shield, removed, open;
        Question question;
        long startedAt, windowMs, lockedUntil = Long.MIN_VALUE;
        long answeredAt = -1;
        Judgment judged;
        /** When this racer crosses the line; unset while they have not set off on the final run. */
        long arrivesAt = Long.MAX_VALUE;
        /** Change to the next cruise's length from mystery boxes and shields (negative is faster). */
        long cruiseShift;
    }

    private final Random rng;
    private final List<UUID> players;
    private final Map<UUID, Lane> lanes = new LinkedHashMap<>();
    private final int corners;
    private final int segment;

    public RacingEngine(List<UUID> players, Random rng) { this(players, rng, CORNERS); }

    /** One corner per word of the deck, within [MIN_CORNERS, MAX_CORNERS]. */
    public static int cornersFor(int words) { return Math.max(MIN_CORNERS, Math.min(MAX_CORNERS, words)); }

    public RacingEngine(List<UUID> players, Random rng, int corners) {
        this.corners = corners;
        this.segment = TRACK_LENGTH / corners;
        this.players = List.copyOf(players);
        this.rng = rng;
        for (UUID p : players) lanes.put(p, new Lane());
    }

    /** Every second corner carries a mystery box, except the last one: 1, 3, 5 on the default 8 corners. */
    public static boolean hasMysteryBox(int corner, int corners) { return corner % 2 == 1 && corner < corners - 1; }

    public static boolean hasMysteryBox(int corner) { return hasMysteryBox(corner, CORNERS); }

    public int corners() { return corners; }

    public List<Integer> mysteryCorners() {
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < corners; i++) if (hasMysteryBox(i, corners)) out.add(i);
        return out;
    }

    private int scaled(int base) { return Math.max(1, Math.round(base * (float) CORNERS / corners)); }

    /** 0 road, 1 water, 2 sky: the track is split in thirds. */
    public static int terrainAt(int position) {
        if (position <= 0) return 0;
        return Math.min(2, position * 3 / TRACK_LENGTH);
    }

    private Lane lane(UUID p) { return lanes.get(p); }

    /** The corner this racer is heading to or answering at; equals {@link #corners()} once the race is run. */
    public int corner(UUID player) { return lane(player).done; }

    public boolean finished(UUID player) { return lane(player).done >= corners; }

    /** True once every racer still in the race has run all corners. */
    public boolean allFinished() {
        for (Lane l : lanes.values()) if (!l.removed && l.done < corners) return false;
        return true;
    }

    /** Opens the word of the racer's current corner. */
    public void open(UUID player, Question q, long nowMs, long windowMs) {
        Lane l = lane(player);
        l.question = q;
        l.startedAt = nowMs;
        l.windowMs = windowMs;
        l.open = true;
        l.answeredAt = -1;
        l.judged = null;
        l.lockedUntil = Long.MIN_VALUE;
    }

    public boolean isOpen(UUID player) { return lane(player).open; }

    public SubmitResult submit(UUID player, String text, long nowMs) {
        Lane l = lanes.get(player);
        if (l == null || l.removed || !l.open || l.judged != null) return SubmitResult.of(SubmitResult.Kind.IGNORED);
        long elapsed = nowMs - l.startedAt;
        if (elapsed < 0 || elapsed > l.windowMs) return SubmitResult.of(SubmitResult.Kind.IGNORED);
        if (nowMs < l.lockedUntil) return SubmitResult.of(SubmitResult.Kind.LOCKED);
        if (!AnswerNormalizer.matches(text, l.question.card().word())) {
            l.lockedUntil = nowMs + AuditionEngine.WRONG_LOCK_MS;
            return new SubmitResult(SubmitResult.Kind.WRONG, null, AuditionEngine.WRONG_LOCK_MS);
        }
        boolean perfect = elapsed * 100 <= l.windowMs * AuditionEngine.PERFECT_PERCENT;
        l.judged = perfect ? Judgment.PERFECT : Judgment.GOOD;
        l.answeredAt = elapsed;
        l.combo++;
        if (perfect) l.perfects++; else l.goods++;
        AuditionEngine.Outcome o = new AuditionEngine.Outcome(player, l.judged, 0, l.combo, 0);
        return new SubmitResult(SubmitResult.Kind.ACCEPTED, o, 0);
    }

    public int gap(UUID player) { return lane(player).gap; }

    /** Where the racer is on the track: the checkpoint of the corner they head to, plus their gap. */
    public int position(UUID player) {
        Lane l = lane(player);
        return segment * Math.min(corners, l.done + 1) + l.gap;
    }

    /** Where the racer stood at the checkpoint of `corner`, with the gap they have now. */
    public int checkpoint(UUID player, int corner) { return segment * (corner + 1) + lane(player).gap; }

    public void remove(UUID player) {
        Lane l = lane(player);
        l.removed = true;
        l.open = false;
    }

    public boolean removed(UUID player) { return lane(player).removed; }

    public int activePlayers() {
        int n = 0;
        for (Lane l : lanes.values()) if (!l.removed) n++;
        return n;
    }

    private void shift(UUID p, int by) {
        Lane l = lane(p);
        l.gap = Math.max(-MAX_BEHIND, l.gap + by);
    }

    /** Closes one racer's corner: moves them by their result, then hands out the mystery box prize. */
    public CornerOutcome closeCorner(UUID player) {
        Lane l = lane(player);
        int cornerIndex = l.done;
        Judgment j = l.judged;
        int delta;
        if (j == null) {
            j = Judgment.MISS;
            l.combo = 0;
            l.misses++;
            if (l.shield) { l.shield = false; delta = 0; l.cruiseShift -= SHIELD_MS; } else delta = -scaled(MISS_LOSS);
        } else {
            long elapsed = Math.min(l.windowMs, l.answeredAt < 0 ? l.windowMs : l.answeredAt);
            int speed = Math.round(SPEED_RATE * (l.windowMs - elapsed) / 1000f);
            delta = scaled(BASE_GAIN + speed + COMBO_STEP * Math.min(l.combo - 1, COMBO_CAP));
        }
        shift(player, delta);
        Item item = null;
        if (j != Judgment.MISS && hasMysteryBox(cornerIndex, corners)) item = drawItem(player);
        int combo = l.combo;
        l.open = false;
        l.question = null;
        l.judged = null;
        l.done++;
        return new CornerOutcome(player, j, delta, combo, item, l.gap);
    }

    private Item drawItem(UUID player) {
        Item item = Item.values()[rng.nextInt(Item.values().length)];
        switch (item) {
            case BOOST -> boost(player);
            case SHIELD -> lane(player).shield = true;
            case SLOW_LEADER -> {
                UUID leader = null;
                for (UUID p : players) {
                    if (p.equals(player) || lane(p).removed || finished(p)) continue;
                    if (leader == null || ahead(p, leader)) leader = p;
                }
                if (leader == null || !ahead(leader, player)) {
                    boost(player); // already in front: the prize becomes a plain boost
                    return Item.BOOST;
                }
                shift(leader, -scaled(SLOW));
                lane(leader).cruiseShift += ITEM_MS;
            }
        }
        return item;
    }

    private void boost(UUID p) {
        shift(p, scaled(BOOST));
        lane(p).cruiseShift -= ITEM_MS;
    }

    /** Further down the road: more corners run, then the bigger gap. */
    private boolean ahead(UUID p, UUID other) {
        Lane a = lane(p), b = lane(other);
        return a.done != b.done ? a.done > b.done : a.gap > b.gap;
    }

    /** The mystery-box time change for this racer's next cruise, used once. */
    public long takeCruiseShift(UUID player) {
        Lane l = lane(player);
        long shift = l.cruiseShift;
        l.cruiseShift = 0;
        return shift;
    }

    /** The racer has set off on the final run and will cross the line at {@code atMs}. */
    public void arrive(UUID player, long atMs) { lane(player).arrivesAt = atMs; }

    /** Finishing order: who crossed the line first; those not home by corners run, then gap; leavers last. */
    public List<RaceStanding> ranking() {
        Comparator<UUID> byFinish = Comparator.<UUID, Boolean>comparing(p -> lane(p).removed)
                .thenComparingLong(p -> lane(p).arrivesAt)
                .thenComparingInt(p -> -lane(p).done)
                .thenComparingInt(p -> -lane(p).gap);
        List<UUID> order = new ArrayList<>(players);
        order.sort(byFinish);
        List<RaceStanding> out = new ArrayList<>();
        int place = 0;
        for (int i = 0; i < order.size(); i++) {
            UUID p = order.get(i);
            Lane l = lane(p);
            if (i == 0 || byFinish.compare(order.get(i - 1), p) != 0) place = i + 1;
            out.add(new RaceStanding(p, l.gap, place, l.perfects, l.goods, l.misses));
        }
        return out;
    }
}
