package com.englishtracker.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswer;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class SubmissionDtos {
    public record SubmissionDto(
            UUID id,
            String assignmentId,
            String assignmentTitle,
            String assignmentType,
            UUID studentId,
            String studentName,
            int score,
            List<Map<String, Object>> vocabAnswers,
            List<Map<String, Object>> quizAnswers,
            Map<String, Object> rewriteAnswers,
            List<Map<String, Object>> dictationResults,
            List<Map<String, Object>> shadowingResults,
            Map<String, Object> details,
            String feedback,
            int durationMs,
            @JsonProperty("isTeacherSynced") boolean isTeacherSynced,
            Instant submittedAt,
            @JsonInclude(JsonInclude.Include.NON_NULL) String attemptOutcome,
            @JsonInclude(JsonInclude.Include.NON_NULL) Integer lastAttemptScore,
            @JsonInclude(JsonInclude.Include.NON_NULL) Integer lastAttemptDurationMs,
            int attemptCount,
            /** What the finished battle paid (coins, practice attempt n of the day); only on the response to a battle submission. */
            @JsonInclude(JsonInclude.Include.NON_NULL) com.englishtracker.service.gacha.RewardService.RewardResult reward,
            /** When the student really handed it in (personal SRS mode); submittedAt stays the lesson's creation day. */
            @JsonInclude(JsonInclude.Include.NON_NULL) Instant completedAt
    ) {
        public SubmissionDto withReward(com.englishtracker.service.gacha.RewardService.RewardResult paid) {
            return new SubmissionDto(id, assignmentId, assignmentTitle, assignmentType, studentId, studentName, score,
                    vocabAnswers, quizAnswers, rewriteAnswers, dictationResults, shadowingResults, details, feedback,
                    durationMs, isTeacherSynced, submittedAt, attemptOutcome, lastAttemptScore, lastAttemptDurationMs,
                    attemptCount, paid, completedAt);
        }

        public SubmissionDto(
                UUID id, String assignmentId, String assignmentTitle, String assignmentType,
                UUID studentId, String studentName, int score,
                List<Map<String, Object>> vocabAnswers, List<Map<String, Object>> quizAnswers,
                Map<String, Object> rewriteAnswers, List<Map<String, Object>> dictationResults,
                List<Map<String, Object>> shadowingResults, Map<String, Object> details,
                String feedback, int durationMs, boolean isTeacherSynced, Instant submittedAt
        ) {
            this(id, assignmentId, assignmentTitle, assignmentType, studentId, studentName, score,
                    vocabAnswers, quizAnswers, rewriteAnswers, dictationResults, shadowingResults,
                    details, feedback, durationMs, isTeacherSynced, submittedAt, null, null, null, 1, null, null);
        }
    }

    public record SubmitRequest(
            String assignmentId,
            UUID studentId,
            String studentName,
            Integer score,
            Integer durationMs,
            List<Map<String, Object>> vocabAnswers,
            List<String> overriddenWords,
            List<Map<String, Object>> quizAnswers,
            String rewriteText,
            Map<String, Object> rewriteAnswers,
            List<Map<String, Object>> dictationResults,
            List<Map<String, Object>> shadowingResults,
            String feedback,
            Map<String, Object> details,
            UUID ghostSessionId,
            List<SessionAnswer> sessionAnswers,
            List<Integer> sessionMilestonesMs,
            Map<String, List<String>> wordIdsByHero
    ) {
        public SubmitRequest(String assignmentId, UUID studentId, String studentName, Integer score, Integer durationMs,
                List<Map<String, Object>> vocabAnswers, List<String> overriddenWords, List<Map<String, Object>> quizAnswers,
                String rewriteText, Map<String, Object> rewriteAnswers, List<Map<String, Object>> dictationResults,
                List<Map<String, Object>> shadowingResults, String feedback, Map<String, Object> details,
                UUID ghostSessionId, List<SessionAnswer> sessionAnswers, List<Integer> sessionMilestonesMs) {
            this(assignmentId, studentId, studentName, score, durationMs, vocabAnswers, overriddenWords, quizAnswers,
                    rewriteText, rewriteAnswers, dictationResults, shadowingResults, feedback, details, ghostSessionId,
                    sessionAnswers, sessionMilestonesMs, null);
        }
    }

    /** `marks`: the teacher's marks for essays, by question id; `feedback` is saved with them. */
    public record UpdateSubmissionRequest(Integer score, String submittedAt, Map<String, Map<String, Object>> marks, String feedback) {
        public UpdateSubmissionRequest(Integer score, String submittedAt) {
            this(score, submittedAt, null, null);
        }
    }

    public record TeacherSyncRequest(
            String mode,
            String assignmentId,
            List<UUID> studentIds,
            List<String> studentNames,
            String beforeDate
    ) {}

    public record TeacherSyncResponse(int syncedCount, int skippedCount) {}

    public record AssignmentLeaderboardEntryDto(
            int rank,
            UUID studentId,
            String studentName,
            String avatar,
            String color,
            int score,
            int durationMs,
            @JsonProperty("isTeacherSynced") boolean isTeacherSynced,
            Instant submittedAt,
            @JsonProperty("isSelf") boolean isSelf,
            int attemptCount
    ) {
        public AssignmentLeaderboardEntryDto(
                int rank, UUID studentId, String studentName, String avatar, String color,
                int score, int durationMs, boolean isTeacherSynced, Instant submittedAt
        ) {
            this(rank, studentId, studentName, avatar, color, score, durationMs, isTeacherSynced, submittedAt, false, 1);
        }
    }

    public record AssignmentLeaderboardResponse(
            String assignmentId,
            String assignmentTitle,
            int totalParticipants,
            List<AssignmentLeaderboardEntryDto> entries,
            List<AssignmentLeaderboardEntryDto> syncedEntries
    ) {}
}
