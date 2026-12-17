# Brainstorm: học từ Mugen / Ikemen GO để Hero chibi "giống hero" thay vì khối vuông

> **Ngày:** 16-12-2026
> **Trạng thái:** Brainstorm. Chưa sửa code.
> **Nối tiếp:** [`BRAINSTORM_HERO_CHIBI_KHUNG_XUONG_3D.md`](BRAINSTORM_HERO_CHIBI_KHUNG_XUONG_3D.md) (pipeline Blender / rembg / EffectCraft / OPENDCAI).
> **Nguồn tham khảo:** video TikTok anh gửi (trận Mugen kiểu Dragon Ball, 23 giây, em cắt khung hình để xem) và repo [`ikemen-engine/Ikemen-GO`](https://github.com/ikemen-engine/Ikemen-GO) (em đã clone bản đọc, không sửa gì).
> **Mục tiêu anh nêu:** nhân vật ít nhất phải **giống hero**, không còn là "khối vuông".

---

## 0. Tóm tắt

1. **Nguyên nhân chính của "khối vuông" là kích thước và độ chi tiết, chưa phải khung xương.**
   - Canvas hero là 64×48 pixel, nhân vật cao ~30 px, đầu ~14 px. Màn chiến đấu lại hiển thị canvas này ở **96×72 px (phóng 1,5 lần)** (`VocabularyScene.module.css`, `.heroSprite`). Hero trên màn hình chỉ cao **~45 px**.
   - Phóng 1,5 lần kết hợp `image-rendering: pixelated` làm các pixel có cỡ không đều (có pixel rộng 1 px, có pixel rộng 2 px). Đó là lý do viền và mắt trông méo, vuông vức.
   - Cả 100 hero dùng chung một khuôn thân (đầu to, thân hình chữ nhật, tay chân là các đoạn thẳng). Chỉ khác màu, tóc, mũ và vũ khí, nên nhìn rất giống nhau.
   - Nhân vật Mugen trong video có độ chi tiết **gấp 3–4 lần**. Em đo ở cảnh giới thiệu (video rộng 576 px): Goku cao khoảng 135 px, trong khi hero mình chỉ ~30 px dữ liệu gốc. Ở cảnh đánh nhau, hai bên chiếm cỡ 20–25% chiều cao khung hình, tương đương hero của mình, nhưng mỗi khung đều được vẽ riêng với bóng đổ, nếp áo, cơ bắp nên nhận ra ngay là Goku hay Gogeta. Khác biệt nằm ở **số pixel dùng để vẽ**, không phải ở tỉ lệ nhân vật so với màn hình.
2. **Mugen cho ta mô hình tổ chức chứ không phải code để chép.** Cốt lõi là tách *dữ liệu* khỏi *engine*: một atlas ảnh (SFF), một file mô tả animation (AIR), một danh sách trạng thái dùng chung (common states) và hộp va chạm (Clsn). Ta mượn ý tưởng này, không nhúng engine Go vào app web (xem §3.3).
3. **Đề xuất: "Hero Animation Kit" kiểu Mugen**, gồm 4 lớp:
   - **Sprite lớn hơn:** 128×128 mỗi khung, hero cao ~100 px, phóng nguyên số 2× hoặc 3×.
   - **Dữ liệu animation (JSON):** thứ tự khung, thời gian giữ từng khung (ticks), điểm neo (chân, tay, đầu vũ khí, điểm trúng đòn), nội suy giữa khung.
   - **Thư viện clip dùng chung** cho cả 100 hero, hero nào có đòn riêng thì ghi đè.
   - **Hiệu ứng kiểu Mugen:** afterimage, hit spark, super freeze, hit counter, đèn nền tối đi khi ulti.
4. **Nguồn ảnh cho sprite lớn có 3 đường (§4).** Đề xuất chạy thử cả ba đường trên **một hero** rồi anh chọn bằng mắt. Khuyến nghị làm trước đường **3D → sprite sheet** (Blender MCP) vì nó đã được mô tả trong báo cáo trước và tái dùng được cho cả 100 hero.
5. **Lưu ý bản quyền:** không dùng sprite trong các gói nhân vật Mugen của cộng đồng (Goku, Gogeta trong video là sprite rip từ game thương mại). Ta chỉ học cách làm, sprite phải tự tạo.

---

## 1. Video anh gửi cho thấy gì

Em cắt 23 khung hình (1 khung/giây) để xem. Ghi nhận:

| Thấy trong video | Hiểu là | Game mình hiện có chưa |
|---|---|---|
| Sprite cao ~100+ px dữ liệu gốc (cảnh giới thiệu ~135 px), shading rõ, tóc, áo, găng, giày chi tiết | Sprite độ phân giải cao, vẽ tay từng khung | **Chưa.** Hero ~30 px dữ liệu gốc, hiển thị ~45 px, pixel không đều |
| Goku đứng thủ, nghiêng người, chân dạng, tay co | Idle có dáng và trọng tâm | Chỉ nhún 1 px |
| Bóng vàng nối đuôi nhau khi lao tới (khung 3) | **Afterimage** (ảnh mờ để lại sau lưng khi dash) | Có `.afterimage` CSS nhưng chỉ là khối màu mờ, không phải bản sao sprite |
| Chữ "20 HIT!", "38 HIT!" lớn ở góc trên trái | **Hit counter** của chuỗi đòn | Chưa thấy trong màn Vocabulary |
| Tia năng lượng xanh to, ánh sáng chói, nền tối lại khi ulti | **Super flash / dim** + beam lớn | Có cinematic ulti, nhưng hero bé nên beam át hẳn người |
| Màn tối dần, nhân vật hiện lên trước trận, chữ "Round 1", "FIGHT" | **Intro + banner trận** | Có intro boss, chưa có intro hero |
| Sân khấu nhiều lớp: sư tử đá, hàng rào, đám đông ngồi xem, ánh sáng xuyên lá | **Stage nhiều lớp parallax** + nền sống | Nền khá phẳng |
| Hai nhân vật xoay, lùi, văng tới lui, camera lia theo | **Camera động** | Cố định |
| Thanh máu hai bên có chân dung, đồng hồ 60 giữa màn | HUD kiểu đối kháng | Có HUD riêng, khác phong cách |

> Điều cần nhìn: nhân vật Mugen có **đủ pixel** để người xem thấy tay, mặt, vũ khí, nên hiệu ứng lớn không át mất người. Hero mình ~30 px dữ liệu gốc thì tia năng lượng và hào quang che gần hết nhân vật (xem ảnh `shots/evolution/_sheet-luffy.png`: Luffy chỉ còn là một chấm nhỏ giữa vòng sáng).

---

## 2. Mugen và Ikemen GO: điều học được

### 2.1 Chúng là gì
- **M.U.G.E.N** là engine đối kháng 2D miễn phí của Elecbyte. Cộng đồng tự làm nhân vật, sân khấu, giao diện.
- **Ikemen GO** là engine mã nguồn mở (MIT) viết bằng Go, đọc được tài nguyên Mugen. Repo ~138 nghìn dòng Go, trong đó `char.go` (~15,7 nghìn dòng) lo nhân vật, `bytecode.go` + `compiler*.go` lo ngôn ngữ trạng thái, `image.go` lo đọc sprite (SFF), `anim.go` lo animation, `fightscreen.go` lo giao diện trận.

### 2.2 Kiến trúc dữ liệu của một nhân vật Mugen (đọc từ repo)

| Thành phần | File | Việc của nó | Bài học cho game mình |
|---|---|---|---|
| **Sprite atlas** | `.sff` (đọc ở `image.go`: `loadSff`, `SffHeader`) | Gói tất cả khung hình thành `group, index`, mỗi sprite có **điểm neo (axis)** và bảng màu | Atlas + manifest. Mỗi khung có điểm neo chân cố định, nên người không bị "trôi" khi đổi khung |
| **Animation** | `.air` (xem `data/common.air`, struct `Animation` ở `anim.go`) | Mỗi `[Begin Action N]` là danh sách khung: `sprite, offset, số tick, cờ lật/trộn màu`. Có `loopstart`. Có **hộp va chạm** `Clsn1` (hộp đánh) và `Clsn2` (hộp bị đánh) trên từng khung | Thời gian giữ **khác nhau cho từng khung**: khung chuẩn bị nhanh, khung chạm đòn giữ lâu |
| **Nội suy** | `anim.go`: `interpolate_offset`, `interpolate_scale`, `interpolate_angle`, `interpolate_blend` | Ikemen GO **tự tính khung ở giữa** (vị trí, kích cỡ, góc xoay, độ trong suốt) | Ít khung hình vẫn mượt. Mình dùng được ngay bằng canvas transform |
| **Lệnh** | `.cmd` (`data/common.cmd`) | Chuỗi phím, thời gian đệm | Không cần: trận của mình là quiz chọn đáp án |
| **Trạng thái** | `.cns` / `.zss` (`data/common1.cns.zss`) | Máy trạng thái: mỗi state gắn animation, vận tốc, `HitDef`, `PalFX`, `AfterImage`, `Explod`, `Helper`… | Ánh xạ sang `HeroMove` của `combat-engine.ts`: mỗi move = một chuỗi (clip, vận tốc, điểm sinh hiệu ứng) |
| **Common** | `data/common.air`, `common1.cns.zss` | Hành động "dùng chung": nhân vật thiếu animation nào thì engine **dùng bản mặc định** (`Copy Action 20`) | 100 hero chia sẻ thư viện clip chung, hero riêng ghi đè phần cần khác |
| **Bảng màu** | `.act`, nhiều palette trong SFF | Đổi màu bằng chỉ số bảng màu, tiết kiệm bộ nhớ | Đổi màu theo form ★1–★4 và skin hero bằng bảng màu, không cần ảnh mới |

### 2.3 Kỹ thuật tạo cảm giác "sống" của Mugen (đáng bê sang)
1. **Hit-stop:** khung hình đứng lại 3–6 tick khi trúng đòn. (Mình có rồi.)
2. **Hit spark:** tia lửa ở **điểm trúng** (lấy từ hộp `Clsn1`), loại tia khác nhau cho nhẹ / nặng / chém / đấm.
3. **AfterImage:** lưu N bản sao sprite theo thời gian, vẽ mờ dần, có thể tô màu.
4. **PalFX:** nhấp nháy bảng màu (đỏ khi bị đánh, trắng khi ra ulti, đổi màu nhanh khi lên form).
5. **Explod / Helper:** thực thể phụ như tia năng lượng, phân thân, thú đi kèm có animation riêng. Mình có `shadowArmy`, `orbs` ở `form-looks.ts`, đúng ý này.
6. **Super freeze (pause):** khi tung ulti, cả màn đứng lại, nền tối, nhân vật sáng lên, rồi mới nổ.
7. **Camera zoom/pan:** zoom vào lúc ra ulti, lùi ra khi đối thủ văng.
8. **Squash & stretch** qua `interpolate_scale` giữa khung chuẩn bị và khung ra đòn.
9. **Stage nhiều lớp + nền sống** (đám đông, cờ, lá rơi).
10. **Combo / hit counter** cộng dồn với chữ to dần.

---

## 3. Cách dùng Mugen / Ikemen GO

### 3.1 Phương án 1: chạy Ikemen GO làm engine chiến đấu
- **Được:** có sẵn mọi thứ, chạy được nhân vật Mugen thật.
- **Mất:** Ikemen GO là ứng dụng Go cho Windows, macOS, Linux, Android, iOS, **không phải thư viện web**. Có một fork WASM của bên thứ ba ([`tursom/Ikemen-wasm`](https://github.com/tursom/Ikemen-wasm)) mà em **chưa kiểm chứng**, nên không nên đặt cược. Quan trọng hơn, trận của mình là **quiz từ vựng có dàn dựng**, không phải đối kháng thời gian thực, nên chỉ cần ~5% tính năng engine.
- **Kết luận: không chọn.**

### 3.2 Phương án 2: dùng định dạng Mugen (SFF + AIR) làm định dạng nội bộ
- **Được:** có công cụ vẽ và biên tập sẵn (Fighter Factory, v.v.), cộng đồng có tài liệu.
- **Mất:** SFF là định dạng nhị phân, phải viết bộ đọc cho web. Và công cụ Mugen thường gắn với việc ghép sprite có bản quyền.
- **Kết luận: không chọn ở giai đoạn đầu.** Dùng JSON và PNG thường, mượn *cấu trúc* của SFF/AIR (§5).

### 3.3 Phương án 3 (khuyến nghị): mượn kiến trúc, tự viết nhỏ trên Canvas
- Khe `HERO_SPRITE_SHEETS` trong `sprite-sheet-loader.ts` thực chất đã là phiên bản rất sơ khai của SFF + AIR (frame, hàng theo pose, số khung theo pose). Chỉ cần **mở rộng** nó.
- Không thêm thư viện mới. Vẽ bằng `drawImage` trên canvas đang có.
- Tận dụng pixelfx (đã có 47 họ hiệu ứng) làm hit spark và hiệu ứng phụ.

---

## 4. Ba đường để có sprite "giống hero"

Hero ở §0 phải trông giống nhân vật thật. Có ba đường tạo ảnh cho khung 128×128:

### Đường A: 3D → render → sprite sheet
(đã mô tả chi tiết ở báo cáo trước, §5)
- Dựng chibi 3D từ ảnh hero (`heroes/art` đã tách nền bằng rembg → image-to-3D), gắn khung xương chung, render toon + viền, hạ độ phân giải, giới hạn bảng màu.
- **Được:** nhất quán giữa mọi khung và mọi góc; một thư viện animation dùng cho 100 hero; có điểm neo tay/vũ khí xuất ra từ xương.
- **Mất:** mô hình sinh tự động có thể xấu (tóc nhọn, vũ khí dính tay); cần Blender trên máy anh; cần tinh chỉnh để không ra kiểu "3D bị pixel hoá".

### Đường B: cut-out 2D (kiểu Spine / DragonBones)
- Cắt hình hero thành các mảnh: đầu, tóc, thân, tay trên, tay dưới, chân, vũ khí, áo choàng. Gắn khung xương 2D, animation bằng góc xoay và vị trí các mảnh.
- **Được:** giữ được **nét vẽ gốc** nên giống hero nhất; chuyển động mượt; nhẹ (1 ảnh nhiều mảnh/hero).
- **Mất:** ảnh trong `heroes/art` là **tranh minh hoạ có nền, nhiều tranh chỉ thấy nửa người** (ví dụ Luffy cười, cận cảnh). Không đủ chân tay để cắt. Cần **ảnh toàn thân mới** (tạo bằng AI hoặc vẽ), rồi tách lớp. Spine cần giấy phép trả phí cho runtime; DragonBones miễn phí nhưng ít được bảo trì (em chưa kiểm chứng tình trạng mới nhất). Tự viết bộ phát xương 2D đơn giản trên canvas cũng được (~300–500 dòng).
- **Nên dùng ở:** Túi Mê, hộp chi tiết hero, cut-in ulti (chuyển động nhẹ, nhìn kỹ).

### Đường C: sprite pixel vẽ tay hoặc AI nhiều khung
- Vẽ hoặc tạo bằng AI từng khung (như người làm Mugen).
- **Được:** đẹp nhất nếu làm tốt.
- **Mất:** AI sinh từng khung **không nhất quán** (mặt, áo đổi giữa khung); vẽ tay ~250 khung × 100 hero là quá lớn (thiết kế evolution ngày 15-12 đã loại phương án này).

### So sánh

| | A. 3D → sprite | B. Cut-out 2D | C. Vẽ khung |
|---|---|---|---|
| Giống hero | Khá (phụ thuộc mô hình) | **Cao nhất** | Cao nếu làm tốt |
| Nhất quán giữa khung | Cao | Cao | Thấp (AI) |
| Công sức cho 100 hero | Trung bình (dùng chung xương) | Trung bình (cần ảnh toàn thân) | **Rất cao** |
| Phong cách pixel | Phải ép bằng shader + bảng màu | Không pixel, kiểu minh hoạ | Pixel thật |
| Hợp với trận chiến | **Có** | Hạn chế (không pixel) | Có |
| Hợp với Túi Mê / chi tiết hero | Có | **Có** | Có |
| Cần Blender | Có | Không | Không |

**Khuyến nghị:** A cho **trong trận** (cần pixel, cần 40+ clip). B cho **Túi Mê và cut-in** (giống hero nhất, ít chuyển động). C bỏ.

---

## 5. Thiết kế "Hero Animation Kit" (phác thảo)

### 5.1 Quy cách sprite
- **Khung 128×128**, chân đặt tại (64, 120), hero cao ~96–104 px dữ liệu gốc (gấp ~3 lần hiện nay). Hiển thị ở kích thước nguyên số (1× hoặc 2×), tuỳ độ rộng màn hình. Không bao giờ 1,5×. Chọn kích thước hiển thị cuối cùng sau khi thử trên điện thoại thật.
- Giữ canvas 64×48 cũ làm **fallback** cho hero chưa có sheet.
- Vũ khí vẫn do `drawForgedWeapon` vẽ ở vị trí tay lấy từ manifest (giữ nguyên VFX bám lưỡi kiếm).

### 5.2 Manifest mỗi hero (đề xuất JSON, lấy cảm hứng SFF + AIR)

```jsonc
{
  "frame": [128, 128],
  "atlas": "heroes/sheets/azure_blade.png",
  "palettes": { "base": "...", "star2": "...", "star3": "...", "star4": "..." },
  "clips": {
    "idle":     { "loopStart": 0, "frames": [ {"i":0,"t":14}, {"i":1,"t":10} ] },
    "slashDown":{ "frames": [
        {"i":10,"t":4,"anchor":{"hand":[86,70],"tip":[110,30]}},       // chuẩn bị
        {"i":11,"t":2,"smear":true},                                    // khung chém (rất ngắn)
        {"i":12,"t":8,"hit":true}                                       // khung chạm đòn (giữ lâu)
    ]}
  },
  "interpolate": { "offset": true, "scale": true, "angle": true }
}
```

- `t` là số tick (1 tick ≈ 1/60 s), có thể khác nhau cho từng khung: chuẩn bị nhanh, chạm đòn giữ lâu.
- `anchor` cho tay, tay trái, đầu vũ khí: thay thế `computeRig()` trong `getHeroRigPoints`.
- `hit: true` đánh dấu khung chạm đòn, test khoá nó khớp mốc hit của `combat-engine.ts`.
- `interpolate` bật nội suy giữa hai khung (như `interpolate_*` của Ikemen GO).

### 5.3 Thư viện clip dùng chung (kiểu `common.air`)
- Mỗi **họ vũ khí** (`isHandWeapon`, `pole`, `isDual`, đã có trong code) có một bộ clip nền: idle, dash, windup, attack, hit, stunned, defeated.
- 15 `HeroMove` chung có clip chung; ~25 đòn độc quyền do hero sở hữu ghi đè.
- Hero thiếu clip nào thì **rơi về clip chung của họ vũ khí**, giống `Copy Action` của Mugen. Nhờ vậy mỗi hero chỉ cần phần *khác biệt*.

### 5.4 Hiệu ứng kiểu Mugen cần thêm (đều là việc code, không cần 3D)
| Hiệu ứng | Làm thế nào | Chỗ cắm |
|---|---|---|
| **Afterimage thật** | Lưu 3–5 khung vẽ trước đó, vẽ lại với `globalAlpha` giảm dần và màu của hero khi `dash`, ulti, form ★4 | Thay `.afterimage` CSS (`VocabularyScene.module.css`) bằng lớp canvas. Không dùng `filter` trên canvas hero |
| **Hit spark** | Dùng pixelfx tại điểm `hit` trong manifest | `pixel-fx-layer.ts`, danh mục `pixel-fx-catalog.ts` |
| **Super freeze + dim** | Dừng ~12 tick ở lúc tung ulti, tối nền, sáng hero | `ulti-stage.ts`, `CinematicCutaway.tsx` |
| **Hit counter** | Chữ to "N HIT!" tăng theo chuỗi đúng liên tiếp, đổi màu theo mốc, rung nhẹ | `VocabularyScene.tsx` (cần quyết định gắn với luật streak nào, xem §8) |
| **Camera zoom/pan** | Chỉnh `transform: scale/translate` lớp sân khấu lúc ulti và lúc hero lao | Lớp `.arena` đã có `setTransform` |
| **Intro hero** | Hero vào khung với dáng riêng, hiện tên | Tương tự intro boss (`boss-intro-seen.ts`) |
| **Stage nhiều lớp** | 3 lớp parallax + nền sống (đám đông, lá rơi) | `GameStageShell.tsx` và nền hiện có |

---

## 6. Ý tưởng giúp "giống hero" kể cả khi chưa có sprite lớn

Những việc này làm được ngay, tăng nhận diện nhanh:

1. **Sửa tỉ lệ hiển thị:** dùng 2× nguyên số (128×96) thay vì 1,5×, hoặc đổi sang canvas thật bằng kích thước hiển thị. Việc này đơn giản và loại hẳn pixel méo.
2. **Silhouette riêng:** cho mỗi hero ít nhất **một dấu hiệu lớn** nhận ra từ xa: tóc nổi (Naruto), mũ rơm to (Luffy), áo choàng dài (Jinwoo), kích thước vũ khí. Hiện nhiều hero chỉ khác màu.
3. **Mặt biểu cảm lớn hơn:** thêm ít nhất 3 kiểu mắt theo hero (mắt to, mắt nheo, mắt sắc). Mặt là thứ khiến người ta nhận ra "hero".
4. **Chân dung đi kèm:** hiện hero bé, nhưng chân dung từ `heroes/art` (đã tách nền bằng rembg) có thể đặt ở khung góc như thanh máu của Mugen, nên nhận diện không phụ thuộc kích cỡ sprite.
5. **Pose giới thiệu:** mỗi hero có một pose chiến thắng và pose giới thiệu riêng, vì nhân vật nhận ra qua **dáng đứng**.
6. **Đổi tỉ lệ:** thử hero 3 đầu thay vì 2 đầu (đầu to quá làm "khối vuông"), tay chân dài hơn, vai thon hơn. Thử trên một hero rồi so ảnh.

---

## 7. Kế hoạch đề xuất

| Giai đoạn | Việc | Kết quả | Tiêu chí đạt | Ước tính |
|---|---|---|---|---|
| **0. Sửa nhanh** | §6 mục 1, 2 và 4. Idle mượt, afterimage bằng sprite (từ báo cáo trước, Hướng A) | PR code | Hero không còn pixel méo, nhận ra hero từ xa | 3–5 ngày |
| **1. Thử ba đường (spike)** | Cùng **một hero** (đề xuất Luffy, vì đã có form và ảnh rõ) làm ở ba cách: A (3D), B (cut-out), một đường vẽ thử vài khung. Ảnh/GIF cạnh nhau | Báo cáo so sánh + ảnh | Anh chọn bằng mắt: cách nào "giống hero" nhất | 5–7 ngày |
| **2. Mở khung manifest** | Mở rộng `SpriteSheetSlot` thành manifest §5.2: clip, tick, neo, nội suy, palette. Đọc từ JSON | Code + test | Manifest hợp lệ; khung `hit` khớp engine; fallback 64×48 khi thiếu sheet | 4–5 ngày |
| **3. Hiệu ứng Mugen** | Afterimage thật, hit spark, super freeze, hit counter, camera | PR code | Không vượt `fx-budget`; iPhone Safari không tụt khung | 5–7 ngày |
| **4. Pilot 3 hero** | Luffy, Jinwoo, Naruto đủ 5 form theo đường đã chọn | Sheet + manifest | Anh duyệt ảnh/GIF; VFX bám đúng vũ khí | 6–8 ngày |
| **5. Nhân rộng** | Theo đợt 10–15 hero, ưu tiên hero hay được chọn | Theo đợt | Test phủ 100 hero (có sheet hoặc fallback) | ~0,5–1 ngày/hero |
| **6. Stage nhiều lớp** | Nền parallax + nền sống cho các màn Tháp Linh Hồn | PR | Hiệu năng giữ nguyên | 4–6 ngày |

> Giai đoạn 1 là **điểm dừng**: nếu không có đường nào vượt rõ hero hiện tại, ta dừng và chỉ giữ giai đoạn 0, 3.

---

## 8. Việc cần anh quyết

1. **Kích thước hero trong trận:** em đề xuất sprite nguồn 128×128 (hero cao ~100 px dữ liệu), hiển thị nguyên số 1× hoặc 2× tuỳ màn hình, không dùng 1,5×. Cần anh xác nhận nhân vật to lên có làm chật bố cục màn chiến đấu trên điện thoại không.
2. **Đường tạo hình:** chạy spike cả ba đường ở Luffy rồi anh chọn bằng mắt, hay anh muốn chọn trước đường A (3D) luôn?
3. **Hit counter "N HIT!":** gắn vào chuỗi trả lời đúng liên tiếp (streak) hay vào số nhịp của một lượt đánh?
4. **Phong cách:** giữ pixel hoàn toàn, hay cho phép hero kiểu minh hoạ/cut-out ở Túi Mê (khác với trong trận)?
5. **Hero pilot:** Luffy, Jinwoo, Naruto như đã đề xuất, hay hero khác?
6. **Máy chạy Blender:** anh có máy cài được Blender 4.x (nên có GPU) không?

---

## 9. Rủi ro

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Sprite lớn làm nặng và tụt khung trên iPhone | Cao | Chỉ tải hero đang dùng, đo `PerfProbe`, giữ fallback 64×48, afterimage giới hạn 3–5 bản |
| Hero 3D/AI trông "lai", kiểu pixel hoá bị bẩn | Cao | Toon shader, viền 1 px, bảng màu cố định, sửa tay khung chính; duyệt ở spike |
| Pixel nhân vật quá khác pixel của boss, nền, vũ khí | Trung bình | Nâng boss/nền lên cùng tỉ lệ ở giai đoạn sau, hoặc dùng cùng cỡ pixel khi hiển thị |
| Sprite có nét giống nhân vật bản quyền quá mức | Lưu ý | Không dùng sprite Mugen có sẵn; giữ trong app, không đăng công khai (như đã lưu ý ở báo cáo trước) |
| Khung `hit` lệch với `combat-engine` | Trung bình | Manifest đánh dấu `hit`, test so với mốc của engine. **Không đổi luật gameplay** |
| Khối lượng 100 hero | Cao | Thư viện clip chung, fallback theo họ vũ khí, làm theo đợt |
| Ikemen GO là Go, không phải web | Thấp | Chỉ mượn kiến trúc, không nhúng engine |

---

## Nguồn
- Video TikTok anh gửi (trận Mugen kiểu Dragon Ball, 23 giây).
- Repo [`ikemen-engine/Ikemen-GO`](https://github.com/ikemen-engine/Ikemen-GO) (MIT): `src/image.go` (SFF), `src/anim.go` (Animation, nội suy), `data/common.air`, `data/common.cmd`, `data/common1.cns.zss`, `docs/pages/Character-features.md`.
- [Wikipedia: Mugen (game engine)](https://en.wikipedia.org/wiki/Mugen_(game_engine))
- Code mình đã đọc: `src/lib/hero-chibi.ts`, `src/lib/sprite-sheet-loader.ts`, `src/lib/pixel-sprites.ts`, `src/components/exercises/vocabulary-blocks/VocabularyScene.tsx` và `.module.css`, `public/heroes/art/*.webp`, `shots/evolution/_sheet-luffy.png`.
