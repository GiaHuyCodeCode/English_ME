# Avatar heo Mê Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mỗi học viên có một heo Mê riêng (màu da + phụ kiện, không trùng trong lớp) hiện ở màn chọn học viên, sảnh (đi 4 hướng) và các bảng xếp hạng phía học viên.

**Architecture:** Một module thuần `mascot-identity.ts` giữ bảng da, bộ phụ kiện, cách cấp tổ hợp và cách giải mã từ dữ liệu học viên sẵn có (`color` = hex da, `avatar` = `pig:<phụ kiện>`). `pig-sprites.ts` vẽ heo pixel 20×28 cùng chữ ký với `drawChibiSprite`; `PixelCharacter` đổi bộ vẽ qua prop `variant`. Huy hiệu tròn cỡ nhỏ thay ô chữ cái. Backend chỉ cho phép gán `avatar` lúc tạo và không ghi đè khi đổi tên.

**Tech Stack:** Next.js 14 + TypeScript (test bằng `node --test` qua `src/tests/ts-loader.mjs`), canvas 2D; Spring Boot + JUnit/Mockito.

**Spec:** `docs/superpowers/specs/2026-12-14-mascot-avatars-design.md`

## Global Constraints

- Hero chibi người cho trận đấu (`drawHeroCombatSprite`, `HeroCombatCharacter`, `HERO_LOOKS`) **không đổi**.
- Trang giáo viên (`StudentAvatar` trong `TeacherShell`, `teacher/scores`) không đổi hiển thị trong đợt này.
- Không thêm cột hay migration: `color` lưu hex da; `avatar` lưu `pig:<id>` (cột `avatar` là `VARCHAR(16)`, nên id phụ kiện ≤ 10 ký tự); backend có thể đổi `avatar` thành chữ HOA khi cập nhật, nên mọi bộ giải mã phải **không phân biệt hoa/thường**.
- Bảng da đúng 10 màu, bộ phụ kiện đúng 12; 120 tổ hợp duy nhất; 10 học viên đầu có 10 da khác nhau và 10 phụ kiện khác nhau.
- Sprite heo vẽ trong ô 20×28 với điểm neo chân như `drawChibiSprite` (đáy ở hàng 27, giữa ở cột 10); chữ ký `drawPigSprite(ctx, left, top, options)`.
- Học viên cũ (avatar còn là chữ cái đầu) vẫn hiển thị được và không trùng nhau; thêm học viên mới không làm đổi hình của học viên đã có.
- Mọi chữ tiếng Việt trong giao diện giữ nguyên giọng hiện có; không thêm hiệu ứng nhấp nháy.

## Review Focus

1. Học viên cũ chưa có `pig:`/da ngoài bảng (avatar `"MU"`, color `#EF4444`): vẫn có heo riêng, không trùng ai, và không đổi khi có người mới thêm.
2. Backend đổi `avatar` thành `PIG:ASTRO`: vẫn nhận ra phụ kiện `astro`.
3. Đổi tên học viên không làm mất `pig:` (hiện tại đổi tên ghi lại chữ cái đầu).
4. Tên không có trong danh sách (`"Học viên"` ở trang bài học, tên rỗng/`null`): vẽ heo mặc định, không lỗi.
5. Hơn 120 học viên: không văng lỗi, tổ hợp lặp lại có trật tự.

---

### Task 1: Module bản sắc heo (`mascot-identity.ts`)

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/lib/mascot-identity.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/mascot-identity.test.mjs`

**Interfaces:**
- Produces:
  - `type AccessoryId` = `'astro'|'ribbon'|'glasses'|'phones'|'cap'|'crown'|'stache'|'bowtie'|'leaf'|'star'|'scarf'|'horns'`; `type SkinId` = `'guava'|'cerise'|'citron'|'mint'|'sky'|'lilac'|'peach'|'plum'|'sea'|'sand'`
  - `interface MascotSkin { id: SkinId; base: string; shade: string; light: string; bg: string; text: string; border: string }` — `base/shade/light` là hex cho pixel; `bg/text/border` là chuỗi class Tailwind **viết liền, tĩnh** (ví dụ `'bg-pink-500/15'`) để Tailwind quét được.
  - `MASCOT_SKINS: readonly MascotSkin[]` (10, theo thứ tự trên; `guava.base === '#FDB9BF'` là màu heo thương hiệu), `MASCOT_ACCESSORIES: readonly AccessoryId[]` (12, theo thứ tự trên)
  - `interface MascotIdentity { skin: SkinId; accessory: AccessoryId }`
  - `comboAt(index: number): MascotIdentity` — `skin = index % 10`, `accessory = (index % 10 + floor(index / 10)) % 12`; chỉ số lấy modulo 120 và âm/NaN về 0.
  - `formatMascotAvatar(a: AccessoryId): string` → `'pig:astro'`; `parseMascotAvatar(avatar?: string|null): AccessoryId | null` (không phân biệt hoa/thường, id lạ → `null`); `skinFromHex(hex?: string|null): SkinId | null` (không phân biệt hoa/thường, hex ngoài bảng → `null`).
  - `type StudentLike = { id: string; name: string; color: string; avatar: string }`
  - `resolveMascotIdentities(students: readonly StudentLike[]): Map<string, MascotIdentity>` (khóa là `id`). Quy tắc: học viên có cả `parseMascotAvatar` và `skinFromHex` hợp lệ là **tường minh**, được giữ nguyên và chiếm tổ hợp trước; các học viên còn lại, theo thứ tự danh sách, nhận tổ hợp đầu tiên (theo `comboAt(0..119)`) chưa bị ai chiếm; hết 120 thì lặp lại `comboAt(i)` theo thứ tự.
  - `nextFreeIdentity(students: readonly StudentLike[]): { color: string; avatar: string }` — tổ hợp đầu tiên chưa bị chiếm sau khi `resolveMascotIdentities`, trả `color` là `base` của da và `avatar` là `formatMascotAvatar`.
  - `identityForName(students: readonly StudentLike[], name?: string | null): MascotIdentity` — tìm theo tên không phân biệt hoa/thường; không thấy thì `comboAt(0)`.

- [ ] **Step 1: Viết test thất bại** (`mascot-identity.test.mjs`), bằng `node:test` như `student-loading.test.mjs`:
  - `bảng có đúng 10 da và 12 phụ kiện, id không trùng, hex đủ xa nhau` — khoảng cách RGB Euclid nhỏ nhất giữa mọi cặp `base` ≥ 60.
  - `120 tổ hợp đầu đều khác nhau` và `10 học viên đầu có 10 da và 10 phụ kiện khác nhau` (`comboAt(0..9)`).
  - `comboAt không văng với số âm, NaN và ≥ 120` .
  - `parseMascotAvatar đọc PIG:ASTRO, pig:astro; trả null với "MU", "pig:xyz", "", null`.
  - `skinFromHex('#fdb9bf') === 'guava'`, `skinFromHex('#EF4444') === null`.
  - `học viên cũ ("MU", "#EF4444") nhận tổ hợp không trùng ai; thêm học viên thứ 11 bằng nextFreeIdentity không đổi hình của 10 bạn trước` (so sánh Map trước/sau).
  - `học viên tường minh được giữ, học viên cũ nhường tổ hợp đó`.
  - `identityForName tìm không phân biệt hoa thường; tên lạ/rỗng/null trả comboAt(0)`.
  - `150 học viên: resolve không văng lỗi, trả đủ 150 mục`.
- [ ] **Step 2: Chạy để thấy thất bại**
  Run: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/mascot-identity.test.mjs`
  Expected: FAIL (không tìm thấy module).
- [ ] **Step 3: Cài đặt `mascot-identity.ts`** theo Interfaces ở trên. Bảng da: bắt đầu từ guava `#FDB9BF`, cerise `#F0628F`, citron `#F2D45C`, mint `#8EDDB8`, sky `#7FBFF2`, lilac `#B9A2EE`, peach `#F6A97A`, plum `#A8527E`, sea `#4FA9A3`, sand `#D9C3A0`; chỉnh nếu test khoảng cách không đạt. `shade` = tối hơn ~20%, `light` = sáng hơn ~15%. Class Tailwind lấy từ họ màu gần nhất (pink, rose, amber, emerald, sky, violet, orange, fuchsia, teal, stone) ở dạng `bg-x-500/15`, `text-x-400`, `border-x-500/30`.
- [ ] **Step 4: Chạy để thấy qua**
  Run: lệnh ở Step 2. Expected: PASS toàn bộ.
- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src/lib/mascot-identity.ts ENGLISHTRACKER_NEXTJS/src/tests/mascot-identity.test.mjs
  git commit -m "feat(avatar): mascot identity palette and allocation"
  ```

---

### Task 2: Backend giữ và nhận avatar `pig:`

**Files:**
- Modify: `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/dto/StudentDtos.java` (`CreateStudentRequest` thêm `String avatar`)
- Modify: `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/StudentService.java`
- Test: `ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/service/StudentServiceTest.java`

**Interfaces:**
- Produces: `CreateStudentRequest(String name, String color, String pin, String avatar)` (avatar tùy chọn). Quy tắc dùng chung trong service: `private static boolean isMascotAvatar(String a)` = khớp `(?i)^pig:[a-z]{2,10}$`.
- Hành vi: `create` lưu `avatar` đã `trim` nếu `isMascotAvatar`, ngược lại `computeAvatar(name)`; `update` đổi tên **không** ghi lại chữ cái đầu khi avatar hiện tại `isMascotAvatar` và request không gửi avatar; `update` với avatar `pig:` **giữ nguyên chữ thường** (không `toUpperCase`), các avatar khác vẫn `toUpperCase` như cũ.

- [ ] **Step 1: Viết test thất bại** trong `StudentServiceTest` (Mockito như các test service khác; mock `StudentRepository`, `UserRepository`, `PasswordEncoder`):
  - `create_withMascotAvatar_storesIt` (`"pig:astro"` → entity lưu `"pig:astro"`).
  - `create_withInvalidAvatar_fallsBackToInitials` (`"hack;drop"` → `"MU"` cho tên "Minh Uyên"... đúng theo `computeAvatar`).
  - `create_withoutAvatar_keepsInitials` (request cũ 4 tham số với avatar `null`).
  - `update_rename_keepsMascotAvatar` (avatar hiện `"pig:astro"`, đổi tên không gửi avatar → vẫn `"pig:astro"`).
  - `update_rename_withLegacyAvatar_stillRecomputesInitials`.
  - `update_withMascotAvatar_preservesCase` (gửi `"pig:crown"` → lưu `"pig:crown"`).
- [ ] **Step 2: Chạy để thấy thất bại**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q -Dtest=StudentServiceTest test`
  Expected: FAIL (biên dịch lỗi vì `CreateStudentRequest` chưa có trường avatar).
- [ ] **Step 3: Cài đặt** `CreateStudentRequest` thêm trường; sửa `create`, `update` theo bảng hành vi. Cập nhật mọi nơi dựng `CreateStudentRequest` hiện có (`grep -rn "CreateStudentRequest(" src`) truyền `null`.
- [ ] **Step 4: Chạy để thấy qua**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test`
  Expected: PASS toàn bộ.
- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src
  git commit -m "feat(students): accept and preserve mascot avatar"
  ```

---

### Task 3: Dữ liệu phía giao diện: tạo học viên, `getStudentColors`, tra bản sắc theo tên

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/lib/local-store.ts` (`createStudent`, `getStudentColors`; thêm `getStudentIdentity`)
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/teacher/TeacherShell.tsx` (form thêm học viên)
- Modify: BFF route tạo học viên nếu có lọc trường (`grep -rn "api/students" ENGLISHTRACKER_NEXTJS/src/app/api`)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/mascot-identity.test.mjs` (thêm ca cho phần thuần), kiểm tay phần còn lại

**Interfaces:**
- Consumes: `resolveMascotIdentities`, `nextFreeIdentity`, `identityForName`, `MASCOT_SKINS` (Task 1).
- Produces:
  - `getStudentIdentity(name?: string | null): MascotIdentity` trong `local-store.ts` = `identityForName(memStore.students, name)`.
  - `getStudentColors(name)` giữ nguyên kiểu trả `{ bg; text; border; hex }` nhưng lấy từ da của `getStudentIdentity(name)` (`hex = base`, class từ `MascotSkin`); bỏ chuỗi `if (u.includes(...))`.
  - `createStudent(name, pin?)` — **bỏ tham số `color`**; gửi `{ name, pin, color, avatar }` với `{ color, avatar } = nextFreeIdentity(memStore.students)`. Cập nhật mọi nơi gọi (`TeacherShell`, `grep -rn "createStudent("`).

- [ ] **Step 1: Viết test thất bại** — thêm vào file test ở Task 1 hàm thuần dùng chung nếu cần tách; kiểm `getStudentColors`/`createStudent` qua mock `fetch` giống `student-loading.test.mjs` nếu `local-store.ts` nạp được trong loader, nếu không nạp được thì bỏ qua test và ghi vào Step 4 kiểm tay. Ca cần: `createStudent` gửi body có `avatar` bắt đầu `pig:` và `color` thuộc bảng da; hai lần tạo liên tiếp cho hai tổ hợp khác nhau.
- [ ] **Step 2: Chạy để thấy thất bại** — `npm test` trong `ENGLISHTRACKER_NEXTJS`. Expected: FAIL ở ca mới.
- [ ] **Step 3: Cài đặt** như Interfaces. Trong `TeacherShell`: bỏ state `studentColor` và ô chọn màu, nút thêm gọi `createStudent(studentName.trim())`.
- [ ] **Step 4: Chạy và kiểm** — `npm test && npm run lint && npx tsc --noEmit` đều qua; thêm tay một học viên trong `npm run dev` thấy payload có `pig:`.
- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(avatar): allocate mascot identity on student creation"
  ```

---

### Task 4: Sprite heo pixel (`pig-sprites.ts`)

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/lib/pig-sprites.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/pig-sprites.test.mjs`
- Create (không commit): `/tmp/claude-0/s/203123772978/scratchpad/mascot-sheet.mjs` (bảng so sánh bằng Playwright)

**Interfaces:**
- Consumes: `MASCOT_SKINS`, `MascotIdentity`, `AccessoryId` (Task 1); `SpriteDirection` từ `pixel-sprites.ts`.
- Produces: `interface DrawPigOptions { direction?: SpriteDirection; step?: number; identity?: MascotIdentity }` và `drawPigSprite(ctx: CanvasRenderingContext2D, left: number, top: number, options?: DrawPigOptions): void`. Mặc định `direction='down'`, `step=0`, `identity=comboAt(0)`. Hướng `left` là gương của `right` (như `drawChibiSprite` lật `x`). Nhịp bước 0–3 nhún thân 1 px và đổi chân như chibi. Mỗi phụ kiện là một hàm vẽ riêng trong cùng file; phụ kiện nhìn thấy ở cả 4 hướng (mũ/vương miện/tai nghe/nơ đều có mặt sau), riêng râu, kính, nơ cổ chỉ hiện ở hướng `down` và dạng nghiêng.

- [ ] **Step 1: Viết test thất bại** với `ctx` giả ghi lại `fillRect` (`{fillStyle,x,y,w,h}`):
  - `mọi điểm vẽ nằm trong ô 20×28` cho 4 hướng × 4 bước × 12 phụ kiện.
  - `hướng left là gương đúng của right` (x' = 20 − x − w).
  - `hai da khác nhau cho màu khác nhau; cùng da, hai phụ kiện khác nhau cho tập điểm khác nhau`.
  - `12 phụ kiện × hướng down cho 12 tập điểm đều khác nhau` (cơ sở để nhận ra ở cỡ nhỏ).
  - `step 0 và step 1 khác nhau (có nhún/đổi chân)`.
  - `không truyền identity thì không văng lỗi`.
- [ ] **Step 2: Chạy để thấy thất bại** — `node --loader ./src/tests/ts-loader.mjs --test src/tests/pig-sprites.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Cài đặt `drawPigSprite`**: đầu to tròn, hai tai, mũi, thân nhỏ, hai chân, viền `#1B1B1B`-tối như heo thương hiệu (cùng `OUTLINE` với chibi nếu hợp), bóng đổ như chibi ở hàng 26–27; tô da từ `base/shade/light`.
- [ ] **Step 4: Chạy để thấy qua** — như Step 2. Expected: PASS. Rồi tạo bảng xem tay: script scratchpad dựng trang bằng Playwright, nạp module (chuyển bằng `typescript.transpileModule` như `ts-loader.mjs`), vẽ 12 học viên đầu × 4 hướng ở scale 1 và 3, thêm bản thang xám, chụp PNG `deviceScaleFactor: 2` và đọc ảnh. Duyệt: 12 con nhận ra khác nhau cả ở thang xám; chỉnh bảng da/phụ kiện nếu không.
- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src/lib/pig-sprites.ts ENGLISHTRACKER_NEXTJS/src/tests/pig-sprites.test.mjs
  git commit -m "feat(avatar): pixel pig sprite with 12 accessories"
  ```

---

### Task 5: `PixelCharacter` dùng heo ở màn chọn, sảnh và các nơi student

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/pixel/PixelCharacter.tsx`
- Modify (kiểm hiển thị, sửa nếu cần): `QuestLobby.tsx` + `QuestLobby.module.css`, `StudentCharacterPicker.tsx`, `StudentPickerModal.tsx`, `StudentLeaderboardSection.tsx`, `PlayerScoreRadar.tsx`, `app/student/assignments/page.tsx`, `app/student/lessons/page.tsx`

**Interfaces:**
- Consumes: `drawPigSprite`, `getStudentIdentity` (Task 3, 4).
- Produces: `PixelCharacter` thêm prop `variant?: 'pig' | 'chibi'` (mặc định `'pig'`); `pig` gọi `drawPigSprite(ctx, 0, 0, { direction, step, identity: getStudentIdentity(studentName) })`, `chibi` giữ nguyên `drawChibiSprite`. Chữ ký còn lại giữ nguyên nên các nơi gọi hiện có tự đổi sang heo. `HeroCombatCharacter` không đổi.

- [ ] **Step 1: Viết test thất bại** — thêm ca vào `pig-sprites.test.mjs` cho hàm chọn bộ vẽ nếu tách `pickSpriteDrawer(variant)` thành hàm thuần trong `PixelCharacter.tsx` có thể nạp trong loader; nếu tsx không nạp được thì ghi chú và kiểm bằng Step 4.
- [ ] **Step 2: Chạy** — `npm test`. Expected: FAIL ở ca mới (hoặc bỏ qua theo Step 1).
- [ ] **Step 3: Cài đặt** prop `variant` và gọi `drawPigSprite`; effect phụ thuộc thêm `variant`. Với tên không có trong danh sách (`"Học viên"`) heo mặc định vẫn vẽ. Rà `QuestLobby.module.css` (`.avatar`, nhãn tên) xem khung heo có bị lệch so với chibi; chỉnh bù nếu có.
- [ ] **Step 4: Kiểm** — `npm test && npm run lint && npx tsc --noEmit`; chạy `npm run dev`, mở màn chọn học viên, sảnh (bấm từng trạm, quan sát 4 hướng + bước chân), `StudentLeaderboardSection`; chụp 1440 và 390 bằng Playwright, đọc ảnh. Xác nhận trận đấu từ vựng vẫn hiện hero chibi như cũ.
- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(avatar): pig mascot in picker, lobby and student leaderboards"
  ```

---

### Task 6: Huy hiệu tròn cỡ nhỏ thay ô chữ cái

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/ui/MascotBadge.tsx`
- Modify: các ô chữ cái phía học viên: `PostSubmitLeaderboardPanel.tsx`, `RaceTrackLeaderboard.tsx`, `VocabLeaderboardModal.tsx`, `RivalTargetCard.tsx`, `SocialActivityToast.tsx`, `GhostRunnerTrack.tsx`, `CommunityTrapBadge.tsx`, `DictationBlock.tsx`, `VocabContextExercise.tsx`, `VocabularyExercise.tsx`, `MultipleChoiceExercise.tsx` (tìm bằng `grep -rn "getStudentAvatar(" src`)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/pig-sprites.test.mjs` (thêm ca cho `badgeSpec`)

**Interfaces:**
- Consumes: `getStudentIdentity`, `MASCOT_SKINS` (Task 1, 3), `drawPigSprite` (Task 4).
- Produces: `<MascotBadge name={string} size={number} className?={string} ring?={string} />` — vòng tròn nền `base` của da, bên trong vẽ **đầu heo + phụ kiện** bằng canvas (cắt từ hàng đầu của sprite `down`, phóng nguyên số `pixelated`); `aria-hidden`, kèm `title={name}`. Hàm thuần `badgeCrop()` trả vùng cắt của sprite dùng cho cỡ nhỏ.
- Quy tắc thay: giữ nguyên bố cục, `className` viền hiện có (ví dụ viền vàng top 1), chỉ thay chữ cái đầu bằng `MascotBadge`. Trang giáo viên **không** đổi: bỏ qua `teacher/*` và `TeacherShell`.

- [ ] **Step 1: Viết test thất bại**: `badgeCrop` nằm trong 20×28; mọi ô vẽ ra không vượt vòng tròn.
- [ ] **Step 2: Chạy để thấy thất bại** — `npm test`. Expected: FAIL.
- [ ] **Step 3: Cài đặt** `MascotBadge` và thay từng chỗ dùng; sau khi thay xóa import `getStudentAvatar` không còn dùng.
- [ ] **Step 4: Kiểm** — `npm test && npm run lint && npx tsc --noEmit`; chụp bảng xếp hạng sau nộp bài và `RaceTrackLeaderboard` với ≥ 12 học viên giả ở 1440 và 390 (gồm bản thang xám), xác nhận phân biệt được; kiểm chữ/viền hạng nhất vẫn rõ.
- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(avatar): mascot badge for small leaderboard avatars"
  ```

---

### Task 7: Nghiệm thu toàn bộ và cập nhật tài liệu

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/DESIGN.md` (mục avatar/heo), `docs/superpowers/specs/2026-12-14-mascot-avatars-design.md` (trạng thái → đã làm, ghi các điều chỉnh: `VARCHAR(16)` nên id phụ kiện ≤ 10 ký tự; `CreateStudentRequest` thêm `avatar`)

- [ ] **Step 1:** `cd ENGLISHTRACKER_NEXTJS && npm test && npm run lint && npx tsc --noEmit && npm run build` đều qua; `cd ENGLISHTRACKER_BACKEND && mvn -q test` qua.
- [ ] **Step 2:** Chạy app, kiểm tay theo Review Focus 1–5 (học viên cũ, `PIG:ASTRO`, đổi tên, tên lạ, 150 học viên giả); chụp màn chọn, sảnh, bảng xếp hạng ở 1440 và 390 và báo kết quả thật.
- [ ] **Step 3:** Cập nhật hai tài liệu; commit.
  ```bash
  git add ENGLISHTRACKER_NEXTJS/DESIGN.md docs/superpowers/specs/2026-12-14-mascot-avatars-design.md
  git commit -m "docs: mascot avatars shipped"
  ```
