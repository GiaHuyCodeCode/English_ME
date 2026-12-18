package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.entity.AssignmentEntity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Pure rules deciding which older lessons a late joiner is handed (no Spring, no database). */
final class CatchupPlanner {
    private static final String VOCABULARY = "vocabulary";

    private CatchupPlanner() {}

    record Candidate(String assignmentId, String type, Instant createdAt, int wordCount) {}

    /** A catch-up lesson the student already has open. */
    record Open(String type, int wordCount) {}

    private static final Comparator<Candidate> OLDEST_FIRST =
            Comparator.comparing(Candidate::createdAt).thenComparing(Candidate::assignmentId);

    /** Lessons created before the student joined that are still theirs to do. */
    static List<Candidate> eligible(List<AssignmentEntity> visible, Instant studentCreatedAt,
                                    Set<String> doneIds, Set<String> grantedIds) {
        var joinedOn = DateTimeUtils.toLocalDateVn(studentCreatedAt);
        var today = DateTimeUtils.todayVn();
        List<Candidate> out = new ArrayList<>();
        for (AssignmentEntity a : visible) {
            if (a.isHidden() || "repetition".equals(a.getType()) || a.getId().startsWith("daily-review-")) continue;
            var created = DateTimeUtils.toLocalDateVn(a.getCreatedAt());
            if (created.isAfter(today) || !created.isBefore(joinedOn)) continue;
            if (doneIds.contains(a.getId()) || grantedIds.contains(a.getId())) continue;
            int words = VOCABULARY.equals(a.getType()) && a.getVocabCards() != null ? a.getVocabCards().size() : 0;
            out.add(new Candidate(a.getId(), a.getType(), a.getCreatedAt(), words));
        }
        return out;
    }

    /**
     * Pass 1: the oldest lesson of each type that has none open (vocabulary first). Pass 2: free slots go to the
     * oldest remaining lessons. Types with a class lesson today get nothing. Both caps count lessons open at once.
     */
    static List<String> plan(List<Candidate> eligible, List<Open> open, Set<String> typesWithClassLessonToday,
                             int maxAssignments, int maxWords) {
        int slots = maxAssignments - open.size();
        if (slots <= 0) return List.of();
        int openVocabWords = open.stream().filter(o -> VOCABULARY.equals(o.type())).mapToInt(Open::wordCount).sum();
        boolean vocabularyOpen = open.stream().anyMatch(o -> VOCABULARY.equals(o.type()));

        List<Candidate> pool = eligible.stream()
                .filter(c -> !typesWithClassLessonToday.contains(c.type()))
                .sorted(OLDEST_FIRST).toList();
        Set<String> openTypes = new HashSet<>();
        open.forEach(o -> openTypes.add(o.type()));

        List<Candidate> passOne = new ArrayList<>();
        Set<String> seenTypes = new HashSet<>(openTypes);
        for (Candidate c : pool) if (seenTypes.add(c.type())) passOne.add(c);
        passOne.sort(Comparator.comparing((Candidate c) -> !VOCABULARY.equals(c.type())).thenComparing(OLDEST_FIRST));

        List<String> granted = new ArrayList<>();
        Set<String> taken = new HashSet<>();
        int words = openVocabWords;
        boolean vocab = vocabularyOpen;
        for (List<Candidate> pass : List.of(passOne, pool)) {
            for (Candidate c : pass) {
                if (granted.size() >= slots) return granted;
                if (taken.contains(c.assignmentId())) continue;
                if (VOCABULARY.equals(c.type())) {
                    boolean fits = words + c.wordCount() <= maxWords;
                    if (!fits && vocab) continue;
                    words += c.wordCount();
                    vocab = true;
                }
                taken.add(c.assignmentId());
                granted.add(c.assignmentId());
            }
        }
        return granted;
    }
}
