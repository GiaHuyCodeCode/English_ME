package com.englishtracker.controller;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.GlobalExceptionHandler;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.service.StudentOnboardingService;
import com.englishtracker.service.StudentOnboardingService.OnboardingDto;
import com.englishtracker.service.StudentOnboardingService.UpdateOnboardingRequest;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class OnboardingControllerTest {
    private StudentOnboardingService onboardingService;
    private MockMvc mvc;
    private final UUID studentId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        onboardingService = mock(StudentOnboardingService.class);
        OnboardingController controller = new OnboardingController(onboardingService);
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
    void adminCannotUpdateStudentOnboarding() throws Exception {
        login(new UserPrincipal(UUID.randomUUID(), "teacher", "admin", null));
        mvc.perform(put("/api/v1/students/me/onboarding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lobbyTourCompleted\":true}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
        verifyNoInteractions(onboardingService);
    }

    @Test
    void principalWithoutStudentIdOrUnauthenticatedIsForbidden() throws Exception {
        mvc.perform(put("/api/v1/students/me/onboarding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lobbyTourCompleted\":true}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        login(new UserPrincipal(UUID.randomUUID(), "orphan", "student", null));
        mvc.perform(put("/api/v1/students/me/onboarding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lobbyTourCompleted\":true}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        verifyNoInteractions(onboardingService);
    }

    @Test
    void validStudentReceivesOkWithOnboardingDto() throws Exception {
        login(new UserPrincipal(UUID.randomUUID(), "an", "student", studentId));
        Instant now = Instant.parse("2026-12-16T03:00:00Z");
        when(onboardingService.updateForStudent(eq(studentId), any(UpdateOnboardingRequest.class)))
                .thenReturn(new OnboardingDto(1, true, false, true, false, List.of("coins"), now));

        mvc.perform(put("/api/v1/students/me/onboarding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lobbyTourCompleted\":true,\"sandboxCompleted\":true,\"dismissGuide\":\"coins\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.onboardingVersion").value(1))
                .andExpect(jsonPath("$.lobbyTourCompleted").value(true))
                .andExpect(jsonPath("$.lobbyTourDismissed").value(false))
                .andExpect(jsonPath("$.sandboxCompleted").value(true))
                .andExpect(jsonPath("$.sandboxDismissed").value(false))
                .andExpect(jsonPath("$.dismissedGuides[0]").value("coins"));

        verify(onboardingService).updateForStudent(
                studentId,
                new UpdateOnboardingRequest(null, true, null, true, null, "coins", null)
        );
    }

    @Test
    void serviceValidationErrorPropagatesAsBadRequest() throws Exception {
        login(new UserPrincipal(UUID.randomUUID(), "an", "student", studentId));
        when(onboardingService.updateForStudent(eq(studentId), any()))
                .thenThrow(new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Mã hướng dẫn không hợp lệ."));

        mvc.perform(put("/api/v1/students/me/onboarding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dismissGuide\":\"INVALID!\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }
}
