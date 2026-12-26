package com.englishtracker.service.ai;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.AppLanguage;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.support.TransactionOperations;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiFeedbackServiceTest {
    private static final String REPLY = """
            {"summary":"Bài rõ ý.","strengths":["Đúng chủ đề"],
             "fixes":[{"quote":"He go","better":"He goes","why":"Ngôi thứ ba thêm s"}],"nextStep":"Viết lại đoạn đầu."}""";

    private final List<AiModel.Request> calls = new ArrayList<>();
    private String reply = REPLY;
    private final SubmissionRepository submissions = mock(SubmissionRepository.class);
    private final AssignmentRepository assignments = mock(AssignmentRepository.class);
    private final AiModel model = new AiModel() {
        public boolean ready() { return true; }
        public String generate(Request r) { calls.add(r); return reply; }
    };
    private AiFeedbackService service;

    private final UUID me = UUID.randomUUID();
    private final UUID submissionId = UUID.randomUUID();
    private final AssignmentEntity lesson = new AssignmentEntity();
    private final SubmissionEntity sub = new SubmissionEntity();

    @BeforeEach
    void setUp() {
        service = new AiFeedbackService(model, submissions, assignments, TransactionOperations.withoutTransaction(), new ObjectMapper(), 3, AppLanguage.EN);
        lesson.setId("w1");
        lesson.setType("rewrite_vocab");
        lesson.setQuestions(List.of(
                Map.of("id", 1, "question", "Describe your day.", "essay", Map.of("part", "essay")),
                Map.of("id", 2, "question", "Talk about food.", "essay", Map.of("part", "speak", "speak", 60))));
        StudentEntity student = new StudentEntity();
        student.setId(me);
        student.setName("Minh Uyên");
        sub.setId(submissionId);
        sub.setStudent(student);
        sub.setAssignment(lesson);
        sub.setQuizAnswers(List.of(Map.of("questionId", 1, "studentAnswer", "He go to school.")));
        when(submissions.findById(submissionId)).thenReturn(Optional.of(sub));
        when(assignments.findById("w1")).thenReturn(Optional.of(lesson));
    }

    @Test
    void anEssayIsReadFromTheSavedWorkAndTheFeedbackIsKept() {
        var feedback = service.writing(me, false, submissionId, "1");
        assertEquals("Bài rõ ý.", feedback.summary());
        assertEquals("He goes", feedback.fixes().get(0).better());
        assertEquals(feedback, service.writing(me, false, submissionId, "1"));
        assertEquals(1, calls.size(), "the same essay is asked about once");
        AiModel.Request sent = calls.get(0);
        assertTrue(sent.user().contains("Describe your day.") && sent.user().contains("He go to school."));
        assertFalse(sent.system().contains("Minh") || sent.user().contains("Minh"), "no name leaves the server");
        assertTrue(((Map<?, ?>) sub.getDetails().get("ai")).containsKey("1"));
    }

    @Test
    void theTeacherIsOfTheServerLanguage() {
        service.writing(me, false, submissionId, "1");
        assertTrue(calls.get(0).system().startsWith("You are an English teacher"));
        assertTrue(calls.get(0).system().contains("keep quoted English in English."));
        sub.setDetails(null);
        new AiFeedbackService(model, submissions, assignments, TransactionOperations.withoutTransaction(), new ObjectMapper(), 3, AppLanguage.ZH)
                .writing(me, false, submissionId, "1");
        assertTrue(calls.get(1).system().startsWith("You are a Chinese teacher"));
        assertFalse(calls.get(1).system().contains("English"));
    }

    @Test
    void aRewrittenEssayIsAskedAboutAgain() {
        service.writing(me, false, submissionId, "1");
        sub.setQuizAnswers(List.of(Map.of("questionId", 1, "studentAnswer", "He goes to school.")));
        service.writing(me, false, submissionId, "1");
        assertEquals(2, calls.size());
    }

    @Test
    void anotherStudentCannotReadTheWork() {
        ApiException e = assertThrows(ApiException.class, () -> service.writing(UUID.randomUUID(), false, submissionId, "1"));
        assertEquals("NOT_FOUND", e.getCode());
        assertTrue(calls.isEmpty());
    }

    @Test
    void theDailyLimitStopsFurtherCalls() {
        for (int i = 0; i < 3; i++) service.speaking(me, "w1", "2", "I like rice " + i, 20, null);
        ApiException e = assertThrows(ApiException.class, () -> service.speaking(me, "w1", "2", "again", 20, null));
        assertEquals("AI_DAILY_LIMIT", e.getCode());
    }

    @Test
    void speakingSendsTheRecordingWhenThereIsOne() {
        service.speaking(me, "w1", "2", "I like rice", 20, "AAAA");
        assertEquals("AAAA", calls.get(0).audioBase64());
        assertEquals("audio/mp3", calls.get(0).audioMime());
    }

    @Test
    void anUnusableReplyIsAnErrorAndCostsNothing() {
        reply = "not json";
        assertEquals("AI_BAD_REPLY", assertThrows(ApiException.class, () -> service.writing(me, false, submissionId, "1")).getCode());
        assertNull(sub.getDetails() == null ? null : sub.getDetails().get("ai"));
        reply = REPLY;
        for (int i = 0; i < 3; i++) service.speaking(me, "w1", "2", "x " + i, 5, null);
    }
}
