package com.englishtracker.dto;

import java.time.Instant;
import java.time.LocalDate;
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

    public record GhostPaceConfigDto(int minSecPerWord, int maxSecPerWord, int seedModifier, int wrongReadMs, int correctAdvanceMs,
                                     boolean autoSrEnabled, java.time.LocalDate autoSrSince,
                                     Map<String, Object> battleTuning, String pixelStyle,
                                     int catchupMaxAssignments, int catchupMaxWords,
                                     String typingAdvance, int typingAdvanceMs) {}

    /** Catch-up caps 1-10 lessons and 1-200 words. pixelStyle: "new" or "old" (anything else is rejected). typingAdvance: manual, slow, normal, fast or custom (anything else is rejected); typingAdvanceMs is clamped to 1-15 s. battleTuning: the whole object replaces the stored one; an empty object resets to the app's defaults. */
    public record UpdateGhostPaceRequest(Integer minSecPerWord, Integer maxSecPerWord, Boolean randomizeSeed, Integer wrongReadMs, Integer correctAdvanceMs,
                                         Boolean autoSrEnabled, Map<String, Object> battleTuning, String pixelStyle,
                                         Integer catchupMaxAssignments, Integer catchupMaxWords,
                                         String typingAdvance, Integer typingAdvanceMs) {}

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

    public record ClassRadarAxesDto(
            int weeklyScore,
            int avgScore,
            int completionRate,
            int speedScore,
            int consistency
    ) {}

    public record ClassOverviewDto(
            int activeThisWeekCount,
            int totalStudents,
            double classAvgScore,
            double completionRate,
            int totalSubmissions
    ) {}

    public record ClassLeaderboardPlayerDto(
            UUID studentId,
            String studentName,
            String avatar,
            String color,
            int rank,
            int weeklyScore,
            int avgScore,
            int completedAssignments,
            int submissionCount,
            int avgDurationMs,
            int compositeScore,
            int totalScore,
            int initialScore,
            int latestScore,
            int improvement,
            boolean isKing,
            boolean isCurrentPlayer,
            ClassRadarAxesDto axes
    ) {}

    public record ClassDailyBarDto(
            LocalDate date,
            String label,
            int submissionCount,
            double avgScore,
            int totalScore
    ) {}

    public record ClassRankChallengeDto(
            UUID targetStudentId,
            String targetStudentName,
            String targetAvatar,
            int pointsNeeded,
            String metric,
            String title
    ) {}

    public record ClassLeaderboardResponse(
            String range,
            LocalDate rangeStart,
            LocalDate rangeEnd,
            ClassOverviewDto overview,
            List<ClassLeaderboardPlayerDto> podium,
            List<ClassLeaderboardPlayerDto> players,
            ClassRadarAxesDto classAverageAxes,
            ClassLeaderboardPlayerDto king,
            ClassLeaderboardPlayerDto currentPlayer,
            List<ClassDailyBarDto> weeklyDailyBars,
            ClassRankChallengeDto challenge,
            List<HonorBoardDto> honors
    ) {}

    /** One student's place on an honor board. value is the raw number, display the text shown to students. */
    public record HonorEntryDto(
            UUID studentId, String studentName, String avatar, String color,
            int rank, double value, String display, boolean me
    ) {}

    /** A "hall of fame" board (top 3 only): key is score | time | speed | progress. */
    public record HonorBoardDto(String key, String title, String subtitle, List<HonorEntryDto> top) {}

    /** One student's share of this week's class raid. */
    public record ClassRaidContributorDto(String name, String avatar, String color, int damage, boolean me) {}

    /** A word several classmates missed recently: the weekend "hard word boss" is built from these. */
    public record ClassRaidHardWordDto(String word, String meaning, int wrongStudents) {}

    /**
     * Weekly class raid: every vocabulary word a student completes this week hits one shared boss.
     * damage = words answered + words right on the first try, summed over the week's real submissions.
     */
    public record ClassRaidDto(
            java.time.LocalDate weekStart,
            java.time.LocalDate weekEnd,
            int seed,
            int maxHp,
            int damage,
            int myDamage,
            Integer myRank,
            int contributors,
            List<ClassRaidContributorDto> top,
            List<ClassRaidHardWordDto> hardWords,
            boolean hardBossDay
    ) {}
}
