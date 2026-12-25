package com.englishtracker.service.gacha;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/** Unit-test double for {@link GachaStore}: same contract, plain maps. */
public class InMemoryGachaStore implements GachaStore {
    private final Map<UUID, Integer> balances = new HashMap<>();
    private final Set<String> ledgerKeys = new HashSet<>();
    private final Map<String, StoredReward> rewarded = new HashMap<>();
    private final Map<String, Integer> attempts = new HashMap<>();
    private final Map<String, Card> cards = new HashMap<>();
    private final Map<String, Integer> masteryCredits = new HashMap<>();
    private final Map<String, Integer> carry = new HashMap<>();

    @Override public int balance(UUID student) { return balances.getOrDefault(student, 0); }

    @Override public boolean hasLedger(UUID student, String refKey) { return ledgerKeys.contains(student + "|" + refKey); }

    @Override public boolean addLedger(UUID student, int delta, String reason, String refKey, Instant at) {
        if (!ledgerKeys.add(student + "|" + refKey)) return false;
        balances.merge(student, delta, Integer::sum);
        return true;
    }

    @Override public void lockStudent(UUID student) {}

    @Override public boolean markSessionRewarded(UUID student, UUID sessionId) {
        return rewarded.putIfAbsent(student + "|" + sessionId, new StoredReward(0, 0)) == null;
    }

    @Override public void recordReward(UUID student, UUID sessionId, int coins, int attemptNo) {
        rewarded.put(student + "|" + sessionId, new StoredReward(coins, attemptNo));
    }

    @Override public Optional<StoredReward> findReward(UUID student, UUID sessionId) {
        return Optional.ofNullable(rewarded.get(student + "|" + sessionId));
    }

    @Override public int bumpPracticeAttempt(UUID student, String lessonId, LocalDate day) {
        return attempts.merge(student + "|" + lessonId + "|" + day, 1, Integer::sum);
    }

    @Override public Optional<Card> findCard(UUID student, String heroId) {
        return Optional.ofNullable(cards.get(student + "|" + heroId));
    }

    @Override public void saveCard(UUID student, String heroId, int star, int mp) {
        cards.put(student + "|" + heroId, new Card(heroId, star, mp));
    }

    @Override public int claimMasteryCredit(UUID student, String heroId, String wordId, LocalDate day, int maxCredits) {
        int next = masteryCredits.merge(student + "|" + heroId + "|" + wordId + "|" + day, 1, Integer::sum);
        if (next > maxCredits) { masteryCredits.put(student + "|" + heroId + "|" + wordId + "|" + day, maxCredits); return 0; }
        return next;
    }

    @Override public int addMpQuarters(UUID student, String heroId, int quarters) {
        int total = carry.merge(student + "|" + heroId, quarters, Integer::sum);
        carry.put(student + "|" + heroId, total % 4);
        return total / 4;
    }

    private final Set<String> boardRewards = new HashSet<>();

    @Override public boolean claimBoardReward(UUID student, String boardKey) { return boardRewards.add(student + "|" + boardKey); }

    private StoredConfig config = new StoredConfig(Set.of(), "BI", null, GachaEconomy.CoinRates.DEFAULT);

    @Override public StoredConfig loadConfig() { return config; }

    @Override public void saveConfig(StoredConfig c) { config = c; }

    private State state = State.fresh();
    private final Map<String, Opening> openingsByKey = new java.util.LinkedHashMap<>();
    private final Set<Long> acked = new HashSet<>();
    private long nextOpening = 1;

    @Override public State loadState(UUID student) { return state; }

    @Override public void saveState(UUID student, State s) { state = s; }

    @Override public List<Card> cards(UUID student) {
        return cards.entrySet().stream().filter(e -> e.getKey().startsWith(student + "|")).map(Map.Entry::getValue).toList();
    }

    @Override public Optional<Opening> findOpening(UUID student, String key) {
        return Optional.ofNullable(openingsByKey.get(student + "|" + key));
    }

    @Override public long insertOpening(UUID student, String key, Opening o) {
        long id = nextOpening++;
        feedRows.add(new FeedRow(student, names.getOrDefault(student, "?"), o.heroId(), o.isNew(), o.starBefore(), o.starAfter(), Instant.now()));
        openingsByKey.put(student + "|" + key, new Opening(id, o.bagKind(), o.scopeType(), o.scopeId(), o.heroId(),
                o.isNew(), o.mpGained(), o.starBefore(), o.starAfter(), o.pityBefore(), o.pityAfter(), o.coinsAfter()));
        return id;
    }

    @Override public List<Opening> pendingOpenings(UUID student) {
        return openingsByKey.entrySet().stream().filter(e -> e.getKey().startsWith(student + "|"))
                .map(Map.Entry::getValue).filter(o -> !acked.contains(o.id())).toList();
    }

    @Override public void ackOpening(UUID student, long openingId) { acked.add(openingId); }

    private Goal goal = Goal.fresh();
    private final Map<String, Integer> gifts = new HashMap<>();

    @Override public Goal loadGoal(UUID student) { return goal; }

    @Override public void saveGoal(UUID student, Goal g) { goal = g; }

    @Override public int giftsSent(UUID student, LocalDate day) { return gifts.getOrDefault(student + "|" + day, 0); }

    @Override public void saveGiftsSent(UUID student, LocalDate day, int count) { gifts.put(student + "|" + day, count); }

    private final Map<UUID, String> playStyles = new HashMap<>();

    @Override public String loadPlayStyle(UUID student) { return playStyles.get(student); }

    @Override public void savePlayStyle(UUID student, String json) { playStyles.put(student, json); }

    private final Map<UUID, String> names = new HashMap<>();
    private final List<FeedRow> feedRows = new java.util.ArrayList<>();

    public void setStudentName(UUID student, String name) { names.put(student, name); }

    @Override public List<FeedRow> recentOpenings(Instant since) {
        return feedRows.stream().filter(r -> !r.at().isBefore(since)).toList();
    }

    @Override public Map<UUID, List<Card>> allCards() {
        Map<UUID, List<Card>> out = new HashMap<>();
        cards.forEach((k, v) -> out.computeIfAbsent(UUID.fromString(k.substring(0, k.indexOf('|'))), x -> new java.util.ArrayList<>()).add(v));
        return out;
    }

    @Override public Map<UUID, String> studentNames() { return names; }

    @Override public void resetHeroes(UUID student) {
        cards.keySet().removeIf(k -> k.startsWith(student + "|"));
        openingsByKey.keySet().removeIf(k -> k.startsWith(student + "|"));
        state = State.fresh();
    }
}
