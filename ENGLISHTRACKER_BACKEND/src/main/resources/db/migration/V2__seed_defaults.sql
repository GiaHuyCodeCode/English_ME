-- V2__seed_defaults.sql
-- Seed singleton Ghost Pace Config and starter Badges (users & students are seeded with BCrypt hashes by DatabaseSeeder)

INSERT INTO ghost_pace_configs (id, min_sec_per_word, max_sec_per_word, seed_modifier)
VALUES (1, 8, 15, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO badges (id, title, icon, color, condition_type, condition_target, condition_value, description)
VALUES
    ('badge-streak-3',  'Khởi Động 3 Ngày',  'Flame',    '#F59E0B', 'STREAK',          '', 3,   'Duy trì chuỗi học tập 3 ngày liên tiếp'),
    ('badge-streak-7',  'Chiến Binh Tuần',   'Trophy',   '#EF4444', 'STREAK',          '', 7,   'Duy trì chuỗi học tập 7 ngày liên tiếp'),
    ('badge-perfect-1', 'Điểm Tuyệt Đối',    'Sparkles', '#10B981', 'PERFECT_SCORE',   '', 1,   'Đạt 100 điểm ở ít nhất 1 bài tập'),
    ('badge-submit-10', 'Chăm Chỉ (10 Bài)', 'Award',    '#3B82F6', 'SUBMIT_COUNT',    '', 10,  'Hoàn thành 10 bài tập hoặc tracking'),
    ('badge-early-bird','Chim Sớm',          'Sun',      '#F59E0B', 'EARLY_BIRD',      '', 1,   'Học bài trong khung giờ 04:00 - 07:59 (UTC+7)'),
    ('badge-night-owl', 'Cú Đêm Cần Mẫn',    'Moon',     '#8B5CF6', 'NIGHT_OWL',       '', 1,   'Học bài trong khung giờ 22:00 - 04:59 (UTC+7)'),
    ('badge-fast-sub',  'Tốc Độ Ánh Sáng',   'Zap',      '#EC4899', 'FAST_SUBMISSION', '', 120, 'Hoàn thành bài tập đạt >= 80 điểm trong <= 120 giây')
ON CONFLICT (id) DO NOTHING;
