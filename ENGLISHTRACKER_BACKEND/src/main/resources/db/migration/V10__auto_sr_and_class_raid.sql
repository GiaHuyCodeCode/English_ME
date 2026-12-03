-- V10__auto_sr_and_class_raid.sql
-- Teacher switch: publish Spaced Repetition reviews on their planned day without manual approval.
-- auto_sr_since: the day the switch was turned on. Review days before it that were never approved are not
-- published retroactively (that would flood students with a backlog).
-- (The weekly class raid needs no table: it sums this week's vocabulary submissions, already indexed by
-- idx_submissions_submitted_at.)

ALTER TABLE ghost_pace_configs
    ADD COLUMN IF NOT EXISTS auto_sr_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS auto_sr_since DATE NULL;
