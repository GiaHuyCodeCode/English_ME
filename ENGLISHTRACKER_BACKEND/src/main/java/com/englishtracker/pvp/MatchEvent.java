package com.englishtracker.pvp;

import java.util.Map;
import java.util.UUID;

/** What a {@link MatchEngine} reports to its caller; the caller turns these into messages. */
public sealed interface MatchEvent {
    record HintRevealed(String questionId, PlannedHint hint) implements MatchEvent {}

    record AnswerRejected(String questionId, UUID player, Reason reason, long lockMs) implements MatchEvent {
        public enum Reason { WRONG, LOCKED, NO_QUESTION }
    }

    /** {@code winner} is null when the question timed out. */
    record QuestionResolved(String questionId, UUID winner, int tier, int damage, boolean ulti, String answer,
                            Map<UUID, Integer> hp, Map<UUID, Integer> streak) implements MatchEvent {}

    /** {@code winner} is null when the match was abandoned. */
    record MatchEnded(UUID winner, Reason reason) implements MatchEvent {
        public enum Reason { HP, FORFEIT, ABANDONED }
    }
}
