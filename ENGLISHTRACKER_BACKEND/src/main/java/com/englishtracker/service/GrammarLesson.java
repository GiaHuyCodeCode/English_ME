package com.englishtracker.service;

import com.englishtracker.config.AppLanguage;
import com.englishtracker.common.ApiException;
import com.englishtracker.common.SentenceScoring;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * A grammar lesson is a `multiple_choice` lesson whose `passage` holds its rules as `{ schemaVersion, rules }`.
 * `src/lib/grammar-json.ts` in the web app writes and reads the same shape. Other quizzes pass through unchecked.
 */
final class GrammarLesson {
    private static final ObjectMapper JSON = new ObjectMapper();

    private GrammarLesson() {}

    static void validate(String passage, List<Map<String, Object>> questions) {
        validate(passage, questions, AppLanguage.EN);
    }

    static void validate(String passage, List<Map<String, Object>> questions, AppLanguage language) {
        boolean grammar = checkRules(passage, language);
        Set<String> ids = new HashSet<>();
        for (int i = 0; i < questions.size(); i++) {
            Map<String, Object> q = questions.get(i);
            String label = "Câu " + (i + 1);
            String question = text(q.get("question"));
            String answer = text(q.get("answer"));
            boolean fix = "fix".equals(q.get("kind"));
            boolean order = "order".equals(q.get("kind"));
            if (!grammar && !fix && !order) continue;
            if (text(q.get("id")).isEmpty() || !ids.add(text(q.get("id")))) throw invalid(label + " thiếu \"id\" hoặc trùng \"id\" với câu khác.");
            if (question.isEmpty()) throw invalid(label + " thiếu \"question\".");
            if (answer.isEmpty()) throw invalid(label + " thiếu \"answer\".");
            if (fix && !SentenceScoring.matches(answer, answer, List.of())) throw invalid(label + ": \"answer\" phải có chữ.");
            if (fix && SentenceScoring.matches(question, answer, strings(q.get("accept")))) throw invalid(label + ": câu trong \"question\" đã được tính là đúng.");
            if (order && answer.split("\\s+").length < 3) throw invalid(label + ": \"answer\" cần ít nhất 3 từ để xếp.");
        }
    }

    /** True for a grammar lesson; a reading text is left alone. */
    private static boolean checkRules(String passage, AppLanguage language) {
        if (passage == null || !passage.stripLeading().startsWith("{")) return false;
        JsonNode rules;
        try {
            rules = JSON.readTree(passage).get("rules");
        } catch (JsonProcessingException e) {
            return false;
        }
        if (rules == null) return false;
        if (!rules.isArray() || rules.isEmpty()) throw invalid("Bài ngữ pháp cần ít nhất 1 quy tắc.");
        for (int i = 0; i < rules.size(); i++) {
            JsonNode rule = rules.get(i);
            String label = "Quy tắc " + (i + 1);
            if (rule.path("title").asText().isBlank()) throw invalid(label + " thiếu \"title\".");
            JsonNode examples = rule.path("examples");
            JsonNode mistake = rule.path("mistake");
            if (!examples.isMissingNode() && !examples.isArray()) throw invalid(label + ": \"examples\" không đúng dạng.");
            for (JsonNode example : examples) if (example.path("en").asText().isBlank()) throw invalid(label + ": ví dụ thiếu câu " + language.vietnamese + ".");
            if (!mistake.isMissingNode() && (mistake.path("wrong").asText().isBlank() || mistake.path("right").asText().isBlank())) {
                throw invalid(label + ": \"mistake\" phải có đủ câu sai và câu đúng.");
            }
            if (rule.path("text").asText().isBlank() && rule.path("form").asText().isBlank() && examples.isEmpty() && mistake.isMissingNode()) {
                throw invalid(label + " chưa có nội dung.");
            }
        }
        return true;
    }

    /** Same rule as `quizAnswerMatches` in the web app for the kinds `fix` and `order`. */
    static boolean answerMatches(Map<String, Object> question, String typed) {
        return SentenceScoring.matches(typed, text(question.get("answer")), strings(question.get("accept")));
    }

    private static List<String> strings(Object value) {
        return value instanceof List<?> list ? list.stream().map(String::valueOf).toList() : List.of();
    }

    private static String text(Object value) { return value == null ? "" : String.valueOf(value).trim(); }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message);
    }
}
