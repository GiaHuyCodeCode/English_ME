package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.TrackingAndVocabDtos.ImportExternalVocabRequest;
import com.englishtracker.dto.TrackingAndVocabDtos.VocabCardDto;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabCardRepository;
import com.englishtracker.repository.VocabProgressRepository;
import com.englishtracker.repository.VocabularyReviewSessionRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class VocabularyServiceTest {
    private final VocabCardRepository cards = mock(VocabCardRepository.class);
    private final VocabProgressRepository progress = mock(VocabProgressRepository.class);
    private final StudentRepository students = mock(StudentRepository.class);
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final VocabularyService vocabulary = new VocabularyService(cards, progress, students, submissions,
            mock(AssignmentRepository.class), mock(VocabularyReviewSessionRepository.class),
            jdbc, mock(EntityManager.class));

    @Test
    void removingWordsWithdrawsOnlyThisAssignmentSource() {
        VocabCardEntity unique = card("only-test");
        unique.getSources().put("assignment:test", Map.of("word", unique.getWord()));
        VocabCardEntity shared = card("shared");
        var testSource = Map.<String, Object>of("word", " Shared ", "meaning", "test meaning");
        shared.setMeaning("test meaning");
        shared.getSources().put("assignment:test", testSource);
        shared.getSources().put("assignment:class", Map.of("word", "shared", "meaning", "class meaning"));
        when(cards.findByWordIgnoreCase("only-test")).thenReturn(Optional.of(unique));
        when(cards.findByWordIgnoreCase("shared")).thenReturn(Optional.of(shared));

        Map<String, Integer> counts = new HashMap<>();
        vocabulary.replaceAssignmentSources("test", List.of(Map.of("word", unique.getWord()), testSource),
                List.of(), Instant.EPOCH, new HashMap<>(), counts);

        verify(cards).delete(unique);
        assertEquals("class meaning", shared.getMeaning());
        assertEquals(Set.of("assignment:class"), shared.getSources().keySet());
        assertEquals(Map.of("deletedCards", 1, "retainedCards", 1), counts);
    }

    @Test
    void replayRetainsValidAnswersWhenPublishedReviewLosesASharedWord() {
        StudentEntity student = new StudentEntity();
        student.setId(UUID.randomUUID());
        AssignmentEntity review = new AssignmentEntity();
        review.setId("daily-review-2026-12-01");
        review.setType("repetition");
        VocabCardEntity removed = card("removed");
        VocabCardEntity retained = card("retained");
        List<Map<String, Object>> answers = List.of(Map.of("word", " REMOVED ", "isCorrect", true),
                Map.of("word", "retained", "isCorrect", true));
        SubmissionEntity submission = new SubmissionEntity();
        submission.setId(UUID.randomUUID());
        submission.setStudent(student);
        submission.setAssignment(review);
        submission.setVocabAnswers(answers);
        when(submissions.findByAssignmentIdWithRefs(review.getId())).thenReturn(List.of(submission));
        when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(submission));
        when(students.findByIdForVocabularyUpdate(student.getId())).thenReturn(Optional.of(student));
        when(cards.findByWordIgnoreCase("removed")).thenReturn(Optional.of(removed));
        when(cards.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(removed, retained));

        Map<UUID, Set<UUID>> affected = new HashMap<>();
        vocabulary.invalidateAssignment(review.getId(), false, answers, List.of(Map.of("word", "retained")), affected);

        assertEquals(Map.of(student.getId(), Set.of(removed.getId())), affected);
        assertEquals(answers, submission.getVocabAnswers());
        assertEquals(true, submission.getDetails().get("vocabularyInvalidated"));
        assertEquals(1, vocabulary.recalculateForStudent(student.getId()));
        verify(progress).saveAll(argThat(items -> {
            VocabProgressEntity item = items.iterator().next();
            return item.getWord() == retained && item.getStage() == 1;
        }));
    }

    @Test
    void eachImportKeepsItsOwnSourceAndRestoresTheNewestSurvivingImport() {
        StudentEntity student = new StudentEntity();
        student.setId(UUID.randomUUID());
        VocabCardEntity shared = card("shared");
        VocabCardEntity other = card("other");
        var assignmentSource = Map.<String, Object>of("word", "shared", "meaning", "class meaning");
        shared.getSources().put("assignment:class", assignmentSource);
        shared.getSources().put("independent", Map.of("word", "shared", "meaning", "earlier import"));
        when(cards.findByWordIgnoreCase("shared")).thenReturn(Optional.of(shared));
        when(cards.findByWordIgnoreCase("other")).thenReturn(Optional.of(other));
        when(cards.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(shared, other));
        when(cards.save(any(VocabCardEntity.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(students.findByIdForVocabularyUpdate(student.getId())).thenReturn(Optional.of(student));

        var sync = vocabulary.syncVocabList(List.of(dto("shared", "first batch"), dto("other", "other meaning")));
        String syncSource = "independent:" + sync.get("batchId");
        assertEquals(2, sync.get("upsertedCount"));
        assertEquals(Set.of(syncSource), other.getSources().keySet());
        shared.getSources().get(syncSource).put("importedAt", Instant.EPOCH.toString());

        var external = vocabulary.importExternal(student.getId(), new ImportExternalVocabRequest(student.getId(), null,
                List.of(dto("shared", "second batch")), 2, 2, "2026-04-01"));
        String externalSource = "independent:" + external.get("batchId");
        assertNotEquals(syncSource, externalSource);
        assertEquals(1, external.get("updatedProgressCount"));
        assertEquals("second batch", shared.getMeaning());
        assertEquals("first batch", shared.getSources().get(syncSource).get("meaning"));

        shared.getSources().remove(externalSource);
        vocabulary.replaceAssignmentSources("class", List.of(assignmentSource), List.of(), Instant.EPOCH,
                new HashMap<>(), new HashMap<>());
        assertEquals("first batch", shared.getMeaning());
        assertEquals(Set.of("independent", syncSource), shared.getSources().keySet());
    }

    @Test
    void studentVisibleCardsUseTomorrowVnCutoffExcludingFutureOnlyCards() {
        VocabCardEntity visible = card("visible");
        visible.setMeaning("seen today");
        Instant expectedCutoff = DateTimeUtils.todayVn().plusDays(1)
                .atStartOfDay(DateTimeUtils.ZONE_VN).toInstant();
        when(cards.findAllVisibleBefore(expectedCutoff)).thenReturn(List.of(visible));

        var allVisible = vocabulary.listVisibleCardsForStudent();
        assertEquals(1, allVisible.size());
        assertEquals("visible", allVisible.get(0).word());

        var filtered = vocabulary.listVisibleCardsForStudent("today");
        assertEquals(1, filtered.size());
        assertEquals(0, vocabulary.listVisibleCardsForStudent("future-only").size());
        verify(cards, times(3)).findAllVisibleBefore(expectedCutoff);
    }

    private static VocabCardDto dto(String word, String meaning) {
        return new VocabCardDto(null, word, null, List.of(), meaning, "", null, Instant.EPOCH);
    }

    private static VocabCardEntity card(String word) {
        VocabCardEntity card = new VocabCardEntity();
        card.setId(UUID.randomUUID());
        card.setWord(word);
        return card;
    }

    @Test
    void reviewTimeFollowsTheStoredCompletionNotTheCurrentMode() {
        var sub = new SubmissionEntity();
        Instant creationDay = Instant.parse("2026-12-10T16:59:00Z");
        Instant real = Instant.parse("2026-12-12T03:00:00Z");
        sub.setSubmittedAt(creationDay);
        assertEquals(creationDay, VocabularyService.reviewTime(sub), "class-mode rows keep the creation-day time");
        sub.setCompletedAt(real);
        assertEquals(real, VocabularyService.reviewTime(sub), "rows stamped in personal mode keep their real time");
    }

    @Test
    void aWrongAnswerOnAnOldLessonNeverLowersAWordTheStudentAlreadyLearned() {
        assertEquals("hard", VocabularyService.guardRating("again", 3, true));
        assertEquals("hard", VocabularyService.guardRating("again", 1, true));
        assertEquals("again", VocabularyService.guardRating("again", 0, true), "first sight may still fail");
        assertEquals("again", VocabularyService.guardRating("again", 3, false), "class-mode replay is unchanged");
        assertEquals("good", VocabularyService.guardRating("good", 3, true));
    }

    @Test
    void anOldStudentReviewingLateMovesTheNextReviewsFromTheDayTheyReallyReviewed() {
        StudentEntity student = new StudentEntity();
        student.setId(UUID.randomUUID());
        student.setSrsMode("personal");
        VocabCardEntity word = card("apple");
        // Learned under the class calendar, first review due 02/12, but only reviewed on 20/12.
        VocabProgressEntity item = new VocabProgressEntity();
        item.setStudent(student);
        item.setWord(word);
        item.setStage((short) 1);
        item.setIntervalDays(1);
        item.setRepetitions(1);
        item.setLastReviewed(Instant.parse("2026-12-01T10:00:00Z"));
        item.setNextReviewDate(Instant.parse("2026-12-02T10:00:00Z"));
        when(cards.findAllById(any())).thenReturn(List.of(word));
        when(progress.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(item));

        reviewOn(student, word, "2026-12-20T03:00:00Z");
        assertEquals(2, item.getStage());
        assertEquals(Instant.parse("2026-12-23T03:00:00Z"), item.getNextReviewDate(), "3 days after the late review");

        reviewOn(student, word, "2026-12-25T03:00:00Z"); // late again: due on 23/12
        assertEquals(3, item.getStage());
        assertEquals(Instant.parse("2027-01-01T03:00:00Z"), item.getNextReviewDate(), "7 days after the second late review");
    }

    private void reviewOn(StudentEntity student, VocabCardEntity word, String at) {
        var session = mock(com.englishtracker.entity.VocabularyReviewSession.class);
        var answer = mock(com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswerResult.class);
        when(answer.cardId()).thenReturn(word.getId());
        when(answer.isCorrect()).thenReturn(true);
        when(session.getId()).thenReturn(UUID.randomUUID());
        when(session.getAnswers()).thenReturn(List.of(answer));
        when(session.getCompletedAt()).thenReturn(Instant.parse(at));
        vocabulary.recordSessionReviews(student, session);
    }

    @Test
    void aForgottenWordDropsTwoStagesAndComesBackTomorrow() {
        VocabProgressEntity item = review(learnedItem(4, "2026-12-01T03:00:00Z"), "lapse", "2026-12-20T03:00:00Z");
        assertEquals(2, item.getStage());
        assertEquals(Instant.parse("2026-12-21T03:00:00Z"), item.getNextReviewDate());
        assertEquals(1, review(learnedItem(2, "2026-12-01T03:00:00Z"), "lapse", "2026-12-20T03:00:00Z").getStage());
    }

    @Test
    void storedAnswersWithoutAScheduleRatingKeepTheirOldMeaning() {
        VocabProgressEntity item = review(learnedItem(4, "2026-12-01T03:00:00Z"), null, "2026-12-20T03:00:00Z");
        assertEquals(4, item.getStage(), "corrected was hard before: same stage");
        assertEquals(Instant.parse("2027-01-03T03:00:00Z"), item.getNextReviewDate());
    }

    @Test
    void replayOfAVerifiedLessonOnlyDemotesAnswersGradedUnderTheNewRules() {
        for (String rating : new String[]{null, "lapse"}) {
            StudentEntity student = new StudentEntity();
            student.setId(UUID.randomUUID());
            VocabCardEntity word = card("apple");
            Map<String, Object> answer = new HashMap<>(Map.of("word", "apple", "isCorrect", false, "corrected", true));
            if (rating != null) answer.put("srsRating", rating);
            when(students.findByIdForVocabularyUpdate(student.getId())).thenReturn(Optional.of(student));
            when(cards.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(word));
            when(submissions.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(
                    lesson(student, "2026-12-01T03:00:00Z", Map.of("word", "apple", "isCorrect", true)),
                    lesson(student, "2026-12-03T03:00:00Z", Map.of("word", "apple", "isCorrect", true)),
                    lesson(student, "2026-12-20T03:00:00Z", Map.of("word", "apple", "isCorrect", true)),
                    lesson(student, "2026-12-28T03:00:00Z", answer)));
            vocabulary.recalculateForStudent(student.getId());
            int expected = rating == null ? 3 : 1;
            verify(progress).saveAll(argThat(items -> items.iterator().next().getWord() == word
                    && items.iterator().next().getStage() == expected));
        }
    }

    @Test
    void anOldLessonInPersonalModeBringsAForgottenWordBackWithoutLoweringIt() {
        assertEquals("recheck", VocabularyService.guardRating("lapse", 3, true));
        assertEquals("lapse", VocabularyService.guardRating("lapse", 3, false));
        assertEquals("lapse", VocabularyService.guardRating("lapse", 0, true));
        VocabProgressEntity item = review(learnedItem(4, "2026-12-30T03:00:00Z"), "recheck", "2026-12-20T03:00:00Z");
        assertEquals(4, item.getStage());
        assertEquals(Instant.parse("2026-12-21T03:00:00Z"), item.getNextReviewDate());
    }

    @Test
    void aSuccessBeforeTheDueDayNeitherPromotesNorPostpones() {
        for (String rating : new String[]{"good", "hard"}) {
            VocabProgressEntity item = review(learnedItem(2, "2026-12-25T03:00:00Z"), rating, "2026-12-20T03:00:00Z");
            assertEquals(2, item.getStage());
            assertEquals(Instant.parse("2026-12-25T03:00:00Z"), item.getNextReviewDate());
        }
        VocabProgressEntity onTheDay = review(learnedItem(2, "2026-12-20T16:00:00Z"), "good", "2026-12-20T01:00:00Z");
        assertEquals(3, onTheDay.getStage(), "any hour of the due day in Vietnam counts");
        assertEquals(1, review(learnedItem(3, "2026-12-25T03:00:00Z"), "lapse", "2026-12-20T03:00:00Z").getStage(),
                "forgetting counts at any time");
    }

    @Test
    void replayOfOlderAnswersStillPromotesAnEarlySuccess() {
        VocabProgressEntity item = review(learnedItem(2, "2026-12-25T03:00:00Z"), null, "2026-12-20T03:00:00Z");
        assertEquals(Instant.parse("2026-12-23T03:00:00Z"), item.getNextReviewDate(), "legacy hard: from the review day");
    }

    @Test
    void aDirectRatingIsStoredAsFollowingTheCurrentRules() {
        StudentEntity student = new StudentEntity();
        student.setId(UUID.randomUUID());
        VocabProgressEntity item = learnedItem(2, "2099-01-01T03:00:00Z");
        item.setStudent(student);
        UUID word = item.getWord().getId();
        when(students.findByIdForVocabularyUpdate(student.getId())).thenReturn(Optional.of(student));
        when(cards.findById(word)).thenReturn(Optional.of(item.getWord()));
        when(progress.findByStudentIdAndWordId(student.getId(), word)).thenReturn(Optional.of(item));
        when(progress.save(item)).thenReturn(item);

        assertEquals(2, vocabulary.reviewWord(student.getId(), word, "good").stage());
        verify(jdbc).update(anyString(), eq(student.getId()), eq(word), any(), eq("v2:good"));
    }

    private static SubmissionEntity lesson(StudentEntity student, String at, Map<String, Object> answer) {
        AssignmentEntity assignment = new AssignmentEntity();
        assignment.setId("lesson");
        assignment.setType("vocabulary");
        SubmissionEntity submission = new SubmissionEntity();
        submission.setId(UUID.randomUUID());
        submission.setStudent(student);
        submission.setAssignment(assignment);
        submission.setSubmittedAt(Instant.parse(at));
        submission.setDetails(Map.of("ghostSessionId", "s"));
        submission.setVocabAnswers(List.of(answer));
        return submission;
    }

    private static VocabProgressEntity learnedItem(int stage, String due) {
        VocabProgressEntity item = new VocabProgressEntity();
        item.setWord(card("apple"));
        item.setStage((short) stage);
        item.setRepetitions(stage);
        item.setLastReviewed(Instant.parse("2026-11-01T03:00:00Z"));
        item.setNextReviewDate(Instant.parse(due));
        return item;
    }

    /** A self-review where the word was typed wrong first and then corrected, carrying the given schedule rating. */
    private VocabProgressEntity review(VocabProgressEntity item, String rating, String at) {
        StudentEntity student = new StudentEntity();
        student.setId(UUID.randomUUID());
        item.setStudent(student);
        when(cards.findAllById(any())).thenReturn(List.of(item.getWord()));
        when(progress.findByStudentIdWithRefs(student.getId())).thenReturn(List.of(item));
        var session = mock(com.englishtracker.entity.VocabularyReviewSession.class);
        when(session.getId()).thenReturn(UUID.randomUUID());
        when(session.getAnswers()).thenReturn(List.of(new com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswerResult(
                item.getWord().getId(), "apple", "apple", false, true, 2, "apple", rating)));
        when(session.getCompletedAt()).thenReturn(Instant.parse(at));
        vocabulary.recordSessionReviews(student, session);
        return item;
    }
}
