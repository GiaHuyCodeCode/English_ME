package com.englishtracker.service.gacha;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class JdbcGachaStore implements GachaStore {
    private final JdbcTemplate jdbc;

    public JdbcGachaStore(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public int balance(UUID student) {
        Integer sum = jdbc.queryForObject("SELECT COALESCE(SUM(delta), 0) FROM coin_ledger WHERE student_id = ?", Integer.class, student);
        return sum == null ? 0 : sum;
    }

    @Override
    public boolean hasLedger(UUID student, String refKey) {
        Integer n = jdbc.queryForObject("SELECT count(*) FROM coin_ledger WHERE student_id = ? AND ref_key = ?", Integer.class, student, refKey);
        return n != null && n > 0;
    }

    @Override
    public boolean addLedger(UUID student, int delta, String reason, String refKey, Instant at) {
        return jdbc.update("""
                INSERT INTO coin_ledger (student_id, delta, reason, ref_key, created_at) VALUES (?, ?, ?, ?, ?)
                ON CONFLICT (student_id, ref_key) DO NOTHING""", student, delta, reason, refKey, Timestamp.from(at)) == 1;
    }

    @Override
    public void lockStudent(UUID student) {
        jdbc.queryForList("SELECT id FROM students WHERE id = ? FOR UPDATE", student);
    }

    @Override
    public boolean markSessionRewarded(UUID student, UUID sessionId) {
        return jdbc.update("INSERT INTO rewarded_sessions (student_id, session_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
                student, sessionId) == 1;
    }

    @Override
    public void recordReward(UUID student, UUID sessionId, int coins, int attemptNo) {
        jdbc.update("UPDATE rewarded_sessions SET coins = ?, attempt_no = ? WHERE student_id = ? AND session_id = ?",
                coins, attemptNo, student, sessionId);
    }

    @Override
    public Optional<StoredReward> findReward(UUID student, UUID sessionId) {
        return jdbc.query("SELECT coins, attempt_no FROM rewarded_sessions WHERE student_id = ? AND session_id = ?",
                (rs, i) -> new StoredReward(rs.getInt(1), rs.getInt(2)), student, sessionId).stream().findFirst();
    }

    @Override
    public int bumpPracticeAttempt(UUID student, String lessonId, LocalDate day) {
        Integer attempts = jdbc.queryForObject("""
                INSERT INTO practice_attempts (student_id, lesson_id, day, attempts) VALUES (?, ?, ?, 1)
                ON CONFLICT (student_id, lesson_id, day) DO UPDATE SET attempts = practice_attempts.attempts + 1
                RETURNING attempts""", Integer.class, student, lessonId, java.sql.Date.valueOf(day));
        return attempts == null ? 1 : attempts;
    }

    @Override
    public Optional<Card> findCard(UUID student, String heroId) {
        return jdbc.query("SELECT hero_id, star, mp FROM hero_cards WHERE student_id = ? AND hero_id = ?",
                (rs, i) -> new Card(rs.getString(1), rs.getInt(2), rs.getInt(3)), student, heroId).stream().findFirst();
    }

    @Override
    public void saveCard(UUID student, String heroId, int star, int mp) {
        jdbc.update("""
                INSERT INTO hero_cards (student_id, hero_id, star, mp) VALUES (?, ?, ?, ?)
                ON CONFLICT (student_id, hero_id) DO UPDATE SET star = EXCLUDED.star, mp = EXCLUDED.mp""",
                student, heroId, star, mp);
    }

    @Override
    public int claimMasteryCredit(UUID student, String heroId, String wordId, LocalDate day, int maxCredits) {
        // One statement: the first credit inserts the row, later ones count up until the cap, and a capped word returns nothing.
        List<Integer> credit = jdbc.query("""
                INSERT INTO mastery_words (student_id, hero_id, word_id, day, credits) VALUES (?, ?, ?, ?, 1)
                ON CONFLICT (student_id, hero_id, word_id, day)
                DO UPDATE SET credits = mastery_words.credits + 1 WHERE mastery_words.credits < ?
                RETURNING credits""",
                (rs, i) -> rs.getInt(1), student, heroId, wordId, java.sql.Date.valueOf(day), maxCredits);
        return credit.isEmpty() ? 0 : credit.get(0);
    }

    @Override
    public int addMpQuarters(UUID student, String heroId, int quarters) {
        Integer carried = jdbc.queryForObject(
                "SELECT mp_quarters FROM hero_cards WHERE student_id = ? AND hero_id = ? FOR UPDATE", Integer.class, student, heroId);
        int total = (carried == null ? 0 : carried) + quarters;
        jdbc.update("UPDATE hero_cards SET mp_quarters = ? WHERE student_id = ? AND hero_id = ?", total % 4, student, heroId);
        return total / 4;
    }

    @Override
    public boolean claimBoardReward(UUID student, String boardKey) {
        return jdbc.update("INSERT INTO board_rewards (student_id, board_key) VALUES (?, ?) ON CONFLICT DO NOTHING", student, boardKey) == 1;
    }

    private static final com.fasterxml.jackson.databind.ObjectMapper JSON = new com.fasterxml.jackson.databind.ObjectMapper();

    @Override
    public StoredConfig loadConfig() {
        return jdbc.queryForObject("SELECT anime_enabled, fact_mode, weekly_school, coin_base, coin_per_correct, coin_practice1, coin_practice2, coin_practice3 FROM gacha_config WHERE id = 1", (rs, i) -> {
            try {
                java.util.Set<String> anime = new java.util.LinkedHashSet<>(
                        JSON.readValue(rs.getString(1), new com.fasterxml.jackson.core.type.TypeReference<java.util.List<String>>() {}));
                return new StoredConfig(anime, rs.getString(2), rs.getString(3),
                        new GachaEconomy.CoinRates(rs.getInt(4), rs.getInt(5), rs.getInt(6), rs.getInt(7), rs.getInt(8)));
            } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
                throw new IllegalStateException("Corrupt gacha_config.anime_enabled", e);
            }
        });
    }

    @Override
    public void saveConfig(StoredConfig c) {
        try {
            jdbc.update("UPDATE gacha_config SET anime_enabled = ?, fact_mode = ?, weekly_school = ?, coin_base = ?, coin_per_correct = ?, coin_practice1 = ?, coin_practice2 = ?, coin_practice3 = ?, updated_at = now() WHERE id = 1",
                    JSON.writeValueAsString(c.animeEnabled()), c.factMode(), c.weeklySchool(),
                    c.coins().base(), c.coins().perCorrect(), c.coins().practice1(), c.coins().practice2(), c.coins().practice3());
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    @Override
    public State loadState(UUID student) {
        return jdbc.query("SELECT pity, pity_scope, bags_day, bags_today, starter_left, free_kham_pha, free_thuong FROM gacha_state WHERE student_id = ?",
                (rs, i) -> new State(rs.getInt(1), rs.getString(2),
                        rs.getDate(3) == null ? null : rs.getDate(3).toLocalDate(), rs.getInt(4), rs.getInt(5), rs.getInt(6), rs.getInt(7)),
                student).stream().findFirst().orElse(State.fresh());
    }

    @Override
    public void saveState(UUID student, State s) {
        jdbc.update("""
                INSERT INTO gacha_state (student_id, pity, pity_scope, bags_day, bags_today, starter_left, free_kham_pha, free_thuong)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (student_id) DO UPDATE SET pity = EXCLUDED.pity, pity_scope = EXCLUDED.pity_scope,
                    bags_day = EXCLUDED.bags_day, bags_today = EXCLUDED.bags_today, starter_left = EXCLUDED.starter_left,
                    free_kham_pha = EXCLUDED.free_kham_pha, free_thuong = EXCLUDED.free_thuong""",
                student, s.pity(), s.pityScope(), s.bagsDay() == null ? null : java.sql.Date.valueOf(s.bagsDay()),
                s.bagsToday(), s.starterLeft(), s.freeKhamPha(), s.freeThuong());
    }

    @Override
    public List<Card> cards(UUID student) {
        return jdbc.query("SELECT hero_id, star, mp FROM hero_cards WHERE student_id = ? ORDER BY acquired_at, hero_id",
                (rs, i) -> new Card(rs.getString(1), rs.getInt(2), rs.getInt(3)), student);
    }

    private static final String OPENING_COLUMNS = "id, bag_kind, scope_type, scope_id, hero_id, is_new, mp_gained, "
            + "star_before, star_after, pity_before, pity_after, coins_after";

    private static Opening opening(java.sql.ResultSet rs, int i) throws java.sql.SQLException {
        return new Opening(rs.getLong(1), rs.getString(2), rs.getString(3), rs.getString(4), rs.getString(5),
                rs.getBoolean(6), rs.getInt(7), rs.getInt(8), rs.getInt(9), rs.getInt(10), rs.getInt(11), rs.getInt(12));
    }

    @Override
    public Optional<Opening> findOpening(UUID student, String key) {
        return jdbc.query("SELECT " + OPENING_COLUMNS + " FROM gacha_openings WHERE student_id = ? AND idempotency_key = ?",
                JdbcGachaStore::opening, student, key).stream().findFirst();
    }

    @Override
    public long insertOpening(UUID student, String key, Opening o) {
        Long id = jdbc.queryForObject("""
                INSERT INTO gacha_openings (student_id, bag_kind, scope_type, scope_id, hero_id, is_new, mp_gained,
                    star_before, star_after, pity_before, pity_after, coins_after, idempotency_key)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id""", Long.class,
                student, o.bagKind(), o.scopeType(), o.scopeId(), o.heroId(), o.isNew(), o.mpGained(),
                o.starBefore(), o.starAfter(), o.pityBefore(), o.pityAfter(), o.coinsAfter(), key);
        return id == null ? 0 : id;
    }

    @Override
    public List<Opening> pendingOpenings(UUID student) {
        return jdbc.query("SELECT " + OPENING_COLUMNS + " FROM gacha_openings WHERE student_id = ? AND NOT acked ORDER BY id",
                JdbcGachaStore::opening, student);
    }

    @Override
    public void ackOpening(UUID student, long openingId) {
        jdbc.update("UPDATE gacha_openings SET acked = TRUE WHERE student_id = ? AND id = ?", student, openingId);
    }

    private static LocalDate date(java.sql.Date d) { return d == null ? null : d.toLocalDate(); }

    @Override
    public Goal loadGoal(UUID student) {
        return jdbc.query("SELECT goal_day, goal_words, goal_claimed, goal_streak, goal_last_day FROM gacha_state WHERE student_id = ?",
                (rs, i) -> new Goal(date(rs.getDate(1)), rs.getInt(2), rs.getBoolean(3), rs.getInt(4), date(rs.getDate(5))),
                student).stream().findFirst().orElse(Goal.fresh());
    }

    @Override
    public void saveGoal(UUID student, Goal g) {
        jdbc.update("""
                INSERT INTO gacha_state (student_id, goal_day, goal_words, goal_claimed, goal_streak, goal_last_day)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT (student_id) DO UPDATE SET goal_day = EXCLUDED.goal_day, goal_words = EXCLUDED.goal_words,
                    goal_claimed = EXCLUDED.goal_claimed, goal_streak = EXCLUDED.goal_streak,
                    goal_last_day = EXCLUDED.goal_last_day""",
                student, g.day() == null ? null : java.sql.Date.valueOf(g.day()), g.words(), g.claimed(), g.streak(),
                g.lastDay() == null ? null : java.sql.Date.valueOf(g.lastDay()));
    }

    @Override
    public int giftsSent(UUID student, LocalDate day) {
        return jdbc.query("SELECT gifts_day, gifts_today FROM gacha_state WHERE student_id = ?",
                (rs, i) -> day.equals(date(rs.getDate(1))) ? rs.getInt(2) : 0, student).stream().findFirst().orElse(0);
    }

    @Override
    public void saveGiftsSent(UUID student, LocalDate day, int count) {
        jdbc.update("""
                INSERT INTO gacha_state (student_id, gifts_day, gifts_today) VALUES (?, ?, ?)
                ON CONFLICT (student_id) DO UPDATE SET gifts_day = EXCLUDED.gifts_day, gifts_today = EXCLUDED.gifts_today""",
                student, java.sql.Date.valueOf(day), count);
    }

    @Override
    public String loadPlayStyle(UUID student) {
        // The column is nullable, so avoid Optional (a null first element would throw).
        List<String> rows = jdbc.query("SELECT play_style FROM gacha_state WHERE student_id = ?", (rs, i) -> rs.getString(1), student);
        return rows.isEmpty() ? null : rows.get(0);
    }

    @Override
    public void savePlayStyle(UUID student, String json) {
        jdbc.update("""
                INSERT INTO gacha_state (student_id, play_style) VALUES (?, ?)
                ON CONFLICT (student_id) DO UPDATE SET play_style = EXCLUDED.play_style""", student, json);
    }

    @Override
    public List<FeedRow> recentOpenings(Instant since) {
        return jdbc.query("SELECT o.student_id, s.name, o.hero_id, o.is_new, o.star_before, o.star_after, o.created_at "
                        + "FROM gacha_openings o JOIN students s ON s.id = o.student_id WHERE o.created_at >= ? ORDER BY o.id DESC LIMIT 200",
                (rs, i) -> new FeedRow(rs.getObject(1, UUID.class), rs.getString(2), rs.getString(3), rs.getBoolean(4), rs.getInt(5), rs.getInt(6),
                        rs.getTimestamp(7).toInstant()),
                java.sql.Timestamp.from(since));
    }

    @Override
    public java.util.Map<UUID, List<Card>> allCards() {
        java.util.Map<UUID, List<Card>> out = new java.util.HashMap<>();
        jdbc.query("SELECT student_id, hero_id, star, mp FROM hero_cards",
                rs -> { out.computeIfAbsent(rs.getObject(1, UUID.class), k -> new java.util.ArrayList<>())
                        .add(new Card(rs.getString(2), rs.getInt(3), rs.getInt(4))); });
        return out;
    }

    @Override
    public java.util.Map<UUID, String> studentNames() {
        java.util.Map<UUID, String> out = new java.util.HashMap<>();
        jdbc.query("SELECT id, name FROM students", rs -> { out.put(rs.getObject(1, UUID.class), rs.getString(2)); });
        return out;
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void resetHeroes(UUID student) {
        jdbc.update("DELETE FROM hero_cards WHERE student_id = ?", student);
        jdbc.update("DELETE FROM gacha_openings WHERE student_id = ?", student);
        jdbc.update("DELETE FROM mastery_words WHERE student_id = ?", student);
        jdbc.update("""
                UPDATE gacha_state SET pity = 0, pity_scope = NULL, bags_day = NULL, bags_today = 0,
                    starter_left = 4, free_kham_pha = 0, gifts_day = NULL, gifts_today = 0 WHERE student_id = ?""", student);
    }
}
