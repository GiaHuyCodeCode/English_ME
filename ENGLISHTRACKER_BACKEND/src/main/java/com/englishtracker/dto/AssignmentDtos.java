package com.englishtracker.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class AssignmentDtos {
    public record AssignmentDto(
            String id,
            String title,
            String type,
            String skill,
            String passage,
            List<Map<String, Object>> keywords,
            List<Map<String, Object>> questions,
            List<Map<String, Object>> vocabCards,
            List<Map<String, Object>> sentences,
            String imageUrl,
            String pdfUrl,
            String pdfMode,
            boolean allowHints,
            @JsonProperty("isHidden") boolean isHidden,
            @JsonProperty("isScheduled") boolean isScheduled,
            String sourceDictationId,
            String linkedAssignmentId,
            LocalDate srReviewDate,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record AssignmentUpsertRequest(
            String id,
            String title,
            String type,
            String skill,
            String passage,
            List<Map<String, Object>> keywords,
            List<Map<String, Object>> questions,
            List<Map<String, Object>> vocabCards,
            List<Map<String, Object>> sentences,
            String imageUrl,
            String pdfUrl,
            String pdfMode,
            Boolean allowHints,
            Boolean isHidden,
            Boolean isScheduled,
            String sourceDictationId,
            String linkedAssignmentId,
            String createdAt,
            Boolean autoCreateRewrite,
            Boolean createShadowing
    ) {}

    public record CreateAssignmentResponse(
            AssignmentDto assignment,
            AssignmentDto generatedRewriteAssignment,
            AssignmentDto generatedShadowingAssignment
    ) {}

    public record SrPreviewItem(
            String id,
            String title,
            LocalDate targetDate,
            int stage,
            String action,
            int cardCount,
            List<Map<String, Object>> vocabCards,
            String sourcesSummary
    ) {}

    public record SrPreviewResponse(
            List<SrPreviewItem> items,
            int newCount,
            int updateCount,
            int deleteCount,
            int unchangedCount
    ) {}

    public record SrPublishRequest(List<String> selectedIds) {}
    public record SrPublishResponse(int publishedCount, List<AssignmentDto> assignments) {}
    public record SyncPhaseRequest(String mode, String studentId, String studentName, Integer targetStage) {}
    public record SyncPhaseResponse(int updatedProgressCount, int createdSubmissionsCount) {}
}
