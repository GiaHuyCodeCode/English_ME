package com.englishtracker.repository;

import com.englishtracker.entity.StudentBadgeEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface StudentBadgeRepository extends JpaRepository<StudentBadgeEntity, UUID> {
    List<StudentBadgeEntity> findByStudentId(UUID studentId);
}
