package com.englishtracker.dto;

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
            Instant submittedAt
    ) {}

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
            List<Integer> sessionMilestonesMs
    ) {}

    public record UpdateSubmissionRequest(Integer score, String submittedAt) {}

    public record TeacherSyncRequest(
            String mode,
            String assignmentId,
            List<UUID> studentIds,
            List<String> studentNames,
            String beforeDate
    ) {}

    public record TeacherSyncResponse(int syncedCount, int skippedCount) {}
}
