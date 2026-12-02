package com.englishtracker.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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
            Instant updatedAt,
            LocalDate dueDate
    ) {
        public AssignmentDto(
                String id, String title, String type, String skill, String passage,
                List<Map<String, Object>> keywords, List<Map<String, Object>> questions,
                List<Map<String, Object>> vocabCards, List<Map<String, Object>> sentences,
                String imageUrl, String pdfUrl, String pdfMode, boolean allowHints,
                boolean isHidden, boolean isScheduled, String sourceDictationId,
                String linkedAssignmentId, LocalDate srReviewDate, Instant createdAt, Instant updatedAt
        ) {
            this(id, title, type, skill, passage, keywords, questions, vocabCards, sentences,
                    imageUrl, pdfUrl, pdfMode, allowHints, isHidden, isScheduled,
                    sourceDictationId, linkedAssignmentId, srReviewDate, createdAt, updatedAt, null);
        }
    }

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
            Boolean createShadowing,
            String dueDate,
            Boolean clearDueDate
    ) {
        public AssignmentUpsertRequest(
                String id, String title, String type, String skill, String passage,
                List<Map<String, Object>> keywords, List<Map<String, Object>> questions,
                List<Map<String, Object>> vocabCards, List<Map<String, Object>> sentences,
                String imageUrl, String pdfUrl, String pdfMode, Boolean allowHints,
                Boolean isHidden, Boolean isScheduled, String sourceDictationId,
                String linkedAssignmentId, String createdAt, Boolean autoCreateRewrite,
                Boolean createShadowing
        ) {
            this(id, title, type, skill, passage, keywords, questions, vocabCards, sentences,
                    imageUrl, pdfUrl, pdfMode, allowHints, isHidden, isScheduled,
                    sourceDictationId, linkedAssignmentId, createdAt, autoCreateRewrite,
                    createShadowing, null, null);
        }
    }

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

    public record CompletedStudentDto(
            UUID studentId,
            String name,
            String avatar,
            String color
    ) {}

    public record AssignmentProgressDto(
            String assignmentId,
            int completedCount,
            int totalStudents,
            List<CompletedStudentDto> completedStudents
    ) {}

    public record ClassAssignmentProgressResponse(
            int totalStudents,
            Map<String, AssignmentProgressDto> progressByAssignment
    ) {}
}
