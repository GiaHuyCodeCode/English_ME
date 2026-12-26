package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.controller.StudentController;
import com.englishtracker.dto.StudentInsightsDtos.StudentInsightsDto;
import com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswerResult;
import com.englishtracker.entity.*;
import com.englishtracker.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class StudentInsightsServiceTest {
    private final StudentRepository students = mock(StudentRepository.class);
    private final VocabProgressRepository progress = mock(VocabProgressRepository.class);
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final VocabularyReviewSessionRepository sessions = mock(VocabularyReviewSessionRepository.class);
    private final CatchupService catchup = mock(CatchupService.class);
    private final GhostPaceConfigRepository settings = mock(GhostPaceConfigRepository.class);
    private final StudentInsightsService service = spy(new StudentInsightsService(
            students, progress, submissions, sessions, catchup, settings, mock(JdbcTemplate.class)));
    private final LocalDate today = DateTimeUtils.todayVn();

    private static VocabProgressEntity item(int stage) {
        var p = new VocabProgressEntity();
        p.setStage((short) stage);
        return p;
    }

    private static SubmissionEntity sub(Instant submittedAt, Instant completedAt, int durationMs, boolean synced) {
        var s = new SubmissionEntity();
        s.setSubmittedAt(submittedAt);
        s.setCompletedAt(completedAt);
        s.setDurationMs(durationMs);
        s.setTeacherSynced(synced);
        return s;
    }

    private StudentEntity knownStudent() {
        var st = new StudentEntity();
        st.setId(UUID.randomUUID());
        st.setName("An");
        st.setCreatedAt(DateTimeUtils.atVnNoon(today.minusDays(20)));
        when(students.findById(st.getId())).thenReturn(Optional.of(st));
        when(progress.findByStudentIdWithRefs(st.getId())).thenReturn(List.of());
        when(submissions.findByStudentIdWithRefs(st.getId())).thenReturn(List.of());
        when(sessions.findByStudentIdAndCompletedAtGreaterThanEqual(eq(st.getId()), any())).thenReturn(List.of());
        when(settings.findById((short) 1)).thenReturn(Optional.empty());
        doReturn(List.of()).when(service).recentReviews(any(), any());
        return st;
    }

    @Test
    void stageCountsBucketsByStageAndCapsAtFive() {
        int[] counts = StudentInsightsService.stageCounts(List.of(item(0), item(1), item(1), item(3), item(5), item(7)));
        assertArrayEquals(new int[] {2, 0, 1, 0, 2}, counts);
    }

    @Test
    void accuracyIsNullWithoutReviews() {
        assertNull(StudentInsightsService.accuracy(0, 0));
    }

    @Test
    void accuracyIsFractionOfCorrect() {
        assertEquals(0.75, StudentInsightsService.accuracy(3, 4), 1e-9);
    }

    @Test
    void activeDaysAreDistinctVnDatesInWindowAscending() {
        var times = List.of(DateTimeUtils.atVnNoon(today), DateTimeUtils.atVn0500(today),
                DateTimeUtils.atVnNoon(today.minusDays(2)), DateTimeUtils.atVnNoon(today.minusDays(40)));
        assertEquals(List.of(today.minusDays(2).toString(), today.toString()),
                StudentInsightsService.activeDays(times, today, 30));
    }

    @Test
    void lateWorkMarksCompletedAtDayActive() {
        var st = knownStudent();
        var late = sub(DateTimeUtils.atVnNoon(today.minusDays(5)), DateTimeUtils.atVnNoon(today), 60_000, false);
        var plain = sub(DateTimeUtils.atVnNoon(today.minusDays(3)), null, 60_000, false);
        when(submissions.findByStudentIdWithRefs(st.getId())).thenReturn(List.of(late, plain));
        assertEquals(List.of(today.minusDays(3).toString(), today.toString()), service.insights(st.getId()).activeDays());
    }

    @Test
    void teacherSyncedAndZeroDurationSubmissionsAreNotActive() {
        var st = knownStudent();
        when(submissions.findByStudentIdWithRefs(st.getId())).thenReturn(List.of(
                sub(DateTimeUtils.atVnNoon(today), null, 60_000, true),
                sub(DateTimeUtils.atVnNoon(today.minusDays(1)), null, 0, false)));
        assertEquals(List.of(), service.insights(st.getId()).activeDays());
    }

    @Test
    void emptyStudentGivesZerosAndNullCatchup() {
        var st = knownStudent();
        StudentInsightsDto dto = service.insights(st.getId());
        assertEquals(st.getId(), dto.studentId());
        assertEquals(0, dto.srs().learned());
        assertArrayEquals(new int[5], dto.srs().stageCounts());
        assertEquals(0, dto.srs().overdue());
        assertNull(dto.srs().reviewAccuracy30d());
        assertNull(dto.catchup());
        assertEquals(List.of(), dto.activeDays());
    }

    private static VocabularyReviewSession session(String assignmentId, Instant completedAt, boolean... correct) {
        var session = mock(VocabularyReviewSession.class);
        when(session.getAssignmentId()).thenReturn(assignmentId);
        when(session.getCompletedAt()).thenReturn(completedAt);
        List<SessionAnswerResult> answers = new ArrayList<>();
        for (boolean c : correct) answers.add(new SessionAnswerResult(UUID.randomUUID(), "w", "a", c, false, 1, "a"));
        when(session.getAnswers()).thenReturn(answers);
        return session;
    }

    @Test
    void accuracyMergesRatingsWithReviewSessionAnswersButNotLessonPractice() {
        var st = knownStudent();
        doReturn(List.of(new StudentInsightsService.ReviewRow("good", Instant.now()),
                new StudentInsightsService.ReviewRow("again", Instant.now()),
                new StudentInsightsService.ReviewRow("easy", Instant.now()),
                new StudentInsightsService.ReviewRow("v2:again", Instant.now()),
                new StudentInsightsService.ReviewRow("v2:lapse", Instant.now()))).when(service).recentReviews(any(), any());
        var review = session(null, Instant.now(), true, false);
        var practice = session("lesson-1", Instant.now(), false, false, false, false, false);
        when(sessions.findByStudentIdAndCompletedAtGreaterThanEqual(eq(st.getId()), any())).thenReturn(List.of(review, practice));
        assertEquals(3.0 / 7, service.insights(st.getId()).srs().reviewAccuracy30d(), 1e-9); // 3 correct of 7
    }

    @Test
    void sessionWithNoAnswersIsTolerated() {
        var st = knownStudent();
        var session = mock(VocabularyReviewSession.class);
        when(session.getAnswers()).thenReturn(null);
        when(sessions.findByStudentIdAndCompletedAtGreaterThanEqual(eq(st.getId()), any())).thenReturn(List.of(session));
        assertNull(service.insights(st.getId()).srs().reviewAccuracy30d());
    }

    @Test
    void lessonSessionsAndFlashcardReviewsMarkDaysActive() {
        var st = knownStudent();
        var practice = session("lesson-1", DateTimeUtils.atVnNoon(today.minusDays(2)), true);
        when(sessions.findByStudentIdAndCompletedAtGreaterThanEqual(eq(st.getId()), any())).thenReturn(List.of(practice));
        doReturn(List.of(new StudentInsightsService.ReviewRow("good", DateTimeUtils.atVnNoon(today.minusDays(4)))))
                .when(service).recentReviews(any(), any());
        assertEquals(List.of(today.minusDays(4).toString(), today.minusDays(2).toString()),
                service.insights(st.getId()).activeDays());
    }

    @Test
    void unknownStudentIs404() {
        var id = UUID.randomUUID();
        when(students.findById(id)).thenReturn(Optional.empty());
        var ex = assertThrows(ApiException.class, () -> service.insights(id));
        assertEquals(404, ex.getStatus().value());
    }

    @Test
    void insightsEndpointIsAdminOnly() throws Exception {
        var m = StudentController.class.getMethod("insights", UUID.class);
        assertEquals("hasRole('ADMIN')", m.getAnnotation(PreAuthorize.class).value());
    }
}
