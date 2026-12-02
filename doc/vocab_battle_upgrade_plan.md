# Kế Hoạch Chi Tiết & Thiết Kế Kỹ Thuật (v2.0) — Nâng Cấp Vocabulary Combat & Sảnh Ganh Đua

> **Trạng thái:** Bản kế hoạch lịch sử. Cấu hình đã triển khai hiện tại nằm trong `src/components/exercises/vocabulary-blocks/combat-engine.ts`: 10 chiến binh, 5 Form và các mốc chuỗi 5/10/15/20.
> **Phạm vi kế hoạch ban đầu:** `ENGLISHTRACKER_NEXTJS/` (Vocabulary Battle Arena, 3 Boss, sảnh học viên và radar tỉ số).
> **Nguyên tắc bất biến:** Giữ nguyên công thức tính điểm, `attempts`, `attemptHistory`, `GhostRunnerTrack`, SRS 5 giai đoạn, và giữ nguyên `public/thap-ielts/tower-art.mjs` (đang được `GameStageShell.tsx` sử dụng).

---

## 1. Tóm Tắt Các Điểm Đã Chốt & Điều Chỉnh Mới

| Hạng mục | Quyết định đã chốt |
|---|---|
| **Mốc hóa thân Chibi** | 4 bậc `Form 0 → 1 → 2 → 3` theo đúng mốc **`0`, `floor(N/3)`, `2×floor(N/3)`, `N`** (với `N < 3` đặt `step = 1` để vẫn tiến hóa được). |
| **Xoay vòng nhân vật** | Đầu mỗi trận **shuffle ngẫu nhiên 4/7 chiến binh hùng dũng** từ bộ 7 mẫu anh cung cấp (không trùng nhau trong 1 trận); Form càng cao → Multi-Hit Combo càng nhiều đòn, càng đa sắc, Ulti càng hoành tráng. |
| **Khi trả lời SAI** | **Giảm 1 bậc Form (`3→2`, `2→1`, `1→0`)** và reset tiến trình bậc hiện tại về `0` (không rớt thẳng từ 3 về 0). |
| **Đồ họa Pixel-Art** | **Crisp High-Detail Original Pixel-Art** lấy cảm hứng hùng dũng sát theo 7 chiến binh & 3 Boss mẫu, ép **Integer Scaling (`2×` Desktop `128×96`, `1×` Mobile `64×48`)**, bỏ lớp `.shield` mờ đục & CSS `filter` + chuẩn bị sẵn slot `SpriteSheetSlot` cho PNG Sprite Sheet. |
| **3 Boss Round 1** | 3 Boss mới (**Spectral Lich**, **Molten Magma Shadow Demon**, **Obsidian Crimson Juggernaut**) xuất hiện **thứ tự random mỗi trận**, chia 3 chặng (`N/3`). Mỗi Boss có **3 chiêu phản công riêng biệt** khi học viên gõ sai / hết Charge Bar. |
| **Round 2+ (Từ sai)** | Fix triệt để bug Boss nằm bẹp (tách `sessionProgress` và `battleProgress`), luôn đấu **1 Boss Phục Hận duy nhất** với HP = đúng số từ sai còn lại. |
| **Ẩn Tháp & Điểm danh** | Ẩn **`/thap-ielts/index.html`** và **Điểm danh ngày (`/student/tracking`)** khỏi giao diện điều hướng; thay bằng **Radar Tỉ Số & Vinh Danh King**. |
| **Sảnh mới (`QuestLobby`)** | (1) Vào `/` phải **chọn mình là học viên nào trước** mới bước vào Sảnh; (2) Chọn item nào trong Sảnh, **nhân vật chibi chạy tới vị trí item đó rồi mới hiển thị thông tin**; (3) Tăng ganh đua với **Radar Tỉ Số 5 trục & King là ai**. |

---

## 2. Thiết Kế Chi Tiết Theo 4 Mảng Triển Khai

### Mảng 1: Combat Engine, 7 Chiến Binh Random, Multi-Combo & Ulti Đa Sắc

#### 1.1. State Machine Biến Thân (`src/components/exercises/vocabulary-blocks/combat-engine.ts`)
Tách `HeroTransformState` để giữ `streak` độc lập với việc tụt đúng 1 bậc Form khi sai:
- `form`: `0 | 1 | 2 | 3`
- `streak`: chuỗi đúng liên tiếp (reset về `0` khi sai, dùng cho SFX & mức độ hoành tráng của combo)
- `hitsInForm`: số câu đúng tích lũy trong bậc hiện tại (`step = Math.max(1, Math.floor(totalWords / 3))`)
- **Khi đúng:** `streak + 1`; nếu `form < 3` và `hitsInForm + 1 >= step` → lên `form + 1`, `hitsInForm = 0` (kèm banner `BIẾN THÂN CẤP X · <Tên Chiến Binh>` + SFX).
- **Khi sai:** `streak = 0`, `form = Math.max(0, form - 1)`, `hitsInForm = 0` (hiển thị thông báo nhẹ nếu tụt bậc).

#### 1.2. Bộ 7 Chiến Binh Hùng Dũng (`src/lib/pixel-sprites.ts` + `src/lib/sprite-sheet-loader.ts`)
Đầu mỗi trận gọi `rollMatchWarriors()` (Fisher-Yates shuffle 7 ID lấy 4 ID gán cho Form `0..3`):
1. **`azure_blade`** (*Kiếm Sĩ Lam Ngọc* — cảm hứng Kirito Dual-Blade): Song kiếm năng lượng xanh lam & vàng điện, áo choàng đen viền bạc.
2. **`crimson_hollow`** (*Hắc Nguyệt Kiếm Sĩ* — cảm hứng Hollow Ichigo): Mặt nạ bán diện, áo choàng đen-trắng, trảm kích lưỡi liềm đen-đỏ.
3. **`flame_brawler`** (*Hỏa Quyền Chiến Binh* — cảm hứng Luffy Red Hawk / Gear 3): Đấm lửa rực cháy & đại quyền Haki đen-vàng.
4. **`steel_vanguard`** (*Đại Kiếm Sĩ Thiết Giáp* — cảm hứng Swordsman 8-hit): Đại kiếm bạc nặng, thế chém 8 nhịp tốc độ cao.
5. **`lunar_samurai`** (*Song Đao Bạch Quang* — cảm hứng Dual-Blade Samurai): Áo khoác xanh thẫm, song đao ánh sáng trắng–cyan cực sắc.
6. **`solar_zero`** (*Chiến Binh Nguyên Tố* — cảm hứng Zero Dark/Gold): Giáp vàng-hắc diện, chuyển đổi chiêu lửa / băng / sấm tím / kiếm ngọc.
7. **`emerald_saber`** (*Hồng Giáp Quang Kiếm* — cảm hứng Zero Red): Giáp đỏ rực, bờm vàng, thanh Z-Saber xanh ngọc lục bùng nổ.

#### 1.3. Multi-Hit Combo & Ulti Escalation (`BattleVfxCanvas.tsx`)
- **Tăng tiến số đòn theo Form & Streak:**
  - `Form 0`: 2–3 nhát chém/đấm nhanh, 2 tông màu sắc nét (thay cho 2 chiêu đơn sắc cũ).
  - `Form 1`: 3–4 nhát liên hoàn đa góc, 3 màu + vệt tàn ảnh (dash trail).
  - `Form 2`: 4–5 nhát nguyên tố (lửa/sét/băng/kiếm quang), 4 màu + vòng sóng chấn động.
  - `Form 3` hoặc `isStageClear` (Kết liễu Boss): **Ultimate 5–8 nhát liên hoàn** đa sắc rực rỡ + chém chữ X toàn arena + vòng năng lượng lan tỏa (gói gọn trong `900ms` pause của Ghost Race, không khóa nhập liệu ở các đòn thường).
- Hỗ trợ `prefers-reduced-motion: reduce`: tắt screen shake & nhấp nháy gắt, giữ nguyên đổi tạo hình và hiệu ứng kết quả rõ ràng.

---

### Mảng 2: 3 Boss Random, Chiêu Phản Công Riêng & Fix Bug Round 2+

#### 2.1. 3 Boss Mới & Chiêu Thức Riêng (`boss-stages.ts`, `boss-art.ts`, `BattleVfxCanvas.tsx`, `audio.ts`)
Thứ tự xuất hiện được shuffle ngẫu nhiên đầu mỗi trận (`rollRound1BossOrder()`):

| Boss ID | Tạo hình Sắc nét (`64×48` × `2×` = `128×96`) | 3 Chiêu Phản Công Riêng (khi sai / đầy Charge Bar) |
|---|---|---|
| `spectral_lich` (**Hồn Ma Pháp Sư**) | Áo choàng tối, đầu lâu & chân rực lửa xanh dương, **quyền trượng lưỡi liềm phát sáng cyan** | `soulReap` (vung trượng lưỡi liềm cyan) · `azurePhantomBolt` (tia lửa xanh xoắn) · `necroticNova` (bùng nổ vòng ma thuật cyan) |
| `magma_demon` (**Ác Quỷ Dung Nham**) | Thân bóng tối hắc diện nứt mạch nham thạch, **bờm lửa cam-vàng**, cặp vuốt rực nóng | `magmaClaw` (cào chữ X dung nham) · `infernoManeRoar` (sóng lửa rực) · `volcanicEruption` (cột nham thạch phun dưới chân hero) |
| `crimson_juggernaut` (**Chiến Giáp Huyết Thạch**) | Giáp đen khổng lồ khắc **rune đỏ rực**, **đại khiên rune đỏ** & **găng tay khổng lồ bốc lửa** | `shieldRam` (húc đại khiên chấn động) · `runeGauntletSmash` (giáng găng lửa khổng lồ) · `crimsonOverdrive` (tia rune đỏ + mưa tia lửa) |

#### 2.2. Fix Bug Boss Nằm Ở Round 2+ & Chế Độ "1 Boss Duy Nhất"
- **Tách hoàn toàn 2 lớp trạng thái trong `DictationBlock.tsx`:**
  - `sessionProgress` (`completedWords.current`, `attempts`, `attemptHistory`, `GhostRunnerTrack`): **không reset** khi sang vòng mới → bảo toàn điểm số & lịch sử chính xác 100%.
  - `battleProgress` (`roundBattleCompleted`, `battleSeals`, `battleTotal`): truyền riêng xuống `<VocabularyScene>`. Khi bấm `startNextRound()`, `roundBattleCompleted` reset về rỗng, `battleTotal = roundWords.length` (số từ sai), toàn bộ `battleSeals` về `'pending'`, `stageCount = 1` (**1 Boss Phục Hận duy nhất**).
  - Kết quả: `VocabularyScene` nhận `finished = false`, `opened = false` → Boss đứng thẳng (`idle`), `opacity = 1`, thanh Charge Bar chạy, nhạc chiến đấu phát lại bình thường.

#### 2.3. Khử Mờ Tuyệt Đối (`VocabularyScene.module.css`)
- **Integer Scaling:** Desktop dùng `128px × 96px` (`2×`), Mobile & khi mở bàn phím dùng `64px × 48px` (`1×`), xóa bỏ mọi kích thước phân số (`96×72`, `72×54`, `52×39`).
- **Xóa lớp phủ mờ:** Gỡ bỏ `<span className={styles.shield} />` (`opacity: 0.45`) đè lên vũ khí Boss và gỡ CSS `filter: drop-shadow(...)` trên canvas; thay bằng viền đen `#090b12` + glow pixel vẽ trực tiếp.

---

### Mảng 3: Chọn Học Viên Trước Khi Vào Sảnh & Walk-to-Item (`QuestLobby`)

#### 3.1. Luồng Bắt Đầu: Chọn Học Viên Trước Mới Vào Sảnh (`/`)
```mermaid
flowchart LR
    A["Truy cập / (Trang chủ)"] --> B{"Đã có session student?"}
    B -- Chưa --> C["Hiển thị StudentCharacterPicker ngay tại /"]
    C --> D["Chọn chibi học viên -> loginWithBackend()"]
    D --> E["Vào Sảnh QuestLobby"]
    B -- Có --> E
    E --> F["Nút Đổi học viên -> logout & quay về bước chọn"]
```
- Tách bộ chọn nhân vật từ `src/app/login/page.tsx` ra component dùng chung `src/components/auth/StudentCharacterPicker.tsx`.
- Cập nhật `AuthGuard.tsx` để `/` không bị nháy trắng/redirect cứng, mà hiển thị ngay màn hình chọn học viên nếu chưa đăng nhập (vẫn giữ nút đăng nhập giáo viên ở `/login` hoặc liên kết phụ gọn gàng).

#### 3.2. Tương Tác Walk-to-Item Trong Sảnh (`QuestLobby.tsx` & `QuestLobby.module.css`)
- Khi học viên bấm vào 1 trong 4 trạm (**Bảng thông tin**, **Nhiệm vụ**, **Bảng Vàng & Radar**, **Vocabulary**):
  1. Nếu đang mở panel của trạm khác, panel cũ đóng lại ngay.
  2. Nhân vật chibi (`<PixelCharacter>`) rời vị trí hiện tại, bật animation bước chân (`step: 0..3`, `direction` tự xoay theo hướng di chuyển) chạy mượt bằng `requestAnimationFrame` tới đúng tọa độ đứng trước item đó (`STATION_STANDPOINTS[id]`).
  3. **Chỉ khi nhân vật chạy tới đích**, hệ thống phát tiếng bước chân (`playStepSfx()`) và **mới mở panel thông tin `#lobby-details`** (trên mobile tự cuộn nhẹ tới panel).
  4. Nếu học viên đổi ý bấm sang item khác giữa đường → nhân vật lập tức chuyển hướng từ tọa độ hiện tại tới item mới, không giật cục.
  5. Hỗ trợ `prefers-reduced-motion: reduce`: nhảy thẳng tới vị trí item và mở thông tin ngay lập tức.

---

### Mảng 4: Ẩn `/thap-ielts/index.html` & Điểm Danh Ngày + Radar Tỉ Số & Vinh Danh King

#### 4.1. Ẩn Lối Vào Không Dùng
- **Xóa khỏi UI:**
  - Nút/thẻ **Tháp IELTS (`/thap-ielts/index.html`)** trong `QuestWorldMap.tsx` và header `student/assignments/page.tsx`.
  - Nút/thẻ **Trạm Lửa Trại · Điểm danh ngày (`/student/tracking`)** trong `QuestWorldMap.tsx`.
- **Giữ nguyên bất biến:** `public/thap-ielts/tower-art.mjs` (được `GameStageShell.tsx` import cho 8 dạng bài tập).

#### 4.2. Tính Năng Ganh Đua Mới: Radar Tỉ Số & Vinh Danh King (`player-radar.ts` + `PlayerScoreRadar.tsx`)
Tổng hợp từ dữ liệu thật có sẵn (`getVocabularyLeaderboard()`, `getSubmissions()`, `getAssignments()`, `getStudentNames()`):
- **Vinh Danh Ngôi Vua (`KingSpotlightBanner`):**
  - Hiển thị nổi bật **Ai là King (Top 1 tuần)** cùng sprite nhân vật đội vương miện, tổng điểm tuần, điểm trung bình, số bài đã hoàn thành, khoảng cách điểm với bạn (`King - Bạn`), và nút **"Thách đấu King"** vào thẳng chế độ đua từ vựng.
  - Trên bản đồ phòng Sảnh (`QuestLobby`), King tiếp tục đứng tại bệ Bảng Vàng đội vương miện vàng phát sáng kèm nhãn tên King.
- **Radar Tỉ Số Đa Chiều (`PlayerScoreRadar.tsx` — SVG thuần nhẹ, 2 tone sáng/tối):**
  - So sánh trực quan **Bạn** vs **King** (hoặc **Đối thủ bạn chọn** trong danh sách lớp) trên **5 trục chuẩn hóa `0..100`**:
    1. **Điểm Tuần** (từ Bảng Vàng tuần)
    2. **Điểm TB Bài** (trung bình điểm các bài đã nộp)
    3. **Hoàn Thành** (% bài tập lớp đã làm)
    4. **Tốc Độ** (tốc độ hoàn thành bài so với người nhanh nhất lớp)
    5. **Chăm Chỉ** (số lượt làm bài / luyện tập so với người tích cực nhất)
  - Gắn trực tiếp vào mục **Bảng Vàng** trong `QuestLobby.tsx` và thay thế vị trí thẻ *Điểm danh ngày* trên `QuestWorldMap.tsx` (cân lại lưới thành 4 cột `lg:grid-cols-4`).

---

## 3. Kế Hoạch Thực Thi Theo Quy Trình Chuẩn

1. **Bước 3 — TDD & Unit Tests (`tdd-unit-test-specialist`):**
   - Viết & cập nhật test cho: `advanceHeroTransform` (mốc `N/3`, giảm 1 bậc khi sai), `rollMatchWarriors` (7 chọn 4 không trùng), `bossStageSizes(N, 1|3)`, `computePlayerRadarAxes` & xác định King (`player-radar.test.mjs`).
2. **Bước 4 — Triển khai Code (`frontend-specialist`):**
   - Tách `StudentCharacterPicker`, cập nhật `AuthGuard`, `login/page.tsx`.
   - Nâng cấp Combat Engine, 7 Chiến Binh, 3 Boss & chiêu thức riêng, Multi-Hit VFX, `audio.ts`, Integer Scaling, và fix Round 2+ trong `DictationBlock.tsx`.
   - Nâng cấp `QuestLobby.tsx/css` (Walk-to-Item + Radar & King), `QuestWorldMap.tsx` & `student/assignments/page.tsx` (ẩn `/thap-ielts/index.html` & Điểm danh ngày, thêm trạm Radar & Ngôi Vua).
3. **Bước 5 — Review & QA E2E (`reviewer-specialist` + `qa-e2e-specialist`):**
   - Review độc lập toàn bộ diff theo bất biến Floral Dusk Dark/Light, Scoring, Ghost Race & Reduced Motion.
   - Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, toàn bộ `node src/tests/*.test.mjs`, và kiểm thử trình duyệt Playwright cho cả luồng Sảnh + Vocabulary Battle Round 1 & Round 2+.

---

> [!NOTE]
> Anh kiểm tra giúp em bản **Plan v2.0** này — nếu đã đúng ý anh hoàn toàn, anh xác nhận (**"Proceed" / "OK triển khai"**) để em kích hoạt cổng `risk-management` và tiến hành viết test + code theo đúng lộ trình trên ạ.
