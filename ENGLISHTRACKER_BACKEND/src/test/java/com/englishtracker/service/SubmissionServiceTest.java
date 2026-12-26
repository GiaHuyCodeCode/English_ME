package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.common.SentenceScoring;
import com.englishtracker.dto.SubmissionDtos.SubmitRequest;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.DailyTrackingRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabularyReviewSessionRepository;
import com.englishtracker.service.gacha.HeroGateService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class SubmissionServiceTest {
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final AssignmentRepository assignments = mock(AssignmentRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final StudentService studentService = mock(StudentService.class);
    private final VocabularyService vocabularyService = mock(VocabularyService.class);
    private final SubmissionService service = new SubmissionService(
            submissions, assignments, students, mock(DailyTrackingRepository.class),
            studentService, vocabularyService, mock(VocabularySessionService.class),
            mock(VocabularyReviewSessionRepository.class));

    @Test
    void teacherMovingTheDayOfAVocabularySubmissionMovesItsReviewTimeAndRebuildsProgress() {
        StudentEntity student = student("Mới");
        AssignmentEntity vocab = mcAssignment("v-1", false, Instant.now().minusSeconds(3 * 86_400L));
        vocab.setType("vocabulary");
        SubmissionEntity sub = new SubmissionEntity();
        sub.setAssignment(vocab);
        sub.setStudent(student);
        sub.setSubmittedAt(Instant.now());
        sub.setCompletedAt(Instant.now());
        UUID id = UUID.randomUUID();
        when(submissions.findById(id)).thenReturn(Optional.of(sub));
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        service.updateScoreOrDate(id, new com.englishtracker.dto.SubmissionDtos.UpdateSubmissionRequest(null, "2026-12-21T12:00:00+07:00"));

        Instant yesterday = Instant.parse("2026-12-21T05:00:00Z");
        assertEquals(yesterday, sub.getSubmittedAt());
        assertEquals(yesterday, sub.getCompletedAt(), "personal-mode review time follows the teacher's day");
        verify(vocabularyService).recalculateForStudent(student.getId());
    }

    @Test
    void aCatchupLessonIsFiledOnTheDayTheStudentReallyDidItNotOnItsCreationDay() {
        var catchup = mock(CatchupService.class);
        when(catchup.isPersonal(any())).thenReturn(true);
        service.setCatchup(catchup);
        StudentEntity student = student("Mới");
        AssignmentEntity assign = mcAssignment("old-1", false, Instant.now().minusSeconds(10 * 86_400L));
        when(catchup.isCatchupLesson(student.getId(), "old-1")).thenReturn(true);
        when(assignments.findById("old-1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("old-1", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        Instant before = Instant.now();
        service.submit(mcRequest("old-1", 1, "A", 10_000), student.getId(), false, null);

        var captor = org.mockito.ArgumentCaptor.forClass(SubmissionEntity.class);
        verify(submissions).save(captor.capture());
        SubmissionEntity saved = captor.getValue();
        assertFalse(saved.getSubmittedAt().isBefore(before), "submitted today, not at 23:59 of the creation day");
        assertEquals(saved.getSubmittedAt(), saved.getCompletedAt());
    }

    @Test
    void submitInPersonalModeStoresRealCompletionTimeNotTheCreationDay() {
        var catchup = mock(CatchupService.class);
        when(catchup.isPersonal(any())).thenReturn(true);
        service.setCatchup(catchup);
        StudentEntity student = student("Muộn");
        Instant createdThreeDaysAgo = Instant.now().minusSeconds(3 * 86_400L);
        AssignmentEntity assign = mcAssignment("late-1", false, createdThreeDaysAgo);
        when(assignments.findById("late-1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("late-1", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        Instant before = Instant.now();
        service.submit(mcRequest("late-1", 1, "A", 10_000), student.getId(), false, null);

        var captor = org.mockito.ArgumentCaptor.forClass(SubmissionEntity.class);
        verify(submissions).save(captor.capture());
        SubmissionEntity saved = captor.getValue();
        assertFalse(saved.getCompletedAt().isBefore(before));
        assertTrue(saved.getCompletedAt().isBefore(Instant.now().plusSeconds(5)));
        assertTrue(saved.getSubmittedAt().isBefore(before.minusSeconds(86_400)), "submittedAt still counts on the creation day");
    }

    @Test
    void submitInClassModeLeavesTheCompletionTimeEmptySoTheScheduleStaysOnTheClassCalendar() {
        var catchup = mock(CatchupService.class);
        when(catchup.isPersonal(any())).thenReturn(false);
        service.setCatchup(catchup);
        StudentEntity student = student("Lớp");
        AssignmentEntity assign = mcAssignment("cls-1", false, Instant.now().minusSeconds(3 * 86_400L));
        when(assignments.findById("cls-1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("cls-1", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        service.submit(mcRequest("cls-1", 1, "A", 10_000), student.getId(), false, null);

        var captor = org.mockito.ArgumentCaptor.forClass(SubmissionEntity.class);
        verify(submissions).save(captor.capture());
        assertNull(captor.getValue().getCompletedAt());
    }

    @Test
    void aDictationKeepsItsRealHandInTimeWithoutMovingTheSchedule() {
        StudentEntity student = student("Trễ");
        AssignmentEntity assign = mcAssignment("dic-1", false, Instant.now().minusSeconds(40 * 86_400L));
        assign.setType("dictation");
        when(assignments.findById("dic-1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("dic-1", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        Instant before = Instant.now();
        service.submit(mcRequest("dic-1", 1, "A", 10_000), student.getId(), false, null);

        var captor = org.mockito.ArgumentCaptor.forClass(SubmissionEntity.class);
        verify(submissions).save(captor.capture());
        SubmissionEntity saved = captor.getValue();
        assertFalse(Instant.parse((String) saved.getDetails().get("handedInAt")).isBefore(before));
        assertNull(saved.getCompletedAt());
        assertTrue(saved.getSubmittedAt().isBefore(before.minusSeconds(86_400)));
    }

    @Test
    void studentSubmissionMarksCatchupCompletedButAdminSubmissionDoesNot() {
        var catchup = mock(CatchupService.class);
        service.setCatchup(catchup);
        StudentEntity student = student("Bù");
        AssignmentEntity assign = mcAssignment("cu-1", false, Instant.now().minusSeconds(3 * 86_400L));
        when(assignments.findById("cu-1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("cu-1", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        service.submit(mcRequest("cu-1", 1, "A", 10_000), student.getId(), false, null);
        verify(catchup).markCompleted(eq(student.getId()), eq("cu-1"), any(Instant.class));

        service.submit(new SubmitRequest("cu-1", student.getId(), null, null, 10_000,
                null, null, List.of(Map.of("questionId", 1, "studentAnswer", "A")),
                null, null, null, null, null, null, null, null, null), null, true, null);
        verify(catchup, times(1)).markCompleted(any(), any(), any());
    }

    @Test
    void leaderboardLeavesOutStudentsWhoDidTheLessonAsCatchup() {
        var catchup = mock(CatchupService.class);
        service.setCatchup(catchup);
        StudentEntity onTime = student("Đúng hạn");
        StudentEntity late = student("Học bù");
        AssignmentEntity assign = mcAssignment("lb-1", false, Instant.now().minusSeconds(3600));
        when(assignments.findById("lb-1")).thenReturn(Optional.of(assign));
        when(submissions.findByAssignmentIdWithRefsOrderByRank("lb-1")).thenReturn(List.of(
                realSubmission(assign, late, 100, 5_000), realSubmission(assign, onTime, 80, 9_000)));
        when(catchup.catchupStudentIds("lb-1")).thenReturn(java.util.Set.of(late.getId()));

        var lb = service.getAssignmentLeaderboard("lb-1", false, onTime.getId());
        assertEquals(1, lb.entries().size());
        assertEquals(onTime.getId(), lb.entries().get(0).studentId());
        assertEquals(1, lb.entries().get(0).rank());
        assertEquals(1, lb.totalParticipants());
    }

    @Test
    void bestAttemptOverwritesOnHigherScoreAndFasterTie() {
        StudentEntity student = student("An");
        AssignmentEntity assign = mcAssignment("a1", false, Instant.now().minusSeconds(3600));
        SubmissionEntity existing = realSubmission(assign, student, 50, 20_000);
        when(assignments.findById("a1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("a1", student.getId())).thenReturn(Optional.of(existing));
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        var higher = service.submit(mcRequest("a1", 1, "A", 35_000), student.getId(), false, null);
        assertEquals("IMPROVED", higher.attemptOutcome());
        assertEquals(100, higher.score());
        assertEquals(35_000, higher.durationMs());
        assertEquals(100, higher.lastAttemptScore());
        assertEquals(35_000, higher.lastAttemptDurationMs());

        existing.setUpdatedAt(Instant.now().minusSeconds(10));
        var faster = service.submit(mcRequest("a1", 1, "A", 18_000), student.getId(), false, null);
        assertEquals("IMPROVED", faster.attemptOutcome());
        assertEquals(100, faster.score());
        assertEquals(18_000, faster.durationMs());
    }

    @Test
    void bestAttemptKeepsRecordOnLowerScoreOrSlowerEqualTie() {
        StudentEntity student = student("Binh");
        AssignmentEntity assign = mcAssignment("a2", false, Instant.now().minusSeconds(3600));
        SubmissionEntity existing = realSubmission(assign, student, 100, 20_000);
        when(assignments.findById("a2")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("a2", student.getId())).thenReturn(Optional.of(existing));
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        var lower = service.submit(mcRequest("a2", 1, "B", 5_000), student.getId(), false, null);
        assertEquals("KEPT_BEST", lower.attemptOutcome());
        assertEquals(100, lower.score());
        assertEquals(20_000, lower.durationMs());
        assertEquals(0, lower.lastAttemptScore());
        assertEquals(5_000, lower.lastAttemptDurationMs());

        var slower = service.submit(mcRequest("a2", 1, "A", 25_000), student.getId(), false, null);
        assertEquals("KEPT_BEST", slower.attemptOutcome());
        assertEquals(100, slower.score());
        assertEquals(20_000, slower.durationMs());
        assertEquals(100, slower.lastAttemptScore());
        assertEquals(25_000, slower.lastAttemptDurationMs());

        var equal = service.submit(mcRequest("a2", 1, "A", 20_000), student.getId(), false, null);
        assertEquals("KEPT_BEST", equal.attemptOutcome());
        assertEquals(100, existing.getScore());
        assertEquals(20_000, existing.getDurationMs());
        assertEquals(4, existing.getAttemptCount());
        verify(submissions, times(3)).save(existing);
    }

    @Test
    void realAttemptOverwritesTeacherSyncedSubmission() {
        StudentEntity student = student("Chi");
        AssignmentEntity assign = mcAssignment("a3", false, Instant.now().minusSeconds(3600));
        SubmissionEntity synced = new SubmissionEntity();
        synced.setId(UUID.randomUUID());
        synced.setAssignment(assign);
        synced.setStudent(student);
        synced.setScore(100);
        synced.setDurationMs(0);
        synced.setTeacherSynced(true);
        synced.setUpdatedAt(Instant.now().minusSeconds(10));
        when(assignments.findById("a3")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("a3", student.getId())).thenReturn(Optional.of(synced));
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        var res = service.submit(mcRequest("a3", 1, "B", 15_000), student.getId(), false, null);
        assertEquals("CREATED", res.attemptOutcome());
        assertFalse(res.isTeacherSynced());
        assertEquals(0, res.score());
        assertEquals(15_000, res.durationMs());
    }

    @Test
    void assignmentLeaderboardSeparatesRealAndSyncedAndBlocksHiddenOrFutureForStudent() {
        StudentEntity s1 = student("An");
        StudentEntity s2 = student("Binh");
        StudentEntity s3 = student("Chi");
        AssignmentEntity assign = mcAssignment("a4", false, Instant.now().minusSeconds(3600));
        SubmissionEntity subFast = realSubmission(assign, s1, 100, 12_000);
        SubmissionEntity subSlow = realSubmission(assign, s2, 100, 25_000);
        SubmissionEntity subSynced = new SubmissionEntity();
        subSynced.setId(UUID.randomUUID());
        subSynced.setAssignment(assign);
        subSynced.setStudent(s3);
        subSynced.setScore(100);
        subSynced.setDurationMs(0);
        subSynced.setTeacherSynced(true);
        subSynced.setSubmittedAt(Instant.now());

        when(assignments.findById("a4")).thenReturn(Optional.of(assign));
        when(submissions.findByAssignmentIdWithRefsOrderByRank("a4")).thenReturn(List.of(subSlow, subSynced, subFast));

        var lb = service.getAssignmentLeaderboard("a4", false, s2.getId());
        assertEquals(3, lb.totalParticipants());
        assertEquals(2, lb.entries().size());
        assertEquals(1, lb.syncedEntries().size());
        assertEquals(s1.getId(), lb.entries().get(0).studentId());
        assertEquals(1, lb.entries().get(0).rank());
        assertFalse(lb.entries().get(0).isSelf());
        assertEquals(s2.getId(), lb.entries().get(1).studentId());
        assertEquals(2, lb.entries().get(1).rank());
        assertTrue(lb.entries().get(1).isSelf());
        assertEquals(0, lb.syncedEntries().get(0).rank());
        assertTrue(lb.syncedEntries().get(0).isTeacherSynced());
    }

    @Test
    void studentCannotViewHiddenOrFutureLeaderboardOrSubmitToIt() {
        StudentEntity s1 = student("An");
        AssignmentEntity hidden = mcAssignment("h1", true, Instant.now().minusSeconds(3600));
        AssignmentEntity future = mcAssignment("f1", false, DateTimeUtils.atVnNoon(DateTimeUtils.todayVn().plusDays(2)));
        when(assignments.findById("h1")).thenReturn(Optional.of(hidden));
        when(assignments.findById("f1")).thenReturn(Optional.of(future));
        when(submissions.findByAssignmentIdWithRefsOrderByRank("h1")).thenReturn(List.of());
        when(submissions.findByAssignmentIdWithRefsOrderByRank("f1")).thenReturn(List.of());

        ApiException e1 = assertThrows(ApiException.class, () -> service.getAssignmentLeaderboard("h1", false, s1.getId()));
        assertEquals(HttpStatus.NOT_FOUND, e1.getStatus());
        ApiException e2 = assertThrows(ApiException.class, () -> service.getAssignmentLeaderboard("f1", false, s1.getId()));
        assertEquals(HttpStatus.NOT_FOUND, e2.getStatus());
        ApiException e3 = assertThrows(ApiException.class, () -> service.submit(mcRequest("f1", 1, "A", 10_000), s1.getId(), false, null));
        assertEquals(HttpStatus.NOT_FOUND, e3.getStatus());

        assertEquals(0, service.getAssignmentLeaderboard("h1", true, null).totalParticipants());
        assertEquals(0, service.getAssignmentLeaderboard("f1", true, null).totalParticipants());
    }

    @Test
    void studentBlockedByHeroGateThrowsConflictAndDoesNotSaveSubmission() {
        SubmissionService gatedService = new SubmissionService(
                submissions, assignments, students, mock(DailyTrackingRepository.class),
                studentService, vocabularyService, mock(VocabularySessionService.class),
                mock(VocabularyReviewSessionRepository.class)
        );
        HeroGateService heroGateService = mock(HeroGateService.class);
        ReflectionTestUtils.setField(gatedService, "heroGateService", heroGateService);

        StudentEntity student = student("Locked");
        AssignmentEntity assign = mcAssignment("g1", false, Instant.now().minusSeconds(3600));
        when(assignments.findById("g1")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        doThrow(new ApiException(HttpStatus.CONFLICT, "HERO_REQUIRED", "Cần mở hết 4 rương khởi đầu."))
                .when(heroGateService).requireUnlocked(student.getId());

        ApiException ex = assertThrows(
                ApiException.class,
                () -> gatedService.submit(mcRequest("g1", 1, "A", 12_000), student.getId(), false, null)
        );
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("HERO_REQUIRED", ex.getCode());
        verify(heroGateService).requireUnlocked(student.getId());
        verify(submissions, never()).save(any());
    }

    @Test
    void adminBypassesHeroGateOnSubmit() {
        SubmissionService gatedService = new SubmissionService(
                submissions, assignments, students, mock(DailyTrackingRepository.class),
                studentService, vocabularyService, mock(VocabularySessionService.class),
                mock(VocabularyReviewSessionRepository.class)
        );
        HeroGateService heroGateService = mock(HeroGateService.class);
        ReflectionTestUtils.setField(gatedService, "heroGateService", heroGateService);

        StudentEntity student = student("Target");
        AssignmentEntity assign = mcAssignment("g2", false, Instant.now().minusSeconds(3600));
        when(assignments.findById("g2")).thenReturn(Optional.of(assign));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("g2", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        var req = new SubmitRequest(
                "g2", student.getId(), null, null, 10_000,
                null, null, List.of(Map.of("questionId", 1, "studentAnswer", "A")),
                null, null, null, null, null, null, null, null, null
        );
        var dto = gatedService.submit(req, null, true, null);
        assertEquals(100, dto.score());
        verifyNoInteractions(heroGateService);
        verify(submissions).save(any(SubmissionEntity.class));
    }

    private static StudentEntity student(String name) {
        StudentEntity st = new StudentEntity();
        st.setId(UUID.randomUUID());
        st.setName(name);
        st.setAvatar(name.substring(0, 1));
        st.setColor("#8B5CF6");
        return st;
    }

    @Test
    void comprehensionAnswersOfADictationLessonAreGradedFromTheLessonNotFromTheClient() {
        AssignmentEntity a = new AssignmentEntity();
        a.setType("dictation");
        a.setQuestions(List.of(
                Map.of("id", 1, "kind", "choice", "answer", "B"),
                Map.of("id", 2, "kind", "gap", "answer", "fifteen", "accept", List.of("15")),
                Map.of("id", 3, "kind", "gap", "answer", "Whitfield")));
        SubmissionEntity sub = new SubmissionEntity();
        sub.setDetails(Map.of("scoringVersion", 2, "comprehension", Map.of("correct", 3, "total", 3)));

        SubmissionService.gradeComprehension(sub, a, List.of(
                Map.of("questionId", 1, "studentAnswer", "b"),
                Map.of("questionId", 2, "studentAnswer", " 15 "),
                Map.of("questionId", 3, "studentAnswer", "Whitfeld")));

        @SuppressWarnings("unchecked")
        Map<String, Object> c = (Map<String, Object>) sub.getDetails().get("comprehension");
        assertEquals(2, c.get("correct"));
        assertEquals(3, c.get("total"));
        assertEquals(2, sub.getDetails().get("scoringVersion"));
    }

    @Test
    void aLessonWithoutQuestionsOrWithoutAnswersLeavesDetailsAlone() {
        AssignmentEntity a = new AssignmentEntity();
        a.setType("dictation");
        SubmissionEntity sub = new SubmissionEntity();
        SubmissionService.gradeComprehension(sub, a, List.of(Map.of("questionId", 1, "studentAnswer", "x")));
        assertNull(sub.getDetails());
        a.setQuestions(List.of(Map.of("id", 1, "answer", "A")));
        SubmissionService.gradeComprehension(sub, a, null);
        assertNull(sub.getDetails());
        assertFalse(SubmissionService.comprehensionAnswerMatches(Map.of("id", 1, "answer", "A"), ""));
        assertFalse(SubmissionService.comprehensionAnswerMatches(Map.of("id", 1, "answer", "$10"), "\u00a310"));
    }

    private SubmissionEntity submitQuiz(List<Map<String, Object>> questions, List<Map<String, Object>> answers) {
        StudentEntity student = student("Quiz");
        AssignmentEntity a = mcAssignment("quiz-1", false, Instant.now().minusSeconds(3600));
        a.setQuestions(questions);
        when(assignments.findById("quiz-1")).thenReturn(Optional.of(a));
        when(studentService.resolveRequired(student.getId(), null)).thenReturn(student);
        when(submissions.findByAssignmentIdAndStudentId("quiz-1", student.getId())).thenReturn(Optional.empty());
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> inv.getArgument(0));
        service.submit(new SubmitRequest("quiz-1", null, null, null, 10_000,
                null, null, answers, null, null, null, null, null, null, null, null, null), student.getId(), false, null);
        var captor = org.mockito.ArgumentCaptor.forClass(SubmissionEntity.class);
        verify(submissions).save(captor.capture());
        return captor.getValue();
    }

    @Test
    void aBlankKnowledgeAreaCountsAsOtherInTheFeedback() {
        SubmissionEntity saved = submitQuiz(
                List.of(Map.of("id", 1, "answer", "A", "knowledgeArea", ""), Map.of("id", 2, "answer", "A"),
                        Map.of("id", 3, "answer", "A", "knowledgeArea", " Tenses ")),
                List.of());
        assertTrue(saved.getFeedback().endsWith("- Khác (sai 2 câu)\n- Tenses (sai 1 câu)"), saved.getFeedback());
    }

    @Test
    void aQuizMixesOptionsAndTypedAnswers() {
        SubmissionEntity saved = submitQuiz(
                List.of(Map.of("id", 1, "answer", "B"),
                        Map.of("id", 2, "kind", "gap", "answer", "don't like", "accept", List.of("do not like")),
                        Map.of("id", 3, "kind", "gap", "answer", "its"),
                        Map.of("id", 4, "kind", "gap", "answer", "goes")),
                List.of(Map.of("questionId", 1, "studentAnswer", "b"),
                        Map.of("questionId", 2, "studentAnswer", "Do not  like."),
                        Map.of("questionId", 3, "studentAnswer", "it's")));
        assertEquals(50, saved.getScore());
        assertEquals(List.of(true, true, false, false), saved.getQuizAnswers().stream().map(x -> x.get("isCorrect")).toList());
    }

    @Test
    void sentencesToCorrectOrToPutInOrderAreScoredFromTheLesson() {
        SubmissionEntity saved = submitQuiz(
                List.of(Map.of("id", 1, "kind", "fix", "question", "She have seen it.", "answer", "She has seen it."),
                        Map.of("id", 2, "kind", "order", "question", "Q", "answer", "I have never been there."),
                        Map.of("id", 3, "kind", "order", "question", "Q", "answer", "I have never been there.")),
                List.of(Map.of("questionId", 1, "studentAnswer", "she's seen it"),
                        Map.of("questionId", 2, "studentAnswer", "I have never been there"),
                        Map.of("questionId", 3, "studentAnswer", "I never have been there", "isCorrect", true)));
        assertEquals(67, saved.getScore());
        assertEquals(List.of(true, true, false), saved.getQuizAnswers().stream().map(x -> x.get("isCorrect")).toList());
    }

    /** Same table as GAP_CASES in the web app's quiz-json.test.mjs. */
    @Test
    void gapAnswersFollowTheSameRuleAsTheWebApp() {
        Object[][] cases = {
                {"goes", "goes", true},
                {"goes", "  GOES ", true},
                {"goes", "goes.", true},
                {"goes", "goes ?!", true},
                {"goes", "go", false},
                {"goes", "go es", false},
                {"goes", "", false},
                {"goes", ".", false},
                {"it's", "it’s", true},
                {"it's", "its", false},
                {"its", "it's", false},
                {"have been", "have \t  been", true},
                {"have been", "have\u00a0been", true},
                {"well-known", "well known", false},
                {"3.5", "35", false},
                {"Mr. Smith.", "mr. smith", true},
                {"Đà Nẵng", "đà nẵng", true},
                {"café", "cafe", false},
        };
        for (Object[] c : cases) {
            assertEquals(c[2], SubmissionService.gapAnswerMatches(Map.of("answer", c[0]), (String) c[1]), c[0] + " / " + c[1]);
        }
        assertTrue(SubmissionService.gapAnswerMatches(Map.of("answer", "fifteen", "accept", List.of("15")), " 15. "));
    }

    @Test
    void contextLessonsAcceptEveryMeaningButNeverABlankAnswerMarkedCorrect() {
        AssignmentEntity a = mcAssignment("ctx-1", false, Instant.now().minusSeconds(3600));
        a.setType("vocab_context");
        a.setKeywords(List.of(
                Map.of("word", "happy", "answer", "hạnh phúc", "accept", List.of("vui")),
                Map.of("word", "tired", "answer", "mệt"),
                Map.of("word", "decided", "answer", "quyết định"),
                Map.of("word", "sunny", "answer", "nắng")));

        // Older pages send the word as it is written in the passage, so the self-marked list may differ in case.
        var saved = submitted(a, new SubmitRequest("ctx-1", null, null, null, 10_000,
                List.of(Map.of("word", "happy", "studentAnswer", "vui"),
                        Map.of("word", "tired", "studentAnswer", "  "),
                        Map.of("word", "decided", "studentAnswer", "chốt")),
                List.of("tired", "Decided", "sunny"), null, null, null, null, null, null, null, null, null, null));

        assertEquals(List.of(true, false, true, false), saved.getVocabAnswers().stream().map(x -> x.get("isCorrect")).toList());
        assertEquals(50, saved.getScore());
    }

    @Test
    void sentenceWritingIsGradedFromTheLessonNotFromTheClient() {
        AssignmentEntity a = mcAssignment("w-1", false, Instant.now().minusSeconds(3600));
        a.setType("rewrite_vocab");
        a.setKeywords(List.of(Map.of("word", "Tôi thức dậy lúc 6 giờ.", "answer", "I wake up at six.")));
        a.setQuestions(List.of(
                Map.of("id", 1, "question", "Tôi thức dậy lúc 6 giờ.", "answer", "I wake up at six.", "accept", List.of("I get up at six.")),
                Map.of("id", 2, "question", "Tôi mệt.", "answer", "I am tired."),
                Map.of("id", 3, "question", "Tôi vui.", "answer", "I am happy.")));

        var saved = submitted(a, new SubmitRequest("w-1", null, null, 100, 10_000, null, null,
                List.of(Map.of("questionId", 1, "studentAnswer", "I get up at 6", "accuracy", 5),
                        Map.of("questionId", 2, "studentAnswer", "I tired", "isCorrect", true, "accuracy", 100)),
                null, null, null, null, null, null, null, null, null));

        assertEquals(56, saved.getScore(), "(100 + 67 + 0) / 3");
        assertEquals(List.of(100, 67, 0), saved.getQuizAnswers().stream().map(x -> x.get("accuracy")).toList());
        assertEquals(List.of(true, false, false), saved.getQuizAnswers().stream().map(x -> x.get("isCorrect")).toList());
        assertEquals(List.of("I get up at six.", "I am tired.", "I am happy."), saved.getQuizAnswers().stream().map(x -> x.get("correctAnswer")).toList());
        assertNull(saved.getRewriteAnswers());
    }

    /** src/tests/writing-json.test.mjs runs the same file against the web app. */
    @Test
    void writingAnswersAreGradedLikeTheWebApp() throws Exception {
        JsonNode cases = new ObjectMapper().readTree(getClass().getResourceAsStream("/writing-cases.json"));
        for (JsonNode c : cases.get("sentences")) {
            var best = SentenceScoring.best(c.get("typed").asText(), c.get("answer").asText(), accept(c));
            assertEquals(c.get("accuracy").asInt(), best.accuracy(), c.toString());
            if (c.has("model")) assertEquals(c.get("model").asText(), best.model(), c.toString());
        }
        for (JsonNode c : cases.get("exact")) {
            assertEquals(c.get("ok").asBoolean(), SentenceScoring.matches(c.get("typed").asText(), c.get("answer").asText(), accept(c)), c.toString());
        }
        for (JsonNode c : cases.get("keywords")) {
            AssignmentEntity a = mcAssignment("p-1", false, Instant.now().minusSeconds(3600));
            a.setType("rewrite_vocab");
            a.setQuestions(null);
            a.setKeywords(List.of(Map.of("word", c.get("word").asText(), "answer", "")));
            var saved = submitted(a, new SubmitRequest("p-1", null, null, null, 10_000, null, null, null,
                    c.get("text").asText(), null, null, null, null, null, null, null, null));
            assertEquals(c.get("found").asBoolean() ? 100 : 0, saved.getScore(), c.toString());
        }
        for (JsonNode c : cases.get("essays")) {
            Map<String, Object> essay = new HashMap<>(Map.of("words", c.has("words") ? List.of(new ObjectMapper().convertValue(c.get("words"), String[].class)) : List.of()));
            for (String key : List.of("minWords", "speak")) if (c.has(key)) essay.put(key, c.get(key).asInt());
            assertEquals(c.get("count").asInt(), WritingGrading.wordCount(c.get("text").asText()), c.toString());
            assertEquals(c.get("accuracy").asInt(), WritingGrading.completion(essay, c.get("text").asText(), c.path("seconds").asInt()), c.toString());
        }
        for (JsonNode c : cases.get("bands")) assertEquals(c.get(1).asDouble(), WritingGrading.halfBand(c.get(0).asDouble()), c.toString());
        for (JsonNode c : cases.get("meanings")) {
            Map<String, Object> keyword = Map.of("answer", c.get("answer").asText(), "accept", accept(c));
            assertEquals(c.get("ok").asBoolean(), SubmissionService.meaningMatches(keyword, c.get("typed").asText()), c.toString());
        }
    }

    /** src/tests/listening-questions.test.mjs runs the same file against the web app. */
    @Test
    void listeningGapsAreGradedLikeTheWebApp() throws Exception {
        for (JsonNode c : new ObjectMapper().readTree(getClass().getResourceAsStream("/listening-gap-cases.json"))) {
            Map<String, Object> gap = Map.of("kind", "gap", "answer", c.get("answer").asText(), "accept", accept(c));
            assertEquals(c.get("ok").asBoolean(), SubmissionService.comprehensionAnswerMatches(gap, c.get("typed").asText()), c.toString());
        }
    }

    private static AssignmentEntity essayLesson() {
        AssignmentEntity a = mcAssignment("e-1", false, Instant.now().minusSeconds(3600));
        a.setType("rewrite_vocab");
        a.setQuestions(List.of(
                Map.of("id", 1, "question", "Task 2", "answer", "", "essay", Map.of("exam", "IELTS", "part", "task2", "minWords", 4)),
                Map.of("id", 2, "question", "Look", "answer", "", "essay", Map.of("exam", "TOEIC", "part", "picture", "words", List.of("box")))));
        return a;
    }

    private static SubmitRequest essays(String first, String second, Map<String, Object> details) {
        return new SubmitRequest("e-1", null, null, 100, 60_000, null, null,
                List.of(Map.of("questionId", 1, "studentAnswer", first, "seconds", 90), Map.of("questionId", 2, "studentAnswer", second)),
                null, null, null, null, "Band 9!", details, null, null, null);
    }

    private static final Map<String, Object> BANDS = Map.of("ta", 6, "cc", 6.5, "lr", 6, "gra", 6.5);

    private static Map<String, Object> bandsFor(String text) {
        Map<String, Object> mark = new HashMap<>(BANDS);
        mark.put("studentAnswer", text);
        return mark;
    }

    @Test
    void anEssayGetsOnlyACompletionScoreAndTheLearnerCannotSendAMark() {
        Map<String, Object> forged = Map.of("writing", Map.of("marks", Map.of("1", Map.of("overall", 9))));
        var saved = submitted(essayLesson(), essays("one two", "a box", forged));
        assertEquals(75, saved.getScore());
        assertEquals(2, saved.getQuizAnswers().get(0).get("wordCount"));
        assertEquals(90, saved.getQuizAnswers().get(0).get("seconds"));
        assertNull(saved.getDetails());
        assertNull(saved.getFeedback());
    }

    @Test
    void theTeacherMarksEssaysWithoutChangingTheScoreAndOnlyTheTextThatWasRead() throws Exception {
        var saved = submitted(essayLesson(), essays("one two", "a box", null));
        UUID id = UUID.randomUUID();
        when(submissions.findById(id)).thenReturn(Optional.of(saved));

        service.updateScoreOrDate(id, grading(Map.of("1", bandsFor("one two"), "2", Map.of("score", 3, "studentAnswer", "a box")), " Tốt "));
        assertEquals(75, saved.getScore());
        assertEquals("Tốt", saved.getFeedback());
        assertEquals(Map.of("writing", Map.of("marks", Map.of(
                "1", Map.of("ta", 6.0, "cc", 6.5, "lr", 6.0, "gra", 6.5, "overall", 6.5),
                "2", Map.of("score", 3, "max", 3)))), saved.getDetails());

        for (Map<String, Object> bad : List.<Map<String, Object>>of(Map.of("score", 4), Map.of("score", -1), Map.of("score", 1.5), Map.of("score", "3"), Map.of())) {
            Map<String, Object> mark = new HashMap<>(bad);
            mark.put("studentAnswer", "a box");
            assertThrows(ApiException.class, () -> service.updateScoreOrDate(id, grading(Map.of("2", mark), null)), bad.toString());
        }
        assertEquals("WRITING_CHANGED", assertThrows(ApiException.class,
                () -> service.updateScoreOrDate(id, grading(Map.of("1", bandsFor("an older text")), null))).getCode());
        assertThrows(ApiException.class, () -> service.updateScoreOrDate(id, grading(Map.of("9", bandsFor("")), null)));

        var rule = com.englishtracker.controller.SubmissionController.class
                .getMethod("update", UUID.class, com.englishtracker.dto.SubmissionDtos.UpdateSubmissionRequest.class)
                .getAnnotation(org.springframework.security.access.prepost.PreAuthorize.class);
        assertEquals("hasRole('ADMIN')", rule.value(), "learners cannot mark");
    }

    @Test
    void aSpokenAnswerIsScoredByItsTimeAndPronunciationIsOptional() {
        AssignmentEntity a = essayLesson();
        a.setQuestions(List.of(
                Map.of("id", 1, "question", "Describe a teacher", "answer", "", "essay", Map.of("exam", "IELTS", "part", "part2", "prepare", 60, "speak", 120)),
                Map.of("id", 2, "question", "Your opinion?", "answer", "", "essay", Map.of("exam", "TOEIC", "part", "opinion", "prepare", 45, "speak", 60))));
        var saved = submitted(a, new SubmitRequest("e-1", null, null, 100, 60_000, null, null,
                List.of(Map.of("questionId", 1, "studentAnswer", "", "seconds", 30, "accuracy", 100), Map.of("questionId", 2, "studentAnswer", "I agree", "seconds", 9999)),
                null, null, null, null, null, null, null, null, null));
        assertEquals(75, saved.getScore());
        assertEquals(List.of(30, 60), saved.getQuizAnswers().stream().map(x -> x.get("seconds")).toList());
        assertEquals(List.of(0, 2), saved.getQuizAnswers().stream().map(x -> x.get("wordCount")).toList());

        UUID id = UUID.randomUUID();
        when(submissions.findById(id)).thenReturn(Optional.of(saved));
        service.updateScoreOrDate(id, grading(Map.of("1", Map.of("fc", 6, "lr", 6, "gra", 6.5, "studentAnswer", ""), "2", Map.of("score", 5, "studentAnswer", "I agree")), null));
        assertEquals(Map.of("writing", Map.of("marks", Map.of("1", Map.of("fc", 6.0, "lr", 6.0, "gra", 6.5, "overall", 6.0), "2", Map.of("score", 5, "max", 5)))), saved.getDetails());
        service.updateScoreOrDate(id, grading(Map.of("1", Map.of("fc", 6, "lr", 6, "gra", 6.5, "p", 6.5, "studentAnswer", "")), null));
        assertEquals(Map.of("writing", Map.of("marks", Map.of("1", Map.of("fc", 6.0, "lr", 6.0, "gra", 6.5, "p", 6.5, "overall", 6.5)))), saved.getDetails());
        assertThrows(ApiException.class, () -> service.updateScoreOrDate(id, grading(Map.of("1", Map.of("fc", 6, "lr", 6, "p", 6, "studentAnswer", "")), null)));
        assertThrows(ApiException.class, () -> service.updateScoreOrDate(id, grading(Map.of("1", Map.of("fc", 6, "lr", 6, "gra", 6, "p", 9.5, "studentAnswer", "")), null)));
    }

    private static com.englishtracker.dto.SubmissionDtos.UpdateSubmissionRequest grading(Map<String, Map<String, Object>> marks, String feedback) {
        return new com.englishtracker.dto.SubmissionDtos.UpdateSubmissionRequest(null, null, marks, feedback);
    }

    @Test
    void aRetakeKeepsTheBestScoreButTheNewestEssaysAndDropsTheMarkOfAChangedText() {
        AssignmentEntity a = essayLesson();
        StudentEntity st = student("An");
        SubmissionEntity best = submitted(a, essays("one two three four", "a box", null));
        assertEquals(100, best.getScore());
        best.setId(UUID.randomUUID());
        best.setDetails(Map.of("writing", Map.of("marks", Map.of("1", Map.of("overall", 6.5), "2", Map.of("score", 3, "max", 3)))));
        best.setFeedback("Tốt");
        best.setUpdatedAt(Instant.now());
        when(studentService.resolveRequired(st.getId(), null)).thenReturn(st);
        when(submissions.findByAssignmentIdAndStudentId("e-1", st.getId())).thenReturn(Optional.of(best));

        // Handed in right after the teacher saved a mark: still a new text, not a double click.
        var same = service.submit(essays("one two three four", "a box", null), st.getId(), false, null);
        assertEquals("Tốt", same.feedback());

        var dto = service.submit(essays("new text", "a box", null), st.getId(), false, null);
        assertEquals("KEPT_BEST", dto.attemptOutcome());
        assertEquals(100, dto.score());
        assertEquals("new text", dto.quizAnswers().get(0).get("studentAnswer"));
        assertEquals(Map.of("writing", Map.of("marks", Map.of("2", Map.of("score", 3, "max", 3)))), dto.details());
        assertNull(dto.feedback(), "the comment was about the old text");
    }

    @Test
    void aSpokenRetryInWhichNothingWasHeardKeepsTheMarkedWords() {
        AssignmentEntity a = essayLesson();
        a.setQuestions(List.of(Map.of("id", 1, "question", "Describe a teacher", "answer", "", "essay", Map.of("exam", "IELTS", "part", "part2", "speak", 120))));
        for (int retry : List.of(10, 60)) { // a worse try, then a better one
            StudentEntity st = student("An");
            SubmissionEntity old = submitted(a, spoken("My teacher is kind", 30));
            Map<String, Object> marked = Map.of("writing", Map.of("marks", Map.of("1", Map.of("overall", 6.5))));
            old.setId(UUID.randomUUID());
            old.setDetails(marked);
            old.setFeedback("Tốt");
            old.setUpdatedAt(Instant.now());
            when(studentService.resolveRequired(st.getId(), null)).thenReturn(st);
            when(submissions.findByAssignmentIdAndStudentId("e-1", st.getId())).thenReturn(Optional.of(old));

            var dto = service.submit(spoken("", retry), st.getId(), false, null);
            assertEquals(retry == 10 ? "KEPT_BEST" : "IMPROVED", dto.attemptOutcome());
            assertEquals("My teacher is kind", dto.quizAnswers().get(0).get("studentAnswer"));
            assertEquals(marked, dto.details());
            assertEquals("Tốt", dto.feedback());
        }
    }

    private static SubmitRequest spoken(String heard, int seconds) {
        return new SubmitRequest("e-1", null, null, 100, 60_000, null, null,
                List.of(Map.of("questionId", 1, "studentAnswer", heard, "seconds", seconds)), null, null, null, null, null, null, null, null, null);
    }

    private static List<String> accept(JsonNode c) {
        List<String> out = new ArrayList<>();
        if (c.has("accept")) c.get("accept").forEach(x -> out.add(x.asText()));
        return out;
    }

    private SubmissionEntity submitted(AssignmentEntity a, SubmitRequest req) {
        StudentEntity st = student("An");
        when(assignments.findById(a.getId())).thenReturn(Optional.of(a));
        when(studentService.resolveRequired(st.getId(), null)).thenReturn(st);
        when(submissions.findByAssignmentIdAndStudentId(a.getId(), st.getId())).thenReturn(Optional.empty());
        SubmissionEntity[] saved = new SubmissionEntity[1];
        when(submissions.save(any(SubmissionEntity.class))).thenAnswer(inv -> saved[0] = inv.getArgument(0));
        service.submit(req, st.getId(), false, null);
        return saved[0];
    }

    private static AssignmentEntity mcAssignment(String id, boolean hidden, Instant createdAt) {
        AssignmentEntity a = new AssignmentEntity();
        a.setId(id);
        a.setTitle("MC " + id);
        a.setType("multiple_choice");
        a.setHidden(hidden);
        a.setCreatedAt(createdAt);
        a.setQuestions(List.of(Map.of("id", 1, "answer", "A", "explanation", "ok", "knowledgeArea", "Grammar")));
        return a;
    }

    private static SubmissionEntity realSubmission(AssignmentEntity a, StudentEntity st, int score, int durationMs) {
        SubmissionEntity s = new SubmissionEntity();
        s.setId(UUID.randomUUID());
        s.setAssignment(a);
        s.setStudent(st);
        s.setScore(score);
        s.setDurationMs(durationMs);
        s.setTeacherSynced(false);
        s.setSubmittedAt(Instant.now().minusSeconds(60));
        s.setUpdatedAt(Instant.now().minusSeconds(10));
        return s;
    }

    private static SubmitRequest mcRequest(String assignId, int qId, String ans, int durationMs) {
        return new SubmitRequest(
                assignId, null, null, null, durationMs,
                null, null, List.of(Map.of("questionId", qId, "studentAnswer", ans)),
                null, null, null, null, null, null, null, null, null
        );
    }
}
