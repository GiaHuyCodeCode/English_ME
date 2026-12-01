CREATE TABLE vocabulary_review_sessions (
    id uuid PRIMARY KEY,
    student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assignment_id varchar(64) REFERENCES assignments(id) ON DELETE CASCADE,
    mode varchar(16) NOT NULL CHECK (mode IN ('test', 'dictation')),
    word_set varchar(64) NOT NULL,
    cards jsonb NOT NULL,
    started_at timestamptz NOT NULL,
    completed_at timestamptz,
    answers jsonb,
    baselines jsonb,
    score integer,
    duration_ms integer
);

CREATE INDEX idx_vocabulary_sessions_replay ON vocabulary_review_sessions (student_id, completed_at)
    WHERE completed_at IS NOT NULL AND assignment_id IS NULL;
CREATE INDEX idx_vocabulary_sessions_ghost ON vocabulary_review_sessions (assignment_id, mode, word_set)
    WHERE completed_at IS NOT NULL;
