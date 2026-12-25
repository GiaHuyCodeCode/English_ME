package com.englishtracker.repository;

import com.englishtracker.entity.VocabularyReviewSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VocabularyReviewSessionRepository extends JpaRepository<VocabularyReviewSession, UUID> {
    /** A finished due-word review (it has no assignment and creates no submission). */
    interface ReviewRun {
        UUID getStudentId();
        Instant getCompletedAt();
    }

    Optional<VocabularyReviewSession> findByIdAndStudentId(UUID id, UUID studentId);

    List<VocabularyReviewSession> findByStudentIdAndAssignmentIdIsNullAndCompletedAtIsNotNull(UUID studentId);

    List<VocabularyReviewSession> findByStudentIdAndCompletedAtGreaterThanEqual(UUID studentId, Instant from);

    void deleteByStudentIdAndAssignmentId(UUID studentId, String assignmentId);

    /** Finished due-word reviews of personal-path students; lesson practice and ranked races are left out. */
    @Query("""
            SELECT s.student.id AS studentId, s.completedAt AS completedAt
            FROM VocabularyReviewSession s
            WHERE s.completedAt IS NOT NULL AND s.durationMs > 0 AND s.assignmentId IS NULL
              AND s.raceAssignmentId IS NULL AND s.student.srsMode = 'personal'
            """)
    List<ReviewRun> findPersonalReviewRuns();

    @Query("""
            SELECT s FROM VocabularyReviewSession s JOIN FETCH s.student st JOIN FETCH st.user u
            WHERE s.completedAt IS NOT NULL AND s.durationMs > 0 AND s.raceVersion = :version AND u.active = true
            """)
    List<VocabularyReviewSession> findRaceGhosts(String version);

    @Query("""
            SELECT s FROM VocabularyReviewSession s JOIN FETCH s.student st JOIN FETCH st.user u
            WHERE COALESCE(s.raceFinishedAt, s.completedAt) >= :start
              AND COALESCE(s.raceFinishedAt, s.completedAt) < :end AND s.durationMs > 0
              AND s.raceAssignmentId IS NOT NULL AND u.active = true
            """)
    List<VocabularyReviewSession> findRankedRuns(Instant start, Instant end);
}
