package com.englishtracker.pvp;

import com.englishtracker.pvp.AuditionEngine.Judgment;
import com.englishtracker.pvp.AuditionEngine.SubmitResult;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

/**
 * Racing: everyone cruises from corner to corner at the same pace and the word typed at each corner decides how far
 * ahead or behind of the pack they end up. A player's position is the corner's checkpoint plus their running gap.
 */
public final class RacingEngine {
    public enum Item { BOOST, SLOW_LEADER, SHIELD }

    public record CornerOutcome(UUID player, Judgment judgment, int delta, int combo, Item item, int gap) {}

    public record RaceStanding(UUID player, int gap, int place, int perfects, int goods, int misses) {}

    /** Corner count the point values below are tuned for; longer races scale every gain and loss down. */
    public static final int CORNERS = 8;
    public static final int MIN_CORNERS = 5;
    public static final int MAX_CORNERS = 30;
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
    /** A stumble never drops anyone further than this behind their checkpoint. */
    static final int MAX_BEHIND = 100;

    private final AuditionEngine judge;
    private final Random rng;
    private final List<UUID> players;
    private final Map<UUID, Integer> gaps = new LinkedHashMap<>();
    private final Set<UUID> shields = new HashSet<>();
    private final Set<UUID> removed = new HashSet<>();
    private final Map<UUID, Long> answeredAt = new HashMap<>();
    private long windowMs;
    private long windowStart;
    private final int corners;
    private final int segment;
    private int corner;

    public RacingEngine(List<UUID> players, Random rng) { this(players, rng, CORNERS); }

    /** One corner per word of the deck, within [MIN_CORNERS, MAX_CORNERS]. */
    public static int cornersFor(int words) { return Math.max(MIN_CORNERS, Math.min(MAX_CORNERS, words)); }

    public RacingEngine(List<UUID> players, Random rng, int corners) {
        this.corners = corners;
        this.segment = TRACK_LENGTH / corners;
        this.players = List.copyOf(players);
        this.judge = AuditionEngine.byAnswerSpeed(players);
        this.rng = rng;
        for (UUID p : players) gaps.put(p, 0);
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

    public void startCorner(Question q, int index, long nowMs, long windowMs) {
        this.corner = index;
        this.windowMs = windowMs;
        this.windowStart = nowMs;
        answeredAt.clear();
        judge.startRound(q, nowMs, windowMs);
    }

    public SubmitResult submit(UUID player, String text, long nowMs) {
        if (removed.contains(player)) return SubmitResult.of(SubmitResult.Kind.IGNORED);
        SubmitResult res = judge.submit(player, text, nowMs);
        if (res.kind() == SubmitResult.Kind.ACCEPTED && res.outcome().judgment() != Judgment.MISS) {
            answeredAt.put(player, nowMs - windowStart);
        }
        return res;
    }

    public int gap(UUID player) { return gaps.getOrDefault(player, 0); }

    public int position(UUID player, int cornerIndex) { return segment * (cornerIndex + 1) + gap(player); }

    public void remove(UUID player) {
        removed.add(player);
        judge.remove(player);
    }

    public int activePlayers() { return judge.activePlayers(); }

    private void shift(UUID p, int by) {
        gaps.merge(p, by, Integer::sum);
        if (gaps.get(p) < -MAX_BEHIND) gaps.put(p, -MAX_BEHIND);
    }

    /** Closes the corner: moves everyone by their result, then hands out the mystery box prizes. */
    public List<CornerOutcome> closeCorner() {
        List<AuditionEngine.Outcome> judged = judge.closeRound();
        Map<UUID, Integer> deltas = new LinkedHashMap<>();
        for (AuditionEngine.Outcome o : judged) {
            int delta;
            if (o.judgment() == Judgment.MISS) {
                delta = shields.remove(o.player()) ? 0 : -scaled(MISS_LOSS);
            } else {
                long elapsed = Math.min(windowMs, answeredAt.getOrDefault(o.player(), windowMs));
                int speed = Math.round(SPEED_RATE * (windowMs - elapsed) / 1000f);
                delta = scaled(BASE_GAIN + speed + COMBO_STEP * Math.min(o.combo() - 1, COMBO_CAP));
            }
            deltas.put(o.player(), delta);
            shift(o.player(), delta);
        }
        Map<UUID, Item> items = new HashMap<>();
        if (hasMysteryBox(corner, corners)) {
            for (AuditionEngine.Outcome o : judged) {
                if (o.judgment() != Judgment.MISS) items.put(o.player(), drawItem(o.player()));
            }
        }
        List<CornerOutcome> out = new ArrayList<>();
        for (AuditionEngine.Outcome o : judged) {
            out.add(new CornerOutcome(o.player(), o.judgment(), deltas.get(o.player()), o.combo(), items.get(o.player()),
                    gap(o.player())));
        }
        // Gaps may have moved again through items; report the final ones.
        return out.stream().map(c -> new CornerOutcome(c.player(), c.judgment(), c.delta(), c.combo(), c.item(), gap(c.player()))).toList();
    }

    private Item drawItem(UUID player) {
        Item item = Item.values()[rng.nextInt(Item.values().length)];
        switch (item) {
            case BOOST -> shift(player, scaled(BOOST));
            case SHIELD -> shields.add(player);
            case SLOW_LEADER -> {
                UUID leader = null;
                for (UUID p : players) {
                    if (p.equals(player) || removed.contains(p)) continue;
                    if (leader == null || gap(p) > gap(leader)) leader = p;
                }
                if (leader == null || gap(player) >= gap(leader)) {
                    shift(player, scaled(BOOST)); // already in front: the prize becomes a plain boost
                    return Item.BOOST;
                }
                shift(leader, -scaled(SLOW));
            }
        }
        return item;
    }

    public List<RaceStanding> ranking() {
        Map<UUID, AuditionEngine.Standing> stats = new HashMap<>();
        for (AuditionEngine.Standing s : judge.ranking()) stats.put(s.player(), s);
        List<UUID> order = new ArrayList<>(players);
        order.sort(Comparator.comparingInt((UUID p) -> gap(p)).reversed());
        List<RaceStanding> out = new ArrayList<>();
        int place = 0;
        int last = Integer.MIN_VALUE;
        for (int i = 0; i < order.size(); i++) {
            UUID p = order.get(i);
            if (gap(p) != last) { place = i + 1; last = gap(p); }
            AuditionEngine.Standing s = stats.get(p);
            out.add(new RaceStanding(p, gap(p), place, s.perfects(), s.goods(), s.misses()));
        }
        return out;
    }
}
