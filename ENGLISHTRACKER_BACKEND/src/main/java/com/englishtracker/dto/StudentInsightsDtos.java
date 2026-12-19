package com.englishtracker.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public final class StudentInsightsDtos {
    private StudentInsightsDtos() {}

    /** Teacher's per-student view; {@code catchup} is null when the student has no catch-up in personal mode. */
    public record StudentInsightsDto(UUID studentId, Instant joinedAt, String srsMode, List<String> activeDays,
                                     SrsInsights srs, CatchupInsights catchup) {}

    /** {@code stageCounts[0..4]} = words at stage 1..5; accuracy is a 0..1 fraction, null with no reviews. */
    public record SrsInsights(int learned, int[] stageCounts, int overdue, Double reviewAccuracy30d) {}

    public record CatchupInsights(int open, int remaining, int openWords, int maxWords, List<CatchupHistoryItem> history) {}

    public record CatchupHistoryItem(String assignmentId, String title, String type, LocalDate originalDate,
                                     LocalDate grantedOn, Instant completedAt) {}
}
