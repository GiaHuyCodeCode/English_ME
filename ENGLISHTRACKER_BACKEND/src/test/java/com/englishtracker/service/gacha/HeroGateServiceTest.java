package com.englishtracker.service.gacha;

import com.englishtracker.common.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class HeroGateServiceTest {
    private static final String HERO_COUNT_SQL = "SELECT count(*) FROM hero_cards WHERE student_id = ?";
    private static final String STARTER_LEFT_SQL =
            "SELECT COALESCE((SELECT starter_left FROM gacha_state WHERE student_id = ?), 4)";

    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final HeroGateService service = new HeroGateService(jdbc);

    @Test
    void statusForNewStudentWithFourStarterChestsLeftRequiresGate() {
        UUID studentId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, studentId)).thenReturn(0);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, studentId)).thenReturn(4);

        var status = service.statusFor(studentId);
        assertEquals(0, status.heroCount());
        assertEquals(4, status.starterLeft());
        assertTrue(status.gateRequired());
    }

    @Test
    void statusForPartialStarterProgressRequiresAllFourChestsOpened() {
        UUID studentId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, studentId)).thenReturn(2);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, studentId)).thenReturn(2);

        var status = service.statusFor(studentId);
        assertEquals(2, status.heroCount());
        assertEquals(2, status.starterLeft());
        assertTrue(status.gateRequired());
    }

    @Test
    void statusForUnlockedStudentWithHeroAndZeroStarterLeftPassesGate() {
        UUID studentId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, studentId)).thenReturn(1);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, studentId)).thenReturn(0);

        var status = service.statusFor(studentId);
        assertEquals(1, status.heroCount());
        assertEquals(0, status.starterLeft());
        assertFalse(status.gateRequired());
    }

    @Test
    void statusForStudentWithZeroHeroesAndZeroStarterLeftStillRequiresGate() {
        UUID studentId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, studentId)).thenReturn(0);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, studentId)).thenReturn(0);

        var status = service.statusFor(studentId);
        assertEquals(0, status.heroCount());
        assertEquals(0, status.starterLeft());
        assertTrue(status.gateRequired());
    }

    @Test
    void statusForNullStudentDefaultsToBlocked() {
        var status = service.statusFor(null);
        assertEquals(0, status.heroCount());
        assertEquals(4, status.starterLeft());
        assertTrue(status.gateRequired());
        verifyNoInteractions(jdbc);
    }

    @Test
    void requireUnlockedThrowsConflictHeroRequiredWhenBlockedAndPassesWhenUnlocked() {
        UUID blockedId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, blockedId)).thenReturn(2);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, blockedId)).thenReturn(2);

        ApiException ex = assertThrows(ApiException.class, () -> service.requireUnlocked(blockedId));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("HERO_REQUIRED", ex.getCode());

        UUID zeroHeroId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, zeroHeroId)).thenReturn(0);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, zeroHeroId)).thenReturn(0);
        ApiException ex2 = assertThrows(ApiException.class, () -> service.requireUnlocked(zeroHeroId));
        assertEquals(HttpStatus.CONFLICT, ex2.getStatus());
        assertEquals("HERO_REQUIRED", ex2.getCode());

        UUID unlockedId = UUID.randomUUID();
        when(jdbc.queryForObject(HERO_COUNT_SQL, Integer.class, unlockedId)).thenReturn(4);
        when(jdbc.queryForObject(STARTER_LEFT_SQL, Integer.class, unlockedId)).thenReturn(0);
        assertDoesNotThrow(() -> service.requireUnlocked(unlockedId));
    }
}
