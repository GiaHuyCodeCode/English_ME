package com.englishtracker.service;

import com.englishtracker.config.AppLanguage;
import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.AssignmentDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.GhostPaceConfigEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.GhostPaceConfigRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabCardRepository;
import com.englishtracker.repository.VocabProgressRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class AssignmentService {
    private static final Logger log = LoggerFactory.getLogger(AssignmentService.class);
    private static final int[] SR_MILESTONE_DAYS = {1, 3, 10, 24, 54};
    private static final DateTimeFormatter DDMM = DateTimeFormatter.ofPattern("dd/MM");
    /**
     * Scheduled assignments only become due at day granularity (VN time), so re-scanning the whole
     * table and taking the global catalog advisory lock on EVERY read serialized all page loads.
     * Re-check at most once per interval, immediately after a day change, or after any write.
     */
    private static final long UNHIDE_CHECK_INTERVAL_MS = 60_000;
    private final AtomicLong lastUnhideCheckAt = new AtomicLong(0);
    private volatile LocalDate lastUnhideCheckDay;
    /** Auto Spaced Repetition: published at most once per VN day, or again right after a catalog write. */
    private volatile LocalDate lastAutoSrDay;
    private volatile boolean autoSrStale = true;

    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final StudentRepository studentRepository;
    private final VocabCardRepository vocabCardRepository;
    private final VocabProgressRepository vocabProgressRepository;
    private final VocabularyService vocabularyService;
    private final VocabularySessionService vocabularySessionService;
    private final GhostPaceConfigRepository classSettings;
    private final TransactionTemplate autoSrTx;
    private final AppLanguage language;

    public AssignmentService(
            AssignmentRepository assignmentRepository,
            SubmissionRepository submissionRepository,
            StudentRepository studentRepository,
            VocabCardRepository vocabCardRepository,
            VocabProgressRepository vocabProgressRepository,
            VocabularyService vocabularyService,
            VocabularySessionService vocabularySessionService,
            GhostPaceConfigRepository classSettings,
            PlatformTransactionManager transactionManager,
            AppLanguage language
    ) {
        this.language = language;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.studentRepository = studentRepository;
        this.vocabCardRepository = vocabCardRepository;
        this.vocabProgressRepository = vocabProgressRepository;
        this.vocabularyService = vocabularyService;
        this.vocabularySessionService = vocabularySessionService;
        this.classSettings = classSettings;
        // Auto publishing runs in its own transaction: a failure there must never break the page read around it.
        this.autoSrTx = new TransactionTemplate(transactionManager);
        this.autoSrTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    private CatchupService catchup;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    void setCatchup(CatchupService catchup) { this.catchup = catchup; }

    /** What a student's bootstrap carries: the lessons plus their open catch-up lessons (personal SRS mode). */
    public record StudentAssignmentList(List<AssignmentDto> assignments, CatchupService.CatchupState catchup) {}

    /**
     * Class mode: the list as always. Personal mode: the class's generated daily reviews are hidden (each student
     * reviews on their own schedule) and the student's catch-up lessons are topped up and returned.
     */
    @Transactional
    public StudentAssignmentList listAssignmentsForStudent(UUID studentId) {
        List<AssignmentDto> all = listAssignments(false, null, null, null);
        if (catchup == null || !catchup.isPersonal(studentId)) {
            return new StudentAssignmentList(all, CatchupService.CatchupState.empty());
        }
        List<AssignmentDto> lessons = all.stream()
                .filter(a -> !("repetition".equals(a.type()) && a.id().matches("daily-review-\\d{4}-\\d{2}-\\d{2}")))
                .toList();
        List<AssignmentEntity> visible = assignmentRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(a -> !a.isHidden() && !isFutureCreated(a))
                .toList();
        return new StudentAssignmentList(lessons, catchup.stateFor(studentId, visible));
    }

    public static boolean isFutureCreated(AssignmentEntity a) {
        return a != null && DateTimeUtils.toLocalDateVn(a.getCreatedAt()).isAfter(DateTimeUtils.todayVn());
    }

    @Transactional
    public List<AssignmentDto> listAssignments(boolean includeHidden, String type, String skill, String dateFilter) {
        autoUnhideScheduledAssignmentsIfDue();
        List<AssignmentEntity> all = assignmentRepository.findAllByOrderByCreatedAtDesc();
        return all.stream()
                .filter(a -> includeHidden || (!a.isHidden() && !isFutureCreated(a)))
                .filter(a -> type == null || type.isBlank() || type.equalsIgnoreCase(a.getType()))
                .filter(a -> skill == null || skill.isBlank() || skill.equalsIgnoreCase(a.getSkill()))
                .filter(a -> dateFilter == null || dateFilter.isBlank() || dateFilter.equals(DateTimeUtils.toLocalDateString(a.getCreatedAt())))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public AssignmentDto getById(String id, boolean includeHidden) {
        autoUnhideScheduledAssignmentsIfDue();
        AssignmentEntity a = assignmentRepository.findById(id.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập."));
        if (!includeHidden && (a.isHidden() || isFutureCreated(a))) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Bài tập không tồn tại, đang ẩn hoặc chưa đến ngày mở.");
        }
        return toDto(a);
    }

    @Transactional
    public CreateAssignmentResponse create(AssignmentUpsertRequest req) {
        markUnhideCheckStale();
        vocabularyService.lockCatalog();
        validatePayload(req);
        AssignmentEntity entity = new AssignmentEntity();
        if (req.id() != null && !req.id().isBlank()) {
            entity.setId(req.id().trim());
        } else {
            entity.setId(UUID.randomUUID().toString());
        }
        if (entity.getId().startsWith("daily-review-") || assignmentRepository.existsById(entity.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "ASSIGNMENT_ID_IN_USE", "Assignment ID is reserved or already in use.");
        }
        applyRequestFields(entity, req, true);
        entity = assignmentRepository.save(entity);

        if (isVocabularySource(entity)) {
            Map<UUID, Set<UUID>> affected = new HashMap<>();
            vocabularyService.replaceAssignmentSources(entity.getId(), List.of(), entity.getVocabCards(),
                    entity.getCreatedAt(), affected, new HashMap<>());
            refreshPublishedSr(reviewIds(entity), affected);
            vocabularyService.rebuildAffected(affected);
        }

        AssignmentDto generatedRewrite = null;
        boolean shouldCreateRewrite = "vocab_context".equals(entity.getType())
                && Boolean.TRUE.equals(req.autoCreateRewrite())
                && entity.getKeywords() != null
                && !entity.getKeywords().isEmpty();

        if (shouldCreateRewrite) {
            AssignmentEntity rw = new AssignmentEntity();
            rw.setId(UUID.randomUUID().toString());
            rw.setTitle("Viết đoạn văn: " + entity.getTitle());
            rw.setType("rewrite_vocab");
            rw.setSkill("Writing");
            rw.setPassage("Viết một đoạn văn ngắn bằng " + language.vietnamese + ", có dùng các từ dưới đây.");
            rw.setKeywords(new ArrayList<>(entity.getKeywords()));
            rw.setDueDate(entity.getDueDate());
            rw.setHidden(entity.isHidden());
            rw.setScheduled(entity.isScheduled());
            rw.setCreatedAt(entity.getCreatedAt());
            rw = assignmentRepository.save(rw);
            generatedRewrite = toDto(rw);
        }

        AssignmentDto generatedShadowing = null;
        boolean shouldCreateShadowing = "dictation".equals(entity.getType())
                && Boolean.TRUE.equals(req.createShadowing())
                && entity.getSentences() != null
                && !entity.getSentences().isEmpty();

        if (shouldCreateShadowing) {
            AssignmentEntity sh = new AssignmentEntity();
            sh.setId(UUID.randomUUID().toString());
            String baseTitle = entity.getTitle();
            sh.setTitle(baseTitle.startsWith("D") ? "S" + baseTitle.substring(1) : "Shadowing: " + baseTitle);
            sh.setType("shadowing");
            sh.setSkill("Speaking");
            sh.setSentences(new ArrayList<>(entity.getSentences()));
            sh.setPassage(entity.getPassage());
            sh.setSourceDictationId(entity.getId());
            sh.setHidden(entity.isHidden());
            sh.setScheduled(entity.isScheduled());
            sh.setCreatedAt(entity.getCreatedAt());
            sh = assignmentRepository.save(sh);
            generatedShadowing = toDto(sh);
        }

        return new CreateAssignmentResponse(toDto(entity), generatedRewrite, generatedShadowing);
    }

    @Transactional
    public AssignmentDto update(String id, AssignmentUpsertRequest req) {
        markUnhideCheckStale();
        vocabularyService.lockCatalog();
        AssignmentEntity existing = assignmentRepository.findById(id.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập."));

        AssignmentUpsertRequest merged = new AssignmentUpsertRequest(
                existing.getId(),
                req.title() != null ? req.title() : existing.getTitle(),
                req.type() != null ? req.type() : existing.getType(),
                req.skill() != null ? req.skill() : existing.getSkill(),
                req.passage() != null ? req.passage() : existing.getPassage(),
                req.keywords() != null ? req.keywords() : existing.getKeywords(),
                req.questions() != null ? req.questions() : existing.getQuestions(),
                req.vocabCards() != null ? req.vocabCards() : existing.getVocabCards(),
                req.sentences() != null ? req.sentences() : existing.getSentences(),
                req.imageUrl() != null ? req.imageUrl() : existing.getImageUrl(),
                req.pdfUrl() != null ? req.pdfUrl() : existing.getPdfUrl(),
                req.pdfMode() != null ? req.pdfMode() : existing.getPdfMode(),
                req.allowHints() != null ? req.allowHints() : existing.isAllowHints(),
                req.isHidden() != null ? req.isHidden() : existing.isHidden(),
                req.isScheduled() != null ? req.isScheduled() : existing.isScheduled(),
                req.sourceDictationId() != null ? req.sourceDictationId() : existing.getSourceDictationId(),
                req.linkedAssignmentId() != null ? req.linkedAssignmentId() : existing.getLinkedAssignmentId(),
                req.createdAt(),
                false,
                false,
                req.dueDate(),
                req.clearDueDate()
        );

        validatePayload(merged);
        if (isGeneratedReview(existing) && (req.vocabCards() != null || req.type() != null || req.createdAt() != null)) {
            throw new ApiException(HttpStatus.CONFLICT, "GENERATED_REVIEW", "Publish the review schedule to change a generated review deck.");
        }
        boolean wasVocab = VocabularySessionService.isVocabulary(existing);
        List<Map<String, Object>> previousDeck = existing.getVocabCards();
        List<Map<String, Object>> previous = isVocabularySource(existing) ? previousDeck : List.of();
        Set<String> reviewIds = reviewIds(existing);
        applyRequestFields(existing, merged, false);
        existing = assignmentRepository.save(existing);

        Map<UUID, Set<UUID>> affected = new HashMap<>();
        boolean isVocab = VocabularySessionService.isVocabulary(existing);
        if (wasVocab && (!isVocab || !Objects.equals(previousDeck, existing.getVocabCards()))) {
            vocabularyService.invalidateAssignment(existing.getId(), false, previousDeck,
                    isVocab ? existing.getVocabCards() : List.of(), affected);
        }
        if (isVocabularySource(existing) || !previous.isEmpty()) {
            vocabularyService.replaceAssignmentSources(existing.getId(), previous,
                    isVocabularySource(existing) ? existing.getVocabCards() : List.of(),
                    existing.getCreatedAt(), affected, new HashMap<>());
            vocabCardRepository.flush();
            reviewIds.addAll(reviewIds(existing));
            refreshPublishedSr(reviewIds, affected);
        }
        if (wasVocab || isVocab) {
            vocabularySessionService.syncPublishedAssignment(existing);
        }
        vocabularyService.rebuildAffected(affected);
        return toDto(existing);
    }

    @Transactional
    public Map<String, Integer> delete(String id) {
        vocabularyService.lockCatalog();
        String cleanId = id.trim();
        AssignmentEntity existing = assignmentRepository.findById(cleanId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập để xóa."));

        Map<String, Integer> counts = new HashMap<>(Map.of("deletedCards", 0, "retainedCards", 0, "changedReviews", 0));
        Map<UUID, Set<UUID>> affected = new HashMap<>();
        Set<String> reviewIds = reviewIds(existing);
        if (VocabularySessionService.isVocabulary(existing)) {
            vocabularyService.invalidateAssignment(cleanId, true, existing.getVocabCards(), List.of(), affected);
        }
        if (isVocabularySource(existing)) {
            vocabularyService.replaceAssignmentSources(cleanId, existing.getVocabCards(), List.of(),
                    existing.getCreatedAt(), affected, counts);
        }
        submissionRepository.deleteByAssignmentId("shadowing_" + cleanId);
        assignmentRepository.delete(existing);
        assignmentRepository.flush();
        counts.put("changedReviews", refreshPublishedSr(reviewIds, affected));
        vocabularyService.rebuildAffected(affected);
        return counts;
    }

    static boolean isVocabularySource(AssignmentEntity assignment) {
        return VocabularySessionService.isVocabulary(assignment) && !assignment.getId().startsWith("daily-review-");
    }

    private boolean isGeneratedReview(AssignmentEntity assignment) {
        return "repetition".equals(assignment.getType()) && assignment.getId().matches("daily-review-\\d{4}-\\d{2}-\\d{2}");
    }

    private Set<String> reviewIds(AssignmentEntity source) {
        Set<String> ids = new HashSet<>();
        if (isVocabularySource(source) && "vocabulary".equals(source.getType())) {
            LocalDate date = DateTimeUtils.toLocalDateVn(source.getCreatedAt());
            for (int days : SR_MILESTONE_DAYS) ids.add("daily-review-" + date.plusDays(days));
        }
        return ids;
    }

    int refreshPublishedSr(Set<String> ids, Map<UUID, Set<UUID>> affected) {
        if (ids.isEmpty()) return 0;
        assignmentRepository.flush();
        int changed = 0;
        for (SrPreviewItem item : previewSr().items()) {
            if (!ids.contains(item.id()) || !Set.of("UPDATE", "DELETE").contains(item.action())) continue;
            AssignmentEntity existing = assignmentRepository.findById(item.id()).orElseThrow();
            if (isGeneratedReview(existing)) {
                applyGeneratedReview(existing, item, affected);
                changed++;
            }
        }
        return changed;
    }

    private void applyGeneratedReview(AssignmentEntity existing, SrPreviewItem item, Map<UUID, Set<UUID>> affected) {
        if ("DELETE".equals(item.action())) {
            boolean hasHistory = submissionRepository.findByAssignmentIdWithRefs(existing.getId()).stream()
                    .anyMatch(sub -> !sub.isTeacherSynced());
            vocabularyService.invalidateAssignment(existing.getId(), !hasHistory, existing.getVocabCards(), List.of(), affected);
            if (hasHistory) {
                existing.setVocabCards(List.of());
                existing.setHidden(true);
                existing.setScheduled(false);
                assignmentRepository.save(existing);
            } else {
                assignmentRepository.delete(existing);
            }
            return;
        }
        if (existing.getId() != null && !Objects.equals(existing.getVocabCards(), item.vocabCards())) {
            vocabularyService.invalidateAssignment(existing.getId(), false, existing.getVocabCards(), item.vocabCards(), affected);
        }
        existing.setId(item.id());
        existing.setTitle(item.title());
        existing.setType("repetition");
        existing.setSkill("Repetition");
        existing.setVocabCards(item.vocabCards());
        existing.setPassage(item.sourcesSummary());
        existing.setSrReviewDate(item.targetDate());
        existing.setCreatedAt(DateTimeUtils.atVn0500(item.targetDate()));
        boolean future = item.targetDate().isAfter(DateTimeUtils.todayVn());
        existing.setHidden(future);
        existing.setScheduled(future);
        assignmentRepository.save(existing);
    }

    void markUnhideCheckStale() {
        lastUnhideCheckAt.set(0);
        autoSrStale = true;
    }

    /** The teacher just turned auto SR on: publish today's due reviews on the next read. */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    void onAutoSrSettingChanged(GamificationService.AutoSrSettingChanged event) {
        markUnhideCheckStale();
    }

    /**
     * Reviews the auto SR switch publishes by itself: new or changed review days whose planned date has
     * come (today or earlier) but not before the day the switch was turned on.
     */
    static List<SrPreviewItem> dueForAutoPublish(List<SrPreviewItem> items, LocalDate today, LocalDate since) {
        return items.stream()
                .filter(item -> "NEW".equals(item.action()) || "UPDATE".equals(item.action()))
                .filter(item -> !item.targetDate().isAfter(today))
                .filter(item -> since == null || !item.targetDate().isBefore(since))
                .toList();
    }

    /** Runs before the read's own transaction takes the catalog lock (REQUIRES_NEW would otherwise wait on it). */
    private void autoPublishSrIfDue(LocalDate today) {
        if (!autoSrStale && today.equals(lastAutoSrDay)) return;
        autoSrStale = false;
        lastAutoSrDay = today;
        try {
            Integer published = autoSrTx.execute(status -> {
                GhostPaceConfigEntity cfg = classSettings.findById((short) 1).orElse(null);
                if (cfg == null || !cfg.isAutoSrEnabled()) return 0;
                vocabularyService.lockCatalog();
                List<SrPreviewItem> due = dueForAutoPublish(previewSr().items(), today, cfg.getAutoSrSince());
                if (due.isEmpty()) return 0;
                return publishItems(due, new ArrayList<>());
            });
            if (published != null && published > 0) log.info("Auto SR published {} review(s) for {}", published, today);
        } catch (RuntimeException e) {
            autoSrStale = true; // retry on a later read
            log.warn("Auto SR publish failed: {}", e.getMessage());
        }
    }

    /** Cheap gate in front of {@link #autoUnhideScheduledAssignments()} for hot read paths. */
    void autoUnhideScheduledAssignmentsIfDue() {
        long now = System.currentTimeMillis();
        LocalDate today = DateTimeUtils.todayVn();
        long last = lastUnhideCheckAt.get();
        if (today.equals(lastUnhideCheckDay) && now - last < UNHIDE_CHECK_INTERVAL_MS) return;
        // Only one concurrent request performs the scan; the others read without waiting on the lock.
        if (!lastUnhideCheckAt.compareAndSet(last, now)) return;
        lastUnhideCheckDay = today;
        autoPublishSrIfDue(today);
        autoUnhideScheduledAssignments();
    }

    @Transactional
    public void autoUnhideScheduledAssignments() {
        vocabularyService.lockCatalog();
        LocalDate today = DateTimeUtils.todayVn();
        List<AssignmentEntity> all = assignmentRepository.findAll();
        List<AssignmentEntity> toUpdate = new ArrayList<>();
        for (AssignmentEntity a : all) {
            if (!a.isHidden() || (isGeneratedReview(a) && a.getVocabCards().isEmpty())) continue;
            boolean isSr = "repetition".equals(a.getType()) || a.getId().startsWith("daily-review-");
            if (!a.isScheduled() && !isSr) continue;

            LocalDate targetDate = a.getSrReviewDate() != null
                    ? a.getSrReviewDate()
                    : DateTimeUtils.toLocalDateVn(a.getCreatedAt());

            if (!targetDate.isAfter(today)) {
                a.setHidden(false);
                a.setScheduled(false);
                toUpdate.add(a);
            }
        }
        if (!toUpdate.isEmpty()) {
            assignmentRepository.saveAll(toUpdate);
        }
    }

    @Transactional(readOnly = true)
    public SrPreviewResponse previewSr() {
        List<AssignmentEntity> vocabAssigns = assignmentRepository.findByTypeOrderByCreatedAtDesc("vocabulary");
        Map<LocalDate, List<AssignmentEntity>> sourceByTargetDate = new TreeMap<>();

        for (AssignmentEntity a : vocabAssigns) {
            if (!isVocabularySource(a) || a.isHidden() || a.getVocabCards() == null || a.getVocabCards().isEmpty()) continue;
            LocalDate baseDate = DateTimeUtils.toLocalDateVn(a.getCreatedAt());
            for (int i = 0; i < SR_MILESTONE_DAYS.length; i++) {
                LocalDate targetDate = baseDate.plusDays(SR_MILESTONE_DAYS[i]);
                sourceByTargetDate.computeIfAbsent(targetDate, k -> new ArrayList<>()).add(a);
            }
        }

        List<SrPreviewItem> items = new ArrayList<>();
        int newCount = 0;
        int updateCount = 0;
        int unchangedCount = 0;
        int deleteCount = 0;
        Set<String> desiredIds = new HashSet<>();

        for (Map.Entry<LocalDate, List<AssignmentEntity>> entry : sourceByTargetDate.entrySet()) {
            LocalDate targetDate = entry.getKey();
            String srId = "daily-review-" + targetDate;
            List<Map<String, Object>> mergedCards = new ArrayList<>();
            Set<String> seenWords = new HashSet<>();
            List<String> titleParts = new ArrayList<>();
            int maxStage = 1;

            for (AssignmentEntity src : entry.getValue()) {
                long diff = ChronoUnit.DAYS.between(DateTimeUtils.toLocalDateVn(src.getCreatedAt()), targetDate);
                int stage = stageForDiff((int) diff);
                maxStage = Math.max(maxStage, stage);
                titleParts.add(src.getTitle() + "(S" + stage + ")");
                vocabularyService.cardsByWord(src.getVocabCards()).forEach((word, card) -> {
                    if (seenWords.add(word)) mergedCards.add(card);
                });
            }

            if (mergedCards.isEmpty()) continue;
            desiredIds.add(srId);
            String title = "SR-" + targetDate.format(DDMM) + "_" + String.join(" + ", titleParts);
            Optional<AssignmentEntity> existingOpt = assignmentRepository.findById(srId);
            String action;
            if (existingOpt.isEmpty()) {
                action = "NEW";
                newCount++;
            } else {
                AssignmentEntity existing = existingOpt.get();
                if (!Objects.equals(existing.getVocabCards(), mergedCards) || !existing.getTitle().equals(title)) {
                    action = "UPDATE";
                    updateCount++;
                } else {
                    action = "UNCHANGED";
                    unchangedCount++;
                }
            }

            items.add(new SrPreviewItem(
                    srId,
                    title,
                    targetDate,
                    maxStage,
                    action,
                    mergedCards.size(),
                    mergedCards,
                    String.join(", ", titleParts)
            ));
        }

        for (AssignmentEntity existing : assignmentRepository.findByTypeOrderByCreatedAtDesc("repetition")) {
            if (!isGeneratedReview(existing) || existing.getVocabCards().isEmpty() || desiredIds.contains(existing.getId())) continue;
            items.add(new SrPreviewItem(existing.getId(), existing.getTitle(), existing.getSrReviewDate() != null ? existing.getSrReviewDate() : DateTimeUtils.toLocalDateVn(existing.getCreatedAt()),
                    1, "DELETE", 0, List.of(), ""));
            deleteCount++;
        }
        return new SrPreviewResponse(items, newCount, updateCount, deleteCount, unchangedCount);
    }

    @Transactional
    public SrPublishResponse publishSr(List<String> selectedIds) {
        if (selectedIds == null || selectedIds.isEmpty()) {
            return new SrPublishResponse(0, List.of());
        }
        vocabularyService.lockCatalog();
        Set<String> selected = new HashSet<>(selectedIds);
        List<SrPreviewItem> chosen = previewSr().items().stream()
                .filter(item -> selected.contains(item.id()) && !"UNCHANGED".equals(item.action()))
                .toList();
        List<AssignmentDto> published = new ArrayList<>();
        int changed = publishItems(chosen, published);
        return new SrPublishResponse(changed, published);
    }

    /** Writes the given review days (catalog lock already held). Returns how many changed. */
    private int publishItems(List<SrPreviewItem> items, List<AssignmentDto> published) {
        Map<UUID, Set<UUID>> affected = new HashMap<>();
        int changed = 0;
        for (SrPreviewItem item : items) {
            AssignmentEntity entity = assignmentRepository.findById(item.id()).orElseGet(AssignmentEntity::new);
            if (entity.getId() != null && !isGeneratedReview(entity)) {
                throw new ApiException(HttpStatus.CONFLICT, "ASSIGNMENT_ID_IN_USE", "A review assignment ID is already in use.");
            }
            applyGeneratedReview(entity, item, affected);
            if (!"DELETE".equals(item.action())) published.add(toDto(entity));
            changed++;
        }
        vocabularyService.rebuildAffected(affected);
        return changed;
    }

    @Transactional
    public SyncPhaseResponse syncPhase(String assignmentId, SyncPhaseRequest req) {
        vocabularyService.lockCatalog();
        AssignmentEntity assignment = assignmentRepository.findById(assignmentId.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài tập."));
        List<Map<String, Object>> cards = assignment.getVocabCards();
        if (cards == null || cards.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Bài tập không có thẻ từ vựng để đồng bộ Phase.");
        }
        if (isGeneratedReview(assignment) && previewSr().items().stream().noneMatch(item ->
                item.id().equals(assignment.getId()) && Objects.equals(item.vocabCards(), cards))) {
            throw new ApiException(HttpStatus.CONFLICT, "REVIEW_OUTDATED", "Publish the current review schedule before syncing phase.");
        }
        if (isVocabularySource(assignment)) {
            vocabularyService.replaceAssignmentSources(assignment.getId(), List.of(), cards,
                    assignment.getCreatedAt(), new HashMap<>(), new HashMap<>());
            vocabCardRepository.flush();
        }

        int stage;
        if ("AUTO".equalsIgnoreCase(req.mode()) || req.targetStage() == null) {
            long daysPassed = Math.max(0, ChronoUnit.DAYS.between(DateTimeUtils.toLocalDateVn(assignment.getCreatedAt()), DateTimeUtils.todayVn()));
            stage = stageForDiff((int) daysPassed);
        } else {
            stage = Math.max(1, Math.min(5, req.targetStage()));
        }

        int interval = VocabularyService.STAGE_INTERVALS[stage - 1];
        Instant now = Instant.now();
        Instant nextReview = now.plus(interval, ChronoUnit.DAYS);

        List<StudentEntity> targets;
        if (req.studentId() != null && !"ALL_STUDENTS".equalsIgnoreCase(req.studentId())) {
            targets = List.of(studentRepository.findById(UUID.fromString(req.studentId()))
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên.")));
        } else if (req.studentName() != null && !"ALL_STUDENTS".equalsIgnoreCase(req.studentName())) {
            targets = List.of(studentRepository.findByNameIgnoreCase(req.studentName())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên.")));
        } else {
            targets = studentRepository.findAllByOrderByCreatedAtAsc();
        }

        int updatedProgress = 0;

        for (StudentEntity st : targets) {
            for (Map<String, Object> m : cards) {
                Object wObj = m.get("word");
                if (wObj == null) continue;
                Optional<VocabCardEntity> cardOpt = vocabCardRepository.findByWordIgnoreCase(String.valueOf(wObj).trim());
                if (cardOpt.isEmpty()) continue;
                VocabCardEntity card = cardOpt.get();

                VocabProgressEntity vp = vocabProgressRepository.findByStudentIdAndWordId(st.getId(), card.getId())
                        .orElseGet(() -> {
                            VocabProgressEntity p = new VocabProgressEntity();
                            p.setStudent(st);
                            p.setWord(card);
                            return p;
                        });
                vp.setStage((short) stage);
                vp.setIntervalDays(interval);
                vp.setRepetitions(stage > 1 ? stage : 0);
                vp.setLastReviewed(now);
                vp.setNextReviewDate(nextReview);
                vocabularyService.recordCheckpoint(vp, assignment.getId());
                vocabProgressRepository.save(vp);
                updatedProgress++;
            }
        }

        int createdSubs = 0;
        if (stage > 1) {
            for (StudentEntity st : targets) {
                Optional<SubmissionEntity> existingSub = submissionRepository.findByAssignmentIdAndStudentId(assignment.getId(), st.getId());
                if (existingSub.isEmpty()) {
                    SubmissionEntity sub = new SubmissionEntity();
                    sub.setAssignment(assignment);
                    sub.setStudent(st);
                    sub.setScore(100);
                    sub.setDurationMs(0);
                    sub.setTeacherSynced(true);
                    sub.setFeedback("Đồng bộ Phase " + stage + " bởi Giáo viên");
                    sub.setSubmittedAt(DateTimeUtils.atVn2359(DateTimeUtils.toLocalDateVn(assignment.getCreatedAt())));
                    sub.setDetails(Map.of("auto_submit", true, "isTeacherSynced", true, "syncedPhase", stage));
                    submissionRepository.save(sub);
                    createdSubs++;
                }
            }
        }

        return new SyncPhaseResponse(updatedProgress, createdSubs);
    }

    private int stageForDiff(int diff) {
        if (diff >= 54) return 5;
        if (diff >= 24) return 4;
        if (diff >= 10) return 3;
        if (diff >= 3) return 2;
        return 1;
    }

    private void applyRequestFields(AssignmentEntity entity, AssignmentUpsertRequest req, boolean isNew) {
        entity.setTitle(req.title().trim());
        entity.setType(req.type().trim());
        entity.setSkill(req.skill());
        entity.setPassage(req.passage());
        entity.setKeywords(req.keywords());
        entity.setQuestions(req.questions());
        entity.setVocabCards(VocabCardFormat.canonical(req.vocabCards()));
        entity.setSentences(req.sentences());
        entity.setImageUrl(req.imageUrl());
        entity.setPdfUrl(req.pdfUrl());
        entity.setPdfMode(req.pdfMode());
        entity.setAllowHints(req.allowHints() == null || req.allowHints());
        entity.setSourceDictationId(req.sourceDictationId());
        // Blank means "remove the link"; the column is a foreign key.
        entity.setLinkedAssignmentId(req.linkedAssignmentId() == null || req.linkedAssignmentId().isBlank() ? null : req.linkedAssignmentId());

        if (req.createdAt() != null && !req.createdAt().isBlank()) {
            entity.setCreatedAt(DateTimeUtils.parseCustomDate(req.createdAt()));
        } else if (isNew && entity.getCreatedAt() == null) {
            entity.setCreatedAt(Instant.now());
        }

        if (Boolean.TRUE.equals(req.clearDueDate())) {
            entity.setDueDate(null);
        } else if (req.dueDate() != null) {
            entity.setDueDate(req.dueDate().isBlank()
                    ? null
                    : DateTimeUtils.toLocalDateVn(DateTimeUtils.parseCustomDate(req.dueDate())));
        }

        LocalDate createdDate = DateTimeUtils.toLocalDateVn(entity.getCreatedAt());
        LocalDate today = DateTimeUtils.todayVn();
        boolean futureCreated = createdDate.isAfter(today);
        if (!isNew && futureCreated && Boolean.FALSE.equals(req.isHidden())) {
            throw new ApiException(HttpStatus.CONFLICT, "FUTURE_ASSIGNMENT_LOCKED",
                    "Không thể mở sớm bài tập có ngày tạo ở tương lai. Hãy đổi ngày tạo về hôm nay hoặc quá khứ trước.");
        }
        if (req.isHidden() != null) {
            entity.setHidden(req.isHidden());
            entity.setScheduled(req.isScheduled() != null ? req.isScheduled() : (futureCreated && req.isHidden()));
        } else if (isNew && futureCreated) {
            entity.setHidden(true);
            entity.setScheduled(true);
        } else if (req.isScheduled() != null) {
            entity.setScheduled(req.isScheduled());
        }

        if ("repetition".equals(entity.getType()) && entity.getId().startsWith("daily-review-")) {
            try {
                entity.setSrReviewDate(LocalDate.parse(entity.getId().replace("daily-review-", "")));
            } catch (Exception ignored) {}
        }
    }

    private static final Set<String> VALID_SKILLS = Set.of(
            "Vocab", "Grammar", "Reading", "Listening", "Writing", "Speaking", "Repetition"
    );

    public void validatePayload(AssignmentUpsertRequest req) {
        if (req == null || req.type() == null || req.type().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Thiếu loại bài tập (type).");
        }
        if (req.title() == null || req.title().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Thiếu tiêu đề bài tập.");
        }
        if (req.skill() != null && !req.skill().isBlank() && !VALID_SKILLS.contains(req.skill())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Nhóm kỹ năng (skill) không hợp lệ: " + req.skill());
        }
        boolean hasPassage = req.passage() != null && !req.passage().isBlank();
        boolean valid = switch (req.type()) {
            case "vocabulary" -> req.vocabCards() != null && !req.vocabCards().isEmpty();
            case "multiple_choice" -> req.questions() != null && !req.questions().isEmpty();
            case "vocab_context", "rewrite_vocab" -> req.keywords() != null && !req.keywords().isEmpty();
            case "dictation", "shadowing" -> (req.sentences() != null && !req.sentences().isEmpty()) || hasPassage;
            case "grammar" -> (req.pdfUrl() != null && !req.pdfUrl().isBlank()) || hasPassage;
            case "repetition" -> (req.vocabCards() != null && !req.vocabCards().isEmpty())
                    || (req.keywords() != null && !req.keywords().isEmpty())
                    || hasPassage;
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Loại bài tập không hợp lệ: " + req.type());
        };
        if (!valid) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR",
                    "Bài tập loại \"" + req.type() + "\" đang thiếu thành phần dữ liệu bắt buộc.");
        }
        if ("multiple_choice".equals(req.type())) GrammarLesson.validate(req.passage(), req.questions(), language);
    }

    @Transactional
    public ClassAssignmentProgressResponse getClassProgress() {
        autoUnhideScheduledAssignmentsIfDue();
        List<StudentEntity> activeStudents = studentRepository.findAllActiveOrderByCreatedAtAsc();
        int totalStudents = activeStudents.size();
        Set<UUID> activeStudentIds = new HashSet<>();
        for (StudentEntity st : activeStudents) {
            activeStudentIds.add(st.getId());
        }

        List<AssignmentEntity> visible = assignmentRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(a -> !a.isHidden() && !isFutureCreated(a))
                .toList();
        if (visible.isEmpty()) {
            return new ClassAssignmentProgressResponse(totalStudents, Map.of());
        }

        List<String> visibleIds = visible.stream().map(AssignmentEntity::getId).toList();
        Map<String, Map<UUID, CompletedStudentDto>> byAssignment = new LinkedHashMap<>();
        for (String id : visibleIds) {
            byAssignment.put(id, new LinkedHashMap<>());
        }
        for (SubmissionEntity sub : submissionRepository.findByAssignmentIdsWithRefs(visibleIds)) {
            if (sub.getDurationMs() <= 0 && !sub.isTeacherSynced()) continue;
            StudentEntity st = sub.getStudent();
            if (!activeStudentIds.contains(st.getId())) continue;
            Map<UUID, CompletedStudentDto> completed = byAssignment.get(sub.getAssignment().getId());
            if (completed != null) {
                completed.putIfAbsent(st.getId(), new CompletedStudentDto(
                        st.getId(), st.getName(), st.getAvatar(), st.getColor()));
            }
        }

        Map<String, AssignmentProgressDto> progressMap = new LinkedHashMap<>();
        for (AssignmentEntity a : visible) {
            List<CompletedStudentDto> list = List.copyOf(byAssignment.getOrDefault(a.getId(), Map.of()).values());
            progressMap.put(a.getId(), new AssignmentProgressDto(
                    a.getId(), list.size(), totalStudents, list));
        }
        return new ClassAssignmentProgressResponse(totalStudents, progressMap);
    }

    public AssignmentDto toDto(AssignmentEntity e) {
        return new AssignmentDto(
                e.getId(),
                e.getTitle(),
                e.getType(),
                e.getSkill(),
                e.getPassage(),
                e.getKeywords(),
                e.getQuestions(),
                e.getVocabCards(),
                e.getSentences(),
                e.getImageUrl(),
                e.getPdfUrl(),
                e.getPdfMode(),
                e.isAllowHints(),
                e.isHidden(),
                e.isScheduled(),
                e.getSourceDictationId(),
                e.getLinkedAssignmentId(),
                e.getSrReviewDate(),
                e.getCreatedAt(),
                e.getUpdatedAt(),
                e.getDueDate()
        );
    }
}
