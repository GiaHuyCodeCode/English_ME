package com.englishtracker.service;

import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.GamificationDtos.ClassRaidContributorDto;
import com.englishtracker.dto.GamificationDtos.ClassRaidDto;
import com.englishtracker.dto.GamificationDtos.ClassRaidHardWordDto;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.repository.StudentRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

/**
 * Weekly class raid (one boss the whole class fights together) and the class's "hard words".
 *
 * Nothing new is stored: damage is derived from the week's real vocabulary submissions, which the server
 * already grades and keeps (one best attempt per student and assignment), so it cannot be inflated from the
 * browser. The class-wide part is cached for a short time, so the bootstrap that carries it stays fast.
 */
@Service
public class ClassRaidService {
    static final int HP_PER_STUDENT = 30;
    static final int MIN_HP = 60;
    static final int TOP_CONTRIBUTORS = 5;
    static final int HARD_WORDS = 8;
    private static final long CACHE_MS = 30_000;

    private static final String DAMAGE_SQL = """
            SELECT s.student_id AS sid,
                   SUM((SELECT COUNT(*) + COUNT(*) FILTER (WHERE e->>'isCorrect' = 'true')
                        FROM jsonb_array_elements(CASE WHEN jsonb_typeof(s.vocab_answers) = 'array' THEN s.vocab_answers ELSE '[]'::jsonb END) e)) AS dmg
            FROM submissions s
            JOIN assignments a ON a.id = s.assignment_id
            WHERE a.type IN ('vocabulary', 'repetition')
              AND s.is_teacher_synced = FALSE
              AND s.submitted_at >= ? AND s.submitted_at < ?
            GROUP BY s.student_id
            """;

    private static final String HARD_WORDS_SQL = """
            SELECT w.word AS word, COUNT(DISTINCT w.sid) AS wrong_students
            FROM (
                SELECT s.student_id AS sid, LOWER(TRIM(COALESCE(e->>'word', e->>'correctAnswer'))) AS word
                FROM submissions s
                JOIN assignments a ON a.id = s.assignment_id
                CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.vocab_answers) = 'array' THEN s.vocab_answers ELSE '[]'::jsonb END) e
                WHERE a.type IN ('vocabulary', 'repetition')
                  AND s.is_teacher_synced = FALSE
                      AND s.submitted_at >= ? AND s.submitted_at < ?
                  AND e->>'isCorrect' = 'false'
            ) w
            WHERE w.word IS NOT NULL AND w.word <> ''
            GROUP BY w.word
            HAVING COUNT(DISTINCT w.sid) >= 2
            ORDER BY wrong_students DESC, w.word
            LIMIT ?
            """;

    private record ClassPart(LocalDate weekStart, long computedAtMs, int maxHp, int damage,
                             List<Map.Entry<UUID, Integer>> ranking, Map<UUID, StudentEntity> students,
                             List<ClassRaidHardWordDto> hardWords) {}

    private final JdbcTemplate jdbc;
    private final StudentRepository studentRepository;
    private volatile ClassPart cache;

    public ClassRaidService(JdbcTemplate jdbc, StudentRepository studentRepository) {
        this.jdbc = jdbc;
        this.studentRepository = studentRepository;
    }

    static LocalDate weekStartOf(LocalDate day) {
        return day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    private static Timestamp vnMidnight(LocalDate day) {
        return Timestamp.from(day.atStartOfDay(DateTimeUtils.ZONE_VN).toInstant());
    }

    static int maxHpFor(int activeStudents) {
        return Math.max(MIN_HP, activeStudents * HP_PER_STUDENT);
    }

    /** Saturday and Sunday (VN): the hard-word boss is out. */
    static boolean isHardBossDay(LocalDate day) {
        return day.getDayOfWeek() == DayOfWeek.SATURDAY || day.getDayOfWeek() == DayOfWeek.SUNDAY;
    }

    @Transactional(readOnly = true)
    public ClassRaidDto current(UUID studentId) {
        LocalDate today = DateTimeUtils.todayVn();
        ClassPart part = classPart(today);
        int myDamage = 0;
        Integer myRank = null;
        for (int i = 0; i < part.ranking().size(); i++) {
            if (part.ranking().get(i).getKey().equals(studentId)) {
                myDamage = part.ranking().get(i).getValue();
                myRank = i + 1;
                break;
            }
        }
        List<ClassRaidContributorDto> top = part.ranking().stream()
                .limit(TOP_CONTRIBUTORS)
                .map(entry -> {
                    StudentEntity st = part.students().get(entry.getKey());
                    return new ClassRaidContributorDto(
                            st != null ? st.getName() : "Học viên",
                            st != null ? st.getAvatar() : "?",
                            st != null ? st.getColor() : "#8B5CF6",
                            entry.getValue(),
                            entry.getKey().equals(studentId));
                })
                .toList();
        return new ClassRaidDto(
                part.weekStart(),
                part.weekStart().plusDays(6),
                (int) (part.weekStart().toEpochDay() / 7),
                part.maxHp(),
                part.damage(),
                myDamage,
                myRank,
                part.ranking().size(),
                top,
                part.hardWords(),
                isHardBossDay(today));
    }

    private ClassPart classPart(LocalDate today) {
        LocalDate weekStart = weekStartOf(today);
        ClassPart cached = cache;
        if (cached != null && cached.weekStart().equals(weekStart)
                && System.currentTimeMillis() - cached.computedAtMs() < CACHE_MS) {
            return cached;
        }

        Map<UUID, StudentEntity> students = new LinkedHashMap<>();
        for (StudentEntity st : studentRepository.findAllActiveOrderByCreatedAtAsc()) students.put(st.getId(), st);

        Timestamp from = vnMidnight(weekStart);
        Timestamp to = vnMidnight(weekStart.plusDays(7));
        Map<UUID, Integer> damageBy = new HashMap<>();
        jdbc.query(DAMAGE_SQL, rs -> {
            UUID sid = rs.getObject("sid", UUID.class);
            if (students.containsKey(sid)) damageBy.put(sid, rs.getInt("dmg"));
        }, from, to);
        List<Map.Entry<UUID, Integer>> ranking = rank(damageBy);
        int damage = ranking.stream().mapToInt(Map.Entry::getValue).sum();

        // Hard words look back a rolling 7 days, so the weekend boss also has words on a Monday.
        Timestamp hardFrom = vnMidnight(today.minusDays(6));
        Timestamp hardTo = vnMidnight(today.plusDays(1));
        List<Object[]> wrong = jdbc.query(HARD_WORDS_SQL,
                (rs, i) -> new Object[]{rs.getString("word"), rs.getInt("wrong_students")}, hardFrom, hardTo, HARD_WORDS);
        List<ClassRaidHardWordDto> hardWords = withMeanings(wrong);

        ClassPart fresh = new ClassPart(weekStart, System.currentTimeMillis(), maxHpFor(students.size()),
                damage, ranking, students, hardWords);
        cache = fresh;
        return fresh;
    }

    static List<Map.Entry<UUID, Integer>> rank(Map<UUID, Integer> damageBy) {
        List<Map.Entry<UUID, Integer>> ranking = new ArrayList<>();
        damageBy.forEach((sid, dmg) -> {
            if (dmg != null && dmg > 0) ranking.add(Map.entry(sid, dmg));
        });
        ranking.sort(Map.Entry.<UUID, Integer>comparingByValue().reversed());
        return ranking;
    }

    private List<ClassRaidHardWordDto> withMeanings(List<Object[]> wrong) {
        if (wrong.isEmpty()) return List.of();
        List<String> words = wrong.stream().map(row -> (String) row[0]).toList();
        String placeholders = String.join(",", Collections.nCopies(words.size(), "?"));
        Map<String, String[]> cards = new HashMap<>();
        jdbc.query("SELECT LOWER(TRIM(word)) AS k, word, meaning FROM vocab_cards WHERE LOWER(TRIM(word)) IN (" + placeholders + ")",
                rs -> {
                    cards.putIfAbsent(rs.getString("k"), new String[]{rs.getString("word"), rs.getString("meaning")});
                }, words.toArray());
        List<ClassRaidHardWordDto> out = new ArrayList<>();
        for (Object[] row : wrong) {
            String key = (String) row[0];
            String[] card = cards.get(key);
            out.add(new ClassRaidHardWordDto(card != null ? card[0] : key, card != null ? card[1] : "", (Integer) row[1]));
        }
        return out;
    }
}
