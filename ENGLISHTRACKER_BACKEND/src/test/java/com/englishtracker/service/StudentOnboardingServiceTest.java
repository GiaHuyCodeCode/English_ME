package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.service.StudentOnboardingService.OnboardingDto;
import com.englishtracker.service.StudentOnboardingService.UpdateOnboardingRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class StudentOnboardingServiceTest {
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final ObjectMapper mapper = new ObjectMapper();
    private final StudentOnboardingService service = new StudentOnboardingService(jdbc, mapper);

    @Test
    void getForNullOrMissingRowReturnsDefaultDto() {
        var nullRes = service.getForStudent(null);
        assertEquals(1, nullRes.onboardingVersion());
        assertFalse(nullRes.lobbyTourCompleted());
        assertTrue(nullRes.dismissedGuides().isEmpty());
        assertNull(nullRes.updatedAt());

        UUID studentId = UUID.randomUUID();
        when(jdbc.query(anyString(), any(RowMapper.class), eq(studentId))).thenReturn(List.of());
        var missingRes = service.getForStudent(studentId);
        assertEquals(1, missingRes.onboardingVersion());
        assertFalse(missingRes.sandboxCompleted());
        assertTrue(missingRes.dismissedGuides().isEmpty());
    }

    @Test
    void updateRejectsNullStudentAndUnknownStudent() {
        ApiException forbidden = assertThrows(
                ApiException.class,
                () -> service.updateForStudent(null, new UpdateOnboardingRequest(1, true, null, null, null, null, null))
        );
        assertEquals(HttpStatus.FORBIDDEN, forbidden.getStatus());
        assertEquals("FORBIDDEN", forbidden.getCode());

        UUID missingId = UUID.randomUUID();
        when(jdbc.queryForList(contains("FROM students"), eq(UUID.class), eq(missingId))).thenReturn(List.of());
        ApiException notFound = assertThrows(
                ApiException.class,
                () -> service.updateForStudent(missingId, new UpdateOnboardingRequest(1, true, null, null, null, null, null))
        );
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatus());
        assertEquals("NOT_FOUND", notFound.getCode());
    }

    @Test
    void updateValidatesOnboardingVersionRangeOneToHundred() {
        UUID studentId = UUID.randomUUID();
        when(jdbc.queryForList(contains("FROM students"), eq(UUID.class), eq(studentId))).thenReturn(List.of(studentId));
        when(jdbc.query(anyString(), any(RowMapper.class), eq(studentId))).thenReturn(List.of());

        ApiException tooLow = assertThrows(
                ApiException.class,
                () -> service.updateForStudent(studentId, new UpdateOnboardingRequest(0, null, null, null, null, null, null))
        );
        assertEquals(HttpStatus.BAD_REQUEST, tooLow.getStatus());
        assertEquals("VALIDATION_ERROR", tooLow.getCode());

        ApiException tooHigh = assertThrows(
                ApiException.class,
                () -> service.updateForStudent(studentId, new UpdateOnboardingRequest(101, null, null, null, null, null, null))
        );
        assertEquals(HttpStatus.BAD_REQUEST, tooHigh.getStatus());
        assertEquals("VALIDATION_ERROR", tooHigh.getCode());

        var minValid = service.updateForStudent(studentId, new UpdateOnboardingRequest(1, null, null, null, null, null, null));
        assertEquals(1, minValid.onboardingVersion());

        var maxValid = service.updateForStudent(studentId, new UpdateOnboardingRequest(100, null, null, null, null, null, null));
        assertEquals(100, maxValid.onboardingVersion());
    }

    @Test
    void updateValidatesDismissGuidePattern() {
        UUID studentId = UUID.randomUUID();
        for (String bad : List.of("UpperCase", "has space", "bad!char", "a".repeat(65))) {
            ApiException ex = assertThrows(
                    ApiException.class,
                    () -> service.updateForStudent(studentId, new UpdateOnboardingRequest(null, null, null, null, null, bad, null)),
                    "Expected validation error for guide id: " + bad
            );
            assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
            assertEquals("VALIDATION_ERROR", ex.getCode());
        }
        verifyNoInteractions(jdbc);
    }

    @Test
    void updateDeduplicatesAndCapsDismissedGuidesAtThirtyTwo() throws Exception {
        UUID studentId = UUID.randomUUID();
        List<String> existing32 = IntStream.rangeClosed(1, 32).mapToObj(i -> "guide_" + i).toList();
        OnboardingDto current = new OnboardingDto(2, true, false, false, false, existing32, Instant.now());

        when(jdbc.queryForList(contains("FROM students"), eq(UUID.class), eq(studentId))).thenReturn(List.of(studentId));
        when(jdbc.query(anyString(), any(RowMapper.class), eq(studentId))).thenReturn(List.of(current));

        // Duplicate existing guide does not evict or duplicate
        var dupResult = service.updateForStudent(
                studentId,
                new UpdateOnboardingRequest(null, null, null, null, null, "guide_1", null)
        );
        assertEquals(32, dupResult.dismissedGuides().size());
        assertEquals("guide_1", dupResult.dismissedGuides().getFirst());
        assertEquals("guide_32", dupResult.dismissedGuides().getLast());

        // New guide evicts the oldest (guide_1) and keeps size at 32
        var cappedResult = service.updateForStudent(
                studentId,
                new UpdateOnboardingRequest(null, null, null, null, null, "lobby:help-33", null)
        );
        assertEquals(32, cappedResult.dismissedGuides().size());
        assertFalse(cappedResult.dismissedGuides().contains("guide_1"));
        assertEquals("guide_2", cappedResult.dismissedGuides().getFirst());
        assertEquals("lobby:help-33", cappedResult.dismissedGuides().getLast());

        ArgumentCaptor<String> jsonCaptor = ArgumentCaptor.forClass(String.class);
        verify(jdbc, times(2)).update(
                contains("INSERT INTO student_onboarding"),
                eq(studentId),
                eq(2),
                eq(true),
                eq(false),
                eq(false),
                eq(false),
                jsonCaptor.capture(),
                any(Timestamp.class)
        );
        List<?> persisted = mapper.readValue(jsonCaptor.getValue(), List.class);
        assertEquals(32, persisted.size());
        assertEquals("lobby:help-33", persisted.getLast());
    }

    @Test
    void resetAllClearsAllFlagsAndDismissedGuides() {
        UUID studentId = UUID.randomUUID();
        OnboardingDto current = new OnboardingDto(
                3, true, true, true, true, List.of("coins", "heroes", "lobby"), Instant.now()
        );
        when(jdbc.queryForList(contains("FROM students"), eq(UUID.class), eq(studentId))).thenReturn(List.of(studentId));
        when(jdbc.query(anyString(), any(RowMapper.class), eq(studentId))).thenReturn(List.of(current));

        var reset = service.updateForStudent(
                studentId,
                new UpdateOnboardingRequest(null, true, true, true, true, "arena", true)
        );
        assertEquals(3, reset.onboardingVersion());
        assertFalse(reset.lobbyTourCompleted());
        assertFalse(reset.lobbyTourDismissed());
        assertFalse(reset.sandboxCompleted());
        assertFalse(reset.sandboxDismissed());
        assertTrue(reset.dismissedGuides().isEmpty());
        assertNotNull(reset.updatedAt());

        verify(jdbc).update(
                contains("INSERT INTO student_onboarding"),
                eq(studentId),
                eq(3),
                eq(false),
                eq(false),
                eq(false),
                eq(false),
                eq("[]"),
                any(Timestamp.class)
        );
    }
}
