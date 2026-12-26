# Random hero theo level và hai mục Luyện tập: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Hero Random hiện đúng level theo mốc streak; Luyện tập có mục Từ vựng và SR, 3 bài mỗi trang; luyện SR được Coin, MP.

**Architecture:** Chỉ sửa frontend. Level nằm trong `visualForm`; danh sách SR do `readLobbySchedule` trả về; luyện SR kết thúc bằng
`finishVocabularySession` (backend đã trả Coin/MP và không đụng điểm chính thức hay lịch ôn).

**Spec:** docs/superpowers/specs/2026-12-26-random-level-practice-tabs-design.md

## Global Constraints
- Level theo `transform.form` 0..4: ★1, ★2, ★3, ★4, ★4; hiện `max(sao riêng, sao mốc)`.
- Mỗi trang 3 bài. "Hero chỉ định", PvP, backend giữ nguyên.

## Review Focus
- Sai một câu sau mốc: hero tụt đúng một level (test Task 1).
- Rương trống: giữ hình theo `transform.form` như cũ (test cũ).
- Học viên lộ trình cá nhân không có thẻ đến hạn: mục SR hiện lời nhắn, không trắng (kiểm ở Task 2).
- Bài SR chưa nộp thật không được lọt vào Luyện tập (test Task 2).
- Luyện SR không gọi `submitVocabularyAssignment` (kiểm ở Task 3).

### Task 1: Level theo mốc
**Files:** `src/lib/gacha/battle-heroes.ts`, `src/tests/battle-chest-mode.test.mjs`
- [ ] Test: hero ★1 ở form 0..4 ra `[1,2,3,4,4]`; hero ★3 ra `[3,3,3,4,4]`.
- [ ] Chạy test, thấy fail; sửa nhánh Random của `visualForm`; chạy lại, pass; commit.

### Task 2: Mục Từ vựng và SR
**Files:** `src/lib/lobby-schedule.ts`, `src/components/map/QuestLobby.tsx`, `QuestLobby.module.css`, `src/tests/lobby-schedule.test.mjs`
**Produces:** `readLobbySchedule(...).srPractice: Assignment[]` (thẻ SR cá nhân đến hạn trước, rồi bài SR đã nộp, mới nhất trước).
- [ ] Test: `srPractice` chỉ gồm SR đã nộp và thẻ cá nhân; `done` không đổi. Fail, cài đặt, pass.
- [ ] Hai nút Từ vựng/SR, 3 thẻ mỗi trang, đổi mục về trang 1; thẻ SR cá nhân không gắn `practice`. Commit.

### Task 3: Coin, MP khi luyện SR
**Files:** `src/app/student/assignments/[id]/page.tsx`
- [ ] Khi `isPractice && type === 'repetition' && session.id`: `finishVocabularySession(...)`, `setResult` kèm `reward`, `refreshGachaState()`.
- [ ] `tsc --noEmit`, toàn bộ test, `next build`; chụp màn hình; commit, push.
