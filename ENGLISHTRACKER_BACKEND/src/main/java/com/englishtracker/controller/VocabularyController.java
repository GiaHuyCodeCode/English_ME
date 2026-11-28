package com.englishtracker.controller;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.service.StudentService;
import com.englishtracker.service.VocabularyService;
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

    public VocabularyController(VocabularyService vocabularyService, StudentService studentService) {
        this.vocabularyService = vocabularyService;
        this.studentService = studentService;
    }

    @GetMapping("/vocabulary")
    public List<VocabCardDto> listCards(@RequestParam(required = false) String search) {
        return vocabularyService.listCards(search);
    }

    @PostMapping("/vocabulary/sync")
    public Map<String, Object> syncCards(@RequestBody VocabSyncRequest request) {
        List<VocabCardDto> cards = vocabularyService.syncVocabList(request != null ? request.cards() : List.of());
        return Map.of("upsertedCount", cards.size(), "cards", cards);
    }

    @DeleteMapping("/vocabulary/{id}")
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

    @PostMapping("/vocab-progress/import-external")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Integer> importExternal(@RequestBody ImportExternalVocabRequest request) {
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
