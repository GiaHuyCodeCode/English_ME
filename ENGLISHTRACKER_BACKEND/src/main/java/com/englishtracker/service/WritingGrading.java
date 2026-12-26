package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.Cjk;
import com.englishtracker.common.SentenceScoring;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.SubmissionEntity;
import org.springframework.http.HttpStatus;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Writing tasks of a `rewrite_vocab` lesson, kept in its `questions`: sentences with a known answer, and essays (`essay`).
 * An essay only gets a completion score here; its quality is marked by the teacher and kept in `details.writing.marks`.
 * An essay with `speak` (seconds) is a spoken answer: its text is what the learner's browser recognised, and no recording is ever sent.
 * Same rules as `src/lib/writing-grade.ts` in the web app; both are tested with writing-cases.json.
 */
final class WritingGrading {
    private static final List<String> IELTS_CRITERIA = List.of("ta", "cc", "lr", "gra");
    private static final List<String> SPEAKING_CRITERIA = List.of("fc", "lr", "gra", "p");
    /** The teacher only sees text, so pronunciation may be left out. */
    private static final String OPTIONAL_CRITERION = "p";
    private static final Map<String, Integer> TOEIC_MAX = Map.of("picture", 3, "email", 4, "essay", 5, "read", 3, "describe", 3, "respond", 3, "opinion", 5);

    private WritingGrading() {}

    static boolean hasTasks(AssignmentEntity a) {
        return "rewrite_vocab".equals(a.getType()) && a.getQuestions() != null && !a.getQuestions().isEmpty();
    }

    static boolean hasEssay(AssignmentEntity a) {
        return hasTasks(a) && a.getQuestions().stream().anyMatch(q -> essay(q) != null);
    }

    /** Scored from the lesson, never from a score the client sends. */
    static void grade(SubmissionEntity sub, AssignmentEntity a, List<Map<String, Object>> incoming) {
        List<Map<String, Object>> graded = new ArrayList<>();
        int sum = 0;
        for (Map<String, Object> q : a.getQuestions()) {
            Map<String, Object> sent = find(incoming, id(q, "id"));
            String typed = sent != null ? text(sent.get("studentAnswer")) : "";
            Map<String, Object> essay = essay(q);
            Integer seconds = null;
            if (essay != null && sent != null && sent.get("seconds") instanceof Number n) {
                seconds = Math.max(0, Math.min(speak(essay) > 0 ? speak(essay) : 86_400, n.intValue()));
            }
            Map<String, Object> item = result(q, typed, seconds != null ? seconds : 0, false);
            if (seconds != null) item.put("seconds", seconds);
            sum += (int) item.get("accuracy");
            graded.add(item);
        }
        sub.setScore((int) Math.round((double) sum / graded.size()));
        sub.setQuizAnswers(graded);
    }

    /** A lesson the teacher marked as done. */
    static List<Map<String, Object>> synced(AssignmentEntity a) {
        return a.getQuestions().stream().map(q -> result(q, essay(q) != null ? "" : text(q.get("answer")), 0, true)).toList();
    }

    private static Map<String, Object> result(Map<String, Object> q, String typed, int seconds, boolean done) {
        Map<String, Object> essay = essay(q);
        SentenceScoring.Best best = essay != null
                ? new SentenceScoring.Best(completion(essay, typed, seconds), "")
                : SentenceScoring.best(typed, text(q.get("answer")), strings(q.get("accept")));
        int accuracy = done ? 100 : best.accuracy();
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("questionId", q.get("id"));
        item.put("question", text(q.get("question")));
        item.put("studentAnswer", typed);
        item.put("accuracy", accuracy);
        item.put("isCorrect", accuracy == 100);
        item.put("correctAnswer", best.model());
        if (essay != null) item.put("wordCount", wordCount(typed));
        return item;
    }

    private static int speak(Map<String, Object> essay) {
        return essay.get("speak") instanceof Number n ? n.intValue() : 0;
    }

    /** Completion, not quality: the share of the minimum length reached and of the given words used. Speaking for half of the time given is enough, even if no word was heard. */
    static int completion(Map<String, Object> essay, String typed, int seconds) {
        if (speak(essay) > 0) return (int) Math.round(Math.min(100, seconds * 200.0 / speak(essay)));
        int count = wordCount(typed);
        if (count == 0) return 0;
        List<Double> parts = new ArrayList<>();
        int minWords = essay.get("minWords") instanceof Number n ? n.intValue() : 0;
        if (minWords > 0) parts.add(Math.min(100, count * 100.0 / minWords));
        List<String> words = strings(essay.get("words"));
        if (!words.isEmpty()) parts.add(words.stream().filter(w -> usesAnyForm(typed, w)).count() * 100.0 / words.size());
        return parts.isEmpty() ? 100 : (int) Math.round(parts.stream().mapToDouble(Double::doubleValue).sum() / parts.size());
    }

    /** Every CJK character is a word. */
    static int wordCount(String typed) {
        return (int) Arrays.stream(Cjk.space(Cjk.foldWidth(typed)).split("[\\s\\p{Z}]+")).filter(w -> w.matches(".*[\\p{L}\\p{N}].*")).count();
    }

    /** TOEIC lets the learner change the form of a given word, so the regular endings count as well. */
    private static boolean usesAnyForm(String typed, String word) {
        String w = word.trim().toLowerCase();
        if (w.isEmpty()) return true;
        String stem = Pattern.quote(w.substring(0, w.length() - 1));
        String last = Pattern.quote(w.substring(w.length() - 1));
        String forms = Pattern.quote(w) + "(?:s|es|d|ed|ing|" + last + "ed|" + last + "ing)?"
                + (w.endsWith("y") ? "|" + stem + "(?:ies|ied)" : "") + (w.endsWith("e") ? "|" + stem + "ing" : "");
        return Pattern.compile("(?<![a-z0-9])(?:" + forms + ")(?![a-z0-9])", Pattern.CASE_INSENSITIVE).matcher(typed).find();
    }

    /** Marks from the teacher, by question id. Each mark names the text it was given for, so a text sent in the meantime is never marked unread. */
    static void mark(SubmissionEntity sub, Map<String, Map<String, Object>> marks, String feedback) {
        AssignmentEntity a = sub.getAssignment();
        if (!hasEssay(a)) throw invalid("Bài này không có phần cần thầy/cô chấm.");
        Map<String, Object> saved = new LinkedHashMap<>();
        for (var entry : marks.entrySet()) {
            Map<String, Object> q = find(a.getQuestions(), entry.getKey(), "id");
            Map<String, Object> answer = find(sub.getQuizAnswers(), entry.getKey());
            if (q == null || essay(q) == null || answer == null) throw invalid("Không tìm thấy bài cần chấm.");
            if (!text(answer.get("studentAnswer")).equals(entry.getValue().get("studentAnswer"))) {
                throw new ApiException(HttpStatus.CONFLICT, "WRITING_CHANGED", "Học viên vừa nộp bài mới. Hãy đồng bộ dữ liệu rồi chấm lại.");
            }
            saved.put(entry.getKey(), mark(essay(q), entry.getValue()));
        }
        Map<String, Object> details = new LinkedHashMap<>(sub.getDetails() != null ? sub.getDetails() : Map.of());
        details.put("writing", Map.of("marks", saved));
        sub.setDetails(details);
        sub.setFeedback(feedback == null || feedback.isBlank() ? null : feedback.trim());
    }

    private static Map<String, Object> mark(Map<String, Object> essay, Map<String, Object> raw) {
        Map<String, Object> out = new LinkedHashMap<>();
        if ("IELTS".equals(essay.get("exam"))) {
            double sum = 0;
            for (String criterion : speak(essay) > 0 ? SPEAKING_CRITERIA : IELTS_CRITERIA) {
                if (OPTIONAL_CRITERION.equals(criterion) && raw.get(criterion) == null) continue;
                double band = number(raw.get(criterion), 9, 0.5);
                out.put(criterion, band);
                sum += band;
            }
            out.put("overall", halfBand(sum / out.size()));
            return out;
        }
        int max = "TOEIC".equals(essay.get("exam")) ? TOEIC_MAX.getOrDefault(text(essay.get("part")), 100) : 100;
        out.put("score", (int) number(raw.get("score"), max, 1));
        out.put("max", max);
        return out;
    }

    /** IELTS rounding: .25 goes up to the half band, .75 up to the next whole band. */
    static double halfBand(double mean) {
        return Math.floor(mean * 2 + 0.5) / 2;
    }

    private static double number(Object value, double max, double step) {
        if (!(value instanceof Number n) || n.doubleValue() < 0 || n.doubleValue() > max || n.doubleValue() % step != 0) {
            throw invalid("Điểm phải từ 0 đến " + (int) max + (step == 1 ? "." : ", mỗi bậc 0.5."));
        }
        return n.doubleValue();
    }

    /** A spoken answer in which no word was recognised cannot be marked, so it never replaces one that has words. */
    static void keepHeardWords(AssignmentEntity a, SubmissionEntity from, SubmissionEntity to) {
        to.setQuizAnswers(to.getQuizAnswers().stream().map(item -> {
            Map<String, Object> q = find(a.getQuestions(), id(item, "questionId"), "id");
            Map<String, Object> old = find(from.getQuizAnswers(), id(item, "questionId"));
            boolean lost = q != null && essay(q) != null && speak(essay(q)) > 0 && text(item.get("studentAnswer")).isBlank()
                    && old != null && !text(old.get("studentAnswer")).isBlank();
            return lost ? old : item;
        }).toList());
    }

    /** A mark follows the learner's next submission only while its text stays the same; the comment goes with the marks. */
    static void carryMarks(SubmissionEntity from, SubmissionEntity to) {
        Map<String, Object> marks = marks(from);
        Map<String, Object> kept = new LinkedHashMap<>(marks);
        kept.keySet().removeIf(id -> !sameText(find(from.getQuizAnswers(), id), find(to.getQuizAnswers(), id)));
        if (kept.isEmpty()) return;
        to.setDetails(new LinkedHashMap<>(Map.of("writing", Map.of("marks", kept))));
        if (kept.size() == marks.size()) to.setFeedback(from.getFeedback());
    }

    /** The best score stays, but the essays the teacher reads are always the newest ones. */
    static void keepNewestEssays(SubmissionEntity best, SubmissionEntity latest) {
        List<Map<String, Object>> answers = latest.getQuizAnswers().stream().map(item -> {
            Map<String, Object> old = find(best.getQuizAnswers(), id(item, "questionId"));
            return old == null || item.containsKey("wordCount") ? item : old;
        }).toList();
        best.setQuizAnswers(answers);
        best.setDetails(latest.getDetails());
        best.setFeedback(latest.getFeedback());
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> marks(SubmissionEntity sub) {
        return sub.getDetails() != null && sub.getDetails().get("writing") instanceof Map<?, ?> writing && writing.get("marks") instanceof Map<?, ?> marks
                ? (Map<String, Object>) marks : Map.of();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> essay(Map<String, Object> q) {
        return q.get("essay") instanceof Map<?, ?> essay ? (Map<String, Object>) essay : null;
    }

    private static boolean sameText(Map<String, Object> a, Map<String, Object> b) {
        return a != null && b != null && text(a.get("studentAnswer")).equals(text(b.get("studentAnswer")));
    }

    private static Map<String, Object> find(List<Map<String, Object>> list, String id) {
        return find(list, id, "questionId");
    }

    private static Map<String, Object> find(List<Map<String, Object>> list, String id, String key) {
        return list == null ? null : list.stream().filter(x -> id.equals(id(x, key))).findFirst().orElse(null);
    }

    private static String id(Map<String, Object> item, String key) { return text(item.get(key)); }

    private static String text(Object value) { return value == null ? "" : String.valueOf(value); }

    private static List<String> strings(Object value) {
        return value instanceof List<?> list ? list.stream().map(String::valueOf).toList() : List.of();
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message);
    }
}
