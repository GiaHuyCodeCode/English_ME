package com.englishtracker.repository;

import com.englishtracker.entity.StudentCatchupEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudentCatchupRepository extends JpaRepository<StudentCatchupEntity, UUID> {
    List<StudentCatchupEntity> findByStudentId(UUID studentId);
    Optional<StudentCatchupEntity> findByStudentIdAndAssignmentId(UUID studentId, String assignmentId);
    List<StudentCatchupEntity> findByAssignmentId(String assignmentId);
}
