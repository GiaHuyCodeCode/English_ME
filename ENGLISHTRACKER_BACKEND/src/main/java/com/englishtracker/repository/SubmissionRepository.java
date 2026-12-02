package com.englishtracker.repository;

import com.englishtracker.entity.SubmissionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SubmissionRepository extends JpaRepository<SubmissionEntity, UUID> {
    @Query("SELECT s FROM SubmissionEntity s JOIN FETCH s.assignment JOIN FETCH s.student ORDER BY s.submittedAt DESC")
    List<SubmissionEntity> findAllWithRefsOrderBySubmittedAtDesc();

    @Query("SELECT s FROM SubmissionEntity s JOIN FETCH s.assignment JOIN FETCH s.student WHERE s.student.id = :studentId ORDER BY s.submittedAt DESC")
    List<SubmissionEntity> findByStudentIdWithRefs(@Param("studentId") UUID studentId);

    @Query("SELECT s FROM SubmissionEntity s JOIN FETCH s.assignment JOIN FETCH s.student WHERE s.assignment.id = :assignmentId")
    List<SubmissionEntity> findByAssignmentIdWithRefs(@Param("assignmentId") String assignmentId);

    @Query("SELECT s FROM SubmissionEntity s JOIN FETCH s.assignment JOIN FETCH s.student WHERE s.assignment.id = :assignmentId ORDER BY s.score DESC, s.durationMs ASC, s.submittedAt ASC")
    List<SubmissionEntity> findByAssignmentIdWithRefsOrderByRank(@Param("assignmentId") String assignmentId);

    @Query("SELECT s FROM SubmissionEntity s JOIN FETCH s.assignment JOIN FETCH s.student WHERE s.assignment.id IN :assignmentIds")
    List<SubmissionEntity> findByAssignmentIdsWithRefs(@Param("assignmentIds") Collection<String> assignmentIds);

    @Query("SELECT s FROM SubmissionEntity s JOIN FETCH s.assignment JOIN FETCH s.student WHERE s.submittedAt >= :from ORDER BY s.submittedAt DESC")
    List<SubmissionEntity> findBySubmittedAtFromWithRefs(@Param("from") Instant from);

    Optional<SubmissionEntity> findByAssignmentIdAndStudentId(String assignmentId, UUID studentId);

    void deleteByAssignmentId(String assignmentId);
}
