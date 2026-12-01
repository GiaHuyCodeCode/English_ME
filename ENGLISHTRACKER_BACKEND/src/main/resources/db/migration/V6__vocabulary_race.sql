CREATE TABLE vocabulary_race_publication (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    content_version VARCHAR(64) NOT NULL
);

CREATE TABLE vocabulary_race_paces (
    version VARCHAR(64) NOT NULL,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    duration_ms INTEGER NOT NULL CHECK (duration_ms > 0),
    PRIMARY KEY (version, student_id)
);

ALTER TABLE vocabulary_review_sessions
    ADD COLUMN race_assignment_id VARCHAR(64) REFERENCES assignments(id) ON DELETE CASCADE,
    ADD COLUMN race_version VARCHAR(64),
    ADD COLUMN milestones_ms JSONB;

CREATE INDEX vocabulary_session_race_ghost_idx ON vocabulary_review_sessions (race_version)
    WHERE completed_at IS NOT NULL AND race_version IS NOT NULL;
CREATE INDEX vocabulary_session_race_week_idx ON vocabulary_review_sessions (completed_at)
    WHERE race_assignment_id IS NOT NULL;
