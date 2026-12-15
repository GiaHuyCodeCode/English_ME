package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class BoardRewardServiceTest {
    private final InMemoryGachaStore store = new InMemoryGachaStore();
    private final BoardRewardService board = new BoardRewardService(store);
    private final UUID student = UUID.randomUUID();

    @Test
    void finishingEveryAssignmentPaysOneFreeThuongBag() {
        assertTrue(board.onSubmission(student, Set.of("a", "b"), Set.of("a", "b")));
        assertEquals(1, store.loadState(student).freeThuong());
    }

    @Test
    void anUnfinishedBoardPaysNothing() {
        assertFalse(board.onSubmission(student, Set.of("a", "b"), Set.of("a")));
        assertEquals(0, store.loadState(student).freeThuong());
    }

    @Test
    void anEmptyBoardPaysNothing() {
        assertFalse(board.onSubmission(student, Set.of(), Set.of("a")));
    }

    @Test
    void theSameBoardPaysOnlyOnce() {
        board.onSubmission(student, Set.of("a", "b"), Set.of("a", "b"));
        assertFalse(board.onSubmission(student, Set.of("b", "a"), Set.of("a", "b", "c")));
        assertEquals(1, store.loadState(student).freeThuong());
    }

    @Test
    void aNewAssignmentMakesANewBoardThatPaysAgainWhenFinished() {
        board.onSubmission(student, Set.of("a"), Set.of("a"));
        assertFalse(board.onSubmission(student, Set.of("a", "b"), Set.of("a")));
        assertTrue(board.onSubmission(student, Set.of("a", "b"), Set.of("a", "b")));
        assertEquals(2, store.loadState(student).freeThuong());
    }
}
