CREATE TABLE vocabulary_assignment_races (
    assignment_id VARCHAR(64) PRIMARY KEY REFERENCES assignments(id) ON DELETE CASCADE
);

ALTER TABLE vocabulary_review_sessions
    ADD COLUMN race_finished_at TIMESTAMPTZ,
    ADD COLUMN race_opponents JSONB;

CREATE INDEX vocabulary_session_race_finish_idx
    ON vocabulary_review_sessions ((COALESCE(race_finished_at, completed_at)))
    WHERE race_assignment_id IS NOT NULL;
