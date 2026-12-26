package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.GhostPaceConfigEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.UserEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.entity.VocabularyReviewSession;
import com.englishtracker.repository.*;
import com.englishtracker.service.gacha.HeroGateService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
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
    void theScheduleRatingSeparatesForgettingFromASpellingSlip() {
        assertEquals("good", rate("dictation", "accommodate"));
        assertEquals("hard", rate("dictation", "acomodate", "accommodate"), "a small spelling slip");
        assertEquals("lapse", rate("dictation", "house", "accommodate"), "had to be shown the word");
        assertEquals("again", rate("dictation", "house", "home"), "never corrected");
        assertEquals("lapse", rate("dictation", "relieve", "accommodate"), "another word of the deck is no slip");
    }

    private static String rate(String mode, String... attempts) {
        return VocabularySessionService.grade(mode, List.of(FIRST, SECOND), List.of(
                new SessionAnswer(FIRST.id(), List.of(attempts)),
                new SessionAnswer(SECOND.id(), List.of(SECOND.word())))).get(0).srsRating();
    }

    @Test
    void aHintedAnswerIsNotUnaidedSuccessButKeepsItsScore() {
        var answers = VocabularySessionService.grade("dictation", List.of(FIRST, SECOND), List.of(
                new SessionAnswer(FIRST.id(), List.of("accommodate"), true),
                new SessionAnswer(SECOND.id(), List.of("relieve"))));
        assertEquals("hard", answers.get(0).srsRating());
        assertTrue(answers.get(0).isCorrect());
        assertEquals("good", answers.get(1).srsRating(), "a client that sends no flag means no hint");
    }

    @Test
    void anAnswerWithoutTheHintFlagReadsAsUnhinted() throws Exception {
        var json = new com.fasterxml.jackson.databind.ObjectMapper();
        String id = FIRST.id().toString();
        assertFalse(json.readValue("{\"cardId\":\"" + id + "\",\"attempts\":[\"a\"]}", SessionAnswer.class).hinted());
        assertTrue(json.readValue("{\"cardId\":\"" + id + "\",\"attempts\":[\"a\"],\"hinted\":true}",
                SessionAnswer.class).hinted());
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
    void dictationRaceVersionUsesAnswerClock() {
        String fingerprint = "deck-fingerprint";
        // Dictation runs now exclude the time a battle spends playing an exchange, so old runs must not race new ones.
        assertNotEquals(VocabularySessionService.hash(fingerprint + ":dictation"),
                VocabularySessionService.raceVersion(fingerprint, "dictation"));
        assertEquals(VocabularySessionService.raceVersion(fingerprint, "dictation"),
                VocabularySessionService.raceVersion(fingerprint, "dictation"));
        // The multiple-choice mode keeps its clock and its version.
        assertEquals(VocabularySessionService.hash(fingerprint + ":test"),
                VocabularySessionService.raceVersion(fingerprint, "test"));
    }

    @Test
    void dictationIgnoresLegacySubmissionGhosts() {
        assertFalse(VocabularySessionService.legacyGhostsAllowed("dictation"));
        assertTrue(VocabularySessionService.legacyGhostsAllowed("test"));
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
        card.setWord(FIRST.word());
        when(assignments.findById(assignment.getId())).thenReturn(Optional.of(assignment));
        // The deck is resolved with one batched lookup of all its words.
        when(cards.findByWordsLower(anyCollection())).thenReturn(List.of(card));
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

    @Test
    void syncPublishedAssignmentUpdatesVersionWhenEightOrMoreAndDeletesBelowEight() {
        var cards = mock(VocabCardRepository.class);
        var jdbc = mock(JdbcTemplate.class);
        var service = new VocabularySessionService(mock(VocabularyService.class),
                mock(VocabularyReviewSessionRepository.class), cards, mock(VocabProgressRepository.class),
                mock(AssignmentRepository.class), mock(SubmissionRepository.class),
                mock(StudentRepository.class), mock(GhostPaceConfigRepository.class), jdbc);

        var assignment = new AssignmentEntity();
        assignment.setId("pub-deck");
        assignment.setType("vocabulary");
        assignment.setCreatedAt(DateTimeUtils.atVnNoon(DateTimeUtils.todayVn()));
        var words8 = IntStream.range(1, 9).mapToObj(i -> Map.<String, Object>of("word", "w" + i, "meaning", "m" + i)).toList();
        assignment.setVocabCards(words8);
        var entities = IntStream.range(1, 9).mapToObj(i -> {
            var entity = new VocabCardEntity();
            entity.setId(UUID.randomUUID());
            entity.setWord("w" + i);
            return entity;
        }).toList();
        when(cards.findByWordsLower(anyCollection())).thenReturn(entities);
        when(jdbc.queryForList("SELECT assignment_id FROM vocabulary_race_publication WHERE id = 1", String.class))
                .thenReturn(List.of("pub-deck"));

        service.syncPublishedAssignment(assignment);
        verify(jdbc).update(eq("UPDATE vocabulary_race_publication SET content_version = ? WHERE id = 1"), anyString());
        verify(jdbc, never()).update("DELETE FROM vocabulary_race_publication WHERE id = 1");

        assignment.setVocabCards(words8.subList(0, 7));
        service.syncPublishedAssignment(assignment);
        verify(jdbc).update("DELETE FROM vocabulary_race_publication WHERE id = 1");
    }

    @Test
    void opponentsFallsBackToCoachGhostWhenNoActiveClassmateExists() {
        var cards = mock(VocabCardRepository.class);
        var assignments = mock(AssignmentRepository.class);
        var students = mock(StudentRepository.class);
        var ghostPace = mock(GhostPaceConfigRepository.class);
        var jdbc = mock(JdbcTemplate.class);
        var service = new VocabularySessionService(mock(VocabularyService.class),
                mock(VocabularyReviewSessionRepository.class), cards, mock(VocabProgressRepository.class),
                assignments, mock(SubmissionRepository.class), students, ghostPace, jdbc);

        var solo = student("Solo");
        solo.getUser().setActive(true);
        var inactive = student("Inactive");
        inactive.getUser().setActive(false);
        when(students.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(solo, inactive));

        var assignment = new AssignmentEntity();
        assignment.setId("solo-race");
        assignment.setType("vocabulary");
        assignment.setTitle("Solo Race");
        assignment.setVocabCards(List.of(Map.of("word", FIRST.word())));
        var c1 = new VocabCardEntity();
        c1.setId(FIRST.id());
        c1.setWord(FIRST.word());
        when(assignments.findById("solo-race")).thenReturn(Optional.of(assignment));
        when(cards.findByWordsLower(anyCollection())).thenReturn(List.of(c1));
        when(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM vocabulary_assignment_races WHERE assignment_id = ?)",
                Boolean.class, "solo-race")).thenReturn(true);
        var cfg = new GhostPaceConfigEntity();
        cfg.setMinSecPerWord(6);
        cfg.setMaxSecPerWord(10);
        when(ghostPace.findById((short) 1)).thenReturn(Optional.of(cfg));

        var preview = service.preview(solo.getId(), "dictation", null, "solo-race");
        assertEquals(1, preview.opponents().size());
        var coach = preview.opponents().get(0);
        assertTrue(coach.isCoach());
        assertEquals("Huấn luyện viên", coach.name());
        assertEquals("simulated", coach.kind());
        assertEquals(8_000, coach.durationMs());
    }

    private static VocabProgressEntity learned(UUID wordId, int stage, Instant lastReviewed, Instant nextReview) {
        var word = new VocabCardEntity();
        word.setId(wordId);
        var item = new VocabProgressEntity();
        item.setWord(word);
        item.setStage((short) stage);
        item.setLastReviewed(lastReviewed);
        item.setNextReviewDate(nextReview);
        return item;
    }

    private static final java.time.LocalDate TODAY = DateTimeUtils.todayVn();

    @Test
    void selectPersonalDueExcludesStageZeroAndNeverReviewed() {
        UUID seeded = UUID.randomUUID();
        UUID reviewed = UUID.randomUUID();
        var items = List.of(
                learned(seeded, 0, null, Instant.now().minusSeconds(60)),
                learned(reviewed, 1, Instant.now().minusSeconds(90000), DateTimeUtils.atVnNoon(TODAY.minusDays(1))));
        assertEquals(List.of(reviewed), VocabularySessionService.selectPersonalDue(items, TODAY));
    }

    @Test
    void selectPersonalDueTreatsAnyHourOfTodayAsDueButNotTomorrow() {
        UUID late = UUID.randomUUID();
        UUID tomorrow = UUID.randomUUID();
        var items = List.of(
                learned(late, 1, Instant.now(), DateTimeUtils.atVn2359(TODAY)),
                learned(tomorrow, 1, Instant.now(), DateTimeUtils.atVn0500(TODAY.plusDays(1))));
        assertEquals(List.of(late), VocabularySessionService.selectPersonalDue(items, TODAY));
    }

    @Test
    void selectPersonalDueOrdersLongestOverdueFirst() {
        UUID older = UUID.randomUUID();
        UUID newer = UUID.randomUUID();
        var items = List.of(
                learned(newer, 2, Instant.now(), DateTimeUtils.atVnNoon(TODAY.minusDays(1))),
                learned(older, 2, Instant.now(), DateTimeUtils.atVnNoon(TODAY.minusDays(5))));
        assertEquals(List.of(older, newer), VocabularySessionService.selectPersonalDue(items, TODAY));
    }

    @Test
    void selectPersonalDueReturnsEveryDueWordWithoutALimit() {
        var items = IntStream.range(0, 100)
                .mapToObj(i -> learned(UUID.randomUUID(), 1, Instant.now(), DateTimeUtils.atVnNoon(TODAY.minusDays(1 + i))))
                .toList();
        var picked = VocabularySessionService.selectPersonalDue(items, TODAY);
        assertEquals(100, picked.size());
        assertEquals(items.get(99).getWord().getId(), picked.get(0));
        assertEquals(items.get(0).getWord().getId(), picked.get(99));
    }

    @Test
    void startInPersonalModeNeverReturnsUnlearnedCards() {
        var vocabulary = mock(VocabularyService.class);
        var progress = mock(VocabProgressRepository.class);
        var settings = mock(GhostPaceConfigRepository.class);
        var studentRepo = mock(StudentRepository.class);
        var service = new VocabularySessionService(vocabulary, mock(VocabularyReviewSessionRepository.class),
                mock(VocabCardRepository.class), progress, mock(AssignmentRepository.class), mock(SubmissionRepository.class),
                studentRepo, settings, mock(JdbcTemplate.class));
        var player = student("An");
        player.setSrsMode("personal");
        when(studentRepo.findById(player.getId())).thenReturn(Optional.of(player));
        when(vocabulary.lockStudent(player.getId())).thenReturn(player);
        when(vocabulary.listVisibleCardsForStudent()).thenReturn(List.of(FIRST, SECOND));
        when(progress.findByStudentIdWithRefs(player.getId())).thenReturn(List.of());

        var started = service.start(player.getId(), new StartVocabularySessionRequest("dictation", null, false, null, null));
        assertNull(started.id());
        assertEquals(List.of(), started.cards());

        // once FIRST was learned yesterday it is due today; SECOND (never learned) still is not
        var firstEntity = learned(FIRST.id(), 1, Instant.now().minusSeconds(90000), DateTimeUtils.atVnNoon(TODAY.minusDays(0)));
        when(progress.findByStudentIdWithRefs(player.getId())).thenReturn(List.of(firstEntity));
        assertEquals(List.of(FIRST), service.start(player.getId(),
                new StartVocabularySessionRequest("dictation", null, false, null, null)).cards());
    }

    @Test
    void dueCardsUsesVisibleStudentCardsAndBlocksFutureAssignmentPreview() {
        var vocabulary = mock(VocabularyService.class);
        var progress = mock(VocabProgressRepository.class);
        var assignments = mock(AssignmentRepository.class);
        var service = new VocabularySessionService(vocabulary, mock(VocabularyReviewSessionRepository.class),
                mock(VocabCardRepository.class), progress, assignments, mock(SubmissionRepository.class),
                mock(StudentRepository.class), mock(GhostPaceConfigRepository.class), mock(JdbcTemplate.class));

        var player = student("An");
        when(vocabulary.lockStudent(player.getId())).thenReturn(player);
        when(vocabulary.listVisibleCardsForStudent()).thenReturn(List.of(FIRST, SECOND));
        var futureReview = new VocabProgressEntity();
        var secondEntity = new VocabCardEntity();
        secondEntity.setId(SECOND.id());
        futureReview.setWord(secondEntity);
        futureReview.setNextReviewDate(DateTimeUtils.atVnNoon(DateTimeUtils.todayVn().plusDays(1)));
        when(progress.findByStudentIdWithRefs(player.getId())).thenReturn(List.of(futureReview));

        var started = service.start(player.getId(), new StartVocabularySessionRequest("dictation", null, false, null, null));
        assertEquals(List.of(FIRST), started.cards());
        verify(vocabulary).listVisibleCardsForStudent();
        verify(vocabulary, never()).listCards(any());

        var futureAssign = new AssignmentEntity();
        futureAssign.setId("future-vocab");
        futureAssign.setType("vocabulary");
        futureAssign.setCreatedAt(DateTimeUtils.atVnNoon(DateTimeUtils.todayVn().plusDays(1)));
        when(assignments.findById("future-vocab")).thenReturn(Optional.of(futureAssign));
        assertThrows(ApiException.class, () -> service.preview(player.getId(), "dictation", null, "future-vocab"));
    }

    @Test
    void classModeCountsAWordDueOnItsVietnamDayNotItsClockTime() {
        var vocabulary = mock(VocabularyService.class);
        var progress = mock(VocabProgressRepository.class);
        var service = new VocabularySessionService(vocabulary, mock(VocabularyReviewSessionRepository.class),
                mock(VocabCardRepository.class), progress, mock(AssignmentRepository.class),
                mock(SubmissionRepository.class), mock(StudentRepository.class), mock(GhostPaceConfigRepository.class),
                mock(JdbcTemplate.class));
        var player = student("An");
        when(vocabulary.lockStudent(player.getId())).thenReturn(player);
        when(vocabulary.listVisibleCardsForStudent()).thenReturn(List.of(FIRST));
        var lastMinuteToday = DateTimeUtils.todayVn().plusDays(1).atStartOfDay(DateTimeUtils.ZONE_VN)
                .toInstant().minusSeconds(1);
        when(progress.findByStudentIdWithRefs(player.getId())).thenReturn(List.of(
                learned(FIRST.id(), 1, Instant.now().minusSeconds(90000), lastMinuteToday)));

        assertEquals(List.of(FIRST), service.start(player.getId(),
                new StartVocabularySessionRequest("dictation", null, false, null, null)).cards());
    }

    @Test
    void aSelfReviewTakesTheMostOverdueWordsAndOnlyAFewNewOnes() {
        var overdue = startSelfReview(45, 20);
        assertEquals(overdue.dueByAge().subList(0, 40), overdue.started().cards());
        assertEquals(25, overdue.started().remaining());

        var mixed = startSelfReview(25, 20);
        assertEquals(mixed.dueByAge(), mixed.started().cards().subList(0, 25));
        assertEquals(35, mixed.started().cards().size());
        assertEquals(10, mixed.started().remaining());

        var small = startSelfReview(3, 2);
        assertEquals(5, small.started().cards().size());
        assertEquals(0, small.started().remaining());
    }

    private record SelfReview(VocabularySessionStart started, List<VocabCardDto> dueByAge) {}

    private static SelfReview startSelfReview(int due, int unlearned) {
        var vocabulary = mock(VocabularyService.class);
        var progress = mock(VocabProgressRepository.class);
        var service = new VocabularySessionService(vocabulary, mock(VocabularyReviewSessionRepository.class),
                mock(VocabCardRepository.class), progress, mock(AssignmentRepository.class),
                mock(SubmissionRepository.class), mock(StudentRepository.class), mock(GhostPaceConfigRepository.class),
                mock(JdbcTemplate.class));
        var player = student("An");
        when(vocabulary.lockStudent(player.getId())).thenReturn(player);
        var dueCards = IntStream.range(0, due).mapToObj(i -> card("due" + i)).toList();
        var all = new java.util.ArrayList<>(IntStream.range(0, unlearned).mapToObj(i -> card("new" + i)).toList());
        all.addAll(dueCards);
        when(vocabulary.listVisibleCardsForStudent()).thenReturn(all);
        // a later index has been waiting longer
        when(progress.findByStudentIdWithRefs(player.getId())).thenReturn(IntStream.range(0, due)
                .mapToObj(i -> learned(dueCards.get(i).id(), 1, Instant.now().minusSeconds(9_000_000),
                        Instant.now().minusSeconds(100_000L + i * 1_000L)))
                .toList());
        var byAge = new java.util.ArrayList<>(dueCards);
        java.util.Collections.reverse(byAge);
        return new SelfReview(service.start(player.getId(),
                new StartVocabularySessionRequest("dictation", null, false, null, null)), byAge);
    }

    @Test
    void startThrowsHeroRequiredConflictBeforeCreatingSessionWhenBlockedByHeroGate() {
        var vocabulary = mock(VocabularyService.class);
        var sessions = mock(VocabularyReviewSessionRepository.class);
        var heroGate = mock(HeroGateService.class);
        var service = new VocabularySessionService(
                vocabulary, sessions, mock(VocabCardRepository.class),
                mock(VocabProgressRepository.class), mock(AssignmentRepository.class),
                mock(SubmissionRepository.class), mock(StudentRepository.class),
                mock(GhostPaceConfigRepository.class), mock(JdbcTemplate.class)
        );
        service.setHeroGateService(heroGate);

        var player = student("Locked");
        when(vocabulary.lockStudent(player.getId())).thenReturn(player);
        doThrow(new ApiException(HttpStatus.CONFLICT, "HERO_REQUIRED", "Cần mở hết 4 rương khởi đầu."))
                .when(heroGate).requireUnlocked(player.getId());

        ApiException ex = assertThrows(
                ApiException.class,
                () -> service.start(player.getId(), new StartVocabularySessionRequest("dictation", null, false, null, null))
        );
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("HERO_REQUIRED", ex.getCode());
        verify(heroGate).requireUnlocked(player.getId());
        verify(sessions, never()).save(any());
    }

    @Test
    void finishReviewForAssignmentPracticeAwardsPracticeCoinsAndMasteryWithoutMutatingSrs() {
        var vocabulary = mock(VocabularyService.class);
        var repository = mock(VocabularyReviewSessionRepository.class);
        var rewards = mock(com.englishtracker.service.gacha.RewardService.class);
        var mastery = mock(com.englishtracker.service.gacha.MasteryService.class);
        var service = new VocabularySessionService(vocabulary, repository, mock(VocabCardRepository.class),
                mock(VocabProgressRepository.class), mock(AssignmentRepository.class), mock(SubmissionRepository.class),
                mock(StudentRepository.class), mock(GhostPaceConfigRepository.class), mock(JdbcTemplate.class));
        service.setRewards(rewards);
        service.setMastery(mastery);

        var student = student("Practice");
        var session = new VocabularyReviewSession(student, "lesson-1", "dictation", "", List.of(FIRST, SECOND),
                Instant.now().minusSeconds(5));
        when(vocabulary.lockStudent(student.getId())).thenReturn(student);
        when(repository.findByIdAndStudentId(session.getId(), student.getId())).thenReturn(Optional.of(session));
        when(rewards.awardSession(eq(student.getId()), eq(session.getId()),
                eq(com.englishtracker.service.gacha.RewardService.SessionKind.PRACTICE),
                eq("lesson-1"), eq(2), eq(2), eq(2), any()))
                .thenReturn(new com.englishtracker.service.gacha.RewardService.RewardResult(11, 1, false));
        when(mastery.recordWords(eq(student.getId()), anyMap(), any()))
                .thenReturn(List.of(new com.englishtracker.service.gacha.MasteryService.StarChange("zoro", 1, 2, 100)));

        var result = service.finishReview(student.getId(), session.getId(), new FinishVocabularySessionRequest(
                List.of(
                        new SessionAnswer(FIRST.id(), List.of(FIRST.word())),
                        new SessionAnswer(SECOND.id(), List.of(SECOND.word()))
                ),
                null,
                Map.of("zoro", List.of(FIRST.id().toString(), SECOND.id().toString()))
        ));

        assertEquals(100, result.score());
        assertNotNull(result.reward());
        assertEquals(1, result.reward().attemptNo());
        assertEquals(1, result.starChanges().size());
        verify(vocabulary, never()).recordSessionReviews(any(), any());
        verify(rewards).awardSession(eq(student.getId()), eq(session.getId()),
                eq(com.englishtracker.service.gacha.RewardService.SessionKind.PRACTICE),
                eq("lesson-1"), eq(2), eq(2), eq(2), any());
        verify(mastery).recordWords(eq(student.getId()),
                eq(Map.of("zoro", List.of(FIRST.id().toString(), SECOND.id().toString()))), any());
    }

    @Test
    void personalReviewIsPaidUnderALessonIdThatFitsTheDatabaseColumn() {
        var rewards = mock(com.englishtracker.service.gacha.RewardService.class);
        var service = new VocabularySessionService(mock(VocabularyService.class), mock(VocabularyReviewSessionRepository.class),
                mock(VocabCardRepository.class), mock(VocabProgressRepository.class), mock(AssignmentRepository.class),
                mock(SubmissionRepository.class), mock(StudentRepository.class), mock(GhostPaceConfigRepository.class),
                mock(JdbcTemplate.class));
        service.setRewards(rewards);
        var student = student("Personal");
        var session = new VocabularyReviewSession(student, null, "dictation",
                VocabularySessionService.wordSet(List.of(FIRST.word())), List.of(FIRST), Instant.now().minusSeconds(5));
        VocabularySessionService.complete(session, List.of(new SessionAnswer(FIRST.id(), List.of(FIRST.word()))), null, Instant.now());

        service.awardPracticeSession(student, session, Instant.now());

        var lesson = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(rewards).awardSession(any(), any(), any(), lesson.capture(), anyInt(), anyInt(), anyInt(), any());
        // practice_attempts.lesson_id is VARCHAR(64): a longer id rolls the whole submission back.
        assertTrue(lesson.getValue().length() <= 64, "lesson id has " + lesson.getValue().length() + " characters");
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
