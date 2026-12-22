-- SRS mode belongs to the student, not to the whole class: students who existed before personal mode keep the class
-- schedule (class daily reviews as always); a student created with the personal option follows their own schedule.
ALTER TABLE students
    ADD COLUMN IF NOT EXISTS srs_mode VARCHAR(16) NOT NULL DEFAULT 'class'
        CHECK (srs_mode IN ('class', 'personal'));

-- Students who already received catch-up lessons were onboarded in personal mode: keep them there.
UPDATE students SET srs_mode = 'personal'
 WHERE id IN (SELECT DISTINCT student_id FROM student_catchup);
