package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.entity.AssignmentEntity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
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
     * One lesson per type at a time: the oldest of each type that has nothing open (vocabulary first, then oldest).
     * Types in {@code blockedTypes} get nothing: a class lesson of that type today, or a catch-up lesson of that type
     * already handed out or finished today (the next one comes the next day). Both caps count lessons open at once.
     */
    static List<String> plan(List<Candidate> eligible, List<Open> open, Set<String> blockedTypes,
                             int maxAssignments, int maxWords) {
        int slots = maxAssignments - open.size();
        if (slots <= 0) return List.of();
        int openVocabWords = open.stream().filter(o -> VOCABULARY.equals(o.type())).mapToInt(Open::wordCount).sum();
        boolean vocabularyOpen = open.stream().anyMatch(o -> VOCABULARY.equals(o.type()));

        Set<String> seenTypes = new HashSet<>();
        open.forEach(o -> seenTypes.add(o.type()));
        List<Candidate> oneEach = new ArrayList<>();
        for (Candidate c : eligible.stream()
                .filter(c -> !blockedTypes.contains(c.type())).sorted(OLDEST_FIRST).toList()) {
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

    /** A catch-up grant with what the repair needs to rank it. */
    record Grant(UUID grantId, String assignmentId, String type, LocalDate grantedOn, Instant completedAt, Instant lessonCreatedAt) {}

    /**
     * Grants that break "one catch-up lesson per type per day": for each type and day (the day it was finished, else
     * the day it was granted) the one to keep is the first finished one (the student's real effort stays), else the
     * earliest granted; every other grant of that type and day is returned.
     */
    static List<Grant> surplusGrants(List<Grant> grants) {
        Comparator<Grant> keepFirst = Comparator
                .comparing((Grant g) -> g.completedAt() == null)
                .thenComparing(Grant::completedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(Grant::grantedOn)
                .thenComparing(Grant::lessonCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(Grant::assignmentId);
        java.util.Map<String, List<Grant>> groups = new java.util.TreeMap<>();
        for (Grant g : grants) {
            LocalDate day = g.completedAt() != null ? DateTimeUtils.toLocalDateVn(g.completedAt()) : g.grantedOn();
            groups.computeIfAbsent(g.type() + "|" + day, k -> new ArrayList<>()).add(g);
        }
        List<Grant> surplus = new ArrayList<>();
        for (List<Grant> same : groups.values()) {
            same.sort(keepFirst);
            surplus.addAll(same.subList(1, same.size()));
        }
        return surplus;
    }
}
