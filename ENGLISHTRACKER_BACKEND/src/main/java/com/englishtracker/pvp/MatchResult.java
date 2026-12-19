package com.englishtracker.pvp;

import com.englishtracker.pvp.MatchEvent.MatchEnded;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** What a finished duel hands to {@link PvpRewardService}. {@code winner} is null for an abandoned match. */
public record MatchResult(UUID matchId, String roomCode, Instant endedAt, MatchEnded.Reason reason, UUID winner,
                          List<PlayerResult> players) {
    public record PlayerResult(UUID studentId, String heroId, int finalHp, List<String> wonQuestionIds) {}
}
