package com.englishtracker.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** An older lesson handed to a late-joining student (personal SRS mode). One row per student and lesson. */
@Entity
@Table(name = "student_catchup", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "assignment_id"}))
public class StudentCatchupEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "assignment_id", nullable = false, length = 64)
    private String assignmentId;

    @Column(name = "granted_on", nullable = false)
    private LocalDate grantedOn;

    @Column(name = "completed_at")
    private Instant completedAt;

    public StudentCatchupEntity() {}

    public StudentCatchupEntity(UUID studentId, String assignmentId, LocalDate grantedOn) {
        this.studentId = studentId;
        this.assignmentId = assignmentId;
        this.grantedOn = grantedOn;
    }

    public UUID getId() { return id; }
    public UUID getStudentId() { return studentId; }
    public String getAssignmentId() { return assignmentId; }
    public LocalDate getGrantedOn() { return grantedOn; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
