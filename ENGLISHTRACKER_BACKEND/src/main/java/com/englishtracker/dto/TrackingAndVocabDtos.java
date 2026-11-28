package com.englishtracker.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class TrackingAndVocabDtos {
    public record DailyTrackingDto(
            UUID id,
            UUID studentId,
            String studentName,
            String category,
            int score,
            UUID evidenceMediaId,
            String imageUrl,
            LocalDate trackedDate,
            Instant submittedAt
    ) {}

    public record CreateTrackingRequest(
            UUID studentId,
            String studentName,
            String category,
            Integer score,
            UUID mediaFileId,
            String submittedAt,
            String customDate
    ) {}

    public record UpdateTrackingRequest(Integer score, String submittedAt) {}

    public record VocabCardDto(
            UUID id,
            String word,
            String phonetic,
            List<String> synonyms,
            String meaning,
            String example,
            String audioUrl,
            Instant createdAt
    ) {}

    public record VocabSyncRequest(List<VocabCardDto> cards) {}

    public record VocabProgressDto(
            UUID id,
            UUID studentId,
            String studentName,
            UUID wordId,
            String word,
            int stage,
            int interval,
            Instant nextReviewDate,
            int repetitions,
            Instant lastReviewed
    ) {}

    public record VocabReviewRequest(UUID studentId, String studentName, UUID wordId, String rating) {}

    public record ImportExternalVocabRequest(
            UUID studentId,
            String studentName,
            List<VocabCardDto> cards,
            Integer stage,
            Integer repetitions,
            String creationDate
    ) {}

    public record MediaUploadResponse(
            UUID fileId,
            String url,
            String originalName,
            String contentType,
            long sizeBytes
    ) {}

    public record ClearAllDataRequest(String teacherPassword) {}
}
