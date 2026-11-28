package com.englishtracker.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class GamificationDtos {
    public record BadgeDefDto(
            String id,
            String title,
            String icon,
            String color,
            String conditionType,
            String conditionTarget,
            int conditionValue,
            String description
    ) {}

    public record GamificationProfileDto(
            UUID studentId,
            String studentName,
            int streakCount,
            String lastActiveDate,
            List<String> badges
    ) {}

    public record GhostPaceConfigDto(int minSecPerWord, int maxSecPerWord, int seedModifier) {}

    public record UpdateGhostPaceRequest(Integer minSecPerWord, Integer maxSecPerWord, Boolean randomizeSeed) {}

    public record PeerEncouragementDto(
            UUID id,
            UUID fromStudentId,
            String fromStudentName,
            UUID toStudentId,
            String toStudentName,
            String assignmentId,
            String type,
            Instant createdAt
    ) {}

    public record CreateEncouragementRequest(UUID toStudentId, String toStudentName, String type, String assignmentId) {}

    public record AssignmentStatsDto(
            List<Map<String, Object>> ghosts,
            Map<String, Map<String, Object>> wordMistakesMap,
            List<Map<String, Object>> socialToasts,
            List<Map<String, Object>> leaderboard
    ) {}
}
