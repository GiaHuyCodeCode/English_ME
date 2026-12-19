package com.englishtracker.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "submissions")
public class SubmissionEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assignment_id", nullable = false)
    private AssignmentEntity assignment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @Column(nullable = false)
    private int score;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "vocab_answers", columnDefinition = "jsonb")
    private List<Map<String, Object>> vocabAnswers;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "quiz_answers", columnDefinition = "jsonb")
    private List<Map<String, Object>> quizAnswers;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "rewrite_answers", columnDefinition = "jsonb")
    private Map<String, Object> rewriteAnswers;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dictation_results", columnDefinition = "jsonb")
    private List<Map<String, Object>> dictationResults;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "shadowing_results", columnDefinition = "jsonb")
    private List<Map<String, Object>> shadowingResults;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> details;

    @Column(columnDefinition = "text")
    private String feedback;

    @Column(name = "duration_ms", nullable = false)
    private int durationMs = 0;

    @Column(name = "is_teacher_synced", nullable = false)
    private boolean teacherSynced = false;

    @Column(name = "attempt_count", nullable = false)
    private int attemptCount = 1;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt = Instant.now();

    /** When the student really handed it in (submittedAt counts on the lesson's creation day). Null on older rows. */
    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (submittedAt == null) submittedAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public AssignmentEntity getAssignment() { return assignment; }
    public void setAssignment(AssignmentEntity assignment) { this.assignment = assignment; }
    public StudentEntity getStudent() { return student; }
    public void setStudent(StudentEntity student) { this.student = student; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public List<Map<String, Object>> getVocabAnswers() { return vocabAnswers; }
    public void setVocabAnswers(List<Map<String, Object>> vocabAnswers) { this.vocabAnswers = vocabAnswers; }
    public List<Map<String, Object>> getQuizAnswers() { return quizAnswers; }
    public void setQuizAnswers(List<Map<String, Object>> quizAnswers) { this.quizAnswers = quizAnswers; }
    public Map<String, Object> getRewriteAnswers() { return rewriteAnswers; }
    public void setRewriteAnswers(Map<String, Object> rewriteAnswers) { this.rewriteAnswers = rewriteAnswers; }
    public List<Map<String, Object>> getDictationResults() { return dictationResults; }
    public void setDictationResults(List<Map<String, Object>> dictationResults) { this.dictationResults = dictationResults; }
    public List<Map<String, Object>> getShadowingResults() { return shadowingResults; }
    public void setShadowingResults(List<Map<String, Object>> shadowingResults) { this.shadowingResults = shadowingResults; }
    public Map<String, Object> getDetails() { return details; }
    public void setDetails(Map<String, Object> details) { this.details = details; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
    public int getDurationMs() { return durationMs; }
    public void setDurationMs(int durationMs) { this.durationMs = durationMs; }
    public int getAttemptCount() { return attemptCount; }
    public void setAttemptCount(int attemptCount) { this.attemptCount = Math.max(1, attemptCount); }
    public boolean isTeacherSynced() { return teacherSynced; }
    public void setTeacherSynced(boolean teacherSynced) { this.teacherSynced = teacherSynced; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
