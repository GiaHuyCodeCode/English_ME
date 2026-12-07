# Báo cáo brainstorm: làm hero chibi và boss sống động hơn, vẫn giữ mượt

> **Ngày:** 2026-12-07 · **Mốc code:** `498d69b` (đã gồm PR #17) · **Trạng thái:** đề xuất, chưa sửa code.
> **Phạm vi:** `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/`, `src/lib/hero-chibi.ts`, `src/lib/audio.ts`.
> **Bất biến:** không đổi điểm, attempts, SRS; không khoá nhập liệu lâu hơn hiện tại; mượt đứng trên đẹp.

---

## 0. Kết luận ngắn

**Đòn đánh và ulti đã khá dày. Chỗ "chết" lớn nhất là lúc không đánh nhau**, tức lúc học sinh đang nghe và gõ, chiếm phần lớn thời gian trận:

- Khi gõ, hero **đứng hình hoàn toàn**.
- Boss chỉ nhún nhẹ và lặp 2 khung hình, không chớp mắt, không phản ứng.
- Hero hết tim chỉ bị làm xám, vẫn đứng thẳng.

Nên làm theo thứ tự: **(1) sự sống lúc chờ → (2) bản sắc boss → (3) nhịp ulti và âm thanh**. Thêm hiệu ứng nổ nữa cho ulti là việc ít đáng làm nhất.

---

## 1. Hiện trạng

### 1.1 Đã có, không đề xuất lại

- Lớp pixelfx chạy trong worker + OffscreenCanvas, 1 frame in-flight, trần 14 effect.
- Pre-warm mọi effect trong worker; tự bỏ tile thời tiết khi vẽ quá 9 ms.
- Ulti: vignette tối, cut-in kiểu gacha, hit-stop 2 bậc (28/70 ms), push-in + punch, impact flash, vòng shockwave, tint nguyên tố, rim light.
- 100 hero có bộ chiêu riêng; **không có 2 ulti trùng chuỗi hiệu ứng** (499 phase, 115 effect khác nhau).
- 8 boss có giọng thoại, âm thanh, charge, hit, ulti, death, phase 2, nộ, phản đòn, né.
- Bóng đổ dưới chân hero/boss đã được chủ động bỏ ở PR #17, không thêm lại.

### 1.2 Khoảng trống tìm thấy trong code

| # | Khoảng trống | Bằng chứng |
|---|---|---|
| G1 | Hero đứng hình khi gõ: CSS tắt `heroBob`, canvas không vẽ lại | `VocabularyScene.module.css` (`.actors[data-phase='typing'] .heroSprite { animation: none }`); `PixelCharacter.tsx` chỉ vẽ lại khi props đổi |
| G2 | Prop `typing` được truyền xuống nhưng bị bỏ | `lib/pixel-sprites.ts`: `void typing;` |
| G3 | Lúc chờ, hero luôn ở `frame = 0`: lửa aura Form 3+, cánh Form 4, áo choàng đều đứng yên | `hero-chibi.ts` `drawWarriorChibi` |
| G4 | Boss lúc chờ được vẽ lại ~20 fps nhưng thân chỉ đổi qua lại 2 khung hình mỗi 450 ms; không chớp mắt, không tật riêng | `boss-art.ts` `drawBattleBossBody` |
| G5 | Hero hết tim chỉ xám đi. Hình nằm gục `drawDefeated` đã vẽ sẵn nhưng scene không truyền pose này | `.hero[data-knocked]`; `hero-chibi.ts` `drawDefeated` |
| G6 | Không có tư thế thắng trận cho hero | `ChibiCombatPose` không có `victory` |
| G7 | 99/100 ulti có đúng 5 phase, 100/100 có `impactFrame`, cùng nhịp charge 10% / pose 30%, cùng thế quay lưng | `hero-identity/*`, `ULTI_CHARGE`, `ULTI_POSE` |
| G8 | Boss dùng chung hiệu ứng: 4 boss cùng charge `implosion`, 4 boss cùng hit `hitSpark`, lich và curse cùng ulti `graspingHands`; phase 2 không có hiệu ứng pixel riêng | `pixel-fx-catalog.ts` `BOSS_FX` |
| G9 | Ulti boss không được cut-in, dim, burst như ulti hero | các overlay `ultiFx` chỉ chạy khi `ultiMove` (hero) |
| G10 | Âm thanh skill hero chỉ có 4 loại, không có tiếng tụ lực riêng cho ulti | `lib/audio.ts` `playHeroSkill` |

---

## 2. Ý tưởng cho HERO

Công: S ≈ dưới nửa ngày, M ≈ 1 ngày, L ≈ 2 ngày trở lên (ước lượng).

| ID | Ý tưởng | Cách làm | Công | Chi phí khi chạy |
|---|---|---|---|---|
| H1 | **Hero thở và sống lúc chờ** | Dùng chung interval đang vẽ boss, vẽ thêm hero ~10–12 fps với `frame` tăng dần. Aura, cánh, áo choàng tự cử động. Bỏ `heroBob` CSS để không nhún đôi | S | 1 canvas 64×48, cần đo (mục 6) |
| H2 | **Chớp mắt** mỗi 3–5 s, lệch pha ngẫu nhiên | Thêm trạng thái mắt nhắm trong `drawHead` | S | 0 |
| H3 | **Thế tụ lực khi đang gõ** | Phase `typing`: chuyển thế thủ, tia sáng ở tay tăng theo **số phím đã gõ** (tận dụng `rig.charge`) | M | rất thấp |
| H4 | **Nằm gục khi hết tim**, bật dậy khi hồi sinh | `pose={knockedDown ? 'defeated' : heroPose}`; hồi sinh dùng pose `windup` ngắn + `healingBloom` | S | 0 |
| H5 | **Tư thế thắng trận** | Pose mới: giơ vũ khí, nhảy 2 nhịp, giữ nguyên ở màn kết quả | M | 0 |
| H6 | **Cảm xúc theo tình huống** | Còn 1 tim: thở gấp, mắt `hurt`. Streak ≥ 5: mắt `focus`, aura nhanh hơn | S | 0 |
| H7 | **Tật riêng theo trường phái** (mỗi 6–8 s khi chờ) | Kiếm sĩ lau kiếm, pháp sư xoay trượng, võ sĩ đấm nắm tay, ninja kết ấn | L | 0 |

> **Cảnh báo cho H3:** chỉ được phản ứng theo số phím, **tuyệt đối không theo đúng/sai từng chữ**. Nếu không, hero thành công cụ lộ đáp án.

### Ulti và skill hero

| ID | Ý tưởng | Cách làm | Công |
|---|---|---|---|
| U1 | **4 kiểu nhịp ulti** thay một nhịp chung | Thêm `ultiFeel` theo trường phái: *nhất kích* (im lặng dài, 1 nhát cực nặng), *liên hoàn* (nhiều hit-stop ngắn), *dồn đại bác* (rung tăng dần rồi xả), *triệu hồi* (tối lâu hơn, thực thể hiện ra). Chỉ là dữ liệu và hằng số, giữ tổng thời lượng | M |
| U2 | **3–4 thế kết ulti** | Tra kiếm vào vỏ, khoanh tay, chỉ tay vào boss, quay lưng (hiện có) | M |
| U3 | **Câu thoại ngắn trong cut-in** | Hero đã có tên chiêu; thêm 1 câu ≤ 6 từ cạnh chân dung | S |
| U4 | **Tiếng tụ lực theo nguyên tố** | Trong lúc gather, phát tiếng cao dần bằng `battleTone`/`battleNoise` sẵn có, không thêm file âm thanh | S |
| U5 | **Vết tích sau ulti** | Dùng `arenaWear` sẵn có: lửa để vết cháy, băng để vệt trắng, theo nguyên tố của hero | M |

---

## 3. Ý tưởng cho BOSS

### 3.1 Dùng chung cho cả 8 boss

| ID | Ý tưởng | Cách làm | Công |
|---|---|---|---|
| B1 | **Chớp mắt** | `ACTING[boss].eyes` đã có toạ độ mắt: phủ mí 100 ms mỗi 3–6 s. Một đoạn code cho cả 8 boss | S |
| B2 | **Để ý người chơi khi gõ** | Phase `typing`: boss hơi chúi tới, thủ thế; gõ lâu thì sốt ruột (lắc đầu, gõ chân). Không phụ thuộc đúng/sai | M |
| B3 | **Màn xuất hiện** | Khi sang boss mới: đặt `bossAfterRef = { pose: 'flex' }` khoảng 700 ms kèm câu chào đã có. Không chặn nhập | S |
| B4 | **Ulti boss ngang tầm ulti hero** | Tái dùng `ultiDim`, `ultiBurst` và cut-in (lật sang phải, lấy mặt boss) | S–M |
| B5 | **Phase 2 đổi hình, không chỉ đổi màu** | Gãy sừng, vỡ mặt nạ, mọc thêm mắt/cánh bằng vài `fillRect` đè lên; thêm 1 lớp pixel thứ hai cho ulti P2 | M |
| B6 | **Phản ứng theo độ nặng đòn** | Đòn nhẹ giật đầu, đòn nặng lùi + bụi, đòn yếu điểm ôm vết thương | M |

### 3.2 Bản sắc riêng từng boss

Cột "tật lúc chờ" vẽ thẳng vào canvas boss (vài pixel mỗi frame). Cột "đổi hiệu ứng" dùng effect **đã có trong `PFX`**, nên được pre-warm sẵn.

| Boss | Tật lúc chờ | Đổi hiệu ứng pixel | ms/frame đo được (avg / p95) |
|---|---|---|---|
| spectral_lich | Đầu lâu hồn bay vòng, gậy nhấp nháy | hit → `necroSkulls` | 1.10 / 1.33 |
| magma_demon | Giọt dung nham nhỏ xuống, bốc khói | charge → `fireRing` | 1.60 / 2.30 |
| crimson_juggernaut | Xì hơi nước ở khớp, khiên lóe | giữ nguyên (`quake`) | 1.63 / 2.62 |
| shadow_monarch | Bóng dưới áo choàng ngọ nguậy | giữ nguyên | – |
| curse_king | 4 mắt chớp lần lượt, cười nhếch | ulti → `eclipse` (hết trùng lich) | 1.16 / 1.28 |
| six_eyed_swordsman | 6 mắt đảo theo sóng, vuốt kiếm | hit → `scytheReap` | 1.06 / 2.16 |
| ant_emperor | Râu giật, cánh rung từng đợt | giữ nguyên | – |
| storm_dragon | Tia điện chạy dọc sừng, râu bay | charge → `stormCloud` (**đắt, cân nhắc**) | 3.78 / 4.86 |

Lưu ý: effect hit được spawn nhiều lần trong một đòn. `necroSkulls` và `scytheReap` nặng hơn `hitSpark` (0.18 ms) khoảng 6 lần, nên chỉ dùng cho **hit cuối** của đòn, hai hit đầu giữ `hitSpark`.

---

## 4. Sân đấu (phụ, làm sau)

- Mỗi khu vực có 1 chi tiết sống: lửa đèn, tàn than, đom đóm, chớp xa. Vẽ vào canvas backdrop `near` ở 5–8 fps, tối đa khoảng 10 pixel.
- Nền phản ứng với nộ: boss đầy nộ thì đổi màu trời bằng overlay `opacity`.

Không đề xuất chạy effect pixelfx lặp liên tục lúc chờ: worker hiện chỉ làm việc khi đang đánh, thêm vòng lặp nền sẽ tốn pin điện thoại.

---

## 5. Lộ trình đề xuất

| Gói | Gồm | Công | Hiệu quả | Rủi ro lag |
|---|---|---|---|---|
| **1. Sự sống lúc chờ** (làm trước) | H1, H2, H4, B1, B3 | S, khoảng 1 ngày | Rất cao: thấy ở mọi câu | Thấp |
| **2. Tương tác khi gõ** | H3, H6, B2 | M | Cao | Vừa (chạy đúng lúc gõ phím, phải đo) |
| **3. Bản sắc boss** | B4, B5, mục 3.2 | M–L | Cao | Thấp–vừa |
| **4. Nhịp ulti và âm thanh** | U1–U4, H5 | M | Vừa–cao | Thấp |
| **5. Chi tiết dài hơi** | H7, U5, B6, mục 4 | L | Vừa | Thấp |

---

## 6. Giữ mượt và phản hồi nhanh

### 6.1 Quy tắc

1. Không đụng đường gõ phím: không `setState` mới theo từng phím ở scene; ghi vào `ref`, vòng vẽ lúc chờ tự đọc.
2. Một đồng hồ chung cho hero, boss và nền lúc chờ, không mỗi thứ một `rAF`/`setInterval`.
3. Chỉ animate `transform`/`opacity` trên DOM. Không thêm `filter`, `box-shadow` có animation.
4. Dừng vòng vẽ khi tab ẩn (`document.hidden`).
5. `prefers-reduced-motion`: tắt tật riêng, thế tụ lực, màn xuất hiện; giữ chớp mắt hoặc đứng yên.
6. Không kéo dài thời lượng đòn đánh, không thêm thời gian khoá nhập.

### 6.2 Nên dọn trước khi thêm (nghi vấn, chưa đo trong trình duyệt)

- `.bossSprite` có 2 `drop-shadow` tĩnh trên canvas được vẽ lại liên tục, cộng animation `filter` (`bossFlash`, `hurtFlash`). Nên nướng viền thẳng vào canvas.
- `drawWarriorChibi` dùng `ctx.shadowBlur` khi Form ≥ 1. Khi vẽ lúc chờ (H1) nên đo; nếu tốn thì cache viền sáng.

### 6.3 Số đo đã có

Node 24, khung 240×90 art px, đã làm nóng JIT, tính cả `update + draw + composite`. Đây **không phải** số trên trình duyệt hay điện thoại.

| Effect | avg | p95 | max |
|---|---|---|---|
| `hit-spark` | 0.18 | 0.48 | 0.51 |
| `impact-frame` | 0.74 | 1.02 | 1.02 |
| `dark-explosion` | 2.80 | 5.29 | 6.49 |
| `meteor` | 2.42 | 4.17 | 13.45 |
| `nuke` | 6.48 | 10.39 | 16.09 |

`nuke` đang là phase cuối của 7 ulti hero và riêng p95 của nó đã vượt ngưỡng `SLOW_MS = 9`. Nên kiểm tra trước trên máy yếu, và cân nhắc đổi sang `bigExplosion` nếu giật.

### 6.4 Cổng nghiệm thu mỗi gói

- Đo trong trình duyệt thật: độ trễ `frame → done` của worker, giữ một `VocabularyScene` mount suốt.
- Lúc gõ nhanh: không có long task > 50 ms; ký tự hiện ngay.
- Thử trên 1 điện thoại Android tầm trung và 1 laptop đồ hoạ tích hợp.
- Test: `node --loader ./src/tests/ts-loader.mjs --test "src/tests/*.test.mjs"`.

---

## 7. Việc phát hiện thêm (ngoài phạm vi)

- Test tại `498d69b`: **106/107 pass**. Test fail: *"arena entry starts a ranked session with the selected mode, opponent and published deck, then saves results"*. Chưa điều tra nguyên nhân.
- `npm test` fail ngay trên Node 24 vì script truyền thư mục `src/tests`; dùng glob như mục 6.4 thì chạy được.
- Một số tên boss, hero, chiêu lấy thẳng từ anime/manga. Nếu đưa sản phẩm ra ngoài lớp học nên cân nhắc đổi tên.

---

## 8. Câu hỏi cần anh chốt

1. Bắt đầu bằng **Gói 1** chứ? (em khuyến nghị)
2. Có muốn hero/boss phản ứng khi đang gõ (Gói 2), hay lo học sinh mất tập trung?
3. Có cần nút "giảm hiệu ứng" cho máy yếu ngoài `prefers-reduced-motion` không?
