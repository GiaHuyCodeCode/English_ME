# Kế hoạch triển khai: 3 chế độ khung chiến đấu (Simple / Normal / Cinematic)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Học viên tự chọn Simple (chỉ làm bài), Normal (như hiện nay) hoặc Cinematic (boss intro + ulti cut-away theo nhân vật), Cinematic mượt trên iPhone Safari; đua ghost chỉ đếm thời gian suy nghĩ + gõ.

**Architecture:** Một `BattleMode` lưu localStorage ánh xạ ra `BattleProfile` (bộ cờ). `DictationBlock` đọc profile: Simple không mount `VocabularyScene`; Cinematic thêm `CinematicDirector` — timeline `Shot[]` thuần dữ liệu, cut-away dừng gameplay + worker pixelfx, chỉ animate `transform/opacity`, có người gác khung hình tự hạ về Normal.

**Tech Stack:** Next.js / React (TypeScript), Canvas 2D, pixelfx (vendored `src/lib/pixelfx`, upstream patchgg/pixelfx-effect) chạy trong worker + OffscreenCanvas, test `node --test` (`npm test`), backend Spring Boot (Java, JUnit).

**Spec:** `docs/superpowers/specs/2026-12-12-battle-modes-design.md` (nền: `doc/BRAINSTORM_CINEMATIC_BOSS_ULTI.md`).

## Global Constraints

- Chế độ chỉ áp cho `dictation`. Lưu ở `localStorage` khoá `me_battle_mode`; mặc định `normal`; cờ URL `?mode=simple|normal|cinematic` ghi đè cho tab (sessionStorage, giống `battle-flags.ts`).
- Simple: **không mount** `VocabularyScene` (không rAF arena, không worker pixelfx, không nhạc trận); logic trận (streak, form, warrior, seals, bonus, `recordWin`, milestones đua) vẫn chạy y nguyên.
- Simple: trả lời đúng → sang từ sau sau **600 ms**; không gọi `onTriggerStageClear`.
- Normal: hành vi và hình ảnh **không đổi**.
- Cinematic: cut-away **dừng** rAF exchange + `pause` worker pixelfx; chỉ animate `transform`/`opacity`; bitmap vẽ sẵn bằng `createImageBitmap` khi rảnh; Enter/tap bỏ qua ≤ 1 frame; bàn phím mobile mở → bỏ cut-away (giữ cut-in 0,5 s cũ); `prefers-reduced-motion` → bỏ xoay nền, parallax, hạt.
- Người gác: p95 > 33 ms **hoặc** > 3 frame > 50 ms trong một exchange → hạ Normal cho hết phiên (không ghi đè lựa chọn đã lưu), toast "Đã chuyển Normal để mượt hơn".
- Thời gian dàn dựng Cinematic cộng thêm ≤ **10 %** thời lượng bài mẫu; boss intro **1 lần/boss/ngày**; ulti cut-away chỉ ở mốc thăng cấp (5/10/15/20) và đòn kết liễu boss.
- Thời lượng: boss intro ≈ 2 400 ms (300 + 500 + 1 200 + 300 + chừa), ulti cut-away ≈ 1 650 ms (350 + 450 + 600 + 250), boss phase 2 = 800 ms.
- Đua: đồng hồ dừng từ lúc trả lời đúng tới khi từ mới hiện (mọi chế độ); phiên bản đua dictation đổi sang `clock-v2`; ghost legacy (từ submission cũ) không dùng cho dictation.
- Ulti theo nhân vật: pixel art gốc gợi tinh thần chiêu; **không** tracing khung anime, logo, giọng/nhạc gốc. Callout là `ulti.name` có sẵn.
- Công cụ: task có UI/motion phải chạy skill `impeccable:impeccable`; trước khi đóng mỗi task có hình ảnh, chạy `taste-skill:taste-skill` ở chế độ review để bắt AI slop; mọi hạt/hiệu ứng pixel dùng pixelfx (catalog `pixel-fx-catalog.ts`), không viết hệ hạt mới.

## Review Focus

- **Tab bị ẩn giữa cut-away** (rAF ngừng): bài không được kẹt — timer an toàn kết thúc shot như `advanceTimer` hiện có. Test ở Task 8.
- **Đổi chế độ giữa một exchange** (Normal → Simple khi hero đang dash): từ hiện tại phải sang được, không treo `advance`. Test ở Task 4.
- **localStorage bị chặn** (Safari private, quota): `readBattleMode` trả `normal`, `writeBattleMode` không ném lỗi. Test ở Task 1.
- **Bàn phím mobile mở/đóng giữa cut-away**: bỏ cut-away ngay, không nhân đôi thời gian giữ từ. Test ở Task 8.
- **Đua ở Simple**: milestones vẫn ghi đủ `cards.length` mốc, đồng hồ không bị dừng vĩnh viễn khi từ cuối xong. Test ở Task 2.

---

### Task 0 (CHỜ ANH XÁC NHẬN): "Bỏ chế độ test"

Hai cách hiểu; chỉ làm khi anh chốt:
- **(a) Gỡ hẳn tab Trắc nghiệm**: liên quan `VocabularyExercise.tsx` (MODES, `isBattleMode`, `TestBlock`), `app/student/lessons/[id]/page.tsx`, `app/student/assignments/[id]/page.tsx`, `lib/vocab-review.ts`, `lib/auto-submit.ts`, backend `MODES = List.of("dictation","test")`. Cần quyết định bài giao kiểu `test` đã tồn tại sẽ mở thành gì (đề xuất: `dictation`).
- **(b) Chỉ loại `test` khỏi phạm vi 3 chế độ**: không cần code — các task dưới đã chỉ đụng `dictation`.

---

### Task 1: Hồ sơ chế độ `battle-mode.ts`

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/battle-mode.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/battle-mode.test.mjs`

**Interfaces:**
- Produces:
  - `type BattleMode = 'simple' | 'normal' | 'cinematic'`
  - `interface BattleProfile { arena; exchangeHold; stageClearPause; battleMusic; bossIntro; ultiCutaway; stagingExtras: boolean; fxBudgetMs: number }`
  - `BATTLE_PROFILES: Record<BattleMode, BattleProfile>`
  - `parseBattleMode(raw: string | null | undefined): BattleMode | null`
  - `readBattleMode(storage?: Pick<Storage,'getItem'|'setItem'> | null, search?: string, session?: ...): BattleMode`
  - `writeBattleMode(mode: BattleMode, storage?): void`
  - `useBattleMode(): { mode: BattleMode; profile: BattleProfile; setMode(m: BattleMode): void; demoted: boolean; demote(): void }` — `demote()` đặt profile hiệu lực = normal cho phiên, không ghi storage; đồng bộ tab qua sự kiện `storage`.
  - `SIMPLE_ADVANCE_MS = 600`

- [ ] **Step 1: Viết test thất bại** — `battle-mode.test.mjs`:
  - `readBattleMode(fakeStore({}))` → `'normal'`; với `me_battle_mode='cinematic'` → `'cinematic'`; giá trị hỏng `'ultra'` → `'normal'`.
  - storage có `getItem` ném lỗi → `'normal'`; `writeBattleMode('simple', throwingStore)` không ném.
  - `search='?mode=simple'` thắng storage `'cinematic'`.
  - `BATTLE_PROFILES.simple`: mọi cờ boolean `false`; `normal`: `arena/exchangeHold/stageClearPause/battleMusic` true, `bossIntro/ultiCutaway/stagingExtras` false, `fxBudgetMs === ULTI_PEAK_BUDGET_MS`; `cinematic` = normal + 3 cờ Cinematic true.
- [ ] **Step 2:** `cd ENGLISHTRACKER_NEXTJS && npm test` → FAIL (module không tồn tại).
- [ ] **Step 3:** Viết `battle-mode.ts` theo Interfaces (khoá `me_battle_mode`, URL override lưu `sessionStorage['me_battle_mode_tab']`).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat(battle): battle mode profiles stored per device`.

---

### Task 2: Đồng hồ đua chỉ đếm suy nghĩ + gõ

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/combat-engine.ts` (cạnh `createBattleClock`)
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx` (`finishWord`, `pauseBattleFor`)
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx` (prop mới `onWordShown`, gọi trong effect đặt `wordShownAt.current` ~dòng 714)
- Modify: `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/VocabularySessionService.java`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/race-clock.test.mjs`, `ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/service/VocabularySessionServiceTest.java`

**Interfaces:**
- Produces:
  - `type ClockHold = 'answer' | 'stageClear' | 'cutaway'`
  - `holdBattleClock(state: BattlePauseState, holds: ReadonlySet<ClockHold>, reason: ClockHold, nowMs: number): { state; holds }` — dừng khi tập rỗng → có phần tử.
  - `releaseBattleClock(state, holds, reason, nowMs): { state; holds }` — chỉ resume khi tập về rỗng.
  - `DictationBlock` prop `onWordShown?: () => void`.
  - `VocabularyExercise` expose `holdClock(reason)` / `releaseClock(reason)` (dùng lại ở Task 9 cho `'cutaway'`).

- [ ] **Step 1: Test thất bại** (`race-clock.test.mjs`): hold `'answer'` lúc 1000, hold `'stageClear'` lúc 1100, release `'stageClear'` lúc 1500 → vẫn dừng (`getEffectiveElapsedMs(state, 2000) === 1000 - start`); release `'answer'` lúc 2000 → chạy tiếp, `totalPausedMs === 1000`. Release lý do chưa hold → không đổi state.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Cài 2 hàm thuần. Trong `VocabularyExercise`: `finishWord` gọi `holdClock('answer')` *sau* khi push milestone; `onWordShown` → `releaseClock('answer')`; `pauseBattleFor` chuyển sang `holdClock('stageClear')`/`releaseClock('stageClear')`. Từ cuối cùng: không release (bài đã xong, milestone cuối đã ghi).
- [ ] **Step 4: Backend test thất bại**: `dictationRaceVersionUsesAnswerClock` — `version("dictation") != hash(fingerprint+":dictation")` và `version("test")` không đổi; `dictationIgnoresLegacySubmissionGhosts` — với `mode="dictation"`, `!ranked`, có submission hợp lệ → không có opponent `kind` legacy.
- [ ] **Step 5:** `Deck.version(mode)`: `hash(fingerprint + ":" + mode + ("dictation".equals(mode) ? ":clock-v2" : ""))`; khối `if (!ranked)` legacy thêm điều kiện `!"dictation".equals(mode)`.
- [ ] **Step 6:** `npm test` và `cd ENGLISHTRACKER_BACKEND && ./mvnw -q test -Dtest=VocabularySessionServiceTest` → PASS.
- [ ] **Step 7:** Commit `feat(race): race clock counts thinking and typing only; dictation ghosts move to clock-v2`.

---

### Task 3: Công tắc 3 nấc

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/BattleModeSwitch.tsx` (+ style theo design system hiện có)
- Modify: `DictationBlock.tsx` — hàng mảnh (≤ 32 px) ngay trên khu làm bài, render ở cả 3 chế độ.

**Interfaces:**
- Consumes: `useBattleMode()` (Task 1).
- Produces: `<BattleModeSwitch mode onChange compact? />` — `role="radiogroup"`, mỗi nấc `role="radio"` + `aria-checked`, phím mũi tên đổi nấc.

- [ ] **Step 1:** Chạy skill `impeccable:impeccable` cho component (segmented control 3 nấc, mobile: icon + nhãn ngắn, khớp phong cách pixel UI trong `doc/PHONG_CACH_UI_2D_PIXEL_ART.md`).
- [ ] **Step 2:** Viết component; gắn vào `DictationBlock`.
- [ ] **Step 3:** Toast gợi ý một lần: khi `PerfProbe`/frame guard (Task 5 — tạm stub `false` ở task này) báo máy yếu và chế độ ≠ simple → "Máy hơi chậm, thử Simple?" + nút; đánh dấu `localStorage['me_battle_mode_hinted']='1'`.
- [ ] **Step 4:** Playwright (chromium, viewport 390×844 và 1280×800, scale 1): mở trang dictation, bấm từng nấc, reload → nấc được nhớ; điều hướng bằng phím mũi tên. Chụp ảnh và tự xem.
- [ ] **Step 5:** `taste-skill:taste-skill` review ảnh chụp; sửa điều bị chỉ ra.
- [ ] **Step 6:** `npm run lint` sạch file mới; commit `feat(battle): three-way battle mode switch`.

---

### Task 4: Chế độ Simple

**Files:**
- Modify: `DictationBlock.tsx` (khối render ~1776 và màn kết thúc ~1516; tính `exchangeHoldMs` ~1197; gọi `onTriggerStageClear` ~1258/1268; nhạc trận)
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/SimpleFrame.tsx` (khung trơn + thanh tiến độ mảnh + ghost track nếu `ordered`)
- Modify: `combat-engine.ts` — thêm `exchangeHoldFor`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/battle-mode.test.mjs` (mở rộng)

**Interfaces:**
- Consumes: `BattleProfile`, `SIMPLE_ADVANCE_MS` (Task 1); `onWordShown` (Task 2); `BattleModeSwitch` (Task 3).
- Produces: `exchangeHoldFor(profile: BattleProfile, params: Parameters<typeof heroSequenceDurationMs>[0] & { cutawayMs?: number }): number` — Simple → `SIMPLE_ADVANCE_MS`; Normal → `heroSequenceDurationMs(params)`; Cinematic → Normal + `cutawayMs ?? 0`.

- [ ] **Step 1: Test thất bại:** `exchangeHoldFor(BATTLE_PROFILES.simple, ultiParams) === 600`; normal bằng `heroSequenceDurationMs(ultiParams)`; cinematic với `cutawayMs: 1650` = normal + 1650.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Cài `exchangeHoldFor`; `DictationBlock` dùng nó thay `heroSequenceDurationMs` trực tiếp. Khi `!profile.arena`: render `<SimpleFrame>` bọc đúng `children` đang truyền cho scene; không gọi `onTriggerStageClear`; không `startBattleMusic`; `advance` chạy bằng timer `SIMPLE_ADVANCE_MS` (không chờ `onHeroExchangeEnd`). Màn kết thúc: bảng grade + review cards, không `VocabularyScene`, không replay highlight.
- [ ] **Step 4:** Đổi chế độ giữa exchange: khi profile đổi sang simple lúc `advanceTimer` đang chờ → huỷ và `advance` sau `SIMPLE_ADVANCE_MS`; sang normal/cinematic → bắt đầu `import()` scene + `fx-warmup` ngay, chỉ chuyển render ở `wordEvent` kế tiếp khi chunk đã sẵn.
- [ ] **Step 5:** `npm test` → PASS. Playwright `?mode=simple`: không có `canvas` arena trong DOM, không có `Worker` pixelfx được tạo (spy `window.Worker`), hoàn thành 5 từ đúng → streak hiển thị 5 và milestones = 5; đổi Normal→Simple giữa dash → từ sau vẫn hiện.
- [ ] **Step 6:** `impeccable` + `taste-skill` review khung trơn (desktop + mobile).
- [ ] **Step 7:** Commit `feat(battle): simple mode — lesson without the arena`.

---

### Task 5: Người gác khung hình

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/frame-guard.ts`
- Modify: `VocabularyScene.tsx` (đẩy thời gian frame trong `tickBody`), nối `demote()` của `useBattleMode`, nối toast gợi ý Task 3
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/frame-guard.test.mjs`

**Interfaces:**
- Produces: `createFrameGuard(opts = { p95MaxMs: 33, spikeMs: 50, spikesMax: 3 }): { push(frameMs: number): void; endExchange(): 'ok' | 'demote' }`

- [ ] **Step 1: Test thất bại:** 60 frame 16 ms → `'ok'`; 4 frame 55 ms trong 60 → `'demote'`; 3 frame 55 ms → `'ok'`; p95 = 40 ms → `'demote'`; `endExchange` reset bộ đếm.
- [ ] **Step 2:** FAIL → **Step 3:** cài (dùng lại phần phân vị trong `perf-stats.ts` nếu export được) → **Step 4:** PASS.
- [ ] **Step 5:** Nối: chỉ chạy khi mode = cinematic (hạ cấp) hoặc 2 exchange đầu phiên (gợi ý Simple). Toast "Đã chuyển Normal để mượt hơn".
- [ ] **Step 6:** Commit `feat(battle): frame guard demotes cinematic on slow devices`.

---

### Task 6: `CinematicDirector` lõi (thuần)

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/cinematic-director.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/cinematic-director.test.mjs`

**Interfaces:**
- Produces:
  - `type ShotKind = 'cutaway' | 'transition' | 'arena'`
  - `interface Shot { kind; ms; layers?: CutawayLayer[]; palette?: { from: string[]; to: string[]; at: number }; particles?: { fx: PixelFxId; count: number }; enter?: 'whiteout' | 'tintFade' | 'cut'; exit?: 'whiteout' | 'cut'; sfx?: string; costMs: number }`
  - `type CutawayLayer = { type: 'sunwheel'; spin: number; color: string } | { type: 'prop'; weapon: WeaponKind } | { type: 'hero'; scale: number; eyes: 'closed' | 'glow' } | { type: 'boss'; drop: boolean; ripple: boolean } | { type: 'marquee'; text: string } | { type: 'letterbox' }`
  - `interface CinematicScript { id: string; shots: readonly Shot[]; skippable: boolean }`
  - `scriptMs(s: CinematicScript, kind?: ShotKind): number`
  - `shotAt(s, tMs): { index: number; shot: Shot; localU: number } | null` (null sau khi hết)
  - `skipTarget(s, tMs): number` — thời điểm bắt đầu shot `transition` cuối (whiteout ra)
  - `adaptScript(s, env: { keyboardOpen: boolean; reducedMotion: boolean }): CinematicScript` — keyboardOpen → bỏ mọi `cutaway`/`transition`; reducedMotion → `spin: 0`, bỏ `particles`.

- [ ] **Step 1: Test thất bại:** script [cutaway 350, cutaway 450, cutaway 600, transition 250]: `scriptMs === 1650`; `shotAt(s, 400)` → index 1, `localU ≈ 50/450`; `shotAt(s, 1650) === null`; `skipTarget(s, 100) === 1400`; `adaptScript(s, {keyboardOpen:true}).shots.length === 0`; reducedMotion → không còn `particles`, mọi `sunwheel.spin === 0`.
- [ ] **Step 2–4:** FAIL → cài → PASS.
- [ ] **Step 5:** Commit `feat(battle): cinematic director timeline`.

---

### Task 7: Chuyển cut-in/dim/freeze hiện có sang director (Normal không đổi hình)

**Files:**
- Modify: `VocabularyScene.tsx` (`castCutIn`, `ultiFx(styles.ultiDim…)`, hit-stop `freezeUntil` ~dòng 828–935)
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/cinematic-scripts.ts` (`normalUltiOverlay(ultColor, playMs): CinematicScript` — chỉ shot `arena` mô tả dim + cut-in như hiện nay)

**Interfaces:**
- Consumes: Task 6.
- Produces: `cinematic-scripts.ts` nơi Task 9–10 thêm kịch bản.

- [ ] **Step 1:** Ghi baseline: `?perf=1`, Playwright chromium với CDP `Emulation.setCPUThrottlingRate {rate: 4}`, chạy 1 ulti, lưu dòng `p50/p95/>33ms` của PerfProbe + ảnh chụp 3 thời điểm (gather, cut-in, pose).
- [ ] **Step 2:** Refactor: thời điểm bật dim/cut-in lấy từ `shotAt` của `normalUltiOverlay`; giữ nguyên class CSS và thời lượng.
- [ ] **Step 3:** `npm test` (đặc biệt `combat-engine`, `exchange-skip`, `ulti-stage*`, `style-invalidation`) PASS; lặp lại Step 1 → p95 không tăng quá 2 ms, ảnh trùng khớp bằng mắt.
- [ ] **Step 4:** Commit `refactor(battle): ultimate overlays driven by the cinematic director`.

---

### Task 8: Trình dựng cut-away + hợp đồng mượt

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/CinematicCutaway.tsx` (lớp phủ toàn arena, render shot `cutaway`/`transition`)
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/cutaway-art.ts` (vẽ sẵn bitmap: `sunwheel`, hero phóng to nearest-neighbor từ `drawHeroCombatSprite` với `glowEyes` false/true, vũ khí từ `WARRIOR_WEAPON`)
- Modify: `VocabularyScene.tsx` (dừng/tiếp rAF exchange, cộng thời gian dừng vào `exchangeStartRef` như hit-stop), `pixel-fx-client.ts` (thêm `pause()`/`resume()` nếu chưa có)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/cutaway-art.test.mjs`

**Interfaces:**
- Consumes: Task 6, `fx-warmup.ts`, `drawHeroCombatSprite`, `WARRIOR_WEAPON`.
- Produces:
  - `prepareCutawayArt(script: CinematicScript, ctx: { warriorId; form; studentName; bossId? }): Promise<CutawayArt>` (gọi trong `requestIdleCallback`, cache theo key)
  - `<CinematicCutaway script art startedAt onDone onSkip />`; `onDone` gọi khi hết hoặc **timer an toàn `scriptMs + 1200`** (tab ẩn).

- [ ] **Step 1:** Skill `impeccable:impeccable` cho motion của cut-away (nhịp đạo cụ → nhắm mắt → mở mắt + đổi palette, whiteout 150–300 ms).
- [ ] **Step 2: Test thất bại** (`cutaway-art.test.mjs`, logic thuần tách khỏi canvas): `cutawayArtKey` ổn định cho cùng input; danh sách bitmap cần cho một script đúng (script có `hero eyes:'glow'` và `'closed'` → 2 bitmap hero, không trùng).
- [ ] **Step 3:** Cài. Chỉ `transform`/`opacity`; hạt bay dùng pixelfx (`particles.fx`) qua worker *sau khi* worker resume — trong cut-away hạt vẽ bằng 1 bitmap sprite-sheet vẽ sẵn từ pixelfx, dịch bằng transform.
- [ ] **Step 4:** Enter/tap → `skipTarget`; bàn phím mở giữa chừng → `onDone` ngay; `prefers-reduced-motion` → `adaptScript`.
- [ ] **Step 5:** `npm test` PASS; Playwright: tab ẩn 3 s giữa cut-away (`page.evaluate` dispatch `visibilitychange` + chờ) → từ sau vẫn hiện; đo PerfProbe với CPU ×4: không frame > 50 ms trong cut-away.
- [ ] **Step 6:** `taste-skill` review ảnh chụp 3 nhịp.
- [ ] **Step 7:** Commit `feat(battle): cinematic cut-away renderer`.

---

### Task 9: Boss intro (Cinematic)

**Files:**
- Modify: `cinematic-scripts.ts` — `bossIntroScript(bossId: BossArchetypeId): CinematicScript`
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/boss-intro-seen.ts`
- Modify: `DictationBlock.tsx` (lúc vào boss mới / `greetBossId`), `VocabularyScene.tsx` (dùng `drawTelegraph` của `boss-stage.ts` cho shot demo)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/boss-intro.test.mjs`

**Interfaces:**
- Consumes: Task 2 `holdClock('cutaway')/releaseClock('cutaway')`, Task 8.
- Produces: `shouldPlayBossIntro(bossId, today: string, store): boolean`, `markBossIntro(bossId, today, store): void` (khoá `me_boss_intro_seen` = JSON `{ [bossId]: 'YYYY-MM-DD' }`).

- [ ] **Step 1: Test thất bại:** `scriptMs(bossIntroScript('magma_demon')) <= 2400`; shot đầu `enter: 'tintFade'` với màu `BOSS_ARCHETYPES.magma_demon.color`; có `marquee` chứa `name` và `area`; shot cuối `transition` `exit: 'whiteout'`; `shouldPlayBossIntro` true lần đầu, false sau `markBossIntro` cùng ngày, true ngày sau; storage hỏng → false (không chặn bài).
- [ ] **Step 2–4:** FAIL → cài cho cả 8 boss → PASS.
- [ ] **Step 5:** Nối: chỉ khi `profile.bossIntro`, đồng hồ bài giữ `'cutaway'` suốt intro, bỏ qua được.
- [ ] **Step 6:** Playwright `?mode=cinematic`: intro chạy lần đầu, không chạy lần 2 cùng ngày; Enter bỏ qua.
- [ ] **Step 7:** Commit `feat(battle): cinematic boss intro`.

---

### Task 10: Ulti cut-away theo nhân vật ("bành trướng lãnh địa")

**Files:**
- Modify: `cinematic-scripts.ts` — `ultiCutawayScript(warriorId: WarriorArchetypeId): CinematicScript`
- Modify: `DictationBlock.tsx` (truyền `cutawayMs` vào `exchangeHoldFor` khi là mốc thăng cấp hoặc đòn kết liễu boss), `VocabularyScene.tsx` (chạy cut-away trước payload; phần `arena` chỉ chạy các `UltiPhase` có `start >= 0.5`)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/ulti-cutaway.test.mjs`

**Interfaces:**
- Consumes: `HERO_IDENTITY[warriorId].ulti.{name, staging}`, `HERO_PALETTE`, `WARRIOR_WEAPON`, Task 6/8.
- Produces: `ULTI_CUTAWAY_MS = 1650`; `ultiCutawayScript` — 3 shot `cutaway` (350 prop / 450 hero `closed` / 600 hero `glow` + palette `from` → `to` màu hero + `particles`) + `transition` 250 whiteout. Biến thể theo staging: K2 (domain) nền `sunwheel` thay bằng nền đổi toàn màn theo `ulti.phases[0].fx` màn hình; các staging khác giữ `sunwheel` màu hero.

- [ ] **Step 1: Test thất bại:** với mọi `warriorId` trong `HERO_IDENTITY`: `scriptMs === ULTI_CUTAWAY_MS`; shot 3 có `eyes:'glow'` và `palette.to[0]` khác `palette.from[0]`; marquee/callout = `ulti.name`; hai hero cùng staging cho script khác nhau (palette hoặc prop).
- [ ] **Step 2–4:** FAIL → cài → PASS.
- [ ] **Step 5:** Chỉ kích hoạt khi `profile.ultiCutaway` và (promotion milestone 5/10/15/20 hoặc stage-clear ulti); các ulti khác giữ cut-in 0,5 s.
- [ ] **Step 6:** `impeccable` + `taste-skill` review 3 hero thuộc 3 school khác nhau (ảnh 3 nhịp mỗi hero); kiểm tra không có hình tracing/logo.
- [ ] **Step 7:** Commit `feat(battle): per-hero ultimate cut-away`.

---

### Task 11: Lớp dàn dựng mở rộng

**Files:**
- Modify: `cinematic-scripts.ts` (`letterbox`, `bossPhaseTwoScript(bossId)` 800 ms), `VocabularyScene.tsx` (palette shift payload 0,6 s, parallax 2–3 lớp), `../../../lib/audio.ts` (stinger: `playCinematicStinger('intro' | 'ulti' | 'phase2')`)
- Test: mở rộng `cinematic-director.test.mjs`

- [ ] **Step 1: Test thất bại:** `scriptMs(bossPhaseTwoScript(id)) === 800` cho mọi boss; letterbox có mặt trong mọi ulti Cinematic, không có ở Normal.
- [ ] **Step 2–4:** FAIL → cài → PASS. Parallax: ảnh nền vẽ sẵn 1 lần/boss, chỉ `translate3d`; tắt khi reduced-motion.
- [ ] **Step 5:** `impeccable` review motion; commit `feat(battle): letterbox, palette shift, parallax, phase-two cut-away, stingers`.

---

### Task 12: Ngân sách Cinematic + nghiệm thu

**Files:**
- Modify: `fx-budget.ts` (+ `cinematicAddedMs(lesson: { words: number; bosses: number; promotions: number; finishers: number }): number`), `ENGLISHTRACKER_NEXTJS/src/tests/fx-budget.test.mjs`

- [ ] **Step 1: Test thất bại:** mọi `Shot.costMs` trong mọi script ≤ `ULTI_PEAK_BUDGET_MS`; bài mẫu 20 từ, 3 boss, 4 mốc, 3 đòn kết liễu: `cinematicAddedMs` ≤ 10 % thời lượng Normal ước tính (`20 × (3 000 ms gõ + exchange Normal trung bình)`).
- [ ] **Step 2–4:** FAIL → cài → PASS (nếu vượt: rút ngắn shot, không nới ngân sách).
- [ ] **Step 5: Nghiệm thu** (Playwright chromium, CPU ×4, viewport iPhone 13): một bài đầy đủ ở mỗi chế độ; Normal p95 không xấu hơn baseline Task 7; Cinematic không frame > 50 ms trong ulti/intro; Simple không mount scene. Ghi kết quả vào `doc/BAO_CAO_BATTLE_MODES.md`.
- [ ] **Step 6:** Commit `test(battle): cinematic budget and acceptance report`.

---

## Thứ tự & phụ thuộc

```
T0 (chờ) ─ độc lập
T1 → T2 → T3 → T4          (giao được ngay: nút tắt trận + Simple + đua công bằng)
T1 → T5
T6 → T7 → T8 → T9 → T10 → T11 → T12
```
Mốc phát hành 1 = T1–T5 (anh có nút tắt khung chiến đấu). Mốc 2 = T6–T12 (Cinematic).
