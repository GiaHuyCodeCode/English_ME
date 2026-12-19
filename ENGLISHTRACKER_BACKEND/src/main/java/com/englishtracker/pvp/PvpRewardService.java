package com.englishtracker.pvp;

import com.englishtracker.pvp.MatchEvent.MatchEnded;
import com.englishtracker.pvp.MatchResult.PlayerResult;
import com.englishtracker.pvp.PvpEconomy.Outcome;
import com.englishtracker.service.gacha.CoinService;
import com.englishtracker.service.gacha.GachaDays;
import com.englishtracker.service.gacha.MasteryService;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Pays a finished duel through the coin wallet and hero mastery, records it, and enforces the daily cap. */
@Service
public class PvpRewardService {
    private final CoinService coins;
    private final MasteryService mastery;
    private final PvpResultRepository results;

    public PvpRewardService(CoinService coins, MasteryService mastery, PvpResultRepository results) {
        this.coins = coins;
        this.mastery = mastery;
        this.results = results;
    }

    /** Idempotent per match id: a second call returns what the first one paid. */
    @Transactional
    public Map<UUID, PvpReward> settle(MatchResult match) {
        Map<UUID, PvpReward> out = new LinkedHashMap<>();
        if (results.existsByMatchId(match.matchId())) {
            for (PvpResultEntity row : results.findByMatchId(match.matchId())) {
                out.put(row.getStudentId(), new PvpReward(row.getCoins(), false));
            }
            return out;
        }
        int totalWon = match.players().stream().mapToInt(p -> p.wonQuestionIds().size()).sum();
        LocalDate day = GachaDays.dayOf(match.endedAt());
        Instant dayStart = day.atStartOfDay(GachaDays.VIETNAM).toInstant();
        Instant dayEnd = day.plusDays(1).atStartOfDay(GachaDays.VIETNAM).toInstant();

        for (PlayerResult p : match.players()) {
            UUID opponent = match.players().stream().map(PlayerResult::studentId)
                    .filter(id -> !id.equals(p.studentId())).findFirst().orElse(null);
            Outcome outcome = outcomeOf(match, p.studentId());
            int base = PvpEconomy.coins(outcome);
            boolean eligible = base > 0 && totalWon >= PvpEconomy.MIN_WON_QUESTIONS;
            boolean capped = eligible && results.countByStudentIdAndRewardedTrueAndEndedAtBetween(
                    p.studentId(), dayStart, dayEnd) >= PvpEconomy.DAILY_REWARDED_MATCHES;
            boolean pay = eligible && !capped;
            if (pay) {
                coins.credit(p.studentId(), base, "PVP", "pvp:" + match.matchId(), match.endedAt());
                if (p.heroId() != null && !p.wonQuestionIds().isEmpty()) {
                    mastery.recordWords(p.studentId(), Map.of(p.heroId(), List.copyOf(p.wonQuestionIds())), day);
                }
            }
            int paid = pay ? base : 0;
            results.save(new PvpResultEntity(match.matchId(), match.roomCode(), p.studentId(), opponent, p.heroId(),
                    outcome.name(), match.reason().name(), p.wonQuestionIds().size(), p.finalHp(), paid, pay,
                    match.endedAt()));
            out.put(p.studentId(), new PvpReward(paid, capped));
        }
        return out;
    }

    private static Outcome outcomeOf(MatchResult match, UUID student) {
        if (match.reason() == MatchEnded.Reason.ABANDONED || match.winner() == null) return Outcome.ABANDONED;
        boolean won = match.winner().equals(student);
        if (match.reason() == MatchEnded.Reason.FORFEIT) return won ? Outcome.FORFEIT_WIN : Outcome.FORFEIT_LOSS;
        return won ? Outcome.WIN : Outcome.LOSS;
    }
}
