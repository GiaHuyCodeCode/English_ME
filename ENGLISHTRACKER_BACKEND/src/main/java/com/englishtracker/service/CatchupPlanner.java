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

    /**
     * Lessons created before the student joined that are still theirs to do. A student gets at most ONE catch-up
     * lesson per type, ever: a type already handed to them (open or finished) has nothing more to give.
     */
    static List<Candidate> eligible(List<AssignmentEntity> visible, Instant studentCreatedAt,
                                    Set<String> doneIds, Set<String> grantedIds, Set<String> grantedTypes) {
        var joinedOn = DateTimeUtils.toLocalDateVn(studentCreatedAt);
        var today = DateTimeUtils.todayVn();
        List<Candidate> out = new ArrayList<>();
        for (AssignmentEntity a : visible) {
            if (a.isHidden() || "repetition".equals(a.getType()) || a.getId().startsWith("daily-review-")) continue;
            var created = DateTimeUtils.toLocalDateVn(a.getCreatedAt());
            if (created.isAfter(today) || !created.isBefore(joinedOn)) continue;
            if (doneIds.contains(a.getId()) || grantedIds.contains(a.getId())) continue;
            if (grantedTypes.contains(a.getType())) continue;
            int words = VOCABULARY.equals(a.getType()) && a.getVocabCards() != null ? a.getVocabCards().size() : 0;
            out.add(new Candidate(a.getId(), a.getType(), a.getCreatedAt(), words));
        }
        return out;
    }

    /**
     * One lesson per type: the oldest of each type that has nothing open or granted yet (vocabulary first, then oldest).
     * Types with a class lesson today get nothing. Both caps count lessons open at once.
     */
    static List<String> plan(List<Candidate> eligible, List<Open> open, Set<String> typesWithClassLessonToday,
                             int maxAssignments, int maxWords) {
        int slots = maxAssignments - open.size();
        if (slots <= 0) return List.of();
        int openVocabWords = open.stream().filter(o -> VOCABULARY.equals(o.type())).mapToInt(Open::wordCount).sum();
        boolean vocabularyOpen = open.stream().anyMatch(o -> VOCABULARY.equals(o.type()));

        Set<String> seenTypes = new HashSet<>();
        open.forEach(o -> seenTypes.add(o.type()));
        List<Candidate> oneEach = new ArrayList<>();
        for (Candidate c : eligible.stream()
                .filter(c -> !typesWithClassLessonToday.contains(c.type())).sorted(OLDEST_FIRST).toList()) {
            if (seenTypes.add(c.type())) oneEach.add(c);
        }
        oneEach.sort(Comparator.comparing((Candidate c) -> !VOCABULARY.equals(c.type())).thenComparing(OLDEST_FIRST));

        List<String> granted = new ArrayList<>();
        int words = openVocabWords;
        boolean vocab = vocabularyOpen;
        for (Candidate c : oneEach) {
            if (granted.size() >= slots) break;
            if (VOCABULARY.equals(c.type())) {
                boolean fits = words + c.wordCount() <= maxWords;
                if (!fits && vocab) continue;
                words += c.wordCount();
                vocab = true;
            }
            granted.add(c.assignmentId());
        }
        return granted;
    }

    /** Lessons still to do to be level with the class: one per type not yet handed out. */
    static int remainingTypes(List<Candidate> eligible) {
        return (int) eligible.stream().map(Candidate::type).distinct().count();
    }
}
