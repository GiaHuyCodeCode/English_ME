package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.GamificationDtos.*;
import com.englishtracker.service.ClassRaidService;
import com.englishtracker.service.GamificationService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/gamification")
public class GamificationController {
    private final GamificationService gamificationService;
    private final ClassRaidService classRaidService;

    public GamificationController(GamificationService gamificationService, ClassRaidService classRaidService) {
        this.gamificationService = gamificationService;
        this.classRaidService = classRaidService;
    }

    /** This week's class raid boss, the caller's share of the damage, and the class's hard words. */
    @GetMapping("/class-raid")
    public ClassRaidDto getClassRaid(@AuthenticationPrincipal UserPrincipal principal) {
        UUID studentId = principal != null && !principal.isAdmin() ? principal.studentId() : null;
        return classRaidService.current(studentId);
    }

    @GetMapping("/badges")
    public List<BadgeDefDto> listBadges() {
        return gamificationService.listBadges();
    }

    @GetMapping("/profiles")
    public List<GamificationProfileDto> getProfiles() {
        return gamificationService.getProfiles();
    }

    @GetMapping("/assignments/{assignmentId}/stats")
    public AssignmentStatsDto getAssignmentStats(
            @PathVariable String assignmentId,
            @RequestParam(required = false) UUID studentId,
            @RequestParam(defaultValue = "10") int cardCount
    ) {
        return gamificationService.getAssignmentStats(assignmentId, studentId, cardCount);
    }

    @GetMapping("/class-leaderboard")
    public ClassLeaderboardResponse getClassLeaderboard(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "week") String range,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate refDate
    ) {
        UUID studentId = principal != null ? principal.studentId() : null;
        return gamificationService.getClassLeaderboard(range, refDate, studentId);
    }

    @GetMapping("/ghost-pace")
    public GhostPaceConfigDto getGhostPace() {
        return gamificationService.getGhostPace();
    }

    @PutMapping("/ghost-pace")
    @PreAuthorize("hasRole('ADMIN')")
    public GhostPaceConfigDto updateGhostPace(@RequestBody UpdateGhostPaceRequest request) {
        return gamificationService.updateGhostPace(request);
    }

    @GetMapping("/encouragements")
    public List<PeerEncouragementDto> listEncouragements(@RequestParam(required = false) UUID toStudentId) {
        return gamificationService.listEncouragements(toStudentId);
    }

    @PostMapping("/encouragements")
    @ResponseStatus(HttpStatus.CREATED)
    public PeerEncouragementDto sendEncouragement(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody CreateEncouragementRequest request
    ) {
        UUID fromStudentId = principal != null ? principal.studentId() : null;
        return gamificationService.sendEncouragement(fromStudentId, request);
    }
}
