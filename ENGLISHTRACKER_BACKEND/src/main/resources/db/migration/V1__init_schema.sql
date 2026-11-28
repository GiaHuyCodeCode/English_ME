-- V1__init_schema.sql
-- PostgreSQL 16 Schema for EnglishTracker

CREATE TABLE users (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username                TEXT NOT NULL CHECK (char_length(trim(username)) > 0),
    role                    VARCHAR(16) NOT NULL CHECK (role IN ('admin', 'student')),
    pin_or_password_hash    TEXT NOT NULL CHECK (char_length(pin_or_password_hash) >= 20),
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_users_username_lower ON users (LOWER(TRIM(username)));

CREATE TABLE students (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name        TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
    color       VARCHAR(16) NOT NULL DEFAULT '#8B5CF6',
    avatar      VARCHAR(16) NOT NULL CHECK (char_length(trim(avatar)) > 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_students_name_lower ON students (LOWER(TRIM(name)));

CREATE TABLE teacher_config (
    id                  SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    admin_user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lock_password_hash  TEXT NOT NULL CHECK (char_length(lock_password_hash) >= 20),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE media_files (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_student_id    UUID NULL REFERENCES students(id) ON DELETE SET NULL,
    media_type          VARCHAR(32) NOT NULL CHECK (
                            media_type IN (
                                'tracking_image',
                                'vocab_audio',
                                'sentence_audio',
                                'shadowing_audio',
                                'grammar_pdf',
                                'assignment_image'
                            )
                        ),
    original_filename   TEXT NULL,
    mime_type           VARCHAR(128) NOT NULL,
    size_bytes          BIGINT NOT NULL CHECK (size_bytes >= 0),
    storage_provider    VARCHAR(32) NOT NULL DEFAULT 'LOCAL' CHECK (
                            storage_provider IN ('LOCAL', 'S3', 'DB_BYTEA', 'EXTERNAL_URL')
                        ),
    storage_key         TEXT NOT NULL CHECK (char_length(trim(storage_key)) > 0),
    checksum_sha256     CHAR(64) NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_files_owner_type ON media_files (owner_student_id, media_type)
    WHERE owner_student_id IS NOT NULL;

CREATE TABLE assignments (
    id                      VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title                   TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
    type                    VARCHAR(32) NOT NULL CHECK (
                                type IN (
                                    'vocab_context',
                                    'multiple_choice',
                                    'rewrite_vocab',
                                    'dictation',
                                    'vocabulary',
                                    'shadowing',
                                    'repetition',
                                    'grammar'
                                )
                            ),
    skill                   VARCHAR(32) NULL CHECK (
                                skill IS NULL OR skill IN (
                                    'Vocab', 'Grammar', 'Reading', 'Listening', 'Writing', 'Speaking', 'Repetition'
                                )
                            ),
    passage                 TEXT NULL,
    keywords                JSONB NOT NULL DEFAULT '[]'::jsonb,
    questions               JSONB NOT NULL DEFAULT '[]'::jsonb,
    vocab_cards             JSONB NOT NULL DEFAULT '[]'::jsonb,
    sentences               JSONB NOT NULL DEFAULT '[]'::jsonb,
    image_url               TEXT NULL,
    pdf_url                 TEXT NULL,
    pdf_mode                VARCHAR(32) NULL CHECK (pdf_mode IS NULL OR pdf_mode IN ('study_only', 'read_quiz')),
    allow_hints             BOOLEAN NOT NULL DEFAULT TRUE,
    is_hidden               BOOLEAN NOT NULL DEFAULT FALSE,
    is_scheduled            BOOLEAN NOT NULL DEFAULT FALSE,
    source_dictation_id     VARCHAR(64) NULL REFERENCES assignments(id) ON DELETE SET NULL,
    linked_assignment_id    VARCHAR(64) NULL REFERENCES assignments(id) ON DELETE SET NULL,
    sr_review_date          DATE NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_assignment_type_payload CHECK (
        (type = 'vocabulary'      AND jsonb_typeof(vocab_cards) = 'array' AND jsonb_array_length(vocab_cards) > 0) OR
        (type = 'multiple_choice' AND jsonb_typeof(questions)   = 'array' AND jsonb_array_length(questions) > 0) OR
        (type = 'vocab_context'   AND jsonb_typeof(keywords)    = 'array' AND jsonb_array_length(keywords) > 0) OR
        (type = 'rewrite_vocab'   AND jsonb_typeof(keywords)    = 'array' AND jsonb_array_length(keywords) > 0) OR
        (type = 'dictation'       AND ((jsonb_typeof(sentences) = 'array' AND jsonb_array_length(sentences) > 0) OR NULLIF(trim(passage), '') IS NOT NULL)) OR
        (type = 'shadowing'       AND ((jsonb_typeof(sentences) = 'array' AND jsonb_array_length(sentences) > 0) OR NULLIF(trim(passage), '') IS NOT NULL)) OR
        (type = 'grammar'         AND (NULLIF(trim(pdf_url), '') IS NOT NULL OR NULLIF(trim(passage), '') IS NOT NULL)) OR
        (type = 'repetition'      AND ((jsonb_typeof(vocab_cards) = 'array' AND jsonb_array_length(vocab_cards) > 0) OR (jsonb_typeof(keywords) = 'array' AND jsonb_array_length(keywords) > 0) OR NULLIF(trim(passage), '') IS NOT NULL))
    ),
    CONSTRAINT chk_sr_date_consistency CHECK (
        sr_review_date IS NULL OR type = 'repetition'
    )
);

CREATE INDEX idx_assignments_type_hidden_created ON assignments (type, is_hidden, created_at DESC);
CREATE INDEX idx_assignments_created_at ON assignments (created_at DESC);
CREATE UNIQUE INDEX uq_assignments_sr_review_date ON assignments (sr_review_date) WHERE sr_review_date IS NOT NULL;
CREATE INDEX idx_assignments_source_dictation ON assignments (source_dictation_id) WHERE source_dictation_id IS NOT NULL;
CREATE INDEX idx_assignments_linked_assignment ON assignments (linked_assignment_id) WHERE linked_assignment_id IS NOT NULL;
CREATE INDEX idx_assignments_vocab_cards_gin ON assignments USING GIN (vocab_cards jsonb_path_ops);
CREATE INDEX idx_assignments_keywords_gin ON assignments USING GIN (keywords jsonb_path_ops);

CREATE TABLE submissions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id       VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id          UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    score               INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    vocab_answers       JSONB NULL,
    quiz_answers        JSONB NULL,
    rewrite_answers     JSONB NULL,
    dictation_results   JSONB NULL,
    shadowing_results   JSONB NULL,
    details             JSONB NULL,
    feedback            TEXT NULL,
    duration_ms         INTEGER NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
    is_teacher_synced   BOOLEAN NOT NULL DEFAULT FALSE,
    submitted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_submissions_assignment_student UNIQUE (assignment_id, student_id)
);

CREATE INDEX idx_submissions_assignment_id ON submissions (assignment_id);
CREATE INDEX idx_submissions_student_submitted ON submissions (student_id, submitted_at DESC);
CREATE INDEX idx_submissions_submitted_at ON submissions (submitted_at DESC);

CREATE TABLE daily_trackings (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id          UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    category            VARCHAR(32) NOT NULL CHECK (
                            category IN ('Vocabulary', 'Dictation', 'Grammar', 'Reading', 'Listening')
                        ),
    score               INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    evidence_media_id   UUID NULL REFERENCES media_files(id) ON DELETE SET NULL,
    tracked_date        DATE NOT NULL,
    submitted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_daily_trackings_student_date ON daily_trackings (student_id, tracked_date DESC);
CREATE INDEX idx_daily_trackings_student_submitted ON daily_trackings (student_id, submitted_at DESC);
CREATE INDEX idx_daily_trackings_category_date ON daily_trackings (category, tracked_date DESC);

CREATE TABLE vocab_cards (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    word            TEXT NOT NULL CHECK (char_length(trim(word)) > 0 AND position(',' IN word) = 0),
    phonetic        TEXT NULL,
    synonyms        JSONB NOT NULL DEFAULT '[]'::jsonb,
    meaning         TEXT NOT NULL DEFAULT '',
    example         TEXT NOT NULL DEFAULT '',
    audio_media_id  UUID NULL REFERENCES media_files(id) ON DELETE SET NULL,
    audio_url       TEXT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_vocab_cards_word_lower ON vocab_cards (LOWER(TRIM(word)));

CREATE TABLE vocab_progress (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id          UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    word_id             UUID NOT NULL REFERENCES vocab_cards(id) ON DELETE CASCADE,
    stage               SMALLINT NOT NULL DEFAULT 0 CHECK (stage BETWEEN 0 AND 5),
    interval_days       INTEGER NOT NULL DEFAULT 0 CHECK (interval_days >= 0),
    next_review_date    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    repetitions         INTEGER NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
    last_reviewed       TIMESTAMPTZ NULL,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_vocab_progress_student_word UNIQUE (student_id, word_id)
);

CREATE INDEX idx_vocab_progress_student_next_review ON vocab_progress (student_id, next_review_date);
CREATE INDEX idx_vocab_progress_student_stage ON vocab_progress (student_id, stage);

CREATE TABLE badges (
    id                  VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title               TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
    icon                VARCHAR(64) NOT NULL,
    color               VARCHAR(32) NOT NULL,
    condition_type      VARCHAR(32) NOT NULL CHECK (
                            condition_type IN (
                                'STREAK',
                                'TOTAL_SCORE',
                                'SUBMIT_COUNT',
                                'NIGHT_OWL',
                                'EARLY_BIRD',
                                'PERFECT_SCORE',
                                'TOTAL_TIME',
                                'FAST_SUBMISSION'
                            )
                        ),
    condition_target    VARCHAR(64) NOT NULL DEFAULT '',
    condition_value     INTEGER NOT NULL DEFAULT 0 CHECK (condition_value >= 0),
    description         TEXT NOT NULL DEFAULT '',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE student_badges (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    badge_id    VARCHAR(64) NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    earned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_student_badges_pair UNIQUE (student_id, badge_id)
);

CREATE INDEX idx_student_badges_student ON student_badges (student_id);

CREATE TABLE ghost_pace_configs (
    id                  SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    min_sec_per_word    INTEGER NOT NULL DEFAULT 8 CHECK (min_sec_per_word >= 5),
    max_sec_per_word    INTEGER NOT NULL DEFAULT 15,
    seed_modifier       INTEGER NOT NULL DEFAULT 0,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_ghost_pace_range CHECK (max_sec_per_word > min_sec_per_word)
);

CREATE TABLE peer_encouragements (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    to_student_id   UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assignment_id   VARCHAR(64) NULL REFERENCES assignments(id) ON DELETE SET NULL,
    type            VARCHAR(16) NOT NULL CHECK (type IN ('clap', 'fire')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_peer_not_self CHECK (from_student_id <> to_student_id)
);

CREATE INDEX idx_peer_encouragements_to_created ON peer_encouragements (to_student_id, created_at DESC);
CREATE INDEX idx_peer_encouragements_assignment ON peer_encouragements (assignment_id) WHERE assignment_id IS NOT NULL;
