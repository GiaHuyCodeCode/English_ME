package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.AuthDtos.*;
import com.englishtracker.service.AuthService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/logout")
    public Map<String, Object> logout() {
        return Map.of("success", true);
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal UserPrincipal principal) {
        return Map.of("user", authService.me(principal));
    }

    @PostMapping("/change-password")
    public Map<String, Object> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(principal, request);
        return Map.of("success", true, "message", "Đổi mật khẩu / mã PIN thành công!");
    }

    @PostMapping("/verify-teacher")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> verifyTeacher(@RequestBody VerifyTeacherRequest request) {
        boolean verified = authService.verifyTeacherPassword(request != null ? request.password() : null);
        return Map.of("verified", verified);
    }
}
