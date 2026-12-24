package com.englishtracker.controller;

import com.englishtracker.common.GlobalExceptionHandler;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.service.*;
import com.englishtracker.service.StudentOnboardingService.OnboardingDto;
import com.englishtracker.service.gacha.GachaConfigService;
import com.englishtracker.service.gacha.GachaConfigService.GachaConfig;
import com.englishtracker.service.gacha.HeroGateService;
import com.englishtracker.service.gacha.HeroGateService.HeroGateStatus;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BootstrapControllerTest {
    private StudentService studentService;
    private AssignmentService assignmentService;
    private SubmissionService submissionService;
    private DailyTrackingService dailyTrackingService;
    private VocabularyService vocabularyService;
    private GamificationService gamificationService;
    private ClassRaidService classRaidService;
    private GachaConfigService gachaConfigService;
    private HeroGateService heroGateService;
    private StudentOnboardingService onboardingService;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        studentService = mock(StudentService.class);
        assignmentService = mock(AssignmentService.class);
        submissionService = mock(SubmissionService.class);
        dailyTrackingService = mock(DailyTrackingService.class);
        vocabularyService = mock(VocabularyService.class);
        gamificationService = mock(GamificationService.class);
        classRaidService = mock(ClassRaidService.class);
        gachaConfigService = mock(GachaConfigService.class);
        heroGateService = mock(HeroGateService.class);
        onboardingService = mock(StudentOnboardingService.class);

        when(studentService.listAll()).thenReturn(List.of());
        when(assignmentService.listAssignments(anyBoolean(), any(), any(), any())).thenReturn(List.of());
        when(assignmentService.listAssignmentsForStudent(any())).thenReturn(
                new AssignmentService.StudentAssignmentList(List.of(), CatchupService.CatchupState.empty()));
        when(submissionService.list(any(), any(), anyBoolean())).thenReturn(List.of());
        when(dailyTrackingService.list(any(), any())).thenReturn(List.of());
        when(vocabularyService.listCards(any())).thenReturn(List.of());
        when(vocabularyService.listVisibleCardsForStudent()).thenReturn(List.of());
        when(vocabularyService.listProgress(any())).thenReturn(List.of());
        when(gamificationService.listBadges()).thenReturn(List.of());
        when(gamificationService.listEncouragements(any())).thenReturn(List.of());
        when(gachaConfigService.get()).thenReturn(new GachaConfig(Set.of(), "BI", null, null));

        BootstrapController controller = new BootstrapController(
                studentService,
                assignmentService,
                submissionService,
                dailyTrackingService,
                vocabularyService,
                gamificationService,
                classRaidService,
                gachaConfigService
        );
        ReflectionTestUtils.setField(controller, "heroGateService", heroGateService);
        ReflectionTestUtils.setField(controller, "onboardingService", onboardingService);

        mvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .build();
    }

    @AfterEach
    void clear() {
        SecurityContextHolder.clearContext();
    }

    private void login(UserPrincipal principal) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, List.of())
        );
    }

    @Test
    void studentBootstrapIncludesHeroGateAndOnboarding() throws Exception {
        UUID studentId = UUID.randomUUID();
        login(new UserPrincipal(UUID.randomUUID(), "an", "student", studentId));
        when(heroGateService.statusFor(studentId)).thenReturn(new HeroGateStatus(2, 2, true));
        when(onboardingService.getForStudent(studentId)).thenReturn(
                new OnboardingDto(1, true, false, false, false, List.of("coins"), Instant.parse("2026-12-16T03:00:00Z"))
        );

        mvc.perform(get("/api/v1/bootstrap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.heroGate.heroCount").value(2))
                .andExpect(jsonPath("$.heroGate.starterLeft").value(2))
                .andExpect(jsonPath("$.heroGate.gateRequired").value(true))
                .andExpect(jsonPath("$.onboarding.onboardingVersion").value(1))
                .andExpect(jsonPath("$.onboarding.lobbyTourCompleted").value(true))
                .andExpect(jsonPath("$.onboarding.sandboxCompleted").value(false))
                .andExpect(jsonPath("$.onboarding.dismissedGuides[0]").value("coins"));

        verify(heroGateService).statusFor(studentId);
        verify(onboardingService).getForStudent(studentId);
        verify(vocabularyService).listVisibleCardsForStudent();
        verify(vocabularyService, never()).listCards(any());
    }

    @Test
    void studentBootstrapIncludesCatchupAndAdminBootstrapDoesNot() throws Exception {
        UUID studentId = UUID.randomUUID();
        login(new UserPrincipal(UUID.randomUUID(), "an", "student", studentId));
        when(assignmentService.listAssignmentsForStudent(studentId)).thenReturn(new AssignmentService.StudentAssignmentList(
                List.of(), new CatchupService.CatchupState(List.of(), 4)));
        mvc.perform(get("/api/v1/bootstrap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.catchup.remaining").value(4));

        login(new UserPrincipal(UUID.randomUUID(), "teacher", "admin", null));
        mvc.perform(get("/api/v1/bootstrap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.catchup").doesNotExist());
        verify(assignmentService).listAssignments(eq(true), any(), any(), any());
    }

    @Test
    void adminBootstrapOmitsHeroGateAndOnboarding() throws Exception {
        login(new UserPrincipal(UUID.randomUUID(), "teacher", "admin", null));

        mvc.perform(get("/api/v1/bootstrap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.heroGate").doesNotExist())
                .andExpect(jsonPath("$.onboarding").doesNotExist());

        verifyNoInteractions(heroGateService, onboardingService);
        verify(vocabularyService).listCards(null);
        verify(vocabularyService, never()).listVisibleCardsForStudent();
    }
}
