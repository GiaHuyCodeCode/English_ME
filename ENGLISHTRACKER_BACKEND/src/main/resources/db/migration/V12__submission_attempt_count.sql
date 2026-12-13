-- V12__submission_attempt_count.sql
-- A submission row keeps only the best attempt, so the number of times a student did an assignment is counted here
-- (shown on the assignment leaderboard). Existing real submissions count as one attempt.
ALTER TABLE submissions
    ADD COLUMN IF NOT EXISTS attempt_count INTEGER NOT NULL DEFAULT 1;
