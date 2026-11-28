package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.service.DailyTrackingService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/daily-trackings")
public class DailyTrackingController {
    private final DailyTrackingService dailyTrackingService;

    public DailyTrackingController(DailyTrackingService dailyTrackingService) {
        this.dailyTrackingService = dailyTrackingService;
    }

    @GetMapping
    public List<DailyTrackingDto> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID studentId,
            @RequestParam(required = false) String category
    ) {
        UUID effectiveStudentId = (principal != null && !principal.isAdmin())
                ? principal.studentId()
                : studentId;
        return dailyTrackingService.list(effectiveStudentId, category);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DailyTrackingDto create(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody CreateTrackingRequest request
    ) {
        boolean isAdmin = principal != null && principal.isAdmin();
        UUID actorStudentId = principal != null ? principal.studentId() : null;
        return dailyTrackingService.create(request, actorStudentId, isAdmin);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public DailyTrackingDto update(@PathVariable UUID id, @RequestBody UpdateTrackingRequest request) {
        return dailyTrackingService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> delete(@PathVariable UUID id) {
        dailyTrackingService.delete(id);
        return Map.of("success", true);
    }
}
