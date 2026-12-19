package com.englishtracker.pvp;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PvpResultRepository extends JpaRepository<PvpResultEntity, UUID> {
    long countByStudentIdAndRewardedTrueAndEndedAtBetween(UUID studentId, Instant from, Instant to);

    boolean existsByMatchId(UUID matchId);

    List<PvpResultEntity> findByMatchId(UUID matchId);
}
