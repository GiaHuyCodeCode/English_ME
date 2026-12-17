package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class StudentOnboardingService {
    private static final int DEFAULT_VERSION = 1;
    private static final int MAX_VERSION = 100;
    private static final int MAX_DISMISSED_GUIDES = 32;
    private static final Pattern GUIDE_ID_PATTERN = Pattern.compile("^[a-z0-9_:-]{1,64}$");
    private static final TypeReference<List<String>> STRING_LIST = new TypeReference<>() {};

    public record OnboardingDto(
            int onboardingVersion,
            boolean lobbyTourCompleted,
            boolean lobbyTourDismissed,
            boolean sandboxCompleted,
            boolean sandboxDismissed,
            List<String> dismissedGuides,
            Instant updatedAt
    ) {}

    public record UpdateOnboardingRequest(
            Integer onboardingVersion,
            Boolean lobbyTourCompleted,
            Boolean lobbyTourDismissed,
            Boolean sandboxCompleted,
            Boolean sandboxDismissed,
            String dismissGuide,
            Boolean resetAll
    ) {}

    private final JdbcTemplate jdbc;
    private final ObjectMapper objectMapper;

    public StudentOnboardingService(JdbcTemplate jdbc, ObjectMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public OnboardingDto getForStudent(UUID studentId) {
        if (studentId == null) {
            return defaultDto();
        }
        return jdbc.query(
                """
                SELECT onboarding_version, lobby_tour_completed, lobby_tour_dismissed,
                       sandbox_completed, sandbox_dismissed, dismissed_guides, updated_at
                FROM student_onboarding
                WHERE student_id = ?
                """,
                (rs, i) -> {
                    Timestamp ts = rs.getTimestamp(7);
                    return new OnboardingDto(
                            rs.getInt(1),
                            rs.getBoolean(2),
                            rs.getBoolean(3),
                            rs.getBoolean(4),
                            rs.getBoolean(5),
                            parseGuides(rs.getString(6)),
                            ts != null ? ts.toInstant() : null
                    );
                },
                studentId
        ).stream().findFirst().orElseGet(StudentOnboardingService::defaultDto);
    }

    @Transactional
    public OnboardingDto updateForStudent(UUID studentId, UpdateOnboardingRequest req) {
        if (studentId == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ tài khoản học viên mới có thể cập nhật hướng dẫn.");
        }
        if (req == null) {
            return getForStudent(studentId);
        }

        if (req.onboardingVersion() != null
                && (req.onboardingVersion() < DEFAULT_VERSION || req.onboardingVersion() > MAX_VERSION)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "VALIDATION_ERROR",
                    "Phiên bản onboarding phải nằm trong khoảng 1 đến 100."
            );
        }

        String guideToAdd = null;
        if (req.dismissGuide() != null && !req.dismissGuide().isBlank()) {
            String trimmed = req.dismissGuide().trim();
            if (!GUIDE_ID_PATTERN.matcher(trimmed).matches()) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "VALIDATION_ERROR",
                        "Mã hướng dẫn không hợp lệ (chỉ cho phép a-z, 0-9, _, :, - và tối đa 64 ký tự)."
                );
            }
            guideToAdd = trimmed;
        }

        List<UUID> locked = jdbc.queryForList("SELECT id FROM students WHERE id = ? FOR UPDATE", UUID.class, studentId);
        if (locked.isEmpty()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên.");
        }

        OnboardingDto current = getForStudent(studentId);
        boolean resetAll = Boolean.TRUE.equals(req.resetAll());

        int version = req.onboardingVersion() != null ? req.onboardingVersion() : current.onboardingVersion();
        boolean lobbyCompleted = !resetAll && (req.lobbyTourCompleted() != null ? req.lobbyTourCompleted() : current.lobbyTourCompleted());
        boolean lobbyDismissed = !resetAll && (req.lobbyTourDismissed() != null ? req.lobbyTourDismissed() : current.lobbyTourDismissed());
        boolean sandboxCompleted = !resetAll && (req.sandboxCompleted() != null ? req.sandboxCompleted() : current.sandboxCompleted());
        boolean sandboxDismissed = !resetAll && (req.sandboxDismissed() != null ? req.sandboxDismissed() : current.sandboxDismissed());

        Set<String> guidesSet = new LinkedHashSet<>();
        if (!resetAll) {
            guidesSet.addAll(current.dismissedGuides());
            if (guideToAdd != null) {
                guidesSet.add(guideToAdd);
            }
        }
        List<String> guides = new ArrayList<>(guidesSet);
        while (guides.size() > MAX_DISMISSED_GUIDES) {
            guides.remove(0);
        }

        String guidesJson;
        try {
            guidesJson = objectMapper.writeValueAsString(guides);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Không thể mã hóa danh sách hướng dẫn đã tắt.", e);
        }

        Instant now = Instant.now();
        jdbc.update(
                """
                INSERT INTO student_onboarding (
                    student_id, onboarding_version, lobby_tour_completed, lobby_tour_dismissed,
                    sandbox_completed, sandbox_dismissed, dismissed_guides, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (student_id) DO UPDATE SET
                    onboarding_version = EXCLUDED.onboarding_version,
                    lobby_tour_completed = EXCLUDED.lobby_tour_completed,
                    lobby_tour_dismissed = EXCLUDED.lobby_tour_dismissed,
                    sandbox_completed = EXCLUDED.sandbox_completed,
                    sandbox_dismissed = EXCLUDED.sandbox_dismissed,
                    dismissed_guides = EXCLUDED.dismissed_guides,
                    updated_at = EXCLUDED.updated_at
                """,
                studentId,
                version,
                lobbyCompleted,
                lobbyDismissed,
                sandboxCompleted,
                sandboxDismissed,
                guidesJson,
                Timestamp.from(now)
        );

        return new OnboardingDto(
                version,
                lobbyCompleted,
                lobbyDismissed,
                sandboxCompleted,
                sandboxDismissed,
                List.copyOf(guides),
                now
        );
    }

    private List<String> parseGuides(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        try {
            List<String> parsed = objectMapper.readValue(raw, STRING_LIST);
            if (parsed == null || parsed.isEmpty()) {
                return List.of();
            }
            Set<String> deduped = new LinkedHashSet<>();
            for (String item : parsed) {
                if (item != null && !item.isBlank() && GUIDE_ID_PATTERN.matcher(item.trim()).matches()) {
                    deduped.add(item.trim());
                }
                if (deduped.size() >= MAX_DISMISSED_GUIDES) {
                    break;
                }
            }
            return List.copyOf(deduped);
        } catch (JsonProcessingException e) {
            return List.of();
        }
    }

    private static OnboardingDto defaultDto() {
        return new OnboardingDto(DEFAULT_VERSION, false, false, false, false, List.of(), null);
    }
}
