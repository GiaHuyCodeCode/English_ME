package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.UserEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.entity.VocabularyReviewSession;
import com.englishtracker.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class VocabularySessionServiceTest {
    private static final VocabCardDto FIRST = card("accommodate");
    private static final VocabCardDto SECOND = card("relieve");

    @Test
    void dictationSeparatesFirstTryFromCorrectionAndGradesInSessionOrder() {
        var results = VocabularySessionService.grade("dictation", List.of(FIRST, SECOND), List.of(
                new SessionAnswer(SECOND.id(), List.of(" RELIEVE ")),
                new SessionAnswer(FIRST.id(), List.of("acommodate", "acomodate", "accommodate"))));
        assertEquals(FIRST.id(), results.get(0).cardId());
        assertFalse(results.get(0).isCorrect());
        assertTrue(results.get(0).corrected());
        assertEquals(3, results.get(0).attempts());
        assertTrue(results.get(1).isCorrect());
        assertFalse(results.get(1).corrected());
    }

    @Test
    void testRejectsCardsAndChoicesOutsideTheSessionAndMultipleSelections() {
        assertThrows(ApiException.class, () -> VocabularySessionService.grade("test", List.of(FIRST), List.of(
                new SessionAnswer(UUID.randomUUID(), List.of(FIRST.word())))));
        assertThrows(ApiException.class, () -> VocabularySessionService.grade("test", List.of(FIRST), List.of(
                new SessionAnswer(FIRST.id(), List.of(SECOND.word())))));
        assertThrows(ApiException.class, () -> VocabularySessionService.grade("test", List.of(FIRST), List.of(
                new SessionAnswer(FIRST.id(), List.of(FIRST.word(), FIRST.word())))));
        assertFalse(VocabularySessionService.grade("test", List.of(FIRST, SECOND), List.of(
                new SessionAnswer(FIRST.id(), List.of(SECOND.word())),
                new SessionAnswer(SECOND.id(), List.of(SECOND.word())))).get(0).isCorrect());
    }

    @Test
    void ghostWordSetIgnoresOrder() {
        assertEquals(VocabularySessionService.wordSet(List.of("relieve", "accommodate")),
                VocabularySessionService.wordSet(List.of(" ACCOMMODATE ", "relieve")));
        assertNotEquals(VocabularySessionService.wordSet(List.of("relieve")),
                VocabularySessionService.wordSet(List.of("relieve", "accommodate")));
    }

    @Test
    void assignedRaceRequiresOptInAndPreservesTheChosenPrimaryOpponent() {
        var vocabulary = mock(VocabularyService.class);
        var sessions = mock(VocabularyReviewSessionRepository.class);
        var cards = mock(VocabCardRepository.class);
        var assignments = mock(AssignmentRepository.class);
        var students = mock(StudentRepository.class);
        var jdbc = mock(JdbcTemplate.class);
        var service = new VocabularySessionService(vocabulary, sessions, cards, mock(VocabProgressRepository.class),
                assignments, mock(SubmissionRepository.class), students, mock(GhostPaceConfigRepository.class), jdbc);
        var assignment = new AssignmentEntity();
        assignment.setId("rain-ruins");
        assignment.setType("vocabulary");
        assignment.setVocabCards(List.of(Map.of("word", FIRST.word())));
        var card = new VocabCardEntity();
        card.setId(FIRST.id());
        when(assignments.findById(assignment.getId())).thenReturn(Optional.of(assignment));
        when(cards.findByWordIgnoreCase(FIRST.word())).thenReturn(Optional.of(card));
        var roster = IntStream.range(0, 5).mapToObj(i -> student("Student " + i)).toList();
        when(students.findAllByOrderByCreatedAtAsc()).thenReturn(roster);
        var player = roster.getFirst();
        var chosen = roster.getLast();
        when(vocabulary.lockStudent(player.getId())).thenReturn(player);
        var enabledSql = "SELECT EXISTS (SELECT 1 FROM vocabulary_assignment_races WHERE assignment_id = ?)";
        when(jdbc.queryForObject(enabledSql, Boolean.class, assignment.getId())).thenReturn(false, true);

        assertNull(service.preview(player.getId(), "dictation", null, assignment.getId()).deckVersion());
        var preview = service.preview(player.getId(), "dictation", chosen.getId(), assignment.getId());
        assertNotNull(preview.deckVersion());
        assertEquals(3, preview.opponents().size());
        assertEquals(chosen.getId(), preview.opponents().getFirst().studentId());
        assertEquals(3, preview.opponents().stream().map(VocabularyOpponent::durationMs).distinct().count());
        assertTrue(preview.opponents().stream().allMatch(ghost -> ghost.score() == null && ghost.kind().equals("simulated")));
        assertEquals(preview.opponents(), service.start(player.getId(), new StartVocabularySessionRequest(
                "dictation", assignment.getId(), false, chosen.getId(), preview.deckVersion())).opponents());
        var practice = service.start(player.getId(), new StartVocabularySessionRequest(
                "dictation", assignment.getId(), false, null, null));
        assertNull(practice.deckVersion());
        assertTrue(practice.opponents().isEmpty());
        assertEquals(1, practice.cards().size());
    }

    @Test
    void legacyGhostNeedsMatchingModeWordsRealTimeAndStudentWork() {
        var submission = new SubmissionEntity();
        var student = new StudentEntity();
        student.setId(UUID.randomUUID());
        student.setName("Student");
        submission.setStudent(student);
        submission.setScore(100);
        submission.setDurationMs(2000);
        submission.setVocabAnswers(List.of(Map.of("word", FIRST.word(), "studentAnswer", FIRST.word(),
                "isCorrect", true, "attempts", 1)));
        String key = VocabularySessionService.wordSet(List.of(FIRST.word()));
        UUID current = UUID.randomUUID();
        assertTrue(VocabularySessionService.legacyOpponent(submission, current, "dictation", key).isEmpty());
        submission.setDetails(Map.of("vocabularyMode", "dictation"));
        assertTrue(VocabularySessionService.legacyOpponent(submission, current, "dictation", key).isPresent());
        assertTrue(VocabularySessionService.legacyOpponent(submission, current, "test", key).isEmpty());
        assertTrue(VocabularySessionService.legacyOpponent(submission, student.getId(), "dictation", key).isEmpty());
        assertTrue(VocabularySessionService.legacyOpponent(submission, current, "dictation",
                VocabularySessionService.wordSet(List.of(SECOND.word()))).isEmpty());
        submission.setTeacherSynced(true);
        assertTrue(VocabularySessionService.legacyOpponent(submission, current, "dictation", key).isEmpty());
    }

    @Test
    void finishReturnsTheRecordedResultAndOnlyUpdatesSrsOnce() {
        var vocabulary = mock(VocabularyService.class);
        var repository = mock(VocabularyReviewSessionRepository.class);
        var service = new VocabularySessionService(vocabulary, repository, mock(VocabCardRepository.class),
                mock(VocabProgressRepository.class), mock(AssignmentRepository.class), mock(SubmissionRepository.class),
                mock(StudentRepository.class), mock(GhostPaceConfigRepository.class), mock(JdbcTemplate.class));
        var student = new StudentEntity();
        student.setId(UUID.randomUUID());
        var session = new VocabularyReviewSession(student, null, "dictation", "", List.of(FIRST),
                Instant.now().minusSeconds(2));
        when(vocabulary.lockStudent(student.getId())).thenReturn(student);
        when(repository.findByIdAndStudentId(session.getId(), student.getId())).thenReturn(Optional.of(session));
        var first = service.finishReview(student.getId(), session.getId(),
                new FinishVocabularySessionRequest(List.of(new SessionAnswer(FIRST.id(), List.of(FIRST.word())))));
        var retried = service.finishReview(student.getId(), session.getId(), new FinishVocabularySessionRequest(List.of()));
        assertEquals(first, retried);
        assertEquals(100, first.score());
        verify(vocabulary, times(1)).recordSessionReviews(student, session);
    }

    @Test
    void projectionsFillAnOpenGapAndCheckpointsEndAtTheFinish() {
        assertEquals(100_000, VocabularySessionService.nextPace(80_000, 120_000, new TreeSet<>()));
        assertEquals(90_000, VocabularySessionService.nextPace(80_000, 120_000,
                new TreeSet<>(List.of(80_000, 100_000, 120_000))));
        var splits = VocabularySessionService.milestones(100_000, 10, 2);
        assertEquals(100_000, splits.getLast());
        assertTrue(VocabularySessionService.validMilestones(splits, 10, 100_000));
        assertFalse(VocabularySessionService.validMilestones(List.of(50, 49), 2, 100));
        assertFalse(VocabularySessionService.validMilestones(List.of(50, 101), 2, 100));
    }

    @Test
    void delayedRaceSubmissionPreservesCheckpointsAndActualFinishTime() {
        var startedAt = Instant.parse("2026-11-29T16:59:00Z");
        var submittedAt = startedAt.plusSeconds(120);
        var session = new VocabularyReviewSession(new StudentEntity(), null, "dictation", "",
                List.of(FIRST, SECOND), startedAt);
        session.setRace("rain-ruins", "v1", List.of());
        var answers = List.of(new SessionAnswer(FIRST.id(), List.of(FIRST.word())),
                new SessionAnswer(SECOND.id(), List.of(SECOND.word())));

        VocabularySessionService.complete(session, answers, List.of(20_000, 45_000), submittedAt);

        assertEquals(45_000, session.getDurationMs());
        assertEquals(List.of(20_000, 45_000), session.getMilestonesMs());
        assertEquals(startedAt.plusSeconds(45), session.getRaceFinishedAt());
        assertEquals(submittedAt, session.getCompletedAt());

        var invalid = new VocabularyReviewSession(new StudentEntity(), null, "dictation", "",
                List.of(FIRST, SECOND), startedAt);
        VocabularySessionService.complete(invalid, answers, List.of(20_000, 121_000), submittedAt);
        assertEquals(120_000, invalid.getDurationMs());
        assertNull(invalid.getMilestonesMs());
    }

    private static VocabCardDto card(String word) {
        return new VocabCardDto(UUID.randomUUID(), word, null, List.of(), "", "", null, Instant.now());
    }

    private static StudentEntity student(String name) {
        var student = new StudentEntity();
        student.setId(UUID.randomUUID());
        student.setName(name);
        student.setUser(new UserEntity());
        return student;
    }
}
