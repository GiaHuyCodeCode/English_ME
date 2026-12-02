# Basic Design (BD) & Architecture Decision Records (ADR)

**Dự án:** EnglishTracker (ME English)  
**Căn cứ:** [rd_and_council_review.md](file:///C:/Users/huyhg/.gemini/antigravity/brain/dd69971e-0777-41ec-9eca-06f6cc4b6f33/rd_and_council_review.md)  
**Bất biến hệ thống:** PostgreSQL 16 qua Spring Boot 3 là Single Source of Truth; Next.js gọi qua BFF `/api/*` (`src/lib/bff-proxy.ts`) với `HttpOnly` JWT cookie; múi giờ nghiệp vụ chuẩn `Asia/Ho_Chi_Minh`.

---

## 1. Architecture Decision Records (ADRs)

### ADR-01: Anonymized Class Aggregation Endpoints bảo toàn bảo mật đáp án
- Giữ nguyên scoping cá nhân tại `GET /api/v1/submissions` (không lộ `vocabAnswers`, `quizAnswers`, `rewriteAnswers` của bạn khác).
- Bổ sung 3 endpoint tổng hợp chỉ trả metadata đã làm sạch (tên, avatar, điểm, thời gian, ngày nộp) cho `student` & `admin`:
  1. `GET /api/v1/assignments/{id}/leaderboard` — Xếp hạng sau bài làm (#4).
  2. `GET /api/v1/assignments/class-progress` — Tiến độ hoàn thành lớp theo từng bài (#5).
  3. `GET /api/v1/gamification/class-leaderboard` — Bảng vàng, cột tuần, Challenge vượt hạng và Radar 3 lớp (#2).

### ADR-02: Future-Dated Assignment & Vocab Card Visibility Enforcement
- Bài có `toLocalDateVn(createdAt) > todayVn` (mốc `00:00` VN) **khóa cứng ẩn với học viên** tại mọi API đọc/nộp bài và mọi route `/student/*` (bao gồm `lessons/[id]`).
- `BootstrapController`, `VocabularyController.listCards`, `VocabularySessionService.dueCards` lọc `vocab_cards` chỉ hiển thị từ có nguồn `legacy`/`independent` hoặc gắn bài giao đang mở (`!isHidden && createdDate <= todayVn`).
- Nút con mắt không thể mở sớm bài tương lai (`409 FUTURE_ASSIGNMENT_LOCKED`); muốn mở sớm giáo viên phải vào Sửa bài chỉnh ngày tạo về hôm nay hoặc quá khứ.

### ADR-03: Best-Attempt Submission Rule
- Khi học viên làm lại bài (`POST /api/v1/submissions`), chỉ ghi đè bản ghi thật cũ nếu `newScore > oldScore` hoặc (`newScore == oldScore && newDurationMs < oldDurationMs` với `newDurationMs > 0`).
- Nếu lượt mới không tốt hơn: giữ kỷ lục tốt nhất (`attemptOutcome: KEPT_BEST`) kèm `lastAttemptScore` & `lastAttemptDurationMs` để UI thông báo rõ. Teacher `PATCH` override vô điều kiện.

### ADR-04: Arena Dual-Mode (`boss | ghost`) & Skippable Ulti Timer Sync
- `VocabularyScene` hỗ trợ `opponentMode: 'boss' | 'ghost'`. Khi vào Cổng đấu / Race (`ordered`), ẩn Boss, hiển thị **Ghost User** (`HeroCombatCharacter` lật ngang + hào quang bóng ma + tên + thanh tiến độ/HP) đối diện bên phải; mặc định là Top 1 hoặc đối thủ ngay trên, fallback **Ghost Chuẩn HLV (`Mốc mô phỏng`)** nếu chưa có Ghost thật.
- Ghost phản công chỉ tạo áp lực thị giác (khi user sai hoặc ghost vượt mốc từ), **không pause đồng hồ đua** trong trận để đảm bảo công bằng `durationMs`.
- Wave 4: Lớp phủ Ulti ~2s hỗ trợ chạm (`onPointerDown` + `preventDefault()` giữ focus input iOS) hoặc `Enter`/`Space` để bỏ qua tức thì; tôn trọng `prefers-reduced-motion`.

### ADR-05: Shared `useAutoSubmitCountdown` Contract
- Chuẩn hóa hook `useAutoSubmitCountdown` + `AutoSubmitCountdownBanner`: bật 10s (kèm `Nộp ngay` & `Hủy tự nộp`) cho `vocabulary` (`dictation` xong hết vòng & `test` không race), `repetition`, `multiple_choice`, `dictation` câu (`/student/dictation/[id]`).
- Tắt cho `flashcard`, `synonym`, `game_match`, `rewrite_vocab`, `vocab_context` bước điền từ, `shadowing`, và mọi phiên đua `ordered === true`.

---

## 2. Data Model & Flyway Migration (`V8__wave1_2_due_date_and_indexes.sql`)

- Bổ sung `assignments.due_date DATE NULL` (tương thích ngược bài cũ `NULL` = không giới hạn).
- Thêm các index tối ưu truy vấn: `idx_assignments_due_date`, `idx_assignments_hidden_created`, `idx_submissions_assignment_rank`, `idx_submissions_student_assignment`.
- Cập nhật `AssignmentEntity`, `AssignmentDtos`, `SubmissionDtos` (thêm `attemptOutcome`, `lastAttemptScore`, `lastAttemptDurationMs`), `src/lib/types.ts`.

---

## 3. Hợp đồng API trọng tâm (Spring Boot `/api/v1/*` ↔ Next.js BFF `/api/*`)

| Endpoint | Mục đích & Ràng buộc chính |
|---|---|
| `GET /api/v1/assignments/{id}/leaderboard` ↔ `/api/assignments/[id]/leaderboard` | Xếp hạng bài giao (chặn bài ẩn/tương lai với student bằng `404`). Tách riêng `entries` (lượt làm thật `durationMs > 0 && !isTeacherSynced`, sort `score DESC, durationMs ASC`) và `syncedEntries` (`isTeacherSynced \|\| durationMs <= 0`). |
| `GET /api/v1/assignments/class-progress` ↔ `/api/assignments/class-progress` | Trả `totalStudents` (active) và map `assignmentId -> { completedCount, totalStudents, completedStudents: [{ studentId, name, avatar, color }] }`. |
| `GET /api/v1/gamification/class-leaderboard` ↔ `/api/gamification/class-leaderboard` | Query `range=week\|month\|all`. Trả `overview`, `podium`, `players`, `classAverageAxes` (tính trên học viên có `submissionCount > 0`), `king`, `currentPlayer`, `weeklyDailyBars`, `challenge`. |
| `PATCH/PUT /api/v1/assignments/{id}` | Hỗ trợ `dueDate`; trả `409 FUTURE_ASSIGNMENT_LOCKED` nếu cố set `isHidden=false` cho bài có `createdDate > todayVn`; tự sync `vocab_cards` & `content_version` nếu bài đang mở Cổng đấu còn >= 8 từ hợp lệ. |
| `GET /api/v1/vocab-progress/race-preview` & `POST /sessions` | Lọc thêm bài tương lai; fallback `Ghost Chuẩn HLV` (`kind: simulated`, `isCoach: true`) khi lớp chưa có Ghost thật. |

---

## 4. Kế hoạch Phân rã 4 Wave & Chiến lược Kiểm thử

1. **Wave 1 (Backend nền + #4 + #3 PvP Ghost):**
   - `database-specialist`: Migration `V8__wave1_2_due_date_and_indexes.sql`, cập nhật `AssignmentEntity`, `AssignmentDtos`, `SubmissionDtos`, query lọc `vocab_cards` visible, index.
   - `backend-specialist`: `SubmissionService` (Best-Attempt + leaderboard), `AssignmentService` (Future-Date Lock + `class-progress`), `VocabularyService`/`VocabularySessionService` (lọc từ tương lai + sync `fingerprint` Cổng đấu + `Ghost Chuẩn HLV`), `GamificationService` (`class-leaderboard` + `classAverageAxes`), và Next.js BFF routes mới (`/api/assignments/[id]/leaderboard`, `/api/assignments/class-progress`, `/api/gamification/class-leaderboard`).
   - `tdd-unit-test-specialist`: JUnit 5 Backend tests + Node tests (`auto-submit.test.mjs`).
   - `frontend-specialist`: `useAutoSubmitCountdown`, `AutoSubmitCountdownBanner`, `PostSubmitLeaderboardPanel` (#4); `Sidebar` + `teacher/vocabulary` + `VocabularyScene` dual-mode `boss | ghost` (#3).
2. **Wave 2 (#5 Bảng Nhiệm vụ đồ họa & Khóa bài tương lai):**
   - `frontend-specialist`: `quest-map.ts` (khóa ngày VN `<= todayVn`), `draft-store.ts`, `NextMissionHeroCard`, `MissionCard`, `QuestLobby`/`QuestWorldMap`, chặn toàn bộ route `/student/*`, input `dueDate` & khóa nút con mắt ở `/teacher/assignments`.
3. **Wave 3 (#2 Bảng vàng & Radar 3 lớp):**
   - `frontend-specialist` + `tdd-unit-test-specialist`: `player-radar.ts` + `player-radar.test.mjs`, `PlayerScoreRadar.tsx` (3 lớp polygon), `StudentLeaderboardSection.tsx` (dải tổng quan, Podium Top 3 pixel, biểu đồ cột tuần, Challenge trên đầu).
4. **Wave 4 (#1 Tiến hóa Streak + 5 kiểu đánh + 7 Ulti riêng):**
   - `frontend-specialist` + `tdd-unit-test-specialist`: `combat-engine.ts` (ngưỡng `2/4/6`, sai tụt 1 bậc, 5 `MotionArchetype`, chống lặp 2 đòn, bỏ tên anime, 7 Ulti ~2s), `pixel-sprites.ts` (4 bậc tiến hóa rõ rệt), `BattleVfxCanvas.tsx`, `VocabularyScene.tsx`, `audio.ts`, `combat-engine.test.mjs`.
5. **Bước 6 & 7 (Review độc lập & QA Verification):**
   - `reviewer-specialist` (CHỈ ĐỌC) đối chiếu git diff và `qa-e2e-specialist` chạy full `mvn test`, `tsc --noEmit`, `npm run lint`, `node src/tests/*.test.mjs`, `npm run build` + E2E Playwright.
