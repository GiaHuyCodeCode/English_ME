package com.englishtracker.repository;

import com.englishtracker.entity.AssignmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssignmentRepository extends JpaRepository<AssignmentEntity, String> {
    List<AssignmentEntity> findAllByOrderByCreatedAtDesc();
    List<AssignmentEntity> findByTypeOrderByCreatedAtDesc(String type);
}
