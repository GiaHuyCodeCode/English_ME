package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.GamificationDtos.*;
import com.englishtracker.entity.*;
import com.englishtracker.repository.*;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
public class GamificationService {
    private final BadgeRepository badgeRepository;
    private final StudentRepository studentRepository;
    private final SubmissionRepository submissionRepository;
    private final DailyTrackingRepository dailyTrackingRepository;
    private final GhostPaceConfigRepository ghostPaceConfigRepository;
    private final PeerEncouragementRepository peerEncouragementRepository;
    private final AssignmentRepository assignmentRepository;
    private final ApplicationEventPublisher events;

    /** Published after the teacher flips the auto Spaced Repetition switch (handled after commit). */
    public record AutoSrSettingChanged(boolean enabled) {}

    public GamificationService(
            BadgeRepository badgeRepository,
            StudentRepository studentRepository,
            SubmissionRepository submissionRepository,
            DailyTrackingRepository dailyTrackingRepository,
            GhostPaceConfigRepository ghostPaceConfigRepository,
            PeerEncouragementRepository peerEncouragementRepository,
            AssignmentRepository assignmentRepository,
            ApplicationEventPublisher events
    ) {
        this.badgeRepository = badgeRepository;
        this.studentRepository = studentRepository;
        this.submissionRepository = submissionRepository;
        this.dailyTrackingRepository = dailyTrackingRepository;
        this.ghostPaceConfigRepository = ghostPaceConfigRepository;
        this.peerEncouragementRepository = peerEncouragementRepository;
        this.assignmentRepository = assignmentRepository;
        this.events = events;
    }

    public List<BadgeDefDto> listBadges() {
        return badgeRepository.findAll().stream()
                .map(b -> new BadgeDefDto(
                        b.getId(),
                        b.getTitle(),
                        b.getIcon(),
                        b.getColor(),
                        b.getConditionType(),
                        b.getConditionTarget(),
                        b.getConditionValue(),
                        b.getDescription()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GamificationProfileDto> getProfiles() {
        List<StudentEntity> students = studentRepository.findAllByOrderByCreatedAtAsc();
        List<BadgeEntity> badges = badgeRepository.findAll();
        List<SubmissionEntity> allSubs = submissionRepository.findAllWithRefsOrderBySubmittedAtDesc();
        List<DailyTrackingEntity> allTrackings = dailyTrackingRepository.findAllWithRefsOrderBySubmittedAtDesc();
        LocalDate today = DateTimeUtils.todayVn();
        LocalDate yesterday = today.minusDays(1);

        List<GamificationProfileDto> profiles = new ArrayList<>();
        for (StudentEntity st : students) {
            record Activity(LocalDate date, int hour, int score, int durationMs) {}
            List<Activity> activities = new ArrayList<>();

            for (DailyTrackingEntity t : allTrackings) {
                if (t.getStudent().getId().equals(st.getId())) {
                    activities.add(new Activity(
                            DateTimeUtils.toLocalDateVn(t.getSubmittedAt()),
                            DateTimeUtils.hourVn(t.getSubmittedAt()),
                            t.getScore(),
                            0
                    ));
                }
            }
            for (SubmissionEntity s : allSubs) {
                if (s.getStudent().getId().equals(st.getId()) && s.getDurationMs() > 0 && !s.isTeacherSynced()) {
                    activities.add(new Activity(
                            DateTimeUtils.toLocalDateVn(s.getSubmittedAt()),
                            DateTimeUtils.hourVn(s.getSubmittedAt()),
                            s.getScore(),
                            s.getDurationMs()
                    ));
                }
            }

            List<LocalDate> uniqueDates = activities.stream()
                    .map(Activity::date)
                    .distinct()
                    .sorted(Comparator.reverseOrder())
                    .toList();

            int streak = 0;
            String lastActive = uniqueDates.isEmpty() ? null : uniqueDates.get(0).toString();
            if (!uniqueDates.isEmpty() && (uniqueDates.get(0).equals(today) || uniqueDates.get(0).equals(yesterday))) {
                streak = 1;
                LocalDate cursor = uniqueDates.get(0);
                for (int i = 1; i < uniqueDates.size(); i++) {
                    LocalDate expected = cursor.minusDays(1);
                    if (uniqueDates.get(i).equals(expected)) {
                        streak++;
                        cursor = expected;
                    } else {
                        break;
                    }
                }
            }

            int totalScore = activities.stream().mapToInt(Activity::score).sum();
            long totalDurationMs = activities.stream().mapToLong(Activity::durationMs).sum();
            double totalHours = totalDurationMs / 3_600_000.0;
            int submitCount = activities.size();

            List<String> earned = new ArrayList<>();
            for (BadgeEntity b : badges) {
                int val = b.getConditionValue();
                boolean ok = switch (b.getConditionType()) {
                    case "STREAK" -> streak >= val;
                    case "TOTAL_SCORE" -> totalScore >= val;
                    case "SUBMIT_COUNT" -> submitCount >= val;
                    case "NIGHT_OWL" -> activities.stream().anyMatch(a -> a.hour() >= 22 || a.hour() <= 4);
                    case "EARLY_BIRD" -> activities.stream().anyMatch(a -> a.hour() >= 4 && a.hour() <= 7);
                    case "PERFECT_SCORE" -> activities.stream().filter(a -> a.score() == 100).count() >= val;
                    case "TOTAL_TIME" -> totalHours >= val;
                    case "FAST_SUBMISSION" -> activities.stream().anyMatch(a -> a.durationMs() > 0 && a.durationMs() <= val * 1000L && a.score() >= 80);
                    default -> false;
                };
                if (ok) earned.add(b.getId());
            }

            profiles.add(new GamificationProfileDto(st.getId(), st.getName(), streak, lastActive, earned));
        }
        return profiles;
    }

    public AssignmentStatsDto getAssignmentStats(String assignmentId, UUID studentId, int cardCount) {
        List<SubmissionEntity> subs = submissionRepository.findByAssignmentIdWithRefs(assignmentId).stream()
                .filter(s -> s.getDurationMs() > 0 && !s.isTeacherSynced())
                .filter(s -> !"grammar".equals(s.getAssignment().getType()))
                .sorted(Comparator.comparing(SubmissionEntity::getSubmittedAt))
                .toList();

        GhostPaceConfigDto pace = getGhostPace();
        Map<UUID, Map<String, Object>> realGhostByStudent = new LinkedHashMap<>();
        Map<String, Map<String, Object>> wordMistakes = new LinkedHashMap<>();
        List<Map<String, Object>> toasts = new ArrayList<>();
        Map<UUID, Map<String, Object>> leaderboardMap = new LinkedHashMap<>();

        for (SubmissionEntity s : subs) {
            UUID sid = s.getStudent().getId();
            String sName = s.getStudent().getName();
            boolean isSelf = studentId != null && studentId.equals(sid);
            int dur = s.getDurationMs() > 0 ? s.getDurationMs() : 45_000;

            leaderboardMap.compute(sid, (k, existing) -> {
                if (existing == null) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("studentName", sName);
                    row.put("topScore", s.getScore());
                    row.put("bestDurationMs", dur);
                    row.put("submissionCount", 1);
                    row.put("initialScore", s.getScore());
                    row.put("latestScore", s.getScore());
                    row.put("improvement", 0);
                    return row;
                }
                int count = ((Number) existing.get("submissionCount")).intValue() + 1;
                int topScore = Math.max(((Number) existing.get("topScore")).intValue(), s.getScore());
                int bestDur = Math.min(((Number) existing.get("bestDurationMs")).intValue(), dur);
                int initialScore = ((Number) existing.get("initialScore")).intValue();
                existing.put("submissionCount", count);
                existing.put("topScore", topScore);
                existing.put("bestDurationMs", bestDur);
                existing.put("latestScore", s.getScore());
                existing.put("improvement", s.getScore() - initialScore);
                return existing;
            });

            if (!isSelf) {
                realGhostByStudent.compute(sid, (k, prev) -> {
                    if (prev == null) {
                        Map<String, Object> g = new LinkedHashMap<>();
                        g.put("studentName", sName);
                        g.put("score", s.getScore());
                        g.put("durationMs", dur);
                        g.put("submittedAt", s.getSubmittedAt());
                        g.put("avatar", s.getStudent().getAvatar());
                        g.put("color", s.getStudent().getColor());
                        g.put("isReal", true);
                        return g;
                    }
                    int prevScore = ((Number) prev.get("score")).intValue();
                    int prevDur = ((Number) prev.get("durationMs")).intValue();
                    if (s.getScore() > prevScore || (s.getScore() == prevScore && dur < prevDur)) {
                        prev.put("score", s.getScore());
                        prev.put("durationMs", dur);
                        prev.put("submittedAt", s.getSubmittedAt());
                    }
                    return prev;
                });

                Map<String, Object> toast = new LinkedHashMap<>();
                toast.put("id", s.getId().toString());
                toast.put("studentName", sName);
                toast.put("score", s.getScore());
                toast.put("submittedAt", s.getSubmittedAt());
                toast.put("assignmentTitle", s.getAssignment().getTitle());
                toasts.add(toast);
            }

            if (s.getVocabAnswers() != null) {
                for (Map<String, Object> ans : s.getVocabAnswers()) {
                    if (ans.get("word") == null) continue;
                    String rawWord = String.valueOf(ans.get("word")).trim();
                    if (rawWord.isEmpty()) continue;
                    String key = rawWord.toLowerCase(Locale.ROOT);
                    Map<String, Object> entry = wordMistakes.computeIfAbsent(key, k -> {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("word", rawWord);
                        m.put("wrongStudentNames", new ArrayList<String>());
                        m.put("totalCount", 0);
                        return m;
                    });
                    entry.put("totalCount", ((Number) entry.get("totalCount")).intValue() + 1);
                    if (Boolean.FALSE.equals(ans.get("isCorrect"))) {
                        @SuppressWarnings("unchecked")
                        List<String> wrongStudents = (List<String>) entry.get("wrongStudentNames");
                        if (!wrongStudents.contains(sName)) {
                            wrongStudents.add(sName);
                        }
                    }
                }
            }
        }

        List<Map<String, Object>> ghosts = new ArrayList<>(realGhostByStudent.values());
        int words = Math.max(1, cardCount);
        int avgSec = (pace.minSecPerWord() + pace.maxSecPerWord()) / 2;
        long baseDurationMs = (long) words * avgSec * 1000L;

        // Fill simulated ghosts for other classmates without real submissions yet
        int idx = 0;
        for (StudentEntity st : studentRepository.findAllByOrderByCreatedAtAsc()) {
            if (studentId != null && studentId.equals(st.getId())) continue;
            if (realGhostByStudent.containsKey(st.getId())) continue;
            Map<String, Object> sim = new LinkedHashMap<>();
            sim.put("studentName", st.getName());
            sim.put("score", 70 + ((idx * 7 + pace.seedModifier()) % 21));
            sim.put("durationMs", baseDurationMs);
            sim.put("submittedAt", Instant.now().minusSeconds((idx + 1L) * 3600L));
            sim.put("avatar", st.getAvatar());
            sim.put("color", st.getColor());
            sim.put("isReal", false);
            ghosts.add(sim);
            idx++;
        }

        toasts.sort((a, b) -> ((Instant) b.get("submittedAt")).compareTo((Instant) a.get("submittedAt")));
        if (toasts.size() > 10) {
            toasts = new ArrayList<>(toasts.subList(0, 10));
        }

        List<Map<String, Object>> leaderboard = new ArrayList<>(leaderboardMap.values());
        leaderboard.sort(Comparator
                .<Map<String, Object>>comparingInt(m -> -((Number) m.get("topScore")).intValue())
                .thenComparingInt(m -> ((Number) m.get("bestDurationMs")).intValue()));

        return new AssignmentStatsDto(ghosts, wordMistakes, toasts, leaderboard);
    }

    public GhostPaceConfigDto getGhostPace() {
        GhostPaceConfigEntity cfg = ghostPaceConfigRepository.findById((short) 1).orElseGet(() -> {
            GhostPaceConfigEntity def = new GhostPaceConfigEntity();
            def.setId((short) 1);
            return ghostPaceConfigRepository.save(def);
        });
        return toGhostPaceDto(cfg);
    }

    @Transactional
    public GhostPaceConfigDto updateGhostPace(UpdateGhostPaceRequest req) {
        GhostPaceConfigEntity cfg = ghostPaceConfigRepository.findById((short) 1).orElseGet(GhostPaceConfigEntity::new);
        cfg.setId((short) 1);
        int min = req.minSecPerWord() != null ? Math.max(5, req.minSecPerWord()) : cfg.getMinSecPerWord();
        int max = req.maxSecPerWord() != null ? Math.max(min + 1, req.maxSecPerWord()) : Math.max(min + 1, cfg.getMaxSecPerWord());
        cfg.setMinSecPerWord(min);
        cfg.setMaxSecPerWord(max);
        if (req.wrongReadMs() != null) cfg.setWrongReadMs(clampDelayMs(req.wrongReadMs()));
        if (req.correctAdvanceMs() != null) cfg.setCorrectAdvanceMs(clampDelayMs(req.correctAdvanceMs()));
        if (Boolean.TRUE.equals(req.randomizeSeed())) {
            cfg.setSeedModifier(new Random().nextInt(100_000));
        }
        if (req.battleTuning() != null) cfg.setBattleTuning(writeBattleTuning(req.battleTuning()));
        if (req.pixelStyle() != null) {
            if (!req.pixelStyle().equals("new") && !req.pixelStyle().equals("old")) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "PIXEL_STYLE_INVALID", "Kiểu pixel không hợp lệ.");
            }
            cfg.setPixelStyle(req.pixelStyle());
        }
        if (req.catchupMaxAssignments() != null
                && (req.catchupMaxAssignments() < 1 || req.catchupMaxAssignments() > 10)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CATCHUP_LIMIT_INVALID", "Số bài bù tối đa phải từ 1 đến 10.");
        }
        if (req.catchupMaxWords() != null && (req.catchupMaxWords() < 1 || req.catchupMaxWords() > 200)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CATCHUP_LIMIT_INVALID", "Số từ bù tối đa phải từ 1 đến 200.");
        }
        if (req.typingAdvance() != null) {
            if (!TYPING_ADVANCE_LEVELS.contains(req.typingAdvance())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "TYPING_ADVANCE_INVALID", "Mức tự động chuyển từ không hợp lệ.");
            }
            cfg.setTypingAdvance(req.typingAdvance());
        }
        if (req.typingAdvanceMs() != null) {
            cfg.setTypingAdvanceMs(Math.max(1_000, Math.min(15_000, req.typingAdvanceMs())));
        }
        if (req.catchupMaxAssignments() != null) cfg.setCatchupMaxAssignments(req.catchupMaxAssignments());
        if (req.catchupMaxWords() != null) cfg.setCatchupMaxWords(req.catchupMaxWords());
        boolean autoSrTurnedOn = false;
        if (req.autoSrEnabled() != null && req.autoSrEnabled() != cfg.isAutoSrEnabled()) {
            cfg.setAutoSrEnabled(req.autoSrEnabled());
            cfg.setAutoSrSince(req.autoSrEnabled() ? DateTimeUtils.todayVn() : null);
            autoSrTurnedOn = req.autoSrEnabled();
        }
        cfg = ghostPaceConfigRepository.save(cfg);
        if (autoSrTurnedOn) events.publishEvent(new AutoSrSettingChanged(true));
        return toGhostPaceDto(cfg);
    }

    private static GhostPaceConfigDto toGhostPaceDto(GhostPaceConfigEntity cfg) {
        return new GhostPaceConfigDto(cfg.getMinSecPerWord(), cfg.getMaxSecPerWord(), cfg.getSeedModifier(),
                cfg.getWrongReadMs(), cfg.getCorrectAdvanceMs(), cfg.isAutoSrEnabled(), cfg.getAutoSrSince(),
                readBattleTuning(cfg.getBattleTuning()), cfg.getPixelStyle(),
                cfg.getCatchupMaxAssignments(), cfg.getCatchupMaxWords(),
                cfg.getTypingAdvance(), cfg.getTypingAdvanceMs());
    }

    /** Same values as the DB check constraint (V23). */
    private static final java.util.Set<String> TYPING_ADVANCE_LEVELS =
            java.util.Set.of("manual", "slow", "normal", "fast", "custom");

    private static final ObjectMapper JSON = new ObjectMapper();
    /** The tuning is a few dozen numbers: anything bigger is not one. */
    private static final int BATTLE_TUNING_MAX_CHARS = 4_000;

    /** Stored as given (the app clamps each value when it reads it); an empty object goes back to the defaults. */
    static String writeBattleTuning(Map<String, Object> tuning) {
        if (tuning.isEmpty()) return null;
        try {
            String json = JSON.writeValueAsString(tuning);
            if (json.length() > BATTLE_TUNING_MAX_CHARS) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "BATTLE_TUNING_TOO_LARGE", "Cài đặt trận đấu quá lớn.");
            }
            return json;
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "BATTLE_TUNING_INVALID", "Cài đặt trận đấu không hợp lệ.");
        }
    }

    static Map<String, Object> readBattleTuning(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return JSON.readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (JsonProcessingException e) {
            return null; // a broken value falls back to the app's defaults
        }
    }

    /** Same bounds as the DB check constraint (300ms–10s). */
    private static int clampDelayMs(int ms) {
        return Math.max(300, Math.min(10_000, ms));
    }

    public List<PeerEncouragementDto> listEncouragements(UUID toStudentId) {
        List<PeerEncouragementEntity> list = toStudentId != null
                ? peerEncouragementRepository.findByToStudentIdWithRefs(toStudentId)
                : peerEncouragementRepository.findAllWithRefsOrderByCreatedAtDesc();
        return list.stream().map(this::toEncouragementDto).toList();
    }

    @Transactional
    public PeerEncouragementDto sendEncouragement(UUID fromStudentId, CreateEncouragementRequest req) {
        if (fromStudentId == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ học viên mới có thể gửi lời cổ vũ.");
        }
        if (req == null || req.type() == null || (!"clap".equals(req.type()) && !"fire".equals(req.type()))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Loại cổ vũ chỉ chấp nhận 'clap' hoặc 'fire'.");
        }
        StudentEntity from = studentRepository.findById(fromStudentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên gửi."));
        StudentEntity to = req.toStudentId() != null
                ? studentRepository.findById(req.toStudentId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên nhận."))
                : studentRepository.findByNameIgnoreCase(req.toStudentName())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên nhận."));

        if (from.getId().equals(to.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Không thể tự gửi lời cổ vũ cho chính mình.");
        }

        AssignmentEntity assign = (req.assignmentId() != null && !req.assignmentId().isBlank())
                ? assignmentRepository.findById(req.assignmentId().trim()).orElse(null)
                : null;

        PeerEncouragementEntity entity = new PeerEncouragementEntity();
        entity.setFromStudent(from);
        entity.setToStudent(to);
        entity.setAssignment(assign);
        entity.setType(req.type());
        entity = peerEncouragementRepository.save(entity);
        return toEncouragementDto(entity);
    }

    private record PlayerDraft(
            StudentEntity student,
            int weeklyScore,
            int avgScore,
            double avgScoreRaw,
            int completedAssignments,
            int submissionCount,
            int avgDurationMs,
            int totalScore,
            int initialScore,
            int latestScore,
            int improvement
    ) {}

    @Transactional(readOnly = true)
    public ClassLeaderboardResponse getClassLeaderboard(String range, LocalDate refDate, UUID currentStudentId) {
        String normRange = normalizeRange(range);
        LocalDate anchor = refDate != null ? refDate : DateTimeUtils.todayVn();
        LocalDate weekStart = anchor.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);

        List<StudentEntity> activeStudents = studentRepository.findAllActiveOrderByCreatedAtAsc();
        Set<UUID> activeIds = new HashSet<>();
        for (StudentEntity st : activeStudents) activeIds.add(st.getId());

        List<AssignmentEntity> visibleMain = assignmentRepository.findByHiddenFalseOrderByCreatedAtDesc().stream()
                .filter(a -> !AssignmentService.isFutureCreated(a))
                .filter(a -> !"repetition".equals(a.getType()))
                .toList();
        // week/month only need rows from the earliest of (week start, month start): use the submitted_at index
        LocalDate fetchFrom = "month".equals(normRange) && anchor.withDayOfMonth(1).isBefore(weekStart)
                ? anchor.withDayOfMonth(1) : weekStart;
        List<SubmissionEntity> fetched = "all".equals(normRange)
                ? submissionRepository.findAllWithRefsOrderBySubmittedAtDesc()
                : submissionRepository.findBySubmittedAtFromWithRefs(fetchFrom.atStartOfDay(DateTimeUtils.ZONE_VN).toInstant());
        List<SubmissionEntity> realSubs = fetched.stream()
                .filter(s -> !s.isTeacherSynced() && s.getDurationMs() > 0)
                .filter(s -> !s.getAssignment().isHidden() && !AssignmentService.isFutureCreated(s.getAssignment()))
                .filter(s -> activeIds.contains(s.getStudent().getId()))
                .toList();

        LocalDate rangeStart = computeRangeStart(normRange, anchor, weekStart, realSubs);
        LocalDate rangeEnd = computeRangeEnd(normRange, anchor, weekEnd);
        List<SubmissionEntity> inRangeSubs = "all".equals(normRange) ? realSubs : filterByDate(realSubs, rangeStart, rangeEnd);
        List<SubmissionEntity> inWeekSubs = filterByDate(realSubs, weekStart, weekEnd);
        int denomAssignments = resolveDenomAssignments(normRange, rangeStart, rangeEnd, visibleMain);

        List<PlayerDraft> drafts = buildPlayerDrafts(activeStudents, inRangeSubs);
        List<ClassLeaderboardPlayerDto> players = rankPlayers(drafts, denomAssignments, currentStudentId);
        ClassLeaderboardPlayerDto king = players.stream().filter(ClassLeaderboardPlayerDto::isKing).findFirst().orElse(null);
        ClassLeaderboardPlayerDto current = players.stream().filter(ClassLeaderboardPlayerDto::isCurrentPlayer).findFirst().orElse(null);
        List<ClassLeaderboardPlayerDto> podium = players.stream().filter(p -> p.submissionCount() > 0).limit(3).toList();

        ClassRadarAxesDto classAvgAxes = computeClassAverageAxes(players);
        ClassOverviewDto overview = buildClassOverview(activeStudents.size(), inRangeSubs, inWeekSubs, players);
        List<ClassDailyBarDto> dailyBars = buildWeeklyDailyBars(weekStart, inWeekSubs);
        ClassRankChallengeDto challenge = buildChallenge(players, current);

        return new ClassLeaderboardResponse(
                normRange, rangeStart, rangeEnd, overview, podium, players,
                classAvgAxes, king, current, dailyBars, challenge,
                buildHonors(activeStudents, inRangeSubs, currentStudentId));
    }

    private static final int HONOR_TOP = 3;
    /** Speed only counts work that was actually good, so rushing for a wrong answer cannot win. */
    private static final int SPEED_MIN_AVG_SCORE = 70;

    /** Top 3 boards for the student hall of fame: score, practice time, speed, day-by-day progress. */
    List<HonorBoardDto> buildHonors(List<StudentEntity> students, List<SubmissionEntity> subs, UUID currentStudentId) {
        Map<UUID, List<SubmissionEntity>> byStudent = new HashMap<>();
        for (SubmissionEntity s : subs) {
            byStudent.computeIfAbsent(s.getStudent().getId(), k -> new ArrayList<>()).add(s);
        }
        List<HonorRow> score = new ArrayList<>();
        List<HonorRow> time = new ArrayList<>();
        List<HonorRow> speed = new ArrayList<>();
        List<HonorRow> progress = new ArrayList<>();
        for (StudentEntity st : students) {
            List<SubmissionEntity> list = byStudent.getOrDefault(st.getId(), List.of());
            if (list.isEmpty()) continue;
            double avgScore = list.stream().mapToInt(SubmissionEntity::getScore).average().orElse(0);
            score.add(new HonorRow(st, avgScore, Math.round(avgScore) + " điểm"));
            long totalMs = list.stream().mapToLong(SubmissionEntity::getDurationMs).sum();
            time.add(new HonorRow(st, totalMs, formatMinutes(totalMs)));
            double avgMs = list.stream().mapToInt(SubmissionEntity::getDurationMs).average().orElse(0);
            if (avgScore >= SPEED_MIN_AVG_SCORE && avgMs > 0) {
                speed.add(new HonorRow(st, avgMs, formatSeconds(avgMs) + "/bài"));
            }
            // Progress day by day: average score of the last active day minus the first active day.
            TreeMap<LocalDate, List<Integer>> perDay = new TreeMap<>();
            for (SubmissionEntity s : list) {
                perDay.computeIfAbsent(DateTimeUtils.toLocalDateVn(s.getSubmittedAt()), k -> new ArrayList<>()).add(s.getScore());
            }
            if (perDay.size() >= 2) {
                double first = perDay.firstEntry().getValue().stream().mapToInt(Integer::intValue).average().orElse(0);
                double last = perDay.lastEntry().getValue().stream().mapToInt(Integer::intValue).average().orElse(0);
                double delta = last - first;
                if (delta > 0) progress.add(new HonorRow(st, delta, "+" + Math.round(delta) + " điểm"));
            }
        }
        score.sort(Comparator.comparingDouble(HonorRow::value).reversed().thenComparing(r -> r.st().getName()));
        time.sort(Comparator.comparingDouble(HonorRow::value).reversed().thenComparing(r -> r.st().getName()));
        speed.sort(Comparator.comparingDouble(HonorRow::value).thenComparing(r -> r.st().getName()));
        progress.sort(Comparator.comparingDouble(HonorRow::value).reversed().thenComparing(r -> r.st().getName()));
        return List.of(
                honorBoard("score", "Điểm số", "Điểm trung bình cao nhất", score, currentStudentId),
                honorBoard("time", "Thời gian làm bài", "Luyện tập nhiều phút nhất", time, currentStudentId),
                honorBoard("speed", "Tốc độ", "Làm nhanh nhất mà vẫn đạt từ " + SPEED_MIN_AVG_SCORE + " điểm", speed, currentStudentId),
                honorBoard("progress", "Tiến bộ", "Điểm ngày gần nhất tăng nhiều nhất so với ngày đầu", progress, currentStudentId));
    }

    private record HonorRow(StudentEntity st, double value, String display) {}

    private HonorBoardDto honorBoard(String key, String title, String subtitle, List<HonorRow> rows, UUID currentStudentId) {
        List<HonorEntryDto> top = new ArrayList<>();
        for (int i = 0; i < rows.size() && i < HONOR_TOP; i++) {
            top.add(honorEntry(rows.get(i), i + 1, currentStudentId));
        }
        return new HonorBoardDto(key, title, subtitle, top);
    }

    private HonorEntryDto honorEntry(HonorRow r, int rank, UUID currentStudentId) {
        StudentEntity st = r.st();
        return new HonorEntryDto(st.getId(), st.getName(), st.getAvatar(), st.getColor(), rank, r.value(), r.display(),
                currentStudentId != null && currentStudentId.equals(st.getId()));
    }

    private static String formatMinutes(long ms) {
        long min = Math.round(ms / 60000.0);
        if (min >= 60) return (min / 60) + " giờ " + (min % 60) + " phút";
        return min + " phút";
    }

    private static String formatSeconds(double ms) {
        long sec = Math.round(ms / 1000.0);
        return sec >= 60 ? (sec / 60) + "p " + (sec % 60) + "s" : sec + "s";
    }

    private String normalizeRange(String range) {
        if ("month".equalsIgnoreCase(range)) return "month";
        if ("all".equalsIgnoreCase(range)) return "all";
        return "week";
    }

    private LocalDate computeRangeStart(String normRange, LocalDate anchor, LocalDate weekStart, List<SubmissionEntity> subs) {
        if ("month".equals(normRange)) return anchor.withDayOfMonth(1);
        if ("all".equals(normRange)) {
            return subs.stream().map(s -> DateTimeUtils.toLocalDateVn(s.getSubmittedAt()))
                    .min(Comparator.naturalOrder()).orElse(anchor);
        }
        return weekStart;
    }

    private LocalDate computeRangeEnd(String normRange, LocalDate anchor, LocalDate weekEnd) {
        if ("month".equals(normRange)) return anchor.withDayOfMonth(anchor.lengthOfMonth());
        if ("all".equals(normRange)) return DateTimeUtils.todayVn();
        return weekEnd;
    }

    private List<SubmissionEntity> filterByDate(List<SubmissionEntity> subs, LocalDate start, LocalDate end) {
        return subs.stream().filter(s -> {
            LocalDate d = DateTimeUtils.toLocalDateVn(s.getSubmittedAt());
            return !d.isBefore(start) && !d.isAfter(end);
        }).toList();
    }

    private int resolveDenomAssignments(String normRange, LocalDate start, LocalDate end, List<AssignmentEntity> visibleMain) {
        if ("all".equals(normRange)) return Math.max(1, visibleMain.size());
        int inRange = (int) visibleMain.stream().filter(a -> {
            LocalDate d = DateTimeUtils.toLocalDateVn(a.getCreatedAt());
            return !d.isBefore(start) && !d.isAfter(end);
        }).count();
        return inRange > 0 ? inRange : Math.max(1, visibleMain.size());
    }

    private List<PlayerDraft> buildPlayerDrafts(List<StudentEntity> activeStudents, List<SubmissionEntity> inRangeSubs) {
        Map<UUID, List<SubmissionEntity>> subsByStudent = new HashMap<>();
        for (SubmissionEntity s : inRangeSubs) {
            subsByStudent.computeIfAbsent(s.getStudent().getId(), k -> new ArrayList<>()).add(s);
        }
        List<PlayerDraft> drafts = new ArrayList<>(activeStudents.size());
        for (StudentEntity st : activeStudents) {
            List<SubmissionEntity> list = subsByStudent.getOrDefault(st.getId(), List.of()).stream()
                    .sorted(Comparator.comparing(SubmissionEntity::getSubmittedAt)).toList();
            int count = list.size();
            int totalScore = list.stream().mapToInt(SubmissionEntity::getScore).sum();
            double avgRaw = count > 0 ? (double) totalScore / count : 0.0;
            int completed = (int) list.stream().map(s -> s.getAssignment().getId()).distinct().count();
            int avgDur = count > 0 ? (int) Math.round(list.stream().mapToInt(SubmissionEntity::getDurationMs).average().orElse(0.0)) : 0;
            int initial = count > 0 ? list.get(0).getScore() : 0;
            int latest = count > 0 ? list.get(count - 1).getScore() : 0;
            drafts.add(new PlayerDraft(st, totalScore, (int) Math.round(avgRaw), avgRaw,
                    completed, count, avgDur, totalScore, initial, latest, latest - initial));
        }
        return drafts;
    }

    private List<ClassLeaderboardPlayerDto> rankPlayers(List<PlayerDraft> drafts, int denomAssignments, UUID currentStudentId) {
        int maxWeekly = Math.max(100, drafts.stream().mapToInt(PlayerDraft::weeklyScore).max().orElse(0));
        int maxSubCount = Math.max(1, drafts.stream().mapToInt(PlayerDraft::submissionCount).max().orElse(0));
        int fastestMs = drafts.stream().mapToInt(PlayerDraft::avgDurationMs).filter(d -> d > 0).min().orElse(0);

        record RankedItem(PlayerDraft d, ClassRadarAxesDto axes, int composite) {}
        List<RankedItem> items = new ArrayList<>(drafts.size());
        for (PlayerDraft d : drafts) {
            int wAxis = clamp100(d.weeklyScore() * 100.0 / maxWeekly);
            int aAxis = clamp100(d.avgScoreRaw());
            int cAxis = clamp100(d.completedAssignments() * 100.0 / denomAssignments);
            int sAxis = (d.avgDurationMs() > 0 && fastestMs > 0) ? clamp100(fastestMs * 100.0 / d.avgDurationMs()) : 0;
            int kAxis = clamp100(d.submissionCount() * 100.0 / maxSubCount);
            int comp = (int) Math.round(wAxis * 0.35 + aAxis * 0.25 + cAxis * 0.20 + sAxis * 0.10 + kAxis * 0.10);
            items.add(new RankedItem(d, new ClassRadarAxesDto(wAxis, aAxis, cAxis, sAxis, kAxis), comp));
        }
        items.sort(Comparator
                .comparingInt((RankedItem r) -> r.d().weeklyScore()).reversed()
                .thenComparing(Comparator.comparingInt((RankedItem r) -> r.d().avgScore()).reversed())
                .thenComparing(Comparator.comparingInt(RankedItem::composite).reversed())
                .thenComparing(r -> r.d().student().getName()));

        List<ClassLeaderboardPlayerDto> result = new ArrayList<>(items.size());
        for (int i = 0; i < items.size(); i++) {
            RankedItem r = items.get(i);
            PlayerDraft d = r.d();
            StudentEntity st = d.student();
            boolean isKing = i == 0 && (d.weeklyScore() > 0 || d.avgScore() > 0 || d.submissionCount() > 0);
            boolean isSelf = currentStudentId != null && currentStudentId.equals(st.getId());
            result.add(new ClassLeaderboardPlayerDto(
                    st.getId(), st.getName(), st.getAvatar(), st.getColor(), i + 1,
                    d.weeklyScore(), d.avgScore(), d.completedAssignments(), d.submissionCount(),
                    d.avgDurationMs(), r.composite(), d.totalScore(), d.initialScore(),
                    d.latestScore(), d.improvement(), isKing, isSelf, r.axes()));
        }
        return result;
    }

    private ClassRadarAxesDto computeClassAverageAxes(List<ClassLeaderboardPlayerDto> players) {
        List<ClassLeaderboardPlayerDto> contributors = players.stream().filter(p -> p.submissionCount() > 0).toList();
        if (contributors.isEmpty()) return new ClassRadarAxesDto(0, 0, 0, 0, 0);
        double n = contributors.size();
        int w = (int) Math.round(contributors.stream().mapToInt(p -> p.axes().weeklyScore()).sum() / n);
        int a = (int) Math.round(contributors.stream().mapToInt(p -> p.axes().avgScore()).sum() / n);
        int c = (int) Math.round(contributors.stream().mapToInt(p -> p.axes().completionRate()).sum() / n);
        int s = (int) Math.round(contributors.stream().mapToInt(p -> p.axes().speedScore()).sum() / n);
        int k = (int) Math.round(contributors.stream().mapToInt(p -> p.axes().consistency()).sum() / n);
        return new ClassRadarAxesDto(w, a, c, s, k);
    }

    private ClassOverviewDto buildClassOverview(
            int totalStudents, List<SubmissionEntity> inRangeSubs,
            List<SubmissionEntity> inWeekSubs, List<ClassLeaderboardPlayerDto> players) {
        int activeWeek = (int) inWeekSubs.stream().map(s -> s.getStudent().getId()).distinct().count();
        double avgScore = inRangeSubs.isEmpty() ? 0.0
                : Math.round(inRangeSubs.stream().mapToInt(SubmissionEntity::getScore).average().orElse(0.0) * 10.0) / 10.0;
        double compRate = players.isEmpty() ? 0.0
                : Math.round(players.stream().mapToInt(p -> p.axes().completionRate()).average().orElse(0.0) * 10.0) / 10.0;
        return new ClassOverviewDto(activeWeek, totalStudents, avgScore, compRate, inRangeSubs.size());
    }

    private List<ClassDailyBarDto> buildWeeklyDailyBars(LocalDate weekStart, List<SubmissionEntity> inWeekSubs) {
        String[] labels = {"T2", "T3", "T4", "T5", "T6", "T7", "CN"};
        List<ClassDailyBarDto> bars = new ArrayList<>(7);
        for (int i = 0; i < 7; i++) {
            LocalDate day = weekStart.plusDays(i);
            List<SubmissionEntity> daySubs = inWeekSubs.stream()
                    .filter(s -> DateTimeUtils.toLocalDateVn(s.getSubmittedAt()).equals(day)).toList();
            int total = daySubs.stream().mapToInt(SubmissionEntity::getScore).sum();
            double avg = daySubs.isEmpty() ? 0.0 : Math.round((total * 10.0) / daySubs.size()) / 10.0;
            bars.add(new ClassDailyBarDto(day, labels[i], daySubs.size(), avg, total));
        }
        return bars;
    }

    private ClassRankChallengeDto buildChallenge(List<ClassLeaderboardPlayerDto> players, ClassLeaderboardPlayerDto current) {
        if (current == null || current.rank() <= 1 || current.rank() - 2 >= players.size()) return null;
        ClassLeaderboardPlayerDto above = players.get(current.rank() - 2);
        int pointsNeeded = Math.max(1, above.weeklyScore() - current.weeklyScore() + 1);
        return new ClassRankChallengeDto(
                above.studentId(), above.studentName(), above.avatar(), pointsNeeded,
                "weeklyScore", "Vượt " + above.studentName() + " lên hạng #" + above.rank());
    }

    private int clamp100(double v) {
        if (!Double.isFinite(v)) return 0;
        return (int) Math.max(0, Math.min(100, Math.round(v)));
    }

    private PeerEncouragementDto toEncouragementDto(PeerEncouragementEntity e) {
        return new PeerEncouragementDto(
                e.getId(),
                e.getFromStudent().getId(),
                e.getFromStudent().getName(),
                e.getToStudent().getId(),
                e.getToStudent().getName(),
                e.getAssignment() != null ? e.getAssignment().getId() : null,
                e.getType(),
                e.getCreatedAt()
        );
    }
}
