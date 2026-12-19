package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Pure scoring for Audition: every player answers every word, judged by how early the right answer lands. */
public final class AuditionEngine {
    public enum Judgment { PERFECT, GOOD, MISS }

    public record Outcome(UUID player, Judgment judgment, int points, int combo, int total) {}

    public record SubmitResult(Kind kind, Outcome outcome, long lockMs) {
        public enum Kind { ACCEPTED, WRONG, LOCKED, IGNORED }

        public static SubmitResult of(Kind k) { return new SubmitResult(k, null, 0); }
    }

    public record Standing(UUID player, int score, int place, int perfects, int goods, int misses) {}

    static final int PERFECT_POINTS = 100;
    static final int COMBO_STEP = 10;
    static final int COMBO_CAP = 5;
    static final long WRONG_LOCK_MS = 1_000;
    /**
     * The bright zone of the rhythm bar, in percent of the window, and the width of the marker, which is a third of the
     * zone. A correct answer with the whole marker inside the zone is Perfect, one with the marker only partly over
     * it is Good, and one with the marker clear of the zone is a Miss.
     */
    static final int ZONE_FROM_PERCENT = 63;
    static final int ZONE_TO_PERCENT = 78;
    static final int MARKER_PERCENT = 5;
    /** The same limits in tenths of a percent, for the marker's centre. */
    static final int PERFECT_FROM_TENTHS = ZONE_FROM_PERCENT * 10 + MARKER_PERCENT * 5;
    static final int PERFECT_TO_TENTHS = ZONE_TO_PERCENT * 10 - MARKER_PERCENT * 5;
    static final int GOOD_FROM_TENTHS = ZONE_FROM_PERCENT * 10 - MARKER_PERCENT * 5;
    static final int GOOD_TO_TENTHS = ZONE_TO_PERCENT * 10 + MARKER_PERCENT * 5;
    /** Racing keeps the older rule: the first 40 percent of the window is Perfect, the rest of it Good. */
    static final int RACE_PERFECT_PERCENT = 40;
    static final int GOOD_POINTS = 60;

    private static final class Tally {
        int score, combo, perfects, goods, misses;
    }

    private final Map<UUID, Tally> tally = new LinkedHashMap<>();
    private final Map<UUID, Outcome> judged = new LinkedHashMap<>();
    private final Map<UUID, Long> lockedUntil = new HashMap<>();
    private Question question;
    private long startedAt;
    private long windowMs;
    private boolean open;
    private final java.util.Set<UUID> removed = new java.util.HashSet<>();

    private final boolean zoneJudging;

    public AuditionEngine(List<UUID> players) {
        this(players, true);
    }

    private AuditionEngine(List<UUID> players, boolean zoneJudging) {
        this.zoneJudging = zoneJudging;
        for (UUID p : players) tally.put(p, new Tally());
    }

    /** Judging used by Racing: speed decides Perfect or Good, there is no rhythm zone. */
    public static AuditionEngine byAnswerSpeed(List<UUID> players) {
        return new AuditionEngine(players, false);
    }

    public void startRound(Question q, long nowMs, long windowMs) {
        this.question = q;
        this.startedAt = nowMs;
        this.windowMs = windowMs;
        this.open = true;
        judged.clear();
        lockedUntil.clear();
    }

    public boolean roundOpen() { return open; }

    public SubmitResult submit(UUID player, String text, long nowMs) {
        Tally t = tally.get(player);
        long elapsed = nowMs - startedAt;
        if (!open || t == null || judged.containsKey(player) || elapsed < 0 || elapsed > windowMs) {
            return SubmitResult.of(SubmitResult.Kind.IGNORED);
        }
        if (nowMs < lockedUntil.getOrDefault(player, Long.MIN_VALUE)) return SubmitResult.of(SubmitResult.Kind.LOCKED);
        if (!AnswerNormalizer.matches(text, question.card().word())) {
            lockedUntil.put(player, nowMs + WRONG_LOCK_MS);
            return new SubmitResult(SubmitResult.Kind.WRONG, null, WRONG_LOCK_MS);
        }
        if (!zoneJudging) return judgeBySpeed(player, t, elapsed);
        long centre = elapsed * 1000;
        boolean perfect = centre >= windowMs * PERFECT_FROM_TENTHS && centre <= windowMs * PERFECT_TO_TENTHS;
        boolean good = !perfect && centre >= windowMs * GOOD_FROM_TENTHS && centre <= windowMs * GOOD_TO_TENTHS;
        if (!perfect && !good) {
            // Right word with the marker clear of the zone: the round is spent for this player.
            t.combo = 0;
            t.misses++;
            Outcome miss = new Outcome(player, Judgment.MISS, 0, 0, t.score);
            judged.put(player, miss);
            return new SubmitResult(SubmitResult.Kind.ACCEPTED, miss, 0);
        }
        t.combo++;
        int points = (perfect ? PERFECT_POINTS : GOOD_POINTS) + COMBO_STEP * Math.min(t.combo - 1, COMBO_CAP);
        t.score += points;
        if (perfect) t.perfects++; else t.goods++;
        Outcome o = new Outcome(player, perfect ? Judgment.PERFECT : Judgment.GOOD, points, t.combo, t.score);
        judged.put(player, o);
        return new SubmitResult(SubmitResult.Kind.ACCEPTED, o, 0);
    }

    private SubmitResult judgeBySpeed(UUID player, Tally t, long elapsed) {
        boolean perfect = elapsed * 100 <= windowMs * RACE_PERFECT_PERCENT;
        t.combo++;
        int points = (perfect ? PERFECT_POINTS : GOOD_POINTS) + COMBO_STEP * Math.min(t.combo - 1, COMBO_CAP);
        t.score += points;
        if (perfect) t.perfects++; else t.goods++;
        Outcome o = new Outcome(player, perfect ? Judgment.PERFECT : Judgment.GOOD, points, t.combo, t.score);
        judged.put(player, o);
        return new SubmitResult(SubmitResult.Kind.ACCEPTED, o, 0);
    }

    /** True once every remaining player has a judgment, so the window can end early. */
    public boolean allJudged() {
        return open && judged.size() >= activePlayers();
    }

    /** Ends the window; players with no correct answer take a Miss. Outcomes come back in player order. */
    public List<Outcome> closeRound() {
        List<Outcome> out = new ArrayList<>();
        for (Map.Entry<UUID, Tally> e : tally.entrySet()) {
            if (removed.contains(e.getKey())) continue;
            Outcome o = judged.get(e.getKey());
            if (o == null) {
                Tally t = e.getValue();
                t.combo = 0;
                t.misses++;
                o = new Outcome(e.getKey(), Judgment.MISS, 0, 0, t.score);
            }
            out.add(o);
        }
        open = false;
        judged.clear();
        return out;
    }

    /** Keeps the player's score for the ranking but stops waiting for them. */
    public void remove(UUID player) {
        removed.add(player);
        judged.remove(player);
    }

    public int activePlayers() { return tally.size() - removed.size(); }

    public List<Standing> ranking() {
        List<Map.Entry<UUID, Tally>> sorted = new ArrayList<>(tally.entrySet());
        sorted.sort(Comparator.comparingInt((Map.Entry<UUID, Tally> e) -> e.getValue().score).reversed());
        List<Standing> out = new ArrayList<>();
        int place = 0;
        int lastScore = Integer.MIN_VALUE;
        for (int i = 0; i < sorted.size(); i++) {
            Tally t = sorted.get(i).getValue();
            if (t.score != lastScore) { place = i + 1; lastScore = t.score; }
            out.add(new Standing(sorted.get(i).getKey(), t.score, place, t.perfects, t.goods, t.misses));
        }
        return out;
    }

    public int score(UUID player) {
        Tally t = tally.get(player);
        return t == null ? 0 : t.score;
    }
}
