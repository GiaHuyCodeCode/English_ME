package com.englishtracker.repository;

import com.englishtracker.entity.AssignmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<AssignmentEntity, String> {
    List<AssignmentEntity> findAllByOrderByCreatedAtDesc();
    List<AssignmentEntity> findByTypeOrderByCreatedAtDesc(String type);
    List<AssignmentEntity> findByHiddenFalseOrderByCreatedAtDesc();

    @Query("SELECT a FROM AssignmentEntity a WHERE a.hidden = false AND a.createdAt < :cutoff ORDER BY a.createdAt DESC")
    List<AssignmentEntity> findVisibleCreatedBefore(@Param("cutoff") Instant cutoff);

    List<AssignmentEntity> findByDueDateIsNotNullAndHiddenFalseOrderByDueDateAsc();
}
