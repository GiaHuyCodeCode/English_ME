-- Teacher setting: how the word-typing screen moves to the next word after a right answer.
-- 'normal' is what students already have; typing_advance_ms is only used by 'custom' (time from the right answer).
ALTER TABLE ghost_pace_configs
    ADD COLUMN IF NOT EXISTS typing_advance VARCHAR(8) NOT NULL DEFAULT 'normal'
        CHECK (typing_advance IN ('manual', 'slow', 'normal', 'fast', 'custom')),
    ADD COLUMN IF NOT EXISTS typing_advance_ms INTEGER NOT NULL DEFAULT 4000
        CHECK (typing_advance_ms BETWEEN 1000 AND 15000);
