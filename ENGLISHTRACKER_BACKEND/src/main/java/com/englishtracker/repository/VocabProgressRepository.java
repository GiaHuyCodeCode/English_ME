package com.englishtracker.repository;

import com.englishtracker.entity.VocabProgressEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VocabProgressRepository extends JpaRepository<VocabProgressEntity, UUID> {
    @Query("SELECT vp FROM VocabProgressEntity vp JOIN FETCH vp.student JOIN FETCH vp.word WHERE vp.student.id = :studentId")
    List<VocabProgressEntity> findByStudentIdWithRefs(@Param("studentId") UUID studentId);

    @Query("SELECT vp FROM VocabProgressEntity vp JOIN FETCH vp.student JOIN FETCH vp.word")
    List<VocabProgressEntity> findAllWithRefs();

    Optional<VocabProgressEntity> findByStudentIdAndWordId(UUID studentId, UUID wordId);
}
