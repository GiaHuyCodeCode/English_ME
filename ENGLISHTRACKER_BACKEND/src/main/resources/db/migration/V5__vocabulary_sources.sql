ALTER TABLE vocab_cards ADD COLUMN sources jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Historical rows may also have been imported directly, so keep a reviewable fallback.
UPDATE vocab_cards
SET sources = jsonb_build_object('legacy', jsonb_build_object(
    'word', word, 'phonetic', phonetic, 'synonyms', synonyms,
    'meaning', meaning, 'example', example, 'audioUrl', audio_url));

WITH assignment_sources AS (
    SELECT DISTINCT ON (a.id, lower(trim(entry.value->>'word')))
           a.id, lower(trim(entry.value->>'word')) AS word, entry.value
    FROM assignments a
    CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.vocab_cards) = 'array'
        THEN a.vocab_cards ELSE '[]'::jsonb END) WITH ORDINALITY AS entry(value, ord)
    WHERE a.type IN ('vocabulary', 'repetition') AND a.id NOT LIKE 'daily-review-%' AND entry.value->>'word' IS NOT NULL
    ORDER BY a.id, lower(trim(entry.value->>'word')), entry.ord DESC
), origins_by_word AS (
    SELECT word, jsonb_object_agg('assignment:' || id, value) AS sources
    FROM assignment_sources
    GROUP BY word
)
UPDATE vocab_cards c
SET sources = c.sources || origins.sources
FROM origins_by_word origins
WHERE lower(trim(c.word)) = origins.word;

CREATE TABLE vocab_review_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    word_id uuid NOT NULL REFERENCES vocab_cards(id) ON DELETE CASCADE,
    assignment_id varchar(64) REFERENCES assignments(id) ON DELETE CASCADE,
    reviewed_at timestamptz NOT NULL,
    rating text,
    stage smallint,
    interval_days integer,
    repetitions integer,
    next_review_date timestamptz
);

CREATE INDEX idx_vocab_review_events_student ON vocab_review_events (student_id, reviewed_at);
CREATE INDEX idx_vocab_review_events_assignment ON vocab_review_events (assignment_id);
