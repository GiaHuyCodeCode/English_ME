package com.englishtracker.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "daily_trackings")
public class DailyTrackingEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @Column(nullable = false, length = 32)
    private String category;

    @Column(nullable = false)
    private int score;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evidence_media_id")
    private MediaFileEntity evidenceMedia;

    @Column(name = "tracked_date", nullable = false)
    private LocalDate trackedDate;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public StudentEntity getStudent() { return student; }
    public void setStudent(StudentEntity student) { this.student = student; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public MediaFileEntity getEvidenceMedia() { return evidenceMedia; }
    public void setEvidenceMedia(MediaFileEntity evidenceMedia) { this.evidenceMedia = evidenceMedia; }
    public LocalDate getTrackedDate() { return trackedDate; }
    public void setTrackedDate(LocalDate trackedDate) { this.trackedDate = trackedDate; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
}
