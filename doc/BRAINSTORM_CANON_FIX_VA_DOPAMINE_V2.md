# Sửa nguyên tác chiêu hero & tăng độ đã tay (bản 2)

> **Đã được thay bằng [bản 3](KE_HOACH_CHIEU_THUC_PIXELFX_V3.md).** Giữ lại để tra bảng 19 chỗ tên và hình không khớp.

Ngày 22/12/2026. Thay cho `canon_fix_and_dopamine_plan.md` (bản 1). **Trạng thái: chờ duyệt, chưa sửa code game.**

Bản 1 đúng hướng, nhưng nếu làm nguyên văn thì vẫn sót nhiều chiêu, làm Sasuke mất chiêu đặc trưng, và vài ulti mới gần như không thấy được trên điện thoại. Bản 2 đã đối chiếu với code, chạy thử trên một bản sao của repo và render ra ảnh.

**Đề xuất:** dọn nền (4.0) → sửa dữ liệu chiêu (4A) → sửa khung hình và vẽ 4 FX mới (4B) → độ đã tay (5A) → nâng FX mỏng (5B).

---

## 1. Những điều bản 1 chưa thấy

### 1.1. Bản 1 chủ yếu sửa ulti ★1, trong khi mỗi hero có 4 ulti

Chiêu kết ở ★2–★4 nằm ở file khác (`ulti-casts-a.ts`, `ulti-casts-b.ts`). Riêng trong 16 hero đang bàn còn **19 chỗ tên chiêu và hình ảnh không khớp** mà bản 1 không nhắc tới:

| Hero | Tên chiêu | Đang diễn | Nên là |
|---|---|---|---|
| Luffy ★4 | Bajrang Gun | `gomuGatling` | FX mới `bajrangGun` |
| Megumi ★2 | Divine Dogs | `darkExplosion` | `divineDogs` |
| Megumi ★4 | Chimera Shadow Garden | `divineDogs` | `domainDome` + `shadowLegionRise` |
| Sukuna ★3 | Cleave | `fugaArrow` | Giữ FX, đổi tên thành Fuga (test đang khóa FX này) |
| Giyu ★1, ★4 | Water Dragon | `deadCalm` | `seaDragon` |
| Giyu ★3 | Eleventh Form: Calm | `waterfall` | `deadCalm` |
| Ace ★2 | Hiken: Fire Fist | `flamethrower` | `fireFist` |
| Ace ★3, ★4 | Entei | `fireFist` | `cruelSun` |
| Goku ★2 | Kamehameha: Super | `kiBeam` | `kamehameha` |
| Goku ★4 | Spirit Bomb | `kamehameha` | `kiSphere` |
| Vegeta ★3 | Final Flash: Blue | `kiBeam` | `finalFlash` |
| Vegeta ★4 | Hakai | `finalFlash` | `disintegrate` |
| Naruto ★1, ★3 | Rasenshuriken | `rasengan`, `plasmaBall` | FX mới `rasenshuriken` |
| Sasuke ★3 | Amaterasu | `fireBreath` | `blackFlameInk` |
| Sasuke ★4 | Indra's Arrow | `kirin` | FX mới `indraArrow` |
| Minato ★4 | Reaper Death Seal | `flyingRaijin` | `soulDrain` |

### 1.2. Nhiều chiêu kết bị cắt khung, nhất là trên điện thoại

Sân đấu trên điện thoại chỉ cao khoảng 80 pixel art, trong khi nhiều FX vẽ cao hơn 100. Ảnh dưới render bằng đúng lớp FX của game, 360×160, sau khi áp dữ liệu mới. Mỗi hàng là một ulti, từ trái sang phải theo thời gian.

![Khung hình trên điện thoại](canon_dopamine_v2/khung_hinh_phone.png)

- **Spirit Bomb (`kiSphere`)**: quả cầu lớn dần ở ngoài màn hình. Trên điện thoại chỉ thấy vòng nổ cuối.
- **`giantSpirit`**: mất đầu, kể cả trên máy tính ([ảnh máy tính](canon_dopamine_v2/khung_hinh_desktop.png)). Hình cũng là hiệp sĩ có sừng cầm đao, không giống Mahoraga.
- **`seaDragon`** mất đầu rồng, **`malevolentShrine`** mất mái đền.
- **`gearFist` và `giantFist`** gần như một hình, đều lao **ngang**. Đặt vào `D07_COLOSSAL_DROP` như bản 1 cũng không thành "rơi từ trời".

Trên code hiện tại, 37/100 hero có ít nhất một ulti mà từ 25% điểm sáng của chiêu kết nằm ngoài mép trên màn hình điện thoại. Con số này gồm cả cột sáng và tia sét, vốn được phép chạm mép trên, nên phải xem từng cái chứ không sửa hàng loạt.

### 1.3. Có hiệu ứng khai báo nhưng không bao giờ hiện

Đòn thường luôn tắt các FX chuyển cảnh (`suppressTransitions: true`, `BattleVfxCanvas.tsx:2657`), còn khi tung ulti thì cue finisher không được gọi. Hệ quả:

- **53/100 hero** có finisher bị mất một cue, gồm Ace, Vegeta, Rin và Sukuna.
- **14 đòn thường** mất hết FX riêng, chỉ còn tia va chạm và vệt chém chung. Ví dụ: `INK MIST!`, `REWIND!`, `NAPE CUT!`, `PIERCING SPEAR!`, `HEAVEN SPLITTER!`.

Đây có thể là lý do lớn khiến đòn đánh "nhạt", và chỉ cần sửa dữ liệu.

### 1.4. ★1 và ★4 kết bằng cùng một FX ở 93/100 hero

Người chơi lên tới ★4 mà vẫn thấy cái kết cũ. Đưa `malevolentShrine` hay `thirteenthForm` xuống ★1 là đúng nguyên tác, nhưng làm chuyện này rõ hơn. Cần luật chung (mục 3).

### 1.5. Bộ test đang có 4 test đỏ

"24/24 PASS" ở bản 1 là đúng, nhưng chỉ tính nhóm test đã chọn. Chạy cả bộ thì có 4 test đỏ từ trước:

| Test | Nguyên nhân |
|---|---|
| Không FX nào dùng quá 12 đòn thường | Lỗi thật: `sparkArc` đang ở 14 đòn |
| Weather chỉ sinh 1 ô khi ulti | Test cũ: kiểm tra ở mốc 0.05, trong khi phase bắt đầu ở 0.06 |
| Tick không đọc `offsetWidth` | Test cũ: file có hai `const tick`, nên test cắt trúng đoạn rỗng |
| `speech-cancel.test.mjs` | File test gọi `require` trong module `.mjs`, nên không chạy được |

### 1.6. Các điểm cần sửa trong bản 1

- **Chidori → `sparkArc + lightningStrike`** làm test đỏ: Sasuke không còn FX đặc trưng nào ở đòn thường và `sparkArc` lên 15. Dùng `godspeed + lightningStrike`.
- **Shadow Clone → `doubleSlash`** đẩy FX này lên 13, vượt trần 12. Dùng `poof + bluntHit`.
- **`ODAMA RASENGAN`** hiện gọi `arcaneOrb`, không phải `rasengan`, nên phải đổi chứ không phải "giữ".
- **Rin ★3** đã có `blueFlameCross`, và **finisher của Tanjiro** đã là `thirteenthForm`. Không cần làm lại.
- **Kích thước file không đo được độ mãn nhãn.** `deadCalm` nhỏ vì chiêu này vốn tĩnh. `rasengan`, `kamui`, `antiMagicSlash`, `circleInversion` render ra đã ổn.

---

## 2. Wave 4: đúng nguyên tác

### 4.0. Dọn nền
1. Đưa 4 test đỏ về xanh: bỏ `sparkArc` ở ít nhất 2 đòn, sửa 3 file test.
2. Thêm test **tên khớp hình**: bảng "tên chiêu → FX được phép" cho 16 hero × 4 sao.
3. Thêm test **không có cue chết**: mỗi đòn thường phải còn ít nhất một cue sau khi bỏ FX chuyển cảnh.
4. Thêm test **vừa khung**: đo phần bị cắt ở sân 360×160, có danh sách miễn cho cột sáng và tia sét.

### 4A. Sửa dữ liệu chiêu (không vẽ mới)

Ngoài bảng ở mục 1.1:

| Hero | Đòn thường và finisher | Ulti ★1 |
|---|---|---|
| Luffy | Pistol → `gearFist`; Gatling → `gomuGatling`; Haki → `empBlast + chainLightning` đen đỏ | `gearFist` màu xương, tạm dùng tới 4B |
| Megumi | Finisher → `shadowLegionRise + darkExplosion` | `shadowLegion → summonRise → giantSpirit`, tạm dùng tới 4B |
| Sukuna | Shrine → `malevolentShrine`; Fuga → `fugaArrow`; Furnace → `fugaArrow + fireTornado` | `malevolentShrine` |
| Tanjiro | Clear Blue Sky → `spinSlash + fireRing` | `thirteenthForm` |
| Giyu | Flowing Dance → `crescentWave + splash`; Constant Flux → `seaDragon`; Waterfall Basin → `waterfall + waveCrash`; finisher → `deadCalm` | `seaDragon` |
| Ace | Finisher: thay `burnAway` (đang bị tắt) bằng `fireRing` | `cruelSun` |
| Goku | Instant Transmission → `blinkIn + critHit`; UI Rush → `blinkOut + fistRush`; finisher → `godRays + kamehameha` | `kiSphere`, chỉ bật sau khi sửa khung |
| Vegeta | Galick Gun → `kiBeam`; Big Bang → `kiSphere`; finisher → `finalFlash` | Giữ |
| Rin | Finisher → `blueFlameCross` | Giữ `blueFlames`, để `blueFlameCross` cho ★3 |
| Naruto | Barrage → `fistRush + poof`; Clone → `poof + bluntHit`; Odama → `rasengan + manaBurst` | Chờ `rasenshuriken` |
| Gojo | Black Flash → `blackFlameInk + zapHit` đỏ | Giữ |
| Sasuke | Chidori → `godspeed + lightningStrike` | Giữ `kirin` |
| Minato | Rasengan → `spiralOrb`; ★2 → `flyingRaijin` | Giữ |
| John Doe | ★2 → `kineticQuake` | Giữ |
| Miku | Leek Swing → `spinSlash` xanh lá `+ concertWave` | Giữ |
| Lloyd | Golden Capital → `coinSpin + heavyLanding` | Giữ |

Không đưa `impactFrame` vào Black Flash: đó là chớp đen trắng toàn màn hình, đang dành riêng cho 18–22 ulti nặng ký (có test giữ).

**Đã chạy thử** gần như toàn bộ bảng trên một bản sao: 151/153 test nhóm hero/FX/ulti xanh. Hai test đỏ là hai dòng đầu ở bảng mục 1.5. Chưa thử: finisher của Ace, đổi tên Sukuna ★3 và các chỗ chờ FX mới. Ulti nặng nhất trong 16 hero là 5,0 ms, trần là 16 ms.

### 4B. Sửa khung và vẽ 4 FX mới

**Sửa khung:** truyền chiều cao sân vào FX để `kiSphere`, `giantSpirit`, `seaDragon`, `malevolentShrine`, `cruelSun`, `kirin` tự hạ điểm bắt đầu. Không thu nhỏ hình, vì pixel sẽ vỡ.

| FX mới | Hero | Hình ảnh cần đạt |
|---|---|---|
| `bajrangGun` | Luffy ★1, ★4 | Mây trắng tụ, nắm đấm haki che gần hết trời, ép **từ trên xuống**, sàn nứt |
| `rasenshuriken` | Naruto ★1, ★3 | Lõi cầu xanh, bốn cánh shuriken xoay, bay tới rồi nở thành vòm gió cắt |
| `mahoraga` | Megumi ★1, ★3 | Bóng thần tướng và **bánh xe tám nan** xoay một nấc trước khi chém |
| `indraArrow` | Sasuke ★4 | Cung sét tím giương hết cỡ, khựng lại, mũi tên xuyên ngang sân |

---

## 3. Luật chung cho 4 mức sao

> Cùng một chiêu thì ★1 là bản gọn, ★4 là bản đầy đủ. Người chơi phải nhận ra mình đã mạnh lên.

| | ★1 | ★4 |
|---|---|---|
| Chiêu kết | Một nhịp | Hai nhịp: đánh trúng, rồi dư chấn |
| Nền | Hiệu ứng nền nhẹ | Lãnh địa đầy đủ |
| Màu | Màu gốc của hero | Màu của dạng tiến hóa |

Kỹ thuật: thêm tùy chọn `power` (1–4) vào FX đặc trưng. Làm trước cho 16 hero, ổn rồi mới nhân ra các hero còn lại.

---

## 4. Wave 5: độ đã tay

### Nguyên tắc
1. **Thưởng cho việc học, không chỉ cho tốc độ.** Khoảnh khắc sướng nhất nên là lúc viết đúng từ từng sai.
2. **Không làm chậm từ tiếp theo.** Đòn thường cộng thêm 0 ms.
3. **Không thưởng ngẫu nhiên kiểu quay số.** Đây là app cho học viên; phần thưởng phải đoán được và do mình làm ra.
4. **An toàn cho mắt:** tối đa 3 lần chớp mỗi giây, và luôn có bản tĩnh cho `prefers-reduced-motion`.

### Đã có sẵn, đừng làm lại
- Bóng dư ảnh khi lao tới, ở mọi mức streak.
- Khựng 70 ms và chậm 160 ms sau nhát cuối của ulti; viền trắng quanh hero.
- Sân tối dần trước nhát cuối.
- Âm thanh cao dần theo streak.
- FX boss chết và khoảng nghỉ 900 ms khi hạ boss.
- Nhận diện gõ đều tay (`typingRhythm`), combo nhanh hơn khi gõ đều.

### Ý tưởng, xếp theo thứ tự nên làm

| # | Ý tưởng | Cách làm | Rủi ro |
|---|---|---|---|
| 1 | **Leo thang theo streak**: 1–2 gọn; 3 dư ảnh đậm hơn; 4 vũ khí lóe sáng, báo "câu sau là ulti" | Truyền streak vào canvas, chỉnh độ đậm dư ảnh sẵn có. Ulti nổ ở mỗi mốc chia hết cho 5, nên áp cho cả 9, 14, 19 | Thấp |
| 2 | **Phục thù**: viết đúng từ từng sai thì từ đó hiện lên bằng chữ pixel rồi vỡ vào boss | Dựa trên tín hiệu `mastered` có sẵn và font pixel của PixelFX | Vừa: chữ phải đọc được trên điện thoại |
| 3 | **Dư chấn hạ boss**: hạt theo hệ của hero bay ngược lên, boss tan dần | Nằm **trong** 900 ms nghỉ có sẵn. Phải dời lệnh xóa canvas ở cuối lượt, nếu không hạt mất ngay | Vừa |
| 4 | **Khựng trước nhát chém** 90–120 ms, chỉ cho ulti nặng ký | Lấy thời gian từ đoạn lao tới, không cộng thêm. Phải tính lại `ulti-tail.ts`, nếu không cái kết bị cắt | Cao |
| 5 | **Gõ đều tay**: thêm tia sáng, âm cao hơn nửa cung | Dùng `typingRhythm`, **không** dùng mốc 2,5 giây: từ dài và thời gian nghe audio làm mốc này bất công | Thấp |
| 6 | **Dấu vết trên boss** 0,5–0,7 s theo hệ | Một dấu mỗi lượt, xóa khi có đòn mới | Vừa: dễ rối hình, tốn FX trên điện thoại |

Rung màn hình đang tắt trên Safari và iPhone vì gây giật. Đừng dựa vào rung để tạo lực; dùng hạt và độ sáng trong canvas.

### 5B. Nâng FX mỏng, chọn bằng mắt
Render 16 FX trong danh sách bản 1 ở khung điện thoại và chấm theo ba câu: *Tắt tên chiêu có đoán ra không? Có nhịp chuẩn bị rồi mới nổ không? Có bị cắt khung không?* Chỉ sửa cái nào trượt. Tách `giantFist` khỏi `gearFist` vì hai FX gần như một hình.

---

## 5. Các hướng đã cân nhắc

| Hướng | Được | Mất |
|---|---|---|
| A. Làm đúng bản 1 | Nhanh nhất | Còn 19 chỗ sai, thêm lỗi test, Spirit Bomb vô hình trên điện thoại |
| **B. Bản 2: dữ liệu → khung hình → độ đã tay (đề xuất)** | Đúng nguyên tác ở cả 4 sao, thấy được trên điện thoại, có test giữ | Thêm phần khung hình và 4 FX mới |
| C. Làm độ đã tay trước | Người chơi cảm nhận sớm | Khuếch đại những chiêu còn sai hình |

## 6. Điều kiện hoàn thành mỗi wave
- Cả bộ test xanh, không chỉ nhóm chọn; `tsc` sạch; `droppedCount === 0`.
- Có ảnh trước/sau ở 390 px và 1440 px, gồm cả lúc bàn phím mở.
- Hai chuyên viên độc lập duyệt như bản 1. Chuyên viên nguyên tác duyệt **cả 4 sao**, chuyên viên giao diện duyệt **ảnh điện thoại trước**.
- Đòn thường không dài hơn trước.

## 7. Cần chốt
1. **Thứ tự:** đi theo hướng B?
2. **Ưu tiên ở Wave 5:** đề xuất làm #1, #2, #3 trước; #4 và #6 chỉ làm khi ba cái đầu đã mượt trên điện thoại.
