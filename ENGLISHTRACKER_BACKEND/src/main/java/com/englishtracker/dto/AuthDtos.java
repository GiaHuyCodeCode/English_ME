package com.englishtracker.dto;

import java.time.Instant;
import java.util.UUID;

public class AuthDtos {
    public record LoginRequest(String role, String studentId, String studentName, String passwordOrPin) {}
    public record UserInfo(UUID id, String username, String displayName, String role, UUID studentId, String color, String avatar) {}
    public record LoginResponse(String token, Instant expiresAt, UserInfo user) {}
    public record ChangePasswordRequest(String currentSecret, String newSecret) {}
    public record VerifyTeacherRequest(String password) {}
}
