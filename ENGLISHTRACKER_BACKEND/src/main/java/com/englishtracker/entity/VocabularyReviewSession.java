package com.englishtracker.entity;

import com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswerResult;
import com.englishtracker.dto.TrackingAndVocabDtos.VocabCardDto;
import com.englishtracker.dto.TrackingAndVocabDtos.VocabularyOpponent;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "vocabulary_review_sessions")
public class VocabularyReviewSession {
    public record Baseline(int stage, int interval, int repetitions, Instant reviewedAt, Instant nextReviewDate) {}

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @Column(name = "assignment_id", length = 64)
    private String assignmentId;

    @Column(name = "race_assignment_id", length = 64)
    private String raceAssignmentId;

    @Column(name = "race_version", length = 64)
    private String raceVersion;

    @Column(name = "race_finished_at")
    private Instant raceFinishedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "race_opponents", columnDefinition = "jsonb")
    private List<VocabularyOpponent> raceOpponents;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "milestones_ms", columnDefinition = "jsonb")
    private List<Integer> milestonesMs;

    @Column(nullable = false, length = 16)
    private String mode;

    @Column(name = "word_set", nullable = false, length = 64)
    private String wordSet;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private List<VocabCardDto> cards;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<SessionAnswerResult> answers;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<UUID, Baseline> baselines;

    private Integer score;

    @Column(name = "duration_ms")
    private Integer durationMs;

    protected VocabularyReviewSession() {}

    public VocabularyReviewSession(StudentEntity student, String assignmentId, String mode, String wordSet,
                                   List<VocabCardDto> cards, Instant startedAt) {
        this.id = UUID.randomUUID();
        this.student = student;
        this.assignmentId = assignmentId;
        this.mode = mode;
        this.wordSet = wordSet;
        this.cards = cards;
        this.startedAt = startedAt;
    }

    public UUID getId() { return id; }
    public StudentEntity getStudent() { return student; }
    public String getAssignmentId() { return assignmentId; }
    public String getRaceAssignmentId() { return raceAssignmentId; }
    public String getRaceVersion() { return raceVersion; }
    public Instant getRaceFinishedAt() { return raceFinishedAt != null ? raceFinishedAt : completedAt; }
    public void setRaceFinishedAt(Instant raceFinishedAt) { this.raceFinishedAt = raceFinishedAt; }
    public List<Integer> getMilestonesMs() { return milestonesMs; }

    public void setRace(String assignmentId, String version, List<VocabularyOpponent> opponents) {
        this.raceAssignmentId = assignmentId;
        this.raceVersion = version;
        this.raceOpponents = opponents;
    }

    public void setMilestonesMs(List<Integer> milestonesMs) { this.milestonesMs = milestonesMs; }
    public String getMode() { return mode; }
    public String getWordSet() { return wordSet; }
    public List<VocabCardDto> getCards() { return cards; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public List<SessionAnswerResult> getAnswers() { return answers; }
    public Map<UUID, Baseline> getBaselines() { return baselines; }
    public void setBaselines(Map<UUID, Baseline> baselines) { this.baselines = baselines; }
    public Integer getScore() { return score; }
    public Integer getDurationMs() { return durationMs; }

    public void complete(List<SessionAnswerResult> answers, int score, int durationMs, Instant completedAt) {
        this.answers = answers;
        this.score = score;
        this.durationMs = durationMs;
        this.completedAt = completedAt;
    }
}
