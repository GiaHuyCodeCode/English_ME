package com.englishtracker.controller;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.service.StudentOnboardingService;
import com.englishtracker.service.StudentOnboardingService.OnboardingDto;
import com.englishtracker.service.StudentOnboardingService.UpdateOnboardingRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/students/me/onboarding")
public class OnboardingController {
    private final StudentOnboardingService onboardingService;

    public OnboardingController(StudentOnboardingService onboardingService) {
        this.onboardingService = onboardingService;
    }

    @PutMapping
    public OnboardingDto update(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) UpdateOnboardingRequest request
    ) {
        if (principal == null || principal.isAdmin() || principal.studentId() == null) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "FORBIDDEN",
                    "Chỉ tài khoản học viên mới có thể cập nhật hướng dẫn."
            );
        }
        return onboardingService.updateForStudent(principal.studentId(), request);
    }
}
