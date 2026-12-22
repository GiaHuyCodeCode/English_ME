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
    private final VocabProgressRepository progress = mock(VocabProgressRepository.class);
    private final CatchupService service = new CatchupService(grants, assignments, submissions, students, settings, vocabulary, progress);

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
        s.setSrsMode("personal");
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
        // one lesson per type at a time: the second vocabulary lesson (v2) waits
        assertEquals(Set.of("v1", "d1"), st.open().stream().map(CatchupService.OpenCatchup::assignmentId).collect(java.util.stream.Collectors.toSet()));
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
    void srsModeIsPerStudentAClassStudentGetsNothingWhileAPersonalOneDoesInTheSameClass() {
        var classmate = newStudent(today.minusDays(1));
        classmate.setSrsMode("class");
        when(vocabulary.lockStudent(classmate.getId())).thenReturn(classmate);
        var d1 = lesson("d1", "dictation", today.minusDays(7), 0);
        assertEquals(CatchupState.empty(), service.stateFor(classmate.getId(), List.of(d1)));
        assertEquals(List.of("d1"), ids(service.stateFor(student.getId(), List.of(d1))));
    }

    @Test
    void classModeReturnsEmptyStateWithoutTouchingRepositories() {
        student.setSrsMode("class");
        assertEquals(CatchupState.empty(), service.stateFor(student.getId(), List.of(lesson("d1", "dictation", today.minusDays(7), 0))));
        verifyNoInteractions(grants, submissions);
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

    @Test
    void teacherSummaryCountsOpenRemainingAndOverdueReviewsPerStudent() {
        var visible = new ArrayList<AssignmentEntity>();
        visible.add(lesson("d0", "dictation", today.minusDays(9), 0));
        visible.add(lesson("g1", "grammar", today.minusDays(8), 0));
        visible.add(lesson("v2", "vocabulary", today.minusDays(7), 8));
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(visible);
        var oldTimer = newStudent(today.minusDays(60));
        when(students.findAll()).thenReturn(List.of(student, oldTimer));
        when(grants.findByStudentId(student.getId())).thenReturn(List.of(
                new StudentCatchupEntity(student.getId(), "d0", today)));
        when(grants.findByStudentId(oldTimer.getId())).thenReturn(List.of());
        when(submissions.findByStudentIdWithRefs(oldTimer.getId())).thenReturn(List.of());
        var dueItems = new ArrayList<VocabProgressEntity>();
        for (int i = 0; i < 3; i++) {
            var word = new VocabCardEntity();
            word.setId(UUID.randomUUID());
            var item = new VocabProgressEntity();
            item.setWord(word);
            item.setStage((short) 1);
            item.setLastReviewed(Instant.now().minusSeconds(200_000));
            item.setNextReviewDate(DateTimeUtils.atVnNoon(today.minusDays(1)));
            dueItems.add(item);
        }
        when(progress.findByStudentIdWithRefs(student.getId())).thenReturn(dueItems);
        when(progress.findByStudentIdWithRefs(oldTimer.getId())).thenReturn(List.of());

        var rows = service.teacherSummary();
        var newcomer = rows.stream().filter(r -> r.studentId().equals(student.getId())).findFirst().orElseThrow();
        assertEquals(1, newcomer.open());
        assertEquals(3, newcomer.remaining());
        assertEquals(3, newcomer.overdueReviews());
        var veteran = rows.stream().filter(r -> r.studentId().equals(oldTimer.getId())).findFirst().orElseThrow();
        assertEquals(0, veteran.open());
        assertEquals(0, veteran.remaining());
    }

    @Test
    void detailForIsNullInClassMode() {
        student.setSrsMode("class");
        when(students.findById(student.getId())).thenReturn(Optional.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(
                List.of(new StudentCatchupEntity(student.getId(), "d1", today)));
        assertNull(service.detailFor(student.getId()));
    }

    @Test
    void detailForIsNullWithoutGrants() {
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of());
        when(students.findById(student.getId())).thenReturn(Optional.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(List.of());
        assertNull(service.detailFor(student.getId()));
    }

    private void detailFixture(List<AssignmentEntity> visible, List<StudentCatchupEntity> mine) {
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(visible);
        when(students.findById(student.getId())).thenReturn(Optional.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(mine);
        when(progress.findByStudentIdWithRefs(student.getId())).thenReturn(List.of());
    }

    @Test
    void detailForSkipsGrantDoneBySync() {
        var d1 = lesson("d1", "dictation", today.minusDays(9), 0);
        var d2 = lesson("d2", "dictation", today.minusDays(8), 0);
        detailFixture(List.of(d1, d2), List.of(
                new StudentCatchupEntity(student.getId(), "d1", today), new StudentCatchupEntity(student.getId(), "d2", today)));
        var sub = new SubmissionEntity();
        sub.setAssignment(d1);
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(sub));
        var detail = service.detailFor(student.getId());
        assertEquals(1, detail.open());
        assertEquals(2, detail.history().size());
    }

    @Test
    void detailForCountsOpenWordsAndHistoryOrder() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var d1 = lesson("d1", "dictation", today.minusDays(12), 0);
        var done = new StudentCatchupEntity(student.getId(), "d1", today.minusDays(2));
        done.setCompletedAt(Instant.now());
        detailFixture(List.of(v1, d1), List.of(new StudentCatchupEntity(student.getId(), "v1", today), done));
        cfg.setCatchupMaxWords(24);
        var detail = service.detailFor(student.getId());
        assertEquals(1, detail.open());
        assertEquals(8, detail.openWords());
        assertEquals(24, detail.maxWords());
        assertEquals(List.of("d1", "v1"), detail.history().stream().map(h -> h.assignmentId()).toList());
        assertNotNull(detail.history().get(0).completedAt());
        assertNull(detail.history().get(1).completedAt());
    }

    @Test
    void detailForDoesNotWrite() {
        detailFixture(List.of(lesson("d1", "dictation", today.minusDays(9), 0)),
                List.of(new StudentCatchupEntity(student.getId(), "d1", today)));
        service.detailFor(student.getId());
        verify(grants, never()).save(any());
        verify(grants, never()).saveAll(any());
        verify(grants, never()).delete(any());
        verify(vocabulary, never()).lockStudent(any());
    }

    @Test
    void teacherSummaryIsEmptyInClassMode() {
        student.setSrsMode("class");
        when(students.findAll()).thenReturn(List.of(student));
        assertEquals(List.of(), service.teacherSummary());
    }

    @Test
    void aLessonDoneByTeacherSyncIsClosedAndDoesNotHandOutAnotherOfTheSameType() {
        cfg.setCatchupMaxAssignments(1);
        var d1 = lesson("d1", "dictation", today.minusDays(9), 0);
        var d2 = lesson("d2", "dictation", today.minusDays(8), 0);
        var visible = List.of(d1, d2);
        service.stateFor(student.getId(), visible);
        assertEquals(List.of("d1"), saved.stream().map(StudentCatchupEntity::getAssignmentId).toList());

        // a teacher sync (not student.submit) now creates the submission for d1
        var sub = new SubmissionEntity();
        sub.setAssignment(d1);
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(sub));
        CatchupState st = service.stateFor(student.getId(), visible);

        assertNotNull(saved.get(0).getCompletedAt(), "the finished grant is closed");
        // dictation had its catch-up today: finishing d1 must not hand out d2 the same day
        assertEquals(List.of(), st.open());
        assertEquals(1, st.remaining());
        assertEquals(List.of("d1"), saved.stream().map(StudentCatchupEntity::getAssignmentId).distinct().toList());
    }

    @Test
    void teacherSummaryDoesNotCountGrantsTheStudentAlreadyDid() {
        var d1 = lesson("d1", "dictation", today.minusDays(9), 0);
        when(assignments.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(d1));
        when(students.findAll()).thenReturn(List.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(List.of(new StudentCatchupEntity(student.getId(), "d1", today)));
        var sub = new SubmissionEntity();
        sub.setAssignment(d1);
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(sub));
        when(progress.findByStudentIdWithRefs(student.getId())).thenReturn(List.of());

        var row = service.teacherSummary().get(0);
        assertEquals(0, row.open());
        assertEquals(0, row.remaining());
    }

    // ---- one catch-up lesson per type per day (new-student business rule) ----

    private void studentSubmitted(AssignmentEntity... done) {
        var subs = new ArrayList<SubmissionEntity>();
        for (var a : done) {
            var sub = new SubmissionEntity();
            sub.setAssignment(a);
            subs.add(sub);
            saved.stream().filter(g -> g.getAssignmentId().equals(a.getId())).forEach(g -> g.setCompletedAt(Instant.now()));
        }
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(subs);
    }

    private static List<String> ids(CatchupState st) {
        return st.open().stream().map(CatchupService.OpenCatchup::assignmentId).toList();
    }

    @Test
    void finishingTheVocabularyCatchupBringsNoOtherVocabularyLessonTheSameDay() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        var visible = List.of(v1, v2);
        assertEquals(List.of("v1"), ids(service.stateFor(student.getId(), visible)));

        studentSubmitted(v1);
        CatchupState after = service.stateFor(student.getId(), visible);
        assertEquals(List.of(), after.open(), "done today: the next vocabulary lesson waits for tomorrow");
        assertEquals(1, after.remaining(), "v2 is still to do to catch up");
        assertEquals(List.of("v1"), saved.stream().map(StudentCatchupEntity::getAssignmentId).distinct().toList());
    }

    @Test
    void theNextDayTheNextVocabularyCatchupIsHandedOut() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        var visible = List.of(v1, v2);
        // v1 was handed out and finished yesterday
        var yesterdayGrant = new StudentCatchupEntity(student.getId(), "v1", today.minusDays(1));
        yesterdayGrant.setCompletedAt(DateTimeUtils.atVnNoon(today.minusDays(1)));
        saved.add(yesterdayGrant);
        var sub = new SubmissionEntity();
        sub.setAssignment(v1);
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(sub));

        CatchupState st = service.stateFor(student.getId(), visible);
        assertEquals(List.of("v2"), ids(st));
        assertEquals(1, st.remaining());
    }

    @Test
    void noVocabularyCatchupTodayWhenOneWasFinishedTodayEvenIfHandedOutEarlier() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        var grant = new StudentCatchupEntity(student.getId(), "v1", today.minusDays(2));
        grant.setCompletedAt(Instant.now());
        saved.add(grant);
        var sub = new SubmissionEntity();
        sub.setAssignment(v1);
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(sub));
        assertEquals(List.of(), ids(service.stateFor(student.getId(), List.of(v1, v2))));
    }

    @Test
    void eachTypeGetsOneLessonPerDayAndOtherTypesAreNotBlocked() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        var d1 = lesson("d1", "dictation", today.minusDays(7), 0);
        var d2 = lesson("d2", "dictation", today.minusDays(6), 0);
        var visible = List.of(v1, v2, d1, d2);
        assertEquals(Set.of("v1", "d1"), new java.util.HashSet<>(ids(service.stateFor(student.getId(), visible))));
        studentSubmitted(v1);
        var again = ids(service.stateFor(student.getId(), visible));
        assertEquals(List.of("d1"), again, "vocabulary done today waits until tomorrow; dictation is still open");
    }

    @Test
    void aHiddenLessonHandedOutTodayStillUsesUpItsTypeForToday() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        service.stateFor(student.getId(), List.of(v1, v2));
        when(assignments.findAllById(any())).thenAnswer(inv -> List.of(v1));
        // v1 is hidden from now on: only v2 is visible, but vocabulary already had its lesson today
        CatchupState st = service.stateFor(student.getId(), List.of(v2));
        assertEquals(List.of(), st.open());
    }

    @Test
    void aClassLessonOfTheTypeTodayStillBlocksThatTypeAfterTheOtherCatchupIsDone() {
        var d1 = lesson("d1", "dictation", today.minusDays(7), 0);
        var vToday = lesson("vToday", "vocabulary", today, 8);
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var visible = List.of(d1, vToday, v1);
        assertEquals(List.of("d1"), ids(service.stateFor(student.getId(), visible)));
        studentSubmitted(d1);
        assertEquals(List.of(), ids(service.stateFor(student.getId(), visible)));
    }

    @Test
    void anOversizeVocabularyLessonIsStillHandedOutAloneAsTheOnlyOneOfItsType() {
        var big = lesson("big", "vocabulary", today.minusDays(9), 40);
        var small = lesson("small", "vocabulary", today.minusDays(8), 5);
        CatchupState st = service.stateFor(student.getId(), List.of(big, small));
        assertEquals(List.of("big"), st.open().stream().map(CatchupService.OpenCatchup::assignmentId).toList());
    }

    @Test
    void aStudentWhoJoinedBeforeTheLessonOwesNoCatchup() {
        var sameDay = lesson("sameDay", "vocabulary", today.minusDays(1), 8); // student joined yesterday
        assertEquals(CatchupState.empty(), service.stateFor(student.getId(), List.of(sameDay)));
    }

    // ---- repair of surplus grants ----

    @Test
    void surplusGrantsListsTheSecondVocabularyCatchupAndItsSubmission() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        var g1 = new StudentCatchupEntity(student.getId(), "v1", today);
        g1.setCompletedAt(Instant.parse("2026-12-20T05:00:00Z"));
        var g2 = new StudentCatchupEntity(student.getId(), "v2", today);
        g2.setCompletedAt(Instant.parse("2026-12-20T06:00:00Z"));
        when(students.findAll()).thenReturn(List.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(List.of(g1, g2));
        when(assignments.findAllById(any())).thenReturn(List.of(v1, v2));
        var sub = new SubmissionEntity();
        sub.setId(UUID.randomUUID());
        sub.setAssignment(v2);
        when(submissions.findByAssignmentIdAndStudentId("v2", student.getId())).thenReturn(Optional.of(sub));
        when(submissions.findByAssignmentIdAndStudentId("v1", student.getId())).thenReturn(Optional.empty());

        var surplus = service.surplusGrants();
        assertEquals(1, surplus.size());
        assertEquals("v2", surplus.get(0).assignmentId());
        assertEquals(sub.getId(), surplus.get(0).submissionId());
        assertFalse(surplus.get(0).teacherSynced());
    }

    @Test
    void surplusGrantsIgnoresTwoLessonsOfATypeDoneOnDifferentDays() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var v2 = lesson("v2", "vocabulary", today.minusDays(8), 8);
        var g1 = new StudentCatchupEntity(student.getId(), "v1", today.minusDays(1));
        g1.setCompletedAt(DateTimeUtils.atVnNoon(today.minusDays(1)));
        var g2 = new StudentCatchupEntity(student.getId(), "v2", today);
        g2.setCompletedAt(DateTimeUtils.atVnNoon(today));
        when(students.findAll()).thenReturn(List.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(List.of(g1, g2));
        when(assignments.findAllById(any())).thenReturn(List.of(v1, v2));
        assertEquals(List.of(), service.surplusGrants());
    }

    @Test
    void surplusGrantsIsEmptyWhenEveryTypeHasOneLesson() {
        var v1 = lesson("v1", "vocabulary", today.minusDays(9), 8);
        var d1 = lesson("d1", "dictation", today.minusDays(8), 0);
        when(students.findAll()).thenReturn(List.of(student));
        when(grants.findByStudentId(student.getId())).thenReturn(List.of(
                new StudentCatchupEntity(student.getId(), "v1", today), new StudentCatchupEntity(student.getId(), "d1", today)));
        when(assignments.findAllById(any())).thenReturn(List.of(v1, d1));
        assertEquals(List.of(), service.surplusGrants());
    }
}
