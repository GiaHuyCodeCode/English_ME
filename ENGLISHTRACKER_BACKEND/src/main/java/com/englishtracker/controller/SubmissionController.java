package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.SubmissionDtos.*;
import com.englishtracker.service.SubmissionService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/submissions")
public class SubmissionController {
    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @GetMapping
    public List<SubmissionDto> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID studentId,
            @RequestParam(required = false) String assignmentId,
            @RequestParam(defaultValue = "true") boolean includeAutoSubmit
    ) {
        UUID effectiveStudentId = (principal != null && !principal.isAdmin())
                ? principal.studentId()
                : studentId;
        return submissionService.list(effectiveStudentId, assignmentId, includeAutoSubmit);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SubmissionDto submit(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @RequestBody SubmitRequest request
    ) {
        boolean isAdmin = principal != null && principal.isAdmin();
        UUID actorStudentId = principal != null ? principal.studentId() : null;
        return submissionService.submit(request, actorStudentId, isAdmin, idempotencyKey);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public SubmissionDto update(@PathVariable UUID id, @RequestBody UpdateSubmissionRequest request) {
        return submissionService.updateScoreOrDate(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> delete(@PathVariable UUID id) {
        submissionService.delete(id);
        return Map.of("success", true);
    }

    @PostMapping("/teacher-sync")
    @PreAuthorize("hasRole('ADMIN')")
    public TeacherSyncResponse teacherSync(@RequestBody TeacherSyncRequest request) {
        return submissionService.teacherSync(request);
    }

    @DeleteMapping("/fake")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> deleteFake() {
        int deleted = submissionService.deleteFakeSubmissions();
        return Map.of("success", true, "deletedCount", deleted);
    }
}
