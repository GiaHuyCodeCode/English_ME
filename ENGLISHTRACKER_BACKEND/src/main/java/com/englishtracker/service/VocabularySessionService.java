package com.englishtracker.service;

import com.englishtracker.common.Cjk;
import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.GhostPaceConfigEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.entity.VocabularyReviewSession;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.GhostPaceConfigRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabCardRepository;
import com.englishtracker.repository.VocabProgressRepository;
import com.englishtracker.repository.VocabularyReviewSessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.IntStream;
import java.util.stream.Stream;

@Service
public class VocabularySessionService {
    private static final Comparator<VocabularyOpponent> OPPONENT_ORDER = Comparator
            .comparing(VocabularyOpponent::correctWords, Comparator.nullsLast(Comparator.reverseOrder()))
            .thenComparingInt(VocabularyOpponent::durationMs)
            .thenComparing(VocabularyOpponent::studentId);
    private static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final List<String> MODES = List.of("dictation", "test");
    /** One self-review sitting; a backlog is worked through in batches. */
    private static final int REVIEW_BATCH = 40;
    private static final int NEW_WORDS_PER_BATCH = 10;

    private record Deck(AssignmentEntity assignment, List<VocabCardDto> cards, String fingerprint) {
        String version(String mode) { return raceVersion(fingerprint, mode); }
    }
    private record Batch(List<VocabCardDto> cards, int remaining) {}
    private record Publication(String assignmentId, String fingerprint) {}
    private record RunKey(String assignmentId, String mode) {}
    private record WeeklyScore(StudentEntity student, int points, Instant attainedAt) {}

    private final VocabularyService vocabulary;
    private final VocabularyReviewSessionRepository sessions;
    private final VocabCardRepository cards;
    private final VocabProgressRepository progress;
    private final AssignmentRepository assignments;
    private final SubmissionRepository submissions;
    private final StudentRepository students;
    private final GhostPaceConfigRepository ghostPace;
    private final JdbcTemplate jdbc;
    private com.englishtracker.service.gacha.RewardService rewards;
    private com.englishtracker.service.gacha.MasteryService mastery;
    private com.englishtracker.service.gacha.DailyGoalService dailyGoal;
    private com.englishtracker.service.gacha.HeroGateService heroGateService;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setHeroGateService(com.englishtracker.service.gacha.HeroGateService heroGateService) {
        this.heroGateService = heroGateService;
    }

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setDailyGoal(com.englishtracker.service.gacha.DailyGoalService dailyGoal) { this.dailyGoal = dailyGoal; }

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setMastery(com.englishtracker.service.gacha.MasteryService mastery) { this.mastery = mastery; }

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setRewards(com.englishtracker.service.gacha.RewardService rewards) { this.rewards = rewards; }

    public VocabularySessionService(VocabularyService vocabulary, VocabularyReviewSessionRepository sessions,
                                    VocabCardRepository cards, VocabProgressRepository progress,
                                    AssignmentRepository assignments, SubmissionRepository submissions,
                                    StudentRepository students, GhostPaceConfigRepository ghostPace, JdbcTemplate jdbc) {
        this.vocabulary = vocabulary;
        this.sessions = sessions;
        this.cards = cards;
        this.progress = progress;
        this.assignments = assignments;
        this.submissions = submissions;
        this.students = students;
        this.ghostPace = ghostPace;
        this.jdbc = jdbc;
    }

    @Transactional
    public VocabularySessionStart start(UUID studentId, StartVocabularySessionRequest request) {
        vocabulary.lockCatalog();
        StudentEntity student = vocabulary.lockStudent(studentId);
        if (heroGateService != null) {
            heroGateService.requireUnlocked(studentId);
        }
        String mode = validMode(request.mode());
        boolean ranked = request.ranked();
        if (ranked && request.assignmentId() != null) throw invalid("A ranked race uses the published deck.");

        Deck deck = null;
        if (ranked) {
            deck = publishedDeck().orElseThrow(VocabularySessionService::notFound);
        } else if (request.assignmentId() != null) {
            deck = deck(visibleAssignment(request.assignmentId()), false);
            if ("repetition".equals(deck.assignment().getType())) mode = "dictation";
        }
        Batch batch = deck == null ? dueCards(studentId) : new Batch(deck.cards(), 0);
        List<VocabCardDto> sessionCards = batch.cards();
        String version = ranked || (request.deckVersion() != null && deck != null && assignmentRaceEnabled(deck.assignment()))
                ? deck.version(mode) : null;
        if (request.deckVersion() != null && !request.deckVersion().equals(version)) {
            throw new ApiException(HttpStatus.CONFLICT, "VOCABULARY_DECK_CHANGED", "Reload the race preview.");
        }
        if (sessionCards.isEmpty()) return new VocabularySessionStart(null, mode, List.of(), List.of(), version, ranked);

        List<VocabularyOpponent> opponents = version == null ? List.of() : opponents(studentId, request.opponentId(), deck, mode, ranked);
        String key = wordSet(sessionCards.stream().map(VocabCardDto::word).toList());
        var session = new VocabularyReviewSession(student, request.assignmentId(), mode, key, sessionCards, Instant.now());
        if (version != null) session.setRace(ranked ? deck.assignment().getId() : null, version, opponents);
        sessions.save(session);
        return new VocabularySessionStart(session.getId(), mode, sessionCards, opponents, version, ranked,
                batch.remaining());
    }

    /**
     * Personal mode: only cards the student has actually learned (stage 1+, reviewed before) whose due
     * day (VN) has come, longest overdue first. No limit: words missed on earlier days join today's review.
     * Returns word ids.
     */
    static List<UUID> selectPersonalDue(List<VocabProgressEntity> items, java.time.LocalDate today) {
        return items.stream()
                .filter(item -> item.getStage() >= 1 && item.getLastReviewed() != null)
                .filter(item -> !DateTimeUtils.toLocalDateVn(item.getNextReviewDate()).isAfter(today))
                .sorted(Comparator.comparing(VocabProgressEntity::getNextReviewDate))
                .map(item -> item.getWord().getId())
                .toList();
    }

    /** The most overdue learned words first, then, in class mode only, a few never-learned ones. */
    private Batch dueCards(UUID studentId) {
        List<VocabProgressEntity> items = progress.findByStudentIdWithRefs(studentId);
        boolean personal = students.findById(studentId).map(StudentEntity::isPersonalSrs).orElse(false);
        LocalDate today = DateTimeUtils.todayVn();
        Map<UUID, VocabCardDto> visible = new LinkedHashMap<>();
        vocabulary.listVisibleCardsForStudent().forEach(card -> visible.put(card.id(), card));
        List<VocabCardDto> learned = selectPersonalDue(items, today).stream()
                .map(visible::get).filter(Objects::nonNull).toList();
        List<VocabCardDto> unlearned = List.of();
        if (!personal) {
            Set<UUID> notNew = new HashSet<>();
            for (VocabProgressEntity item : items) {
                if (item.getStage() >= 1 && item.getLastReviewed() != null
                        || DateTimeUtils.toLocalDateVn(item.getNextReviewDate()).isAfter(today)) {
                    notNew.add(item.getWord().getId());
                }
            }
            unlearned = visible.values().stream().filter(card -> !notNew.contains(card.id())).toList();
        }
        List<VocabCardDto> batch = Stream.concat(learned.stream(), unlearned.stream().limit(NEW_WORDS_PER_BATCH))
                .limit(REVIEW_BATCH).toList();
        return new Batch(batch, learned.size() + unlearned.size() - batch.size());
    }

    @Transactional
    public VocabularyRacePreview preview(UUID studentId, String mode, UUID opponentId, String assignmentId) {
        vocabulary.lockCatalog();
        validMode(mode);
        boolean ranked = assignmentId == null;
        Deck deck = ranked ? publishedDeck().orElse(null) : deck(visibleAssignment(assignmentId), false);
        if (deck == null) return new VocabularyRacePreview(mode, null, null, 0, List.of());
        if ("repetition".equals(deck.assignment().getType())) mode = "dictation";
        boolean race = !deck.cards().isEmpty() && (ranked || assignmentRaceEnabled(deck.assignment()));
        return new VocabularyRacePreview(mode, race ? deck.version(mode) : null, deck.assignment().getTitle(),
                deck.cards().size(), race ? opponents(studentId, opponentId, deck, mode, ranked) : List.of());
    }

    // pure read: no catalog lock, so it never queues behind a student's submit
    @Transactional(readOnly = true)
    public VocabularyRaceSettings settings() {
        String publishedId = publishedDeck().map(deck -> deck.assignment().getId()).orElse(null);
        List<String> enabledIds = jdbc.queryForList("SELECT assignment_id FROM vocabulary_assignment_races ORDER BY assignment_id", String.class);
        return new VocabularyRaceSettings(publishedId, enabledIds);
    }

    @Transactional
    public void setAssignmentRace(String assignmentId, boolean enabled) {
        if (assignmentId == null || assignmentId.isBlank()) throw invalid("Choose a vocabulary assignment.");
        vocabulary.lockCatalog();
        if (enabled) {
            var assignment = visibleAssignment(assignmentId);
            if (!"vocabulary".equals(assignment.getType()) || deck(assignment, false).cards().isEmpty()) {
                throw invalid("Choose a visible vocabulary assignment with words.");
            }
            jdbc.update("INSERT INTO vocabulary_assignment_races (assignment_id) VALUES (?) ON CONFLICT DO NOTHING", assignmentId);
        } else {
            jdbc.update("DELETE FROM vocabulary_assignment_races WHERE assignment_id = ?", assignmentId);
        }
    }

    private boolean assignmentRaceEnabled(AssignmentEntity assignment) {
        return "vocabulary".equals(assignment.getType()) && Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM vocabulary_assignment_races WHERE assignment_id = ?)",
                Boolean.class, assignment.getId()));
    }

    @Transactional
    public void publish(String assignmentId) {
        vocabulary.lockCatalog();
        if (assignmentId == null) {
            jdbc.update("DELETE FROM vocabulary_race_publication WHERE id = 1");
            return;
        }
        var assignment = visibleAssignment(assignmentId);
        if (!"vocabulary".equals(assignment.getType())) {
            throw invalid("Publish a visible vocabulary assignment with at least 8 distinct words.");
        }
        vocabulary.replaceAssignmentSources(assignment.getId(), List.of(), assignment.getVocabCards(),
                assignment.getCreatedAt(), new HashMap<>(), new HashMap<>());
        cards.flush();
        var deck = deck(assignment, true);
        if (deck.cards().size() < 8) {
            throw invalid("Publish a visible vocabulary assignment with at least 8 distinct words.");
        }
        jdbc.update("""
                INSERT INTO vocabulary_race_publication (id, assignment_id, content_version) VALUES (1, ?, ?)
                ON CONFLICT (id) DO UPDATE SET assignment_id = excluded.assignment_id,
                    content_version = excluded.content_version
                """, assignmentId, deck.fingerprint());
    }

    void syncPublishedAssignment(AssignmentEntity assignment) {
        if (assignment == null) return;
        List<String> publishedIds = jdbc.queryForList(
                "SELECT assignment_id FROM vocabulary_race_publication WHERE id = 1", String.class);
        if (publishedIds.isEmpty() || !assignment.getId().equals(publishedIds.get(0))) {
            return;
        }
        if ("vocabulary".equals(assignment.getType())
                && !assignment.isHidden()
                && !AssignmentService.isFutureCreated(assignment)) {
            Deck deck = deck(assignment, true);
            if (deck.cards().size() >= 8) {
                jdbc.update("UPDATE vocabulary_race_publication SET content_version = ? WHERE id = 1",
                        deck.fingerprint());
                return;
            }
        }
        jdbc.update("DELETE FROM vocabulary_race_publication WHERE id = 1");
    }

    private Optional<Deck> publishedDeck() {
        return jdbc.query("SELECT assignment_id, content_version FROM vocabulary_race_publication WHERE id = 1",
                        (row, index) -> new Publication(row.getString(1), row.getString(2))).stream().findFirst()
                .flatMap(published -> assignments.findById(published.assignmentId())
                        .filter(a -> !a.isHidden() && !AssignmentService.isFutureCreated(a) && "vocabulary".equals(a.getType()))
                        .map(a -> deck(a, true))
                        .filter(deck -> deck.fingerprint().equals(published.fingerprint())));
    }

    private AssignmentEntity visibleAssignment(String id) {
        return assignments.findById(id)
                .filter(a -> !a.isHidden() && !AssignmentService.isFutureCreated(a) && isVocabulary(a))
                .orElseThrow(VocabularySessionService::notFound);
    }

    private Deck deck(AssignmentEntity assignment, boolean ranked) {
        var result = new LinkedHashMap<UUID, VocabCardDto>();
        // one IN query for the whole deck instead of one lookup per card
        var lowerWords = assignment.getVocabCards().stream()
                .filter(card -> card != null && card.get("word") instanceof String w && !w.isBlank())
                .map(card -> ((String) card.get("word")).trim().toLowerCase(Locale.ROOT)).distinct().toList();
        Map<String, com.englishtracker.entity.VocabCardEntity> byWord = new HashMap<>();
        if (!lowerWords.isEmpty()) {
            cards.findByWordsLower(lowerWords).forEach(item -> byWord.put(item.getWord().trim().toLowerCase(Locale.ROOT), item));
        }
        for (Map<String, Object> card : assignment.getVocabCards()) {
            if (card == null || !(card.get("word") instanceof String word) || word.isBlank() || word.contains(",")) {
                continue;
            }
            Optional.ofNullable(byWord.get(word.trim().toLowerCase(Locale.ROOT))).ifPresent(item -> result.putIfAbsent(item.getId(),
                    new VocabCardDto(item.getId(), word.trim(), string(card, "phonetic"), synonyms(card),
                            string(card, "meaning"), string(card, "example"), string(card, "audioUrl"), item.getCreatedAt(),
                            VocabCardFormat.detail(card))));
            if (ranked && result.size() == 10) break;
        }
        var snapshot = List.copyOf(result.values());
        var fingerprint = new StringBuilder(ranked ? "ranked-v1" : "assignment-v1");
        append(fingerprint, assignment.getId());
        for (VocabCardDto item : snapshot) {
            append(fingerprint, item.id().toString());
            append(fingerprint, item.word());
            append(fingerprint, item.phonetic());
            append(fingerprint, item.meaning());
            append(fingerprint, item.example());
            append(fingerprint, item.audioUrl());
            append(fingerprint, Integer.toString(item.synonyms().size()));
            item.synonyms().forEach(synonym -> append(fingerprint, synonym));
        }
        return new Deck(assignment, snapshot, hash(fingerprint.toString()));
    }

    private static String string(Map<String, Object> card, String key) {
        return card.get(key) instanceof String text ? text : "";
    }

    private static List<String> synonyms(Map<String, Object> card) {
        if (!(card.get("synonyms") instanceof List<?> list)) return List.of();
        return list.stream().filter(String.class::isInstance).map(String.class::cast).toList();
    }

    private static void append(StringBuilder destination, String value) {
        destination.append(value.length()).append(':').append(value);
    }

    private static String validMode(String mode) {
        if (mode == null || !MODES.contains(mode)) throw invalid("Invalid vocabulary mode.");
        return mode;
    }

    private List<VocabularyOpponent> opponents(UUID studentId, UUID selected, Deck deck, String mode, boolean ranked) {
        var roster = students.findAllByOrderByCreatedAtAsc().stream().filter(s -> s.getUser().isActive()).toList();
        if (selected != null && (studentId.equals(selected) || roster.stream().noneMatch(s -> selected.equals(s.getId())))) {
            throw invalid("Choose an active classmate.");
        }
        String version = deck.version(mode);
        int size = deck.cards().size();
        List<VocabularyOpponent> candidates = new ArrayList<>();
        for (var run : sessions.findRaceGhosts(version)) {
            if (run.getStudent().getId().equals(studentId) || run.getDurationMs() < size) continue;
            boolean estimated = !validMilestones(run.getMilestonesMs(), size, run.getDurationMs());
            var splits = estimated ? milestones(run.getDurationMs(), size, 0) : run.getMilestonesMs();
            int correct = (int) run.getAnswers().stream().filter(SessionAnswerResult::isCorrect).count();
            candidates.add(new VocabularyOpponent(run.getStudent().getId(), run.getStudent().getName(),
                    run.getStudent().getAvatar(), run.getScore(), correct, run.getDurationMs(), "recorded", splits, estimated));
        }
        if (!ranked && legacyGhostsAllowed(mode)) {
            String key = wordSet(deck.cards().stream().map(VocabCardDto::word).toList());
            for (SubmissionEntity submission : submissions.findByAssignmentIdWithRefs(deck.assignment().getId())) {
                if (submission.getStudent().getUser().isActive()
                        && !submission.getSubmittedAt().isBefore(deck.assignment().getUpdatedAt())) {
                    legacyOpponent(submission, studentId, mode, key).filter(ghost -> ghost.durationMs() >= size)
                            .ifPresent(candidates::add);
                }
            }
        }
        Map<UUID, VocabularyOpponent> recorded = new LinkedHashMap<>();
        candidates.stream().sorted(OPPONENT_ORDER).forEach(ghost -> recorded.putIfAbsent(ghost.studentId(), ghost));
        var paces = projectedTimes(deck, mode, roster);
        List<VocabularyOpponent> projected = new ArrayList<>();
        List<VocabularyOpponent> result = new ArrayList<>(3);
        for (StudentEntity student : roster) {
            UUID id = student.getId();
            if (id.equals(studentId)) continue;
            var ghost = recorded.get(id);
            if (ghost == null) {
                int time = paces.get(id);
                ghost = new VocabularyOpponent(id, student.getName(), student.getAvatar(), null, null, time, "simulated",
                        milestones(time, size, Math.floorMod(id.hashCode(), 5) - 2), false);
                if (!id.equals(selected)) projected.add(ghost);
            }
            if (id.equals(selected)) result.add(ghost);
        }
        for (var ghost : recorded.values()) {
            if (result.size() == 3) break;
            if (!ghost.studentId().equals(selected)) result.add(ghost);
        }
        int ownPace = paces.getOrDefault(studentId, 0);
        projected.sort(Comparator.comparingInt((VocabularyOpponent ghost) -> Math.abs(ghost.durationMs() - ownPace))
                .thenComparing(VocabularyOpponent::studentId));
        for (var ghost : projected) {
            if (result.size() == 3) break;
            result.add(ghost);
        }
        if (result.isEmpty()) {
            var pace = ghostPace.findById((short) 1).orElseGet(GhostPaceConfigEntity::new);
            int avgSec = Math.max(1, (pace.getMinSecPerWord() + pace.getMaxSecPerWord()) / 2);
            int coachDurationMs = Math.max(size, size * avgSec * 1000);
            UUID coachId = UUID.nameUUIDFromBytes("coach-ghost".getBytes(StandardCharsets.UTF_8));
            result.add(new VocabularyOpponent(
                    coachId,
                    "Huấn luyện viên",
                    "HLV",
                    null,
                    null,
                    coachDurationMs,
                    "simulated",
                    milestones(coachDurationMs, size, 0),
                    true,
                    true
            ));
        }
        return List.copyOf(result);
    }

    private Map<UUID, Integer> projectedTimes(Deck deck, String mode, List<StudentEntity> roster) {
        var pace = ghostPace.findById((short) 1).orElseGet(GhostPaceConfigEntity::new);
        long wordMillis = 1_000L * deck.cards().size();
        int min = (int) Math.min(Integer.MAX_VALUE / 100 * 100L, wordMillis * pace.getMinSecPerWord());
        int max = (int) Math.min(Integer.MAX_VALUE / 100 * 100L, wordMillis * pace.getMaxSecPerWord());
        String version = hash(deck.version(mode) + ":pace-v2:" + min + ":" + max + ":" + pace.getSeedModifier());
        Map<UUID, Integer> times = new HashMap<>();
        jdbc.query("SELECT student_id, duration_ms FROM vocabulary_race_paces WHERE version = ?", rows -> {
            while (rows.next()) times.put(rows.getObject(1, UUID.class), rows.getInt(2));
            return null;
        }, version);
        List<UUID> missing = roster.stream().map(StudentEntity::getId).filter(id -> !times.containsKey(id))
                .sorted(Comparator.comparing(id -> hash(version + id))).toList();
        int step = (max - min) / 100 + 1 >= times.size() + missing.size() ? 100 : 1;
        TreeSet<Integer> occupied = new TreeSet<>();
        times.values().forEach(duration -> occupied.add(duration / step));
        boolean initial = times.isEmpty();
        for (int i = 0; i < missing.size(); i++) {
            UUID id = missing.get(i);
            int tick = initial && missing.size() > 1
                    ? min / step + (int) Math.round(((max - min) / step) * (double) i / (missing.size() - 1))
                    : nextPace(min / step, max / step, occupied);
            int duration = step * tick;
            jdbc.update("INSERT INTO vocabulary_race_paces (version, student_id, duration_ms) VALUES (?, ?, ?)",
                    version, id, duration);
            times.put(id, duration);
            occupied.add(tick);
        }
        return times;
    }

    static int nextPace(int min, int max, NavigableSet<Integer> occupied) {
        if (occupied.isEmpty()) return min + (max - min) / 2;
        int result = min;
        int distance = occupied.first() - min;
        int left = occupied.first();
        for (int right : occupied.tailSet(left, false)) {
            int middle = left + (right - left) / 2;
            if (middle - left > distance) {
                result = middle;
                distance = middle - left;
            }
            left = right;
        }
        return max - left > distance ? max : result;
    }

    static List<Integer> milestones(int durationMs, int size, int variation) {
        List<Integer> splits = new ArrayList<>(size);
        for (int i = 1; i <= size; i++) {
            double fraction = (double) i / size;
            double offset = variation * 0.08 * fraction * (1 - fraction);
            int sinceStart = (int) Math.round(durationMs * (fraction + offset));
            splits.add(sinceStart);
        }
        return splits;
    }

    // pure read: no catalog lock, so it never queues behind a student's submit
    @Transactional(readOnly = true)
    public VocabularyLeaderboard leaderboard(UUID studentId) {
        LocalDate week = LocalDate.now(VIETNAM).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        List<VocabularyReviewSession> runs = sessions.findRankedRuns(week.atStartOfDay(VIETNAM).toInstant(),
                week.plusWeeks(1).atStartOfDay(VIETNAM).toInstant());
        Map<UUID, Map<RunKey, VocabularyReviewSession>> best = new HashMap<>();
        Comparator<VocabularyReviewSession> bestRun = Comparator.comparingInt(VocabularyReviewSession::getScore)
                .reversed().thenComparing(VocabularyReviewSession::getRaceFinishedAt);
        for (var run : runs) {
            best.computeIfAbsent(run.getStudent().getId(), id -> new HashMap<>())
                    .merge(new RunKey(run.getRaceAssignmentId(), run.getMode()), run,
                            (previous, next) -> bestRun.compare(previous, next) <= 0 ? previous : next);
        }
        List<WeeklyScore> totals = best.values().stream().map(byDeck -> {
            var attempts = byDeck.values();
            Instant attainedAt = attempts.stream().filter(run -> run.getScore() > 0)
                    .map(VocabularyReviewSession::getRaceFinishedAt).max(Comparator.naturalOrder())
                    .orElseGet(() -> attempts.stream().map(VocabularyReviewSession::getRaceFinishedAt)
                            .min(Comparator.naturalOrder()).orElseThrow());
            return new WeeklyScore(attempts.iterator().next().getStudent(),
                    attempts.stream().mapToInt(VocabularyReviewSession::getScore).sum(), attainedAt);
        }).sorted(Comparator.comparingInt(WeeklyScore::points).reversed().thenComparing(WeeklyScore::attainedAt)
                .thenComparing(row -> row.student().getId())).toList();
        List<VocabularyLeaderboardEntry> entries = new ArrayList<>();
        int ownRank = totals.size();
        int ownScore = 0;
        for (int i = 0; i < totals.size(); i++) {
            WeeklyScore row = totals.get(i);
            StudentEntity student = row.student();
            entries.add(new VocabularyLeaderboardEntry(student.getId(), student.getName(), student.getAvatar(),
                    row.points(), i + 1));
            if (student.getId().equals(studentId)) {
                ownRank = i;
                ownScore = row.points();
            }
        }
        VocabularyLeaderboardChallenge challenge = null;
        var deck = publishedDeck().orElse(null);
        if (deck != null && ownRank > 0) {
            var above = entries.get(ownRank - 1);
            int pointsNeeded = above.score() - ownScore + 1;
            for (String mode : MODES) {
                var run = best.getOrDefault(studentId, Map.of()).get(new RunKey(deck.assignment().getId(), mode));
                int previousScore = run == null ? 0 : run.getScore();
                if (100 - previousScore >= pointsNeeded) {
                    challenge = new VocabularyLeaderboardChallenge(above.studentId(), above.name(), pointsNeeded,
                            deck.version(mode), deck.assignment().getTitle(), mode);
                    break;
                }
            }
        }
        return new VocabularyLeaderboard(week, entries, challenge);
    }

    @Transactional(readOnly = true)
    public List<VocabularyReviewSessionRepository.ReviewRun> personalReviewRuns() {
        return sessions.findPersonalReviewRuns();
    }

    @Transactional
    public VocabularySessionResult finishReview(UUID studentId, UUID sessionId, FinishVocabularySessionRequest request) {
        vocabulary.lockCatalog();
        StudentEntity student = vocabulary.lockStudent(studentId);
        if (heroGateService != null) {
            heroGateService.requireUnlocked(studentId);
        }
        VocabularyReviewSession session = sessions.findByIdAndStudentId(sessionId, studentId)
                .orElseThrow(VocabularySessionService::notFound);
        com.englishtracker.service.gacha.RewardService.RewardResult reward = null;
        List<com.englishtracker.service.gacha.MasteryService.StarChange> starChanges = List.of();
        if (session.getCompletedAt() == null) {
            complete(session, request.answers(), request.milestonesMs(), Instant.now());
            if (session.getAssignmentId() == null) {
                vocabulary.recordSessionReviews(student, session);
            }
            Instant at = Instant.now();
            reward = awardPracticeSession(student, session, at);
            starChanges = recordMastery(student, session, request.wordIdsByHero(), at);
        } else if (rewards != null) {
            reward = rewards.rewardFor(studentId, sessionId);
        }
        return new VocabularySessionResult(session.getId(), session.getMode(), session.getScore(),
                session.getDurationMs(), session.getAnswers(), session.getMilestonesMs(), reward, starChanges);
    }

    /** Credits mastery points; only words the server graded correct in this session count. */
    public List<com.englishtracker.service.gacha.MasteryService.StarChange> recordMastery(
            StudentEntity student, VocabularyReviewSession session, Map<String, List<String>> wordIdsByHero, Instant at) {
        if (mastery == null || wordIdsByHero == null || wordIdsByHero.isEmpty()) return List.of();
        Set<String> correct = new HashSet<>();
        for (SessionAnswerResult a : session.getAnswers()) if (a.isCorrect()) correct.add(a.cardId().toString());
        Map<String, List<String>> clean = new LinkedHashMap<>();
        wordIdsByHero.forEach((hero, ids) -> clean.put(hero,
                ids == null ? List.of() : ids.stream().filter(correct::contains).distinct().toList()));
        return mastery.recordWords(student.getId(), clean, at.atZone(VIETNAM).toLocalDate());
    }

    /** Pays a freshly completed battle: quest once per assignment, otherwise diminishing practice. */
    public com.englishtracker.service.gacha.RewardService.RewardResult awardSession(
            StudentEntity student, VocabularyReviewSession session, Instant at) {
        return awardSession(student, session, at, session.getAssignmentId() != null);
    }

    /** Pays a finished review or lesson practice session without consuming the one-time quest reward. */
    public com.englishtracker.service.gacha.RewardService.RewardResult awardPracticeSession(
            StudentEntity student, VocabularyReviewSession session, Instant at) {
        return awardSession(student, session, at, false);
    }

    private com.englishtracker.service.gacha.RewardService.RewardResult awardSession(
            StudentEntity student, VocabularyReviewSession session, Instant at, boolean allowQuest) {
        if (rewards == null) return null;
        int correct = 0, run = 0, best = 0;
        for (SessionAnswerResult a : session.getAnswers()) {
            if (a.isCorrect()) { correct++; best = Math.max(best, ++run); } else run = 0;
        }
        if (dailyGoal != null && correct > 0) {
            dailyGoal.addCorrectWords(student.getId(), correct, com.englishtracker.service.gacha.GachaDays.dayOf(at));
        }
        // The word-set hash already fills practice_attempts.lesson_id (64 characters): any prefix makes the insert fail
        // and rolls back the student's whole submission.
        String lesson = session.getAssignmentId() != null ? session.getAssignmentId() : session.getWordSet();
        return rewards.awardSession(student.getId(), session.getId(),
                allowQuest ? com.englishtracker.service.gacha.RewardService.SessionKind.QUEST
                           : session.getAssignmentId() != null ? com.englishtracker.service.gacha.RewardService.SessionKind.PRACTICE
                           : com.englishtracker.service.gacha.RewardService.SessionKind.REVIEW,
                lesson, correct, session.getAnswers().size(), best, at);
    }

    VocabularyReviewSession ownedSession(UUID studentId, UUID id, String assignmentId) {
        return sessions.findByIdAndStudentId(id, studentId)
                .filter(s -> Objects.equals(assignmentId, s.getAssignmentId()))
                .orElseThrow(VocabularySessionService::notFound);
    }

    static boolean isVocabulary(AssignmentEntity assignment) {
        return "vocabulary".equals(assignment.getType()) || "repetition".equals(assignment.getType());
    }

    static void complete(VocabularyReviewSession session, List<SessionAnswer> answers, List<Integer> checkpoints, Instant submittedAt) {
        List<SessionAnswerResult> results = grade(session.getMode(), session.getCards(), answers);
        int score = score(results.stream().filter(SessionAnswerResult::isCorrect).count(), results.size());
        int serverElapsedMs = (int) Math.min(Integer.MAX_VALUE,
                Math.max(1, Duration.between(session.getStartedAt(), submittedAt).toMillis()));
        int durationMs = serverElapsedMs;
        if (validMilestones(checkpoints, results.size(), serverElapsedMs)) {
            durationMs = checkpoints.getLast();
            session.setMilestonesMs(List.copyOf(checkpoints));
            if (session.getRaceVersion() != null) session.setRaceFinishedAt(session.getStartedAt().plusMillis(durationMs));
        }
        session.complete(results, score, durationMs, submittedAt);
    }

    static boolean validMilestones(List<Integer> checkpoints, int size, int durationMs) {
        if (checkpoints == null || checkpoints.size() != size || size == 0) return false;
        int previous = 0;
        for (Integer checkpoint : checkpoints) {
            if (checkpoint == null || checkpoint <= previous || checkpoint > durationMs) return false;
            previous = checkpoint;
        }
        return true;
    }

    static List<SessionAnswerResult> grade(String mode, List<VocabCardDto> cards, List<SessionAnswer> answers) {
        if (answers == null || answers.size() != cards.size()) throw invalid("Answer every card in the session.");
        Map<UUID, List<String>> attemptsByCard = new HashMap<>();
        Set<UUID> hinted = new HashSet<>();
        for (SessionAnswer answer : answers) {
            if (answer == null || answer.cardId() == null || answer.attempts() == null
                    || attemptsByCard.putIfAbsent(answer.cardId(), answer.attempts()) != null) {
                throw invalid("Each card must have one answer record.");
            }
            if (answer.hinted()) hinted.add(answer.cardId());
        }
        boolean test = "test".equals(mode);
        Set<String> words = new HashSet<>();
        for (VocabCardDto card : cards) words.add(VocabCardFormat.normalize(card.word()));
        List<SessionAnswerResult> results = new ArrayList<>();
        for (VocabCardDto card : cards) {
            List<String> attempts = attemptsByCard.get(card.id());
            if (attempts == null || attempts.isEmpty() || (test && attempts.size() != 1)
                    || attempts.stream().anyMatch(a -> a == null || a.isBlank())) {
                throw invalid("Invalid attempts for this session.");
            }
            String first = VocabCardFormat.normalize(attempts.get(0));
            String last = attempts.get(attempts.size() - 1).trim();
            String expected = VocabCardFormat.normalize(card.word());
            if (!test) {
                // The form that fills the blank ("designated") is as right as the base word, and is recorded as the word.
                String form = VocabCardFormat.answer(card);
                if (first.equals(form)) first = expected;
                if (VocabCardFormat.normalize(last).equals(form)) last = card.word();
            }
            if (test && !words.contains(first)) throw invalid("Choice is outside this session's word set.");
            boolean isCorrect = first.equals(expected);
            boolean corrected = !isCorrect && !test && VocabCardFormat.normalize(last).equals(expected);
            results.add(new SessionAnswerResult(card.id(), card.word(), last, isCorrect, corrected, attempts.size(),
                    card.word(), srsRating(card, words, first, isCorrect, corrected, hinted.contains(card.id()))));
        }
        return results;
    }

    /** A word the student had to be shown is forgotten ("lapse"); a small spelling slip on it is only "hard". */
    private static String srsRating(VocabCardDto card, Set<String> deckWords, String first, boolean isCorrect,
                                    boolean corrected, boolean hinted) {
        if (isCorrect) return hinted ? "hard" : "good";
        if (!corrected) return "again";
        return spellingSlip(card, deckWords, first) ? "hard" : "lapse";
    }

    /** Mirrors the typing screen's "spelling" verdict: close to the word, and not another word it knows. */
    static boolean spellingSlip(VocabCardDto card, Set<String> deckWords, String typed) {
        if (deckWords.contains(typed) || card.synonyms() != null
                && card.synonyms().stream().anyMatch(s -> normalize(s).equals(typed))) return false;
        if (card.detail() != null && card.detail().get("word_family") instanceof List<?> family
                && family.stream().anyMatch(item -> item instanceof Map<?, ?> entry
                        && entry.get("word") instanceof String word && normalize(word).equals(typed))) return false;
        // A different character is a different word, so Chinese and Japanese have no spelling tolerance.
        return Stream.of(normalize(card.word()), VocabCardFormat.answer(card))
                .filter(target -> !Cjk.has(target))
                .anyMatch(target -> editDistance(typed, target) <= (target.length() <= 4 ? 1 : 2));
    }

    private static int editDistance(String a, String b) {
        int[] row = IntStream.rangeClosed(0, b.length()).toArray();
        for (int i = 1; i <= a.length(); i++) {
            int[] next = new int[b.length() + 1];
            next[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                next[j] = Math.min(Math.min(row[j] + 1, next[j - 1] + 1),
                        row[j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1));
            }
            row = next;
        }
        return row[b.length()];
    }

    static Optional<VocabularyOpponent> legacyOpponent(SubmissionEntity submission, UUID studentId,
                                                        String mode, String key) {
        Map<String, Object> details = submission.getDetails();
        List<Map<String, Object>> answers = submission.getVocabAnswers();
        if (submission.isTeacherSynced() || submission.getDurationMs() <= 0
                || submission.getStudent().getId().equals(studentId)
                || details == null || details.containsKey("auto_submit") || details.containsKey("ghostSessionId")
                || Boolean.TRUE.equals(details.get("vocabularyInvalidated"))
                || !mode.equals(details.get("vocabularyMode")) || answers == null || answers.isEmpty()) {
            return Optional.empty();
        }
        Set<String> words = new HashSet<>();
        int correct = 0;
        for (Map<String, Object> answer : answers) {
            if (answer == null || !(answer.get("word") instanceof String word) || word.isBlank()
                    || !words.add(normalize(word)) || !(answer.get("studentAnswer") instanceof String entered)
                    || entered.isBlank() || !(answer.get("isCorrect") instanceof Boolean isCorrect)) {
                return Optional.empty();
            }
            boolean same = normalize(word).equals(normalize(entered));
            if ("dictation".equals(mode)) {
                if (!(answer.get("attempts") instanceof Number attempts) || attempts.intValue() < 1
                        || isCorrect != (same && attempts.intValue() == 1)) return Optional.empty();
            } else if (isCorrect != same) {
                return Optional.empty();
            }
            if (isCorrect) correct++;
        }
        if (!wordSet(words).equals(key) || score(correct, answers.size()) != submission.getScore()) {
            return Optional.empty();
        }
        var student = submission.getStudent();
        int duration = submission.getDurationMs();
        return Optional.of(new VocabularyOpponent(student.getId(), student.getName(), student.getAvatar(),
                submission.getScore(), correct, duration, "recorded", milestones(duration, answers.size(), 0), true));
    }

    static String wordSet(Collection<String> words) {
        StringBuilder canonical = new StringBuilder();
        words.stream().map(VocabularySessionService::normalize).distinct().sorted()
                .forEach(word -> canonical.append(word.length()).append(':').append(word));
        return hash(canonical.toString());
    }

    /** Dictation races count thinking and typing only (clock-v2); the multiple-choice version is unchanged. */
    static String raceVersion(String fingerprint, String mode) {
        return hash(fingerprint + ":" + mode + ("dictation".equals(mode) ? ":clock-v2" : ""));
    }

    /** Ghosts built from old submissions timed whole exchanges, so dictation no longer races them. */
    static boolean legacyGhostsAllowed(String mode) {
        return !"dictation".equals(mode);
    }

    static String hash(String canonical) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(canonical.toString().getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static int score(long correct, int total) {
        return (int) Math.round(100.0 * correct / total);
    }

    private static String normalize(String word) {
        String text = Cjk.foldWidth(word);
        return Cjk.has(text) ? VocabCardFormat.normalize(text) : word.trim().toLowerCase(Locale.ROOT);
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Vocabulary session or assignment was not found.");
    }
}
