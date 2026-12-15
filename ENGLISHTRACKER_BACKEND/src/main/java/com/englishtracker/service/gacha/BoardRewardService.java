package com.englishtracker.service.gacha;

import com.englishtracker.service.gacha.GachaStore.State;
import java.nio.charset.StandardCharsets;
import java.util.Collection;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Finishing every assignment on the quest board pays one free Thường bag (100 heroes), once per set of assignments. */
@Service
public class BoardRewardService {
    private final GachaStore store;

    public BoardRewardService(GachaStore store) {
        this.store = store;
    }

    /** Stable name of a board: the same assignments always give the same key, a new assignment gives a new one. */
    static String boardKey(Collection<String> assignmentIds) {
        String joined = String.join(",", new TreeSet<>(assignmentIds));
        return UUID.nameUUIDFromBytes(joined.getBytes(StandardCharsets.UTF_8)).toString();
    }

    /**
     * Called after a student's submission is saved. Pays when every visible assignment has a submission and this exact
     * board was not paid before. Returns whether a free bag was granted.
     */
    @Transactional
    public boolean onSubmission(UUID student, Set<String> visibleAssignmentIds, Set<String> submittedAssignmentIds) {
        if (visibleAssignmentIds.isEmpty() || !submittedAssignmentIds.containsAll(visibleAssignmentIds)) return false;
        if (!store.claimBoardReward(student, boardKey(visibleAssignmentIds))) return false;
        store.lockStudent(student);
        State s = store.loadState(student);
        store.saveState(student, new State(s.pity(), s.pityScope(), s.bagsDay(), s.bagsToday(),
                s.starterLeft(), s.freeKhamPha(), s.freeThuong() + 1));
        return true;
    }
}
