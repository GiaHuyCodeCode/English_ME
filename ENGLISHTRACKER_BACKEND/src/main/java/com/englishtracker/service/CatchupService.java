package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.StudentInsightsDtos.CatchupHistoryItem;
import com.englishtracker.dto.StudentInsightsDtos.CatchupInsights;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.GhostPaceConfigEntity;
import com.englishtracker.entity.StudentCatchupEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.GhostPaceConfigRepository;
import com.englishtracker.repository.StudentCatchupRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabProgressRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/** Hands older lessons to late-joining students in personal SRS mode and tracks them. */
@Service
public class CatchupService {
    public static final String PERSONAL = "personal";

    public record OpenCatchup(String assignmentId, String type, LocalDate grantedOn, LocalDate originalDate) {}
    public record CatchupState(List<OpenCatchup> open, int remaining) {
        public static CatchupState empty() { return new CatchupState(List.of(), 0); }
    }

    private final StudentCatchupRepository grants;
    private final AssignmentRepository assignments;
    private final SubmissionRepository submissions;
    private final StudentRepository students;
    private final GhostPaceConfigRepository settings;
    private final VocabularyService vocabulary;
    private final VocabProgressRepository progress;

    public record TeacherRow(UUID studentId, String studentName, int open, int remaining, int overdueReviews) {}

    public CatchupService(StudentCatchupRepository grants, AssignmentRepository assignments,
                          SubmissionRepository submissions, StudentRepository students,
                          GhostPaceConfigRepository settings, VocabularyService vocabulary,
                          VocabProgressRepository progress) {
        this.grants = grants;
        this.assignments = assignments;
        this.submissions = submissions;
        this.students = students;
        this.settings = settings;
        this.vocabulary = vocabulary;
        this.progress = progress;
    }

    private GhostPaceConfigEntity config() {
        return settings.findById((short) 1).orElseGet(GhostPaceConfigEntity::new);
    }

    /** SRS mode belongs to the student: only personal students get catch-up lessons and their own review schedule. */
    public boolean isPersonal(UUID studentId) {
        return studentId != null && students.findById(studentId).map(StudentEntity::isPersonalSrs).orElse(false);
    }

    /** Tops up the student's catch-up lessons (idempotent) and returns what is open now. */
    @Transactional
    public CatchupState stateFor(UUID studentId, List<AssignmentEntity> visible) {
        GhostPaceConfigEntity cfg = config();
        StudentEntity student = vocabulary.lockStudent(studentId);
        if (!student.isPersonalSrs()) return CatchupState.empty();

        Map<String, AssignmentEntity> byId = visible.stream()
                .collect(Collectors.toMap(AssignmentEntity::getId, a -> a, (a, b) -> a));
        List<StudentCatchupEntity> mine = new ArrayList<>(grants.findByStudentId(studentId));
        Set<String> grantedIds = mine.stream().map(StudentCatchupEntity::getAssignmentId).collect(Collectors.toSet());
        Set<String> doneIds = submissions.findByStudentIdWithRefs(studentId).stream()
                .map(s -> s.getAssignment().getId()).collect(Collectors.toSet());
        // A lesson done another way (teacher sync, teacher submit) is done: close its grant so the slot frees up.
        for (StudentCatchupEntity g : mine) {
            if (g.getCompletedAt() == null && doneIds.contains(g.getAssignmentId())) {
                g.setCompletedAt(Instant.now());
                grants.save(g);
            }
        }

        List<CatchupPlanner.Candidate> eligible =
                CatchupPlanner.eligible(visible, student.getCreatedAt(), doneIds, grantedIds);
        List<CatchupPlanner.Open> open = mine.stream()
                .filter(g -> g.getCompletedAt() == null && byId.containsKey(g.getAssignmentId()))
                .map(g -> toOpen(byId.get(g.getAssignmentId())))
                .toList();
        LocalDate today = DateTimeUtils.todayVn();
        Set<String> typesToday = visible.stream()
                .filter(a -> !a.isHidden() && !"repetition".equals(a.getType())
                        && DateTimeUtils.toLocalDateVn(a.getCreatedAt()).equals(today))
                .map(AssignmentEntity::getType).collect(Collectors.toSet());

        Set<String> blockedToday = new HashSet<>(typesToday);
        blockedToday.addAll(typesUsedToday(mine, visible, today));
        for (String id : CatchupPlanner.plan(eligible, open, blockedToday,
                cfg.getCatchupMaxAssignments(), cfg.getCatchupMaxWords())) {
            mine.add(grants.save(new StudentCatchupEntity(studentId, id, today)));
        }

        List<OpenCatchup> shown = mine.stream()
                .filter(g -> g.getCompletedAt() == null && byId.containsKey(g.getAssignmentId()))
                .map(g -> {
                    AssignmentEntity a = byId.get(g.getAssignmentId());
                    return new OpenCatchup(a.getId(), a.getType(), g.getGrantedOn(),
                            DateTimeUtils.toLocalDateVn(a.getCreatedAt()));
                })
                .sorted(Comparator.comparing(OpenCatchup::originalDate).thenComparing(OpenCatchup::assignmentId))
                .toList();
        Set<String> openIds = shown.stream().map(OpenCatchup::assignmentId).collect(Collectors.toSet());
        int notGrantedYet = (int) eligible.stream().filter(c -> !openIds.contains(c.assignmentId())).count();
        return new CatchupState(shown, shown.size() + notGrantedYet);
    }

    /**
     * Types that already had their catch-up lesson today: handed out today, or finished today. A type gets one
     * catch-up lesson a day, so finishing one never brings the next of that type the same day.
     */
    private Set<String> typesUsedToday(List<StudentCatchupEntity> mine, List<AssignmentEntity> visible, LocalDate today) {
        Set<String> ids = mine.stream()
                .filter(g -> today.equals(g.getGrantedOn())
                        || (g.getCompletedAt() != null && today.equals(DateTimeUtils.toLocalDateVn(g.getCompletedAt()))))
                .map(StudentCatchupEntity::getAssignmentId).collect(Collectors.toSet());
        if (ids.isEmpty()) return Set.of();
        Set<String> types = new HashSet<>();
        Set<String> missing = new HashSet<>(ids);
        for (AssignmentEntity a : visible) {
            if (missing.remove(a.getId())) types.add(a.getType());
        }
        // A lesson handed out today that is hidden now still used up its type for today.
        if (!missing.isEmpty()) assignments.findAllById(missing).forEach(a -> types.add(a.getType()));
        return types;
    }

    private static CatchupPlanner.Open toOpen(AssignmentEntity a) {
        int words = "vocabulary".equals(a.getType()) && a.getVocabCards() != null ? a.getVocabCards().size() : 0;
        return new CatchupPlanner.Open(a.getType(), words);
    }

    @Transactional
    public void markCompleted(UUID studentId, String assignmentId, Instant at) {
        grants.findByStudentIdAndAssignmentId(studentId, assignmentId).ifPresent(row -> {
            if (row.getCompletedAt() == null) {
                row.setCompletedAt(at);
                grants.save(row);
            }
        });
    }

    /** True when this lesson was handed to the student as a catch-up lesson (open or finished). */
    public boolean isCatchupLesson(UUID studentId, String assignmentId) {
        return grants.findByStudentIdAndAssignmentId(studentId, assignmentId).isPresent();
    }

    /** Students who did this lesson as catch-up (their result stays off the lesson's leaderboard). */
    public Set<UUID> catchupStudentIds(String assignmentId) {
        return grants.findByAssignmentId(assignmentId).stream()
                .map(StudentCatchupEntity::getStudentId).collect(Collectors.toSet());
    }

    /** Teacher view (personal mode): per student, open and remaining catch-up lessons and overdue reviews. */
    @Transactional(readOnly = true)
    public List<TeacherRow> teacherSummary() {
        List<AssignmentEntity> visible = visibleLessons();
        LocalDate today = DateTimeUtils.todayVn();
        List<TeacherRow> rows = new ArrayList<>();
        for (StudentEntity student : students.findAll()) {
            if (!student.isPersonalSrs()) continue;
            rows.add(summaryRow(student, visible, today).row());
        }
        return rows;
    }

    /** One student's catch-up detail for the teacher dashboard; read only. Null unless personal mode and the student has grants. */
    @Transactional(readOnly = true)
    public CatchupInsights detailFor(UUID studentId) {
        StudentEntity student = students.findById(studentId).orElse(null);
        if (student == null || !student.isPersonalSrs()) return null;
        List<StudentCatchupEntity> mine = grants.findByStudentId(studentId);
        if (mine.isEmpty()) return null;
        List<AssignmentEntity> visible = visibleLessons();
        Summary summary = summaryRow(student, visible, DateTimeUtils.todayVn());
        Map<String, AssignmentEntity> byId = visible.stream()
                .collect(Collectors.toMap(AssignmentEntity::getId, a -> a, (a, b) -> a));
        int openWords = 0;
        List<CatchupHistoryItem> history = new ArrayList<>();
        for (StudentCatchupEntity g : mine) {
            AssignmentEntity a = byId.get(g.getAssignmentId());
            if (a == null) continue;
            if (summary.openIds().contains(g.getAssignmentId())) openWords += toOpen(a).wordCount();
            history.add(new CatchupHistoryItem(a.getId(), a.getTitle(), a.getType(),
                    DateTimeUtils.toLocalDateVn(a.getCreatedAt()), g.getGrantedOn(), g.getCompletedAt()));
        }
        history.sort(Comparator.comparing(CatchupHistoryItem::grantedOn)
                .thenComparing(CatchupHistoryItem::originalDate).thenComparing(CatchupHistoryItem::assignmentId));
        return new CatchupInsights(summary.row().open(), summary.row().remaining(), openWords,
                config().getCatchupMaxWords(), history);
    }

    private List<AssignmentEntity> visibleLessons() {
        return assignments.findAllByOrderByCreatedAtDesc().stream()
                .filter(a -> !a.isHidden() && !com.englishtracker.service.AssignmentService.isFutureCreated(a)).toList();
    }

    private record Summary(TeacherRow row, Set<String> openIds) {}

    private Summary summaryRow(StudentEntity student, List<AssignmentEntity> visible, LocalDate today) {
        Set<String> visibleIds = visible.stream().map(AssignmentEntity::getId).collect(Collectors.toSet());
        List<StudentCatchupEntity> mine = grants.findByStudentId(student.getId());
        Set<String> grantedIds = mine.stream().map(StudentCatchupEntity::getAssignmentId).collect(Collectors.toSet());
        Set<String> doneIds = submissions.findByStudentIdWithRefs(student.getId()).stream()
                .map(s -> s.getAssignment().getId()).collect(Collectors.toSet());
        Set<String> openIds = mine.stream()
                .filter(g -> g.getCompletedAt() == null && !doneIds.contains(g.getAssignmentId())
                        && visibleIds.contains(g.getAssignmentId()))
                .map(StudentCatchupEntity::getAssignmentId).collect(Collectors.toSet());
        int notGranted = CatchupPlanner.eligible(visible, student.getCreatedAt(), doneIds, grantedIds).size();
        int overdue = VocabularySessionService.selectPersonalDue(
                progress.findByStudentIdWithRefs(student.getId()), today, Integer.MAX_VALUE).size();
        return new Summary(new TeacherRow(student.getId(), student.getName(), openIds.size(),
                openIds.size() + notGranted, overdue), openIds);
    }

    /** A grant that breaks "one catch-up lesson per type", and the student's submission for it (if any). */
    public record SurplusGrant(UUID grantId, UUID studentId, String studentName, String assignmentId, String assignmentTitle,
                               String type, LocalDate grantedOn, Instant completedAt, UUID submissionId,
                               boolean teacherSynced) {}

    /** Every student's surplus catch-up grants (read only): what the repair would revert. */
    @Transactional(readOnly = true)
    public List<SurplusGrant> surplusGrants() {
        List<SurplusGrant> out = new ArrayList<>();
        for (StudentEntity student : students.findAll()) {
            List<StudentCatchupEntity> mine = grants.findByStudentId(student.getId());
            if (mine.size() < 2) continue;
            Map<String, AssignmentEntity> byId = assignments.findAllById(
                    mine.stream().map(StudentCatchupEntity::getAssignmentId).toList())
                    .stream().collect(Collectors.toMap(AssignmentEntity::getId, a -> a));
            List<CatchupPlanner.Grant> all = mine.stream().filter(g -> byId.containsKey(g.getAssignmentId()))
                    .map(g -> new CatchupPlanner.Grant(g.getId(), g.getAssignmentId(), byId.get(g.getAssignmentId()).getType(),
                            g.getGrantedOn(), g.getCompletedAt(), byId.get(g.getAssignmentId()).getCreatedAt()))
                    .toList();
            for (CatchupPlanner.Grant g : CatchupPlanner.surplusGrants(all)) {
                var sub = submissions.findByAssignmentIdAndStudentId(g.assignmentId(), student.getId());
                out.add(new SurplusGrant(g.grantId(), student.getId(), student.getName(), g.assignmentId(),
                        byId.get(g.assignmentId()).getTitle(), g.type(), g.grantedOn(), g.completedAt(),
                        sub.map(SubmissionEntity::getId).orElse(null), sub.map(SubmissionEntity::isTeacherSynced).orElse(false)));
            }
        }
        return out;
    }

    @Transactional
    public void dropGrant(UUID grantId) {
        grants.deleteById(grantId);
    }
}
