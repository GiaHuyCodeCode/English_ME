-- V11__battle_tuning.sql
-- Teacher-tuned battle pacing and effect budgets (Normal / Cinematic), kept as one JSON object so new knobs need no
-- migration. NULL means the app's defaults. The app clamps every value to its allowed range when it reads it.

ALTER TABLE ghost_pace_configs
    ADD COLUMN IF NOT EXISTS battle_tuning TEXT NULL;
