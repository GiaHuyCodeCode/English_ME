package com.englishtracker.repository;

import com.englishtracker.entity.DailyTrackingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface DailyTrackingRepository extends JpaRepository<DailyTrackingEntity, UUID> {
    @Query("SELECT d FROM DailyTrackingEntity d JOIN FETCH d.student LEFT JOIN FETCH d.evidenceMedia ORDER BY d.submittedAt DESC")
    List<DailyTrackingEntity> findAllWithRefsOrderBySubmittedAtDesc();

    @Query("SELECT d FROM DailyTrackingEntity d JOIN FETCH d.student LEFT JOIN FETCH d.evidenceMedia WHERE d.student.id = :studentId ORDER BY d.submittedAt DESC")
    List<DailyTrackingEntity> findByStudentIdWithRefs(@Param("studentId") UUID studentId);

    List<DailyTrackingEntity> findByStudentIdAndTrackedDate(UUID studentId, LocalDate trackedDate);
}
