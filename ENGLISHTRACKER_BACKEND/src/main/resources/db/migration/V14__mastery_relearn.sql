-- Re-learning a word earns mastery again (up to 3 credits per word, hero and day), each later one for less.
ALTER TABLE mastery_words ADD COLUMN credits SMALLINT NOT NULL DEFAULT 1;
-- Credits worth a part of a point are carried here, in quarters of a mastery point (0..3), until they add up to one.
ALTER TABLE hero_cards ADD COLUMN mp_quarters SMALLINT NOT NULL DEFAULT 0;
