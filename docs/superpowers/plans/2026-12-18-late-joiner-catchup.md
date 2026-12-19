# Late-joiner catch-up and personal SRS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the teacher switch the class between class-synced SRS and per-student SRS ("personal"), and in personal mode give late joiners daily catch-up lessons within two teacher-set caps.

**Architecture:** One class-wide setting (`ghost_pace_configs.srs_mode` plus two caps). A new `student_catchup` table records which old lessons each student was handed. A pure `CatchupPlanner` decides grants and a `CatchupService` applies them lazily when a student's bootstrap loads. Personal SRS reuses `vocab_progress`, fed by a new real-completion timestamp.

**Tech Stack:** Spring Boot 3 / Java 21 / JPA / Flyway / JUnit 5 + Mockito (no DB in unit tests); Next.js 14 + node `--test` with `ts-loader.mjs` for frontend pure helpers.

**Spec:** `docs/superpowers/specs/2026-12-18-late-joiner-catchup-design.md`

Paths: backend `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/` (abbrev. `B/`), backend tests `ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/` (`BT/`), frontend `ENGLISHTRACKER_NEXTJS/src/` (`F/`).
Run backend tests: `cd ENGLISHTRACKER_BACKEND && mvn -q -Dtest=<Class> test`. Run one frontend test: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/<file>`.

## Global Constraints

- `srs_mode` is exactly `'class'` (default) or `'personal'`; DB `CHECK` and API validation both enforce it.
- Caps: `catchup_max_assignments` default **3**, valid **1–10**; `catchup_max_words` default **24**, valid **1–200**. Both count catch-up lessons **open at once** (not per day).
- SRS intervals stay `VocabularyService.STAGE_INTERVALS = {1, 3, 7, 14, 30}`; not configurable.
- Personal review due test is by **VN calendar day** (`Asia/Ho_Chi_Minh`, `DateTimeUtils.toLocalDateVn`), not by hour.
- Personal "due today" list is capped at **30** cards, longest-overdue first (`PERSONAL_DUE_CAP`).
- A catch-up lesson is one created on a VN date **before** the student's `students.created_at` VN date, visible (not hidden, not future), not type `repetition`, not id `daily-review-*`, and not yet submitted by the student.
- Catch-up submissions are excluded from the per-assignment leaderboard. The weekly board and ranked race use ranked sessions only and need no change.
- Class mode must behave exactly as today. Admin responses must not change.
- User-facing copy is Vietnamese.

## Review Focus

- A student who joined before every assignment gets no catch-up and no error (Task 3 test `noEligibleLessonsMeansNoGrantsAndEmptyState`).
- A teacher hides an assignment that was already granted: it disappears from the student's open catch-up (Task 3 `hiddenGrantIsNotShown`).
- The teacher lowers a cap below the number already open: nothing is revoked and nothing new is granted (Task 2 `loweredCapKeepsOpenAndGrantsNothing`).
- Two bootstrap loads in a row grant once, not twice (Task 3 `repeatedCallsGrantOnce`).
- Switching back to `class` brings `daily-review-*` back in the student list and empties `catchup` (Task 4 `classModeKeepsDailyReviewsAndReturnsEmptyCatchup`).

---

### Task 1: Settings, migration and teacher API

**Files:**
- Create: `ENGLISHTRACKER_BACKEND/src/main/resources/db/migration/V18__personal_srs_and_catchup.sql`
- Modify: `B/entity/GhostPaceConfigEntity.java`, `B/dto/GamificationDtos.java`, `B/service/GamificationService.java`
- Test: `BT/service/GamificationServiceTest.java`

**Interfaces:**
- Produces: `GhostPaceConfigEntity.getSrsMode(): String`, `getCatchupMaxAssignments(): int`, `getCatchupMaxWords(): int` (+ setters); `GhostPaceConfigDto` gains trailing `String srsMode, int catchupMaxAssignments, int catchupMaxWords`; `UpdateGhostPaceRequest` gains trailing `String srsMode, Integer catchupMaxAssignments, Integer catchupMaxWords`.

- [ ] **Step 1: Write failing tests** in `GamificationServiceTest` (extract the inline `GhostPaceConfigRepository` mock into a field `ghostPace`; stub `findById((short) 1)` with a fresh entity and `save(any())` returning its argument):
  - `ghostPaceDefaultsAreClassModeThreeAssignmentsTwentyFourWords`: `new GhostPaceConfigEntity()` → `"class"`, `3`, `24`.
  - `updateStoresSrsModeAndCatchupLimits`: request `("personal", 5, 40)` → returned dto and saved entity have those values.
  - `updateRejectsUnknownSrsMode`: `"weekly"` → `ApiException` with code `SRS_MODE_INVALID`.
  - `updateRejectsOutOfRangeCatchupLimits`: assignments `0` and `11`, words `0` and `201` each → `ApiException` code `CATCHUP_LIMIT_INVALID`; nothing saved.
  - `leavingPersonalModeRepublishesAutoSr`: switching `personal`→`class` with auto SR on publishes `AutoSrSettingChanged(true)` (verify on the mocked `ApplicationEventPublisher`).
- [ ] **Step 2: Run** `mvn -q -Dtest=GamificationServiceTest test`; expect compile failure/FAIL.
- [ ] **Step 3: Implement** the migration (`IF NOT EXISTS` style like V10): three `ghost_pace_configs` columns with the Global Constraints defaults and `CHECK`s; table `student_catchup(id UUID PK DEFAULT gen_random_uuid(), student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE, assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE, granted_on DATE NOT NULL, completed_at TIMESTAMPTZ NULL, UNIQUE (student_id, assignment_id))` plus a partial index on `(student_id) WHERE completed_at IS NULL`; `ALTER TABLE submissions ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ NULL`. Then entity fields, DTO components and `GamificationService.updateGhostPace` validation (`400` `ApiException`s with Vietnamese messages) and the event on leaving `personal`.
- [ ] **Step 4: Run** the test class; expect PASS. Then run `ENGLISHTRACKER_BACKEND/scripts/verify-migrations.sh` if PostgreSQL is reachable (otherwise say it was not run). Fix any constructor call sites of the two records the compiler reports.
- [ ] **Step 5: Commit** `feat(srs): srs mode and catch-up caps setting, migration V18`

### Task 2: CatchupPlanner (pure grant rules)

**Files:**
- Create: `B/service/CatchupPlanner.java`
- Test: `BT/service/CatchupPlannerTest.java`

**Interfaces:**
- Produces (all package-visible, static, no Spring):
  - `record Candidate(String assignmentId, String type, Instant createdAt, int wordCount)`
  - `record Open(String type, int wordCount)`
  - `static List<Candidate> eligible(List<AssignmentEntity> visible, Instant studentCreatedAt, Set<String> doneIds, Set<String> grantedIds)` — applies the Global Constraints definition; `wordCount` = `vocabCards.size()` for `type == "vocabulary"`, else 0.
  - `static List<String> plan(List<Candidate> eligible, List<Open> open, Set<String> typesWithClassLessonToday, int maxAssignments, int maxWords)` → assignment ids to grant now.

- [ ] **Step 1: Write failing tests** (build candidates with a small helper; "vocab" means type `vocabulary`):
  - `passOneGrantsOldestPerTypeVocabularyFirst`: candidates vocab(d1), vocab(d2), dictation(d3), shadowing(d4); open none; caps 3/24 → `[vocab d1, dictation d3, shadowing d4]`.
  - `typeWithLessonTodayIsSkipped`: `typesWithClassLessonToday = {"vocabulary"}` → no vocabulary id returned, other types still granted.
  - `typeAlreadyOpenIsSkippedInPassOne`: open has dictation → pass one does not add a second dictation; pass two may fill free slots.
  - `passTwoFillsFreeSlotsWithOldestOverall`: only vocab lessons of 8 words each (d1,d2,d3,d4), caps 3/24 → d1,d2,d3 (24 words exactly), not d4.
  - `wordCapBlocksVocabularyThatDoesNotFit`: open vocab 20 words, candidate vocab 8 words, cap 24 → not granted.
  - `oversizeVocabularyIsGrantedAloneWhenNoVocabularyOpen`: single candidate 30 words, cap 24, none open → granted; with an open vocab → not granted.
  - `totalOpenNeverExceedsMaxAssignments`: open 2, caps 3 → at most 1 new id.
  - `loweredCapKeepsOpenAndGrantsNothing`: open 4, max 3 → `[]`.
  - `eligibleKeepsOnlyLessonsBeforeJoinDateAndNotRepetitionOrDone`: covers join date by VN day, `repetition`, id `daily-review-2026-12-01`, hidden, future-created, done, granted.
- [ ] **Step 2: Run** `mvn -q -Dtest=CatchupPlannerTest test`; expect FAIL (class missing).
- [ ] **Step 3: Implement** `CatchupPlanner` per the spec 3.3 two-pass rule: pass one one-per-type among types not in `typesWithClassLessonToday` and not in `open` (vocabulary first, then by `createdAt`); pass two oldest-first over all remaining candidates of types not in `typesWithClassLessonToday`; both passes stop at `maxAssignments - open.size()` slots and enforce `maxWords` for `vocabulary` (open vocab words + granted so far + this lesson); the oversize exception applies only when no vocabulary lesson is open or already granted in this call.
- [ ] **Step 4: Run** the test class; expect PASS.
- [ ] **Step 5: Commit** `feat(srs): catch-up grant planner`

### Task 3: Catch-up persistence and service

**Files:**
- Create: `B/entity/StudentCatchupEntity.java`, `B/repository/StudentCatchupRepository.java`, `B/service/CatchupService.java`
- Test: `BT/service/CatchupServiceTest.java`

**Interfaces:**
- Consumes: Task 1 settings getters; Task 2 `CatchupPlanner`.
- Produces:
  - `StudentCatchupRepository extends JpaRepository<StudentCatchupEntity, UUID>`: `List<StudentCatchupEntity> findByStudentId(UUID)`, `Optional<StudentCatchupEntity> findByStudentIdAndAssignmentId(UUID, String)`, `List<StudentCatchupEntity> findByAssignmentId(String)`.
  - `CatchupService` (`@Service`), constructor `(StudentCatchupRepository, AssignmentRepository, SubmissionRepository, StudentRepository, GhostPaceConfigRepository, VocabularyService)`:
    - `public static final String PERSONAL = "personal"`
    - `public record OpenCatchup(String assignmentId, String type, LocalDate grantedOn, LocalDate originalDate)`
    - `public record CatchupState(List<OpenCatchup> open, int remaining)` where `remaining` counts eligible-not-done lessons including open ones
    - `public boolean isPersonal()`
    - `@Transactional public CatchupState stateFor(UUID studentId, List<AssignmentEntity> visible)` — returns the empty state in class mode; otherwise takes `vocabulary.lockStudent(studentId)`, plans with today's VN class lessons as `typesWithClassLessonToday`, saves new rows (`grantedOn = DateTimeUtils.todayVn()`), returns open rows whose assignment is still in `visible`
    - `@Transactional public void markCompleted(UUID studentId, String assignmentId, Instant at)` — sets `completedAt` only if currently null; no-op when no row
    - `public Set<UUID> catchupStudentIds(String assignmentId)`

- [ ] **Step 1: Write failing tests** with Mockito repos and an in-memory list behind `grants.save`/`findByStudentId`:
  - `noEligibleLessonsMeansNoGrantsAndEmptyState`: student created before every assignment → `new CatchupState(List.of(), 0)`, `save` never called.
  - `grantsOldestLessonOfEachTypeWhenClassHasNothingToday`.
  - `classLessonTodayOfATypeSuppressesThatTypesGrant`.
  - `repeatedCallsGrantOnce`: two calls → `save` count equals first call's grants.
  - `hiddenGrantIsNotShown`: a saved open row whose assignment is absent from `visible` is not in `open`.
  - `classModeReturnsEmptyStateWithoutTouchingRepositories`.
  - `markCompletedSetsTimeOnceAndIgnoresUnknownAssignment`.
  - `remainingCountsEligibleLessonsNotYetDone`.
- [ ] **Step 2: Run** `mvn -q -Dtest=CatchupServiceTest test`; expect FAIL.
- [ ] **Step 3: Implement** entity (columns per V18, `assignmentId` as a plain `String` column, no association), repository and service as above, using `CatchupPlanner.eligible/plan` and caps from the settings row (`findById((short) 1)`, default entity when absent).
- [ ] **Step 4: Run** the test class; expect PASS. Also run `mvn -q test` to confirm Hibernate `ddl-auto: validate` unit tests still compile.
- [ ] **Step 5: Commit** `feat(srs): per-student catch-up grants`

### Task 4: Student bootstrap, hide class reviews, stop auto publish

**Files:**
- Modify: `B/service/AssignmentService.java`, `B/controller/BootstrapController.java`
- Test: `BT/service/AssignmentServiceTest.java`, `BT/controller/BootstrapControllerTest.java`

**Interfaces:**
- Consumes: `CatchupService.stateFor`, `isPersonal`, `PERSONAL`.
- Produces: `AssignmentService.record StudentAssignmentList(List<AssignmentDto> assignments, CatchupService.CatchupState catchup)`; `@Transactional public StudentAssignmentList listAssignmentsForStudent(UUID studentId)`; `AssignmentService` setter `@Autowired(required = false) void setCatchup(CatchupService)` (keep the 9-arg constructor unchanged). Bootstrap for a student returns the key `catchup` (the `CatchupState`).

- [ ] **Step 1: Write failing tests:**
  - `AssignmentServiceTest.personalModeHidesGeneratedDailyReviewsFromStudents`: settings `srsMode = personal`, assignments include `daily-review-2026-12-10` → not in `listAssignmentsForStudent(...).assignments()`.
  - `classModeKeepsDailyReviewsAndReturnsEmptyCatchup` (Review Focus).
  - `personalModeSkipsAutoSrPublishing`: with `autoSrEnabled = true` and `srsMode = personal`, `listAssignments(false, null, null, null)` never calls `findByTypeOrderByCreatedAtDesc("vocabulary")` (mirror the existing `autoSrIsSkippedWhenTheSwitchIsOff`).
  - `BootstrapControllerTest.studentBootstrapIncludesCatchupAndAdminBootstrapDoesNot`: stub `listAssignmentsForStudent(studentId)`; student JSON has `$.catchup.remaining`; admin JSON has no `$.catchup` and still calls `listAssignments(true, …)`.
- [ ] **Step 2: Run** `mvn -q -Dtest=AssignmentServiceTest+BootstrapControllerTest test`; expect FAIL.
- [ ] **Step 3: Implement** `listAssignmentsForStudent`: base = `listAssignments(false, null, null, null)`; if `catchup == null || !catchup.isPersonal()` return it with an empty state; else drop DTOs matching `isGeneratedReview` ids and call `catchup.stateFor(studentId, visibleEntities)` where `visibleEntities` = `findAllByOrderByCreatedAtDesc()` filtered `!hidden && !isFutureCreated`. In `autoPublishSrIfDue` return `0` when the settings row's `srsMode` is `personal`. In `BootstrapController` use the new method for non-admin principals with a `studentId` and add `catchup`.
- [ ] **Step 4: Run** both test classes; expect PASS (existing `BootstrapControllerTest` stubs must be extended where they construct a student principal).
- [ ] **Step 5: Commit** `feat(srs): serve catch-up to students, hide class reviews in personal mode`

### Task 5: Real completion time and personal due cards

**Files:**
- Modify: `B/entity/SubmissionEntity.java`, `B/service/SubmissionService.java`, `B/service/VocabularyService.java`, `B/service/VocabularySessionService.java`
- Test: `BT/service/VocabularySessionServiceTest.java`, `BT/service/VocabularyServiceTest.java`, `BT/service/SubmissionServiceTest.java`

**Interfaces:**
- Produces: `SubmissionEntity.getCompletedAt()/setCompletedAt(Instant)` (column `completed_at`); `static Instant VocabularyService.reviewTime(SubmissionEntity s, boolean personal)` (returns `completedAt` when personal and non-null, else `submittedAt`); `VocabularyService` setter `@Autowired(required = false) void setSettings(GhostPaceConfigRepository)` and `boolean personalSrs()`; `static List<UUID> VocabularySessionService.selectPersonalDue(List<VocabProgressEntity> items, LocalDate today, int cap)` (word ids) and `static final int PERSONAL_DUE_CAP = 30`.

- [ ] **Step 1: Write failing tests:**
  - `VocabularyServiceTest.reviewTimeUsesRealCompletionOnlyInPersonalMode`: submission with `submittedAt` = creation day 23:59 and `completedAt` = two days later → personal returns the later; class returns `submittedAt`; personal with null `completedAt` returns `submittedAt`.
  - `VocabularySessionServiceTest.selectPersonalDue`: `excludesStageZeroAndNeverReviewed`, `excludesCardsDueTomorrowAndIncludesAnyHourToday` (due 23:30 VN today is included), `ordersLongestOverdueFirst`, `capsAtThirtyOutOfOneHundred`, `cardsWithNoProgressRowAreNotDue` (no row means absent from the result).
  - `VocabularySessionServiceTest.startPersonalModeNeverReturnsUnlearnedCards`: settings `personal`, student with no progress → `start(...)` with no assignment returns empty cards (`VocabularySessionStart.cards()` empty, `sessionId` null). In class mode the same student still gets every visible card (today's behavior).
  - `SubmissionServiceTest.submitStoresRealCompletionTime`: late submit of an old assignment → saved submission has `completedAt` equal to now (within 5 s) while `submittedAt` is still the creation day end.
- [ ] **Step 2: Run** the three classes; expect FAIL.
- [ ] **Step 3: Implement:** `submit` sets `sub.setCompletedAt(now)` next to `setSubmittedAt`; `reviewHistory` uses `reviewTime(submission, personalSrs())` as the event time (`ReviewEvent.at`); `dueCards` in personal mode returns `listVisibleCardsForStudent()` entries whose id is in `selectPersonalDue(progress, DateTimeUtils.todayVn(), PERSONAL_DUE_CAP)`, in that order (a progress item qualifies when `getStage() >= 1`, `getLastReviewed() != null`, and its `nextReviewDate` VN day is not after `today`). Class mode keeps the current logic untouched.
- [ ] **Step 4: Run** the three classes; expect PASS.
- [ ] **Step 5: Commit** `feat(srs): personal SRS uses real completion day and only learned cards`

### Task 6: Completion hook and leaderboard exclusion

**Files:**
- Modify: `B/service/SubmissionService.java`
- Test: `BT/service/SubmissionServiceTest.java`

**Interfaces:**
- Consumes: `CatchupService.markCompleted`, `catchupStudentIds`. Produces: `SubmissionService` setter `@Autowired(required = false) void setCatchup(CatchupService)`.

- [ ] **Step 1: Write failing tests:**
  - `studentSubmissionMarksCatchupCompleted`: after a successful student `submit`, `catchup.markCompleted(studentId, assignmentId, any())` is called once; an admin submit does not call it.
  - `leaderboardLeavesOutStudentsWhoDidTheLessonAsCatchup`: two real submissions, one student in `catchupStudentIds(assignmentId)` → `getAssignmentLeaderboard(...)` shows one entry and the rank starts at 1.
- [ ] **Step 2: Run** `mvn -q -Dtest=SubmissionServiceTest test`; expect FAIL.
- [ ] **Step 3: Implement** the two calls (after the submission is saved, non-admin only; filter `allSubs` by `catchupStudentIds` before the real/synced split).
- [ ] **Step 4: Run** the class; expect PASS.
- [ ] **Step 5: Commit** `feat(srs): complete catch-up on submit, keep it off the leaderboard`

### Task 7: Teacher summary endpoint

**Files:**
- Modify: `B/service/CatchupService.java`, `B/controller/AssignmentController.java`
- Test: `BT/service/CatchupServiceTest.java`

**Interfaces:**
- Produces: `public record TeacherRow(UUID studentId, String studentName, int open, int remaining, int overdueReviews)`; `@Transactional(readOnly = true) public List<TeacherRow> teacherSummary()`; `GET /api/v1/assignments/catchup-summary` (`@PreAuthorize("hasRole('ADMIN')")`) returning `Map.of("students", rows)`. `CatchupService` gains `VocabProgressRepository` in its constructor.

- [ ] **Step 1: Write failing test** `teacherSummaryCountsOpenRemainingAndOverdueReviewsPerStudent` (two students; one with 2 open, 5 remaining, 3 progress items due; overdue uses `VocabularySessionService.selectPersonalDue(items, today, Integer.MAX_VALUE).size()`); and `teacherSummaryIsEmptyInClassMode`.
- [ ] **Step 2: Run** `mvn -q -Dtest=CatchupServiceTest test`; expect FAIL.
- [ ] **Step 3: Implement** the method and endpoint (literal path; place it before `/assignments/{id}`).
- [ ] **Step 4: Run** the class; expect PASS.
- [ ] **Step 5: Commit** `feat(srs): teacher catch-up summary`

### Task 8: Teacher settings UI

**Files:**
- Create: `F/lib/srs-settings.ts`, `F/components/teacher/SrsModeCard.tsx`, `F/tests/srs-settings.test.mjs`
- Modify: `F/lib/types.ts`, `F/lib/local-store.ts`, `F/app/teacher/settings/page.tsx`

**Interfaces:**
- Produces: `GhostPaceConfig` gains optional `srsMode?: 'class' | 'personal'`, `catchupMaxAssignments?: number`, `catchupMaxWords?: number`; `validateCatchupLimits(assignments: number, words: number): { ok: boolean; error?: string }` (assignments 1–10, words 1–200, integers); `saveSrsSettings(patch: Partial<Pick<GhostPaceConfig, 'srsMode' | 'catchupMaxAssignments' | 'catchupMaxWords'>>): Promise<GhostPaceConfig>` (same shape as `saveAutoSrSetting`, PUT `/api/gamification/ghost-pace`); `getCatchupSummary(): Promise<CatchupSummaryRow[]>` (GET `/api/assignments/catchup-summary`, needs a BFF route `F/app/api/assignments/catchup-summary/route.ts` modeled on `F/app/api/gamification/ghost-pace/route.ts`).

- [ ] **Step 1: Write failing test** `srs-settings.test.mjs`: `validateCatchupLimits(3, 24).ok === true`; `(0, 24)`, `(11, 24)`, `(3, 0)`, `(3, 201)`, `(2.5, 24)` each `ok === false` with a Vietnamese `error`.
- [ ] **Step 2: Run** `node --loader ./src/tests/ts-loader.mjs --test src/tests/srs-settings.test.mjs`; expect FAIL.
- [ ] **Step 3: Implement** the helper, types, store functions and BFF route; build `SrsModeCard` (two-option choice "Theo lớp" / "Theo lộ trình cá nhân" with a one-line explanation each; two number inputs "Số bài bù tối đa" and "Số từ bù tối đa", disabled in class mode, inline error from the validator; a table of `getCatchupSummary()` rows in personal mode) following `GachaSettingsCard.tsx` styling; render it in `teacher/settings/page.tsx` beneath the Auto SR card.
- [ ] **Step 4: Run** the test; expect PASS. Then `cd ENGLISHTRACKER_NEXTJS && npx tsc --noEmit` and `npm run lint`; expect no new errors.
- [ ] **Step 5: Commit** `feat(srs): teacher SRS mode and catch-up settings card`

### Task 9: Student catch-up display

**Files:**
- Create: `F/lib/catchup.ts`, `F/tests/catchup.test.mjs`
- Modify: `F/lib/local-store.ts`, `F/app/student/assignments/page.tsx`

**Interfaces:**
- Produces: `interface CatchupState { open: { assignmentId: string; type: string; grantedOn: string; originalDate: string }[]; remaining: number }`; `getCatchup(): CatchupState` in `local-store.ts` (filled from `cloudData.catchup` in `syncAllFromCloud`, default `{ open: [], remaining: 0 }`); `orderTodo<T extends { id: string; createdAt?: string }>(todo: T[], catchupIds: Set<string>, todayLocal: string, toLocalDate: (iso: string) => string): T[]` — today's lessons first, then catch-up lessons (oldest first), then the rest in their incoming order; `catchupHeadline(remaining: number): string | null` — `null` when `0`, otherwise `"Còn N bài nữa là em theo kịp lớp"`.

- [ ] **Step 1: Write failing tests** in `catchup.test.mjs`: `orderTodoPutsTodayThenCatchupThenRest`, `orderTodoKeepsStableOrderWithNoCatchup`, `catchupHeadlineIsNullForZeroAndNamesTheCount` (`catchupHeadline(4) === 'Còn 4 bài nữa là em theo kịp lớp'`).
- [ ] **Step 2: Run** `node --loader ./src/tests/ts-loader.mjs --test src/tests/catchup.test.mjs`; expect FAIL.
- [ ] **Step 3: Implement** the helpers and store field (extend the `memStore` type and its reset); in `assignments/page.tsx` replace the todo sort at lines ~177–183 with `orderTodo`, show a **Bài bù** badge with the original date (`Bài ngày DD/MM`) on catch-up rows, and show `catchupHeadline(getCatchup().remaining)` above the list when non-null.
- [ ] **Step 4: Run** the test; expect PASS; then `npx tsc --noEmit` and `npm run lint`.
- [ ] **Step 5: Commit** `feat(srs): show catch-up lessons to students`

### Final verification

- [ ] `cd ENGLISHTRACKER_BACKEND && mvn -q test` passes.
- [ ] `cd ENGLISHTRACKER_NEXTJS && npm test` passes and `npm run build` succeeds.
- [ ] Manual check on a local stack (`docker-compose up`): set mode to personal; a student created today sees up to 3 catch-up lessons / 24 vocabulary words and the "Còn N bài nữa là em theo kịp lớp" line; no `daily-review-*` rows in their list; their "Ôn từ đến hạn" is empty until they finish a vocabulary lesson, then the cards appear the next VN day. Report anything not run.
