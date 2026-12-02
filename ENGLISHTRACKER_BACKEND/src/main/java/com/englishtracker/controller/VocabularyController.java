package com.englishtracker.controller;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.service.StudentService;
import com.englishtracker.service.VocabularyService;
import com.englishtracker.service.VocabularySessionService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class VocabularyController {
    private final VocabularyService vocabularyService;
    private final StudentService studentService;
    private final VocabularySessionService vocabularySessions;

    public VocabularyController(VocabularyService vocabularyService, StudentService studentService,
                                VocabularySessionService vocabularySessions) {
        this.vocabularyService = vocabularyService;
        this.studentService = studentService;
        this.vocabularySessions = vocabularySessions;
    }

    @GetMapping("/vocabulary")
    public List<VocabCardDto> listCards(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String search
    ) {
        boolean isAdmin = principal != null && principal.isAdmin();
        return isAdmin
                ? vocabularyService.listCards(search)
                : vocabularyService.listVisibleCardsForStudent(search);
    }

    @PostMapping("/vocabulary/sync")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> syncCards(@RequestBody VocabSyncRequest request) {
        return vocabularyService.syncVocabList(request != null ? request.cards() : List.of());
    }

    @DeleteMapping("/vocabulary/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteCard(@PathVariable UUID id) {
        vocabularyService.deleteCard(id);
    }

    @GetMapping("/vocab-progress")
    public List<VocabProgressDto> listProgress(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID studentId
    ) {
        UUID effectiveId = (principal != null && !principal.isAdmin())
                ? principal.studentId()
                : studentId;
        return vocabularyService.listProgress(effectiveId);
    }

    @PostMapping("/vocab-progress/review")
    public VocabProgressDto reviewWord(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody VocabReviewRequest request
    ) {
        if (request == null || request.wordId() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Thiếu wordId.");
        }
        UUID targetStudentId = (principal != null && !principal.isAdmin())
                ? principal.studentId()
                : studentService.resolveRequired(request.studentId(), request.studentName()).getId();
        return vocabularyService.reviewWord(targetStudentId, request.wordId(), request.rating());
    }

    @PostMapping("/vocab-progress/sessions")
    public VocabularySessionStart startSession(@AuthenticationPrincipal UserPrincipal principal,
                                               @RequestBody StartVocabularySessionRequest request) {
        return vocabularySessions.start(sessionStudentId(principal), request);
    }

    @PostMapping("/vocab-progress/sessions/{id}")
    public VocabularySessionResult finishSession(@AuthenticationPrincipal UserPrincipal principal, @PathVariable UUID id,
                                                 @RequestBody FinishVocabularySessionRequest request) {
        return vocabularySessions.finishReview(sessionStudentId(principal), id, request);
    }

    @GetMapping("/vocab-progress/race-preview")
    public VocabularyRacePreview previewRace(@AuthenticationPrincipal UserPrincipal principal,
                                            @RequestParam(defaultValue = "dictation") String mode,
                                            @RequestParam(required = false) UUID opponentId,
                                            @RequestParam(required = false) String assignmentId) {
        return vocabularySessions.preview(sessionStudentId(principal), mode, opponentId, assignmentId);
    }

    @GetMapping("/vocab-progress/leaderboard")
    public VocabularyLeaderboard leaderboard(@AuthenticationPrincipal UserPrincipal principal) {
        return vocabularySessions.leaderboard(sessionStudentId(principal));
    }

    @GetMapping("/vocab-progress/race-deck")
    @PreAuthorize("hasRole('ADMIN')")
    public VocabularyRaceSettings raceSettings() {
        return vocabularySessions.settings();
    }

    @PutMapping("/vocab-progress/race-deck")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publishRaceDeck(@RequestBody PublishVocabularyRaceDeckRequest request) {
        vocabularySessions.publish(request.assignmentId());
    }

    @PatchMapping("/vocab-progress/race-deck")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setAssignmentRace(@RequestBody SetVocabularyAssignmentRaceRequest request) {
        vocabularySessions.setAssignmentRace(request.assignmentId(), request.enabled());
    }

    private UUID sessionStudentId(UserPrincipal principal) {
        if (principal == null || principal.isAdmin() || principal.studentId() == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "A student account is required.");
        }
        return principal.studentId();
    }

    @PostMapping("/vocab-progress/import-external")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> importExternal(@RequestBody ImportExternalVocabRequest request) {
        UUID studentId = studentService.resolveRequired(request.studentId(), request.studentName()).getId();
        return vocabularyService.importExternal(studentId, request);
    }

    @PostMapping("/vocab-progress/recalculate/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Integer> recalculate(@PathVariable UUID studentId) {
        int count = vocabularyService.recalculateForStudent(studentId);
        return Map.of("recalculatedCount", count);
    }
}
