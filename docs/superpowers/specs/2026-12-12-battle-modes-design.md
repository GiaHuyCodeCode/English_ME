# Thiết kế: 3 chế độ khung chiến đấu (Simple / Normal / Cinematic)

Ngày: 2026-12-12 · Phạm vi: `ENGLISHTRACKER_NEXTJS/src/components/exercises/` (chủ yếu `vocabulary-blocks/`)
Tài liệu nền: `doc/BRAINSTORM_CINEMATIC_BOSS_ULTI.md` (phân tích video, đề xuất `CinematicDirector`).

## 1. Ý định

- Một số học viên **chỉ muốn làm xong bài**, khung chiến đấu làm họ chậm và rối → cần một nút tắt.
- Với người thích gameplay, anh muốn bản **hoành tráng nhất có thể** — nhưng **không giật, không lag**.
- Gom lại thành 3 chế độ: **Simple** (chỉ làm bài), **Normal** (như hiện nay), **Cinematic** (hoành tráng).

## 2. Quyết định đã chốt (với anh)

| Quyết định | Chốt |
|---|---|
| Ai chọn chế độ | **Học viên tự chọn**, không có khoá từ giáo viên |
| Lưu ở đâu | **Trên máy** (`localStorage`), không backend, không đồng bộ giữa thiết bị |
| Hướng xây | **Hồ sơ chế độ**: một `BattleMode` ánh xạ ra bộ cờ khả năng; các component đọc cờ, không nhân đôi scene |
| Đua ghost | **Đồng hồ chỉ đếm thời gian suy nghĩ + gõ**: dừng từ lúc trả lời đúng tới khi từ mới hiện, ở cả 3 chế độ. Ghost cũ (đếm cả animation) không đua chung với ghost mới: đổi phiên bản đua của dictation |
| Chế độ `test` (Trắc nghiệm) | **Giữ nguyên.** Anh đã yêu cầu bỏ, rồi huỷ yêu cầu đó. Trắc nghiệm nằm ngoài 3 chế độ: không đổi UI, logic hay backend |
| Công cụ khi xây | `impeccable` (UI, motion), `taste-skill` (chống AI slop), thư viện `pixelfx` (bản vendored `src/lib/pixelfx`, upstream patchgg/pixelfx-effect) cho mọi hạt/hiệu ứng pixel |

## 3. Mục tiêu / Không làm / Thất bại nếu

**Mục tiêu**
1. Simple: làm bài liền mạch, không arena, không chờ animation.
2. Normal: hành vi **không đổi** so với hiện tại.
3. Cinematic: thêm boss intro + ulti cut-away + các lớp dàn dựng, vẫn mượt trên iPhone Safari.
4. Đổi chế độ được ngay giữa bài, nhớ cho lần sau.

**Không làm**
- Không đồng bộ chế độ lên server; không cho giáo viên khoá chế độ.
- Không vẽ art minh hoạ mới cho Cinematic (dùng sprite/pixel FX có sẵn + hình procedural).
- Không đụng chế độ flashcard / synonym / test.

**Thất bại nếu (dù chạy được)**
- Chọn Simple làm học viên **mất quyền lợi**: streak, mốc đổi chiến binh, bảng xếp hạng chibi, ghost race phải tính y như Normal.
- Chọn Simple mà arena vẫn chạy ngầm (rAF, worker pixel FX, nhạc trận) — Simple phải nhẹ thật.
- Cinematic làm bài **chậm đi rõ rệt** hoặc có frame giật ở khoảnh khắc ulti.
- Normal bị thay đổi hành vi/hiệu năng do refactor.

## 4. Hiện trạng liên quan

- `DictationBlock.tsx:1778`: ô nhập dictation là `children` của `<VocabularyScene>` (render trong `styles.controls`). Ẩn scene = mất ô nhập.
- `DictationBlock.tsx:1197`: từ hiện tại **giữ trên màn hình tới khi exchange diễn xong** (`exchangeHoldMs = heroSequenceDurationMs(...)`, 850 ms – 4,8 s); scene báo xong qua `onHeroExchangeEnd`, có timer an toàn `+1200 ms`.
- `DictationBlock.tsx:1258/1268` → `VocabularyExercise.pauseBattleFor`: qua boss thì dừng đồng hồ bài `STAGE_CLEAR_PAUSE_MS` (900 ms).
- `DictationBlock.tsx:1516`: màn kết thúc cũng là một `VocabularyScene` (replay highlight, slow-motion).
- Logic trận (streak, `transformState`, `matchWarriors`, boss skill, `bonusTags`, `recordWin`) nằm trong `DictationBlock`, **không** trong scene → chạy được khi không có scene.
- `hitDamage` chỉ là hiển thị, không ảnh hưởng điểm.
- Có sẵn: `perf-flags.ts` (`?kill=`), `battle-flags.ts` (`?classic=`), `fx-budget.ts` + test ngân sách, `PerfProbe` + `perf-stats.ts` (`createFrameStats`), `fx-warmup.ts`, `skipKeyRef` (Enter bỏ qua exchange), `audioManager.startBattleMusic`.

## 5. Các hướng đã cân nhắc

| Hướng | Mô tả | Đánh đổi | Kết luận |
|---|---|---|---|
| **A. Hồ sơ chế độ** | `BattleMode` → `BattleProfile` (bộ cờ); scene/block đọc cờ | Phải tách cờ ra trong file lớn, nhưng đây cũng là bước P0 của `CinematicDirector` | **Chọn** |
| B. Ba component scene riêng | `SimpleScene`/`NormalScene`/`CinematicScene` | Normal & Cinematic trùng ~90% logic; fix hiệu năng dễ lệch giữa hai bản | Loại |
| C. Ẩn bằng CSS + overlay | Simple = `display:none`, Cinematic = chồng thêm overlay | Simple vẫn chạy rAF/worker; Cinematic chồng đúng chỗ đang giật | Loại (trái mục tiêu) |

## 6. Thiết kế

### 6.1 Hồ sơ chế độ

File mới `vocabulary-blocks/battle-mode.ts`:

```ts
export type BattleMode = 'simple' | 'normal' | 'cinematic';

export interface BattleProfile {
  arena: boolean;            // có render VocabularyScene không
  exchangeHold: boolean;     // giữ từ trên màn hình tới khi exchange xong
  stageClearPause: boolean;  // dừng đồng hồ bài khi qua boss
  battleMusic: boolean;
  bossIntro: boolean;        // cut-away giới thiệu boss
  ultiCutaway: boolean;      // cut-away 3 nhịp cho ulti mốc
  stagingExtras: boolean;    // letterbox, palette shift, parallax, whiteout...
  fxBudgetMs: number;        // trần ngân sách FX cho ulti (fx-budget)
}

export const BATTLE_PROFILES: Record<BattleMode, BattleProfile> = { ... };
export function readBattleMode(): BattleMode;           // localStorage 'me_battle_mode', mặc định 'normal'
export function writeBattleMode(mode: BattleMode): void;
export function useBattleMode(): [BattleMode, BattleProfile, (m: BattleMode) => void]; // hook, đồng bộ giữa tab qua 'storage' event
```

Giá trị: Simple = tất cả `false`; Normal = như hiện tại (`arena`, `exchangeHold`, `stageClearPause`, `battleMusic` = true, phần Cinematic = false, `fxBudgetMs = ULTI_PEAK_BUDGET_MS`); Cinematic = Normal + `bossIntro`, `ultiCutaway`, `stagingExtras` = true.

Cờ URL `?mode=simple|normal|cinematic` ghi đè cho tab (theo kiểu `battle-flags.ts`) để test/QA.

### 6.2 Nút chọn chế độ

- Công tắc 3 nấc `[ Simple | Normal | Cinematic ]` (segmented control), đặt trong **một hàng mảnh mới ngay trên khu làm bài của `DictationBlock`** — hàng này dùng chung cho cả 3 chế độ (ở Simple nó chứa luôn thanh tiến độ). *(Quyết định của em: thanh tiêu đề phòng bài trong `VocabularyExercise` không render ở dictation vì `isBattleMode`, nên không đặt ở đó.)* Hàng cao tối đa ~32 px để không chiếm chỗ trên mobile.
- Chỉ áp dụng cho `dictation`. Chế độ `test` (dù code coi là `isBattleMode`) **không đổi gì**.
- Đổi giữa bài: áp dụng **từ từ tiếp theo** (exchange đang chạy được chạy hết / hoặc kết thúc ngay nếu chuyển sang Simple). Không reset tiến độ.
- Chuyển từ Simple sang Normal/Cinematic: bắt đầu tải scene (sprite, worker) **ngay khi bấm**, trong lúc học viên làm nốt từ hiện tại; scene chỉ hiện khi đã sẵn sàng, từ đó mới vào chế độ mới. Không có màn chờ. *(Quyết định của em.)*
- Trên mobile: icon + chữ ngắn; có `aria-label` và `role="radiogroup"`.
- Gợi ý một lần: nếu đang Normal/Cinematic và bộ đo khung hình (6.5) thấy máy yếu → toast "Máy hơi chậm, thử Simple?" với nút chuyển. Đánh dấu đã gợi ý trong `localStorage`.

### 6.3 Simple

- `DictationBlock` render **khu làm bài trơn** (cùng `children` hiện truyền vào scene) trong một khung nhẹ, thay cho `<VocabularyScene>`; scene **không mount** → không rAF, không worker pixel FX, không nhạc trận, không preload sprite boss/hero.
- Thanh tiến độ mảnh: `completed/total` (+ ghost track nếu `ordered`, dùng lại `renderGhostTrack`).
- Logic trận vẫn tính đầy đủ trong `DictationBlock` (streak, form, warrior, seals, bonus, `recordWin`) → quyền lợi y nguyên.
- Nhịp: bỏ `exchangeHold` — trả lời đúng thì phát âm từ (như hiện tại, 180 ms) rồi sang từ sau sau một nhịp xác nhận ngắn cố định (**đề xuất 600 ms**, đủ thấy viền xanh đúng). Không gọi `onTriggerStageClear`.
- Sai: giữ nguyên luồng sửa lỗi hiện có (diff vàng, `WRONG_MIN_READ_MS`) — đây là phần học, không phải phần trận.
- Màn kết thúc: bảng kết quả (grade, review cards) **không** bọc trong scene, không replay highlight.
- Phản hồi nhẹ còn giữ: âm `playSuccess/playCombo`, rung, viền đúng/sai, số streak nhỏ.

### 6.4 Normal

Giữ nguyên hành vi. Thay đổi duy nhất: các chỗ đọc hằng số/cờ chuyển sang đọc `BattleProfile` (refactor không đổi hình). Phải qua: test hiện có, `fx-budget.test.mjs`, và so `PerfProbe` trước/sau không xấu đi.

### 6.5 Cinematic

Xây trên `CinematicDirector` (xem tài liệu nền §4): timeline dữ liệu `Shot[]` (`cutaway | transition | arena`), hàm thuần `shotAt(script, tMs)`.

**Nội dung "hoành tráng"** (đề xuất của em, theo thứ tự giá trị/chi phí):

| # | Hiệu ứng | Khi nào | Chi phí render |
|---|---|---|---|
| 1 | **Boss intro cut-away** ~2,4 s: tint màu boss → nền hoa văn xoay + boss hạ xuống + ground ripple → boss demo chiêu đặc trưng + marquee `tên · khu vực` → whiteout | Vào mỗi boss, **1 lần/boss/ngày** | Gameplay dừng; 1 bitmap + transform |
| 2 | **Ulti cut-away 3 nhịp** ~1,7 s: vũ khí cận cảnh → hero phóng to mắt nhắm → mắt sáng (`glowEyes`) + đổi palette + hạt bay → whiteout → payload trong arena | Mốc thăng cấp (5/10/15/20) và đòn kết liễu boss | Gameplay dừng; sprite phóng to + bitmap |
| 3 | **Letterbox** 2 thanh đen trượt vào trong toàn bộ exchange ulti | Mọi ulti | 2 div transform |
| 4 | **Palette shift arena** theo nguyên tố hero trong payload (tint bền 0,6 s) | Payload ulti | 1 lớp opacity |
| 5 | **Parallax nền 2–3 lớp** chạy nhẹ theo camera | Luôn bật ở Cinematic | Ảnh nền vẽ sẵn, transform |
| 6 | **Whiteout/flash** làm keo dán mọi lần chuyển cảnh | Mọi chuyển cảnh | 1 lớp opacity |
| 7 | **Boss phase 2 cut-away ngắn** (0,8 s, boss gầm + nền đỏ) khi vỡ nửa giáp | Mỗi boss 1 lần | Như #1 |
| 8 | **Stinger âm thanh** khớp nhịp cut-away (dùng `audioManager` sẵn có) | Cùng #1, #2, #7 | Không |

**Hợp đồng mượt (bắt buộc):**
1. **Cut-away dừng gameplay:** rAF exchange tạm dừng, worker pixel FX `pause` (đồng hồ exchange dịch theo thời gian dừng, như cách hit-stop đang làm với `exchangeStartRef`).
2. **Chuẩn bị trước, không trong khung nóng:** bitmap nền hoa văn, sprite phóng to, ảnh parallax được vẽ sẵn bằng `createImageBitmap` khi rảnh (`requestIdleCallback`, lúc bắt đầu bài và khi vào boss mới). Payload FX prewarm trong shot `transition` (`fx-warmup.ts`).
3. **Chỉ animate `transform` và `opacity`**; không `filter`, không đổi layout trong cut-away.
4. **Ngân sách:** mỗi shot cut-away khai báo chi phí; mở rộng `fx-budget.test.mjs` để fail khi kịch bản Cinematic vượt ngân sách (giống ulti hiện nay).
5. **Người gác khung hình:** dùng `createFrameStats` trong 2 exchange đầu của phiên và liên tục sau đó; nếu p95 > 33 ms hoặc > 3 frame > 50 ms trong một exchange → **tự hạ xuống Normal cho hết phiên** (không ghi đè lựa chọn đã lưu) và hiện toast nhỏ "Đã chuyển Normal để mượt hơn".
6. **Bỏ qua:** Enter/tap bỏ qua cut-away ngay (≤ 1 frame), nhảy tới whiteout ra.
7. **Bàn phím mobile mở** → bỏ cut-away, dùng cut-in 0,5 s hiện tại; letterbox/palette vẫn giữ.
8. `prefers-reduced-motion` → bỏ xoay nền, parallax, hạt; giữ 2 khung tĩnh của ulti.

**Trần thời gian thêm** *(quyết định của em)*: boss intro và cut-away đều chạy khi đồng hồ bài dừng và bỏ qua được; tổng thời gian dàn dựng Cinematic cộng thêm so với Normal **≤ 10 %** thời lượng một bài trung bình. Test ngân sách đo cả chi phí frame lẫn tổng ms cut-away của một bài mẫu.

**Thời gian làm bài:** `heroSequenceDurationMs` (nguồn sự thật cho `exchangeHoldMs`) nhận thêm `mode`/profile để cộng thời lượng cut-away → `DictationBlock` và scene luôn khớp nhau. Boss intro chạy lúc đồng hồ bài **đang dừng** (cùng cơ chế `pauseBattleFor`).

### 6.6 Phân rã thực hiện

1. **P0** `battle-mode.ts` + hook + cờ URL + nút chọn (Normal mặc định, Cinematic tạm = Normal).
2. **P1 Simple** trong `DictationBlock` (khu làm bài trơn, nhịp 600 ms, màn kết thúc không scene).
3. **P2** Tách `CinematicDirector` + chuyển cut-in/dim/freeze hiện có sang shot (Normal không đổi hình).
4. **P3 Cinematic**: người gác khung hình → boss intro → ulti cut-away → letterbox/palette/whiteout → parallax → phase 2 → stinger.

### 6.7 Kiểm chứng

- Unit test: `readBattleMode` (mặc định, giá trị hỏng, cờ URL), `BATTLE_PROFILES`, `shotAt`, `heroSequenceDurationMs` theo mode, logic hạ cấp của người gác.
- Test ngân sách mở rộng cho kịch bản Cinematic.
- Thủ công / Playwright: Simple không mount scene (không canvas arena, không worker), streak & đổi chiến binh vẫn ghi nhận; đổi chế độ giữa bài; `PerfProbe` iPhone: Normal không xấu đi, Cinematic không frame > 50 ms trong ulti.

### 6.8 Ulti theo nhân vật ("bành trướng lãnh địa") — cảm hứng, không sao chép

- Mỗi hero đã có `HeroIdentity.source { work, character }`, tên chiêu gốc và `ulti.staging` (K1–K12, K2 = domain). Cut-away Cinematic **dựng theo staging + palette/vũ khí của hero**, callout là tên ulti gốc (như hiện nay).
- Hình ảnh là **pixel art gốc của dự án** gợi lại tinh thần chiêu thức (màu, hình khối, nhịp), dựng từ pixelfx + sprite chibi có sẵn.
- **Không**: đồ lại/tracing khung hình anime, logo, ký hiệu thương hiệu riêng, giọng lồng tiếng hay nhạc gốc.

## 7. Để lại cho người xây

- Hình thức khung trơn của Simple và thanh tiến độ (theo design system hiện có).
- Tên/biểu tượng cụ thể của công tắc 3 nấc.
- Ngưỡng chính xác của người gác (giá trị trên là điểm khởi đầu, chỉnh theo đo thực tế).
- Cách vẽ procedural nền hoa văn và lớp parallax.
