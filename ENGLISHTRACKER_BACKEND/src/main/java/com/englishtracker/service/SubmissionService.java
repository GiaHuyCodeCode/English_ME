package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.common.Cjk;
import com.englishtracker.common.DictationWords;
import com.englishtracker.common.FuzzyMatchUtils;
import com.englishtracker.dto.SubmissionDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.DailyTrackingEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabularyReviewSession;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.DailyTrackingRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabularyReviewSessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SubmissionService {
    private static final long IDEMPOTENCY_TTL_MS = 60_000L;
    private record IdempotencyEntry(UUID submissionId, long createdAtMs) {}

    private final Map<String, IdempotencyEntry> idempotencyCache = new ConcurrentHashMap<>();
    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final StudentRepository studentRepository;
    private final DailyTrackingRepository dailyTrackingRepository;
    private final StudentService studentService;
    private final VocabularyService vocabularyService;
    private final VocabularySessionService vocabularySessions;
    private final VocabularyReviewSessionRepository vocabularySessionRepository;
    /** Optional: absent in tests that build the service by hand. */
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private com.englishtracker.service.gacha.BoardRewardService boardRewards;
    /** Optional: absent in tests that build the service by hand. */
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private com.englishtracker.service.gacha.HeroGateService heroGateService;
    private CatchupService catchup;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    void setCatchup(CatchupService catchup) { this.catchup = catchup; }

    public SubmissionService(
            SubmissionRepository submissionRepository,
            AssignmentRepository assignmentRepository,
            StudentRepository studentRepository,
            DailyTrackingRepository dailyTrackingRepository,
            StudentService studentService,
            VocabularyService vocabularyService,
            VocabularySessionService vocabularySessions,
            VocabularyReviewSessionRepository vocabularySessionRepository
    ) {
        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
        this.studentRepository = studentRepository;
        this.dailyTrackingRepository = dailyTrackingRepository;
        this.studentService = studentService;
        this.vocabularyService = vocabularyService;
        this.vocabularySessions = vocabularySessions;
        this.vocabularySessionRepository = vocabularySessionRepository;
    }

    public List<SubmissionDto> list(UUID studentId, String assignmentId, boolean includeAutoSubmit) {
        List<SubmissionEntity> raw;
        if (studentId != null) {
            raw = submissionRepository.findByStudentIdWithRefs(studentId);
        } else if (assignmentId != null && !assignmentId.isBlank()) {
            raw = submissionRepository.findByAssignmentIdWithRefs(assignmentId.trim());
        } else {
            raw = submissionRepository.findAllWithRefsOrderBySubmittedAtDesc();
        }

        return raw.stream()
                .filter(s -> assignmentId == null || assignmentId.isBlank() || assignmentId.trim().equals(s.getAssignment().getId()))
                .filter(s -> includeAutoSubmit || !isFakeAutoSubmit(s))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public SubmissionDto submit(SubmitRequest req, UUID actorStudentId, boolean isAdmin, String idempotencyKey) {
        if (req == null || req.assignmentId() == null || req.assignmentId().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Thiếu assignmentId khi nộp bài.");
        }

        vocabularyService.lockCatalog();
        AssignmentEntity assignment = assignmentRepository.findById(req.assignmentId().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập."));
        if (!isAdmin && (assignment.isHidden() || AssignmentService.isFutureCreated(assignment))) {
            throw new ApiException(HttpStatus.NOT_FOUND, "ASSIGNMENT_NOT_AVAILABLE",
                    "Bài tập hiện không khả dụng hoặc chưa đến ngày mở.");
        }

        StudentEntity student;
        if (!isAdmin) {
            if (actorStudentId == null) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Tài khoản không gắn với học viên hợp lệ.");
            }
            student = studentService.resolveRequired(actorStudentId, null);
        } else {
            student = studentService.resolveRequired(req.studentId(), req.studentName());
        }

        if (!isAdmin && heroGateService != null) {
            vocabularyService.lockStudent(student.getId());
            heroGateService.requireUnlocked(student.getId());
        }

        boolean vocabulary = VocabularySessionService.isVocabulary(assignment);
        if (vocabulary) {
            if (assignment.getVocabCards() == null || assignment.getVocabCards().isEmpty() || (!isAdmin && assignment.isHidden())) {
                throw new ApiException(HttpStatus.CONFLICT, "REVIEW_OUTDATED", "Reload the vocabulary assignment before submitting.");
            }
            vocabularyService.lockStudent(student.getId());
        }
        VocabularyReviewSession session = null;
        com.englishtracker.service.gacha.RewardService.RewardResult reward = null;
        if (req.ghostSessionId() != null) {
            if (!vocabulary || isAdmin || assignment.isHidden()) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "This assignment does not allow a student vocabulary session.");
            }
            session = vocabularySessions.ownedSession(student.getId(), req.ghostSessionId(), assignment.getId());
            if (session.getCompletedAt() != null) {
                var existing = submissionRepository.findByAssignmentIdAndStudentId(assignment.getId(), student.getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "CONFLICT", "The original submission was removed."));
                boolean keptBest = !existing.isTeacherSynced() && existing.getDurationMs() > 0
                        && (existing.getScore() > session.getScore()
                        || (existing.getScore() == session.getScore() && existing.getDurationMs() < session.getDurationMs()));
                return toDto(existing, keptBest ? "KEPT_BEST" : "IMPROVED", session.getScore(), session.getDurationMs());
            }
        }

        // 1. Idempotency-Key check
        if (session == null && idempotencyKey != null && !idempotencyKey.isBlank()) {
            String scopedKey = student.getId() + ":" + idempotencyKey.trim();
            IdempotencyEntry cached = idempotencyCache.get(scopedKey);
            if (cached != null && (System.currentTimeMillis() - cached.createdAtMs()) < IDEMPOTENCY_TTL_MS) {
                Optional<SubmissionEntity> existing = submissionRepository.findById(cached.submissionId());
                if (existing.isPresent()) {
                    return toDto(existing.get());
                }
            }
        }

        // 2. Double-submit 5s guard for same (assignment, student)
        Optional<SubmissionEntity> existingOpt = submissionRepository.findByAssignmentIdAndStudentId(assignment.getId(), student.getId());
        Instant now = Instant.now();
        if (existingOpt.isPresent() && session == null) {
            SubmissionEntity existing = existingOpt.get();
            long diffMs = Duration.between(existing.getUpdatedAt(), now).toMillis();
            if (diffMs >= 0 && diffMs < 5000 && !existing.isTeacherSynced()
                    && !WritingGrading.hasEssay(assignment)) { // a new essay must not be dropped because the teacher just marked the old one
                return toDto(existing);
            }
        }

        SubmissionEntity candidate = new SubmissionEntity();
        candidate.setDurationMs(req.durationMs() != null ? Math.max(0, req.durationMs()) : 0);
        if (session == null) {
            if (vocabulary && req.details() != null) {
                Map<String, Object> details = new LinkedHashMap<>(req.details());
                details.remove("ghostSessionId");
                details.remove("vocabularyMode");
                candidate.setDetails(details);
            } else if (req.details() != null && !"rewrite_vocab".equals(assignment.getType())) { // there `details` holds the teacher's marks
                candidate.setDetails(req.details());
            }
            scoreAndPopulate(candidate, assignment, req, null);
            // submittedAt is the class-calendar day, so the listening book needs the real time of these typed sentences.
            // It lives in `details` and drives no schedule (completedAt does).
            if ("dictation".equals(assignment.getType())) {
                Map<String, Object> details = new LinkedHashMap<>(candidate.getDetails() != null ? candidate.getDetails() : Map.of());
                details.put("handedInAt", now.toString());
                candidate.setDetails(details);
            }
        } else {
            VocabularySessionService.complete(session, req.sessionAnswers(), req.sessionMilestonesMs(), now);
            reward = vocabularySessions.awardSession(student, session, now);
            vocabularySessions.recordMastery(student, session, req.wordIdsByHero(), now);
            candidate.setScore(session.getScore());
            candidate.setDurationMs(session.getDurationMs());
            candidate.setDetails(vocabularyDetails(session));
            candidate.setVocabAnswers(vocabularyAnswers(session));
        }

        boolean essays = WritingGrading.hasEssay(assignment);
        if (essays && existingOpt.isPresent()) {
            WritingGrading.keepHeardWords(assignment, existingOpt.get(), candidate);
            WritingGrading.carryMarks(existingOpt.get(), candidate);
        }

        int newScore = candidate.getScore();
        int newDurationMs = candidate.getDurationMs();
        boolean hadRealPrev = existingOpt.isPresent()
                && !existingOpt.get().isTeacherSynced()
                && existingOpt.get().getDurationMs() > 0;
        if (!isAdmin && hadRealPrev) {
            SubmissionEntity existing = existingOpt.get();
            boolean isBetter = newScore > existing.getScore()
                    || (newScore == existing.getScore() && newDurationMs > 0 && newDurationMs < existing.getDurationMs());
            if (!isBetter) {
                existing.setAttemptCount(existing.getAttemptCount() + 1);
                if (essays) WritingGrading.keepNewestEssays(existing, candidate);
                existing = submissionRepository.save(existing);
                cacheIdempotency(session, idempotencyKey, student.getId(), existing.getId());
                return toDto(existing, "KEPT_BEST", newScore, newDurationMs).withReward(reward);
            }
        }

        SubmissionEntity sub = existingOpt.orElseGet(SubmissionEntity::new);
        sub.setAssignment(assignment);
        sub.setStudent(student);
        sub.setTeacherSynced(false);
        // A submission counts on the day its assignment was created, even when the student finishes it days later.
        // Exception: a catch-up lesson is old by design, so it counts on the day the student really did it
        // (otherwise a lesson done on 21/12 would be filed at 23:59 of its creation day, long before the student joined).
        boolean catchupLesson = !isAdmin && catchup != null && catchup.isPersonal(student.getId())
                && catchup.isCatchupLesson(student.getId(), assignment.getId());
        sub.setSubmittedAt(catchupLesson ? now : creationDaySubmissionTime(assignment, now));
        // Stamped only in personal SRS mode: the schedule then follows the real hand-in time. Fixed here, at submit
        // time, so a later flip of the teacher's switch never re-times it.
        sub.setCompletedAt(catchup != null && catchup.isPersonal(student.getId()) ? now : null);
        sub.setAttemptCount(hadRealPrev ? sub.getAttemptCount() + 1 : 1);
        copyCandidateToTarget(candidate, sub);
        sub = submissionRepository.save(sub);

        if (vocabulary) {
            vocabularyService.recalculateForStudent(student.getId());
        }
        if (!isAdmin && catchup != null) catchup.markCompleted(student.getId(), assignment.getId(), now);
        if (!isAdmin) payBoardIfComplete(student.getId());
        cacheIdempotency(session, idempotencyKey, student.getId(), sub.getId());
        String outcome = hadRealPrev ? "IMPROVED" : "CREATED";
        return toDto(sub, outcome, newScore, newDurationMs).withReward(reward);
    }

    /** Every visible assignment done: one free Thường bag (see BoardRewardService). */
    private void payBoardIfComplete(UUID studentId) {
        if (boardRewards == null) return;
        java.util.Set<String> visible = assignmentRepository.findAll().stream()
                .filter(a -> !a.isHidden() && !AssignmentService.isFutureCreated(a))
                .map(AssignmentEntity::getId).collect(java.util.stream.Collectors.toSet());
        java.util.Set<String> done = submissionRepository.findByStudentIdWithRefs(studentId).stream()
                .map(x -> x.getAssignment().getId()).collect(java.util.stream.Collectors.toSet());
        boardRewards.onSubmission(studentId, visible, done);
    }

    static Instant creationDaySubmissionTime(AssignmentEntity assignment, Instant now) {
        Instant endOfCreationDay = DateTimeUtils.atVn2359(DateTimeUtils.toLocalDateVn(assignment.getCreatedAt()));
        return endOfCreationDay.isBefore(now) ? endOfCreationDay : now;
    }

    private void cacheIdempotency(VocabularyReviewSession session, String idempotencyKey, UUID studentId, UUID subId) {
        if (session == null && idempotencyKey != null && !idempotencyKey.isBlank()) {
            String scopedKey = studentId + ":" + idempotencyKey.trim();
            idempotencyCache.put(scopedKey, new IdempotencyEntry(subId, System.currentTimeMillis()));
        }
    }

    private void copyCandidateToTarget(SubmissionEntity src, SubmissionEntity dst) {
        dst.setScore(src.getScore());
        dst.setDurationMs(src.getDurationMs());
        dst.setVocabAnswers(src.getVocabAnswers());
        dst.setQuizAnswers(src.getQuizAnswers());
        dst.setRewriteAnswers(src.getRewriteAnswers());
        dst.setDictationResults(src.getDictationResults());
        dst.setShadowingResults(src.getShadowingResults());
        dst.setDetails(src.getDetails());
        dst.setFeedback(src.getFeedback());
    }

    public AssignmentLeaderboardResponse getAssignmentLeaderboard(
            String assignmentId, boolean isAdmin, UUID currentStudentId) {
        AssignmentEntity assignment = assignmentRepository.findById(assignmentId.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập."));
        if (!isAdmin && (assignment.isHidden() || AssignmentService.isFutureCreated(assignment))) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                    "Bài tập không tồn tại, đang ẩn hoặc chưa đến ngày mở.");
        }
        // Students who did this lesson as catch-up (days later) stay off its leaderboard.
        Set<UUID> catchupStudents = catchup != null ? catchup.catchupStudentIds(assignment.getId()) : Set.of();
        List<SubmissionEntity> allSubs = submissionRepository.findByAssignmentIdWithRefsOrderByRank(assignment.getId())
                .stream().filter(s -> !catchupStudents.contains(s.getStudent().getId())).toList();
        List<SubmissionEntity> realSubs = new ArrayList<>();
        List<SubmissionEntity> syncedSubs = new ArrayList<>();
        for (SubmissionEntity s : allSubs) {
            if (!s.isTeacherSynced() && s.getDurationMs() > 0) {
                realSubs.add(s);
            } else {
                syncedSubs.add(s);
            }
        }
        realSubs.sort(Comparator
                .comparingInt(SubmissionEntity::getScore).reversed()
                .thenComparingInt(SubmissionEntity::getDurationMs)
                .thenComparing(SubmissionEntity::getSubmittedAt));

        List<AssignmentLeaderboardEntryDto> entries = new ArrayList<>(realSubs.size());
        for (int i = 0; i < realSubs.size(); i++) {
            entries.add(toLeaderboardEntry(realSubs.get(i), i + 1, currentStudentId));
        }
        List<AssignmentLeaderboardEntryDto> syncedEntries = syncedSubs.stream()
                .map(s -> toLeaderboardEntry(s, 0, currentStudentId))
                .toList();
        return new AssignmentLeaderboardResponse(
                assignment.getId(), assignment.getTitle(),
                entries.size() + syncedEntries.size(), entries, syncedEntries);
    }

    private AssignmentLeaderboardEntryDto toLeaderboardEntry(
            SubmissionEntity s, int rank, UUID currentStudentId) {
        StudentEntity st = s.getStudent();
        boolean isSelf = currentStudentId != null && currentStudentId.equals(st.getId());
        return new AssignmentLeaderboardEntryDto(
                rank, st.getId(), st.getName(), st.getAvatar(), st.getColor(),
                s.getScore(), s.getDurationMs(), s.isTeacherSynced(), s.getSubmittedAt(), isSelf,
                s.isTeacherSynced() ? 0 : s.getAttemptCount());
    }

    private static Map<String, Object> vocabularyDetails(VocabularyReviewSession session) {
        return Map.of("ghostSessionId", session.getId().toString(), "vocabularyMode", session.getMode());
    }

    private static List<Map<String, Object>> vocabularyAnswers(VocabularyReviewSession session) {
        return session.getAnswers().stream().map(answer -> {
            Map<String, Object> stored = new LinkedHashMap<>(Map.of(
                    "cardId", answer.cardId().toString(),
                    "word", answer.word(),
                    "studentAnswer", answer.studentAnswer(),
                    "isCorrect", answer.isCorrect(),
                    "corrected", answer.corrected(),
                    "attempts", answer.attempts(),
                    "correctAnswer", answer.correctAnswer()));
            if (answer.srsRating() != null) stored.put("srsRating", answer.srsRating());
            return stored;
        }).toList();
    }

    @Transactional
    public SubmissionDto updateScoreOrDate(UUID id, UpdateSubmissionRequest req) {
        SubmissionEntity sub = submissionRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài nộp."));
        if (req.score() != null) {
            if (req.score() < 0 || req.score() > 100) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Điểm phải nằm trong khoảng 0 đến 100.");
            }
            sub.setScore(req.score());
        }
        boolean moved = false;
        if (req.submittedAt() != null && !req.submittedAt().isBlank()) {
            Instant newDay = DateTimeUtils.parseCustomDate(req.submittedAt());
            sub.setSubmittedAt(newDay);
            // The review schedule reads completedAt when the class was in personal SRS mode: the teacher's new
            // day must move it too, otherwise the spaced-repetition due date would not change at all.
            if (sub.getCompletedAt() != null) sub.setCompletedAt(newDay);
            moved = true;
        }
        if (moved && VocabularySessionService.isVocabulary(sub.getAssignment())) {
            vocabularyService.lockCatalog();
            UUID studentId = sub.getStudent().getId();
            vocabularyService.lockStudent(studentId);
            sub = submissionRepository.save(sub);
            submissionRepository.flush();
            vocabularyService.recalculateForStudent(studentId);
            return toDto(sub);
        }
        if (req.marks() != null) WritingGrading.mark(sub, req.marks(), req.feedback());
        sub = submissionRepository.save(sub);
        return toDto(sub);
    }

    @Transactional
    public void delete(UUID id) {
        vocabularyService.lockCatalog();
        SubmissionEntity sub = submissionRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài nộp."));
        UUID studentId = sub.getStudent().getId();
        boolean vocabulary = VocabularySessionService.isVocabulary(sub.getAssignment());
        if (vocabulary) {
            vocabularyService.lockStudent(studentId);
            vocabularySessionRepository.deleteByStudentIdAndAssignmentId(studentId, sub.getAssignment().getId());
        }

        submissionRepository.delete(sub);
        submissionRepository.flush();

        if (vocabulary) {
            vocabularyService.recalculateForStudent(studentId);
        }
    }

    @Transactional
    public TeacherSyncResponse teacherSync(TeacherSyncRequest req) {
        if (req == null || req.mode() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Thiếu chế độ đồng bộ giáo viên.");
        }
        int synced = 0;
        int skipped = 0;

        if ("SELECTED_STUDENTS".equalsIgnoreCase(req.mode())) {
            AssignmentEntity assignment = assignmentRepository.findById(req.assignmentId().trim())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập."));
            List<StudentEntity> targets = resolveSyncStudents(req);
            for (StudentEntity st : targets) {
                if (syncSingleAssignmentForStudent(assignment, st, "Đồng bộ chỉ định")) synced++;
                else skipped++;
            }
            return new TeacherSyncResponse(synced, skipped);
        }

        if ("ALL_PAST".equalsIgnoreCase(req.mode())) {
            LocalDate cutoff = (req.beforeDate() != null && !req.beforeDate().isBlank())
                    ? DateTimeUtils.toLocalDateVn(DateTimeUtils.parseCustomDate(req.beforeDate()))
                    : DateTimeUtils.todayVn();
            List<StudentEntity> students = studentRepository.findAllByOrderByCreatedAtAsc();
            List<AssignmentEntity> pastAssigns = assignmentRepository.findAll().stream()
                    .filter(a -> !a.isHidden())
                    .filter(a -> DateTimeUtils.toLocalDateVn(a.getCreatedAt()).isBefore(cutoff))
                    .toList();

            for (AssignmentEntity a : pastAssigns) {
                for (StudentEntity st : students) {
                    if (syncSingleAssignmentForStudent(a, st, "Đồng bộ bài tập cũ")) synced++;
                    else skipped++;
                }
            }
            return new TeacherSyncResponse(synced, skipped);
        }

        throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Chế độ đồng bộ không hợp lệ: " + req.mode());
    }

    @Transactional
    public int deleteFakeSubmissions() {
        List<SubmissionEntity> fakes = submissionRepository.findAllWithRefsOrderBySubmittedAtDesc().stream()
                .filter(s -> !s.isTeacherSynced())
                .filter(this::isFakeAutoSubmit)
                .toList();
        submissionRepository.deleteAll(fakes);
        return fakes.size();
    }

    private boolean syncSingleAssignmentForStudent(AssignmentEntity assignment, StudentEntity student, String note) {
        Optional<SubmissionEntity> existingOpt = submissionRepository.findByAssignmentIdAndStudentId(assignment.getId(), student.getId());
        if (existingOpt.isPresent()) {
            SubmissionEntity existing = existingOpt.get();
            if (existing.getDurationMs() > 0 && !existing.isTeacherSynced() && !isFakeAutoSubmit(existing)) {
                return false; // Never overwrite real student work
            }
        }

        SubmissionEntity sub = existingOpt.orElseGet(SubmissionEntity::new);
        sub.setAssignment(assignment);
        sub.setStudent(student);
        sub.setScore(100);
        sub.setDurationMs(0);
        sub.setTeacherSynced(true);
        sub.setSubmittedAt(DateTimeUtils.atVn2359(DateTimeUtils.toLocalDateVn(assignment.getCreatedAt())));
        sub.setFeedback(note);
        sub.setDetails(Map.of("auto_submit", true, "isTeacherSynced", true, "note", note, "syncedAt", Instant.now().toString()));
        populateDummyAnswers(sub, assignment);
        submissionRepository.save(sub);
        return true;
    }

    private List<StudentEntity> resolveSyncStudents(TeacherSyncRequest req) {
        List<StudentEntity> result = new ArrayList<>();
        if (req.studentIds() != null) {
            for (UUID id : req.studentIds()) {
                studentRepository.findById(id).ifPresent(result::add);
            }
        }
        if (result.isEmpty() && req.studentNames() != null) {
            for (String name : req.studentNames()) {
                studentRepository.findByNameIgnoreCase(name).ifPresent(result::add);
            }
        }
        return result;
    }

    private void populateDummyAnswers(SubmissionEntity sub, AssignmentEntity a) {
        switch (a.getType()) {
            case "vocabulary", "repetition" -> {
                List<Map<String, Object>> ans = (a.getVocabCards() != null ? a.getVocabCards() : List.<Map<String, Object>>of())
                        .stream()
                        .map(c -> Map.<String, Object>of(
                                "word", String.valueOf(c.getOrDefault("word", "")),
                                "studentAnswer", String.valueOf(c.getOrDefault("word", "")),
                                "isCorrect", true,
                                "correctAnswer", String.valueOf(c.getOrDefault("word", ""))
                        ))
                        .toList();
                sub.setVocabAnswers(ans);
            }
            case "vocab_context" -> {
                List<Map<String, Object>> ans = (a.getKeywords() != null ? a.getKeywords() : List.<Map<String, Object>>of())
                        .stream()
                        .map(k -> Map.<String, Object>of(
                                "word", String.valueOf(k.getOrDefault("word", "")),
                                "studentAnswer", String.valueOf(k.getOrDefault("answer", "")),
                                "isCorrect", true,
                                "correctAnswer", String.valueOf(k.getOrDefault("answer", ""))
                        ))
                        .toList();
                sub.setVocabAnswers(ans);
            }
            case "multiple_choice" -> {
                List<Map<String, Object>> ans = (a.getQuestions() != null ? a.getQuestions() : List.<Map<String, Object>>of())
                        .stream()
                        .map(q -> Map.<String, Object>of(
                                "questionId", q.getOrDefault("id", 0),
                                "studentAnswer", String.valueOf(q.getOrDefault("answer", "")),
                                "isCorrect", true,
                                "correctAnswer", String.valueOf(q.getOrDefault("answer", "")),
                                "explanation", String.valueOf(q.getOrDefault("explanation", ""))
                        ))
                        .toList();
                sub.setQuizAnswers(ans);
            }
            case "rewrite_vocab" -> {
                if (WritingGrading.hasTasks(a)) {
                    sub.setQuizAnswers(WritingGrading.synced(a));
                    return;
                }
                List<String> words = (a.getKeywords() != null ? a.getKeywords() : List.<Map<String, Object>>of())
                        .stream().map(k -> String.valueOf(k.getOrDefault("word", ""))).toList();
                sub.setRewriteAnswers(Map.of("studentText", "Synced by Teacher", "foundKeywords", words, "missingKeywords", List.of()));
            }
            default -> {
                // dictation, shadowing, grammar
            }
        }
    }

    private void scoreAndPopulate(SubmissionEntity sub, AssignmentEntity a, SubmitRequest req, SubmissionEntity previous) {
        switch (a.getType()) {
            case "vocab_context" -> {
                List<Map<String, Object>> keywords = a.getKeywords() != null ? a.getKeywords() : List.of();
                List<Map<String, Object>> incoming = req.vocabAnswers() != null ? req.vocabAnswers() : List.of();
                List<String> overrides = req.overriddenWords() != null ? req.overriddenWords() : List.of();

                List<Map<String, Object>> graded = new ArrayList<>();
                int correct = 0;
                for (Map<String, Object> kw : keywords) {
                    String word = String.valueOf(kw.getOrDefault("word", ""));
                    String correctAns = String.valueOf(kw.getOrDefault("answer", ""));
                    String studentAns = incoming.stream()
                            .filter(i -> word.equalsIgnoreCase(String.valueOf(i.getOrDefault("word", ""))))
                            .map(i -> String.valueOf(i.getOrDefault("studentAnswer", "")))
                            .findFirst().orElse("");
                    boolean ok = !studentAns.isBlank()
                            && (overrides.stream().anyMatch(word::equalsIgnoreCase) || meaningMatches(kw, studentAns));
                    if (ok) correct++;
                    graded.add(Map.of(
                            "word", word,
                            "studentAnswer", studentAns,
                            "isCorrect", ok,
                            "correctAnswer", correctAns
                    ));
                }
                int score = keywords.isEmpty() ? (req.score() != null ? req.score() : 0) : Math.round((correct * 100.0f) / keywords.size());
                sub.setScore(clampScore(score));
                sub.setVocabAnswers(graded);
            }
            case "vocabulary", "repetition" -> {
                List<Map<String, Object>> answers = req.vocabAnswers() != null ? req.vocabAnswers() : List.of();
                sub.setVocabAnswers(answers);
                if (!answers.isEmpty()) {
                    long correctCount = answers.stream().filter(ans -> Boolean.TRUE.equals(ans.get("isCorrect"))).count();
                    int computed = Math.round((correctCount * 100.0f) / answers.size());
                    sub.setScore(clampScore(computed));
                } else {
                    sub.setScore(clampScore(req.score() != null ? req.score() : 0));
                }
            }
            case "multiple_choice" -> {
                List<Map<String, Object>> questions = a.getQuestions() != null ? a.getQuestions() : List.of();
                List<Map<String, Object>> incoming = req.quizAnswers() != null ? req.quizAnswers() : List.of();
                List<Map<String, Object>> graded = new ArrayList<>();
                Map<String, Integer> wrongAreas = new LinkedHashMap<>();
                int correct = 0;

                for (Map<String, Object> q : questions) {
                    String qId = String.valueOf(q.getOrDefault("id", ""));
                    String ans = String.valueOf(q.getOrDefault("answer", ""));
                    String explanation = String.valueOf(q.getOrDefault("explanation", ""));
                    String area = String.valueOf(q.getOrDefault("knowledgeArea", "")).trim();
                    if (area.isEmpty() || "null".equals(area)) area = "Khác";
                    String studentAns = incoming.stream()
                            .filter(i -> qId.equals(String.valueOf(i.getOrDefault("questionId", i.getOrDefault("id", "")))))
                            .map(i -> String.valueOf(i.getOrDefault("studentAnswer", "")))
                            .findFirst().orElse("");
                    boolean ok = switch (String.valueOf(q.get("kind"))) {
                        case "gap" -> gapAnswerMatches(q, studentAns);
                        case "fix", "order" -> GrammarLesson.answerMatches(q, studentAns);
                        default -> studentAns.trim().equalsIgnoreCase(ans.trim());
                    };
                    if (ok) correct++;
                    else wrongAreas.merge(area, 1, Integer::sum);

                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("questionId", q.get("id"));
                    item.put("studentAnswer", studentAns);
                    item.put("isCorrect", ok);
                    item.put("correctAnswer", ans);
                    item.put("explanation", explanation);
                    item.put("knowledgeArea", area);
                    graded.add(item);
                }
                int score = questions.isEmpty() ? (req.score() != null ? req.score() : 0) : Math.round((correct * 100.0f) / questions.size());
                String feedback = wrongAreas.isEmpty()
                        ? "Tuyệt vời, bạn đã nắm vững các kiến thức trong bài!"
                        : "Hệ thống nhận thấy bạn cần ôn tập thêm các mảng kiến thức sau:\n" +
                          String.join("\n", wrongAreas.entrySet().stream().map(e -> "- " + e.getKey() + " (sai " + e.getValue() + " câu)").toList());
                sub.setScore(clampScore(score));
                sub.setQuizAnswers(graded);
                sub.setFeedback(req.feedback() != null ? req.feedback() : feedback);
            }
            case "grammar" -> {
                sub.setScore(100);
                sub.setFeedback(req.feedback() != null ? req.feedback() : "Chúc mừng bạn đã đọc xong tài liệu ngữ pháp!");
            }
            case "rewrite_vocab" -> {
                if (WritingGrading.hasTasks(a)) {
                    WritingGrading.grade(sub, a, req.quizAnswers());
                    return;
                }
                String text = req.rewriteText();
                if (text == null && req.rewriteAnswers() != null && req.rewriteAnswers().get("studentText") != null) {
                    text = String.valueOf(req.rewriteAnswers().get("studentText"));
                }
                String safeText = text != null ? text : "";
                String textLower = safeText.toLowerCase();
                List<Map<String, Object>> keywords = a.getKeywords() != null ? a.getKeywords() : List.of();
                Set<String> seenKw = new LinkedHashSet<>();
                List<String> found = new ArrayList<>();
                List<String> missing = new ArrayList<>();
                for (Map<String, Object> kw : keywords) {
                    String w = String.valueOf(kw.getOrDefault("word", "")).trim();
                    if (w.isEmpty() || !seenKw.add(w.toLowerCase())) continue;
                    String wLower = w.toLowerCase();
                    boolean matched = wLower.contains(" ")
                            ? textLower.contains(wLower)
                            : java.util.regex.Pattern.compile("(?i)(?<![a-z0-9])" + java.util.regex.Pattern.quote(wLower) + "(?![a-z0-9])")
                                .matcher(safeText).find();
                    if (matched) found.add(w);
                    else missing.add(w);
                }
                int total = found.size() + missing.size();
                int score = total == 0 ? (req.score() != null ? req.score() : 0) : Math.round((found.size() * 100.0f) / total);
                sub.setScore(clampScore(score));
                sub.setRewriteAnswers(Map.of("studentText", safeText, "foundKeywords", found, "missingKeywords", missing));
            }
            case "dictation" -> {
                List<Map<String, Object>> results = req.dictationResults() != null ? req.dictationResults() : List.of();
                int score;
                if (!results.isEmpty()) {
                    double sum = results.stream().mapToDouble(r -> toDouble(r.get("accuracy"))).sum();
                    score = (int) Math.round(sum / results.size());
                } else {
                    score = req.score() != null ? req.score() : 0;
                }
                sub.setScore(clampScore(score));
                sub.setDictationResults(results);
                gradeComprehension(sub, a, req.quizAnswers());
                if (req.feedback() != null) sub.setFeedback(req.feedback());
            }
            case "shadowing" -> {
                List<Map<String, Object>> results = req.shadowingResults() != null ? req.shadowingResults() : List.of();
                int newScore;
                if (!results.isEmpty()) {
                    double sum = results.stream().mapToDouble(r -> toDouble(r.get("accuracy"))).sum();
                    newScore = (int) Math.round(sum / results.size());
                } else {
                    newScore = req.score() != null ? req.score() : 0;
                }
                boolean hasRealPrev = previous != null && !previous.isTeacherSynced() && previous.getDurationMs() > 0;
                int keptScore = hasRealPrev ? Math.max(previous.getScore(), newScore) : newScore;
                sub.setScore(clampScore(keptScore));
                sub.setShadowingResults(results);
            }
            default -> sub.setScore(clampScore(req.score() != null ? req.score() : 0));
        }
    }

    private int clampScore(int s) {
        return Math.max(0, Math.min(100, s));
    }

    /** Listening comprehension questions on a dictation lesson: graded here from the lesson, never from a score the client sends. */
    static void gradeComprehension(SubmissionEntity sub, AssignmentEntity a, List<Map<String, Object>> incoming) {
        List<Map<String, Object>> questions = a.getQuestions() != null ? a.getQuestions() : List.of();
        if (questions.isEmpty() || incoming == null) return;
        List<Map<String, Object>> graded = new ArrayList<>();
        int correct = 0;
        for (Map<String, Object> q : questions) {
            String qId = String.valueOf(q.getOrDefault("id", ""));
            String studentAns = incoming.stream()
                    .filter(i -> qId.equals(String.valueOf(i.getOrDefault("questionId", i.getOrDefault("id", "")))))
                    .map(i -> String.valueOf(i.getOrDefault("studentAnswer", "")))
                    .findFirst().orElse("");
            boolean ok = comprehensionAnswerMatches(q, studentAns);
            if (ok) correct++;
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("questionId", q.get("id"));
            item.put("studentAnswer", studentAns);
            item.put("isCorrect", ok);
            item.put("correctAnswer", String.valueOf(q.getOrDefault("answer", "")));
            item.put("explanation", String.valueOf(q.getOrDefault("explanation", "")));
            graded.add(item);
        }
        Map<String, Object> details = new LinkedHashMap<>(sub.getDetails() != null ? sub.getDetails() : Map.of());
        details.put("comprehension", Map.of("correct", correct, "total", questions.size(), "answers", graded));
        sub.setDetails(details);
    }

    /** Every meaning of a context word counts; same rule as `meaningMatches` in the web app. */
    static boolean meaningMatches(Map<String, Object> keyword, String studentAnswer) {
        return FuzzyMatchUtils.isFuzzyMatch(studentAnswer, String.valueOf(keyword.getOrDefault("answer", "")), 0.8)
                || (keyword.get("accept") instanceof List<?> accepted
                && accepted.stream().anyMatch(x -> FuzzyMatchUtils.isFuzzyMatch(studentAnswer, String.valueOf(x), 0.8)));
    }

    static boolean comprehensionAnswerMatches(Map<String, Object> question, String studentAnswer) {
        String typed = normalizeAnswer(studentAnswer);
        if (typed.isEmpty()) return false;
        String answer = String.valueOf(question.getOrDefault("answer", ""));
        if (!"gap".equals(question.get("kind"))) return typed.equals(normalizeAnswer(answer)) && !otherMoney(answer, studentAnswer);
        // A gap is also right when dictation would call it perfect (7 = seven, £15 = 15 pounds).
        List<Object> answers = new ArrayList<>(List.of(answer));
        if (question.get("accept") instanceof List<?> accepted) answers.addAll(accepted);
        return answers.stream().map(String::valueOf)
                .anyMatch(x -> (typed.equals(normalizeAnswer(x)) && !otherMoney(x, studentAnswer)) || DictationWords.perfect(x, studentAnswer));
    }

    /** "$15" is not "£15", although they compare alike once punctuation is dropped. A missing symbol is fine. */
    private static boolean otherMoney(String answer, String typed) {
        String a = Cjk.foldWidth(answer).replaceAll("[^£$€]", "");
        String b = typed == null ? "" : Cjk.foldWidth(typed).replaceAll("[^£$€]", "");
        return !a.isEmpty() && !b.isEmpty() && a.charAt(0) != b.charAt(0);
    }

    static boolean gapAnswerMatches(Map<String, Object> question, String studentAnswer) {
        String typed = normalizeGapAnswer(studentAnswer);
        if (typed.isEmpty()) return false;
        if (typed.equals(normalizeGapAnswer(String.valueOf(question.getOrDefault("answer", ""))))) return true;
        return question.get("accept") instanceof List<?> accepted
                && accepted.stream().anyMatch(x -> typed.equals(normalizeGapAnswer(String.valueOf(x))));
    }

    /** Same rule as `normalizeGapAnswer` in the web app. Apostrophes, hyphens and accents count, so "its" is not "it's". */
    private static String normalizeGapAnswer(String s) {
        String text = Cjk.foldWidth(s).replaceAll("[\\u2018\\u2019]", "'").toLowerCase(Locale.ROOT);
        // In Chinese and Japanese neither punctuation nor spaces count.
        if (Cjk.has(text)) return text.replaceAll("[\\p{P}\\p{Z}\\s]", "");
        return text.replaceAll("[ \t\n\r\\u00a0]+", " ").replaceAll("[ .!?\\u3002]+$", "").trim();
    }

    /**
     * Same rule as `normalizeAnswer` in the web app: lower case, letters and digits only, single spaces.
     * Chinese and Japanese keep their characters, and spaces do not count there.
     */
    static String normalizeAnswer(String s) {
        if (s == null) return "";
        String text = Cjk.foldWidth(s).toLowerCase();
        if (Cjk.has(text)) return text.replaceAll("[^\\p{L}\\p{N}\\p{M}]", "");
        return text.replaceAll("[^\\p{L}\\p{N}\\s]", "").replaceAll("\\s+", " ").trim();
    }

    private double toDouble(Object v) {
        if (v instanceof Number n) return n.doubleValue();
        try { return v != null ? Double.parseDouble(String.valueOf(v)) : 0.0; }
        catch (Exception e) { return 0.0; }
    }

    private boolean isFakeAutoSubmit(SubmissionEntity s) {
        if (s.isTeacherSynced() || s.getDurationMs() > 0) return false;
        String detailsStr = s.getDetails() != null ? s.getDetails().toString() : "";
        if ("grammar".equals(s.getAssignment().getType())) {
            return detailsStr.contains("auto_submit");
        }
        boolean hasAnswers = (s.getVocabAnswers() != null && !s.getVocabAnswers().isEmpty())
                || (s.getQuizAnswers() != null && !s.getQuizAnswers().isEmpty())
                || (s.getDictationResults() != null && !s.getDictationResults().isEmpty())
                || (s.getShadowingResults() != null && !s.getShadowingResults().isEmpty())
                || (s.getRewriteAnswers() != null && !s.getRewriteAnswers().isEmpty());
        return detailsStr.contains("auto_submit") || !hasAnswers;
    }

    public SubmissionDto toDto(SubmissionEntity e) {
        return toDto(e, null, null, null);
    }

    private SubmissionDto toDto(
            SubmissionEntity e,
            String attemptOutcome,
            Integer lastAttemptScore,
            Integer lastAttemptDurationMs
    ) {
        return new SubmissionDto(
                e.getId(),
                e.getAssignment().getId(),
                e.getAssignment().getTitle(),
                e.getAssignment().getType(),
                e.getStudent().getId(),
                e.getStudent().getName(),
                e.getScore(),
                e.getVocabAnswers(),
                e.getQuizAnswers(),
                e.getRewriteAnswers(),
                e.getDictationResults(),
                e.getShadowingResults(),
                e.getDetails(),
                e.getFeedback(),
                e.getDurationMs(),
                e.isTeacherSynced(),
                e.getSubmittedAt(),
                attemptOutcome,
                lastAttemptScore,
                lastAttemptDurationMs,
                e.isTeacherSynced() ? 0 : e.getAttemptCount(),
                null,
                e.getCompletedAt()
        );
    }
}
