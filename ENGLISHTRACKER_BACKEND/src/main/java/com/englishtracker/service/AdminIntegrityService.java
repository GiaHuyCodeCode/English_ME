package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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
            VocabularyService vocabularyService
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
    }

    @Transactional
    public Map<String, Object> runIntegrityCheck() {
        assignmentService.autoUnhideScheduledAssignments();
        int fixedRepetitionSkill = 0;
        List<AssignmentEntity> allAssigns = assignmentRepository.findAll();
        for (AssignmentEntity a : allAssigns) {
            if ("repetition".equals(a.getType()) && !"Repetition".equals(a.getSkill())) {
                a.setSkill("Repetition");
                assignmentRepository.save(a);
                fixedRepetitionSkill++;
            }
            if ("vocabulary".equals(a.getType()) && a.getVocabCards() != null) {
                vocabularyService.upsertCardsFromMaps(a.getVocabCards(), a.getCreatedAt());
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

    @Transactional
    public void clearAllData(String teacherPassword) {
        if (!authService.verifyTeacherPassword(teacherPassword)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "REAUTH_FAILED", "Mật khẩu Giáo viên không chính xác. Không thể xóa dữ liệu.");
        }
        peerEncouragementRepository.deleteAllInBatch();
        studentBadgeRepository.deleteAllInBatch();
        vocabProgressRepository.deleteAllInBatch();
        dailyTrackingRepository.deleteAllInBatch();
        submissionRepository.deleteAllInBatch();
        assignmentRepository.deleteAllInBatch();
        vocabCardRepository.deleteAllInBatch();
        mediaFileRepository.deleteAllInBatch();
        mediaStorageService.deleteAllFiles();
    }
}
