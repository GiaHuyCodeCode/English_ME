# Teacher Student Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clicking a student on the teacher dashboard opens `/teacher/students/<studentId>` with metric blocks (Đều đặn, Kết quả, Ghi nhớ từ, Bù bài, Cần chú ý) for old and catch-up students.

**Architecture:** One read-only admin endpoint `GET /api/v1/students/{id}/insights` returns what only the server knows (active days by real work time, SRS state, review accuracy, catch-up detail). The page computes scores, completion and class comparison in the browser from data the teacher pages already load, through a pure tested module.

**Tech Stack:** Spring Boot 3.3 / Java 21 / JPA / JUnit 5 + Mockito; Next.js 14, recharts, node `--test` with `src/tests/ts-loader.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-19-teacher-student-dashboard-design.md`

## Global Constraints

- Backend paths are under `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/`; frontend paths under `ENGLISHTRACKER_NEXTJS/src/`.
- All user-facing copy is Vietnamese. All "day" logic uses Vietnam time (`DateTimeUtils.todayVn()`, `toLocalDateVn`).
- The endpoint is admin only (`@PreAuthorize("hasRole('ADMIN')")`) and **read only**: no writes, no `vocabulary.lockStudent`, never call `CatchupService.stateFor` (it grants lessons).
- Windows are fixed: 14 days for "đều đặn", 30 days for the day grid and review accuracy. Overdue alert threshold: 10 cards. Absent/debt thresholds reuse `ABSENT_DAYS_THRESHOLD` / `DEBT_THRESHOLD` from `lib/teacher-insights.ts`.
- The URL identifies a student by `studentId`, not name.
- No change to SRS, catch-up, grading or leaderboard logic. Optional collaborators use `@Autowired(required = false)` setters when a constructor used by tests would otherwise change.
- Commit trailers on every commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01DUtQ33SqgVxepsu9cGejoz`. Work on branch `claude/loving-johnson-numyhi`. No PR unless asked.
- Backend test command: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest=ClassA,ClassB` (comma separated, not `+`). Frontend: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/<file>.mjs`, then `npx tsc --noEmit`.

## Review Focus

1. A student with no submissions, no vocab progress and no catch-up: endpoint returns zeros/empty lists/null accuracy and the page shows empty states without crashing (Task 1 test, Task 2 test).
2. A catch-up lesson the student finished via teacher sync (a submission exists but the grant row is still open) must not count as open (Task 1 test).
3. Class mode: `catchup` is null even if old grants exist; the page hides the Bù bài block (Task 1 test, Task 3).
4. Unknown student id returns 404; a student-role caller is refused (Task 1).
5. Late work: a submission with `completedAt` on a later day than `submittedAt` marks the later day active (Task 1 test).
6. Two students with the same name: the page matches submissions by `studentId` when present, by name only as fallback (Task 2 test).
7. Catch-up student's completion rate excludes old lessons never granted to them (Task 2 test).

---

### Task 1: Backend insights endpoint

**Files:**
- Create: `service/StudentInsightsService.java`, `dto/StudentInsightsDtos.java`
- Modify: `service/CatchupService.java`, `controller/StudentController.java`, `repository/VocabularyReviewSessionRepository.java`
- Test: `src/test/java/com/englishtracker/service/StudentInsightsServiceTest.java`, additions to `CatchupServiceTest.java`

**Interfaces:**
- Produces (`StudentInsightsDtos`):
  - `record StudentInsightsDto(UUID studentId, Instant joinedAt, String srsMode, List<String> activeDays, SrsInsights srs, CatchupInsights catchup)` (`catchup` null when absent)
  - `record SrsInsights(int learned, int[] stageCounts, int overdue, Double reviewAccuracy30d)`; `stageCounts` has length 5, index 0 = stage 1 … index 4 = stage 5 (stages above 5 count as 5); `learned` = items with stage ≥ 1; accuracy is a 0–1 fraction, null with no reviews
  - `record CatchupInsights(int open, int remaining, int openWords, int maxWords, List<CatchupHistoryItem> history)`
  - `record CatchupHistoryItem(String assignmentId, String title, String type, LocalDate originalDate, LocalDate grantedOn, Instant completedAt)` (history sorted by `grantedOn` then `originalDate`, includes open and done)
- Produces (`CatchupService`): `public CatchupInsights detailFor(UUID studentId)` — `@Transactional(readOnly = true)`; returns null when not personal mode or the student has no grants. `open`/`remaining` use the same rules as `teacherSummary()` (extract the per-student part of `teacherSummary` into a private method both use); `openWords` = sum of vocabulary card counts of open grants; `maxWords` = `config().getCatchupMaxWords()`.
- Produces (`StudentInsightsService`): `public StudentInsightsDto insights(UUID studentId)` throws `ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên.")` for an unknown id. Static pure helpers (package-private, tested directly): `static int[] stageCounts(List<VocabProgressEntity>)`, `static Double accuracy(int correct, int total)`, `static List<String> activeDays(Collection<Instant> times, LocalDate today, int days)` (distinct VN dates within the last `days` days incl. today, ascending ISO strings).
- Produces (HTTP): `GET /api/v1/students/{id}/insights` in `StudentController`, admin only.
- Consumes: `VocabularySessionService.selectPersonalDue(items, today, Integer.MAX_VALUE).size()` for `overdue`; `VocabProgressRepository.findByStudentIdWithRefs`; `SubmissionRepository.findByStudentIdWithRefs`; `StudentRepository`; `JdbcTemplate` for `vocab_review_events`; `GhostPaceConfigRepository.findById((short) 1)` for `srsMode`.

- [ ] **Step 1: Write failing tests** in `StudentInsightsServiceTest` (Mockito, no DB): `stageCountsBucketsByStageAndCapsAtFive`, `accuracyIsNullWithoutReviews`, `accuracyIsFractionOfCorrect`, `activeDaysAreDistinctVnDatesInWindowAscending`, `lateWorkMarksCompletedAtDayActive` (a submission with `submittedAt` on day D−5 and `completedAt` on day D counts day D, not D−5; one without `completedAt` counts `submittedAt`), `teacherSyncedAndZeroDurationSubmissionsAreNotActive`, `emptyStudentGivesZerosAndNullCatchup`, `unknownStudentIs404`, `insightsEndpointIsAdminOnly` (reflection: `StudentController.class.getMethod("insights", UUID.class)` carries `@PreAuthorize` with `hasRole('ADMIN')`). In `CatchupServiceTest` add `detailForIsNullInClassMode`, `detailForIsNullWithoutGrants`, `detailForSkipsGrantDoneBySync` (grant open but a submission exists → `open` 0, appears in history), `detailForCountsOpenWordsAndHistoryOrder`, `detailForDoesNotWrite` (`verify(grants, never()).save(any())`).
- [ ] **Step 2: Run** `mvn -q test -Dtest=StudentInsightsServiceTest,CatchupServiceTest`; expected: compile failure / FAIL.
- [ ] **Step 3: Implement** the DTOs, `CatchupService.detailFor` (refactor `teacherSummary` to share the row computation without changing its output; existing tests must still pass), `StudentInsightsService`, the controller method `insights(@PathVariable UUID id)` with `@PreAuthorize`, constructor-injecting the service (check no test builds `StudentController` by hand). Review accuracy: count `vocab_review_events` rows with non-null `rating` and `reviewed_at` in the last 30 days (correct = rating not equal "again") plus answers of the student's review sessions completed in the last 30 days (`isCorrect`); add `findByStudent_IdAndCompletedAtGreaterThanEqual(UUID studentId, Instant from)` to `VocabularyReviewSessionRepository`. Active times: per submission `completedAt` else `submittedAt`, only when `!isTeacherSynced && durationMs > 0`; plus completed review sessions' `completedAt`.
- [ ] **Step 4: Run** the same command plus full `mvn -q test`; expected: no failures.
- [ ] **Step 5: Commit** `feat(teacher): per-student insights endpoint`.

### Task 2: Frontend data layer and pure insight functions

**Files:**
- Create: `lib/student-insights.ts`, `app/api/students/[id]/insights/route.ts`
- Modify: `lib/types.ts`, `lib/local-store.ts`
- Test: `src/tests/student-insights.test.mjs`

**Interfaces:**
- Produces (`lib/types.ts`): `StudentInsights`, `SrsInsights`, `CatchupInsights`, `CatchupHistoryItem` mirroring Task 1 JSON (`stageCounts: number[]`, dates as `YYYY-MM-DD` strings, `completedAt: string | null`, `reviewAccuracy30d: number | null`, `catchup: CatchupInsights | null`).
- Produces (`lib/local-store.ts`): `export async function getStudentInsights(studentId: string): Promise<StudentInsights | null>` — `bffFetch<StudentInsights>(`/api/students/${studentId}/insights`)`, null on failure (model on `getCatchupSummary`).
- Produces (`lib/student-insights.ts`, all pure; `toDay: (iso: string) => string` is injected as in `teacher-insights.ts`):
  - `export const OVERDUE_ALERT_THRESHOLD = 10`
  - `export interface StudentRef { id: string; name: string }`
  - `export function studentSubmissions<T extends { studentId?: string; studentName: string }>(rows: T[], who: StudentRef): T[]` — match by `studentId` when the row has one, by name otherwise
  - `export function engagement(activeDays: string[], today: string): { activeIn14: number; streak: number; lastActive: string | null; grid: { day: string; active: boolean }[] }` — grid is the last 30 days ending today; streak counts consecutive active days ending today, or ending yesterday if today is not active
  - `export function completionRate(input: { assignments: Assignment[]; submissions: Submission[]; who: StudentRef; joinedAt: string | null; grantedIds: string[]; today: string; toDay: (iso: string) => string }): { done: number; given: number; rate: number | null }` — given = non-hidden, non-scheduled, non-`repetition` assignments created on/after the join day and on/before today, plus assignments in `grantedIds`; done uses the id-or-title rule from `buildAttentionList`; `rate` is null when `given` is 0
  - `export function scoreByDay(subs: Submission[], days: string[], toDay): { day: string; score: number | null }[]` (only real work: not teacher-synced, `durationMs > 0`)
  - `export function skillAverages(subs: Submission[], assignments: Assignment[]): { skill: string; avg: number; count: number }[]` (skill from the assignment, `Repetition` folded into `Vocab`, default `Vocab`)
  - `export function minutesPerWeek(subs: Submission[], weekStarts: string[], toDay): { week: string; minutes: number }[]`
  - `export function vsClass(student: Submission[], all: Submission[], who: StudentRef): { scoreDelta: number | null; timeDeltaPct: number | null }` (class average = mean over other students; null when no baseline)
  - `export function buildStudentAlerts(input: { reasons: string[]; overdue: number }): string[]` — passes through the reasons from `buildAttentionList` and appends `Quá hạn ôn ${overdue} thẻ` when `overdue >= OVERDUE_ALERT_THRESHOLD`

- [ ] **Step 1: Write failing tests** in `student-insights.test.mjs`: `engagement counts 14-day window and streak`, `streak may end yesterday`, `engagement of no days is zeros and null lastActive`, `studentSubmissions prefers id over name` (two students sharing a name), `completionRate ignores old lessons never granted`, `completionRate includes granted old lessons`, `completionRate is null with nothing given`, `scoreByDay skips teacher-synced and zero-duration rows`, `skillAverages folds Repetition into Vocab`, `vsClass is null without other students`, `buildStudentAlerts adds overdue only at threshold` (9 → none, 10 → `Quá hạn ôn 10 thẻ`).
- [ ] **Step 2: Run** the node test file; expected: FAIL (module missing).
- [ ] **Step 3: Implement** `lib/student-insights.ts`, the types, `getStudentInsights`, and the BFF route (copy `app/api/assignments/catchup-summary/route.ts`, proxy to `/api/v1/students/${id}/insights`, `requireAuth: true`; dynamic-param shape as in `app/api/students/[id]/`).
- [ ] **Step 4: Run** the node test file and `npx tsc --noEmit`; expected: all pass, no type errors.
- [ ] **Step 5: Commit** `feat(teacher): student insight functions and data access`.

### Task 3: Student dashboard page

**Files:**
- Create: `app/teacher/students/[id]/page.tsx`, `components/teacher/student/EngagementCard.tsx`, `ResultsCard.tsx`, `MemoryCard.tsx`, `CatchupCard.tsx`, `AlertsCard.tsx`
- Test: none beyond type check and build (rendering logic lives in Task 2's tested functions)

**Interfaces:**
- Consumes: Task 2 functions and `getStudentInsights`; `useTeacherData()` for `assignments`, `submissions`, `trackings`, lock state; `getStudents()` to map the route id to `{ id, name }`; `buildAttentionList` for the reasons of this one student; `TeacherHeader`, `StudentAvatar`, `TeacherLockScreen`, `Card`, `StatTile`, `Badge`, `EmptyState`; recharts as in `teacher/analytics`.
- Produces: the page and cards below. Each card takes already-computed props (no fetching inside cards).

- [ ] **Step 1: Implement the page**: lock screen like other teacher pages; resolve the student from the route id (unknown id → `EmptyState` with a link back to `/teacher`); fetch insights once with loading and error states; header shows avatar, name, join date, and the badge `Học viên bù · còn N bài` when `catchup && catchup.open > 0`; back link to `/teacher`.
- [ ] **Step 2: Implement the five cards** following the spec's section 4: `EngagementCard` (14-day count, streak, last active, completion rate, 30-day grid), `ResultsCard` (score line, skill averages, weekly minutes, class comparison), `MemoryCard` (learned of library total from `getVocabularyCards()` + `visibleLibraryCards`, stages 1–5 bars, overdue, accuracy shown as `—` when null), `CatchupCard` (rendered only when `catchup` is non-null: open, remaining, `openWords / maxWords`, history list with ✓ and completion date), `AlertsCard` (`buildStudentAlerts`; empty text "Không có gì cần chú ý"). Empty datasets show an inline "Chưa có dữ liệu" instead of an empty chart.
- [ ] **Step 3: Run** `npx tsc --noEmit` and `npm run build`; expected: both succeed and the route `/teacher/students/[id]` is listed.
- [ ] **Step 4: Commit** `feat(teacher): student dashboard page`.

### Task 4: Entry links, real-data check and wrap-up

**Files:**
- Modify: `app/teacher/page.tsx` (Cần quan tâm rows, Bài tập đã làm trong ngày rows), `app/teacher/scores/page.tsx` (student tiles), `app/teacher/vocabulary/page.tsx` (per-student table), `components/teacher/SrsModeCard.tsx` (summary table names)
- Test: none new

**Interfaces:**
- Consumes: `getStudents()` to find the id for a name; the page route from Task 3.
- Produces: `export function studentHref(name: string): string | null` in `lib/student-insights.ts`, returning `/teacher/students/<id>` or null when the name is unknown; Task 2's test file gets one test `studentHref is null for unknown names`.

- [ ] **Step 1: Add** `studentHref` with its test (test first, run to see it fail, then implement).
- [ ] **Step 2: Wrap** the student names in the four places above with `Link` when `studentHref` is non-null. In `scores/page.tsx` keep the tile's select behaviour and add a separate "Xem dashboard" link inside the records header so selecting still works.
- [ ] **Step 3: Verify** `npx tsc --noEmit`, `npm run build`, the node test file, and full `mvn -q test`.
- [ ] **Step 4: Real-data check** as in the catch-up work: start the temporary PostgreSQL 16 (port 5433, data under `/tmp/pgdata`), boot the built jar, then with an admin token curl `GET /api/v1/students/<old-student-id>/insights` (`catchup` null, zeros ok) and for a catch-up student in personal mode (`catchup.open` 3, history populated), a random UUID (404) and a student token (401/403); confirm twice-in-a-row calls leave `student_catchup` row count unchanged. Stop only the processes started.
- [ ] **Step 5: Commit** `feat(teacher): link students to their dashboard`, push to `claude/loving-johnson-numyhi`, and report to the user in Vietnamese, listing every deviation and anything not verified (no browser click-through unless done).
