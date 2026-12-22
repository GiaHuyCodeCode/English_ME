package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.repository.*;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AdminCatchupRepairTest {
    private final AuthService auth = mock(AuthService.class);
    private final SubmissionService submissionService = mock(SubmissionService.class);
    private final CatchupService catchup = mock(CatchupService.class);
    private final AdminIntegrityService service = new AdminIntegrityService(
            auth, mock(AssignmentRepository.class), mock(SubmissionRepository.class), mock(DailyTrackingRepository.class),
            mock(VocabProgressRepository.class), mock(VocabCardRepository.class), mock(PeerEncouragementRepository.class),
            mock(StudentBadgeRepository.class), mock(MediaFileRepository.class), mock(StudentRepository.class),
            mock(MediaStorageService.class), mock(AssignmentService.class), submissionService,
            mock(VocabularyService.class), mock(VocabularyReviewSessionRepository.class), catchup);

    private static CatchupService.SurplusGrant surplus(UUID grantId, UUID submissionId, boolean teacherSynced) {
        return new CatchupService.SurplusGrant(grantId, UUID.randomUUID(), "Mới", "v2", "Bài 2", "vocabulary",
                LocalDate.of(2026, 12, 20), Instant.parse("2026-12-20T05:00:00Z"), submissionId, teacherSynced);
    }

    @Test
    void wrongPasswordChangesNothing() {
        when(auth.verifyTeacherPassword("bad")).thenReturn(false);
        var ex = assertThrows(ApiException.class, () -> service.repairCatchupDuplicates("bad"));
        assertEquals("REAUTH_FAILED", ex.getCode());
        verifyNoInteractions(submissionService);
        verify(catchup, never()).dropGrant(any());
    }

    @Test
    void repairDeletesTheRealSubmissionDropsTheGrantAndKeepsTeacherSyncedWork() {
        when(auth.verifyTeacherPassword("ok")).thenReturn(true);
        UUID g1 = UUID.randomUUID(), g2 = UUID.randomUUID(), g3 = UUID.randomUUID();
        UUID realSub = UUID.randomUUID(), syncedSub = UUID.randomUUID();
        when(catchup.surplusGrants()).thenReturn(List.of(
                surplus(g1, realSub, false), surplus(g2, syncedSub, true), surplus(g3, null, false)));

        var out = service.repairCatchupDuplicates("ok");

        verify(submissionService).delete(realSub);
        verify(submissionService, never()).delete(syncedSub);
        verify(catchup).dropGrant(g1);
        verify(catchup).dropGrant(g2);
        verify(catchup).dropGrant(g3);
        assertEquals(3, out.get("droppedGrants"));
        assertEquals(1, out.get("revertedSubmissions"));
        assertEquals(1, out.get("keptTeacherSynced"));
    }

    @Test
    void previewChangesNothing() {
        when(catchup.surplusGrants()).thenReturn(List.of(surplus(UUID.randomUUID(), UUID.randomUUID(), false)));
        service.previewCatchupRepair();
        verifyNoInteractions(submissionService);
        verify(catchup, never()).dropGrant(any());
    }
}
