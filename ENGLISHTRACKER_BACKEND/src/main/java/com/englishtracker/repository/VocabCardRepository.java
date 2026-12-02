package com.englishtracker.repository;

import com.englishtracker.entity.VocabCardEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VocabCardRepository extends JpaRepository<VocabCardEntity, UUID> {
    List<VocabCardEntity> findAllByOrderByCreatedAtAsc();

    @Query("SELECT v FROM VocabCardEntity v WHERE LOWER(TRIM(v.word)) = LOWER(TRIM(:word))")
    Optional<VocabCardEntity> findByWordIgnoreCase(@Param("word") String word);

    @Query("SELECT v FROM VocabCardEntity v WHERE LOWER(TRIM(v.word)) IN :words")
    List<VocabCardEntity> findByWordsLower(@Param("words") Collection<String> words);

    @Query(value = """
            SELECT c.* FROM vocab_cards c
            WHERE c.sources = '{}'::jsonb
               OR EXISTS (
                   SELECT 1 FROM jsonb_object_keys(c.sources) AS k(key)
                   WHERE k.key NOT LIKE 'assignment:%'
               )
               OR EXISTS (
                   SELECT 1 FROM jsonb_object_keys(c.sources) AS k(key)
                   JOIN assignments a ON k.key = 'assignment:' || a.id
                   WHERE a.is_hidden = false AND a.created_at < :cutoff
               )
            ORDER BY c.created_at ASC
            """, nativeQuery = true)
    List<VocabCardEntity> findAllVisibleBefore(@Param("cutoff") Instant cutoff);
}
