package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.service.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class BootstrapController {
    private final StudentService studentService;
    private final AssignmentService assignmentService;
    private final SubmissionService submissionService;
    private final DailyTrackingService dailyTrackingService;
    private final VocabularyService vocabularyService;
    private final GamificationService gamificationService;
    private final ClassRaidService classRaidService;
    private final com.englishtracker.service.gacha.GachaConfigService gachaConfig;
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(BootstrapController.class);
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private com.englishtracker.service.gacha.HeroGateService heroGateService;
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private StudentOnboardingService onboardingService;
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private com.englishtracker.service.VocabularySessionService vocabularySessionService;

    public BootstrapController(
            StudentService studentService,
            AssignmentService assignmentService,
            SubmissionService submissionService,
            DailyTrackingService dailyTrackingService,
            VocabularyService vocabularyService,
            GamificationService gamificationService,
            ClassRaidService classRaidService,
            com.englishtracker.service.gacha.GachaConfigService gachaConfig
    ) {
        this.studentService = studentService;
        this.assignmentService = assignmentService;
        this.submissionService = submissionService;
        this.dailyTrackingService = dailyTrackingService;
        this.vocabularyService = vocabularyService;
        this.gamificationService = gamificationService;
        this.classRaidService = classRaidService;
        this.gachaConfig = gachaConfig;
    }

    @GetMapping("/bootstrap")
    public Map<String, Object> bootstrap(@AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal != null && principal.isAdmin();
        UUID studentId = (!isAdmin && principal != null) ? principal.studentId() : null;

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("students", studentService.listAll());
        if (!isAdmin && studentId != null) {
            var list = assignmentService.listAssignmentsForStudent(studentId);
            res.put("assignments", list.assignments());
            res.put("catchup", list.catchup());
        } else {
            res.put("assignments", assignmentService.listAssignments(isAdmin, null, null, null));
        }
        res.put("submissions", submissionService.list(studentId, null, true));
        // The teacher's daily progress also counts personal-path SR reviews, which create no submission.
        if (isAdmin && vocabularySessionService != null) {
            res.put("reviewRuns", vocabularySessionService.personalReviewRuns());
        }
        res.put("dailyTracking", dailyTrackingService.list(studentId, null));
        res.put("vocabulary", isAdmin
                ? vocabularyService.listCards(null)
                : vocabularyService.listVisibleCardsForStudent());
        res.put("vocabProgress", vocabularyService.listProgress(studentId));
        res.put("badges", gamificationService.listBadges());
        res.put("ghostPace", gamificationService.getGhostPace());
        res.put("gacha", gachaConfig.get());
        // students only ever read encouragements sent to them (local-store getPeerEncouragementsForStudent)
        res.put("peerEncouragements", gamificationService.listEncouragements(studentId));
        // Weekly class raid rides along with the bootstrap (no extra request); never let it break the page load.
        try {
            res.put("classRaid", classRaidService.current(studentId));
        } catch (RuntimeException e) {
            log.warn("Class raid unavailable: {}", e.getMessage());
        }
        if (!isAdmin && studentId != null) {
            if (heroGateService != null) {
                res.put("heroGate", heroGateService.statusFor(studentId));
            }
            if (onboardingService != null) {
                res.put("onboarding", onboardingService.getForStudent(studentId));
            }
        }
        return res;
    }
}
