-- V19__pvp_results.sql
-- One row per player per finished PvP duel: the outcome, what it paid, and whether it counted toward the daily cap.
CREATE TABLE IF NOT EXISTS pvp_results (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id       UUID NOT NULL,
    room_code      VARCHAR(8) NOT NULL,
    student_id     UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    opponent_id    UUID NULL,
    hero_id        VARCHAR(64) NULL,
    outcome        VARCHAR(16) NOT NULL,
    end_reason     VARCHAR(16) NOT NULL,
    questions_won  INTEGER NOT NULL,
    final_hp       INTEGER NOT NULL,
    coins          INTEGER NOT NULL DEFAULT 0,
    rewarded       BOOLEAN NOT NULL DEFAULT FALSE,
    ended_at       TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_pvp_results_match_student UNIQUE (match_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_pvp_results_student_day ON pvp_results (student_id, ended_at);
