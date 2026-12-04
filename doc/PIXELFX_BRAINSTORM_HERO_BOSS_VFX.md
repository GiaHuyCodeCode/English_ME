# Brainstorm nâng cấp VFX Hero & Boss bằng pixelfx

> **Ngày:** 2026-12-04 · **Trạng thái:** Anh đã duyệt. **Đã triển khai đợt 0–5** (mục 11 và 12); còn lại ghi ở mục 12.
> **Phạm vi:** Vocabulary Battle (`ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/`), từ đòn thường → skill → exclusive → ultimate của hero, và đòn thường → ultimate → taunt/phase 2/hạ gục của boss.
> **Nguyên tắc bất biến:** không đổi điểm, attempts, SRS, tiến độ ghost; không thêm thời gian khóa nhập liệu.

---

## 1. pixelfx là gì, đã kết nối thế nào

- **Repo:** `patch-gg/pixelfx` (MIT). 244 hiệu ứng pixel art viết bằng JS thuần, vẽ lên canvas, không phụ thuộc thư viện. Có 12 "move" hoàn chỉnh (wind-up → va chạm → hồi tư thế).
- **Đã cài:**
  - Skill Claude: `~/.claude/skills/pixelfx/SKILL.md` (đã hiện trong danh sách skill).
  - Bản checkout để render/xem: `E:\English\pixelfx` (Node 24 chạy được, đã thử `moves/sword-combo`, `impacts/crit-hit`, `impacts/impact-frame`, `lightning/charge-up`, `explosions/implosion`, `moves/dash-strike`; ảnh ở `E:\English\pixelfx\records\<id>\contact.png`).
- **Cách nó vẽ:** mỗi khung có 2 buffer: `color` (pixel đặc, dither Bayer 4x4 hoặc trong suốt thật) và `light` (glow cộng dồn). Hiệu ứng vẽ ở độ phân giải pixel thấp, rồi phóng to bằng `image-rendering: pixelated`. Mọi ngẫu nhiên đều có seed.
- **Core:** `src/core` khoảng 2.6k dòng; mỗi effect khoảng 100–180 dòng. Có thể copy riêng core và các effect cần dùng.

### Luật pixelfx đáng áp dụng

| Luật | Số liệu từ pixelfx |
|---|---|
| Anticipation | Tư thế wind-up bắt đầu trước effect: guard −0.55 s, wind-up −0.3 s, rồi snap vào nhát chém ở t = 0 |
| Hit-stop | Dừng mọi thứ (effect + nhân vật) trong 0.03–0.2 s tùy độ nặng; ví dụ đòn thường `stop 0.14, shake 0.18 s, amp 2 px` |
| Impact frame | 1–2 frame trắng ở lõi nóng nhất; chỉ lõi mới được trắng |
| Easing | Vào nhanh, ra chậm (`outQuart`/`outExpo`); tổng thời gian ngắn thì đòn có lực hơn |
| Pose | Tư thế nhảy theo bước 12 fps như sprite vẽ tay; hạt chạy full fps |
| Màu | Ramp tối → sáng theo bước cứng, không gradient mượt; glow k 0.2–0.5 |
| Khói | Hạt `SMOKE`/`VAPOUR`/`DUST` trong suốt thật, không dùng caro dither |
| Kết thúc | One-shot phải co lại, dither tan hoặc rơi xuống trước khi hết, không tắt cái bụp |
| Biến thể | Mỗi hạt khác size, tốc độ, delay, tuổi; thêm chuyển động phụ (tia, khói, mảnh vụn) |

---

## 2. Hiện trạng (tóm tắt)

**Kỹ thuật:** một canvas 2D phủ toàn arena (`BattleVfxCanvas.tsx:2772`) nằm trên 2 sprite pixel 64x48 (hero `lib/hero-chibi.ts`, boss `boss-art.ts`). Damage number, cut-in, flash, shock ring là DOM + CSS (`VocabularyScene.tsx:772-781`).

**Nội dung:**

- **Hero:** 48 chiến binh, 44 họ nguyên tố (`FX_TINT`, `BattleVfxCanvas.tsx:1256`). Có 18 skill, 22 exclusive move và khoảng 40 ultimate.
  - Đòn thường gồm sao 8 cánh, đường chém, tia lửa, mảnh pixel và ring.
  - Ulti kéo dài 2.6 s trở lên, có cut-in CSS.
- **Boss:** 8 họ (lich, magma, titan, shadow, curse, moon, ant, storm). Mỗi họ có 3 đòn thường và 1 ulti, cộng phiên bản đổi màu ở phase 2 (`boss-attack-vfx.ts:28-75`).

### Điểm yếu chính

1. **Không phải pixel art.** Phần lớn nét là `crispStroke`/`glow`: stroke anti-alias đầu tròn ở tọa độ lẻ, quầng alpha 34–40%, cùng `arc`/`ellipse` (`BattleVfxCanvas.tsx:22-70`, `boss-attack-vfx.ts:115-157`). Đặt cạnh sprite 64x48 pixelated, chúng trông như một lớp vector lạc tông.
2. **Gradient và blur.**
   - Gradient: vignette khi trả lời sai (`BattleVfxCanvas.tsx:2379`), lửa và cột của boss (`boss-attack-vfx.ts:386,586,980`).
   - Blur CSS: drop-shadow, text-shadow, box-shadow (CSS 119, 467, 654, 892, 982).
3. **Lặp lại.**
   - `renderMultiSlashFan` dùng cho khoảng 10 skill, và skill nào cũng kết bằng cùng một vòng tia lửa (1109-1122).
   - 10 ulti dùng chung một template tia tỏa tròn (677-717).
   - Mọi đòn boss có cùng `drawCharge` và cùng nhịp 3 hit 0.39/0.52/0.65.
4. **Thiếu nhịp wind-up → impact → recovery.** Skill và ulti mờ dần tuyến tính suốt nửa thời lượng, không giữ khung va chạm. Skill vào thẳng bằng dash line, không có anticipation.
5. **Âm thanh đồng phục.** Hit nghe giống nhau cho mọi hero và nguyên tố; 18 skill chỉ dùng 4 âm (`lib/audio.ts:478-509`).
6. **Reduced motion quá nghèo.** Chỉ còn một ô vuông 24 px (`BattleVfxCanvas.tsx:2344-2354`), trái với comment ở `VocabularyScene.tsx:727` nói chỉ bỏ shake.
7. **Hiệu năng.** Mỗi frame tạo mảng và hạt mới (không pool) và dựng lại radial gradient; afterimage copy canvas và tint mỗi 28–38 ms; CSS `filter` chạy animation.

---

## 3. Kiến trúc tích hợp đề xuất

**Ý chính:** thay lớp vẽ vector bằng một **"pixel frame" độ phân giải thấp** dùng core pixelfx. Giữ nguyên `combat-engine.ts` (timeline, beat, hit index) làm nguồn thời gian.

```
combat-engine (timeline, hit t)  ──►  PixelFxLayer
                                       ├─ frame = createFrame(W/3, H/3)   // ~1 pixel nghệ thuật = 3 px CSS, khớp sprite 64x48
                                       ├─ fx.draw(frame,"back") → (sprite hero/boss giữ DOM canvas như cũ) → fx.draw(frame,"front")
                                       ├─ composite → putImageData → canvas scale bằng image-rendering: pixelated
                                       └─ hit-stop: khi engine báo hit, ngưng fx.update + pose trong `freeze` giây
```

- **Chọn chạy JS trực tiếp, không bake sprite sheet:** hero có palette riêng, effect phải bám mục tiêu đang bị đẩy lùi, và core không phụ thuộc gì. Copy `src/core` + các effect dùng vào `src/lib/pixelfx/` (ghi license MIT + NOTICE). Không thêm dependency npm.
- **Recolor theo hero:** truyền `palette` (5 bước tối → sáng) lấy từ `FX_TINT` của 44 họ nguyên tố. Như vậy một effect phục vụ nhiều hero mà vẫn ra màu riêng.
- **Seed:** dùng `seed = exchangeId * 31 + hitIndex` để không lặp y hệt, nhưng replay vẫn ra giống nhau.
- **Lớp DOM giữ lại:** cut-in band, tên ulti, damage number (xem 6.3). Bỏ blur CSS, thay bằng viền pixel.
- **Ngân sách:** frame cỡ 320x180 chạy `putImageData` mỗi frame là rẻ. Pool hạt dùng `Particles`/`Bits` có sẵn trong `sim.js`. Giữ trần hạt 96/180 như hiện tại.

---

## 4. Brainstorm HERO (đòn thường → ulti)

### 4.1 Đòn thường (mỗi câu đúng)

| Hiện tại | Đề xuất pixelfx |
|---|---|
| Sao 8 cánh vector 130 ms | `impacts/hit-spark`: tia chéo lệch theo hướng đòn, lõi kim cương trắng, nón tia lửa nảy trên sàn (0.5 s) |
| Đường chém vector 200 ms | `melee/sword-slash` (0.75 s), recolor theo nguyên tố; dao găm/quyền dùng `dagger-flurry`/`uppercut`; giáo dùng `thrust`/`spear-sweep`; búa dùng `hammer-smash` |
| Hit-stop gần như không có cho hit thường | Bảng hit-stop ở 6.1: hit thường 0.04 s, hit nặng 0.08 s |
| Tia lửa/mảnh giống nhau | Biến thể theo seed, cùng mảnh vụn rơi và nảy trên mặt đất (y = 0 của boss) |

**Combo theo Form (0–3):** Form càng cao thì effect càng "lên đời", nhưng đổi loại hiệu ứng chứ không chỉ tăng số hạt.

- **Form 0:** `hit-spark`
- **Form 1:** `sword-slash` + `hit-spark`
- **Form 2:** `double-slash`; dấu X đọng lại 1 nhịp
- **Form 3:** `spin-slash` + `crit-hit` ở hit cuối

### 4.2 Finisher (hit cuối của exchange)

- Dùng `impacts/crit-hit`: starburst trắng overshoot, ring vỡ thành cung, mảnh rơi xuống sàn. Cộng freeze 0.14 s và shake 2–3 px pixel-snap (thay ±3 px ngẫu nhiên).
- Boss phản ứng: `impacts/hit-flash`, tức 1 frame trắng rồi màu của chính boss nhuộm đỏ và nháy. Hiện có thể làm trên canvas sprite boss bằng `source-atop`.

### 4.3 Skill (18 `HeroSkillId`)

Cấu trúc mới thống nhất cho mọi skill: **wind-up 0.15–0.25 s → snap → hit(s) có freeze → dư âm → recovery**, thay cho chuỗi "dash line ngay lập tức → fade tuyến tính".

| Nhóm skill | Map sang pixelfx |
|---|---|
| Chém nhiều nhát (đang dùng chung `renderMultiSlashFan`) | Tách ra: `dagger-flurry`, `double-slash`, `spin-slash`, `claw-swipe`, mỗi skill một kiểu |
| Beam (gigaBuster, blazingFist…) | `arcane/arcane-beam` recolor; mở đầu bằng `lightning/charge-up` thu nhỏ ở tay |
| Mưa sét / thiên thạch (thunderRain, meteorStorm) | `lightning/lightning-strike` (sigil trên sàn báo trước), `moves/meteor-call` rút gọn |
| Đấm / đá | `melee/uppercut`, `impacts/blunt-hit` |
| Lướt chém | `moves/dash-strike`: afterimage pixel, crit, nhảy lùi về vị trí |
| Phép tinh thể / băng | `ice/*` (frost nova, ice lance) |

Bỏ vòng tia lửa kết thúc chung. Mỗi skill kết bằng dư âm theo nguyên tố: lửa để lại vết cháy, băng để lại sàn đóng băng, sét để lại vết nứt phát sáng, bóng tối để lại khói tím.

### 4.4 Exclusive move (22)

Giữ ý tưởng nhưng vẽ lại bằng primitive pixel. Đề xuất ghép:

- Dạng phân thân: afterimage của `dash-strike`
- Dạng chưởng: `arcane-beam` + `mana-burst`
- Dạng hố đen: `shadow/void-orb` / `shadow/black-hole`
- Dạng dừng thời gian: `transitions/glitch-wipe` + đóng băng khung

> ⚠️ **Lưu ý bản quyền:** pixelfx dặn "không tái tạo sprite, nhân vật hay chiêu đặc trưng của game/anime cụ thể". Một số id hiện có gợi ý anime (`chidoriLance`, `seriousPunch`, `hollowOrb`, `kiBeam`, `infiniteVoid`). Đề xuất giữ hình ảnh generic khi vẽ lại, và cân nhắc đổi tên hiển thị.

### 4.5 Ultimate (~40 `UltiId`)

**Khung 5 nhịp chung cho mọi ulti** (tổng giữ ≤ 2.6 s như hiện tại, không kéo dài thêm):

| Nhịp | Thời gian | Nội dung pixelfx |
|---|---|---|
| 1. Gom lực | 0–0.5 s | `lightning/charge-up` hoặc `explosions/implosion` (hút vào một điểm), màn tối dần theo bước; cut-in band chạy song song |
| 2. Khoảnh khắc | 0.5–0.8 s | `impacts/impact-frame`: 2 frame trắng với đường burst đen lao vào, 2 frame đảo màu (thay flash full-screen CSS 0.32 s) |
| 3. Payload | 0.8–1.9 s | Effect chủ đạo theo nguyên tố (bảng dưới), 2–4 hit có freeze tăng dần, hit cuối freeze 0.2 s |
| 4. Dư âm | 1.9–2.4 s | Khói `SMOKE`/`DUST` cuộn, mảnh vụn rơi, vết cháy/nứt trên sàn mờ dần bằng dither |
| 5. Recovery | 2.4–2.6 s | Hero về tư thế (đã có pose quay lưng 12%), mọi hạt tan hết trước khi kết thúc |

**Payload theo họ nguyên tố** (thay template tia tỏa tròn dùng chung cho 10 ulti):

| Họ | Payload |
|---|---|
| Lửa / magma | `explosions/small-explosion` → `big-explosion` (rút gọn), `fire/*` |
| Sét | `lightning/thunderclap` + `chain-lightning` |
| Băng / nước | `moves/ice-lance-throw`, `ice/*`, `water/*` |
| Thánh | `moves/holy-smite`, `holy/holy-pillar`, `holy/sunburst` |
| Bóng tối / hư không | `shadow/black-hole`, `shadow/eclipse`, `shadow/dark-explosion` |
| Bí thuật | `arcane/magic-circle-cast` (vòng tự vẽ, rune bật lần lượt, cột sáng) |
| Đất / sức mạnh | `moves/ground-pound`, `impacts/ground-slam`, `moves/earth-stomp` |
| Thiên nhiên / dễ thương (catStorm, miracleHarvest…) | `nature/*`, `explosions/firework-burst`, `ui/confetti` |

---

## 5. Brainstorm BOSS

### 5.1 Charge riêng cho từng họ (thay `drawCharge` dùng chung)

| Boss | Charge (anticipation) | Đòn thường | Ulti |
|---|---|---|---|
| lich | Đầu lâu xanh tụ quanh tay | `shadow/necro-skulls`, `shadow/soul-drain` | `melee/scythe-reap` khổng lồ + `spawn/soul-rise` |
| magma | Mặt đất đỏ rực, nứt sáng | `fire/*`, tàn than bay lên | `explosions/small-explosion` dạng phun trào; thay gradient bằng ramp `PAL.lava` |
| titan | Nhấc chân, bụi rơi | `moves/earth-stomp`, `melee/hammer-smash` | `moves/ground-pound` + sóng xung kích |
| shadow | Bóng loang trên sàn | `shadow/shadow-tendrils`, `grasping-hands` | `shadow/eclipse` + quân bóng tối mọc lên (`spawn/summon-rise`) |
| curse | Sigil nguyền tự vẽ | `shadow/hex-sigil`, `status/cursed` lên hero | `shadow/curse` diện rộng |
| moon | Trăng tròn sáng dần, màn xanh lạnh | `ice/*` + `arcane/arcane-missiles` | `shadow/eclipse` đảo màu, mưa tinh thể |
| ant | Râu rung, bầy kiến | `critters/*` + `melee/claw-swipe` | Bầy tràn qua sàn rồi `impacts/ground-slam` |
| storm | Mây giông hình thành (`lightning/storm-cloud`) | `lightning/zap-hit`, `lightning-strike` | `lightning/thunderclap` + mưa sét |

- **Nhịp hit đòn thường:** bỏ nhịp cố định 0.39/0.52/0.65. Mỗi move có `act.hits` riêng (1 hit nặng, 3 hit nhanh, hoặc 2 hit chéo) để học viên cảm được kiểu đòn khác nhau.
- **Phase 2:** không chỉ đổi màu. Thêm hiệu ứng trạng thái lặp trên boss (`status/rage`, aura `fire/*` hoặc `shadow/shadow-flames`) và chuyển phase bằng `transitions/shatter-wipe`.

### 5.2 Khi học viên trả lời sai (boss đánh hero)

- Thay vignette radial-gradient đỏ bằng viền dither 2 bước đỏ ở mép màn hình (không gradient, không blur).
- Hero trúng đòn: `impacts/hit-flash` lên sprite hero, `ui/heart-lost` khi mất tim.
- Freeze 0.08 s, shake theo độ nặng của đòn boss thay vì cố định 7–12 px.

### 5.3 Taunt, gloat, hạ gục

- **Taunt:** giữ bong bóng chữ nhưng đổi sang khung pixel (viền 1 px bậc thang, không border-radius mượt). Thêm `ui/exclamation` trên đầu boss trước khi nói.
- **Boss bị hạ:** `spawn/shatter-death` hoặc `spawn/disintegrate` (theo họ: lich dùng `soul-rise`, magma dùng `dissolve-burn`), sau đó `ui/quest-complete`. Hiện là boss rơi 1.54 s, giữ nguyên thời lượng.
- **Hero hồi sinh:** `holy/resurrection` hoặc `spawn/respawn-beam`, thay cột sáng hiện tại.

---

## 6. Phản hồi va chạm dùng chung

### 6.1 Bảng hit-stop theo trọng lượng

Lấy theo khoảng 0.03–0.2 s của pixelfx. Áp cho cả effect lẫn sprite, cùng lúc.

| Loại | Freeze | Shake | Ghi chú |
|---|---|---|---|
| Hit thường | 0.04 s | 1 px | đủ "chạm" mà không chậm nhịp gõ |
| Hit nặng / Form 3 | 0.08 s | 2 px | |
| Finisher | 0.14 s | 3 px | hiện là 110 ms, tăng nhẹ |
| Hit cuối ulti | 0.20 s | 4 px | thay jolt ngẫu nhiên ±3 px |
| Boss đánh trúng | 0.08 s | 2–4 px | theo độ nặng của move |

Shake snap theo pixel nghệ thuật (bội số 3 px CSS) để sprite không bị nhòe.

### 6.2 Afterimage và trail

- Afterimage pixel dùng palette 2 bước, mờ dần bằng dither thay alpha mượt.
- Bỏ việc copy canvas mỗi 28–38 ms.

### 6.3 Damage number

- Dùng `ui/damage-number` / `ui/crit-number` của pixelfx (font pixel, nảy lên, rơi), vẽ trong pixel frame thay DOM + CSS.
- Vị trí jitter theo seed, không theo `hitIndex % 3`.
- Nếu muốn giữ DOM để chữ sắc nét thì ít nhất đổi sang font pixel và bỏ text-shadow blur.

### 6.4 Âm thanh

pixelfx không có âm thanh. Đề xuất mỗi họ nguyên tố một "màu âm" (lửa: noise burst; sét: crackle; băng: ping cao) trong `lib/audio.ts`, và phát đúng khung hit đã có. Ưu tiên thấp, làm sau.

---

## 7. Timing đề xuất

Mục tiêu là cảm giác mạnh hơn nhưng ngắn hơn, vì đây là vòng lặp sau mỗi câu trả lời.

| Khoảnh khắc | Hiện tại | Đề xuất |
|---|---|---|
| Melee mỗi câu đúng | 1.5 s (+110 ms/beat) | 1.1–1.3 s, giữ 1.1 s khi bàn phím mở |
| Skill | fade tuyến tính nửa sau | wind-up 0.2 s + hit + recovery 0.2 s, tổng ≤ 1.3 s |
| Ulti hero | 2.6 s + 120 ms/beat | giữ 2.6 s, chia 5 nhịp (mục 4.5) |
| Đòn thường boss | 0.95 s | giữ, đổi nhịp hit theo từng move |
| Ulti boss | 2.1 s | giữ, thêm charge riêng 0.4 s trong tổng |
| Boss gloat | 1.7 s | 1.2 s |
| Taunt | 2.2 s | giữ (đọc chữ cần thời gian), nhưng không chặn input |

---

## 8. Reduced motion

Thay ô vuông 24 px bằng 1 khung tĩnh của effect tương ứng: `hit-spark` frame giữa, sigil của skill, hoặc khung "payload" của ulti. Hiện 0.4 s rồi tắt, không shake, không flash full-screen, không impact frame đảo màu. Sửa luôn comment sai ở `VocabularyScene.tsx:727`.

---

## 9. Lộ trình đề xuất (chia đợt nhỏ, mỗi đợt test được)

| Đợt | Nội dung | Rủi ro |
|---|---|---|
| 0. Nền | Copy `pixelfx/src/core` vào `src/lib/pixelfx` + NOTICE MIT; tạo `PixelFxLayer` (frame 1/3, composite, pixelated); chạy song song với canvas cũ sau một cờ | Lệch tọa độ giữa sprite DOM và frame: cần đo anchor một lần mỗi exchange (đã có sẵn) |
| 1. Đòn thường + finisher | `hit-spark`, `sword-slash` theo nhóm vũ khí, `crit-hit`, bảng hit-stop 6.1, damage number pixel | Hit-stop phải dừng cả `computeCombatSnapshot`, không chỉ VFX |
| 2. Boss | Charge riêng 8 họ, nhịp hit riêng, hit-flash hero, viền dither khi sai, boss fall | Đổi nhịp hit ảnh hưởng `combat-engine` tests: cập nhật test boss-stages/combat-engine |
| 3. Skill + exclusive | Tách `renderMultiSlashFan`, khung wind-up/recovery, dư âm theo nguyên tố | Nhiều case, làm theo nhóm |
| 4. Ulti | Khung 5 nhịp, impact-frame, payload theo họ, bỏ template dùng chung | Ulti là showpiece: theo quy trình pixelfx thì 3–5 draft, render xem contact sheet, tối thiểu 3 vòng sửa |
| 5. Dọn | Xóa `crispStroke`/`glow`/gradient/CSS blur không dùng, reduced motion, âm thanh theo nguyên tố | |

**Quy trình mỗi effect mới hoặc vẽ lại:** render bằng `node tools/render.mjs <id>` trong `E:\English\pixelfx`, xem `contact.png`, sửa, rồi chạy `node tools/check.mjs <id>` sạch mới đưa vào game.

---

## 10. Câu hỏi cần anh chốt trước khi làm

1. **Phạm vi đợt đầu:** làm đợt 0+1 trước (nền + đòn thường/finisher) để anh xem cảm giác, hay đi luôn tới boss?
2. **Damage number:** chuyển hẳn vào pixel frame (đồng bộ pixel art), hay giữ DOM nhưng đổi font pixel?
3. **Timing melee:** đồng ý rút từ 1.5 s xuống khoảng 1.2 s không?
4. **Tên chiêu gợi anime:** có muốn đổi tên hiển thị sang tên generic không?

---

## 11. Đã triển khai: đợt 0 + 1

Anh duyệt nhưng chưa trả lời 4 câu ở mục 10, nên em chọn mặc định: làm đợt 0+1 trước, giữ damage number DOM, chưa đổi timing melee, chưa đổi tên chiêu.

- **Vendor:** `ENGLISHTRACKER_NEXTJS/src/lib/pixelfx/` chứa `core/` + `fx/impacts/{hit-spark,crit-hit}` + `fx/melee/{sword-slash,double-slash,spin-slash}`, kèm `LICENSE`/`NOTICE.md` (MIT). File `package.json` nhỏ (`"type": "module"`) giúp Node test đọc được ESM. Không thêm dependency npm.
- **Lớp pixel:** `vocabulary-blocks/pixel-fx-layer.ts`, một canvas thứ hai trong `BattleVfxCanvas`.
  - Frame có độ phân giải `arena / scale`, với `scale = round(chiều rộng sprite hero / 64)` nên 1 pixel effect = 1 pixel sprite. Phóng to bằng `image-rendering: pixelated`.
  - Ramp màu lấy từ `primary → glow → trắng` của hero, tia lửa lấy từ `secondary`.
- **Mỗi hit:** thay sao 8 cánh, vết chém, tia lửa và mảnh vector bằng pixelfx.
  - Hit thường: `hit-spark`, sparks và chip rơi, nảy trên sàn arena.
  - Hit đầu mỗi beat: thêm vết chém theo Form — Form 1 `sword-slash`, Form 2 `double-slash`, Form 3+ `spin-slash`.
  - Finisher: `crit-hit`.
  - Ring, flash, signature move và ulti vẫn là lớp vector cũ (đợt 3–4).
- **Hit-stop chung:** effect pixel ngừng `update` khi `snapshot.hitPulse > 0`, nên khung trắng của va chạm được giữ đúng lúc boss và hero đứng hình.
- **Reduced motion:** thay ô vuông 24 px bằng một khung pixel tĩnh của `hit-spark` (đứng yên, tắt sau 0.4 s).
- **Test:**
  - `src/tests/pixel-fx-layer.test.mjs`: ramp màu, vẽ ra pixel thật, frame đứng yên khi frozen, tự dọn, chỉ hit đầu beat có slash.
  - `battle-vfx.test.mjs`: đăng ký module mới.
  - Toàn bộ 88 test pass, `tsc` sạch.
- **Chưa đổi:** bảng hit-stop theo giây ở mục 6.1. Engine vẫn tính freeze theo tỉ lệ beat; muốn đổi sang giây cố định thì phải sửa `combat-engine.ts` + test (để ở đợt 2).

---

## 12. Đã triển khai: đợt 2–5

Mọi effect mới đi qua `pixel-fx-layer.ts` → `spawn()`.

- **Cách đặt effect:** effect có gốc ở đáy khung thì đứng trên sàn arena; effect khác đặt vào điểm trúng; effect có knob `height` tính từ sàn lên điểm trúng.
- **`flip`:** đòn boss đánh sang trái nên lật effect lại.
- **`fit`:** effect dài 3–5 s được tăng tốc cho vừa lượt đánh; effect lặp thì `stop()` đúng hạn. Nhờ vậy không có effect nào bị cắt ngang khi sang lượt mới.
- **Bảng chọn:** `pixel-fx-catalog.ts` — 47 `TechniqueFx` → 11 nguyên tố; nguyên tố → skill burst / ulti payload; skill → vết chém riêng; boss → charge / hit / ulti / death. Effect có `actor` (hình nhân stock của pixelfx) bị loại.

### Đợt 2 — Boss

- **Tụ lực riêng 8 boss, bỏ `drawCharge` vector dùng chung:**
  - lich, magma, six-eyed, storm: `implosion`
  - juggernaut, ant: `quake`
  - shadow: `shadow-tendrils`
  - curse: `hex-sigil`
- **Nhịp đòn:** vẫn 3 đòn để không vỡ các hình vẽ chiêu, nhưng 16 chiêu có nhịp riêng (`bossAttackHits` trong `combat-engine.ts`).
  - Nặng: `0.44 / 0.58 / 0.70`
  - Nhanh: `0.40 / 0.47 / 0.54`
  - Đôi + kết: `0.36 / 0.44 / 0.64`
- **Đòn trúng hero:** effect hit theo boss (`hit-spark` / `blunt-hit` / `zap-hit`) lật mặt về hero.
- **Hit cuối ulti của boss:** `impact-frame` + ulti riêng: `grasping-hands`, `meteor`, `ground-slam`, `dark-explosion`, `ice-shatter`, `acid-splash`, `lightning-strike`.
- **Trả lời sai:** vignette radial-gradient đỏ đổi thành viền chấm Bayer 4x4 theo ô pixel (`drawDitherEdge`).
- **Boss bị hạ:** effect riêng (`poof`, `small-explosion`, `dirt-explosion`, `dark-explosion`, `snowflake-burst`, `spore-burst`, `plasma-explosion`), thay mảnh/orb vector. Ulti và death của boss dùng bảng màu gốc của pixelfx (khói xám, đất nâu thật hơn).

### Đợt 3 — Skill

- **Tụ lực:** khi finisher tụ lực, pixel `implosion` gom vào hero (thay đường lao vector); bỏ vệt dash vector ở đầu skill.
- **Bỏ `renderMultiSlashFan`:** 12 skill có vết chém riêng.
  - `slash`, `cyberThrust`, `crescentWave` → `sword-slash`
  - `octaTempest`, `dragonTail`, `dragonImpact`, `starFlurry` → `spin-slash`
  - `dualCrescent`, `lunarCrossSlash`, `triadSaber`, `cosmicNova`, `xCrossFinish` → `double-slash`
- **Bỏ vòng tia lửa kết thúc chung:** mỗi skill kết bằng burst theo nguyên tố của hero.
  - lửa: `flame-pillar`; nước: `splash`; gió: `tornado`; bóng tối: `shadow-tendrils`
  - bí thuật: `mana-burst`; đất: `earth-spike`; băng: `snowflake-burst`; công nghệ: `plasma-explosion`
  - thánh: `smite`; thiên nhiên: `spore-burst`; sét: `zap-hit`

### Đợt 4 — Ulti

- **Khung chung:** gom lực (`implosion`) → `impact-frame` (2 frame trắng + đường burst, 2 frame đảo màu) → payload theo nguyên tố → khói/mảnh tự tan.
- **Payload theo nguyên tố:**
  - lửa: `meteor`; nước: `wave-crash`; gió: `tornado`; bóng tối: `dark-explosion`
  - bí thuật: `magic-circle-cast`; đất: `ground-slam`; băng: `icicle-fall`; công nghệ: `plasma-explosion`
  - thánh: `holy-pillar`; thiên nhiên: `firework-burst`; sét: `lightning-strike`
- **Ulti dùng chung template:** 10 ulti (catStorm…miracleHarvest) bỏ template tia vector, chỉ còn payload pixel.
- **Bỏ lớp CSS:** `impactFlash` và `shockRing` (có blur) ở hit cuối ulti hero/boss; pixel impact frame thay thế. Giữ `screenCrack`.

### Đợt 5 — Dọn và âm thanh

- **CSS:** mọi `drop-shadow`/`text-shadow`/`box-shadow` có blur trong `VocabularyScene.module.css` đổi sang viền cứng 1–3 px (2 bậc).
- **Gradient canvas:** 3 gradient trong `boss-attack-vfx.ts` đổi sang dải màu cứng (`hardSteps`).
- **Âm thanh:** `playComboHit(index, finisher, element)` có "màu âm" theo nguyên tố (lửa/bóng tối: sawtooth trầm; nước: sine; băng/thánh/sét: thêm tiếng ping cao).
- **Gói vendor:** `src/lib/pixelfx/package.json` có `"sideEffects": false` để webpack bỏ phần core không dùng.

### Kiểm tra

- `tsc` sạch, 90/90 test pass.
- Test mới: `fit` kết thúc đúng hạn, mỗi boss đủ 4 effect, nhịp 3 đòn nằm trong cửa sổ strike.
- Đã render contact sheet của layer trên arena giả 360x160: hit Form 2, crit, skill lửa, ulti lửa/sét, boss charge/hit/death.

### Còn lại / chưa làm

- Chưa chạy trận thật trong trình duyệt (cần đăng nhập + backend).
- Exclusive move (22) và phần lớn ulti có tên riêng vẫn vẽ vector, nhưng có thêm payload pixel đè lên. Muốn thuần pixel thì phải vẽ lại từng chiêu theo quy trình draft → render → sửa của pixelfx.
- Damage number vẫn là DOM; bảng hit-stop vẫn theo tỉ lệ beat.
- Còn 11 gradient CSS (nền/UI tĩnh).
- Chưa có `hit-flash`/`heart-lost` cho hero: hai effect này cần `actor` hoặc dữ liệu tim mà lớp VFX chưa có.
