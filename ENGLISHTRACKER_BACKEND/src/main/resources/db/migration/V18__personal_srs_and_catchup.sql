-- V18__personal_srs_and_catchup.sql
-- Teacher switch: SRS follows the class calendar ('class') or each student's own submissions ('personal').
-- In personal mode students who joined late are handed older lessons (caps below), tracked in student_catchup.
-- submissions.completed_at is the real moment of a submission (submitted_at counts on the lesson's creation day).

ALTER TABLE ghost_pace_configs
    ADD COLUMN IF NOT EXISTS srs_mode VARCHAR(16) NOT NULL DEFAULT 'class'
        CHECK (srs_mode IN ('class', 'personal')),
    ADD COLUMN IF NOT EXISTS catchup_max_assignments INTEGER NOT NULL DEFAULT 3
        CHECK (catchup_max_assignments BETWEEN 1 AND 10),
    ADD COLUMN IF NOT EXISTS catchup_max_words INTEGER NOT NULL DEFAULT 24
        CHECK (catchup_max_words BETWEEN 1 AND 200);

CREATE TABLE IF NOT EXISTS student_catchup (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    granted_on    DATE NOT NULL,
    completed_at  TIMESTAMPTZ NULL,
    CONSTRAINT uq_student_catchup UNIQUE (student_id, assignment_id)
);

CREATE INDEX IF NOT EXISTS idx_student_catchup_open
    ON student_catchup (student_id) WHERE completed_at IS NULL;

ALTER TABLE submissions
    ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ NULL;
