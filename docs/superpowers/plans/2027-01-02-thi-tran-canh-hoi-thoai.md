# Thị trấn (cảnh hội thoại) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Bài nghe chép và shadowing có `"scene"` chạy trong cảnh hero, học viên nói theo ba vòng không gợi ý tiếng Việt.

**Architecture:** Chỉ đổi frontend. `scene` nằm trong `LessonInfo` (`passage`), `cue`/`accept` nằm trong từng câu; server lưu nguyên. Logic thuần ở `src/lib/town/`, giao diện ở `src/components/town/`.

**Tech Stack:** Next.js 14, React 18, Three.js (bộ vẽ hero sẵn có), node --test.

**Spec:** docs/superpowers/specs/2027-01-02-thi-tran-noi-design.md

## Global Constraints
- Không dịch vụ, khóa, thư viện mới; không migration.
- Bài không có `scene` giữ nguyên cách chạy và tính điểm.
- Từ cần nhấn: IN HOA và đậm, chỉ đổi cách hiện. Câu của học viên: `speaker` = "Bạn".
- Không tiếng Việt của bài (`vi`, `tip`) trong lúc nghe/nói; chỉ sau nút "Xem nghĩa".
- Gợi ý vòng 3: im 4 giây hiện từ nhấn đầu, thêm 3 giây hiện mọi từ nhấn. Thời gian nói = mẫu × 1,3 + 2 giây, trong 4–12.
- Đạt: khớp ≥ 80%. Điểm câu = lần cao nhất. Chỉ gửi câu của "Bạn".
- Bề ngang từ 360px, nút ≥ 44px; "giảm chuyển động" thì hero đứng yên; dừng vẽ khi tab ẩn hoặc micro mở.

## Review Focus
- Bài cũ không có `scene` (kể cả `passage` kiểu cũ) → y như trước. (Task 1)
- Học viên im lặng hoặc máy không nghe ra → vẫn đi tiếp được, không treo. (Task 5)
- Sửa bài trong form rồi lưu → `scene`, `cue`, `accept` còn nguyên. (Task 1)
- Trình duyệt không nhận giọng / từ chối micro → báo rõ, vẫn nghe và đi tiếp. (Task 5)
- Giọng máy (không có file) → ẩn hàng cột mẫu, không lỗi. (Task 5)

### Task 1: Dữ liệu cảnh
**Files:** Create `src/lib/town/scene.ts`, `src/tests/town-scene.test.mjs`. Modify `src/lib/types.ts`, `src/lib/lesson-json.ts`.
**Produces:** `SceneId='restaurant'|'office'`; `SCENES: Record<SceneId,{label,npc,npcName}>`; `YOU='Bạn'`; `isYou(s): boolean`; `sceneOf(passage: unknown): SceneId|undefined`; `DictationSentence.cue?: string; accept?: string[]`; `LessonInfo.scene?: SceneId`.
- [ ] Test: parse JSON có `scene`,`cue`,`accept` giữ đủ; `lessonToJson` → parse lại còn nguyên; scene lạ → cảnh báo và bỏ; cảnh không có câu "Bạn" → lỗi; từ `stress` không có trong câu → cảnh báo; bài cũ → `sceneOf` undefined.
- [ ] Chạy thấy đỏ, viết code, chạy thấy xanh, commit.

### Task 2: Ba vòng, chấm, độ to
**Files:** Create `src/lib/town/rounds.ts`, `src/lib/town/loudness.ts`, `src/tests/town-rounds.test.mjs`. Modify `src/lib/sentence-notes.ts`.
**Produces:** `keyWords(s): string[]` (từ nhấn viết hoa, theo thứ tự trong câu); `hintLevel(silentSeconds): 0|1|2`; `micSeconds(sampleSeconds|null): number`; `scoreBest(s, heard): {accuracy, words, target}`; `startRound(previous?: {noText?: boolean}[]): 1|2|3`; `loudness(pcm: Float32Array, bins: number): number[]` (0..1).
- [ ] Test các giá trị biên ở Global Constraints; `scoreBest` chọn câu `accept` khớp hơn; heard rỗng → 0.
- [ ] Đỏ → code → xanh → commit.

### Task 3: Cảnh
**Files:** Create `scripts/town-scenes/{rooms.ts,build.mjs}`, `public/town/*.webp`, `src/lib/town/gestures.ts`, `src/components/town/SceneStage.tsx`, `src/tests/town-gestures.test.mjs`.
**Produces:** `gesture(mood:'idle'|'talk'|'listen'|'nod'|'scratch'|'wave', t:number, side:'npc'|'you'): {joints: DanceJoints, talking: boolean}`; `<SceneStage scene speaker="npc"|"you"|null mood frozen />`.
- [ ] Test: mọi mood trả góc hữu hạn; chỉ `talk` mấp máy miệng.
- [ ] Dựng ảnh lớp sau và quầy, mỗi khu < 250 KB; commit.

### Task 4: Chế độ Nghe
**Files:** Modify `src/app/student/dictation/[id]/page.tsx`, `SentenceNotes.tsx`, `DictationSentenceReview.tsx`.
- [ ] Bài có cảnh: hiện SceneStage, ẩn `vi`/`tip` khi làm; đúng thì hiện câu IN HOA + `cue`; xem lại có nút "Xem nghĩa". Bài cũ không đổi. Commit.

### Task 5: Chế độ Nói
**Files:** Create `src/components/town/SceneTalkBlock.tsx`. Modify `useSpeechRecorder.ts` (`start(onDone, seconds?)`), `app/student/shadowing/[id]/page.tsx`, `ShadowingReview.tsx`, `local-store.ts` (gửi `noText`), `types.ts`.
**Produces:** `<SceneTalkBlock sentences scene objective startAt onComplete isPractice />`, `onComplete(results: SentenceShadowingResult[])` chỉ gồm câu "Bạn", thêm `noText?: boolean`.
- [ ] Làm theo mục 2 và 3 của spec; commit.

### Task 6: Trạm và bản đồ
**Files:** Create `src/app/student/town/page.tsx`, `src/lib/town/lessons.ts`, test `src/tests/town-lessons.test.mjs`. Modify `QuestLobby.tsx`, `QuestLobby.module.css`, `LobbyProps.tsx`.
**Produces:** `townLessons(assignments, submittedIds): Record<SceneId,{assignment, done}[]>`.
- [ ] Test lọc theo cảnh và đếm chưa làm; làm giao diện; commit.

### Task 7: 6 bài mẫu
**Files:** Create `docs/town-lessons/*.json`, test `src/tests/town-content.test.mjs`.
- [ ] Test: cả 6 tệp parse không cảnh báo, mỗi tệp 7 câu, 3 câu "Bạn" đủ `cue`,`accept`,`stress`,`ipa`. Commit.

### Task 8: Chạy thật và rà soát
- [ ] Toàn bộ `npm test`, `npm run build`, `mvn test`.
- [ ] Chạy PostgreSQL + backend + frontend, giao bài, đi hết hai chế độ bằng trình duyệt tự động (nhận giọng giả lập), chụp 390px và 1440px, sửa lỗi thấy được.
