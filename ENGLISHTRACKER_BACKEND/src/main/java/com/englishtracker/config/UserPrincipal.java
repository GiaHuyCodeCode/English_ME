package com.englishtracker.config;

import java.util.UUID;

public record UserPrincipal(
        UUID userId,
        String username,
        String role,
        UUID studentId
) {
    public boolean isAdmin() {
        return "admin".equalsIgnoreCase(role);
    }
}
