package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.BadgeRepository;
import com.englishtracker.repository.DailyTrackingRepository;
import com.englishtracker.repository.GhostPaceConfigRepository;
import com.englishtracker.repository.PeerEncouragementRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class GamificationServiceTest {
    private final StudentRepository students = mock(StudentRepository.class);
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final AssignmentRepository assignments = mock(AssignmentRepository.class);
    private final GhostPaceConfigRepository ghostPace = mock(GhostPaceConfigRepository.class);
    private final org.springframework.context.ApplicationEventPublisher events =
            mock(org.springframework.context.ApplicationEventPublisher.class);
    private final GamificationService service = new GamificationService(
            mock(BadgeRepository.class), students, submissions,
            mock(DailyTrackingRepository.class), ghostPace,
            mock(PeerEncouragementRepository.class), assignments, events);

    private com.englishtracker.entity.GhostPaceConfigEntity settingsRow() {
        var cfg = new com.englishtracker.entity.GhostPaceConfigEntity();
        cfg.setId((short) 1);
        when(ghostPace.findById((short) 1)).thenReturn(java.util.Optional.of(cfg));
        when(ghostPace.save(any())).thenAnswer(inv -> inv.getArgument(0));
        return cfg;
    }

    private static com.englishtracker.dto.GamificationDtos.UpdateGhostPaceRequest srsRequest(
            Integer maxAssignments, Integer maxWords) {
        return new com.englishtracker.dto.GamificationDtos.UpdateGhostPaceRequest(
                null, null, null, null, null, null, null, null, maxAssignments, maxWords, null, null);
    }

    @Test
    void ghostPaceDefaultsAreThreeAssignmentsTwentyFourWords() {
        var cfg = new com.englishtracker.entity.GhostPaceConfigEntity();
        assertEquals(3, cfg.getCatchupMaxAssignments());
        assertEquals(24, cfg.getCatchupMaxWords());
    }

    private static com.englishtracker.dto.GamificationDtos.UpdateGhostPaceRequest advanceRequest(String level) {
        return new com.englishtracker.dto.GamificationDtos.UpdateGhostPaceRequest(
                null, null, null, null, null, null, null, null, null, null, level, null);
    }

    @Test
    void typingAdvanceStoresEachLevelAndOtherUpdatesKeepIt() {
        settingsRow();
        assertEquals("normal", service.getGhostPace().typingAdvance());
        for (String level : new String[]{"manual", "slow", "custom", "fast"}) {
            assertEquals(level, service.updateGhostPace(advanceRequest(level)).typingAdvance());
        }
        assertEquals("fast", service.updateGhostPace(srsRequest(5, 40)).typingAdvance());
    }

    @Test
    void typingAdvanceTimeStaysBetweenOneAndFifteenSeconds() {
        settingsRow();
        for (int[] c : new int[][]{{3500, 3500}, {10, 1000}, {99_000, 15_000}}) {
            var dto = service.updateGhostPace(new com.englishtracker.dto.GamificationDtos.UpdateGhostPaceRequest(
                    null, null, null, null, null, null, null, null, null, null, "custom", c[0]));
            assertEquals(c[1], dto.typingAdvanceMs());
        }
    }

    @Test
    void typingAdvanceRejectsAnUnknownLevel() {
        settingsRow();
        var ex = assertThrows(com.englishtracker.common.ApiException.class,
                () -> service.updateGhostPace(advanceRequest("turbo")));
        assertEquals("TYPING_ADVANCE_INVALID", ex.getCode());
        verify(ghostPace, never()).save(any());
    }

    @Test
    void updateStoresCatchupLimits() {
        var cfg = settingsRow();
        var dto = service.updateGhostPace(srsRequest(5, 40));
        assertEquals(5, dto.catchupMaxAssignments());
        assertEquals(40, dto.catchupMaxWords());
    }

    @Test
    void updateRejectsOutOfRangeCatchupLimits() {
        settingsRow();
        for (int bad : new int[]{0, 11}) {
            var ex = assertThrows(com.englishtracker.common.ApiException.class,
                    () -> service.updateGhostPace(srsRequest(bad, null)));
            assertEquals("CATCHUP_LIMIT_INVALID", ex.getCode());
        }
        for (int bad : new int[]{0, 201}) {
            var ex = assertThrows(com.englishtracker.common.ApiException.class,
                    () -> service.updateGhostPace(srsRequest(null, bad)));
            assertEquals("CATCHUP_LIMIT_INVALID", ex.getCode());
        }
        verify(ghostPace, never()).save(any());
    }

    @Test
    void classLeaderboardComputesRadarAverageOnlyOverStudentsWithSubmissions() {
        LocalDate refDate = DateTimeUtils.todayVn();
        Instant subTime = DateTimeUtils.atVnNoon(refDate);
        StudentEntity alice = student("Alice");
        StudentEntity bob = student("Bob");
        StudentEntity charlie = student("Charlie"); // 0 real submissions

        AssignmentEntity mainAssign = assign("m1", "multiple_choice", false, subTime);
        AssignmentEntity hiddenAssign = assign("h1", "multiple_choice", true, subTime);
        AssignmentEntity futureAssign = assign("f1", "multiple_choice", false,
                DateTimeUtils.atVnNoon(refDate.plusDays(2)));

        // Alice: score 100, 10s; Bob: score 80, 20s; Charlie: only teacher-synced & hidden/future
        SubmissionEntity sAlice = sub(mainAssign, alice, 100, 10_000, false, subTime);
        SubmissionEntity sBob = sub(mainAssign, bob, 80, 20_000, false, subTime);
        SubmissionEntity sCharlieSynced = sub(mainAssign, charlie, 100, 0, true, subTime);
        SubmissionEntity sCharlieHidden = sub(hiddenAssign, charlie, 100, 5_000, false, subTime);
        SubmissionEntity sCharlieFuture = sub(futureAssign, charlie, 100, 5_000, false, subTime);

        when(students.findAllActiveOrderByCreatedAtAsc()).thenReturn(List.of(alice, bob, charlie));
        // The service reads only visible assignments and, for week/month, only submissions since the range start.
        when(assignments.findByHiddenFalseOrderByCreatedAtDesc()).thenReturn(List.of(mainAssign, futureAssign));
        when(submissions.findBySubmittedAtFromWithRefs(any()))
                .thenReturn(List.of(sAlice, sBob, sCharlieSynced, sCharlieHidden, sCharlieFuture));

        var lb = service.getClassLeaderboard("week", refDate, bob.getId());
        assertEquals(3, lb.players().size());
        assertEquals(2, lb.podium().size());
        assertNotNull(lb.king());
        assertEquals(alice.getId(), lb.king().studentId());
        assertNotNull(lb.currentPlayer());
        assertEquals(bob.getId(), lb.currentPlayer().studentId());
        assertNotNull(lb.challenge());
        assertEquals(21, lb.challenge().pointsNeeded());

        // Active contributors: Alice (axes: w=100, a=100, c=100, s=100, k=100)
        // and Bob (axes: w=80, a=80, c=100, s=50, k=100)
        // Average over 2 contributors ONLY (Charlie ignored): w=90, a=90, c=100, s=75, k=100
        assertEquals(90, lb.classAverageAxes().weeklyScore());
        assertEquals(90, lb.classAverageAxes().avgScore());
        assertEquals(100, lb.classAverageAxes().completionRate());
        assertEquals(75, lb.classAverageAxes().speedScore());
        assertEquals(100, lb.classAverageAxes().consistency());
        assertEquals(2, lb.overview().activeThisWeekCount());
        assertEquals(3, lb.overview().totalStudents());
        assertEquals(90.0, lb.overview().classAvgScore());
    }

    @Test
    void classLeaderboardReturnsZeroRadarAxesWhenNoSubmissionsExist() {
        StudentEntity alice = student("Alice");
        when(students.findAllActiveOrderByCreatedAtAsc()).thenReturn(List.of(alice));
        when(assignments.findByHiddenFalseOrderByCreatedAtDesc()).thenReturn(List.of());
        when(submissions.findAllWithRefsOrderBySubmittedAtDesc()).thenReturn(List.of());

        var lb = service.getClassLeaderboard("all", DateTimeUtils.todayVn(), alice.getId());
        assertNull(lb.king());
        assertTrue(lb.podium().isEmpty());
        assertEquals(0, lb.classAverageAxes().weeklyScore());
        assertEquals(0, lb.classAverageAxes().avgScore());
        assertEquals(0, lb.classAverageAxes().completionRate());
        assertEquals(0, lb.classAverageAxes().speedScore());
        assertEquals(0, lb.classAverageAxes().consistency());
    }

    @Test
    void honorBoardsListTopThreeOnlyAndRespectTheirRules() {
        LocalDate today = DateTimeUtils.todayVn();
        AssignmentEntity a = assign("m1", "multiple_choice", false, DateTimeUtils.atVnNoon(today.minusDays(3)));
        StudentEntity an = student("An"), binh = student("Binh"), chi = student("Chi"), dung = student("Dung");
        Instant d1 = DateTimeUtils.atVnNoon(today.minusDays(2));
        Instant d2 = DateTimeUtils.atVnNoon(today);
        var subs = List.of(
                sub(a, an, 95, 60_000, false, d1), sub(a, an, 95, 60_000, false, d2),      // best score, steady
                sub(a, binh, 40, 120_000, false, d1), sub(a, binh, 90, 120_000, false, d2), // biggest progress
                sub(a, chi, 75, 10_000, false, d1), sub(a, chi, 75, 10_000, false, d2),    // fastest, score ok
                sub(a, dung, 30, 1_000, false, d1), sub(a, dung, 30, 1_000, false, d2));   // too fast but bad score

        var boards = service.buildHonors(List.of(an, binh, chi, dung), subs, binh.getId());
        var byKey = boards.stream().collect(java.util.stream.Collectors.toMap(b -> b.key(), b -> b));

        assertEquals(List.of("An", "Chi", "Binh"), names(byKey.get("score")));
        assertEquals("Binh", names(byKey.get("time")).get(0));
        assertEquals(3, byKey.get("time").top().size());
        assertEquals("Chi", names(byKey.get("speed")).get(0));          // Dung is faster but under the score bar
        assertFalse(names(byKey.get("speed")).contains("Dung"));
        assertEquals(List.of("Binh"), names(byKey.get("progress")));    // only positive progress is honored
        assertTrue(byKey.get("progress").top().get(0).me());
    }

    private static List<String> names(com.englishtracker.dto.GamificationDtos.HonorBoardDto b) {
        return b.top().stream().map(e -> e.studentName()).toList();
    }

    private static StudentEntity student(String name) {
        StudentEntity s = new StudentEntity();
        s.setId(UUID.randomUUID());
        s.setName(name);
        s.setAvatar(name.substring(0, 1));
        s.setColor("#8B5CF6");
        return s;
    }

    private static AssignmentEntity assign(String id, String type, boolean hidden, Instant createdAt) {
        AssignmentEntity a = new AssignmentEntity();
        a.setId(id);
        a.setTitle("Assign " + id);
        a.setType(type);
        a.setHidden(hidden);
        a.setCreatedAt(createdAt);
        return a;
    }

    private static SubmissionEntity sub(
            AssignmentEntity a, StudentEntity st, int score, int durationMs, boolean synced, Instant at) {
        SubmissionEntity s = new SubmissionEntity();
        s.setId(UUID.randomUUID());
        s.setAssignment(a);
        s.setStudent(st);
        s.setScore(score);
        s.setDurationMs(durationMs);
        s.setTeacherSynced(synced);
        s.setSubmittedAt(at);
        return s;
    }
}
