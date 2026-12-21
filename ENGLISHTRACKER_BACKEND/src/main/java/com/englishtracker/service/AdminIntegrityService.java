package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class AdminIntegrityService {
    private final AuthService authService;
    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final DailyTrackingRepository dailyTrackingRepository;
    private final VocabProgressRepository vocabProgressRepository;
    private final VocabCardRepository vocabCardRepository;
    private final PeerEncouragementRepository peerEncouragementRepository;
    private final StudentBadgeRepository studentBadgeRepository;
    private final MediaFileRepository mediaFileRepository;
    private final StudentRepository studentRepository;
    private final MediaStorageService mediaStorageService;
    private final AssignmentService assignmentService;
    private final SubmissionService submissionService;
    private final VocabularyService vocabularyService;
    private final VocabularyReviewSessionRepository vocabularySessionRepository;
    private final CatchupService catchupService;

    public AdminIntegrityService(
            AuthService authService,
            AssignmentRepository assignmentRepository,
            SubmissionRepository submissionRepository,
            DailyTrackingRepository dailyTrackingRepository,
            VocabProgressRepository vocabProgressRepository,
            VocabCardRepository vocabCardRepository,
            PeerEncouragementRepository peerEncouragementRepository,
            StudentBadgeRepository studentBadgeRepository,
            MediaFileRepository mediaFileRepository,
            StudentRepository studentRepository,
            MediaStorageService mediaStorageService,
            AssignmentService assignmentService,
            SubmissionService submissionService,
            VocabularyService vocabularyService,
            VocabularyReviewSessionRepository vocabularySessionRepository,
            CatchupService catchupService
    ) {
        this.authService = authService;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.dailyTrackingRepository = dailyTrackingRepository;
        this.vocabProgressRepository = vocabProgressRepository;
        this.vocabCardRepository = vocabCardRepository;
        this.peerEncouragementRepository = peerEncouragementRepository;
        this.studentBadgeRepository = studentBadgeRepository;
        this.mediaFileRepository = mediaFileRepository;
        this.studentRepository = studentRepository;
        this.mediaStorageService = mediaStorageService;
        this.assignmentService = assignmentService;
        this.submissionService = submissionService;
        this.vocabularyService = vocabularyService;
        this.vocabularySessionRepository = vocabularySessionRepository;
        this.catchupService = catchupService;
    }

    @Transactional
    public Map<String, Object> runIntegrityCheck() {
        vocabularyService.lockCatalog();
        assignmentService.autoUnhideScheduledAssignments();
        int fixedRepetitionSkill = 0;
        List<AssignmentEntity> allAssigns = assignmentRepository.findAll();
        for (AssignmentEntity a : allAssigns) {
            if ("repetition".equals(a.getType()) && !"Repetition".equals(a.getSkill())) {
                a.setSkill("Repetition");
                assignmentRepository.save(a);
                fixedRepetitionSkill++;
            }
            if (AssignmentService.isVocabularySource(a) && a.getVocabCards() != null) {
                vocabularyService.replaceAssignmentSources(a.getId(), List.of(), a.getVocabCards(),
                        a.getCreatedAt(), new HashMap<>(), new HashMap<>());
            }
        }

        int removedFakes = submissionService.deleteFakeSubmissions();
        int recalculatedStudents = 0;
        for (StudentEntity st : studentRepository.findAll()) {
            vocabularyService.recalculateForStudent(st.getId());
            recalculatedStudents++;
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalAssignments", allAssigns.size());
        report.put("fixedRepetitionSkill", fixedRepetitionSkill);
        report.put("removedFakeSubmissions", removedFakes);
        report.put("recalculatedStudents", recalculatedStudents);
        return Map.of("status", "success", "report", report);
    }

    /** What the catch-up repair would revert: second (and later) catch-up lessons of a type, per student. Changes nothing. */
    @Transactional(readOnly = true)
    public Map<String, Object> previewCatchupRepair() {
        return Map.of("surplus", catchupService.surplusGrants());
    }

    /**
     * Reverts catch-up lessons that broke "one catch-up lesson per type": the student's submission for the surplus
     * lesson is deleted (SRS progress is rebuilt from what remains) and the surplus grant is dropped. The first finished
     * (else earliest granted) lesson of each type is kept. Teacher-synced submissions are left in place.
     */
    @Transactional
    public Map<String, Object> repairCatchupDuplicates(String teacherPassword) {
        if (!authService.verifyTeacherPassword(teacherPassword)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "REAUTH_FAILED", "Teacher password is incorrect.");
        }
        List<CatchupService.SurplusGrant> surplus = catchupService.surplusGrants();
        int revertedSubmissions = 0;
        int keptTeacherSynced = 0;
        for (CatchupService.SurplusGrant g : surplus) {
            if (g.submissionId() != null) {
                if (g.teacherSynced()) keptTeacherSynced++;
                else {
                    submissionService.delete(g.submissionId());
                    revertedSubmissions++;
                }
            }
            catchupService.dropGrant(g.grantId());
        }
        return Map.of("status", "success", "droppedGrants", surplus.size(),
                "revertedSubmissions", revertedSubmissions, "keptTeacherSynced", keptTeacherSynced);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> previewLegacyVocabularyCleanup(List<UUID> cardIds) {
        return Map.of("cards", vocabularyService.previewLegacyCards(verifiedCardIds(cardIds)));
    }

    @Transactional
    public Map<String, Object> cleanLegacyVocabulary(List<UUID> cardIds, String teacherPassword) {
        if (!authService.verifyTeacherPassword(teacherPassword)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "REAUTH_FAILED", "Teacher password is incorrect.");
        }
        vocabularyService.lockCatalog();
        List<UUID> ids = verifiedCardIds(cardIds);
        List<Map<String, Object>> impact = vocabularyService.previewLegacyCards(ids);
        for (Map<String, Object> row : impact) {
            if (!Boolean.TRUE.equals(row.get("eligible"))) {
                throw new ApiException(HttpStatus.CONFLICT, "CARD_IN_USE", "Ineligible legacy card: " + row.get("cardId"));
            }
        }

        Map<UUID, Set<UUID>> affected = new HashMap<>();
        Set<String> reviewIds = new HashSet<>();
        for (UUID id : ids) {
            VocabCardEntity card = vocabCardRepository.findById(id).orElseThrow();
            reviewIds.addAll(vocabularyService.publishedReviewIds(card.getWord()));
            vocabularyService.purgeLegacyCard(id, affected);
        }
        int changed = assignmentService.refreshPublishedSr(reviewIds, affected);
        vocabularyService.rebuildAffected(affected);
        return Map.of("deletedCards", ids.size(), "changedReviews", changed, "affectedStudents", affected.size());
    }

    private List<UUID> verifiedCardIds(List<UUID> ids) {
        if (ids == null || ids.isEmpty() || ids.size() > 200 || ids.stream().anyMatch(Objects::isNull)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Provide between 1 and 200 verified card IDs.");
        }
        return ids.stream().distinct().toList();
    }

    @Transactional
    public void clearAllData(String teacherPassword) {
        if (!authService.verifyTeacherPassword(teacherPassword)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "REAUTH_FAILED", "Mật khẩu Giáo viên không chính xác. Không thể xóa dữ liệu.");
        }
        vocabularyService.lockCatalog();
        peerEncouragementRepository.deleteAllInBatch();
        studentBadgeRepository.deleteAllInBatch();
        vocabularySessionRepository.deleteAllInBatch();
        vocabProgressRepository.deleteAllInBatch();
        dailyTrackingRepository.deleteAllInBatch();
        submissionRepository.deleteAllInBatch();
        assignmentRepository.deleteAllInBatch();
        vocabCardRepository.deleteAllInBatch();
        mediaFileRepository.deleteAllInBatch();
        mediaStorageService.deleteAllFiles();
    }
}
