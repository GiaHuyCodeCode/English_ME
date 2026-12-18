package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.entity.*;
import com.englishtracker.repository.*;
import com.englishtracker.service.CatchupService.CatchupState;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CatchupServiceTest {
    private final StudentCatchupRepository grants = mock(StudentCatchupRepository.class);
    private final AssignmentRepository assignments = mock(AssignmentRepository.class);
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final GhostPaceConfigRepository settings = mock(GhostPaceConfigRepository.class);
    private final VocabularyService vocabulary = mock(VocabularyService.class);
    private final CatchupService service = new CatchupService(grants, assignments, submissions, students, settings, vocabulary);

    private final List<StudentCatchupEntity> saved = new ArrayList<>();
    private final GhostPaceConfigEntity cfg = new GhostPaceConfigEntity();
    private final LocalDate today = DateTimeUtils.todayVn();
    private final StudentEntity student = newStudent(today.minusDays(1));

    CatchupServiceTest() {
        cfg.setSrsMode("personal");
        when(settings.findById((short) 1)).thenReturn(Optional.of(cfg));
        when(vocabulary.lockStudent(student.getId())).thenReturn(student);
        when(grants.save(any())).thenAnswer(inv -> { saved.add(inv.getArgument(0)); return inv.getArgument(0); });
        when(grants.findByStudentId(student.getId())).thenAnswer(inv -> new ArrayList<>(saved));
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of());
    }

    private static StudentEntity newStudent(LocalDate joined) {
        StudentEntity s = new StudentEntity();
        s.setId(UUID.randomUUID());
        s.setName("Mới");
        s.setCreatedAt(DateTimeUtils.atVnNoon(joined));
        return s;
    }

    private static AssignmentEntity lesson(String id, String type, LocalDate created, int words) {
        AssignmentEntity a = new AssignmentEntity();
        a.setId(id);
        a.setType(type);
        a.setCreatedAt(DateTimeUtils.atVnNoon(created));
        if (words > 0) {
            List<Map<String, Object>> cards = new ArrayList<>();
            for (int i = 0; i < words; i++) cards.add(Map.of("word", id + i));
            a.setVocabCards(cards);
        }
        return a;
    }

    @Test
    void noEligibleLessonsMeansNoGrantsAndEmptyState() {
        var old = lesson("a", "dictation", today.minusDays(5), 0);
        var joinedFirst = newStudent(today.minusDays(30));
        when(vocabulary.lockStudent(joinedFirst.getId())).thenReturn(joinedFirst);
        when(grants.findByStudentId(joinedFirst.getId())).thenReturn(List.of());
        when(submissions.findByStudentIdWithRefs(joinedFirst.getId())).thenReturn(List.of());
        assertEquals(new CatchupState(List.of(), 0), service.stateFor(joinedFirst.getId(), List.of(old)));
        verify(grants, never()).save(any());
    }

    @Test
    void grantsOldestLessonOfEachTypeWhenClassHasNothingToday() {
        var visible = List.of(lesson("v1", "vocabulary", today.minusDays(9), 8),
                lesson("v2", "vocabulary", today.minusDays(8), 8),
                lesson("d1", "dictation", today.minusDays(7), 0));
        CatchupState st = service.stateFor(student.getId(), visible);
        assertEquals(Set.of("v1", "d1", "v2"), st.open().stream().map(CatchupService.OpenCatchup::assignmentId).collect(java.util.stream.Collectors.toSet()));
        assertEquals(3, st.remaining());
    }

    @Test
    void classLessonTodayOfATypeSuppressesThatTypesGrant() {
        var visible = List.of(lesson("v1", "vocabulary", today.minusDays(9), 8),
                lesson("vToday", "vocabulary", today, 8),
                lesson("d1", "dictation", today.minusDays(7), 0));
        CatchupState st = service.stateFor(student.getId(), visible);
        assertEquals(List.of("d1"), st.open().stream().map(CatchupService.OpenCatchup::assignmentId).toList());
        assertEquals(2, st.remaining());
    }

    @Test
    void repeatedCallsGrantOnce() {
        var visible = List.of(lesson("v1", "vocabulary", today.minusDays(9), 8),
                lesson("d1", "dictation", today.minusDays(7), 0));
        service.stateFor(student.getId(), visible);
        int after = saved.size();
        service.stateFor(student.getId(), visible);
        assertEquals(after, saved.size());
        assertEquals(2, after);
    }

    @Test
    void hiddenGrantIsNotShown() {
        var d1 = lesson("d1", "dictation", today.minusDays(7), 0);
        service.stateFor(student.getId(), List.of(d1));
        CatchupState st = service.stateFor(student.getId(), List.of());
        assertEquals(List.of(), st.open());
    }

    @Test
    void classModeReturnsEmptyStateWithoutTouchingRepositories() {
        cfg.setSrsMode("class");
        assertEquals(CatchupState.empty(), service.stateFor(student.getId(), List.of(lesson("d1", "dictation", today.minusDays(7), 0))));
        verifyNoInteractions(grants, submissions, vocabulary);
    }

    @Test
    void markCompletedSetsTimeOnceAndIgnoresUnknownAssignment() {
        var row = new StudentCatchupEntity(student.getId(), "d1", today);
        when(grants.findByStudentIdAndAssignmentId(student.getId(), "d1")).thenReturn(Optional.of(row));
        when(grants.findByStudentIdAndAssignmentId(student.getId(), "nope")).thenReturn(Optional.empty());
        Instant first = Instant.parse("2026-12-18T05:00:00Z");
        service.markCompleted(student.getId(), "d1", first);
        service.markCompleted(student.getId(), "d1", first.plusSeconds(600));
        service.markCompleted(student.getId(), "nope", first);
        assertEquals(first, row.getCompletedAt());
        verify(grants, times(1)).save(row);
    }

    @Test
    void remainingCountsEligibleLessonsNotYetDone() {
        var visible = List.of(lesson("d1", "dictation", today.minusDays(9), 0),
                lesson("d2", "dictation", today.minusDays(8), 0),
                lesson("g1", "grammar", today.minusDays(7), 0));
        var sub = new SubmissionEntity();
        sub.setAssignment(visible.get(0));
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(sub));
        assertEquals(2, service.stateFor(student.getId(), visible).remaining());
    }
}
