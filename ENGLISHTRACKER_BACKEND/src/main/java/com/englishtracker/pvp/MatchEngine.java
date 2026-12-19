package com.englishtracker.pvp;

import com.englishtracker.pvp.MatchEvent.AnswerRejected;
import com.englishtracker.pvp.MatchEvent.HintRevealed;
import com.englishtracker.pvp.MatchEvent.MatchEnded;
import com.englishtracker.pvp.MatchEvent.QuestionResolved;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * The rules of one duel as a state machine. It knows no clock and starts no threads: the caller passes the time in
 * and serialises access. A correct answer does not win at once; the engine waits {@link MatchRules#JUDGE_WINDOW_MS}
 * so a slower connection's answer can still arrive, then picks the lowest latency-compensated time.
 */
public final class MatchEngine {
    private record Correct(UUID player, long effectiveMs, long receivedAtMs, int sequence) {}

    private final UUID a;
    private final UUID b;
    private final Map<UUID, Integer> hp = new LinkedHashMap<>();
    private final Map<UUID, Integer> streak = new LinkedHashMap<>();
    private final Map<UUID, List<String>> won = new LinkedHashMap<>();
    private final Map<UUID, Long> lockedUntil = new HashMap<>();
    private final List<Correct> pending = new ArrayList<>();

    private Question question;
    private long startedAt;
    private int revealed;
    private long decideAt;
    private int sequence;
    private int questionIndex = -1;
    private int consecutiveTimeouts;
    private boolean finished;
    private UUID winner;

    private final long questionTimeoutMs;

    public MatchEngine(UUID a, UUID b) {
        this(a, b, MatchRules.QUESTION_TIMEOUT_MS);
    }

    public MatchEngine(UUID a, UUID b, long questionTimeoutMs) {
        this.questionTimeoutMs = questionTimeoutMs;
        this.a = a;
        this.b = b;
        for (UUID p : List.of(a, b)) {
            hp.put(p, MatchRules.MAX_HP);
            streak.put(p, 0);
            won.put(p, new ArrayList<>());
        }
    }

    public List<MatchEvent> startQuestion(Question q, long nowMs) {
        if (finished) return List.of();
        question = q;
        startedAt = nowMs;
        revealed = 0;
        pending.clear();
        lockedUntil.clear();
        questionIndex++;
        List<MatchEvent> events = new ArrayList<>();
        revealDue(nowMs, events);
        return events;
    }

    public List<MatchEvent> submit(UUID player, String text, long receivedAtMs, long latencyMs) {
        if (finished) return List.of();
        if (question == null) {
            return List.of(new AnswerRejected(null, player, AnswerRejected.Reason.NO_QUESTION, 0));
        }
        if (!hp.containsKey(player) || pending.stream().anyMatch(c -> c.player.equals(player))) return List.of();
        if (!pending.isEmpty() && receivedAtMs > decideAt) return List.of();

        long locked = lockedUntil.getOrDefault(player, 0L);
        if (receivedAtMs < locked) {
            return List.of(new AnswerRejected(question.id(), player, AnswerRejected.Reason.LOCKED, locked - receivedAtMs));
        }
        if (AnswerNormalizer.matches(text, question.card().word())) {
            long compensation = Math.max(0, Math.min(latencyMs, MatchRules.MAX_LATENCY_COMP_MS));
            long effective = Math.max(startedAt, receivedAtMs - compensation);
            if (pending.isEmpty()) decideAt = receivedAtMs + MatchRules.JUDGE_WINDOW_MS;
            pending.add(new Correct(player, effective, receivedAtMs, sequence++));
            return List.of();
        }
        lockedUntil.put(player, receivedAtMs + MatchRules.WRONG_LOCKOUT_MS);
        return List.of(new AnswerRejected(question.id(), player, AnswerRejected.Reason.WRONG, MatchRules.WRONG_LOCKOUT_MS));
    }

    public long questionTimeoutMs() { return questionTimeoutMs; }

    public List<MatchEvent> tick(long nowMs) {
        if (finished || question == null) return List.of();
        List<MatchEvent> events = new ArrayList<>();
        if (!pending.isEmpty()) {
            if (nowMs >= decideAt) resolveWin(events);
            return events;
        }
        revealDue(nowMs, events);
        if (nowMs >= startedAt + questionTimeoutMs) resolveTimeout(events);
        return events;
    }

    public List<MatchEvent> forfeit(UUID leaver) {
        if (finished || !hp.containsKey(leaver)) return List.of();
        finished = true;
        question = null;
        winner = leaver.equals(a) ? b : a;
        return List.of(new MatchEnded(winner, MatchEnded.Reason.FORFEIT));
    }

    public boolean questionOpen() { return question != null && !finished; }
    public boolean finished() { return finished; }
    public Optional<UUID> winner() { return Optional.ofNullable(winner); }
    public int hp(UUID p) { return hp.getOrDefault(p, 0); }
    public int streak(UUID p) { return streak.getOrDefault(p, 0); }
    public int questionIndex() { return questionIndex; }
    public int resolvedWins() { return won.values().stream().mapToInt(List::size).sum(); }
    public Map<UUID, List<String>> wonQuestionIds() { return won; }

    private void revealDue(long nowMs, List<MatchEvent> events) {
        List<PlannedHint> hints = question.hints();
        while (revealed < hints.size() && startedAt + hints.get(revealed).revealAtMs() <= nowMs) {
            events.add(new HintRevealed(question.id(), hints.get(revealed++)));
        }
    }

    private void resolveWin(List<MatchEvent> events) {
        Correct first = pending.stream()
                .min(Comparator.comparingLong(Correct::effectiveMs)
                        .thenComparingLong(Correct::receivedAtMs)
                        .thenComparingInt(Correct::sequence))
                .orElseThrow();
        UUID loser = first.player.equals(a) ? b : a;
        long elapsed = first.effectiveMs - startedAt;
        int tier = 0;
        List<PlannedHint> hints = question.hints();
        for (int i = 0; i < hints.size(); i++) {
            if (hints.get(i).revealAtMs() <= elapsed) tier = i;
        }
        int nextStreak = streak.get(first.player) + 1;
        boolean ulti = nextStreak >= MatchRules.ULTI_STREAK;
        streak.put(first.player, ulti ? 0 : nextStreak);
        streak.put(loser, 0);
        int damage = MatchRules.damageFor(tier, ulti);
        hp.put(loser, Math.max(0, hp.get(loser) - damage));
        won.get(first.player).add(question.id());
        consecutiveTimeouts = 0;

        events.add(new QuestionResolved(question.id(), first.player, tier, damage, ulti, question.card().word(),
                new LinkedHashMap<>(hp), new LinkedHashMap<>(streak)));
        question = null;
        pending.clear();
        if (hp.get(loser) <= 0) {
            finished = true;
            winner = first.player;
            events.add(new MatchEnded(winner, MatchEnded.Reason.HP));
        }
    }

    private void resolveTimeout(List<MatchEvent> events) {
        events.add(new QuestionResolved(question.id(), null, 0, 0, false, question.card().word(),
                new LinkedHashMap<>(hp), new LinkedHashMap<>(streak)));
        question = null;
        if (++consecutiveTimeouts >= MatchRules.MAX_CONSECUTIVE_TIMEOUTS) {
            finished = true;
            events.add(new MatchEnded(null, MatchEnded.Reason.ABANDONED));
        }
    }
}
