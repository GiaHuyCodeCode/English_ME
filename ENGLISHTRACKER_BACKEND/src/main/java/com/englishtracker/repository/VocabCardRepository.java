package com.englishtracker.repository;

import com.englishtracker.entity.VocabCardEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VocabCardRepository extends JpaRepository<VocabCardEntity, UUID> {
    List<VocabCardEntity> findAllByOrderByCreatedAtAsc();

    @Query("SELECT v FROM VocabCardEntity v WHERE LOWER(TRIM(v.word)) = LOWER(TRIM(:word))")
    Optional<VocabCardEntity> findByWordIgnoreCase(@Param("word") String word);
}
