-- V13__gacha.sql
-- Túi Mê: hero cards, coin ledger, bag openings and the per-student gacha state.
-- Every table is keyed by a natural unique constraint so retried requests are idempotent.

CREATE TABLE hero_cards (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    hero_id VARCHAR(64) NOT NULL,
    star SMALLINT NOT NULL DEFAULT 1 CHECK (star BETWEEN 1 AND 4),
    mp INTEGER NOT NULL DEFAULT 0 CHECK (mp >= 0),
    acquired_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, hero_id)
);

-- Append-only: a row is never updated. ref_key makes every credit or debit apply once.
CREATE TABLE coin_ledger (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    delta INTEGER NOT NULL CHECK (delta <> 0),
    reason VARCHAR(40) NOT NULL,
    ref_key VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, ref_key)
);
CREATE INDEX coin_ledger_student_idx ON coin_ledger (student_id, created_at);

CREATE TABLE gacha_state (
    student_id UUID PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
    pity INTEGER NOT NULL DEFAULT 0 CHECK (pity >= 0),
    pity_scope VARCHAR(80),
    bags_day DATE,
    bags_today INTEGER NOT NULL DEFAULT 0 CHECK (bags_today >= 0),
    starter_left INTEGER NOT NULL DEFAULT 4 CHECK (starter_left BETWEEN 0 AND 4),
    free_kham_pha INTEGER NOT NULL DEFAULT 0 CHECK (free_kham_pha >= 0),
    goal_day DATE,
    goal_words INTEGER NOT NULL DEFAULT 0 CHECK (goal_words >= 0),
    goal_claimed BOOLEAN NOT NULL DEFAULT FALSE,
    goal_streak INTEGER NOT NULL DEFAULT 0 CHECK (goal_streak >= 0),
    goal_last_day DATE,
    gifts_day DATE,
    gifts_today INTEGER NOT NULL DEFAULT 0 CHECK (gifts_today >= 0),
    play_style TEXT
);

CREATE TABLE gacha_openings (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    bag_kind VARCHAR(12) NOT NULL,
    scope_type VARCHAR(8) NOT NULL,
    scope_id VARCHAR(64) NOT NULL,
    hero_id VARCHAR(64) NOT NULL,
    is_new BOOLEAN NOT NULL,
    mp_gained INTEGER NOT NULL DEFAULT 0,
    star_before SMALLINT NOT NULL,
    star_after SMALLINT NOT NULL,
    pity_before INTEGER NOT NULL,
    pity_after INTEGER NOT NULL,
    coins_after INTEGER NOT NULL,
    idempotency_key VARCHAR(80) NOT NULL,
    acked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, idempotency_key)
);
CREATE INDEX gacha_openings_pending_idx ON gacha_openings (student_id) WHERE NOT acked;

CREATE TABLE practice_attempts (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    lesson_id VARCHAR(64) NOT NULL,
    day DATE NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    UNIQUE (student_id, lesson_id, day)
);

-- One row per finished battle that has been paid, so finishing a session twice never pays twice.
CREATE TABLE rewarded_sessions (
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    session_id UUID NOT NULL,
    coins INTEGER NOT NULL DEFAULT 0,
    attempt_no INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (student_id, session_id)
);

CREATE TABLE mastery_words (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    hero_id VARCHAR(64) NOT NULL,
    word_id VARCHAR(64) NOT NULL,
    day DATE NOT NULL,
    UNIQUE (student_id, hero_id, word_id, day)
);

CREATE TABLE gacha_config (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    anime_enabled TEXT NOT NULL DEFAULT '[]',
    fact_mode VARCHAR(2) NOT NULL DEFAULT 'BI' CHECK (fact_mode IN ('EN', 'BI')),
    weekly_school VARCHAR(32),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO gacha_config (id) VALUES (1);
