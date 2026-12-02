-- V8__wave1_2_due_date_and_indexes.sql
-- Wave 1-2: Optional assignment due_date and performance indexes for leaderboard & visibility queries

ALTER TABLE assignments
    ADD COLUMN IF NOT EXISTS due_date DATE NULL;

CREATE INDEX IF NOT EXISTS idx_assignments_due_date
    ON assignments (due_date)
    WHERE due_date IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_assignments_hidden_created
    ON assignments (is_hidden, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment_rank
    ON submissions (assignment_id, is_teacher_synced, score DESC, duration_ms ASC);

CREATE INDEX IF NOT EXISTS idx_submissions_student_assignment
    ON submissions (student_id, assignment_id);
