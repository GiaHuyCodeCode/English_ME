package com.englishtracker.repository;

import com.englishtracker.entity.PeerEncouragementEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface PeerEncouragementRepository extends JpaRepository<PeerEncouragementEntity, UUID> {
    @Query("SELECT p FROM PeerEncouragementEntity p JOIN FETCH p.fromStudent JOIN FETCH p.toStudent LEFT JOIN FETCH p.assignment ORDER BY p.createdAt DESC")
    List<PeerEncouragementEntity> findAllWithRefsOrderByCreatedAtDesc();

    @Query("SELECT p FROM PeerEncouragementEntity p JOIN FETCH p.fromStudent JOIN FETCH p.toStudent LEFT JOIN FETCH p.assignment WHERE p.toStudent.id = :toStudentId ORDER BY p.createdAt DESC")
    List<PeerEncouragementEntity> findByToStudentIdWithRefs(@Param("toStudentId") UUID toStudentId);
}
