# Brainstorm: nâng cấp chuyển động Hero Chibi bằng khung xương 3D

> **Ngày:** 16-12-2026
> **Trạng thái:** Brainstorm và đề xuất kế hoạch. Chưa sửa code.
> **Công cụ anh đề xuất:** Blender MCP, rembg, EffectCraft, OPENDCAI (GameFactory-3A, phần dựng khung xương).
> **Phạm vi:** 100 hero trong `WARRIOR_ROSTER`, 5 form (★0 đến ★4), ở ba nơi: màn chiến đấu Vocabulary, Túi Mê (gacha, bộ sưu tập, hộp chi tiết hero) và các màn sảnh.

---

## 0. Tóm tắt

1. **Chibi cứng không chỉ vì thiếu khung xương.** Code đã có một "rig" 2D tự tính (tay, góc vũ khí, nghiêng người, biểu cảm), nhưng có 4 chỗ làm nó cứng:
   - lúc đứng yên, hero chỉ nhún 1 pixel qua lại giữa 2 khung hình;
   - chân nhảy giữa 9 tư thế cố định, không chuyển mượt;
   - tóc, áo, áo choàng gần như không có chuyển động phụ;
   - ở Túi Mê, hero chỉ là **một ảnh tĩnh** (vẽ khung 0 một lần rồi lưu cache).
2. **Có hai việc cần làm song song:**
   - **Nhanh (1–2 tuần):** làm rig 2D hiện có "thở" được. Cách này làm cho cả 100 hero cùng lúc, không cần asset mới.
   - **Lớn (nhiều tuần):** dựng pipeline 3D, gồm mô hình, khung xương chibi dùng chung, thư viện animation, rồi **render ra sprite sheet pixel** và cắm vào khe `HERO_SPRITE_SHEETS` đang có sẵn nhưng còn trống.
3. **Ý tưởng then chốt:** dùng **một khung xương chibi chung cho cả 100 hero**. Animation chỉ làm một lần rồi gán lại (retarget) cho mọi hero. Vì vậy chi phí không còn là "100 hero × 5 form × 40 chiêu vẽ tay" (thiết kế evolution ngày 15-12 đã loại phương án vẽ tay vì quá tốn), mà là "1 bộ animation + 100 mô hình".
4. **Giữ vũ khí procedural.** Chỉ render thân người từ 3D. Vũ khí vẫn do `drawForgedWeapon` vẽ, đặt vào vị trí bàn tay mà Blender xuất ra mỗi khung hình. Nhờ vậy giữ được 50+ loại vũ khí đã rèn, vệt chém VFX (`getHeroRigPoints`) vẫn bám đúng lưỡi kiếm, và không phải dựng 3D cho từng món vũ khí.
5. **Đề xuất:** làm pilot 3 hero đã có form riêng: Luffy (`rubber_captain`), Jinwoo (`solo_monarch`), Naruto (`nine_tails`). So sánh ảnh trước và sau rồi mới làm tiếp 97 hero còn lại.

---

## 1. Hiện trạng: vì sao chibi "cứng"

### 1.1 Cách hero đang được vẽ

| Thành phần | File | Ghi chú |
|---|---|---|
| Vẽ chibi chiến đấu | `ENGLISHTRACKER_NEXTJS/src/lib/hero-chibi.ts` (2.310 dòng) | Canvas **64×48 px**, vẽ từng pixel bằng code. `computeRig()` tính tư thế từ `pose`, `move` và nhịp `moveT` (0..1). |
| Điểm vào chung | `src/lib/pixel-sprites.ts` → `drawHeroCombatSprite()` | **Đã có nhánh sprite sheet:** nếu `HERO_SPRITE_SHEETS[heroId]` có `url` thì vẽ từ sheet, không thì vẽ bằng code. |
| Khe sprite sheet | `src/lib/sprite-sheet-loader.ts` | `HERO_SPRITE_SHEETS = {}` đang **trống**. Mỗi khe gồm `frameW/H`, `rowByPose`, `frameCountByPose`, chỉ theo **pose**, chưa theo **move**. |
| Ngoại hình theo form | `src/lib/form-looks.ts` | Pilot `rubber_captain`, `solo_monarch`, `nine_tails`: đổi màu, thêm bộ phận (`hairFlame`, `steam`, `orbs`, `shadowArmy`, `halo`), đổi tỉ lệ. |
| Hero ở Túi Mê | `src/components/gacha/HeroSprite.tsx` | `pose: 'idle'`, `frame: 0`, vẽ một lần, lưu thành data URL. **Hoàn toàn đứng im.** |
| Hero trong trận | `src/components/exercises/vocabulary-blocks/VocabularyScene.tsx` | Vẽ lại mỗi khung hình **chỉ khi đang có lượt đánh** (`progress < 1`). Giữa hai lượt, hero đứng im. Bước khung `Math.floor(elapsed / 90) % 4` ≈ 11 fps. |
| Ảnh minh hoạ | `public/heroes/art/*.webp` | 100 ảnh 1344×756, nặng ~84 MB, có nền. Dùng ở màn mở rương và thẻ hero. |
| VFX bám vũ khí | `getHeroRigPoints()` → `BattleVfxCanvas.tsx` | Vệt chém và tia năng lượng lấy toạ độ bàn tay và đầu vũ khí **từ rig**. |

### 1.2 Bốn nguyên nhân gây cứng (đọc từ code)

1. **Đứng yên quá nghèo:** `case 'idle': rig.dy = frame % 2 === 1 ? -1 : 0;` chỉ nhún 1 px, 2 nhịp. Không thở, không chớp mắt, tóc và áo không đung đưa, trọng tâm không dồn.
2. **Chân nhảy cóc:** `legs` là kiểu liệt kê (`stand | run1 | run2 | lunge | crouch | air | kick | kickHigh | wide`) nên từ đứng sang lao tới bị "cạch" một phát, không có khung chuyển tiếp.
3. **Thiếu chuyển động phụ và co giãn (squash & stretch):** tay và vũ khí có easing (`easeIn`/`easeOut` trong `swing()`), nhưng thân, đầu, tóc, áo choàng không trễ theo (follow-through). Chỉ có lúc gồng ulti là CSS `scale()` cả khung.
4. **Ở Túi Mê, hero là ảnh tĩnh:** đây là nơi học sinh ngắm hero lâu nhất nên cảm giác "cứng" rõ nhất.

> Kết luận: dù chưa có 3D, các mục 1, 3 và 4 vẫn sửa được rất nhiều chỉ bằng code. Mục 2 và độ "dày" của chuyển động mới là chỗ khung xương 3D phát huy.

---

## 2. Bốn công cụ anh nêu: vai trò thật và giới hạn

| Công cụ | Thực chất là gì | Dùng ở đâu trong pipeline | Lưu ý |
|---|---|---|---|
| **Blender MCP** (`ahujasid/blender-mcp`, gói mới tên `mcp-for-blender`) | Cầu nối MCP: add-on chạy socket trong Blender, Claude điều khiển Blender (tạo, sửa cảnh, chạy script Python, tải mô hình Sketchfab, tích hợp Hunyuan3D). | Trung tâm của pipeline: dựng hoặc nhập mô hình, gắn khung xương, làm animation, đặt camera, **render sprite sheet**, xuất toạ độ xương ra JSON. | Cần **Blender cài trên máy anh**, không chạy trong container cloud này. Cài cho Claude Code bằng `claude mcp add blender uvx mcp-for-blender`. Chỉ chạy một instance MCP. |
| **rembg** | Thư viện Python tách nền ảnh (U²-Net và các model khác). | (a) Tách nền 100 ảnh `heroes/art/*.webp` → ảnh hero trong suốt làm đầu vào cho image-to-3D. (b) Dùng ngay cho cut-in ulti và parallax 2.5D ở màn mở rương. | Render Blender vốn đã có nền trong suốt (Film → Transparent), nên **không cần rembg cho đầu ra 3D**. Tóc nhọn, vũ khí mảnh hay bị gặm viền, cần soát lại. |
| **EffectCraft** | Trình compositing mã nguồn mở (MIT/Apache-2.0), làm lại After Effects cho motion graphics và VFX. Có skill bọc trên skills.sh. **Đang alpha**, chưa khuyên dùng cho sản phẩm thật. | Dàn dựng **offline**: cut-in ulti, chuỗi tiến hoá form, video giới thiệu hero, các lớp glow/bloom nướng sẵn. | Không dùng lúc chạy app. Runtime vẫn là pixelfx (`pixel-fx-layer.ts`). Vì là alpha nên giữ file nguồn để render lại nếu lỗi. |
| **OPENDCAI → GameFactory-3A / 3AGameFactory-Motion** (Đại học Bắc Kinh, Apache-2.0, công bố 11-2026) | Framework "agentic rigging": agent viết cấu hình khung xương và chương trình chuyển động; executor dựng xương, tính trọng số skin, giải kinematics, xuất animation. Hỗ trợ Blender, three.js, Unity, Godot, UE5. Với mesh trần: render nhiều góc → đoán xương 2D → nâng lên 3D → khớp khung xương → tính skin. | **Dựng khung xương tự động** cho 100 mô hình, và **sinh animation bằng chương trình** (đòn chém, đá, phóng chưởng) theo mô tả. | Dự án rất mới, nên kiểm tra kỹ trên mesh chibi (đầu to, tay ngắn, vũ khí dính tay). Nếu đã có rig sẵn thì bỏ qua bước rigging. Phương án dự phòng: UniRig (VAST-AI) hoặc Rigify của Blender. |

---

## 3. Ngân hàng ý tưởng (brainstorm)

Mỗi ý tưởng có nhãn: 🟢 làm được ngay bằng code hiện có · 🟡 cần pipeline 3D · 🔵 cần dàn dựng offline (EffectCraft).

### 3.1 Cơ thể "sống" (áp dụng mọi nơi)
- 🟢 **Thở:** ngực và vai nâng 0–1 px theo hàm sin chu kỳ ~2,4 s. Đầu trễ pha ~120 ms so với thân.
- 🟢 **Chớp mắt** ngẫu nhiên 3–6 s một lần. Thỉnh thoảng **liếc** về phía boss hoặc ngón tay người chơi.
- 🟢 **Tóc, áo choàng, khăn có lò xo:** mô phỏng chuỗi 2–3 điểm (spring-damper) theo vận tốc root, tức hero lao thì tóc bay ngược, dừng thì lắc nhẹ rồi tắt dần. Hàm `drawCape` đã có tham số `wind`, chỉ cần cấp giá trị liên tục.
- 🟢 **Co giãn:** lúc tiếp đất sau `diveSlam`/`heelDrop`, thân bẹt 1 px trong 2 khung. Lúc bật lên thì giãn.
- 🟢 **Trộn tư thế:** giữ 1–2 khung chuyển tiếp khi đổi `legs` (đứng → lao, lao → đứng).
- 🟡 **Dồn trọng tâm:** hông lắc, đầu gối chùng, vai xoay khi đứng thủ. Đây là thứ rig 3D cho miễn phí, 2D thì rất khó vẽ đẹp.
- 🟡 **Idle riêng theo phong cách đánh:** kiếm sĩ xoay cổ tay, võ sĩ nhún bật tại chỗ, pháp sư lơ lửng, xạ thủ lau vũ khí. Mỗi họ vũ khí (`isHandWeapon`, `pole`, `isDual`) một idle.

### 3.2 Túi Mê và hộp chi tiết hero (ưu tiên cao nhất, vì học sinh ngắm lâu nhất)
- 🟢 **HeroSprite chuyển động:** thay data URL tĩnh bằng canvas nhỏ chạy idle loop khi hero nằm trong khung nhìn (IntersectionObserver đã có sẵn). Dừng khi ra khỏi màn hình hoặc khi bật `prefers-reduced-motion`.
- 🟢 **Chạm vào hero thì có phản ứng:** chạm một cái → hero quay đầu, cười, vung vũ khí một nhịp. Chạm 3 lần → hero "khoe" một chiêu nhỏ.
- 🟡 **Xoay hero 360°:** kéo ngang để xoay hero (8 góc render sẵn, hoặc mô hình GLB thật bằng three.js, xem mục 4C).
- 🟡 **Tư thế chiến thắng và emote** cho từng hero khi mở rương ra trùng hoặc lên ★.
- 🔵 **Chuỗi tiến hoá form:** khi lên ★, render một clip ngắn (camera xoay quanh hero, tóc đổi màu, hào quang bùng) làm bằng EffectCraft, phát thay cho `EvolutionFx` hiện tại ở mức ★3/★4.
- 🟢 + rembg **Parallax 2.5D cho ảnh minh hoạ:** tách hero khỏi nền trong `heroes/art`, cho hai lớp trượt lệch nhau theo con quay hồi chuyển (gyro) hoặc chuột ở màn mở rương (`HeroBackdrop.tsx`).

### 3.3 Màn chiến đấu
- 🟢 **Idle chạy liên tục giữa các lượt đánh** (hiện đứng im khi `progress >= 1`). Tốn ~11 fps × 1 canvas 64×48, rất rẻ. Giữ giới hạn trong `fx-budget.ts`.
- 🟡 **Đòn đánh có anticipation, đường đánh và follow-through thật:** xoay hông, vai dẫn, chân trụ, nghiêng toàn thân. Ánh xạ từng `HeroMove` (15 đòn chung + ~25 đòn độc quyền) sang một clip animation.
- 🟡 **Phản ứng trúng đòn theo hướng:** bị đánh từ trên thì khuỵu, từ ngang thì xoay người, choáng thì đầu lắc.
- 🔵 **Cut-in ulti góc camera 3D:** render 0,6–0,8 s camera dolly vào mặt hero, ánh mắt phát sáng, rồi phát qua `CinematicCutaway.tsx`. Không vẽ bằng code nữa.
- 🟢 **Hit-stop + squash** ở khung trúng đòn cuối (đã có hit-stop, chỉ cần thêm co giãn).

### 3.4 Sảnh và bản đồ
- 🟡 **Hero đi bộ 4 hướng** trên sảnh nhiệm vụ (`QuestLobby.tsx`). Hiện sảnh dùng heo Mê. Hero có thể đi theo heo như "thú cưng hộ vệ".
- 🟡 **Bảng xếp hạng:** top 3 đứng trên bục, mỗi người làm tư thế khoe hero của mình.

---

## 4. Các hướng tiếp cận

### Hướng A: Nâng cấp rig 2D procedural hiện có (không 3D)
- **Làm gì:** thêm đồng hồ liên tục (`time`) vào `computeRig`, lò xo cho tóc và áo choàng, trộn tư thế chân, idle theo họ vũ khí, chớp mắt và liếc, `HeroSprite` chuyển động, idle giữa các lượt đánh.
- **Được:** áp dụng cho **100/100 hero ngay**, không tăng dung lượng, không cần Blender. Rủi ro thấp, test được bằng `node --test`.
- **Mất:** trần chất lượng thấp. Xoay hông, dồn trọng tâm, góc nghiêng 3/4 vẫn khó. Mỗi chuyển động mới phải viết tay bằng toạ độ.
- **Công sức ước tính:** ~5–8 ngày làm việc.

### Hướng B: 3D → nướng thành sprite sheet pixel (khuyến nghị làm hướng chính)
- **Làm gì:** dựng mô hình chibi 3D cho từng hero, gắn **một khung xương chung**, làm thư viện animation một lần, retarget cho mọi hero, render ở độ phân giải thấp với toon shader và viền, lượng tử hoá màu về palette của hero, xuất sheet + JSON toạ độ xương. Cắm vào `HERO_SPRITE_SHEETS`.
- **Được:** chuyển động dày và mượt như hoạt hình thật nhưng **vẫn giữ phong cách pixel**. Lúc chạy rẻ hơn vẽ procedural (chỉ cần `drawImage`), hợp với phần tối ưu Safari/iPhone đã làm. Fallback procedural vẫn còn nguyên nên hero chưa có sheet vẫn hiển thị bình thường.
- **Mất:** cần máy có Blender (nên có GPU), dung lượng tải mỗi hero tăng (xem §7), phải kiểm soát để ảnh render không ra kiểu "3D bị pixel hoá". Khe sheet hiện tại cần mở rộng thêm chiều `move` và JSON xương.
- **Công sức ước tính:** pilot 3 hero ~3–4 tuần (phần lớn là dựng pipeline). Sau đó ~0,5–1 ngày mỗi hero nếu bước sinh mô hình và rig tự động chạy ổn.

### Hướng C: 3D chạy thật trong trình duyệt (three.js + GLB)
- **Làm gì:** nạp mô hình GLB đã rig, phát animation ngay trong trình duyệt.
- **Được:** xoay 360° thật, ánh sáng động, "wow" nhất ở hộp chi tiết hero.
- **Mất:** thêm thư viện three.js (~150 KB gzip), mỗi mô hình 300 KB–1 MB, tốn pin trên iPhone, **lệch phong cách pixel** của toàn game. Không nên dùng trong trận vì sẽ phá ngân sách hiệu năng đã tối ưu.
- **Kết luận:** để dành, chỉ cân nhắc cho **một** màn trưng bày sau khi B xong. Tái dùng luôn mô hình của B.

### Khuyến nghị
**A ngay (tuần 1–2), song song khởi động B với pilot 3 hero. C để sau.** A giải quyết phần "cứng" dễ thấy nhất cho cả 100 hero trong vài ngày. B nâng trần chất lượng về lâu dài. Hai hướng không giẫm chân nhau vì B thay rig bằng sheet ở đúng điểm `drawHeroCombatSprite`.

---

## 5. Thiết kế pipeline cho hướng B

```
heroes/art/<id>.webp ──rembg──► <id>_cut.png (trong suốt)
        │
        ▼
 Blender MCP: image-to-3D (Hunyuan3D) hoặc dựng tay từ base mesh chibi dùng chung
        │
        ▼
 GameFactory-3A: gắn KHUNG XƯƠNG CHIBI CHUNG + tính skin   (dự phòng: Rigify / UniRig)
        │
        ▼
 Thư viện animation chung (.blend) ──retarget──► hero <id>
        │
        ▼
 Blender MCP: camera trực giao, toon shader, viền, render 4× → hạ về 64×48 (nearest),
              lượng tử hoá theo palette LOOKS[id] → sheet PNG + manifest JSON (xương/khung)
        │
        ▼
 public/heroes/sheets/<id>/f<form>.png + <id>.json ──► HERO_SPRITE_SHEETS ──► drawHeroCombatSprite
        │
        └── (offline) EffectCraft: cut-in ulti, tiến hoá form, video giới thiệu → webm / chuỗi PNG
```

### 5.1 Khung xương chibi dùng chung (đề xuất)
Tỉ lệ chibi: đầu ≈ thân (khớp với sprite hiện tại, đầu chiếm ~14/30 px chiều cao).

| Nhóm | Xương | Ghi chú |
|---|---|---|
| Thân | `root`, `hips`, `spine`, `chest`, `neck`, `head` | `root` đặt ở `ROOT_X=22, GROUND_Y=44` để khớp toạ độ cũ. |
| Tay | `shoulder.L/R`, `upper_arm.L/R`, `forearm.L/R`, `hand.L/R`, **`weapon_socket.R/L`** | Socket xuất toạ độ và góc cho vũ khí procedural. |
| Chân | `thigh.L/R`, `shin.L/R`, `foot.L/R` | IK chân để bàn chân bám đất. |
| Phụ | `hair_1..3` (chuỗi), `cape_1..3`, `scarf_1..2`, `tail_1..3` (tuỳ hero) | Chạy vật lý (spring bones) rồi nướng thành keyframe. |
| Mặt | Không dùng xương. Đổi texture hoặc shape key: `calm / focus / shout / hurt` + chớp mắt | Khớp với kiểu `Expr` hiện có. |
| Form | Bộ phận gắn thêm (`hairFlame`, `halo`, `orbs`, `shadowArmy`) bám vào `head`/`chest` | Khớp với `FormPart` trong `form-looks.ts`. |

### 5.2 Thư viện animation
| Nhóm | Clip | Số khung gợi ý (12 fps) |
|---|---|---|
| Tư thế (`CombatActorPose`) | idle (3 biến thể theo họ vũ khí), dash, windup, attack, hit, stunned, defeated | idle 24, còn lại 6–10 |
| Đòn chung (`HeroMove`) | slashDown, slashUp, slashFlat, thrust, uppercut, spinSlash, diveSlam, roundKick, rushJab, launcher, quakeStomp, aerialRave, phantomDash, drillSpin, heelDrop | 8–12 mỗi đòn |
| Đòn độc quyền | cloneRush, spiralOrb, kiBeam, flowingDance, tripleTornado, grappleSpin, hollowOrb, earthSpikes, tiaraDisc… (~25) | 10–16. Chỉ render cho hero sở hữu đòn. |
| Mới (Túi Mê) | tap-react, victory, emote, turntable 8 góc, tiến hoá | 12–24 |

**Ánh xạ `moveT` → khung:** clip của mỗi đòn được chia đúng theo các mốc trong `swing()` (`s0≈0.30`, `s1≈0.48`) để khung trúng đòn trong sheet trùng với khung hit của `combat-engine.ts`. Có test khoá ràng buộc này.

### 5.3 Quy cách render để vẫn ra chất pixel art
- Camera **trực giao**, góc 3/4 nhìn nghiêng phải (khớp hướng sprite hiện tại; bản quay trái đã có `mirror` lật trên canvas).
- Toon shader 2–3 dải sáng, **viền đen 1 px** (inverted hull hoặc Freestyle) giống `DARK = '#090b12'`.
- Render ở **256×192 (4×)** rồi hạ về **64×48** bằng nearest-neighbor, sau đó **lượng tử hoá** về đúng palette của `LOOKS[id]` + `formLookFor()`, để hero 3D có màu y như hero procedural.
- **Giữ khung cố định giữa các clip** để không bị "rung pixel" (boiling). Tắt khử răng cưa.
- Cân nhắc nâng lên **96×72 hoặc 128×96** cho hộp chi tiết hero. Đây là việc anh cần quyết, xem §9.

### 5.4 Thay đổi code cần thiết (phác thảo, chưa làm)
1. Mở rộng `SpriteSheetSlot`: thêm `rowByMove`, `frameCountByMove`, `hitFrameByMove`, `bones` (đường dẫn JSON).
2. `drawHeroCombatSprite`: nếu có move thì chọn khung `floor(moveT × count)`, nếu không thì chọn theo pose. Sau đó **vẽ vũ khí procedural** tại `weapon_socket` lấy từ JSON.
3. `getHeroRigPoints`: khi hero có sheet, đọc `hand / handL / tip` từ JSON thay cho `computeRig`, để `BattleVfxCanvas` không phải đổi gì.
4. `HeroSprite.tsx`: chạy idle loop thật (canvas, IntersectionObserver, tôn trọng reduced-motion).
5. Nạp sheet **theo yêu cầu** (chỉ hero đang chọn), preload lúc `BattleSetupSheet` mở. Giữ fallback procedural khi ảnh chưa tải xong.
6. Bổ sung form: hoặc 1 sheet cho mỗi form, hoặc (tốt hơn) **sheet màu chỉ số + bảng tra palette theo form** cộng lớp bộ phận gắn thêm (xem §7).

---

## 6. Kế hoạch theo giai đoạn

| Giai đoạn | Nội dung | Đầu ra | Tiêu chí đạt | Ước tính |
|---|---|---|---|---|
| **0. Thắng nhanh (Hướng A)** | Thở, chớp mắt, lò xo tóc và áo choàng, trộn tư thế chân, idle theo họ vũ khí, `HeroSprite` chuyển động, idle giữa các lượt đánh, co giãn lúc tiếp đất | PR code | 100/100 hero chuyển động ở Túi Mê và trong trận. Không vượt `fx-budget`. Test cũ xanh. Ảnh và GIF trước/sau trên mobile | 5–8 ngày |
| **1. Dựng xưởng** | Cài Blender + Blender MCP trên máy anh. Chạy thử GameFactory-3A và rembg. Dựng **base mesh chibi + khung xương chung** | `chibi_base.blend`, script render | Render được 1 hero mẫu từ mesh gốc ra sheet 64×48 đúng palette | 4–6 ngày |
| **2. Thư viện animation** | 7 tư thế + 15 đòn chung trên base mesh. Spring bones cho tóc và áo choàng | `chibi_anim_lib.blend` | Ảnh cạnh nhau với rig cũ. Khung trúng đòn khớp `combat-engine` | 5–7 ngày |
| **3. Pilot 3 hero** | Luffy, Jinwoo, Naruto: mô hình → rig → retarget → render 5 form → đòn độc quyền. Sửa code §5.4 | Sheet + JSON + PR | Anh duyệt ảnh và GIF. Vệt chém VFX bám đúng vũ khí. iPhone Safari không tụt khung hình (đo bằng `PerfProbe`) | 6–8 ngày |
| **4. Cinematic (EffectCraft)** | Cut-in ulti + chuỗi tiến hoá ★3/★4 cho 3 hero pilot | webm / chuỗi PNG | Thời lượng khớp `ulti-stage.ts` và `hero-evolution.ts`. Có bản tĩnh khi bật reduced-motion | 3–5 ngày |
| **5. Nhân rộng** | 97 hero còn lại theo đợt 10–15 hero, ưu tiên hero hay được chọn nhất | Theo đợt | Test phủ: mọi hero có sheet hợp lệ hoặc fallback. Kích thước mỗi hero trong ngân sách | ~0,5–1 ngày/hero |
| **6. (Tuỳ chọn) Hướng C** | Xoay 360° GLB trong hộp chi tiết hero | PR | Chỉ nạp khi mở hộp. Có fallback sheet | 3–4 ngày |

> Ước tính là con số thô cho một người làm cùng Claude. Giai đoạn 1–3 nên coi là **thử nghiệm có điểm dừng**: nếu sau pilot chất lượng không vượt rõ Hướng A, ta dừng B và đầu tư tiếp vào A.

**Phân chia nơi làm:** các bước Blender, GameFactory-3A, EffectCraft chạy **trên máy anh** (cần Blender, nên có GPU). Phần code Next.js, test và tối ưu làm trong repo như các PR trước.

---

## 7. Ngân sách hiệu năng và dung lượng

- **Một hero, một form, khung 64×48:** ~7 tư thế × ~10 khung + 15 đòn × ~10 khung + ~2 đòn độc quyền × 12 khung ≈ **250 khung** ≈ 0,77 MP. Pixel art ít màu nén PNG rất tốt, ước **60–150 KB**.
- **5 form:** nếu render riêng từng form thì nhân 5 (~0,3–0,7 MB/hero). Cách tiết kiệm hơn: **sheet màu chỉ số** (mỗi pixel lưu số thứ tự màu) + **bảng màu theo form** đổi lúc chạy, cộng một sheet nhỏ cho bộ phận gắn thêm → ~1,3× thay vì 5×.
- **Chỉ tải hero đang dùng**, không tải cả 100. Tổng trên server lớn cũng không ảnh hưởng người chơi.
- **Lúc chạy:** `drawImage` một vùng sheet rẻ hơn vẽ hàng trăm `fillRect` như hiện nay. Idle ở Túi Mê: tối đa N hero đang trong khung nhìn × ~11 fps, có giới hạn trần.
- **Không dùng `filter` CSS hay canvas lên canvas hero** (anti-goal đã ghi trong thiết kế evolution). Glow lấy từ pixelfx hoặc nướng sẵn trong sheet.
- **Ảnh minh hoạ** đang 84 MB tổng: tiện lúc chạy rembg, ta nén lại (WebP chất lượng 80, hoặc AVIF) cho bản trên web.

---

## 8. Rủi ro và cách giảm

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Render 3D trông "3D bị pixel hoá", lệch phong cách | Cao | Toon shader + viền + lượng tử hoá theo palette cũ + sửa tay vài khung chính. Duyệt ảnh cạnh nhau ở pilot. |
| Pixel rung giữa các khung (boiling) ở 64×48 | Cao | Camera cố định, render 4× rồi hạ nearest, khoá trục root, tắt motion blur. |
| Image-to-3D ra mô hình chibi xấu (vũ khí dính tay, tóc nhọn vỡ) | Trung bình | Bỏ vũ khí khỏi mô hình (vẽ procedural). Dùng base mesh chung và chỉ thay đầu/tóc/áo. rembg + soát viền trước khi đưa vào. |
| GameFactory-3A mới ra (11-2026), có thể lỗi với dáng chibi | Trung bình | Thử trước ở giai đoạn 1. Dự phòng Rigify hoặc UniRig. Với base mesh chung, xương chỉ cần dựng **một lần**. |
| EffectCraft đang alpha | Trung bình | Chỉ dùng offline. Giữ file dự án để render lại. Thứ ship đi là webm/PNG, không phụ thuộc EffectCraft. |
| Khung trúng đòn trong sheet lệch với `combat-engine` (điểm, combo, hit-stop) | Trung bình | Manifest ghi `hitFrameByMove`. Test so với mốc hit của engine. **Không đổi luật gameplay.** |
| Dung lượng tải tăng trên 4G | Thấp–TB | Tải theo hero, sheet màu chỉ số, preload ở màn chọn trận, fallback procedural. |
| Khối lượng 100 hero | Cao | Khung xương và thư viện animation dùng chung. Làm theo đợt, ưu tiên hero phổ biến. Hero chưa có sheet vẫn chạy Hướng A. |
| Hero mô phỏng nhân vật anime có bản quyền | Lưu ý | Không đổi so với hiện tại, nhưng mô hình 3D và video giới thiệu dễ bị đem ra ngoài hơn sprite. Nên giữ trong app, không đăng công khai. |

---

## 9. Việc cần anh quyết định

1. **Độ phân giải:** giữ **64×48** cho đồng bộ toàn game, hay lên **96×72 / 128×96** ở Túi Mê (đẹp hơn, nặng hơn ~2–4×)?
   *Em đề xuất:* 64×48 trong trận, 128×96 cho hộp chi tiết hero, render từ cùng một animation.
2. **Màn ưu tiên:** Túi Mê (ngắm hero) hay trong trận (đòn đánh)?
   *Em đề xuất:* Túi Mê trước vì đứng im 100% và học sinh nhìn lâu nhất.
3. **Máy chạy Blender:** máy anh có GPU rời không, có cài được Blender 4.x không? Việc này quyết định tốc độ giai đoạn 1–3.
4. **Hero pilot:** giữ 3 hero đã có form riêng (Luffy, Jinwoo, Naruto) hay chọn 3 hero được học sinh dùng nhiều nhất?
5. **Bắt đầu Giai đoạn 0 (Hướng A) ngay** trong lúc chuẩn bị máy cho Blender?

---

## 10. Đo "hết cứng" thế nào

- **Ảnh và GIF cạnh nhau** (trước/sau) cho 3 hero pilot ở: Túi Mê, idle trong trận, 3 đòn chung, 1 đòn độc quyền, ulti.
- **Chỉ số khách quan:** số khung khác nhau trong 2 s idle (hiện tại là 2), số bộ phận có chuyển động phụ (hiện tại ~0), số khung chuyển tiếp khi đổi tư thế (hiện tại là 0).
- **Hiệu năng:** `PerfProbe` trên iPhone Safari. Khung hình trận không xấu hơn bản hiện tại. Bộ nhớ ảnh mỗi hero ≤ ngân sách §7.
- **Test tự động:** manifest sheet hợp lệ, `hitFrameByMove` khớp engine, `getHeroRigPoints` trả toạ độ hợp lệ cho mọi hero có sheet, fallback procedural khi sheet lỗi.
- **Phản hồi học sinh:** vài em lớp thử chọn "hero trông sống hơn" giữa bản cũ và bản mới, không nói trước bản nào là bản nào.

---

## Nguồn tham khảo
- Blender MCP: [github.com/ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp)
- OPENDCAI GameFactory-3A: [github.com/OpenDCAI/GameFactory-3A](https://github.com/OpenDCAI/GameFactory-3A) · bài báo 3AGameFactory-Motion: [arxiv.org/pdf/2611.30013](https://arxiv.org/pdf/2611.30013v1)
- EffectCraft skill: [skills.sh/midasmatterhorn/artcraft-skills/effectcraft](https://skills.sh/midasmatterhorn/artcraft-skills/effectcraft)
- Phương án rig dự phòng UniRig: [arxiv.org/html/2504.12451](https://arxiv.org/html/2504.12451)
- Tài liệu nội bộ liên quan: `docs/superpowers/specs/2026-12-15-hero-evolution-forms-design.md`, `doc/KE_HOACH_REWORK_CHIEU_HERO_CHIBI_PIXelfx.md`, `doc/PIXELFX_BRAINSTORM_HERO_BOSS_VFX.md`
