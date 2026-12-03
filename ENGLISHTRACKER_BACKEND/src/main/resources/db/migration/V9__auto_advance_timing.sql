-- V9__auto_advance_timing.sql
-- Teacher-tunable delays (ms) before an exercise moves to the next question by itself.

ALTER TABLE ghost_pace_configs
    ADD COLUMN IF NOT EXISTS wrong_read_ms INTEGER NOT NULL DEFAULT 2200 CHECK (wrong_read_ms BETWEEN 300 AND 10000),
    ADD COLUMN IF NOT EXISTS correct_advance_ms INTEGER NOT NULL DEFAULT 1200 CHECK (correct_advance_ms BETWEEN 300 AND 10000);
