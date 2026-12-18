package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.AssignmentDtos.*;
import com.englishtracker.dto.SubmissionDtos.AssignmentLeaderboardResponse;
import com.englishtracker.service.AssignmentService;
import com.englishtracker.service.SubmissionService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class AssignmentController {
    private final AssignmentService assignmentService;
    private final SubmissionService submissionService;

    public AssignmentController(AssignmentService assignmentService, SubmissionService submissionService) {
        this.assignmentService = assignmentService;
        this.submissionService = submissionService;
    }

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private com.englishtracker.service.CatchupService catchupService;

    @GetMapping("/assignments/catchup-summary")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> catchupSummary() {
        return Map.of("students", catchupService == null ? List.of() : catchupService.teacherSummary());
    }

    @GetMapping("/assignments/class-progress")
    public ClassAssignmentProgressResponse classProgress() {
        return assignmentService.getClassProgress();
    }

    @GetMapping("/assignments/{id}/leaderboard")
    public AssignmentLeaderboardResponse leaderboard(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id
    ) {
        boolean isAdmin = principal != null && principal.isAdmin();
        UUID studentId = principal != null ? principal.studentId() : null;
        return submissionService.getAssignmentLeaderboard(id, isAdmin, studentId);
    }

    @GetMapping("/assignments")
    public Map<String, Object> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "false") boolean includeHidden,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String date
    ) {
        boolean allowHidden = includeHidden && principal != null && principal.isAdmin();
        List<AssignmentDto> items = assignmentService.listAssignments(allowHidden, type, skill, date);
        return Map.of("assignments", items);
    }

    @GetMapping("/assignments/{id}")
    public AssignmentDto getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestParam(defaultValue = "false") boolean includeHidden
    ) {
        boolean allowHidden = includeHidden && principal != null && principal.isAdmin();
        return assignmentService.getById(id, allowHidden);
    }

    @PostMapping("/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public CreateAssignmentResponse create(@RequestBody AssignmentUpsertRequest request) {
        return assignmentService.create(request);
    }

    @PutMapping("/assignments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AssignmentDto replace(@PathVariable String id, @RequestBody AssignmentUpsertRequest request) {
        return assignmentService.update(id, request);
    }

    @PatchMapping("/assignments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AssignmentDto patch(@PathVariable String id, @RequestBody AssignmentUpsertRequest request) {
        return assignmentService.update(id, request);
    }

    @DeleteMapping("/assignments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> delete(@PathVariable String id) {
        return Map.of("success", true, "cleanup", assignmentService.delete(id));
    }

    @GetMapping("/sr/preview")
    @PreAuthorize("hasRole('ADMIN')")
    public SrPreviewResponse previewSr() {
        return assignmentService.previewSr();
    }

    @PostMapping("/sr/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public SrPublishResponse publishSr(@RequestBody SrPublishRequest request) {
        return assignmentService.publishSr(request != null ? request.selectedIds() : List.of());
    }

    @PostMapping("/assignments/{id}/sync-phase")
    @PreAuthorize("hasRole('ADMIN')")
    public SyncPhaseResponse syncPhase(@PathVariable String id, @RequestBody SyncPhaseRequest request) {
        return assignmentService.syncPhase(id, request);
    }
}
