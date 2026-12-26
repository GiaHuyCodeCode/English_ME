package com.englishtracker.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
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
            Instant createdAt,
            /** What the 2026 card format adds (lesson, answer, word family...); null on an old card. */
            java.util.Map<String, Object> detail
    ) {
        public VocabCardDto(UUID id, String word, String phonetic, List<String> synonyms, String meaning,
                            String example, String audioUrl, Instant createdAt) {
            this(id, word, phonetic, synonyms, meaning, example, audioUrl, createdAt, null);
        }
    }

    public record VocabSyncRequest(List<VocabCardDto> cards) {}

    public record StartVocabularySessionRequest(String mode, String assignmentId, boolean ranked, UUID opponentId,
                                                String deckVersion) {}

    public record VocabularyOpponent(UUID studentId, String name, String avatar, Integer score, Integer correctWords,
                                     int durationMs, String kind, List<Integer> milestonesMs, boolean estimated,
                                     @JsonProperty("isCoach") boolean isCoach) {
        public VocabularyOpponent(UUID studentId, String name, String avatar, Integer score, Integer correctWords,
                                  int durationMs, String kind, List<Integer> milestonesMs, boolean estimated) {
            this(studentId, name, avatar, score, correctWords, durationMs, kind, milestonesMs, estimated, false);
        }
    }

    public record VocabularySessionStart(UUID id, String mode, List<VocabCardDto> cards,
                                         List<VocabularyOpponent> opponents, String deckVersion, boolean ranked,
                                         /** Words still waiting after this batch of a self-review. */
                                         int remaining) {
        public VocabularySessionStart(UUID id, String mode, List<VocabCardDto> cards,
                                      List<VocabularyOpponent> opponents, String deckVersion, boolean ranked) {
            this(id, mode, cards, opponents, deckVersion, ranked, 0);
        }
    }

    public record VocabularyRacePreview(String mode, String deckVersion, String title, int wordCount,
                                        List<VocabularyOpponent> opponents) {}

    public record PublishVocabularyRaceDeckRequest(String assignmentId) {}

    public record SetVocabularyAssignmentRaceRequest(String assignmentId, boolean enabled) {}

    public record VocabularyRaceSettings(String publishedAssignmentId, List<String> enabledAssignmentIds) {}

    public record VocabularyLeaderboardEntry(UUID studentId, String name, String avatar, int score, int rank) {}

    public record VocabularyLeaderboardChallenge(UUID studentId, String name, int pointsNeeded, String deckVersion,
                                                 String title, String mode) {}

    public record VocabularyLeaderboard(LocalDate weekStart, List<VocabularyLeaderboardEntry> entries,
                                       VocabularyLeaderboardChallenge challenge) {}

    /** {@code hinted}: a hint was opened, or the word was played, before the first attempt. Affects the review schedule only. */
    public record SessionAnswer(UUID cardId, List<String> attempts, boolean hinted) {
        public SessionAnswer(UUID cardId, List<String> attempts) { this(cardId, attempts, false); }
    }

    public record FinishVocabularySessionRequest(List<SessionAnswer> answers, List<Integer> milestonesMs,
                                                 java.util.Map<String, List<String>> wordIdsByHero) {
        public FinishVocabularySessionRequest(List<SessionAnswer> answers, List<Integer> milestonesMs) { this(answers, milestonesMs, null); }
        public FinishVocabularySessionRequest(List<SessionAnswer> answers) { this(answers, null, null); }
    }

    public record SessionAnswerResult(UUID cardId, String word, String studentAnswer, boolean isCorrect,
                                        boolean corrected, int attempts, String correctAnswer,
                                        /** How the review schedule reads this answer; null on answers stored before it was recorded. */
                                        String srsRating) {
        public SessionAnswerResult(UUID cardId, String word, String studentAnswer, boolean isCorrect,
                                   boolean corrected, int attempts, String correctAnswer) {
            this(cardId, word, studentAnswer, isCorrect, corrected, attempts, correctAnswer, null);
        }
    }

    public record VocabularySessionResult(UUID id, String mode, int score, int durationMs,
                                          List<SessionAnswerResult> answers, List<Integer> milestonesMs,
                                          com.englishtracker.service.gacha.RewardService.RewardResult reward,
                                          List<com.englishtracker.service.gacha.MasteryService.StarChange> starChanges) {
        public VocabularySessionResult(UUID id, String mode, int score, int durationMs,
                                       List<SessionAnswerResult> answers, List<Integer> milestonesMs) {
            this(id, mode, score, durationMs, answers, milestonesMs, null, List.of());
        }
    }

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
