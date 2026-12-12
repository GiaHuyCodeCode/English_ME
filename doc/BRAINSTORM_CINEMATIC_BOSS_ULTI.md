# Brainstorm: chuyển cảnh Boss & Ulti kiểu "cinematic cut-away" và nâng cấp workflow khung chiến đấu

Ngày: 2026-12-12 · Nguồn tham khảo: video gameplay (35 s, game 2D điều khiển bằng cử chỉ tay, phong cách giấy cắt / hoa văn dân gian Việt) · Phạm vi code: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/`

> Chỉ học **nguyên lý dàn dựng**, không sao chép art, nhân vật hay bố cục của game trong video.

---

## 1. Phân tích video

### 1.1 Dòng thời gian

| Thời điểm | Sự kiện | Kỹ thuật |
|---|---|---|
| 0.0–3.5 s | Gameplay thường: chạy, nhặt xu, dây kéo nhân vật bằng tay | — |
| 3.6–4.0 s | **Vào boss**: lớp màu đỏ cam phủ dần lên cả webcam lẫn gameplay, tia nắng toả từ tâm | Cross-fade + tint toàn màn hình (không cắt cứng) |
| 4.0–4.4 s | Nền "mặt trời / bánh xe hoa văn" đỏ cam, boss chưa có | Thiết lập **sân khấu riêng**, gameplay biến mất hẳn |
| 4.4–5.0 s | Boss (tháp nhện) hạ xuống, vòng sóng elip lan dưới chân | Ground ripple = "trọng lượng" khi đáp |
| 5.0–5.8 s | Đèn pha quét trái-phải, chữ **tên boss chạy ngang** dải đen dưới | Boss **tự giới thiệu chiêu đặc trưng** (đèn pha = đòn sau này) + marquee tên |
| 5.8–6.2 s | **Whiteout**: màn hình trắng kem, mờ dần lộ lại gameplay có boss | Flash trắng làm "keo dán" che chỗ đổi cảnh |
| 6–9 s | Đánh boss: boss bắn tia đèn (xám → đỏ khi sắp gây sát thương) | Telegraph bằng **đổi màu tia** |
| 9.3–10.3 s | Người chơi giơ 2 tay làm cử chỉ → **Ulti 1** | Input cử chỉ = "nghi thức" kích hoạt |
| 10.3–10.9 s | Close-up: **ngón tay giữ cán quạt** trên nền vòng tròn đỏ | Shot 1: cận cảnh **đạo cụ**, chưa thấy mặt |
| 10.9–11.3 s | Nhân vật hiện sau quạt, **mắt nhắm** | Shot 2: lộ mặt, nín thở |
| 11.3–12.0 s | **Mắt mở** (đồng tử vàng), toàn khung **đổi bảng màu đỏ → vàng**, lúa/lá vàng bay | Shot 3: "power-on" = cùng 1 hình, đổi mắt + đổi palette + hạt bay |
| 12.0–12.3 s | Whiteout vàng kem | Keo dán quay về |
| 12.3–17 s | Trong gameplay: nhân vật cầm quạt khổng lồ, **bão hạt vàng** quét về boss, số sát thương | Payload thật sự xảy ra **trong arena**, sau cut-away |
| 20.5–21.5 s | **Ulti 2**: nhân vật như **con rối có dây treo**, dang tay, nền bánh xe đỏ | Motif rối — khớp với cơ chế "giật dây" của game |
| 21.5–22.3 s | Đổi palette **đỏ → xanh trời**, mắt trắng phát sáng, **hạc giấy** bay | Lại công thức: cùng pose, đổi palette + hạt |
| 22.5 s+ | Quay về arena, nhân vật bay lượn rải hạt sáng | — |

### 1.2 Công thức rút ra

1. **Cut-away thay vì overlay.** Khi ulti/boss intro, gameplay **biến mất hoàn toàn**, thay bằng 1–2 lớp minh hoạ tĩnh. Chi phí render lúc đó gần bằng 0 → không bao giờ giật đúng khoảnh khắc "đắt" nhất.
2. **3 nhịp cho ulti: Đạo cụ → Nhắm mắt → Mở mắt + đổi màu.** Nhịp 2 và 3 dùng **cùng một hình**, chỉ đổi mắt và palette. Rẻ mà cảm giác "bùng nổ" rất mạnh.
3. **Whiteout là keo dán.** Mọi lần chuyển cảnh (vào và ra) đều qua 1 flash sáng 150–300 ms. Đổi DOM, load sprite hay khựng frame đều bị che dưới lớp trắng.
4. **Payload để lại cho arena.** Cutscene chỉ "hứa", hiệu ứng thật (bão hạt, quạt khổng lồ) diễn ra sau khi quay lại gameplay → người chơi thấy nguyên nhân rồi mới thấy hệ quả.
5. **Boss intro dạy chiêu.** Boss vừa ra đã quét đèn pha — đúng đòn sẽ dùng. Sau đó telegraph (tia xám → đỏ) người chơi đã hiểu sẵn.
6. **Một ngôn ngữ hình ảnh nhất quán.** Bánh xe hoa văn mặt trời làm nền cho cả boss intro lẫn ulti; bảng màu ít (đỏ cam / vàng / xanh trời); motif bám cơ chế chơi (dây rối ↔ điều khiển bằng dây).
7. **Thời lượng ngắn:** boss intro ≈ 2.4 s, ulti cut-away ≈ 1.7–2 s.

---

## 2. Hiện trạng project (đọc từ code)

| Thành phần | File | Ghi chú |
|---|---|---|
| Điều phối exchange (dash, combo, freeze, cut-in, dim, camera) | `VocabularyScene.tsx` (~1.370 dòng, phần lớn trong một `useEffect` rAF) | Imperative: mỗi hiệu ứng tự tính `progress`, tự gắn/bỏ class |
| Cut-in ulti | `castCutIn()` trong `VocabularyScene.tsx` | Dải mặt 48×32 px trượt vào **0.5 s**, overlay trên arena đang chạy |
| Dim, burst, ring, tint | `ultiFx(...)` + CSS module | Overlay, gameplay vẫn render bên dưới |
| Sân khấu ulti trong arena | `ulti-stage.ts`, `boss-stage.ts` | Vẽ canvas mỗi frame, dưới pixel FX |
| Pha ulti theo dữ liệu | `hero-identity/*` (`UltiPhase { start, fx, shake }`) | **Đã data-driven** — điểm tốt để mở rộng |
| Pixel FX | worker + OffscreenCanvas (`pixel-fx-*.ts`) | Có budget, tối đa 14 effect sống |
| Boss vào trận | `entrancePulse` (1 span CSS) | **Chưa có boss intro** |
| Hằng số thời gian | rải trong `combat-engine.ts`, `VocabularyScene.tsx` | `ULTI_CHARGE`, `ULTI_POSE`, `ULTI_FREEZE_MS`, `HERO_TRANSFORM_MS`, `STAGE_CLEAR_PAUSE_MS`... |

Triệu chứng: khoảng **22/40 commit gần nhất** là `fix`/`perf`, phần lớn quanh khoảnh khắc ulti trên iPhone Safari (khoá 30 Hz, giữ overlay đã xong để khỏi tear-down, bỏ filter khi chạy...). Nguyên nhân gốc: khoảnh khắc nặng nhất (ulti) vừa phải chạy gameplay, vừa phải chồng overlay, vừa phải chạy pixel FX — **tất cả cùng một lúc, trên cùng một khung**.

---

## 3. Hội đồng bàn luận

**Kiến trúc sư trưởng.** Video giải bài toán perf bằng *thiết kế* chứ không bằng tối ưu: lúc đắt nhất thì không vẽ gameplay. Ta nên tách khái niệm **Shot** (một cảnh có thời lượng) ra khỏi vòng rAF của exchange. Exchange hiện tại là một timeline ngầm; hãy làm nó thành timeline tường minh gồm các shot nối nhau: `cutaway → transition → arena`.

**Chuyên gia Frontend/Render.** Cut-away = 1 `<canvas>` hoặc vài `<div>` phủ toàn arena, nội dung là sprite có sẵn phóng to nearest-neighbor (`drawHeroCombatSprite` đã hỗ trợ `glowEyes` → nhịp "mở mắt" **miễn phí**) + nền hoa văn vẽ procedural một lần vào bitmap rồi chỉ xoay bằng CSS `transform`. Trong lúc cut-away: **dừng rAF gameplay, pause worker pixel FX**, prewarm effect của payload (đã có `fx-warmup.ts`). Whiteout che lúc resume.

**Chuyên gia Problem-Solving (5 Whys).** Vì sao ulti giật? → frame nặng. Vì sao nặng? → overlay + gameplay + FX chồng nhau. Vì sao phải chồng? → cut-in được thiết kế là *overlay* trên trận đang đánh. Vì sao overlay? → không có khái niệm "tạm rời arena". ⇒ Gốc là **thiếu một tầng điều phối cảnh**, không phải thiếu tối ưu. Occam: thêm đúng một tầng `Director` thay vì thêm tiếp các mẹo 30 Hz.

**Chuyên gia Game Design / Learning UX.** Đây là app học từ vựng: mỗi giây cutscene là một giây không học. Quy tắc tần suất:
- Boss intro: **1 lần / boss / ngày**, bấm để bỏ qua, tắt khi bàn phím mobile đang mở.
- Ulti cut-away: chỉ ở **mốc thăng cấp** (streak 5/10/15/20, `HERO_FORM_MILESTONES`) và finisher boss; ulti thường giữ cut-in 0.5 s hiện tại.
- Tổng thời gian cut-away ≤ 1.8 s; phím Enter (đã có `skipKeyRef`) nhảy thẳng tới whiteout.

---

## 4. Đề xuất: `CinematicDirector`

### 4.1 Mô hình dữ liệu

```ts
type ShotKind = 'cutaway' | 'transition' | 'arena';

interface Shot {
  kind: ShotKind;
  ms: number;
  /** cutaway: lớp minh hoạ; arena: các UltiPhase như hiện nay */
  layers?: CutawayLayer[];
  palette?: { from: string[]; to: string[]; at: number }; // đổi bảng màu ở tỉ lệ `at`
  particles?: { kind: 'leaf' | 'crane' | 'ember' | 'spark'; count: number };
  enter?: 'whiteout' | 'tintFade' | 'cut';
  exit?: 'whiteout' | 'cut';
  sfx?: string;
}

type CutawayLayer =
  | { type: 'sunwheel'; spin: number }                      // nền hoa văn procedural
  | { type: 'prop'; prop: 'weapon' | 'fan' | 'scroll' }     // nhịp 1: đạo cụ cận cảnh
  | { type: 'hero'; scale: number; eyes: 'closed' | 'glow' } // nhịp 2–3
  | { type: 'boss'; drop: boolean; ripple: boolean }
  | { type: 'marquee'; text: string };

interface CinematicScript { id: string; shots: Shot[]; skippable: boolean; }
```

Hàm thuần `shotAt(script, tMs) → { shot, localU }` → test được bằng unit test, không cần DOM.

### 4.2 Kịch bản mẫu

**Ulti mốc thăng cấp (~1.8 s + payload):**
1. `cutaway` 350 ms — nền bánh xe màu hero, đạo cụ (vũ khí của warrior từ `WARRIOR_WEAPON`) cận cảnh, enter `tintFade`.
2. `cutaway` 450 ms — hero phóng to, mắt nhắm, nền xoay chậm.
3. `cutaway` 600 ms — `eyes: 'glow'`, đổi palette sang màu nguyên tố, hạt bay; tên ulti đập vào.
4. `transition` 250 ms — whiteout (prewarm FX payload ở đây).
5. `arena` — các `UltiPhase` hiện có, nhưng chỉ phần payload (start ≥ 0.5).

**Boss intro (~2.4 s):**
1. `transition` 300 ms — tintFade màu boss (`BOSS_ARCHETYPES[id].color`).
2. `cutaway` 500 ms — nền + boss hạ xuống, ground ripple.
3. `cutaway` 1.200 ms — boss demo chiêu đặc trưng (dùng telegraph trong `boss-stage.ts`), marquee `name · area`.
4. `transition` 300 ms — whiteout → arena.

### 4.3 Hợp đồng hiệu năng

| Shot | Gameplay rAF | Pixel FX worker | Chi phí mục tiêu |
|---|---|---|---|
| cutaway | **dừng** | pause + prewarm | 1 bitmap + vài transform CSS |
| transition | dừng | resume ở cuối | 1 lớp opacity |
| arena | chạy | chạy | như hiện tại |

`prefers-reduced-motion`: bỏ xoay nền và hạt, giữ 2 khung tĩnh (nhắm/mở mắt). Bàn phím mobile mở → bỏ qua cut-away, dùng cut-in 0.5 s cũ.

---

## 5. Lộ trình

| Giai đoạn | Việc | Rủi ro / ghi chú |
|---|---|---|
| **P0** | Viết ADR; tách `cinematic-director.ts` (hàm thuần + test); **chuyển cut-in, dim, freeze hiện có sang shot** mà không đổi hình | Refactor an toàn nhất, giảm kích thước `useEffect` lớn |
| **P1** | Boss intro cut-away (1 lần/boss/ngày, skippable) | Không đụng đường ulti đang nhạy cảm về perf |
| **P2** | Ulti cut-away 3 nhịp cho mốc thăng cấp + finisher | Đo bằng `PerfProbe` trên iPhone trước/sau |
| **P3** | Gói motif (tuỳ chọn): bánh xe hoa văn, hạc giấy, dây rối — gắn theo `hero-schools` | Thuần data, thêm `CutawayLayer` mới |

Chỉ số chấp nhận: không frame > 50 ms trong lúc ulti trên iPhone (PerfProbe); cutscene bỏ qua được trong ≤ 1 frame; tổng thời gian cutscene trung bình < 3 % thời lượng một bài.

---

## 6. Đồng thuận

| Lý thuyết | Thực dụng |
|---|---|
| Tối ưu từng hiệu ứng để mọi thứ chạy cùng lúc | **Đừng chạy cùng lúc**: cut-away che gameplay đúng lúc đắt nhất |
| Thêm effect để ulti "đã" hơn | Nhịp **đạo cụ → nhắm mắt → mở mắt + đổi palette** cho cảm giác mạnh hơn mà gần như không tốn render |
| Logic hiệu ứng nằm trong component | Timeline dữ liệu (`Shot[]`) + hàm thuần, giống `UltiPhase` đã làm tốt |
| Cutscene càng dài càng hoành tráng | App học: hiếm, ngắn, bỏ qua được |
