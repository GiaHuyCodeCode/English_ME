package com.englishtracker.service.gacha;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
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
    public boolean markMasteryWord(UUID student, String heroId, String wordId, LocalDate day) {
        return jdbc.update("""
                INSERT INTO mastery_words (student_id, hero_id, word_id, day) VALUES (?, ?, ?, ?)
                ON CONFLICT (student_id, hero_id, word_id, day) DO NOTHING""",
                student, heroId, wordId, java.sql.Date.valueOf(day)) == 1;
    }

    private static final com.fasterxml.jackson.databind.ObjectMapper JSON = new com.fasterxml.jackson.databind.ObjectMapper();

    @Override
    public StoredConfig loadConfig() {
        return jdbc.queryForObject("SELECT anime_enabled, fact_mode, weekly_school FROM gacha_config WHERE id = 1", (rs, i) -> {
            try {
                java.util.Set<String> anime = new java.util.LinkedHashSet<>(
                        JSON.readValue(rs.getString(1), new com.fasterxml.jackson.core.type.TypeReference<java.util.List<String>>() {}));
                return new StoredConfig(anime, rs.getString(2), rs.getString(3));
            } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
                throw new IllegalStateException("Corrupt gacha_config.anime_enabled", e);
            }
        });
    }

    @Override
    public void saveConfig(StoredConfig c) {
        try {
            jdbc.update("UPDATE gacha_config SET anime_enabled = ?, fact_mode = ?, weekly_school = ?, updated_at = now() WHERE id = 1",
                    JSON.writeValueAsString(c.animeEnabled()), c.factMode(), c.weeklySchool());
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}
