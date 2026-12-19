package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import com.englishtracker.pvp.MatchEvent.MatchEnded;
import com.englishtracker.pvp.MatchResult.PlayerResult;
import com.englishtracker.service.gacha.CoinService;
import com.englishtracker.service.gacha.InMemoryGachaStore;
import com.englishtracker.service.gacha.MasteryService;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class PvpRewardServiceTest {
    private InMemoryGachaStore store;
    private PvpResultRepository repo;
    private PvpRewardService service;
    private final UUID winner = UUID.randomUUID();
    private final UUID loser = UUID.randomUUID();
    private final UUID matchId = UUID.randomUUID();
    private final Instant at = Instant.parse("2026-12-19T05:00:00Z");

    @BeforeEach
    void setUp() {
        store = new InMemoryGachaStore();
        repo = mock(PvpResultRepository.class);
        when(repo.countByStudentIdAndRewardedTrueAndEndedAtBetween(any(), any(), any())).thenReturn(0L);
        service = new PvpRewardService(new CoinService(store), new MasteryService(store), repo);
        store.saveCard(winner, "zoro", 1, 0);
    }

    private MatchResult result(MatchEnded.Reason reason, UUID win, int winnerWon, int loserWon) {
        return new MatchResult(matchId, "K7QX", at, reason, win, List.of(
                new PlayerResult(winner, "zoro", 40, ids("w", winnerWon)),
                new PlayerResult(loser, null, 0, ids("l", loserWon))));
    }

    private static List<String> ids(String prefix, int n) {
        return java.util.stream.IntStream.range(0, n).mapToObj(i -> prefix + i).toList();
    }

    private List<PvpResultEntity> savedRows() {
        ArgumentCaptor<PvpResultEntity> cap = ArgumentCaptor.forClass(PvpResultEntity.class);
        verify(repo, atLeastOnce()).save(cap.capture());
        return cap.getAllValues();
    }

    @Test
    void aWinPaysTheWinnerMoreThanTheLoserAndCreditsWonWordsToTheHero() {
        Map<UUID, PvpReward> out = service.settle(result(MatchEnded.Reason.HP, winner, 3, 1));
        assertEquals(30, out.get(winner).coins());
        assertEquals(12, out.get(loser).coins());
        assertEquals(30, store.balance(winner));
        assertEquals(12, store.balance(loser));
        assertTrue(savedRows().stream().allMatch(PvpResultEntity::isRewarded));
        assertTrue(store.findCard(winner, "zoro").orElseThrow().mp() > 0, "won words earn the hero mastery points");
    }

    @Test
    void aForfeitPaysTheWinnerLessAndTheLeaverNothing() {
        Map<UUID, PvpReward> out = service.settle(result(MatchEnded.Reason.FORFEIT, winner, 3, 1));
        assertEquals(15, out.get(winner).coins());
        assertEquals(0, out.get(loser).coins());
        PvpResultEntity leaverRow = savedRows().stream().filter(r -> r.getStudentId().equals(loser)).findFirst().orElseThrow();
        assertFalse(leaverRow.isRewarded());
    }

    @Test
    void anAbandonedMatchPaysNobodyButIsStillRecorded() {
        Map<UUID, PvpReward> out = service.settle(result(MatchEnded.Reason.ABANDONED, null, 3, 3));
        assertEquals(0, out.get(winner).coins());
        assertEquals(0, store.balance(winner));
        assertEquals(2, savedRows().size());
    }

    @Test
    void tooFewWonQuestionsPayNobody() {
        Map<UUID, PvpReward> out = service.settle(result(MatchEnded.Reason.HP, winner, 1, 1));
        assertEquals(0, out.get(winner).coins());
        assertEquals(0, store.balance(winner));
        assertEquals(0, store.balance(loser));
    }

    @Test
    void thePlayerWhoReachedTheDailyCapIsNotPaidButTheOtherIs() {
        when(repo.countByStudentIdAndRewardedTrueAndEndedAtBetween(eq(loser), any(), any())).thenReturn(10L);
        Map<UUID, PvpReward> out = service.settle(result(MatchEnded.Reason.HP, winner, 3, 1));
        assertEquals(new PvpReward(0, true), out.get(loser));
        assertEquals(new PvpReward(30, false), out.get(winner));
        assertEquals(0, store.balance(loser));
    }

    @Test
    void settlingTheSameMatchTwicePaysOnce() {
        service.settle(result(MatchEnded.Reason.HP, winner, 3, 1));
        PvpResultEntity row = savedRows().stream().filter(r -> r.getStudentId().equals(winner)).findFirst().orElseThrow();
        PvpResultEntity other = savedRows().stream().filter(r -> r.getStudentId().equals(loser)).findFirst().orElseThrow();
        when(repo.existsByMatchId(matchId)).thenReturn(true);
        when(repo.findByMatchId(matchId)).thenReturn(List.of(row, other));

        Map<UUID, PvpReward> again = service.settle(result(MatchEnded.Reason.HP, winner, 3, 1));
        assertEquals(30, again.get(winner).coins());
        assertEquals(30, store.balance(winner));
    }

    @Test
    void aPlayerWithoutAHeroStillGetsCoins() {
        Map<UUID, PvpReward> out = service.settle(result(MatchEnded.Reason.HP, winner, 3, 1));
        assertEquals(12, out.get(loser).coins());
        assertEquals(12, store.balance(loser));
    }
}
