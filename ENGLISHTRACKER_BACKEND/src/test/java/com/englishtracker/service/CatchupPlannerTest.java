package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.service.CatchupPlanner.Candidate;
import com.englishtracker.service.CatchupPlanner.Open;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CatchupPlannerTest {
    private static final LocalDate D0 = LocalDate.of(2026, 11, 1);

    private static Candidate c(String id, String type, int day, int words) {
        return new Candidate(id, type, DateTimeUtils.atVnNoon(D0.plusDays(day)), words);
    }

    private static List<String> plan(List<Candidate> eligible, List<Open> open, Set<String> today, int maxA, int maxW) {
        return CatchupPlanner.plan(eligible, open, today, maxA, maxW);
    }

    @Test
    void passOneGrantsOldestPerTypeVocabularyFirst() {
        var eligible = List.of(c("d4", "shadowing", 4, 0), c("v2", "vocabulary", 2, 8),
                c("t3", "dictation", 3, 0), c("v1", "vocabulary", 1, 8));
        assertEquals(List.of("v1", "t3", "d4"), plan(eligible, List.of(), Set.of(), 3, 24));
    }

    @Test
    void typeWithLessonTodayIsSkipped() {
        var eligible = List.of(c("v1", "vocabulary", 1, 8), c("t3", "dictation", 3, 0));
        assertEquals(List.of("t3"), plan(eligible, List.of(), Set.of("vocabulary"), 3, 24));
    }

    @Test
    void typeAlreadyOpenGetsNoSecondLesson() {
        var eligible = List.of(c("t3", "dictation", 3, 0), c("t5", "dictation", 5, 0), c("g4", "grammar", 4, 0));
        assertEquals(List.of("g4"), plan(eligible, List.of(new Open("dictation", 0)), Set.of(), 3, 24));
    }

    @Test
    void neverMoreThanOneLessonPerTypeEvenWithFreeSlots() {
        var eligible = List.of(c("v1", "vocabulary", 1, 8), c("v2", "vocabulary", 2, 8),
                c("v3", "vocabulary", 3, 8), c("v4", "vocabulary", 4, 8));
        assertEquals(List.of("v1"), plan(eligible, List.of(), Set.of(), 3, 24));
    }

    @Test
    void blockedTypesGetNothingEvenWithFreeSlots() {
        var eligible = List.of(c("v1", "vocabulary", 1, 8), c("t3", "dictation", 3, 0));
        // vocabulary already had its catch-up lesson today (or the class has one): only dictation is handed out
        assertEquals(List.of("t3"), plan(eligible, List.of(), Set.of("vocabulary"), 3, 24));
    }

    @Test
    void wordCapBlocksVocabularyThatDoesNotFit() {
        var eligible = List.of(c("v2", "vocabulary", 2, 8));
        assertEquals(List.of(), plan(eligible, List.of(new Open("vocabulary", 20)), Set.of(), 3, 24));
    }

    @Test
    void oversizeVocabularyIsGrantedAloneOnlyWhenNoVocabularyOpen() {
        var eligible = List.of(c("big", "vocabulary", 1, 30));
        assertEquals(List.of("big"), plan(eligible, List.of(), Set.of(), 3, 24));
        assertEquals(List.of(), plan(eligible, List.of(new Open("vocabulary", 4)), Set.of(), 3, 24));
    }

    @Test
    void totalOpenNeverExceedsMaxAssignments() {
        var eligible = List.of(c("t1", "dictation", 1, 0), c("g2", "grammar", 2, 0), c("s3", "shadowing", 3, 0));
        assertEquals(1, plan(eligible, List.of(new Open("x", 0), new Open("y", 0)), Set.of(), 3, 24).size());
    }

    @Test
    void loweredCapKeepsOpenAndGrantsNothing() {
        var eligible = List.of(c("t1", "dictation", 1, 0));
        var open = List.of(new Open("a", 0), new Open("b", 0), new Open("c", 0), new Open("d", 0));
        assertEquals(List.of(), plan(eligible, open, Set.of(), 3, 24));
    }

    @Test
    void eligibleKeepsOnlyLessonsBeforeJoinDateAndNotRepetitionOrDone() {
        Instant joined = DateTimeUtils.atVnNoon(D0.plusDays(10));
        var ok = lesson("ok", "dictation", D0.plusDays(9), false);
        var sameDay = lesson("same-day", "dictation", D0.plusDays(10), false);
        var rep = lesson("rep", "repetition", D0.plusDays(1), false);
        var daily = lesson("daily-review-2026-11-05", "vocabulary", D0.plusDays(2), false);
        var hidden = lesson("hidden", "dictation", D0.plusDays(3), true);
        var future = lesson("future", "dictation", DateTimeUtils.todayVn().plusDays(2), false);
        var done = lesson("done", "dictation", D0.plusDays(4), false);
        var granted = lesson("granted", "dictation", D0.plusDays(5), false);
        var vocab = lesson("vocab", "vocabulary", D0.plusDays(6), false);
        vocab.setVocabCards(new ArrayList<>(List.of(Map.of("word", "a"), Map.of("word", "b"))));
        var got = CatchupPlanner.eligible(List.of(ok, sameDay, rep, daily, hidden, future, done, granted, vocab),
                joined, Set.of("done"), Set.of("granted"));
        assertEquals(List.of("ok", "vocab"), got.stream().map(Candidate::assignmentId).sorted().toList());
        assertEquals(2, got.stream().filter(x -> x.assignmentId().equals("vocab")).findFirst().orElseThrow().wordCount());
    }

    private static AssignmentEntity lesson(String id, String type, LocalDate created, boolean hidden) {
        AssignmentEntity a = new AssignmentEntity();
        a.setId(id);
        a.setType(type);
        a.setHidden(hidden);
        a.setCreatedAt(DateTimeUtils.atVnNoon(created));
        return a;
    }

    @Test
    void surplusGrantsKeepsFirstFinishedLessonPerTypeAndDayAndReturnsTheRest() {
        var t = DateTimeUtils.atVnNoon(D0);
        var open1 = new CatchupPlanner.Grant(java.util.UUID.randomUUID(), "v1", "vocabulary", D0, null, t);
        var done2 = new CatchupPlanner.Grant(java.util.UUID.randomUUID(), "v2", "vocabulary", D0, t.plusSeconds(60), t);
        var done3 = new CatchupPlanner.Grant(java.util.UUID.randomUUID(), "v3", "vocabulary", D0, t.plusSeconds(120), t);
        var dict = new CatchupPlanner.Grant(java.util.UUID.randomUUID(), "d1", "dictation", D0, null, t);
        var got = CatchupPlanner.surplusGrants(List.of(open1, done3, dict, done2));
        assertEquals(List.of("v1", "v3"), got.stream().map(CatchupPlanner.Grant::assignmentId).sorted().toList());
    }

    @Test
    void sameTypeDoneOnDifferentDaysIsNotSurplus() {
        var t = DateTimeUtils.atVnNoon(D0);
        var a = new CatchupPlanner.Grant(java.util.UUID.randomUUID(), "v1", "vocabulary", D0, t, t);
        var b = new CatchupPlanner.Grant(java.util.UUID.randomUUID(), "v2", "vocabulary", D0.plusDays(1), t.plusSeconds(86_400), t);
        assertEquals(List.of(), CatchupPlanner.surplusGrants(List.of(a, b)));
    }
}
