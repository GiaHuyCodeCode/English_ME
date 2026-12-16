-- V16__student_onboarding.sql
-- Lưu trạng thái Onboarding Tutorial & hướng dẫn đã tắt theo từng học viên (1:1 với students).

CREATE TABLE student_onboarding (
    student_id UUID PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
    onboarding_version INTEGER NOT NULL DEFAULT 1 CHECK (onboarding_version >= 1),
    lobby_tour_completed BOOLEAN NOT NULL DEFAULT FALSE,
    lobby_tour_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
    sandbox_completed BOOLEAN NOT NULL DEFAULT FALSE,
    sandbox_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
    dismissed_guides TEXT NOT NULL DEFAULT '[]',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
