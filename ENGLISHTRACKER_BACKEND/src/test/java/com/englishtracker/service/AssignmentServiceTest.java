package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.AssignmentDtos.AssignmentUpsertRequest;
import com.englishtracker.dto.AssignmentDtos.SrPreviewItem;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.GhostPaceConfigRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabCardRepository;
import com.englishtracker.repository.VocabProgressRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class AssignmentServiceTest {
    private final AssignmentRepository assignments = mock(AssignmentRepository.class);
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final VocabCardRepository cards = mock(VocabCardRepository.class);
    private final VocabProgressRepository progress = mock(VocabProgressRepository.class);
    private final VocabularyService vocabulary = mock(VocabularyService.class);
    private final VocabularySessionService sessions = mock(VocabularySessionService.class);
    private final GhostPaceConfigRepository classSettings = mock(GhostPaceConfigRepository.class);
    private final AssignmentService service = new AssignmentService(
            assignments, submissions, students, cards, progress, vocabulary, sessions,
            classSettings, mock(org.springframework.transaction.PlatformTransactionManager.class),
            com.englishtracker.config.AppLanguage.EN);

    private static SrPreviewItem srItem(String action, LocalDate target) {
        return new SrPreviewItem("daily-review-" + target, "SR", target, 1, action, 1, List.of(), "");
    }

    @Test
    void autoSrPublishesOnlyNewOrChangedReviewsWhoseDayHasComeSinceTheSwitchWasOn() {
        LocalDate today = LocalDate.of(2026, 12, 3);
        LocalDate since = LocalDate.of(2026, 12, 1);
        List<SrPreviewItem> items = List.of(
                srItem("NEW", today),
                srItem("UPDATE", today.minusDays(1)),
                srItem("NEW", today.plusDays(1)),       // planned for tomorrow: not yet
                srItem("NEW", since.minusDays(1)),      // before the switch: no backlog flood
                srItem("UNCHANGED", today),
                srItem("DELETE", today));
        List<LocalDate> due = AssignmentService.dueForAutoPublish(items, today, since).stream()
                .map(SrPreviewItem::targetDate).toList();
        assertEquals(List.of(today, today.minusDays(1)), due);
    }

    @Test
    void autoSrIsSkippedWhenTheSwitchIsOff() {
        com.englishtracker.entity.GhostPaceConfigEntity cfg = new com.englishtracker.entity.GhostPaceConfigEntity();
        cfg.setAutoSrEnabled(false);
        when(classSettings.findById((short) 1)).thenReturn(Optional.of(cfg));
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of());
        service.listAssignments(false, null, null, null);
        verify(assignments, never()).findByTypeOrderByCreatedAtDesc("vocabulary");
    }

    private final CatchupService catchup = mock(CatchupService.class);

    private void srsMode(String mode, boolean autoSr) {
        var cfg = new com.englishtracker.entity.GhostPaceConfigEntity();
        cfg.setAutoSrEnabled(autoSr);
        when(classSettings.findById((short) 1)).thenReturn(Optional.of(cfg));
        when(catchup.isPersonal(any())).thenReturn("personal".equals(mode));
        service.setCatchup(catchup);
    }

    @Test
    void publishSrIsNotBlockedBecauseSomeStudentsArePersonal() {
        srsMode("personal", false);
        org.junit.jupiter.api.Assertions.assertDoesNotThrow(() -> service.publishSr(List.of()));
    }

    private AssignmentEntity dailyReview() {
        AssignmentEntity r = grammar("daily-review-2026-12-10", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        r.setType("repetition");
        return r;
    }

    @Test
    void personalModeHidesGeneratedDailyReviewsFromStudents() {
        srsMode("personal", false);
        UUID studentId = UUID.randomUUID();
        var lesson = grammar("g-1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(dailyReview(), lesson));
        var state = new CatchupService.CatchupState(List.of(), 2);
        when(catchup.stateFor(eq(studentId), any())).thenReturn(state);

        var result = service.listAssignmentsForStudent(studentId);
        assertEquals(List.of("g-1"), result.assignments().stream().map(a -> a.id()).toList());
        assertEquals(state, result.catchup());
    }

    @Test
    void classModeKeepsDailyReviewsAndReturnsEmptyCatchup() {
        srsMode("class", false);
        var lesson = grammar("g-1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(dailyReview(), lesson));

        var result = service.listAssignmentsForStudent(UUID.randomUUID());
        assertEquals(2, result.assignments().size());
        assertEquals(CatchupService.CatchupState.empty(), result.catchup());
        verify(catchup, never()).stateFor(any(), any());
    }

    @Test
    void futureDatedAssignmentIsHiddenFromStudentListAndGetById() {
        AssignmentEntity todayAssign = grammar("today-1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        AssignmentEntity futureAssign = grammar("future-1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn().plusDays(1)));
        AssignmentEntity hiddenAssign = grammar("hidden-1", true, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));

        when(assignments.findAll()).thenReturn(List.of(todayAssign, futureAssign, hiddenAssign));
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(todayAssign, futureAssign, hiddenAssign));
        when(assignments.findById("future-1")).thenReturn(Optional.of(futureAssign));
        when(assignments.findById("hidden-1")).thenReturn(Optional.of(hiddenAssign));

        assertTrue(AssignmentService.isFutureCreated(futureAssign));
        assertFalse(AssignmentService.isFutureCreated(todayAssign));

        var studentList = service.listAssignments(false, null, null, null);
        assertEquals(List.of("today-1"), studentList.stream().map(a -> a.id()).toList());

        var adminList = service.listAssignments(true, null, null, null);
        assertEquals(3, adminList.size());

        ApiException futureEx = assertThrows(ApiException.class, () -> service.getById("future-1", false));
        assertEquals(HttpStatus.NOT_FOUND, futureEx.getStatus());
        ApiException hiddenEx = assertThrows(ApiException.class, () -> service.getById("hidden-1", false));
        assertEquals(HttpStatus.NOT_FOUND, hiddenEx.getStatus());
        assertEquals("future-1", service.getById("future-1", true).id());
    }

    @Test
    void teacherPatchUnhideFutureThrows409AndMovingCreatedAtToTodayUnlocks() {
        AssignmentEntity future = grammar("f-patch", true, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn().plusDays(3)));
        future.setScheduled(true);
        when(assignments.findById("f-patch")).thenReturn(Optional.of(future));
        when(assignments.save(any(AssignmentEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        AssignmentUpsertRequest unhideReq = new AssignmentUpsertRequest(
                null, null, null, null, null, null, null, null, null, null, null, null,
                null, false, null, null, null, null, null, null, null, null
        );
        ApiException ex = assertThrows(ApiException.class, () -> service.update("f-patch", unhideReq));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("FUTURE_ASSIGNMENT_LOCKED", ex.getCode());

        String todayStr = DateTimeUtils.todayVn().toString();
        AssignmentUpsertRequest moveAndUnhide = new AssignmentUpsertRequest(
                null, null, null, null, null, null, null, null, null, null, null, null,
                null, false, false, null, null, todayStr, null, null, null, null
        );
        var updated = service.update("f-patch", moveAndUnhide);
        assertFalse(updated.isHidden());
        assertEquals(DateTimeUtils.todayVn(), DateTimeUtils.toLocalDateVn(updated.createdAt()));
    }

    @Test
    void dueDateAndClearDueDateAndVocabSyncOnUpdate() {
        AssignmentEntity existing = new AssignmentEntity();
        existing.setId("v1");
        existing.setTitle("Vocab 1");
        existing.setType("vocabulary");
        existing.setVocabCards(List.of(Map.of("word", "alpha", "meaning", "m")));
        existing.setCreatedAt(DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        when(assignments.findById("v1")).thenReturn(Optional.of(existing));
        when(assignments.save(any(AssignmentEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        var setDue = new AssignmentUpsertRequest(
                null, null, null, null, null, null, null, null, null, null, null, null,
                null, null, null, null, null, null, null, null, "2026-12-15", false
        );
        var dto1 = service.update("v1", setDue);
        assertEquals(LocalDate.of(2026, 12, 15), dto1.dueDate());
        verify(sessions, times(1)).syncPublishedAssignment(existing);

        var keepDue = new AssignmentUpsertRequest(
                null, "Vocab 1 Edited", null, null, null, null, null, null, null, null, null, null,
                null, null, null, null, null, null, null, null, null, null
        );
        var dto2 = service.update("v1", keepDue);
        assertEquals(LocalDate.of(2026, 12, 15), dto2.dueDate());

        var clearDue = new AssignmentUpsertRequest(
                null, null, null, null, null, null, null, null, null, null, null, null,
                null, null, null, null, null, null, null, null, "2026-12-20", true
        );
        var dto3 = service.update("v1", clearDue);
        assertNull(dto3.dueDate());
    }

    @Test
    void getClassProgressCountsActiveStudentsWithRealOrSyncedSubmissions() {
        StudentEntity s1 = student("An");
        StudentEntity s2 = student("Binh");
        StudentEntity s3 = student("Chi");
        StudentEntity inactive = student("Inactive");

        AssignmentEntity a1 = grammar("a1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        AssignmentEntity a2 = grammar("a2", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        AssignmentEntity hidden = grammar("h1", true, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));

        SubmissionEntity realSub = sub(a1, s1, 12_000, false);
        SubmissionEntity syncedSub = sub(a1, s2, 0, true);
        SubmissionEntity fakeZeroSub = sub(a1, s3, 0, false);
        SubmissionEntity inactiveSub = sub(a1, inactive, 10_000, false);

        when(students.findAllActiveOrderByCreatedAtAsc()).thenReturn(List.of(s1, s2, s3));
        when(assignments.findAll()).thenReturn(List.of(a1, a2, hidden));
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(a1, a2, hidden));
        when(submissions.findByAssignmentIdsWithRefs(List.of("a1", "a2")))
                .thenReturn(List.of(realSub, syncedSub, fakeZeroSub, inactiveSub));

        var res = service.getClassProgress();
        assertEquals(3, res.totalStudents());
        assertEquals(2, res.progressByAssignment().size());

        var p1 = res.progressByAssignment().get("a1");
        assertEquals(2, p1.completedCount());
        assertEquals(3, p1.totalStudents());
        assertEquals(List.of(s1.getId(), s2.getId()),
                p1.completedStudents().stream().map(c -> c.studentId()).toList());

        var p2 = res.progressByAssignment().get("a2");
        assertEquals(0, p2.completedCount());
        assertEquals(3, p2.totalStudents());
        assertNull(res.progressByAssignment().get("h1"));
    }

    @Test
    void anEmptyLinkedQuizRemovesTheLinkAndALeftOutOneKeepsIt() {
        AssignmentEntity pdf = grammar("pdf-1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        pdf.setLinkedAssignmentId("quiz-1");
        when(assignments.findById("pdf-1")).thenReturn(Optional.of(pdf));
        when(assignments.save(any(AssignmentEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        service.update("pdf-1", linkRequest(null));
        assertEquals("quiz-1", pdf.getLinkedAssignmentId());
        service.update("pdf-1", linkRequest(""));
        assertNull(pdf.getLinkedAssignmentId(), "the column is a foreign key, so it must be null and not blank");
    }

    private static AssignmentUpsertRequest linkRequest(String linkedAssignmentId) {
        return new AssignmentUpsertRequest(null, null, null, null, null, null, null, null, null, null, null, null,
                null, null, null, null, linkedAssignmentId, null, null, null, null, null);
    }

    @Test
    void theRewriteLessonOfAContextLessonIsCreatedOnlyWhenAskedAndKeepsItsDueDateAndMeanings() {
        when(assignments.save(any(AssignmentEntity.class))).thenAnswer(inv -> inv.getArgument(0));
        List<Map<String, Object>> words = List.of(Map.of("word", "happy", "answer", "hạnh phúc", "accept", List.of("vui")));

        assertNull(service.create(contextLesson(words, null)).generatedRewriteAssignment());

        var rewrite = service.create(contextLesson(words, true)).generatedRewriteAssignment();
        assertEquals(LocalDate.of(2026, 12, 30), rewrite.dueDate());
        assertEquals(words, rewrite.keywords());
        assertTrue(rewrite.passage().contains("tiếng Anh"), "the learner is asked to write in English");
    }

    private static AssignmentUpsertRequest contextLesson(List<Map<String, Object>> words, Boolean withRewrite) {
        return new AssignmentUpsertRequest(null, "C1", "vocab_context", "Vocab", "She felt [happy].", words,
                null, null, null, null, null, null, null, null, null, null, null, null, withRewrite, null, "2026-12-30", null);
    }

    private static AssignmentEntity grammar(String id, boolean hidden, Instant createdAt) {
        AssignmentEntity a = new AssignmentEntity();
        a.setId(id);
        a.setTitle("Grammar " + id);
        a.setType("grammar");
        a.setPassage("Notes");
        a.setHidden(hidden);
        a.setCreatedAt(createdAt);
        return a;
    }

    private static StudentEntity student(String name) {
        StudentEntity s = new StudentEntity();
        s.setId(UUID.randomUUID());
        s.setName(name);
        s.setAvatar(name.substring(0, 1));
        s.setColor("#8B5CF6");
        return s;
    }

    private static SubmissionEntity sub(AssignmentEntity a, StudentEntity st, int durationMs, boolean synced) {
        SubmissionEntity s = new SubmissionEntity();
        s.setId(UUID.randomUUID());
        s.setAssignment(a);
        s.setStudent(st);
        s.setScore(90);
        s.setDurationMs(durationMs);
        s.setTeacherSynced(synced);
        s.setSubmittedAt(Instant.now());
        return s;
    }

    @Test
    void grammarLessonsAreCheckedAndOtherQuizzesAreNot() {
        String rules = "{\"schemaVersion\":1,\"rules\":[{\"title\":\"A\",\"text\":\"B\"}]}";
        Map<String, Object> fix = Map.of("id", 1, "kind", "fix", "question", "She have it.", "answer", "She has it.");
        Map<String, Object> order = Map.of("id", 2, "kind", "order", "question", "Q", "answer", "I am here.");
        assertDoesNotThrow(() -> GrammarLesson.validate(rules, List.of(fix, order)));
        // Quizzes saved before grammar lessons stay valid, whatever they hold.
        assertDoesNotThrow(() -> GrammarLesson.validate("{ a text", List.of(Map.of("answer", "A"), Map.of("answer", "A"))));
        assertDoesNotThrow(() -> GrammarLesson.validate(null, List.of(Map.of("id", 1, "kind", "gap", "answer", "x"))));

        refused("Quy tắc 1", "{\"rules\":[{\"title\":\"A\"}]}", fix);
        refused("Quy tắc 1", "{\"rules\":[{\"text\":\"A\"}]}", fix);
        refused("quy tắc", "{\"rules\":[]}", fix);
        refused("Câu 2", rules, fix, fix);
        refused("Câu 1", rules, Map.of("id", 1, "kind", "fix", "question", "she has it", "answer", "She has it."));
        refused("Câu 1", null, Map.of("id", 1, "kind", "order", "question", "Q", "answer", "Go home."));
        ApiException ex = assertThrows(ApiException.class, () -> service.create(new AssignmentUpsertRequest(
                null, "G1", "multiple_choice", "Grammar", rules, null, List.of(Map.of("id", 1, "question", "Q")), null, null, null, null, null,
                null, null, null, null, null, null, null, null, null, null)));
        assertTrue(ex.getMessage().contains("Câu 1"));
    }

    @SafeVarargs
    private static void refused(String message, String passage, Map<String, Object>... questions) {
        ApiException ex = assertThrows(ApiException.class, () -> GrammarLesson.validate(passage, List.of(questions)));
        assertTrue(ex.getMessage().contains(message), ex.getMessage());
    }
}
