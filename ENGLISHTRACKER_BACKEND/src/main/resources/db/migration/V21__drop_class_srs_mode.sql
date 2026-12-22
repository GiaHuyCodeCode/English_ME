-- SRS mode lives on each student (V20); the class-wide switch no longer exists.
ALTER TABLE ghost_pace_configs DROP COLUMN IF EXISTS srs_mode;
