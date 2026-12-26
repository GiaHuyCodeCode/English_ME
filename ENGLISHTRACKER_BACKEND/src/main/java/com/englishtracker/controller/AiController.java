package com.englishtracker.controller;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.service.ai.AiFeedback;
import com.englishtracker.service.ai.AiFeedbackService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {
    private final AiFeedbackService ai;

    public AiController(AiFeedbackService ai) {
        this.ai = ai;
    }

    public record WritingRequest(UUID submissionId, String questionId) {}

    public record SpeakingRequest(String assignmentId, String questionId, String transcript, int seconds, String audio) {}

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of("ready", ai.ready(), "audio", ai.hearsAudio());
    }

    @PostMapping("/writing")
    public AiFeedback writing(@AuthenticationPrincipal UserPrincipal principal, @RequestBody WritingRequest r) {
        if (principal == null || r.submissionId() == null || r.questionId() == null) throw invalid();
        return ai.writing(principal.studentId(), principal.isAdmin(), r.submissionId(), r.questionId());
    }

    @PostMapping("/speaking")
    public AiFeedback speaking(@AuthenticationPrincipal UserPrincipal principal, @RequestBody SpeakingRequest r) {
        // The teacher tries lessons out too; their calls share one bucket.
        if (principal == null || r.assignmentId() == null || r.questionId() == null) throw invalid();
        UUID learner = principal.studentId() != null ? principal.studentId() : principal.userId();
        return ai.speaking(learner, r.assignmentId(), r.questionId(), r.transcript(), r.seconds(), r.audio());
    }

    public record ExplainRequest(String topic, String explanation) {}

    @PostMapping("/explain")
    public AiFeedback explain(@AuthenticationPrincipal UserPrincipal principal, @RequestBody ExplainRequest r) {
        if (principal == null) throw invalid();
        UUID learner = principal.studentId() != null ? principal.studentId() : principal.userId();
        return ai.explain(learner, r.topic(), r.explanation());
    }

    private static ApiException invalid() {
        return new ApiException(HttpStatus.BAD_REQUEST, "BAD_REQUEST", "Thiếu thông tin để nhận xét.");
    }
}
