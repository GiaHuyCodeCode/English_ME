package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.StudentInsightsDtos.SrsInsights;
import com.englishtracker.dto.StudentInsightsDtos.StudentInsightsDto;
import com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswerResult;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.entity.VocabularyReviewSession;
import com.englishtracker.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/** Read-only numbers for the teacher's per-student dashboard. Never writes and never grants catch-up lessons. */
@Service
public class StudentInsightsService {
    static final int WINDOW_DAYS = 30;

    private final StudentRepository students;
    private final VocabProgressRepository progress;
    private final SubmissionRepository submissions;
    private final VocabularyReviewSessionRepository sessions;
    private final CatchupService catchup;
    private final GhostPaceConfigRepository settings;
    private final JdbcTemplate jdbc;

    public StudentInsightsService(StudentRepository students, VocabProgressRepository progress,
                                  SubmissionRepository submissions, VocabularyReviewSessionRepository sessions,
                                  CatchupService catchup, GhostPaceConfigRepository settings, JdbcTemplate jdbc) {
        this.students = students;
        this.progress = progress;
        this.submissions = submissions;
        this.sessions = sessions;
        this.catchup = catchup;
        this.settings = settings;
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    public StudentInsightsDto insights(UUID studentId) {
        StudentEntity student = students.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));
        LocalDate today = DateTimeUtils.todayVn();
        Instant since = DateTimeUtils.atVnNoon(today.minusDays(WINDOW_DAYS - 1)).minusSeconds(12 * 3600);
        List<VocabularyReviewSession> recentSessions =
                sessions.findByStudentIdAndCompletedAtGreaterThanEqual(studentId, since);

        List<Instant> times = new ArrayList<>();
        for (SubmissionEntity s : submissions.findByStudentIdWithRefs(studentId)) {
            if (s.isTeacherSynced() || s.getDurationMs() <= 0) continue;
            times.add(s.getCompletedAt() != null ? s.getCompletedAt() : s.getSubmittedAt());
        }
        recentSessions.stream().map(VocabularyReviewSession::getCompletedAt).filter(Objects::nonNull).forEach(times::add);
        List<ReviewRow> reviews = recentReviews(studentId, since);
        reviews.stream().map(ReviewRow::at).filter(Objects::nonNull).forEach(times::add);

        List<VocabProgressEntity> items = progress.findByStudentIdWithRefs(studentId);
        int correct = 0;
        int total = 0;
        for (ReviewRow review : reviews) {
            total++;
            // Stored ratings may carry the rules prefix ("v2:again"); a forgotten word is not a retained one.
            String rating = review.rating().replaceFirst("^v2:", "");
            if (!"again".equalsIgnoreCase(rating) && !"lapse".equalsIgnoreCase(rating)) correct++;
        }
        for (VocabularyReviewSession session : recentSessions) {
            // Lesson practice (assignment-bound) never feeds the SRS, so it says nothing about retention.
            if (session.getAssignmentId() != null || session.getAnswers() == null) continue;
            for (SessionAnswerResult answer : session.getAnswers()) {
                total++;
                if (answer.isCorrect()) correct++;
            }
        }
        int[] counts = stageCounts(items);
        int learned = (int) items.stream().filter(p -> p.getStage() >= 1).count();
        int overdue = VocabularySessionService.selectPersonalDue(items, today).size();
        String mode = student.getSrsMode();

        return new StudentInsightsDto(studentId, student.getCreatedAt(), mode,
                activeDays(times, today, WINDOW_DAYS),
                new SrsInsights(learned, counts, overdue, accuracy(correct, total)),
                catchup.detailFor(studentId));
    }

    record ReviewRow(String rating, Instant at) {}

    /** Word reviews recorded as events since the given time (null ratings are checkpoints, not reviews). */
    List<ReviewRow> recentReviews(UUID studentId, Instant since) {
        return jdbc.query("""
                SELECT rating, reviewed_at FROM vocab_review_events
                WHERE student_id = ? AND rating IS NOT NULL AND reviewed_at >= ?
                """, (rs, i) -> new ReviewRow(rs.getString("rating"), rs.getTimestamp("reviewed_at").toInstant()),
                studentId, Timestamp.from(since));
    }

    static int[] stageCounts(List<VocabProgressEntity> items) {
        int[] counts = new int[5];
        for (VocabProgressEntity p : items) {
            if (p.getStage() >= 1) counts[Math.min(p.getStage(), 5) - 1]++;
        }
        return counts;
    }

    static Double accuracy(int correct, int total) {
        return total == 0 ? null : (double) correct / total;
    }

    /** Distinct Vietnam-time dates within the last {@code days} days (including today), ascending ISO strings. */
    static List<String> activeDays(Collection<Instant> times, LocalDate today, int days) {
        LocalDate first = today.minusDays(days - 1L);
        return times.stream().filter(Objects::nonNull).map(DateTimeUtils::toLocalDateVn)
                .filter(d -> !d.isBefore(first) && !d.isAfter(today))
                .distinct().sorted().map(LocalDate::toString).collect(Collectors.toList());
    }
}
