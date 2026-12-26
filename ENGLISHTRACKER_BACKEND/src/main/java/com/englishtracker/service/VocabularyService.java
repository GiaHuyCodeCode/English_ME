package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.entity.VocabularyReviewSession;
import com.englishtracker.entity.VocabularyReviewSession.Baseline;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabCardRepository;
import com.englishtracker.repository.VocabProgressRepository;
import com.englishtracker.repository.VocabularyReviewSessionRepository;
import jakarta.persistence.EntityManager;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class VocabularyService {
    public static final int[] STAGE_INTERVALS = {1, 3, 7, 14, 30};
    /** Marks a stored direct rating made under the current rules; older rows keep their old meaning on replay. */
    private static final String RULES_PREFIX = "v2:";
    private static final String IMPORT_SOURCE_PREFIX = "independent:";
    private static final String INVALIDATED_WORDS = "invalidatedVocabularyWords";

    private final VocabCardRepository vocabCardRepository;
    private final VocabProgressRepository vocabProgressRepository;
    private final StudentRepository studentRepository;
    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final VocabularyReviewSessionRepository sessionRepository;

    private final JdbcTemplate jdbc;
    private final EntityManager persistence;

    /**
     * The moment a submission counts as a review. A submission made while the class was in personal SRS mode
     * carries its real hand-in time (completedAt); any other keeps its class-calendar time. The time is fixed when
     * the student submits, so flipping the teacher's switch later never re-times or double-counts old reviews.
     */
    static Instant reviewTime(SubmissionEntity submission) {
        return submission.getCompletedAt() != null ? submission.getCompletedAt() : submission.getSubmittedAt();
    }

    /**
     * A wrong answer on an older lesson, replayed after the student already learned the word elsewhere, must not
     * reset it: it counts as "hard" (same stage). Only for reviews anchored to a real hand-in time.
     */
    static String guardRating(String rating, int currentStage, boolean anchoredToRealTime) {
        if (!anchoredToRealTime || currentStage < 1) return rating;
        if ("again".equals(rating)) return "hard";
        // A forgotten word keeps its stage here too, but still comes back tomorrow.
        return "lapse".equals(rating) ? "recheck" : rating;
    }

    public VocabularyService(
            VocabCardRepository vocabCardRepository,
            VocabProgressRepository vocabProgressRepository,
            StudentRepository studentRepository,
            SubmissionRepository submissionRepository,
            AssignmentRepository assignmentRepository, VocabularyReviewSessionRepository sessionRepository,
            JdbcTemplate jdbc, EntityManager persistence
    ) {
        this.vocabCardRepository = vocabCardRepository;
        this.vocabProgressRepository = vocabProgressRepository;
        this.studentRepository = studentRepository;
        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
        this.sessionRepository = sessionRepository;
        this.jdbc = jdbc;
        this.persistence = persistence;
    }

    public List<VocabCardDto> listCards(String search) {
        return filterAndMapCards(vocabCardRepository.findAllByOrderByCreatedAtAsc(), search);
    }

    public List<VocabCardDto> listVisibleCardsForStudent() {
        return listVisibleCardsForStudent(null);
    }

    public List<VocabCardDto> listVisibleCardsForStudent(String search) {
        Instant cutoff = DateTimeUtils.todayVn().plusDays(1).atStartOfDay(DateTimeUtils.ZONE_VN).toInstant();
        return filterAndMapCards(vocabCardRepository.findAllVisibleBefore(cutoff), search);
    }

    private List<VocabCardDto> filterAndMapCards(List<VocabCardEntity> cards, String search) {
        if (search == null || search.isBlank()) {
            return cards.stream().map(this::toCardDto).toList();
        }
        String q = search.trim().toLowerCase();
        return cards.stream()
                .filter(c -> c.getWord().toLowerCase().contains(q)
                        || c.getMeaning().toLowerCase().contains(q))
                .map(this::toCardDto)
                .toList();
    }

    void lockCatalog() {
        jdbc.execute("SELECT pg_advisory_xact_lock(581044230)");
    }

    @Transactional
    public void deleteCard(UUID cardId) {
        lockCatalog();
        vocabCardRepository.findById(cardId).ifPresent(card -> {
            if (card.getSources().keySet().stream().anyMatch(key -> key.startsWith("assignment:"))) {
                throw new ApiException(HttpStatus.CONFLICT, "CARD_IN_USE", "Remove the card from its vocabulary assignments first.");
            }
            Map<UUID, Set<UUID>> affected = new HashMap<>();
            invalidateCard(card, affected);
            rebuildAffected(affected);
        });
    }

    List<Map<String, Object>> previewLegacyCards(List<UUID> ids) {
        List<Map<String, Object>> impact = new ArrayList<>();
        for (UUID id : ids) {
            List<Map<String, Object>> rows = jdbc.queryForList("""
                    SELECT c.id AS "cardId", c.word, CAST(c.sources AS text) AS sources,
                        (c.sources - 'legacy' <> '{}'::jsonb OR EXISTS (
                            SELECT 1 FROM assignments a
                            CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.vocab_cards) = 'array'
                                THEN a.vocab_cards ELSE '[]'::jsonb END) item
                            WHERE a.type IN ('vocabulary', 'repetition') AND a.id NOT LIKE 'daily-review-%'
                                AND lower(trim(item->>'word')) = lower(trim(c.word))
                        )) AS shared,
                        jsonb_exists(c.sources, 'legacy') AS legacy,
                        (SELECT count(*) FROM vocab_progress p WHERE p.word_id = c.id) AS "progressRows",
                        (SELECT count(*) FROM vocab_review_events e WHERE e.word_id = c.id) AS "eventRows",
                        (SELECT count(*) FROM vocabulary_review_sessions s WHERE s.cards @>
                            jsonb_build_array(jsonb_build_object('id', c.id::text))) AS "sessionRows"
                    FROM vocab_cards c WHERE c.id = ?
                    """, id);
            if (rows.isEmpty()) impact.add(Map.of("cardId", id, "eligible", false));
            else {
                Map<String, Object> row = rows.get(0);
                row.put("eligible", Boolean.TRUE.equals(row.get("legacy")) && !Boolean.TRUE.equals(row.get("shared")));
                row.put("reviewIds", publishedReviewIds(String.valueOf(row.get("word"))));
                impact.add(row);
            }
        }
        return impact;
    }

    List<String> publishedReviewIds(String word) {
        return jdbc.queryForList("""
                SELECT id FROM assignments a WHERE a.type = 'repetition' AND a.id LIKE 'daily-review-%'
                AND EXISTS (SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.vocab_cards) = 'array'
                    THEN a.vocab_cards ELSE '[]'::jsonb END) item
                    WHERE lower(trim(item->>'word')) = lower(trim(?)))
                ORDER BY id
                """, String.class, word);
    }

    void purgeLegacyCard(UUID id, Map<UUID, Set<UUID>> affected) {
        VocabCardEntity card = vocabCardRepository.findById(id)
                .filter(item -> item.getSources().keySet().equals(Set.of("legacy")))
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "CARD_IN_USE",
                        "Cleanup requires an existing legacy card without another source: " + id));
        invalidateCard(card, affected);
    }

    @Transactional
    public Map<String, Object> syncVocabList(List<VocabCardDto> cards) {
        UUID batchId = UUID.randomUUID();
        if (cards != null) {
            lockCatalog();
            Instant importedAt = Instant.now();
            for (VocabCardDto dto : cards) {
                if (dto == null) continue;
                putIndependentCard(batchId, importedAt, dto, dto.createdAt());
            }
        }
        List<VocabCardDto> catalog = listCards(null);
        return Map.of("batchId", batchId, "upsertedCount", catalog.size(), "cards", catalog);
    }

    private VocabCardEntity putIndependentCard(UUID batchId, Instant importedAt, VocabCardDto dto, Instant createdAt) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("importedAt", importedAt.toString());
        data.put("word", dto.word());
        data.put("phonetic", dto.phonetic());
        data.put("synonyms", dto.synonyms());
        data.put("meaning", dto.meaning());
        data.put("example", dto.example());
        data.put("audioUrl", dto.audioUrl());
        if (dto.detail() != null) data.put("detail", dto.detail());
        return putSource(IMPORT_SOURCE_PREFIX + batchId, data, createdAt);
    }

    /** Words with a comma are left out: the CHECK on vocab_cards.word refuses them. The teacher's form says so. */
    Map<String, Map<String, Object>> cardsByWord(List<Map<String, Object>> cards) {
        Map<String, Map<String, Object>> result = new LinkedHashMap<>();
        if (cards == null) return result;
        for (Map<String, Object> card : cards) {
            if (card == null || !(card.get("word") instanceof String word)
                    || word.isBlank() || word.contains(",")) continue;
            result.put(word.trim().toLowerCase(Locale.ROOT), card);
        }
        return result;
    }

    void replaceAssignmentSources(String id, List<Map<String, Object>> previous, List<Map<String, Object>> current,
                                  Instant createdAt, Map<UUID, Set<UUID>> affected, Map<String, Integer> counts) {
        String source = "assignment:" + id;
        Map<String, Map<String, Object>> next = cardsByWord(current);
        for (String word : cardsByWord(previous).keySet()) {
            if (next.containsKey(word)) continue;
            vocabCardRepository.findByWordIgnoreCase(word).ifPresent(card -> {
                if (card.getSources().remove(source) == null) return;
                if (card.getSources().isEmpty()) {
                    invalidateCard(card, affected);
                    counts.merge("deletedCards", 1, Integer::sum);
                } else {
                    restoreCard(card);
                    counts.merge("retainedCards", 1, Integer::sum);
                }
            });
        }
        for (Map<String, Object> data : next.values()) {
            putSource(source, data, createdAt);
        }
    }

    private VocabCardEntity putSource(String source, Map<String, Object> data, Instant fallbackCreatedAt) {
        String word = data.get("word") instanceof String value ? value.trim() : "";
        if (word.isEmpty() || word.contains(",")) return null;
        VocabCardEntity card = vocabCardRepository.findByWordIgnoreCase(word).orElseGet(VocabCardEntity::new);
        if (card.getId() == null) {
            if (data.get("createdAt") instanceof String date) card.setCreatedAt(DateTimeUtils.parseCustomDate(date));
            else if (fallbackCreatedAt != null) card.setCreatedAt(fallbackCreatedAt);
        }
        card.getSources().put(source, new LinkedHashMap<>(data));
        restoreCard(card);
        return vocabCardRepository.save(card);
    }

    private void restoreCard(VocabCardEntity card) {
        var sources = card.getSources();
        // Prefer explicit imports and confirmed assignments over the historical snapshot.
        Map<String, Object> data = sources.keySet().stream()
                .filter(key -> key.startsWith(IMPORT_SOURCE_PREFIX))
                .max(Comparator.<String, Instant>comparing(key -> Instant.parse((String) sources.get(key).get("importedAt")))
                        .thenComparing(Comparator.naturalOrder()))
                .map(sources::get).orElseGet(() -> sources.get("independent"));
        if (data == null) data = sources.keySet().stream()
                .filter(key -> key.startsWith("assignment:")).sorted()
                .findFirst().map(sources::get).orElseGet(() -> sources.get("legacy"));
        card.setWord(String.valueOf(data.get("word")).trim());
        card.setPhonetic(Objects.toString(data.get("phonetic"), null));
        card.setSynonyms(extractStringList(data.get("synonyms")));
        card.setMeaning(Objects.toString(data.get("meaning"), ""));
        card.setExample(Objects.toString(data.get("example"), ""));
        card.setAudioUrl(Objects.toString(data.get("audioUrl"), null));
        card.setDetail(VocabCardFormat.detail(data));
    }

    private void invalidateCard(VocabCardEntity card, Map<UUID, Set<UUID>> affected) {
        persistence.flush();
        invalidateSessions("session.cards @> jsonb_build_array(jsonb_build_object('id', cast(? as text)))",
                card.getId(), affected);
        vocabCardRepository.delete(card);
    }

    void invalidateAssignment(String assignmentId, boolean removed, List<Map<String, Object>> previousDeck,
                              List<Map<String, Object>> nextDeck, Map<UUID, Set<UUID>> affected) {
        persistence.flush();
        invalidateSessions("? IN (session.assignment_id, session.race_assignment_id)", assignmentId, affected);
        Set<String> previousWords = cardsByWord(previousDeck).keySet();
        Set<String> removedWords = new HashSet<>(previousWords);
        removedWords.removeAll(cardsByWord(nextDeck).keySet());
        for (SubmissionEntity submission : submissionRepository.findByAssignmentIdWithRefs(assignmentId)) {
            if (submission.isTeacherSynced() || removed) {
                Set<String> words = new HashSet<>(cardsByWord(submission.getVocabAnswers()).keySet());
                if (submission.getDetails() != null && submission.getDetails().containsKey("syncedPhase")) {
                    words.addAll(previousWords);
                }
                markAffected(submission, words, affected);
                if (!removed) submissionRepository.delete(submission);
            } else {
                Set<String> words = new HashSet<>(cardsByWord(submission.getVocabAnswers()).keySet());
                words.retainAll(removedWords);
                markAffected(submission, words, affected);
                Map<String, Object> details = new LinkedHashMap<>(submission.getDetails() == null ? Map.of() : submission.getDetails());
                if (!words.isEmpty()) {
                    words.addAll(extractStringList(details.get(INVALIDATED_WORDS)));
                    details.put(INVALIDATED_WORDS, words.stream().sorted().toList());
                }
                details.put("vocabularyInvalidated", true);
                submission.setDetails(details);
            }
        }
        jdbc.query("""
                SELECT student_id, word_id FROM vocab_review_events WHERE assignment_id = ?
                """, rs -> {
            affected.computeIfAbsent(rs.getObject(1, UUID.class), id -> new HashSet<>()).add(rs.getObject(2, UUID.class));
        }, assignmentId);
        jdbc.update("DELETE FROM vocab_review_events WHERE assignment_id = ?", assignmentId);
    }

    private void markAffected(SubmissionEntity submission, Set<String> words, Map<UUID, Set<UUID>> affected) {
        for (String word : words) {
            vocabCardRepository.findByWordIgnoreCase(word).ifPresent(card -> affected
                    .computeIfAbsent(submission.getStudent().getId(), id -> new HashSet<>()).add(card.getId()));
        }
    }

    private void invalidateSessions(String condition, Object value, Map<UUID, Set<UUID>> affected) {
        // Conditions are fixed at call sites. Match card IDs to prevent cross-source cleanup by display text.
        String query = """
                WITH invalidated AS (
                    DELETE FROM vocabulary_review_sessions session WHERE %s
                    RETURNING student_id, assignment_id, cards, completed_at
                )
                SELECT student_id, (card->>'id')::uuid FROM invalidated
                CROSS JOIN LATERAL jsonb_array_elements(cards) card
                WHERE assignment_id IS NULL AND completed_at IS NOT NULL
                """.formatted(condition);
        jdbc.query(query, rs -> {
            affected.computeIfAbsent(rs.getObject(1, UUID.class), id -> new HashSet<>()).add(rs.getObject(2, UUID.class));
        }, value);
    }

    void rebuildAffected(Map<UUID, Set<UUID>> affected) {
        if (affected.isEmpty()) return;
        persistence.flush();
        affected.forEach((student, words) -> rebuildProgress(lockStudent(student), words));
    }

    void recordCheckpoint(VocabProgressEntity progress, String assignmentId) {
        jdbc.update("""
                INSERT INTO vocab_review_events (student_id, word_id, assignment_id, reviewed_at,
                    stage, interval_days, repetitions, next_review_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, progress.getStudent().getId(), progress.getWord().getId(), assignmentId,
                Timestamp.from(progress.getLastReviewed()), progress.getStage(), progress.getIntervalDays(),
                progress.getRepetitions(), Timestamp.from(progress.getNextReviewDate()));
    }

    public List<VocabProgressDto> listProgress(UUID studentId) {
        List<VocabProgressEntity> list = studentId != null
                ? vocabProgressRepository.findByStudentIdWithRefs(studentId)
                : vocabProgressRepository.findAllWithRefs();
        return list.stream().map(this::toProgressDto).toList();
    }

    @Transactional
    public VocabProgressDto reviewWord(UUID studentId, UUID wordId, String rating) {
        lockCatalog();
        StudentEntity student = lockStudent(studentId);
        VocabCardEntity card = vocabCardRepository.findById(wordId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy thẻ từ vựng."));

        VocabProgressEntity vp = vocabProgressRepository.findByStudentIdAndWordId(studentId, wordId)
                .orElseGet(() -> {
                    VocabProgressEntity created = new VocabProgressEntity();
                    created.setStudent(student);
                    created.setWord(card);
                    created.setStage((short) 0);
                    created.setIntervalDays(0);
                    created.setRepetitions(0);
                    return created;
                });

        applyRating(vp, rating, Instant.now(), true);
        jdbc.update("INSERT INTO vocab_review_events (student_id, word_id, reviewed_at, rating) VALUES (?, ?, ?, ?)",
                studentId, wordId, Timestamp.from(vp.getLastReviewed()), RULES_PREFIX + (rating == null ? "good" : rating));
        return toProgressDto(vocabProgressRepository.save(vp));
    }

    StudentEntity lockStudent(UUID studentId) {
        return studentRepository.findByIdForVocabularyUpdate(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Student was not found."));
    }

    /** {@code currentRules}: false only when replaying history recorded before early successes stopped counting. */
    private void applyRating(VocabProgressEntity vp, String rating, Instant now, boolean currentRules) {
        String normRating = rating != null ? rating.trim().toLowerCase(Locale.ROOT) : "good";
        int prevStage = vp.getStage();
        int nextStage;
        int nextReps = vp.getRepetitions();

        if ("recheck".equals(normRating)) {
            vp.setLastReviewed(now);
            Instant tomorrow = now.plus(1, ChronoUnit.DAYS);
            if (vp.getNextReviewDate().isAfter(tomorrow)) {
                vp.setIntervalDays(1);
                vp.setNextReviewDate(tomorrow);
            }
            return;
        }

        // Recalling a word before its day proves little: the schedule waits for the due day. Forgetting always counts.
        if (currentRules && !"again".equals(normRating) && !"lapse".equals(normRating)
                && prevStage >= 1 && vp.getLastReviewed() != null
                && DateTimeUtils.toLocalDateVn(vp.getNextReviewDate()).isAfter(DateTimeUtils.toLocalDateVn(now))) {
            vp.setLastReviewed(now);
            return;
        }

        switch (normRating) {
            case "again" -> {
                nextStage = 1;
                nextReps = 0;
            }
            case "lapse" -> {
                nextStage = Math.max(1, prevStage - 2);
                nextReps = 0;
            }
            case "hard" -> {
                nextStage = Math.max(1, prevStage);
                nextReps++;
            }
            case "easy" -> {
                nextStage = Math.min(5, prevStage + 2);
                nextReps++;
            }
            default -> {
                nextStage = Math.min(5, prevStage + 1);
                nextReps++;
            }
        }

        int interval = "lapse".equals(normRating) ? 1 : STAGE_INTERVALS[Math.max(0, Math.min(4, nextStage - 1))];
        vp.setStage((short) nextStage);
        vp.setIntervalDays(interval);
        vp.setRepetitions(nextReps);
        vp.setLastReviewed(now);
        vp.setNextReviewDate(now.plus(interval, ChronoUnit.DAYS));
    }

    @Transactional
    public Map<String, Object> importExternal(UUID studentId, ImportExternalVocabRequest req) {
        lockCatalog();
        StudentEntity student = lockStudent(studentId);
        UUID batchId = UUID.randomUUID();
        Instant importedAt = Instant.now();

        int stage = req.stage() != null ? Math.max(1, Math.min(5, req.stage())) : 1;
        int reps = req.repetitions() != null ? Math.max(0, req.repetitions()) : stage;
        int interval = STAGE_INTERVALS[stage - 1];
        Instant createdAt = DateTimeUtils.parseCustomDate(req.creationDate());
        Instant nextReview = createdAt.plus(interval, ChronoUnit.DAYS);

        int importedCards = 0;
        int updatedProgress = 0;
        if (req.cards() != null) {
            for (VocabCardDto c : req.cards()) {
                if (c == null || c.word() == null || c.word().isBlank() || c.word().contains(",")) continue;
                VocabCardEntity card = putIndependentCard(batchId, importedAt, c, createdAt);
                importedCards++;

                VocabProgressEntity vp = vocabProgressRepository.findByStudentIdAndWordId(studentId, card.getId())
                        .orElseGet(() -> {
                            VocabProgressEntity created = new VocabProgressEntity();
                            created.setStudent(student);
                            created.setWord(card);
                            return created;
                        });
                vp.setStage((short) stage);
                vp.setIntervalDays(interval);
                vp.setRepetitions(reps);
                vp.setLastReviewed(createdAt);
                vp.setNextReviewDate(nextReview);
                persistence.flush();
                recordCheckpoint(vp, null);
                vocabProgressRepository.save(vp);
                updatedProgress++;
            }
        }
        return Map.of("batchId", batchId, "importedCardsCount", importedCards, "updatedProgressCount", updatedProgress);
    }

    @Transactional
    public int recalculateForStudent(UUID studentId) {
        lockCatalog();
        StudentEntity student = lockStudent(studentId);
        return rebuildProgress(student, null);
    }

    private int rebuildProgress(StudentEntity student, Set<UUID> onlyWords) {
        UUID studentId = student.getId();
        Map<UUID, VocabProgressEntity> existing = new HashMap<>();
        vocabProgressRepository.findByStudentIdWithRefs(studentId)
                .stream().filter(item -> onlyWords == null || onlyWords.contains(item.getWord().getId()))
                .forEach(item -> existing.put(item.getWord().getId(), item));
        Map<UUID, VocabProgressEntity> map = new LinkedHashMap<>();
        for (ReviewEvent event : reviewHistory(studentId, null)) {
            if (onlyWords != null && !onlyWords.contains(event.card().getId())) continue;
            VocabProgressEntity item = map.computeIfAbsent(event.card().getId(),
                    id -> resetProgress(student, event.card(), existing.remove(id)));
            if (event.baseline() != null) {
                Baseline baseline = event.baseline();
                item.setStage((short) baseline.stage());
                item.setIntervalDays(baseline.interval());
                item.setRepetitions(baseline.repetitions());
                item.setLastReviewed(baseline.reviewedAt());
                item.setNextReviewDate(baseline.nextReviewDate());
            } else {
                applyRating(item, guardRating(event.rating(), item.getStage(), event.anchored()), event.at(),
                        event.currentRules());
            }
        }

        // Seed stage 0 for vocabulary assignment cards not yet reviewed (one card query, not one per word)
        Map<String, VocabCardEntity> cardsByWord = new HashMap<>();
        for (VocabCardEntity card : vocabCardRepository.findAllByOrderByCreatedAtAsc()) {
            cardsByWord.put(card.getWord().trim().toLowerCase(Locale.ROOT), card);
        }
        for (AssignmentEntity a : assignmentRepository.findByTypeOrderByCreatedAtDesc("vocabulary")) {
            if (a.getVocabCards() == null) continue;
            for (Map<String, Object> m : a.getVocabCards()) {
                Object wObj = m.get("word");
                if (wObj == null) continue;
                VocabCardEntity card = cardsByWord.get(String.valueOf(wObj).trim().toLowerCase(Locale.ROOT));
                if (card != null && (onlyWords == null || onlyWords.contains(card.getId()))) {
                    map.computeIfAbsent(card.getId(), id -> resetProgress(student, card, existing.remove(id)));
                }
            }
        }

        vocabProgressRepository.deleteAll(existing.values());
        vocabProgressRepository.saveAll(map.values());
        return map.size();
    }

    void recordSessionReviews(StudentEntity student, VocabularyReviewSession session) {
        Map<UUID, Instant> latest = new HashMap<>();
        reviewHistory(student.getId(), session.getId())
                .forEach(event -> latest.put(event.card().getId(), event.at()));
        Map<UUID, Baseline> baselines = new HashMap<>();
        // batch-load cards and progress once instead of 2 queries per answer
        Map<UUID, VocabCardEntity> cards = new HashMap<>();
        vocabCardRepository.findAllById(session.getAnswers().stream().map(SessionAnswerResult::cardId).filter(Objects::nonNull).toList())
                .forEach(card -> cards.put(card.getId(), card));
        Map<UUID, VocabProgressEntity> progress = new HashMap<>();
        vocabProgressRepository.findByStudentIdWithRefs(student.getId())
                .forEach(item -> progress.put(item.getWord().getId(), item));
        for (SessionAnswerResult answer : session.getAnswers()) {
            Optional.ofNullable(cards.get(answer.cardId())).ifPresent(card -> {
                VocabProgressEntity item = progress.computeIfAbsent(card.getId(),
                        id -> resetProgress(student, card, null));
                Instant reviewed = item.getLastReviewed();
                if (reviewed != null && !reviewed.equals(latest.get(card.getId()))) {
                    baselines.put(card.getId(), new Baseline(item.getStage(), item.getIntervalDays(),
                            item.getRepetitions(), reviewed, item.getNextReviewDate()));
                }
                applyRating(item, sessionRating(answer), session.getCompletedAt(), answer.srsRating() != null);
                vocabProgressRepository.save(item);
            });
        }
        session.setBaselines(baselines);
    }

    private record ReviewEvent(VocabCardEntity card, Instant at, UUID sourceId, String rating, Baseline baseline,
                               boolean anchored, boolean currentRules) {}

    private List<ReviewEvent> reviewHistory(UUID studentId, UUID excludedSession) {
        Map<String, VocabCardEntity> cardsByWord = new HashMap<>();
        Map<UUID, VocabCardEntity> cardsById = new HashMap<>();
        for (VocabCardEntity card : vocabCardRepository.findAllByOrderByCreatedAtAsc()) {
            cardsByWord.put(card.getWord().trim().toLowerCase(Locale.ROOT), card);
            cardsById.put(card.getId(), card);
        }
        List<ReviewEvent> events = new ArrayList<>();
        for (SubmissionEntity submission : submissionRepository.findByStudentIdWithRefs(studentId)) {
            if (!VocabularySessionService.isVocabulary(submission.getAssignment()) || submission.getVocabAnswers() == null) continue;
            Map<String, Object> details = submission.getDetails() == null ? Map.of() : submission.getDetails();
            Set<String> invalidated = new HashSet<>(extractStringList(details.get(INVALIDATED_WORDS)));
            boolean verified = details.containsKey("ghostSessionId");
            for (Map<String, Object> answer : submission.getVocabAnswers()) {
                if (answer == null || !(answer.get("word") instanceof String word)) continue;
                String normalized = word.trim().toLowerCase(Locale.ROOT);
                if (invalidated.contains(normalized)) continue;
                VocabCardEntity card = cardsByWord.get(normalized);
                if (card == null) continue;
                if (verified && answer.get("cardId") instanceof String id && !card.getId().toString().equals(id)) continue;
                boolean anchored = submission.getCompletedAt() != null;
                String rating = verified && answer.get("srsRating") instanceof String graded ? graded : null;
                boolean currentRules = rating != null;
                if (rating == null) {
                    rating = sessionRating(Boolean.TRUE.equals(answer.get("isCorrect")),
                            verified && Boolean.TRUE.equals(answer.get("corrected")));
                } else if (anchored && "again".equals(rating)) {
                    rating = "lapse"; // so guardRating still brings the word back tomorrow
                }
                events.add(new ReviewEvent(card, reviewTime(submission), submission.getId(), rating, null, anchored,
                        currentRules));
            }
        }
        for (VocabularyReviewSession session : sessionRepository.findByStudentIdAndAssignmentIdIsNullAndCompletedAtIsNotNull(studentId)) {
            if (session.getId().equals(excludedSession)) continue;
            for (SessionAnswerResult answer : session.getAnswers()) {
                VocabCardEntity card = cardsById.get(answer.cardId());
                if (card == null) continue;
                Baseline baseline = session.getBaselines() == null ? null : session.getBaselines().get(card.getId());
                if (baseline != null) {
                    events.add(new ReviewEvent(card, baseline.reviewedAt(), session.getId(), null, baseline, false, false));
                }
                events.add(new ReviewEvent(card, session.getCompletedAt(), session.getId(),
                        sessionRating(answer), null, false, answer.srsRating() != null));
            }
        }
        jdbc.query("SELECT * FROM vocab_review_events WHERE student_id = ?", rs -> {
            VocabCardEntity card = cardsById.get(rs.getObject("word_id", UUID.class));
            if (card == null) return;
            Instant at = rs.getTimestamp("reviewed_at").toInstant();
            String rating = rs.getString("rating");
            Baseline baseline = rating != null ? null : new Baseline(rs.getInt("stage"), rs.getInt("interval_days"),
                    rs.getInt("repetitions"), at, rs.getTimestamp("next_review_date").toInstant());
            boolean currentRules = rating != null && rating.startsWith(RULES_PREFIX);
            if (currentRules) rating = rating.substring(RULES_PREFIX.length());
            events.add(new ReviewEvent(card, at, rs.getObject("id", UUID.class), rating, baseline, false,
                    currentRules));
        }, studentId);
        events.sort(Comparator.comparing(ReviewEvent::at).thenComparing(ReviewEvent::sourceId));
        return events;
    }

    private String sessionRating(SessionAnswerResult answer) {
        return answer.srsRating() != null ? answer.srsRating() : sessionRating(answer.isCorrect(), answer.corrected());
    }

    private String sessionRating(boolean firstCorrect, boolean corrected) {
        if (firstCorrect) return "good";
        return corrected ? "hard" : "again";
    }

    private VocabProgressEntity resetProgress(StudentEntity student, VocabCardEntity card, VocabProgressEntity existing) {
        VocabProgressEntity item = existing != null ? existing : new VocabProgressEntity();
        item.setStudent(student);
        item.setWord(card);
        item.setStage((short) 0);
        item.setIntervalDays(0);
        item.setRepetitions(0);
        item.setLastReviewed(null);
        item.setNextReviewDate(Instant.now());
        return item;
    }

    @SuppressWarnings("unchecked")
    private List<String> extractStringList(Object raw) {
        if (raw instanceof List<?> list) {
            return list.stream().filter(Objects::nonNull).map(String::valueOf).toList();
        }
        return new ArrayList<>();
    }

    public VocabCardDto toCardDto(VocabCardEntity e) {
        return new VocabCardDto(
                e.getId(),
                e.getWord(),
                e.getPhonetic(),
                e.getSynonyms(),
                e.getMeaning(),
                e.getExample(),
                e.getAudioUrl(),
                e.getCreatedAt(),
                e.getDetail()
        );
    }

    public VocabProgressDto toProgressDto(VocabProgressEntity e) {
        return new VocabProgressDto(
                e.getId(),
                e.getStudent().getId(),
                e.getStudent().getName(),
                e.getWord().getId(),
                e.getWord().getWord(),
                e.getStage(),
                e.getIntervalDays(),
                e.getNextReviewDate(),
                e.getRepetitions(),
                e.getLastReviewed()
        );
    }
}
