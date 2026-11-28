package com.englishtracker.config;

import org.junit.jupiter.api.Test;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    @Test
    void generateAndParseRoundTripShouldPreserveClaims() {
        JwtService jwtService = new JwtService("TestSecretKeyAtLeast32BytesLongForHS256!", 3600_000L);
        UUID userId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();
        UserPrincipal principal = new UserPrincipal(userId, "Minh Uyên", "student", studentId);

        String token = jwtService.generateToken(principal);
        UserPrincipal parsed = jwtService.parseToken(token);

        assertEquals(userId, parsed.userId());
        assertEquals("Minh Uyên", parsed.username());
        assertEquals("student", parsed.role());
        assertEquals(studentId, parsed.studentId());
        assertFalse(parsed.isAdmin());
    }
}
