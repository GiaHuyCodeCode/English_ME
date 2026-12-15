# Kế Hoạch Nâng Cấp Toàn Diện Khung Chiến Đấu (Vocabulary Battle Arena) — Đồng Bộ Theo `DESIGN.md` (Dual-Portal)

> **Dự án:** ME ENGLISH (`ENGLISHTRACKER_NEXTJS`) · **Phạm vi:** `src/components/exercises/vocabulary-blocks/` & `src/lib/{hero-chibi,warrior-weapons,pixelfx}`  
> **Chuẩn thẩm mỹ & hợp đồng thiết kế (Single Source of Truth):** [DESIGN.md](../ENGLISHTRACKER_NEXTJS/DESIGN.md) (*Dual-Portal: Student 2D Quest World / Tower Learning × Authentic 16-bit Pixel Stage*) · **Impeccable** (Operate vs Experience) · **Taste Skill** (Anti-AI-Slop) · **patch/pixel-effects (`pixelfx`)** (244 hiệu ứng, 27 hue-shifted `PAL.*` ramps, 12 weather loops)  
> **Trạng thái:** **ĐÃ ĐIỀU CHỈNH ĐỒNG BỘ 100% VỚI `DESIGN.md` DUAL-PORTAL** (Student Portal `[data-portal="student"].tower-learning`, tương thích `GameStageShell` & `.tower-paper`, giữ nguyên 4 quyết định kỹ thuật cốt lõi cho 16-bit Pixel Stage) — **sẵn sàng chuyển sang Bước 2 (BD/ADR) & Đợt 0 (Baseline Benchmark).**

---

## Tóm Tắt Điều Chỉnh Theo `DESIGN.md` Mới (Dual-Portal Alignment)

1. **Sửa đúng ranh giới Portal (*The Portal Boundary Rule* trong `DESIGN.md`):**
   - `VocabularyScene` chạy trong **Student Portal (`[data-portal="student"].tower-learning`)**, nằm bên trong `GameStageShell` và thẻ `.tower-paper` — **không thuộc Teacher Admin (`[data-portal="teacher"]` Studio Ink & Acoustic Cobalt)**.
   - Bản plan trước nhầm lẫn khi áp bảng màu Teacher Admin (`#0B0E14`, `#0E121A`, `#131823`, `#232B3B`, `6/8/12px`) lên cả `.scene`, `.telemetryBar`, `.controls` và `.track`. Bản này sửa chuẩn theo **Tower Learning Workbench (`tower-learning.css` + `DESIGN.md`)**:
     - **Vỏ khung `.scene` & Telemetry Bar (Tower Night Cockpit):** Dùng đúng token **Outer Night Tower** (`--tower-night: #101424`, `--tower-panel: #171C30`, `--tower-line: #333951`, `--tower-text: #F6EFE4`, `--tower-muted: #B9BDD2`, `--tower-gold: #F1C583`), bo góc **Tower Learning** (`--radius-sm: 7px`, `--radius-md: 9px`, `--radius-lg: 13px`), đồng bộ hoàn toàn với `.tower-room-header` và `.tower-stage-progress`.
     - **Khu vực nhập liệu `.controls` (Warm Parchment Workbench):** Giữ nguyên nền giấy parchment **`hsl(var(--surface))` (`#F8F1E5` / `--tower-cream`)**, mực `--tower-ink` (`#30283A`), viền `#E4D6C3`, nút CTA `--tower-gold` (`#F1C583` + chữ `#2C2027`) và các màu ngữ nghĩa parchment (`--tower-cobalt: #1B4FA7`, `--tower-emerald: #1D6843`, `--tower-amber: #89490B`, `--tower-crimson: #A02237`) — tuyệt đối **không** sơn tối `#131823` làm lệch tông `.tower-paper`.
     - **Thanh đường đua `.track` (`GhostRunnerTrack`):** Dùng nền parchment rail **`hsl(var(--rail))`** + `border-t border-border` (khớp sẵn với `GhostRunnerTrack.tsx:43`), xóa sạch nền rêu cũ `#222f27`.
2. **Giữ nguyên 4 quyết định kỹ thuật đã chốt cho Battle Arena:**
   - **Tower Telemetry Bar:** Docked phía trên `.arena` (`--tower-night`/`--tower-panel`, `1px solid var(--tower-line)`, `0px` blur/glow, font local `IBM Plex Sans` + `IBM Plex Mono`, `>= 12px`, `tabular-nums`), đủ **3 cột**: Trái (`[Hero] · [Badge Đại Trường Phái] · [Tim Pixel] · [Ulti Gauge]`) · **Giữa (`Tiến độ ải / Stage Progress`)** · Phải (`[Boss/Ghost] · [HP Bar + lag trắng] · [3 ô Nộ]`); thu gọn **1 dòng** khi `data-keyboard-open` (phối hợp mượt với `.tower-stage[data-compact-battle="true"]` trong `tower-learning.css`).
   - **Weather (Reactive Domain Surge):** Đứng yên `~0 ms` lúc gõ; bung ở `backCanvas` (`z-index: 2`, `12–15 Hz`, `opacity: 0.30–0.50`, tối đa `0.75` khi Ulti) khi Combo Form 3+, Finisher/Ulti, Boss Phase 2 (`<= 50% HP`), hoặc **Domain Clash**.
   - **Mobile `data-keyboard-open` (Integer `1×`):** Khóa **1 nguồn sự thật `pxScale: 1 | 2 | 3`** (`data-px-scale` + `ResizeObserver`); tự hạ `1×` khi `.arena < 148px` (Hero `64×48`, Boss `96×72`, Arena `108–124px`).
   - **100% Pixel VFX (`pixelfx` Worker):** Toàn bộ 24 chiêu Boss, Ulti P1/P2, cảnh báo Parry `!`, khiên chặn, vỡ tim pixel, tan biến hạ gục Boss chạy trong `OffscreenCanvas` Worker, `Enter`-skip `< 16 ms`.
3. **Tách ranh giới màu Tower HUD vs 16-bit Pixel Stage (*The Semantic Integrity Rule*):**
   - Khóa cứng: **Tower Telemetry Bar & vỏ `.scene`** chỉ dùng hệ màu Tower Night (`#101424`, `#171C30`, `#333951`, `#F6EFE4`, `#B9BDD2`), điểm nhấn **Tower Gold `#F1C583`** / **Adventure Sky `#0B84C6` (`#5AB9FC` trên nền tối để đạt chuẩn tương phản WCAG AA)**, và màu trạng thái rõ nghĩa (**Emerald `#34D399`** / **Amber `#FBBF24`** / **Coral `#F87171`**). Xóa sạch rêu/teal cũ (`#576b55`, `#222f27`, `#27362e`, `#0f2028eb`), tím `.ghostHpFill` (`#a78bfa`), và việc để `--boss-color` (tím `#a855f7`/`#c084fc`) tràn lên viền `.arena` & `.bossHud`.
   - Các bảng màu nguyên tố (`PAL.shadow`, `PAL.arcane`, ...) chỉ dùng **bên trong 16-bit Pixel Stage** (`z-index: 1–4`), với viền mực `#090b12` và lõi trắng `#FFFFFF` thuần chỉ dành cho **1–2 frame va chạm**.
4. **Kiểm toán đủ 15 hạng mục CSS slop, font local, `prefers-reduced-motion` & ma trận unit test:** Bảo toàn danh sách triệt tiêu AI-slop 15 hạng mục, bổ sung chuẩn font local (`next/font/local` `src/app/fonts/*.woff2`) và ma trận kiểm thử cho cả 6 đợt.

---

## Tầm Nhìn Cốt Lõi: "Tower Learning Cockpit × Warm Parchment Controls × Authentic 16-bit Pixel Stage"

Khung chiến đấu mới khớp liền mạch với không gian **Tháp IELTS (`.tower-learning[data-portal="student"]`)** theo 3 tầng rõ ràng:

1. **Tower Night Telemetry Layer (`#171C30` / `#101424`):** Vỏ khung `.scene` (`border: 1px solid var(--tower-line)`, `border-radius: var(--radius-lg)` = `13px`, không blur/glow), `.telemetryBar` gắn mép trên `.arena`. Font local `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`, sàn cứng `>= 12px`). Điểm nhấn **Tower Gold `#F1C583`** & **Sky Accent `#5AB9FC`** (trên nền tối); màu trạng thái **Emerald `#34D399`** / **Amber `#FBBF24`** / **Coral `#F87171`**; **0% rêu/teal cũ hay tím tràn HUD**.
2. **Experience Layer — Authentic 16-bit Pixel Stage (`z-index: 1–4`):** Toàn bộ sân khấu, Hero (`64×48`), Boss (`96×72`), Ghost (`64×48`), vũ khí, 12 weather, vòng trận, 24 chiêu Boss, Ulti P1/P2, parry `!`, khiên, vỡ tim và hạ gục dùng **lưới pixel nguyên (`3×` / `2×` / `1×`)**, **27 ramp hue-shifted `PAL.*`**, viền mực ngoài `#090b12`, lõi trắng `#FFFFFF` chỉ dùng cho **1–2 frame va chạm** — không nét vector anti-alias, không `ctx.shadowBlur`, không CSS `filter: drop-shadow`, không `conic-gradient`, không `mix-blend-mode: screen`.
3. **Parchment Study Controls Layer (`.controls` & `.track`):** Gắn liền với `.tower-paper` (`#F8F1E5` surface, `hsl(var(--rail))` cho `GhostRunnerTrack`, `#30283A` deep plum ink, `#E4D6C3` warm border, `--tower-gold` CTA, `--tower-cobalt`/`--tower-emerald`/`--tower-amber`/`--tower-crimson` semantic ink) để ô gõ từ, nút nghe và phản hồi chính tả luôn giữ cảm giác đọc dễ chịu như trang sách học tập.

> [!IMPORTANT]
> **4 Bất Biến Không Thỏa Hiệp (Non-Negotiables)**
> 1. **FPS bằng hoặc MƯỢT HƠN hiện tại:** Main thread giảm `3–6 ms/frame` nhờ xóa lớp vector cũ & blur/filter; Worker giữ P95 `<= 8 ms` (desktop) và `<= 12 ms` (mobile); lúc đang gõ từ CPU gần như `0–1 ms`.
> 2. **Zero Business Mutation:** Không đụng logic điểm số, attempts, SRS 5 mốc, tiến độ Ghost Race hay khóa nhập liệu; bấm **Enter bỏ qua màn đánh tức thì (`< 16 ms`)**.
> 3. **Đồng nhất mật độ hạt pixel (No Mixels):** Một nguồn sự thật duy nhất `pxScale: 1 | 2 | 3` đồng bộ cho Hero, Boss, Ghost và `pixelfx` — Boss to lên nhờ **canvas gốc lớn hơn (`96×72`)**, không phóng đại pixel bị rỗ.
> 4. **Độ đọc từ vựng & hòa hợp Student Portal là số 1:** Giữ nguyên `.controls` parchment sáng rõ, phân tầng độ sáng 3 bậc cứng trong sân khấu (`Static Stage L=8–18%` → `backCanvas opacity <= 0.50 / 0.75 Ulti` → `Actors + frontCanvas`) + `prefers-reduced-motion: reduce` tắt mọi weather loop, rung màn hình và chớp đảo màu mà vẫn giữ sprite pixel tĩnh sắc nét.

---

## Phần 1: Kiểm Toán Hiện Trạng & Danh Sách Triệt Tiêu "AI Slop" (15 Hạng Mục Đã Xác Minh)

Dựa trên kiểm toán trực tiếp [VocabularyScene.tsx](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx), [VocabularyScene.module.css](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css), [BattleVfxCanvas.tsx](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/BattleVfxCanvas.tsx), [boss-art.ts](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/boss-art.ts), [boss-attack-vfx.ts](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/boss-attack-vfx.ts), [GhostRunnerTrack.tsx](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/GhostRunnerTrack.tsx), [tower-learning.css](../ENGLISHTRACKER_NEXTJS/src/app/tower-learning.css) và [hero-chibi.ts](../ENGLISHTRACKER_NEXTJS/src/lib/hero-chibi.ts):

| # | Dấu hiệu AI-Slop / Vi phạm `DESIGN.md` hiện tại | Vị trí thực tế trong mã nguồn | Phương án xử lý chuẩn `DESIGN.md` (Tower Learning) + `pixelfx` |
|---|---|---|---|
| **1** | **Boss nhỏ ngang Hero (`1:1`) & Boss 4–8 vẽ sơ sài** | `VocabularyScene.module.css:107-120, 295-296`; `VocabularyScene.tsx:1268` (`64×48`); `boss-art.ts:657-704` | Nâng Boss lên **`96×72` art px** (`2.25×` diện tích pixel), dựng 4-layer multi-part rig chi tiết cho đủ 8 Boss, giữ Hero & Ghost `64×48`. |
| **2** | **Lệch chuẩn màu Tower Learning (`DESIGN.md`): rêu/teal cũ + tím tràn HUD** | `CSS:7, 21-22, 29, 31, 104, 184-187, 215, 226, 235, 257, 457` (`#576b55`, `#222f27`, `#27362e`, `#0f2028eb`, `.ghostHpFill` `#a78bfa`, `--boss-color` tím `#a855f7`/`#c084fc` tràn lên viền `.arena` & `.bossHud`) | Chuẩn hóa theo **Student Portal — Tower Learning**: `.scene` & `.telemetryBar` dùng `--tower-night` (`#101424`), `--tower-panel` (`#171C30`), `--tower-line` (`#333951`), `--tower-text` (`#F6EFE4`), `--tower-muted` (`#B9BDD2`), `--tower-gold` (`#F1C583`), Sky Accent (`#5AB9FC` trên nền tối), Coral (`#F87171`), Amber (`#FBBF24`), Emerald (`#34D399`); `.controls` giữ nguyên parchment `hsl(var(--surface))` (`#F8F1E5`); `.track` dùng `hsl(var(--rail))`. Màu tím/nguyên tố chỉ ở trong Pixel Stage (`PAL.*`). |
| **3** | **Tạp kỹ CSS slop & oval/radial-gradient trên sân khấu pixel** | `CSS:21` (arena radial-gradient), `L136` (`.energyShield` oval 45%), `L526-539` (`.transformBurst` `repeating-conic-gradient` + `mix-blend-mode: screen`), `L694` (`[data-aura]::after`), `L790` (`[data-flow]::after`), `L812` (`phaseRing`), `L835` (`entrancePulse`), `L1053` (`.rageGlow`), `L1069` (`.screenCrack` SVG vector), `L1102` (`.ultiRing`), `L1114` (`.ultiTint`) | Xóa toàn bộ; thay bằng `pixelfx` thuần pixel (`transitions/shatter-wipe`, `transitions/slash-wipe`, `scifi/force-field`, `impacts/shield-block`, `holy/holy-pillar`, `status/rage`, `impacts/impact-frame`). |
| **4** | **24 chiêu Boss & Ulti cũ vẽ vector anti-alias** | `boss-attack-vfx.ts:122-160, 1047` (`arc`, `lineCap='round'`, glow alpha 40%); `BattleVfxCanvas.tsx:27-75` (`crispStroke`, vector particles/rings) | Chuyển **100%** 24 đòn Boss, Ulti P1/P2, parry, revive, shield sang `pixelfx` trong Worker → đồng nhất pixel art & giảm mạnh tải main thread. |
| **5** | **Weather & vòng trận vẽ ĐÈ lên mặt nhân vật** | `pixel-fx-layer.ts:382` (`draw(frame, undefined)`) + `BattleVfxCanvas.tsx:2483` (`z-index: 4` duy nhất) | Tách **2 `OffscreenCanvas` trong 1 Worker**: `backCanvas` (`z-index: 2`, sau `.actors`) và `frontCanvas` (`z-index: 4`, trước `.actors`). |
| **6** | **Ramp màu xỉn bùn & lạm dụng `#FFFFFF` do nhân RGB tuyến tính** | `pixel-fx-layer.ts:89-98` (`shade(primary, 0.3)` / `0.6`, gắn `'#ffffff'` ở đỉnh mọi `heroRamp`) | Thay bằng **27 Hue-Shifted `PAL.*` Ramps** (`pixelfx/core/color.js`) + bộ chuyển HSL dịch hue (bóng ngả lạnh, sáng ngả ấm). Giữ **`#FFFFFF` thuần chỉ cho 1–2 frame lõi va chạm**. |
| **7** | **Sát thủ FPS: `ctx.shadowBlur` & toàn bộ CSS `filter:` trên sprite/backdrop động** | `hero-chibi.ts:2127-2130` (`shadowBlur`); `CSS:119, 290, 491, 496-507, 562, 571, 609, 675, 687, 724, 727, 731, 747, 809` (`drop-shadow`, `brightness`, `grayscale`, `sepia`, `hue-rotate`) | Xóa toàn bộ `shadowBlur` và CSS `filter:` trên sprite/backdrop động; vẽ **viền mực `#090b12` + 1px pixel rim-light / hit-flash** thẳng trong pixel buffer; dùng GPU `opacity` cho dim nền. |
| **8** | **4 canvas parallax `480×78` scroll vô hạn gây méo pixel & tốn compositor** | `VocabularyScene.tsx:1167-1170`, `CSS:57-67` (cả vết nứt sàn `wearRef` cũng trôi ngang liên tục!) | Thay bằng **1 Static Pixel Stage Canvas (`z-index: 1`)** độ sáng thấp (`L = 8–18%`), đúng tỷ lệ art-grid (`0 ms/frame` ở trạng thái nghỉ, chỉ vẽ lại khi đổi Boss / Phase 2 / đóng dấu vết chiến trận). |
| **9** | **HUD chồng chéo, thiếu tên Hero/Trường phái & tràn chữ `< 12px`** | `CSS:324, 339, 601, 638, 771, 954` (`.6rem–.72rem` = `9.6–11.5px` ở `.bossTaunt`, `.momentLabel`, `.chargeCue`, `.progress`, `.bossHud small`, `.knockedLabel`, `.rageLabel`); `.heartsHud` vs `.ultiGauge` đè tọa độ; 3 cặp `::before`/`::after` đè nhau (`L694/790`, `L35/778`, `L645/736`) | Rút toàn bộ HUD lên **Tower Telemetry Bar** (docked row mép trên `.arena`, không `position: absolute` đè Boss): Trái (`Hero · Đại Trường Phái · Tim Pixel · Ulti`) · Giữa (`Tiến độ ải`) · Phải (`Boss/Ghost · HP+Lag · 3 ô Nộ`). Mọi chữ (kể cả `.bossTaunt` & `.feedbackRail`) khóa sàn cứng **`>= 12px` (`0.75rem`)** đúng *The Twelve-Pixel Floor Rule*. |
| **10** | **Vòng lặp animation trang trí vô hạn vi phạm `DESIGN.md` Don't** | `CSS:603, 632, 703, 786, 788, 1042, 1049, 1059` (`knockedBlink`, `ragePulse`, `heroAuraPulse`, `lastHeart`, `gaugeReady`, `auraPulse`) | Thay vòng lặp CSS nhấp nháy vô hạn trên Telemetry Bar bằng màu trạng thái rõ nét (`#F87171` / `#FBBF24` / `#F1C583`); hiệu ứng năng lượng trên sân khấu chuyển sang `pixelfx` theo sự kiện. |
| **11** | **Mixel `1.5×` trên Mobile & thiếu nguồn sự thật chung cho `pxScale`** | `CSS:308-316` (`96×72` trên grid `64×48`), trong khi `BattleVfxCanvas.tsx:2079` tự đo `Math.round(hero.rect.w / 64)` | Khóa **1 nguồn sự thật `pxScale: 1 | 2 | 3`** (`data-px-scale` từ `ResizeObserver` trên `.arena`): Desktop `3×`, Tablet/Mobile `2×`, Mobile `keyboard-open` (`< 148px`) `1×`. |
| **12** | **`prefers-reduced-motion` bị phân mảnh 6 nơi & chưa chặn weather/flash inversion** | `CSS:398, 717, 847, 888, 1075, 1121`; `pixel-fx-layer.ts` vẫn giữ frame chớp nếu chưa chặn `impactFrame` | Gom về **1 block `prefers-reduced-motion: reduce`** duy nhất trong CSS + chế độ `still` trong Worker tắt hoàn toàn weather loops, screen shake và flash inversions, giữ sprite pixel tĩnh sắc nét. |
| **13** | **`SchoolDef` còn quá mỏng** | `hero-schools.ts:23-53` chỉ có `{ name, tempo, hitFx, slash, entry }` | Mở rộng `SchoolDef` thêm: `macroGroup` (6 Đại Trường Phái), `paletteRamp`, `sparkRamp`, `weather` (surge + palette), `weaponProfile`, `stance`, `hitStopProfile`, `floorScar`. |
| **14** | **Warm-up ôm đồm & cấp phát lại `ImageData` khi trượt bàn phím** | `pixel-fx.worker.ts:18-43` (warm-up toàn bộ catalog lúc mount); `pixel-fx-layer.ts:368` (realloc ngay khi đổi 1px) | **On-Demand Scoped Warm-Up** (chỉ warm ~10–15 fx của Hero & Boss trận hiện tại) + **Resize Guard** (quantize bước nguyên + tạm khóa repaint weather `250ms` khi bàn phím trượt). |
| **15** | **Khớp hợp đồng kiểm thử tự động hiện hữu** | `pixel-fx-layer.test.mjs:23` khóa cứng kết quả `heroRamp` nhân RGB tuyến tính; `battle-vfx.test.mjs:55-56` mock `useRef` theo thứ tự cứng | Cập nhật test tương ứng ngay trong Đợt 2 & Đợt 3, giữ 100% bộ test combat + thêm benchmark FPS ở Đợt 0. |

---

## Phần 2: Kiến Trúc Tầng Lớp, Tower Telemetry Bar & Tỷ Lệ Integer Pixel Grid

### 2.1. Bố Cục Khung Chiến Đấu Trong Student Portal (`.tower-learning` / `.tower-paper`)

Thay vì dán các thẻ HUD `position: absolute` đè lên vùng đầu Boss, `.scene` xếp thành cấu trúc dọc gắn kết với **Tower Learning Workbench** (`border: 1px solid var(--tower-line)`, `border-radius: var(--radius-lg)` = `13px` trên desktop / `0` khi `data-keyboard-open`, `background: var(--tower-panel)`, `0px` blur/neon glow):

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ .telemetryBar (var(--tower-night)/var(--tower-panel) · 1px solid var(--tower-line)) │
│ [Hero · Badge 6 Đại Trường Phái (#F1C583) · Tim · Ulti] | [Stage · X/Y] | [Boss/Ghost · HP+Lag · 3 Nộ] │
├──────────────────────────────────────────────────────────────────────────────────┤
│ .arena (16-bit Pixel Stage · isolation: isolate · data-px-scale="3|2|1")         │
│   z1: Static Pixel Stage Canvas (L = 8–18%, low-sat, diegetic floor scars)       │
│   z2: backCanvas (OffscreenCanvas · 12–15 Hz · weather & magic circles)          │
│   z3: .actors (Hero 64×48 trái · Boss 96×72 hoặc Ghost 64×48 phải)               │
│   z4: frontCanvas (OffscreenCanvas · 30–60 Hz · slashes, impacts, boss fx)       │
│       + optional micro pixel weapon trail (< 0.4 ms)                             │
│   z5: .damageLayer / .ultiTitle / .bossTaunt (>=12px) / .feedbackRail (>=12px)   │
├──────────────────────────────────────────────────────────────────────────────────┤
│ .controls (hsl(var(--surface)) = #F8F1E5 Parchment · mực #30283A · CTA #F1C583)  │
│ .track (hsl(var(--rail)) Warm Parchment Rail · border-t border-border)           │
└──────────────────────────────────────────────────────────────────────────────────┘
```

- **Quy ước màu bắt buộc trên `.telemetryBar` (Tower Night Cockpit — `DESIGN.md` Student Portal):**
  - **Nền & Viền:** `background: var(--tower-panel)` (`#171C30`, hoặc gradient phẳng tối khớp `.tower-room-header`: `#242637` → `#171C30`), `border-bottom: 1px solid var(--tower-line)` (`#333951`).
  - **Trái (Hero):** Tên Hero (`var(--tower-text)` `#F6EFE4`, `IBM Plex Sans` 600, `>= 12px`) · Badge 6 Đại Trường Phái (nền `#F1C5831F`, viền `#F1C5834D`, chữ `var(--tower-gold)` `#F1C583`, `--radius-sm: 7px`, `12px`) · Tim Pixel (`#F87171` đang còn / `#333951` đã mất; khi gục hiển thị nhãn `GỤC! Gõ đúng để hồi sinh` nền `#F8717126` viền `#F871714D`, `12px`) · Thanh Ulti (track `var(--tower-night)` `#101424` viền `var(--tower-line)`, fill `#5AB9FC` chuyển `var(--tower-gold)` `#F1C583` khi sẵn sàng 4/5).
  - **Giữa (Stage Progress):** `IBM Plex Mono` `tabular-nums`, `>= 12px`, màu `var(--tower-muted)` `#B9BDD2` / số `var(--tower-gold)` `#F1C583` hoặc `var(--tower-text)` `#F6EFE4` (`stage.area · handled/seals.length`, hoặc `Cổng đấu` / `Cổng đã mở` / `Boss còn giáp`).
  - **Phải (Boss / Ghost):**
    - *Boss Mode:* Tên Boss (`#F6EFE4`, hậu tố `FINAL` dùng `#F87171`) · Thanh HP track `#101424` viền `#333951`, lag trắng `#F6EFE4`, fill `#F87171` (viền nhấn `var(--tower-gold)` `#F1C583` khi Phase 2, **không dùng `--boss-color` tím/xanh loang ra HUD**) · `HP X/Y` (`IBM Plex Mono` `tabular-nums`, `>= 12px`) · 3 ô Nộ (`#FBBF24` khi nạp, `#F87171` + nhãn `NỘ!` `12px` khi đầy `RAGE_MAX - 1`).
    - *Ghost Race Mode:* Tên đối thủ (`#F6EFE4`) · Thanh tiến độ Ghost fill **Sky Accent `#5AB9FC`** (đồng bộ họ xanh của `#0B84C6` trên nền tối, đạt WCAG AA, xóa vĩnh viễn gradient tím `#a78bfa`!) · `Còn X/Y` (`IBM Plex Mono` `tabular-nums`, `>= 12px`).
  - **`.controls` & `.track` (Parchment Workbench):**
    - `.controls` giữ nguyên `background: hsl(var(--surface))` (`#F8F1E5`), chữ `--tower-ink` (`#30283A`), input/CTA tuân thủ `tower-learning.css` (`--tower-gold` CTA, `--tower-cobalt`/`--tower-emerald`/`--tower-amber`/`--tower-crimson` cho phản hồi chính tả, `min-height: 44px` trên mobile).
    - `.track` dùng `background: hsl(var(--rail))` (khớp với `GhostRunnerTrack.tsx:43`, xóa `#222f27`).
  - **Mobile `data-keyboard-open` & `compactMobileBattle`:** Khi mở bàn phím ảo (và trên `GameStageShell` `data-compact-battle="true"`), `.telemetryBar` thu gọn thành **1 dòng cao `32–36px`** (`[Tim] [Ulti mini]` · `[X/Y]` · `[Tên gọn] [HP bar]` · `[3 ô Nộ]`), mọi chữ giữ `>= 12px`, giữ clearance `env(safe-area-inset-top)`.

### 2.2. Ma Trận Kích Thước & Tỷ Lệ Chuẩn Integer Pixel Grid

Một nguồn sự thật duy nhất `pxScale: 1 | 2 | 3` được tính từ `ResizeObserver` trên `.arena` + `keyboardOpen` rồi gắn `data-px-scale` lên `.arena` và truyền thẳng xuống `BattleVfxCanvas` / `pixel-fx-client`:

| Chế độ màn hình | Integer Scale (`pxScale`) | Hero (`64×48`) | Boss (`96×72`) | Ghost (`64×48`) | Chiều cao `.arena` | Trải nghiệm thị giác |
|---|---|---|---|---|---|---|
| **Desktop (`>= 900px`)** | **`3×`** | `192 × 144 px` | **`288 × 216 px`** | `192 × 144 px` | `288–336 px` | Boss sừng sững chiếm ~70% chiều cao sân khấu; Telemetry Bar nằm phía trên nên đầu Boss không bao giờ bị che. |
| **Tablet (`641–899px`)** | **`2×`** | `128 × 96 px` | **`192 × 144 px`** | `128 × 96 px` | `192–224 px` | Sắc nét `2×` đồng bộ Hero, Boss, Ghost và `pixelfx`. |
| **Mobile thường (`<= 640px`)** | **`2×`** | `128 × 96 px` | **`192 × 144 px`** | `128 × 96 px` | `172–192 px` | Hết lỗi mixel `1.5×`; vẫn đủ đường băng dash giữa 2 nhân vật. |
| **Mobile `keyboard-open`** | **`1×`** (khi arena `< 148px`) | `64 × 48 px` | **`96 × 72 px`** | `64 × 48 px` | `108–124 px` | Boss không bị cắt đầu, giữ tỷ lệ áp đảo `1.5:1`, giảm **4× pixel render** khi gõ phím. |

> [!TIP]
> **Ràng buộc kỹ thuật đi kèm:** Đổi `contactGap` trong `VocabularyScene.tsx:917` sang công thức động theo mục tiêu và `pxScale` (`isGhostMode ? 18 * pxScale : bossVisualHalfW + heroReach`) để khi Boss to lên `288px` (hoặc thu về `96px` khi mở bàn phím), Hero luôn dừng chém chuẩn mép giáp trước của Boss thay vì đâm xuyên vào giữa bụng Boss.

### 2.3. Nâng Cấp Mỹ Thuật 100 Hero Chibi (Qua Engine Chung `hero-chibi.ts`)

Nâng cấp **động cơ dựng hình chung `hero-chibi.ts`** để 1 lần nâng cấp làm đẹp đồng loạt cả **100/100 chiến binh** (bảo toàn art grid `64×48`, `getHeroRigPoints`, lobby `QuestLobby` và Ghost Race):

1. **Hue-Shifted 3-Step Pixel Shading & Selective Outline:**
   - Tóc, áo choàng, giáp, da chuyển sang **3 bậc màu dịch sắc**: *Shadow* (dịch lạnh + tối), *Midtone*, *Highlight* (dịch ấm + specular 1px theo nguồn sáng trên-trái chuẩn `pixelfx`).
   - Viền ngoài giữ cứng ink **`#090b12`**; nét chia bên trong dùng màu tối cùng họ (selective outline).
   - Xóa vĩnh viễn `ctx.shadowBlur` (`hero-chibi.ts:2127`). Khi Form 2–4 hoặc tụ Ulti, vẽ **1px pixel rim-light** thẳng trong buffer + hạt aura trên `backCanvas`.
2. **Thế Đứng & Nhịp Thở Riêng Theo 6 Đại Trường Phái (School Idle Stances):**
   - *Kiếm Đạo:* Tay đặt chuôi kiếm / thế kiếm chéo, tóc & vạt haori phất chu kỳ 4-frame (`12 fps`), lưỡi kiếm lóe 1px glint.
   - *Quyền Cước:* Chân tách rộng, vai nhún nhịp boxer, đốm khí bốc nhẹ từ nắm đấm ở Form 2+.
   - *Ẩn Sát:* Tư thế cúi thấp sẵn sàng lao, khăn choàng / băng đầu rung gió, kunai/đoản kiếm giấu ngược tay.
   - *Chú Thuật & Ma Đạo:* Một tay kết ấn hoặc nâng trượng, điểm sáng nguyên tố xoay quanh bàn tay.
   - *Thợ Săn & Trường Binh:* Thương/lưỡi hái tì chéo vai, đầu mũi binh khí lóe sáng.
   - *Giả Kim & Kịch Bản:* Sách/lá bài/vòng giả kim mini lơ lửng nhịp nhàng ngang hông.
3. **Tinh Luyện 10 Nhóm Vũ Khí Sắc Nét (Gom từ 53 `WeaponKind`):**
   1. **Katana / Nichirin / Nodachi:** Lưỡi cong nhẹ, sống kiếm sáng, tsuba chi tiết, nguyên tố liếm dọc sống lưỡi khi Form >= 1.
   2. **Đại Kiếm / Cleaver / Demonblade:** Bản to 4–5px có rãnh máu (fuller), vết mẻ chiến trận, chuôi quấn vải.
   3. **Song Kiếm / Song Đoản / ODM:** Hai tay hai sắc lưỡi rõ, bình khí ODM có dây thép khi lao.
   4. **Thương / Kích / Giáo:** Cán dài có tua vải bay theo chuyển động, mũi thương lá lúa ánh thép.
   5. **Lưỡi Hái Tử Thần:** Lưỡi cong sâu 2 tầng màu + vệt khói lạnh đuôi lưỡi.
   6. **Quyền Thủ / Găng / Móng Vuốt:** Băng tay/găng thép có khớp ngón sáng, charge bọc khối pixel góc cạnh.
   7. **Nhẫn Cụ (Kunai / Shuriken / Xích):** Kunai vòng chuôi + bùa giấy; xích nối mắt sáng-tối.
   8. **Trượng / Đũa Phép / Quạt Chiến:** Ngọc đa diện xoay sáng ở đỉnh trượng; nan quạt tối-sáng rõ.
   9. **Ấn Chú / Ma Đạo Thư / Bài / Bút Mực:** Sách mở trang sáng, lá bài xoay cạnh, bút thấm mực có giọt mực đầu lông.
   10. **Cơ Giới / Cưa Máy / Buster:** Lưỡi cưa chạy hoạt ảnh 2-frame, pháo tay có nòng nạp sáng.
4. **Nâng cấp 48 Hero Expansion (`NEW_WARRIORS`):** Tự động kế thừa bảng phụ kiện theo Trường phái (khăn choàng, haori, sừng/vòng ấn, dấu vết mặt, màu da đa dạng).

### 2.4. Tái Thiết Kế 8 Boss "To · Lực · Dữ Tợn" (`96×72` 4-Layer Multi-Part Rig + 100% `pixelfx`)

Mỗi Boss trên canvas **`96×72`** dựng thành **4 lớp độc lập**:
- **Lớp 1 (Back Props — động):** Cánh, đuôi rồng, áo choàng rách, sừng hào quang, đền chú phía sau lưng.
- **Lớp 2 (Body/Armor — CACHED theo `(bossId, damage, enraged, shadow)`):** Giáp trụ, cơ bắp, xương sườn, vết nứt phát sáng (chỉ vẽ lại khi HP đổi ngưỡng hoặc sang Phase 2 → tiết kiệm tới **80% chi phí vẽ main thread**).
- **Lớp 3 (Head/Face/Jaw — động):** Đầu to rõ, mắt phát sáng, hàm mở rộng gầm/cười lộ răng nanh, sẹo/ấn chú cháy rực.
- **Lớp 4 (Foreground Weapon/Claws — động):** Vũ khí/móng vuốt/cánh tay khổng lồ vung khi `windup`, quét khi `attack`, đập nứt sàn khi `flex`.

#### Bảng Đặc Tả Tạo Hình, Phase 2 Lột Xác & Bộ Chiêu 100% `pixelfx` Cho Cả 8 Boss

| # | Boss (`BossArchetypeId`) | Tạo hình `96×72` Dữ Tợn & Silhouette Khổng Lồ | Lột Xác **Phase 2 (`<= 50% HP`)** | Palette `PAL.*` & Weather Boss (Pixel Stage) | Charge → 3 Đòn Thường (`pixelfx`) | Ulti P1 → Ulti P2 "Tận Thế" (`pixelfx`) | Hiệu ứng Hạ Gục |
|---|---|---|---|---|---|---|---|
| **1** | **`spectral_lich`**<br>Ainz · Chúa Tể Xương | Đầu lâu vương miện gai, vai áo choàng rộng `~78px`, ngọc đỏ giữa lồng ngực, quyền trượng đầu rắn phát hắc hỏa xanh. | Áo choàng rách dựng, 2 hốc mắt cháy lửa băng kéo đuôi dài, 4 đầu lâu ma trơi bay vòng quanh. | `PAL.ice` + `PAL.bone` + `PAL.shadow`<br>Weather: `fog` (lạnh) | `spellCharge` → `scytheReap` / `chainLightning` / `necroSkulls` | **Chuông Tử Thần:** `timeStop` + `soulDrain` + `graspingHands`<br>**P2 Tang Lễ Vạn Hồn:** `eclipse` (`back`) + `darkExplosion` + `necroSkulls` | `spawn/soul-rise` + `spawn/disintegrate` |
| **2** | **`magma_demon`**<br>Akainu · Đô Đốc Dung Nham | Vai đô con đồ sộ, áo choàng đô đốc tung bay, nửa thân & tay phải hóa dung nham nhỏ giọt, mắt vàng dưới mũ lưỡi trai. | Hai cánh tay hóa dòng dung nham sôi sục, mặt sàn dưới chân nứt đỏ rực, cột khói đen bốc từ vai. | `PAL.lava` + `PAL.fire` + `PAL.smoke`<br>Weather: `fallingLeaves` (`PAL.ember` — mưa tro than) | `fireRing` (`back`) → `flamethrower` / `fireBreath` / `flamePillar` | **Lưu Tinh Hỏa Sơn:** `meteor` ×2 + `smallExplosion`<br>**P2 Hỏa Ngục Thiên Thạch:** `meteor` ×3 + `fireTornado` + `bigExplosion` | `spawn/dissolve-burn` |
| **3** | **`crimson_juggernaut`**<br>Reiner · Titan Thiết Giáp | Thân hình bè ngang `~84px`, giáp xương trắng-xám chia mảng cơ đỏ thẫm, hơi nước trắng phì từ khe giáp, vai húc khổng lồ. | Mảnh giáp ngực vỡ lộ thớ cơ bốc hơi nóng, vết nứt rune đỏ chạy khắp vai, hàm mở gầm vang. | `PAL.blood` + `PAL.stone` + `PAL.dust`<br>Weather: `fog` (`PAL.dust` — hơi nước & bụi đá) | `quake` → `hammerSmash` / `groundSlam` / `boulder` | **Titan Hóa · Thiết Giáp:** `lightningStrike` + `groundSlam`<br>**P2 Thiết Giáp Quá Tải:** `earthSpike` liên hoàn + `nuke` (thu nhỏ `PAL.ember`) | `explosions/dirt-explosion` + `impacts/heavy-landing` |
| **4** | **`shadow_monarch`**<br>Ashborn · Quân Vương Bóng Tối | Giáp kỵ sĩ đen cao sắc lẹm, mũ trụ mào lông khói tím bay ngược, đại kiếm hắc ảnh sau lưng, vũng bóng tối loang dưới chân. | Khói hắc ảnh bùng thành đôi cánh bóng khổng lồ, mắt cháy tím-trắng, bóng lính chĩa giáo trên `backCanvas`. | `PAL.shadow` + `PAL.arcane`<br>Weather: `fog` (`PAL.shadow`) | `shadowTendrils` (`back`) → `summonRise` / `doubleSlash` / `graspingHands` | **Trỗi Dậy!:** `spawnPortal` + `summonRise` ×3 + `darkExplosion`<br>**P2 Vương Quốc Bóng Đêm:** `blackHole` (`back`) + `shadowFlames` + `darkExplosion` | `spawn/spawn-portal` |
| **5** | **`curse_king`**<br>Sukuna · Vua Nguyền Ấn | **4 cánh tay cơ bắp** (2 tay kết ấn, 2 tay vung vuốt), hình xăm đen khắp mặt & ngực, **4 mắt trắng rực**, miệng thứ hai nhe răng nanh trên bụng. | Miệng bụng mở to gào cười, ấn chú chuyển rực đỏ máu, bóng đền thờ đầu lâu (Shrine) hiện ở `backCanvas`. | `PAL.blood` + `PAL.fire`<br>Weather: `rain` (`PAL.blood` — mưa huyết chú) | `hexSigil` (`back`) → `clawSwipe` / `daggerFlurry` (`PAL.blood`) / `fireball` (`PAL.fire`) | **Phục Ma Ngự Trù Tử:** `hexSigil` + `spinSlash` ×2 + `slashWipe`<br>**P2 Vạn Ấn Huyết Ngục:** `eclipse` (`PAL.blood`) + `flamePillar` + `bigExplosion` | `spawn/disintegrate` (`PAL.blood`) |
| **6** | **`six_eyed_swordsman`**<br>Kokushibo · Kiếm Quỷ Lục Nhãn | Dáng kiếm sĩ quỷ uy nghiêm, bờm tóc đỏ dựng dài, **6 mắt vàng-tím 3 tầng**, trường kiếm thịt `~40px` gắn mắt quỷ, kimono kẻ ô. | Lưỡi kiếm mọc gai chia nhánh, vầng trăng huyết treo sau lưng (`backCanvas`), 6 mắt cắt tia ngang. | `PAL.arcane` + `PAL.blood` + `PAL.metal`<br>Weather: `clouds` + `cherryBlossoms` (`PAL.blood`) | `eclipse` (`back`) → `swordSlash` / `doubleSlash` / `energyDisc` (`PAL.arcane`) | **Nguyệt Thức Thập Lục:** `energyDisc` ×3 + `spinSlash` + `iceShatter` (`PAL.arcane`)<br>**P2 Huyết Nguyệt Trảm:** `eclipse` + `slashWipe` + `darkExplosion` (`PAL.blood`) | `spawn/shatter-death` (`PAL.arcane`) |
| **7** | **`ant_emperor`**<br>Beru · Hoàng Đế Kiến | Thân kiến chiến binh đen bóng giáp đốt nhọn, đôi càng hàm nanh kẹp lớn, cánh gân xanh dạ quang rung cao tốc, móng nhỏ độc. | Cánh bung toàn cỡ rung 30fps, hàm tách rộng gào thét, khí độc xanh bốc từ lưng, mắt đỏ-vàng điên dại. | `PAL.poison` + `PAL.shadow`<br>Weather: `fireflies` (`PAL.poison` — bầy trùng độc) | `quake` → `clawSwipe` (`PAL.poison`) / `acidSplash` / `poisonCloud` | **Vạn Kiến Triều Vương:** `sporeBurst` + `clawSwipe` ×2 + `groundSlam`<br>**P2 Tổ Mẫu Thức Tỉnh:** `poisonCloud` (`back`) + `acidSplash` + `plasmaExplosion` (`PAL.poison`) | `nature/spore-burst` + `spawn/poof` |
| **8** | **`storm_dragon`**<br>Kaido · Long Vương Lôi | Khổng lồ bậc nhất: cặp sừng cong dữ tợn, áo choàng lông vũ, **chùy sắt gai Kanabo** rực sét, đuôi rồng xanh có vảy quấn mây giông. | Mây lửa & sét quấn quanh thân, mắt cháy vàng rực, luồng hỏa long & sấm chớp giăng trên `backCanvas`. | `PAL.electric` + `PAL.volt` + `PAL.fire`<br>Weather: `storm` (`PAL.electric` + `PAL.volt`) | `stormCloud` (`back`) → `hammerSmash` (`PAL.volt`) / `chainLightning` / `tornado` | **Long Tức Lôi Viêm:** `fireBreath` + `lightningStrike` + `flamePillar`<br>**P2 Cửu Thiên Lôi Long:** `storm` (`back`) + `fireTornado` + `bigExplosion` (`PAL.volt`) | `explosions/plasma-explosion` |

---

## Phần 3: Hệ Thống Trường Phái, Hue-Shifted Palettes, Vũ Khí & 12 Weather (`patch/pixel-effects`)

### 3.1. Cấu Trúc 2 Cấp: 6 Đại Trường Phái → 16 Tiểu Trường Phái (`SchoolId`)

Giữ nguyên 16 `SchoolId` tương thích ngược 100% với **100 hero** trong `hero-identity/*`, gom dưới **6 Đại Trường Phái** (hiển thị ngắn gọn bằng 1 badge Tower Gold trên Telemetry Bar):

| # | Đại Trường Phái (6) | Tiểu Trường Phái (`SchoolId`, 16) | Số Hero | Nhóm Vũ Khí & Stance | Hue-Shifted `PAL.*` Ramp | Entry (`back`/`front`) | Đòn Thường & Chém | Weather Surge (`pixelfx/fx/weather/*`) | Hit-Stop & Camera Feel |
|---|---|---|---|---|---|---|---|---|---|
| **1** | **Kiếm Đạo · Trảm Kích** | `breathing` (Hơi Thở Diệt Quỷ) | 10 | Katana/Nichirin · Thế rút kiếm | `PAL.water` / `fire` / `volt` / `leaf` / `blood` | `splash` / `fireRing` | `hitSpark` + `swordSlash` | `rain` / `fallingLeaves` (`ember`) / `fog` / `cherryBlossoms` | Sắc gọn, nhát kết giữ `60ms`, rung ngang 1 trục |
| | | `reaper` (Tử Thần) | 5 | Đại đao / Lưỡi hái · Gác vai | `PAL.shadow` + `PAL.blood` / `electric` | `blinkOut` / `shadowFlames` | `hitSpark` + `doubleSlash` / `scytheReap` | `clouds` + `rain` (`PAL.shadow`) | Chậm uy nghiêm (`1.3×`), nhát cắt xé dọc sâu |
| | | `murim` (Võ Lâm Kiếm Khí) | 4 | Kiếm mảnh Jian / Kiếm hoa mai | `PAL.neon` / `PAL.cyber` / `PAL.blood` | `leafStorm` (`PAL.neon`) | `hitSpark` + `swordSlash` | `cherryBlossoms` / `fallingLeaves` | Nhịp kiếm liên hoàn, hoa rơi theo hướng chém (`flip`) |
| | | `legend` (Kiếm Sĩ Huyền Thoại) | 7 | Song kiếm / Đại kiếm / ODM | `PAL.electric` / `PAL.metal` / `PAL.holy` | `heavyLanding` | `hitSpark` + `heavyCleave` / `doubleSlash` | `aurora` (`PAL.ice`) / `godRays` (`PAL.holy`) | Cân bằng anh hùng, tia lửa kim loại sáng |
| **2** | **Quyền Cước · Khí Đạo** | `cosmo` (Khí Công & Tiểu Vũ Trụ) | 6 | Tay không khí công · Gồng thế | `PAL.gold` + `PAL.electric` / `holy` | `spellCharge` (`back`) | `bluntHit` + `meleeUppercut` | `godRays` (`PAL.gold`) / `shootingStars` | Tụ lực dài (`1.35×`), sóng nén rộng |
| | | `pirate` (Hải Tặc) | 4 | Quyền co giãn / Tam kiếm / Cước lửa | `PAL.fire` + `PAL.blood` | `smokeBomb` | `bluntHit` + `cartoonPow` | `clouds` + `storm` | Độ nảy cao, hit-stop nặng (`75ms`) |
| | | `hero` (Anh Hùng & Siêu Năng) | 7 | Găng tay / Băng quấn / Quả cầu nổ | `PAL.heal` / `PAL.ember` / `ice`+`fire` | `heavyLanding` | `bluntHit` + `meleeUppercut` | `fireflies` (`PAL.heal`) / `godRays` | Rung dọc nảy sàn (`y: +3 -> -2 -> 0`) |
| | | `brawler` (Quyền Vương) | 4 | Quyền đấm cận chiến / Búa rìu | `PAL.ember` + `PAL.dust` + `PAL.gold` | `quake` | `bluntHit` + `hammerSmash` | `fallingLeaves` (`PAL.dust`) / `godRays` | Nhanh dứt khoát (`1.15×`), đầm chắc |
| **3** | **Ẩn Sát · Thời Không** | `ninja` (Nhẫn Thuật) | 8 | Kunai / Chokuto · Cúi thấp | `PAL.volt` / `fire` / `electric` / `leaf` | `poof` | `hitSpark` + `daggerFlurry` | `rain` / `fallingLeaves` (`PAL.leaf`) | Tốc độ cao (`1.2×`), 2 cú micro-jolt liên tiếp |
| | | `shadow` (Bóng Đêm & Thời Không) | 6 | Song đoản / Kiếm mảnh / Áo choàng | `PAL.shadow` + `PAL.arcane` / `blood` | `shadowTendrils` (`back`) | `hitSpark` + `daggerFlurry` | `fog` (`PAL.shadow`) / `aurora` (`PAL.shadow`) | Lạnh lùng (`1.4×`), đóng khung `timeStop` |
| **4** | **Chú Thuật · Ma Đạo** | `jujutsu` (Chú Thuật & Trừ Tà) | 5 | Kết ấn tay / Kiếm lam diễm / Bùa | `PAL.arcane` / `PAL.blood` / `PAL.cyber` | `hexSigil` (`back`) | `zapHit` + `voidOrb` | `fog` (`PAL.blood`/`arcane`) / `storm` | Nén tối nền `120ms` (`opacity` GPU) trước impact |
| | | `mage` (Ma Pháp Sư) | 9 | Trượng / Ma đạo thư / Phản ma kiếm | `PAL.fire` / `water` / `leaf` / `shadow` / `gold` | `runeCircle` (`back`) | `hitSpark` + `magicMissile` | `aurora` / `blizzard` / `godRays` | Vòng trận tự vẽ dưới chân trên `backCanvas` |
| **5** | **Thợ Săn · Trường Binh** | `hunter` (Thợ Săn & Ác Ma) | 8 | Xích thép / Cưa máy / Bài / Vuốt sét | `PAL.volt` / `blood` / `neon` / `fire` | `sparkArc` / `smokeBomb` | `hitSpark` + `clawSwipe` / `whipCrack` | `storm` (`PAL.electric`) / `rain` (`PAL.blood`) | Hung hãn, vết cào rách ngang & giật sét nhanh |
| | | `tower` (Tháp Thần & Thương) | 5 | Trường thương / Thần thủy Shinsu | `PAL.water` / `ice` / `earth` / `volt` | `waterOrb` / `runeCircle` | `hitSpark` + `spearSweep` / `meleeThrust` | `aurora` (`PAL.water`) / `snow` | Đâm xuyên tầm xa, sóng năng lượng dạng vòng tầng |
| **6** | **Giả Kim · Kịch Bản** | `alchemy` (Giả Kim & Kỹ Thuật) | 8 | Găng giả kim / Bản vẽ / Pháo / Nano | `PAL.gold` / `fire` / `cyber` / `matrix` | `magicCircle` (`back`) | `bluntHit` + `empBlast` | `fireflies` (`PAL.cyber` / `PAL.gold`) | Vòng trận & tia điện phản ứng dây chuyền hình học |
| | | `script` (Kịch Bản & Thần Tượng) | 4 | Sách kịch bản / Micro / Sao trời | `PAL.holy` + `PAL.cyber` + `PAL.candy` | `runeCircle` (`back`) | `hitSpark` + `starFall` | `shootingStars` (`PAL.gold`) / `fireflies` | Lấp lánh tinh tú, cắt khung sắc sảo |

> [!NOTE]
> **Quy tắc Hue-Shifted Ramp & Lõi Trắng (16-bit Pixel Stage):**  
> Xóa hoàn toàn `heroRamp()` nhân RGB tuyến tính (`0.3` / `0.6`) và **không đặt `#FFFFFF` ở đỉnh các ramp kéo dài** (weather, aura, vòng trận). Dùng 27 ramp hue-shifted trong `pixelfx/core/color.js` + bộ dịch HSL (`-18°` lạnh ở bóng, `+12°` ấm ở sáng); màu trắng `#FFFFFF` thuần chỉ dành cho **1–2 frame lõi nóng nhất khi va chạm**.

### 3.2. Vendor Đủ 12 Weather & 16 Effect Chiến Đấu Chọn Lọc (Đã Xác Minh Tồn Tại Ở `E:\English\pixelfx\src\fx\`)

- **4 weather mới** (bổ sung vào 8 weather đã vendor): `weather/rain.js`, `weather/snow.js`, `weather/clouds.js`, `weather/fireflies.js`.
- **16 effect chiến đấu & phản hồi mới** (đã xác minh `upstream=True`, `vendored=False`; không lấy module dính stock dummy):
  - *Transitions (3):* `transitions/slash-wipe.js`, `transitions/shatter-wipe.js`, `transitions/glitch-wipe.js`
  - *Impacts & Status (3):* `impacts/shield-block.js`, `impacts/hit-flash.js`, `status/rage.js` *(đã có sẵn `impacts/parry.js`, `scifi/force-field.js`, `holy/holy-pillar.js`)*
  - *UI Pixel (2):* `ui/exclamation.js`, `ui/heart-lost.js`
  - *Boss Dissolution (4):* `spawn/soul-rise.js`, `spawn/dissolve-burn.js`, `spawn/shatter-death.js`, `spawn/disintegrate.js`
  - *Lightning & Holy (4):* `lightning/thunderclap.js`, `lightning/charge-up.js`, `holy/resurrection.js`, `holy/divine-shield.js`

### 3.3. Luật Chống "Lẩu Hiệu Ứng" (3-Tier Luminance & Reactive Domain Surge)

- **Phân tầng độ sáng 3 bậc cứng:**
  1. *Static Pixel Stage (`z-index: 1`):* Độ sáng thấp (`L = 8–18%`), bão hòa thấp, chỉ vẽ kiến trúc + mặt sàn + vết chiến trận đóng dấu tĩnh (`0 ms/frame` lúc nghỉ).
  2. *Atmosphere & Magic Circles (`backCanvas`, `z-index: 2`, `12–15 Hz`):* `opacity` khóa trong `0.30–0.50` khi combo/Phase 2, tối đa `0.75` khi Ulti; nằm **sau lưng** Hero & Boss.
  3. *Actors & Combat VFX (`actors` `z-index: 3` + `frontCanvas` `z-index: 4`, `30–60 Hz`):* Nhân vật tách nền tuyệt đối bằng viền mực `#090b12` + `1px` buffer rim-light; đòn đánh bùng cục bộ rồi dither tan gọn.
- **Reactive Domain Surge:**
  - *Idle / Typing:* Sân khấu thoáng sạch, `0` weather loop (`~0 ms` CPU) để ưu tiên 100% độ tập trung từ vựng.
  - *Combo Form 3+ / Finisher / Ulti:* Bung weather đặc trưng của **Trường phái Hero** ở `backCanvas` (`1.5–2.6s`, hướng gió `flip` theo hướng đánh) rồi tan mượt.
  - *Boss Phase 2 (`<= 50% HP`) / Boss Nộ (`RAGE_MAX - 1`):* Phủ weather đặc trưng của **Boss** ở `backCanvas`.
  - *Domain Clash:* Khi Hero tung Ulti giữa thời tiết Phase 2 của Boss, `transitions/slash-wipe` hoặc `transitions/shatter-wipe` xé toạc weather Boss và đổi slot sang weather Trường phái Hero (`~0 ms` phát sinh).

---

## Phần 4: Kiến Trúc Hiệu Năng & Bảo Chứng FPS ("Đẹp Hơn Nhưng Nhanh Hơn Hiện Tại")

### 4.1. Sơ Đồ Kiến Trúc Rendering Mới (1 Worker · 2 `OffscreenCanvas`)

```mermaid
flowchart LR
    Engine["combat-engine.ts\n(Timeline, Hit-Stop, Enter-Skip)"] --> Scene["VocabularyScene.tsx\n(Single pxScale 1|2|3 · GPU Transform/Opacity)"]
    
    subgraph MainThread["Main Thread (< 2 ms/frame)"]
        Telemetry["Tower Telemetry Bar\n(#171C30/#101424 · --tower-line · 0 blur · >=12px)"]
        Stage["Static Pixel Stage Canvas\n(z-index: 1 · L=8-18% · 0 ms idle · Floor Scars)"]
        Actors["Hero 64x48 + Boss 96x72 / Ghost 64x48\n(z-index: 3 · Cached Boss Body · #090b12 outline · 0 filter)"]
        Controls["Parchment Controls & Rail Track\n(.controls #F8F1E5 · .track hsl(--rail) · #30283A ink)"]
        MicroFx["Micro Pixel Trail\n(Optional < 0.4 ms · Crisp Art-Grid)"]
    end

    subgraph Worker["Single pixel-fx.worker.ts (2 OffscreenCanvas)"]
        Warm["Scoped Warm-Up\n(Chi ~10-15 fx cua Hero + Boss tran nay)"]
        Back["OffscreenCanvas BACK (z-index: 2)\n12-15 Hz · opacity 0.30-0.50 (0.75 Ulti) · Weather/Rune/Aura"]
        Front["OffscreenCanvas FRONT (z-index: 4)\n30-60 Hz (Auto 30Hz > 6ms) · Hero/Boss Skills, Impacts, Parry/Heart"]
        Guard["Auto-Degrade Guard\n(EMA > 9ms -> Ha tile / Giam n hat / Tat ambient)"]
    end

    Scene -->|"1 postMessage/frame\n(Shared dt, frozen, pxScale, still)"| Worker
    Engine -->|"Instant Enter-Skip < 16ms\n(Reset ca Back + Front)"| Worker
```

### 4.2. So Sánh Ngân Sách FPS (Trước vs Sau Nâng Cấp)

| Thành phần | Hiện tại (Baseline) | Sau Nâng Cấp (Đồng bộ `DESIGN.md`) | Tác động FPS |
|---|---|---|---|
| **Nền sân khấu** | 4× `<canvas 480×78>` `width: 200%` chạy CSS `parallax` vô hạn | **1× Static Pixel Stage Canvas** (`z-index: 1`), không scroll | **Tiết kiệm 100% compositor churn** lúc nghỉ & gõ từ |
| **Main-thread Vector VFX** | `BattleVfxCanvas` (`2.492` dòng) + `boss-attack-vfx` (`1.054` dòng) vẽ `arc`/stroke/hạt mỗi frame | **Xóa sạch vector boss/ulti/glow/rings**, chỉ giữ micro pixel trail `< 0.4 ms` | **Main thread nhanh hơn `3–6 ms/frame`** |
| **Sprite Filters & Blur** | `ctx.shadowBlur` mỗi frame + 14 rule CSS `filter:` trên sprite/backdrop động | **0 `shadowBlur`, 0 CSS `filter:`**; viền `#090b12` + `1px` rim-light vẽ trong buffer | **Giảm mạnh tải GPU mobile**, hết khựng đầu/cuối Ulti |
| **Boss `96×72` Rendering** | Vẽ lại toàn bộ `fillRect` mỗi frame + `setInterval(50ms)` | **Cache lớp thân tĩnh (Lớp 2)** theo `(bossId, damage, enraged, shadow)`, vẽ đè động theo `rAF` đồng bộ | **Nhanh hơn dù diện tích pixel lớn gấp `2.25×`** |
| **PixelFX Worker (`Back` + `Front`)** | 1 `OffscreenCanvas` vẽ chung mọi thứ, `warmUp()` cả 134 fx lúc mount | **2 `OffscreenCanvas` chung 1 Worker**: `Back` (`12–15 Hz`) + `Front` (`30–60 Hz`, `HALF_RATE_MS = 6ms`), `pxScale` nguyên, **Scoped Warm-Up** ~12 fx của trận | **P95 Worker `<= 6–8 ms` desktop / `<= 10–12 ms` mobile**; loại bỏ cold-bake `40–240 ms` |
| **Mobile Keyboard Resize** | Realloc `createFrame` + `new ImageData` mỗi khi đổi 1px | **Resize Guard** (quantize theo `pxScale` + khóa repaint weather `250ms` khi trượt bàn phím) + tự hạ `pxScale = 1` khi `< 148px` | **0 GC spike** & giảm **4× pixel** khi mở bàn phím iOS/Android |

### 4.3. Cơ Chế Tự Bảo Vệ 3 Tầng & Reduced Motion

- **Tầng 0 (`EMA <= 6 ms`):** Đầy đủ `Back` (`15 Hz`) + `Front` (`60 Hz`) + tối đa `2×1` weather tile + `MAX_LIVE = 10`.
- **Tầng 1 (`6 ms < EMA <= 9 ms`):** `Front` hạ về `30 Hz`, `Back` hạ `12 Hz`, weather rút về `1` tile trung tâm.
- **Tầng 2 (`EMA > 9 ms`):** Tạm tắt weather lớp phụ, giữ duy nhất đòn đánh chính + impact (`MAX_LIVE = 6`) để bảo vệ 60fps tuyệt đối cho input và chuyển động nhân vật.
- **`prefers-reduced-motion: reduce`:** Tắt toàn bộ weather loops, screen shake, và flash inversions (kể cả `impactFrame` và `.ultiBurst`), giữ sprite pixel tĩnh sắc nét và tuân thủ quy tắc reduced-motion trong `DESIGN.md`.

---

## Phần 5: 8 "Signature Moments" Đồng Bộ 100% Với Student Portal (`DESIGN.md`)

1. **Domain Clash (Xung Đột Thời Tiết Hero vs Boss):** Hero tung Ulti giữa Phase 2 của Boss → `transitions/slash-wipe` hoặc `shatter-wipe` xé toạc weather Boss để đổi sang weather Trường phái Hero ngay trên `backCanvas` (`~0 ms` thêm).
2. **Boss Phase 2 "Lột Xác Thực Sự" (`<= 50% HP`):** Dừng `180ms` kịch tính, `backCanvas` bung bối cảnh giải phóng riêng từng Boss + sprite `96×72` chuyển sang tạo hình Phase 2 (xóa CSS `phaseRing` oval và `secondWind` drop-shadow).
3. **Sàn Đấu Lưu Vết Chiến Trận Theo Trường Phái (Diegetic Floor Scars):** Đóng dấu **1 lần duy nhất** xuống Static Stage Canvas (`z-index: 1`) sau Finisher/Ulti (vết cháy dung nham, sương băng, vết chém xẻ đất, cánh hoa mai, vòng giả kim mờ) → tốn `0 ms/frame` ở trạng thái nghỉ.
4. **Cảnh Báo Parry "Chết Chóc" Cho Boss:** Boss `96×72` nén lực, mắt lóe tia chữ thập 1px pixel trắng-đỏ + `frontCanvas` bật `ui/exclamation` sắc nét trên đầu Boss (xóa CSS `drop-shadow` vàng). Gõ kịp → `impacts/parry` + `hit-stop 70ms`.
5. **Nhịp Hit-Stop & Rung Màn Hình Theo 6 Đại Trường Phái (0 Pixel Cost):** Kiếm Đạo (`60ms`, rung ngang snap pixel), Quyền Cước (`75ms`, rung dọc nảy sàn), Ẩn Sát (2 micro-jolt nhanh), Chú Thuật (nén tối `120ms` bằng `opacity` GPU trước impact). Tắt sạch khi `prefers-reduced-motion: reduce`.
6. **Hạ Gục Boss & Mất Tim Đúng Chất Pixel:** Tim pixel sắc nét trên Tower Telemetry Bar + phát `ui/heart-lost` trên `frontCanvas` khi trúng đòn; kết liễu Boss phát đúng hiệu ứng tan biến theo bản chất Boss (`soul-rise`, `dissolve-burn`, `shatter-death`, `spawn-portal`, ...).
7. **Micro-Cut-In Theo 6 Đại Trường Phái (GPU `transform`/`opacity` thuần):** Dải màu dùng ramp hue-shifted của Trường phái và viền pixel (không blur, không `ultiRing`/`ultiTint` mờ, không che `.ultiTitle`).
8. **Tower Night Telemetry Bar 3 Vùng + Parchment Controls Liền Mạch:** `[Hero · Đại Trường Phái (#F1C583) · Tim Pixel · Ulti]` | `[Tiến độ ải · X/Y]` | `[Boss/Ghost · HP+Lag · 3 ô Nộ]` trên nền `#171C30`/`#101424` viền `#333951` (`>= 12px`, `tabular-nums`, thu gọn 1 dòng khi `data-keyboard-open`), chuyển tiếp tự nhiên xuống `.controls` parchment `#F8F1E5` và `.track` rail `hsl(var(--rail))`.

---

## Phần 6: Lộ Trình Triển Khai 6 Đợt An Toàn, Ma Trận Test & Cổng Kiểm Chứng

Mỗi đợt độc lập, qua cổng `risk-management` `APPROVED` trước khi sửa code, chạy test tự động + so sánh benchmark FPS với Đợt 0 trước khi sang đợt tiếp theo:

| Đợt | Trọng tâm triển khai | File chạm dự kiến | Unit Tests & Cổng nghiệm thu (Exit Gate) |
|---|---|---|---|
| **Đợt 0: Baseline & Bench** | Tạo benchmark Node + browser đo `frame -> done` P50/P95 của `pixel-fx.worker.ts` và main-thread FPS cho kịch bản Ulti + Boss Ulti hiện tại. | `src/tests/perf-battle-bench.mjs` (mới) | Ghi lại số liệu Baseline Desktop & Mobile làm mốc không được thoái lui. |
| **Đợt 1: Tower Telemetry Bar, Anti-AI-Slop & Integer Scale** | Xây `.telemetryBar` 3 vùng chuẩn **Tower Learning (`--tower-night`/`--tower-panel`/`--tower-line`/`--tower-gold`, `--radius-lg: 13px`)** (kể cả chế độ 1 dòng `data-keyboard-open` phối hợp `compactMobileBattle`); giữ nguyên `.controls` parchment `#F8F1E5` & đồng bộ `.track` sang `hsl(var(--rail))`; xóa sạch rêu/teal cũ, tím HUD/Ghost, toàn bộ CSS radial-gradient/oval/conic/SVG crack/filter/pulse vô hạn; nâng toàn bộ text `>= 12px`; gom 6 block `prefers-reduced-motion` về 1; dựng **1 Static Pixel Stage Canvas (`z-index: 1`, `L=8–18%`)**; thêm **1 nguồn sự thật `pxScale: 1|2|3`** (`ResizeObserver` + `data-px-scale`). | `VocabularyScene.tsx`, `VocabularyScene.module.css`, `boss-art.ts` (backdrop), `BattleVfxCanvas.tsx` (nhận `pxScale`) | `impeccable` kiểm toán 0 lỗi `DESIGN.md` (Portal Boundary + Twelve-Pixel Floor); 0 CSS `filter:` / blur trên sprite; 0 text `< 12px`; Idle typing CPU `< 1 ms`; `arena-entry.test.mjs`, `battle-presentation.test.mjs`, `opponent-display.test.mjs` PASS. |
| **Đợt 2: Dual-Layer Worker, 12 Weather & Hue-Shifted `PAL.*`** | Nâng cấp `pixel-fx.worker.ts` + `pixel-fx-client.ts` + `pixel-fx-protocol.ts` + `pixel-fx-layer.ts` sang **1 Worker · 2 `OffscreenCanvas`** (`back` `z-index: 2` 12–15 Hz `opacity <= 0.50/0.75` + `front` `z-index: 4` 30–60 Hz); vendor 4 weather mới (`rain`, `snow`, `clouds`, `fireflies`) + 16 fx chọn lọc; thay `heroRamp()` sang Hue-Shifted `PAL.*` (chỉ giữ `#FFFFFF` cho 1–2 frame lõi); thêm **Scoped Warm-Up**, **Resize Guard**, và chặn weather/flash khi `still=true`. | `pixel-fx.*`, `pixel-fx-catalog.ts`, `src/lib/pixelfx/fx/*`, `BattleVfxCanvas.tsx` | Weather & vòng trận nằm chuẩn sau `.actors`; P95 Worker `<= 8 ms` desktop / `<= 12 ms` mobile; Enter-skip hủy sạch 2 lớp `< 16 ms`; cập nhật & PASS `pixel-fx-layer.test.mjs`, `battle-vfx.test.mjs`, `exchange-skip.test.mjs`. |
| **Đợt 3: Boss `96×72` 4-Layer Rig & 100% Pixel Boss Attacks** | Viết lại 8 Boss lên lưới `96×72` 4-layer Multi-Part Rig (cache lớp thân tĩnh + tạo hình Phase 2 lột xác + viền `#090b12` + `1px` rim-light); chuyển 100% 24 đòn thường & 8 Ulti P1/P2 từ vector `boss-attack-vfx.ts` sang `pixelfx`; cập nhật `contactGap` động theo `pxScale` & bảo toàn Ghost Race (`64×48`). | `boss-art.ts`, `boss-attack-vfx.ts`, `BattleVfxCanvas.tsx`, `combat-engine.ts`, `VocabularyScene.tsx` | Cả 8 Boss to áp đảo `2.25×` diện tích, khớp 100% crack/fall/shatter/contactGap; xóa sạch nhánh vẽ vector boss; Ghost Race nguyên tỷ lệ `64×48`; `boss-stages.test.mjs`, `combat-engine.test.mjs`, `battle-vfx.test.mjs` PASS. |
| **Đợt 4: 6 Đại / 16 Tiểu Trường Phái & Nâng Cấp 100 Hero** | Mở rộng `hero-schools.ts` (6 Macro + 16 School: palette, weather, weapon profile, stance, hit-stop, floorScar); nâng cấp engine vẽ chung trong `hero-chibi.ts` (3-step hue-shifted shading, viền `#090b12`, xóa `ctx.shadowBlur`, `1px` rim-light, 6 idle stances, 10 nhóm vũ khí sắc nét, phụ kiện cho 48 hero expansion). | `hero-schools.ts`, `hero-chibi.ts`, `warrior-weapons.ts`, `hero-identity/*` | Coverage 100/100 hero, 16/16 school, 0 `PixelFxId` lỗi; `hero-identity.test.mjs`, `battle-flavor.test.mjs`, `battle-extras.test.mjs` PASS. |
| **Đợt 5: Signature Moments, Polish & QA Toàn Diện** | Cài đặt Domain Clash, Diegetic Floor Scars (stamp tĩnh vào Stage Canvas), Parry Pixel Telegraph (`ui/exclamation` + `impacts/parry`), Pixel Heart Shatter (`ui/heart-lost`), Boss Dissolution theo hệ; chạy full `npm run build`, `tsc --noEmit`, `npm run lint`, toàn bộ unit tests + Playwright E2E Desktop/Mobile (`keyboard-open`, `compactMobileBattle`, `prefers-reduced-motion`) + đối chiếu benchmark FPS với Đợt 0. | `VocabularyScene.tsx`, `BattleVfxCanvas.tsx`, E2E tests | P95 FPS **bằng hoặc tốt hơn Đợt 0**; 100% build/tsc/lint/tests PASS; 0 thay đổi điểm số/SRS/attempts; đạt chuẩn nghiệm thu cuối của `DESIGN.md` Student Portal. |

---

## Phần 7: Bước Tiếp Theo (Sẵn Sàng Thực Thi)

Plan đã khớp 100% với **Dual-Portal [DESIGN.md](../ENGLISHTRACKER_NEXTJS/DESIGN.md)** (Teacher Admin tách biệt, Student Battle Arena tuân thủ trọn vẹn **Tower Learning Night Cockpit + Warm Parchment Controls + 16-bit Pixel Stage**) và sẵn sàng bước sang:

1. **Bước 2 (BD & ADR — `architect-specialist`):** Chốt hợp đồng kỹ thuật chi tiết cho:
   - Giao thức `PixelFxCommand` 2-canvas (`back` / `front`) + `pxScale` Single Source of Truth + `Scoped Warm-Up` + `Resize Guard`.
   - Giao diện `BossRig96` 4-layer caching & `SchoolDef` 2 cấp (`6 Macro -> 16 School`).
2. **Đợt 0 → Đợt 1:** Chạy benchmark Baseline FPS trước, rồi triển khai Đợt 1 (Tower Telemetry Bar + Anti-AI-Slop + Static Stage + Integer Scale) sau khi qua cổng `risk-management` `APPROVED`.
