-- V11__hero_pixel_style.sql
-- Teacher switch: which pixel art every student sees for heroes ('new' chibi sheets or 'old' built-in sprites).
ALTER TABLE ghost_pace_configs
    ADD COLUMN IF NOT EXISTS pixel_style VARCHAR(8) NOT NULL DEFAULT 'new';
