-- Finishing every assignment on the quest board earns one free Thường bag.
ALTER TABLE gacha_state ADD COLUMN free_thuong INTEGER NOT NULL DEFAULT 0 CHECK (free_thuong >= 0);
-- One row per board the student has been paid for (the key names the exact set of assignments), so it pays once.
CREATE TABLE board_rewards (
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    board_key VARCHAR(64) NOT NULL,
    PRIMARY KEY (student_id, board_key)
);
