package com.englishtracker.repository;

import com.englishtracker.entity.StudentEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudentRepository extends JpaRepository<StudentEntity, UUID> {
    List<StudentEntity> findAllByOrderByCreatedAtAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM StudentEntity s WHERE s.id = :id")
    Optional<StudentEntity> findByIdForVocabularyUpdate(@Param("id") UUID id);

    @Query("SELECT s FROM StudentEntity s JOIN FETCH s.user WHERE s.id = :id")
    Optional<StudentEntity> findByIdWithUser(@Param("id") UUID id);

    @Query("SELECT s FROM StudentEntity s JOIN FETCH s.user WHERE LOWER(TRIM(s.name)) = LOWER(TRIM(:name))")
    Optional<StudentEntity> findByNameIgnoreCase(@Param("name") String name);

    @Query("SELECT s FROM StudentEntity s JOIN FETCH s.user WHERE s.user.active = true ORDER BY s.createdAt ASC")
    List<StudentEntity> findAllActiveOrderByCreatedAtAsc();

    @Query("SELECT COUNT(s) > 0 FROM StudentEntity s WHERE LOWER(TRIM(s.name)) = LOWER(TRIM(:name))")
    boolean existsByNameIgnoreCase(@Param("name") String name);
}
