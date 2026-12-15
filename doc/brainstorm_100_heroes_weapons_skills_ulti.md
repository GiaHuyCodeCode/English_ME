# Báo Cáo Hội Đồng BrainStorm: Nâng Cấp Vũ Khí Độc Bản, Chiêu Thức & Ulti Cho 100 Hero Chibi

> **Dự án:** ME ENGLISH (`ENGLISHTRACKER_NEXTJS`) · **Phạm vi:** `hero-chibi.ts`, `warrior-weapons.ts`, `warrior-expansion.ts`, `hero-identity/*`, `pixel-fx-catalog.ts`, `pixel-fx-layer.ts`, `pixel-fx.worker.ts`  
> **Đồng bộ kiến trúc với:** [combat_arena_upgrade_brainstorm.md](./combat_arena_upgrade_brainstorm.md) (`DESIGN.md` Dual-Portal — Student Portal Tower Learning × Authentic 16-bit Pixel Stage)  
> **Thành phần Hội đồng tham gia:** Senior Council (Architect · Game/VFX Designer · Frontend Pixel Art/Impeccable · QA/Performance · BA) · BA Experience Analyst · Skeptic Game-Art Director

---

## Phần 1: Chẩn Đoán Hiện Trạng Từ Mã Nguồn & Biên Bản Phản Biện Hội Đồng

### 1.1. 4 Nút Thắt Thực Tế Phát Hiện Qua Kiểm Toán Trực Tiếp Mã Nguồn

Kiểm toán trực tiếp [warrior-weapons.ts](../ENGLISHTRACKER_NEXTJS/src/lib/warrior-weapons.ts), [warrior-expansion.ts](../ENGLISHTRACKER_NEXTJS/src/lib/warrior-expansion.ts), [hero-chibi.ts](../ENGLISHTRACKER_NEXTJS/src/lib/hero-chibi.ts), [pixel-fx-catalog.ts](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/pixel-fx-catalog.ts), toàn bộ 16 file `hero-identity/*.ts` và bản checkout gốc `patch-gg/pixelfx` (`E:\English\pixelfx\src\fx`) cho thấy:

1. **Vũ khí trùng lặp nặng & lệch nguyên tác Manga/Anime:**
   - 100 hero đã có đủ **100 nhân vật nguyên tác khác nhau** trong `hero-identity/*.ts`, nhưng lại chỉ chia nhau **52 `WeaponKind`** (có tới **27 loại vũ khí bị dùng chung 2–5 hero**: `dagger` ×5, `spear` ×5 — cả 5 hero `tower` cầm chung 1 cây giáo giống hệt nhau!, `gauntlet` ×4, `fist` ×4, `katana` ×4, `glove` ×4, `staff` ×3, `blueprint` ×3, `cleaver` ×3, `rapier` ×3, `greatsword` ×3, `book` ×3, `jian` ×3...).
   - **16+ hero đang cầm SAI vũ khí nguyên tác** do `warrior-weapons.ts` & `warrior-expansion.ts` chưa đồng bộ lại sau khi gán nhân vật anime ở `hero-identity/*`:
     - `alchemist_flame` (Roy Mustang) đang cầm `automail` thay vì **Găng tay vải trắng vẽ vòng giả kim lửa (Ignition Gloves)**.
     - `dumpling_chef` (Vinsmoke Sanji) đang cầm `ladle` (cái muôi!) thay vì **Cước pháp Diable/Ifrit Jambe** (Sanji tuyệt đối không cầm vũ khí trên tay khi chiến đấu).
     - `solar_flux` (Escanor) đang cầm `buster` (pháo tay Mega Man!) thay vì **Thần Phủ Rhitta** (rìu vàng 1 tay).
     - `shield_hero` (Naofumi) đang cầm `gauntlet` vì **chưa hề có loại `shield`**.
     - `time_sage` (DIO) đang cầm `rapier` thay vì **Dao ném vàng + Khí Stand The World**.
     - `levelling_farmer` (Gon Freecss) đang cầm `hoe` (cái cuốc!) + tên hiển thị *Nông Phu Thăng Cấp* thay vì **Cần câu cá / Khí quyền Jajanken**.
     - `mecha_pilot` (Simon — Gurren Lagann) đang cầm `gauntlet` thay vì **Core Drill / Giga Drill mũi khoan xoắn**.
     - `nano_murim` (Lucy — Cyberpunk: Edgerunners) đang cầm `nanoblade` thay vì **Dây quang nhiệt Monowire + Netrunner HUD**.
     - `phoenix_saint` (Phoenix Ikki) đang cầm `fan` (cái quạt!), `dragon_emperor` (Shiryu) cầm `dragonblade` thay vì **Khiên Rồng + Thủ kiếm Excalibur**, `iron_monk` (Netero) cầm `staff` thay vì **Hợp chưởng Quan Âm**, `spirit_medium` (Miroku) cầm `talisman` thay vì **Tích trượng 6 vòng Shakujo + Kazaana**, `story_reader` (Noelle Silva) cầm `book` thay vì **Thủy trượng / Thương Valkyrie**, `greatest_builder` (Bulma) vẫn mang tên/skill cũ của Lloyd thay vì **Súng năng lượng & Capsule Tech**, `esper_child` (Tatsumaki) mang tạo hình hồng giống Anya thay vì **Tóc xanh lục & Niệm lực xanh ngọc**.
   - **Trong `hero-chibi.ts:drawWeapon` (~190 dòng):** Dòng `if (isHandWeapon(kind)) return;` khiến **12 nhóm võ sĩ/pháp sư tay không bị bỏ trống hoàn toàn không có đạo cụ/khí tay**; hơn 15 loại kiếm (`sword`, `katana`, `nichirin`, `chokuto`, `twin`, `greatsword`, `dragonblade`, `demonblade`, `nanoblade`, `dreamblade`, `rapier`, `jian`, `kunai`, `odm`, `dagger`, `automail`) rơi chung vào 1 nhánh vẽ thanh thẳng chỉ khác bề rộng `w = 1..4px`.

2. **Mới khai thác 125 / 244 hiệu ứng `pixelfx` — bỏ phí 119 hiệu ứng đắt giá:**
   - **82 hiệu ứng hoàn toàn body-free (không dùng `o.actor`) chưa hề được vendor:** trọn bộ **12 `critters/*`** (`butterfly`, `bat`, `bird`, `eyeball`, `fish-school`, `flying-skull`, `frog`, `ghost`, `jellyfish`, `slime`, `snake`, `wisp`), trọn bộ **10 `transitions/*`** (`slash-wipe`, `shatter-wipe`, `glitch-wipe`, `burn-away`, `crt-off`, `diamond-wipe`, `iris`, `pixel-dissolve`, `star-iris`, `blinds`), **11 `pickups/*`** (`power-star`, `crystal-shard`, `loot-beam`, `potion`, `xp-orb`...), **5 `projectiles/*`** (`bullet-tracer`, `flare`, `muzzle-pistol/shotgun/smg`), **5 `water/*`** (`ripples`, `waterfall`, `fountain`, `drip`, `rain-splash`), **4 `weather/*`** (`rain`, `snow`, `clouds`, `fireflies`), **4 `fire/*`**, **3 `scifi/*`** (`hologram`, `jetpack`, `teleporter-pad`), **2 `explosions/*`** (`firework-rocket`, `barrel-explosion`), `impacts/shield-block`, `nature/toxic-puddle`, và 12 `moves/*`.
   - **37 hiệu ứng có `meta.actor` bị bỏ qua oan** (`thunderclap`, `charge-up`, `electrified`, `blink-in/out`, `divine-shield`, `halo`, `resurrection`, `freeze`, `hit-flash`, `glitch`, `warp-in/out`, `curse`, `life-steal`, `13 status/*`, `5 spawn/*`). Qua kiểm tra trực tiếp [actor.js](../ENGLISHTRACKER_NEXTJS/src/lib/pixelfx/core/actor.js) và [fx.js](../ENGLISHTRACKER_NEXTJS/src/lib/pixelfx/core/fx.js): các hiệu ứng này **chỉ đọc mặt nạ hình dáng (silhouette mask) qua `o.actor`**, không tự vẽ hình nhân dummy trừ vài effect đặc thù! Chỉ cần truyền **Chibi Silhouette Proxy `o.actor`** (kích thước khớp chibi `64×48`) + test kiểm chứng không lộ dummy là mở khóa được ngay ~30+ hiệu ứng cực chất.

3. **Bỏ quên 27 bảng màu Hue-Shifted `PAL.*` của `pixelfx`:**
   - `FxCue.palette` hiện chỉ cho chọn `'hero' | 'spark' | 'own'`, đồng thời `heroRamp()` nhân RGB tuyến tính (`0.3` / `0.6`) làm màu xỉn bùn và nhuộm **mọi chiêu của 1 hero cùng 1 màu duy nhất**.
   - Hậu quả: Gojo tung *Lapse Blue*, *Reversal Red*, *Hollow Purple* đều ra 1 màu như nhau; Todoroki tung băng & lửa không tách 2 cực `PAL.ice` / `PAL.fire`; Tanjiro chuyển từ Hơi thở Nước (`PAL.water`) sang Hinokami Kagura (`PAL.fire` + `PAL.gold`) không đổi khí chất.

4. **100 Ulti đang bị "đúc chung 1 khuôn" (Cookie-Cutter):**
   - Gần như toàn bộ 100 Ulti đều đi đúng nhịp `0.02 → 0.30 → 0.50 impactFrame → 0.53 → 0.65` (**`impactFrame` bị lặp 102 lần**!).
   - Mọi effect đổ chung vào 1 canvas `z-index: 4` (chưa dùng `fx.draw(frame, 'back')` có sẵn trong `fx.js`), thiếu phân tầng nền/tiền cảnh, thiếu cảnh cắt màn hình (`transitions/*`) và thiếu đồng hành (`critters/*`).

---

### 1.2. Tổng Hợp Phản Biện Hội Đồng Chuyên Gia (4+ Góc Nhìn Độc Lập)

| Vai trò | Luận điểm cốt lõi | Cảnh báo / Phản biện sắc bén |
|---|---|---|
| **Senior Architect** | Chọn **100% Parametric Procedural Weapon Forge** + **Worker-only Scoped `pixelfx`** + mở rộng contract `FxCue` (`layer`, `palette: PalId`, `at`, `motion`). | Phản đối kịch liệt việc nhét PNG sprite từ repo ngoài vào tay hero `64×48` xoay góc động: chắc chắn gây mixel, lệch viền `#090b12` và giật màn hình Lobby 100 thẻ. |
| **Game / VFX Designer** | Phá bỏ khuôn Ulti 5-phase lặp `impactFrame` ×102 bằng **10 Ulti Director Archetypes** (Domain Override, Dual-Element Convergence, Iaido Delayed Cut, Summon/Critter Swarm, Beam Overdrive, Chrono Glitch, Colossal Drop, Fortress Counter, Stand/Barrage Rush, Musical/Script Finale). | Hạ tần suất `impactFrame` từ 102 xuống ~18–22 hero tiêu biểu nhất để lấy lại sức nặng điện ảnh; mỗi hero dùng tối đa 2–3 `PAL.*` có chủ đích. |
| **Skeptic Game-Art Director** | **Đột phá sáng tạo:** Kết hợp **Vũ khí Tiến hóa theo Form/Streak (Form 1→4)** + **Triệu hồi đồng hành `critters/*`** (bay sau lưng chibi khi vào Form 3+ và bồi đòn lúc Ulti). | Không import bừa đủ 244 module vào bundle chính; chỉ tuyển nhóm hiệu ứng đắt giá và lazy/worker-load; cảnh báo rủi ro bản quyền IP nếu chép nguyên tên thương mại (khuyến nghị giữ *homage* silhouette + biệt danh Việt hóa thông minh). |
| **Frontend Pixel Art (Impeccable)** | Bảo vệ tuyệt đối **3-Tier Luminance** (`Static Stage L=8–18%` → `backCanvas opacity <= 0.50 / 0.75 Ulti` → `Actors + frontCanvas`). | Tạo dấu ấn nhận diện rõ ngay trong **400–600ms đầu** để học viên hay bấm `Enter`-skip nhanh vẫn cảm nhận trọn bản sắc từng hero. |
| **QA / Performance (Critic)** | Xóa vĩnh viễn eager `warmUp()` toàn catalog trong Worker; thay bằng **Scoped On-Demand Warm-Up** (chỉ 10–18 fx của Hero + Boss trận hiện tại) + LRU cache. | 4 quả bom phải chặn: (1) Treo Worker 3–6s nếu warm-up 244 fx, (2) Lộ dummy body ở nhóm `meta.actor`, (3) `MAX_LIVE=14` cắt cụt Ulti giữa chừng nếu không tách ngân sách `back(6)/front(12)`, (4) Giật Lobby khi render 100 thumbnail cùng lúc. |
| **BA Experience Analyst** | Khóa nguyên tắc **Learning-First**: Đòn thường ngắn gọn (micro-dopamine không làm chậm tốc độ gõ SRS), chỉ bung cao trào ở Finisher/Ulti; tuyệt đối không che khu vực từ vựng `.controls`. | Cần chốt dứt điểm chính sách sửa ~16 hero đang lệch vũ khí/tạo hình (vì liên quan dữ liệu học viên cũ đã unlock hero đó trong PostgreSQL). |

> [!IMPORTANT]
> **6 Bất Biến Kỹ Thuật Khóa Cứng Từ Hội Đồng**
> 1. **Main Bundle Nhẹ:** `PFX` chỉ nằm trong **Worker chunk**; main route JS chỉ tăng `<= +25 KB` gzip cho 100 weapon recipes + hero-identity data.
> 2. **Scoped Warm-Up & RAM:** Warm-up trận `<= 150 ms` nền, Worker heap `< 40 MB`, P95 paint `<= 8 ms` (desktop) / `<= 12 ms` (mobile), `0 ms` khi đang gõ từ.
> 3. **Zero Stock Dummy:** Mọi effect trong 37 module `meta.actor` đều phải dùng **Chibi Silhouette Proxy** + unit test pixel xác nhận `0/100` hero lộ hình nhân dummy.
> 4. **No Mixels & Lobby Mượt:** Khóa integer `pxScale: 1 | 2 | 3`, `0` `ctx.rotate()` trên bitmap ngoài, `0` `ctx.shadowBlur`, viền mực `#090b12`; render 100 thẻ Lobby `< 120 ms`.
> 5. **Zero Business Mutation & Enter-Skip `< 16 ms`:** Không đổi điểm, EXP, SRS 5 mốc, tim, Ghost Race; `Enter` dọn sạch cả `live` & `queued` trên cả 2 canvas tức thì.
> 6. **Accessible & Fallback:** Tôn trọng `prefers-reduced-motion: reduce` (chế độ `still`, tắt rung/chớp/weather loop) và tự hạ tầng hiệu ứng trên mobile yếu.

---

## Phần 2: Kiến Trúc Khai Thác 244 Hiệu Ứng & 27 Palette (`patch-gg/pixelfx`)

### 2.1. Phân Loại Toàn Bộ 244 Hiệu Ứng `pixelfx` & Kế Hoạch Mở Khóa

Dựa trên kiểm toán thực tế 20 danh mục trong `E:\English\pixelfx\src\fx`:

| Nhóm `pixelfx` | Tổng | Đã dùng | Chưa dùng (Body-free) | Chưa dùng (`meta.actor`) | Chiến lược sử dụng cho 100 Hero |
|---|---:|---:|---|---|---|
| `melee` | 12 | 12 | — | — | Giữ đủ 12; mở khóa nhuộm 27 `PAL.*` thay cho `heroRamp`. |
| `arcane` | 12 | 10 | — | `blink-in`, `blink-out` | **Mở khóa `blink-in/out`** (qua Chibi Proxy) cho Minato Flying Raijin, Ichigo Shunpo, Killua, Gojo, Cid, Jinwoo. |
| `critters` | 12 | **0** | **12** (`bat`, `bird`, `butterfly`, `eyeball`, `fish-school`, `flying-skull`, `frog`, `ghost`, `jellyfish`, `slime`, `snake`, `wisp`) | — | **MỎ VÀNG CHƯA KHAI THÁC!** Dùng làm **Linh thú / Thức thần / Đồng hành Form 3+ & Ulti**: `butterfly` (Shinobu, Mitsuri), `slime` (Rimuru), `frog` (Naruto, Megumi), `snake` (Sasuke, Megumi), `eyeball` (Gojo, Sasuke, Kakashi, Aizen), `flying-skull` (Sukuna, Kenpachi, Jinwoo), `bird` (Ikki, Yuno, Asuna), `bat` (Raizel, Alucard vibe), `fish-school` (Bam, Noelle), `ghost` (Igris, Jinwoo, Subaru), `jellyfish` (Khun, Tatsumaki), `wisp` (Okumura Rin, Ace, Natsu, Rengoku). |
| `transitions` | 10 | **0** | **10** (`slash-wipe`, `shatter-wipe`, `glitch-wipe`, `burn-away`, `crt-off`, `diamond-wipe`, `iris`, `pixel-dissolve`, `star-iris`, `blinds`) | — | **MỎ VÀNG ULTI!** Tạo cú cắt màn hình điện ảnh ở mốc `0.48–0.52` thay cho `impactFrame` ×102: `slash-wipe` (Zoro/Zenitsu/Sukuna/Yami/Levi), `shatter-wipe` (Aizen/Gojo/Todoroki), `glitch-wipe` (Lucy/John Doe/Cheon Yeo-woon/Cid), `burn-away` (Roy Mustang/Ace/Rengoku/Escanor), `star-iris` (Sailor Moon/Seiya/Miku/Kirito), `crt-off` (Bulma/Senku), `pixel-dissolve` (Rimuru/Kim Dokja/Subaru), `iris` (Luffy Gear 5!). |
| `weather` | 12 | 8 | **4** (`clouds`, `fireflies`, `rain`, `snow`) | — | Đủ 12 weather cho `backCanvas` (`z-2`): `fireflies` (Ace Hotarubi, Mitsuri), `rain` (Giyu, Ichigo, Sasuke), `snow` (Muichiro, Yu Iseol, Todoroki), `clouds` (Luffy Gear 5, Rudeus, Goku). |
| `water` | 12 | 7 | **5** (`drip`, `fountain`, `rain-splash`, `ripples`, `waterfall`) | — | `ripples` (Giyu Dead Calm!), `waterfall` (Tanjiro Waterfall Basin, Shiryu Rozan Sho Ryu Ha!), `fountain` (Bam, Noelle, Rimuru), `rain-splash` (Rudeus Cumulonimbus). |
| `projectiles` | 13 | 8 | **5** (`bullet-tracer`, `flare`, `muzzle-pistol`, `muzzle-shotgun`, `muzzle-smg`) | — | Tạo khác biệt rõ cho nhóm Tech/Firearms/Bom: Bulma, Senku, Reze, Bakugo, Lucy, Lloyd. |
| `scifi` | 12 | 5 | **3** (`hologram`, `jetpack`, `teleporter-pad`) | `glitch`, `scanner`, `warp-in`, `warp-out` | `hologram`/`scanner` (Lucy, Khun Lighthouse, Bulma, Senku, Cheon Yeo-woon), `jetpack` (Bakugo/Simon), `teleporter-pad`/`warp-in` (Minato, Rimuru, Bulma Time Machine). |
| `pickups` | 11 | **0** | **11** (`power-star`, `crystal-shard`, `loot-beam`, `potion`, `xp-orb`, `gem-spin`, `key-glint`, `chest-open`, `coin-spin`, `collect-burst`, `heart-pickup`) | — | Dùng sáng tạo làm **đạo cụ kỹ năng**: `power-star` (Sailor Moon/Seiya/Miku/Yuno Star Magic), `crystal-shard` (Todoroki/Khun/Asuna), `potion` (Senku/Rimuru), `loot-beam` (Jinwoo/Bell/Naofumi/Kim Dokja), `coin-spin` (Lloyd Frontera!). |
| `holy` | 10 | 5 | — | `blessing`, `divine-shield`, `halo`, `heal`, `resurrection` | Mở khóa `divine-shield` (Naofumi, Gojo Infinity, Shiryu), `halo` (Netero Guanyin, Sailor Moon, Escanor), `resurrection` (Ikki Phoenix Rebirth!, Subaru Return by Death!). |
| `lightning` | 11 | 8 | — | `charge-up`, `electrified`, `thunderclap` | Mở khóa qua Chibi Proxy: `thunderclap` (Zenitsu, Sasuke Kirin, Kaido), `electrified` (Killua Godspeed, Yoruichi, Deku Full Cowl), `charge-up` (Goku, Vegeta, Gon). |
| `fire` | 12 | 8 | **4** (`brazier`, `campfire`, `candle`, `torch`) | — | Props nền & aura tĩnh cho Rengoku, Ace, Mustang, Natsu. |
| `explosions` | 12 | 10 | **2** (`barrel-explosion`, `firework-rocket`) | — | `firework-rocket` cho Uzui Tengen (Sound Breathing pháo hoa!), Reze, Bakugo, Bulma. |
| `ice` | 10 | 9 | — | `freeze` | Mở khóa `freeze` lên Boss cho Todoroki, Khun, Muichiro, Rudeus. |
| `impacts` | 11 | 9 | **1** (`shield-block`) | `hit-flash` | `shield-block` cho Naofumi, Shiryu, Gojo, Igris, Han Sooyoung. |
| `nature` | 13 | 12 | **1** (`toxic-puddle`) | — | `toxic-puddle` cho Shinobu (Wisteria Poison), Shino, Rimuru, Mei Chang. |
| `shadow` | 12 | 10 | — | `curse`, `life-steal` | Mở khóa `curse` (Sukuna, Megumi, Naofumi Wrath Shield, Subaru) & `life-steal` (Raizel Blood Field, Rimuru Predator, Jinwoo). |
| `spawn` | 10 | 4 | **1** (`coin-drop`) | `disintegrate`, `dissolve-burn`, `respawn-beam`, `shatter-death`, `soul-rise` | `soul-rise` (Jinwoo Arise!, Maka Soul Eater, Ichigo), `disintegrate` (Rimuru Disintegration!, Cid Atomic), `dissolve-burn` (Mustang, Ace), `shatter-death` (Aizen, Todoroki). |
| `status` | 13 | **0** | — | **13** (`bleeding`, `burning`, `charmed`, `confused`, `cursed`, `frozen`, `haste`, `petrified`, `poisoned`, `rage`, `sleep`, `slowed`, `stunned`) | **Dấu ấn trạng thái sau Finisher/Ulti (1.2s trên Boss hoặc Hero qua Proxy):** `petrified` (Senku Medusa!), `charmed` (Mitsuri/Miku/Hisoka), `bleeding` (Guts/Denji/Sukuna/Raizel), `burning` (Mustang/Ace/Rengoku), `poisoned` (Shinobu), `rage` (Guts/Kenpachi/Gon/Naofumi Wrath), `haste` (Killua/Levi/Zenitsu/Lucy), `confused` (Aizen Kyoka Suigetsu!), `cursed` (Sukuna/Miroku). |
| `moves` & `ui` | 24 | **0** | 23 (`moves/*` 12 + `ui/*` 11) | `ui/level-up` | **Chọn lọc hẹp:** Chỉ lấy `ui/exclamation` (parry/crit), `ui/heart-lost`, `ui/confetti` (Miku/Luffy/Lloyd), `ui/level-up` (Jinwoo/Bell); **KHÔNG vendor** các `moves/*` có khung xương animation trùng lặp với rig chibi của mình. |

> **Kết luận Vendor:** Nâng từ **125 → ~205/244 hiệu ứng** (100% có hero cụ thể dùng, loại ~39 module dư thừa/UI-trùng hoặc stickman-cứng).

---

### 2.2. Nâng Cấp Schema `FxCue` & Hệ Thống 27 Bảng Màu `PAL.*`

Mở rộng [hero-identity/types.ts](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/hero-identity/types.ts) (tương thích ngược 100%):

- **`palette?: 'hero' | 'spark' | 'own' | PalId`:** Hỗ trợ gọi thẳng **27 hue-shifted `PAL.*`** (`fire`, `ember`, `lava`, `smoke`, `dust`, `ice`, `water`, `electric`, `volt`, `poison`, `holy`, `heal`, `arcane`, `shadow`, `blood`, `earth`, `stone`, `gold`, `leaf`, `wood`, `metal`, `bone`, `neon`, `cyber`, `matrix`, `candy`, `night`) trên từng chiêu và từng phase Ulti.
- **`layer?: 'back' | 'front'`:** Mặc định weather/circle/domain/summon-bg đi vào `backCanvas` (`z-index: 2`, `12–15 Hz`, `opacity <= 0.50` thường / `0.75` Ulti); đòn đánh/slash/projectile/transition đi vào `frontCanvas` (`z-index: 4`, `30–60 Hz`). Tận dụng luôn `fx.draw(frame, 'back' | 'front')` có sẵn trong `pixelfx/core/fx.js`.
- **`at?: 'boss' | 'hero' | 'floor' | 'screen' | 'mid' | 'sky'` & `motion?: 'static' | 'travel' | 'arc' | 'drop'`:** Cho phép đòn hội tụ ở giữa sàn (`'mid'` — Gojo Hollow Purple, Todoroki Flashfreeze), rơi từ trời (`'sky'` — Escanor Cruel Sun, Luffy Bajrang Gun, DIO Road Roller), hay bay vòng cung (`'arc'` — Hisoka bài, Senku bình thuốc, Tengen bom).
- **`actorProxy?: 'hero' | 'boss'`:** Truyền mặt nạ silhouette chibi (`22×30`) hoặc Boss (`64×56`) vào `o.actor` để chạy nhóm `status/*`, `lightning/thunderclap`, `holy/divine-shield`, `arcane/blink-out` mà **không bao giờ vẽ stock dummy**.

---

### 2.3. 10 Khuôn Đạo Diễn Ulti (Ulti Director Archetypes)

Thay vì 100 Ulti đều là `0.02 → 0.30 → 0.50 impactFrame → 0.53 → 0.65`, mỗi hero chọn **1 trong 10 Archetype Đạo Diễn** với nhịp thời gian, chuyển cảnh và tương tác `back/front` riêng biệt:

```mermaid
flowchart LR
    U[Ulti Trigger] --> A1["1. Domain Override\n(iris/dissolve + weather back + kết liễu)"]
    U --> A2["2. Dual-Element Convergence\n(2 PAL đối lập gặp tại mid -> hợp nổ)"]
    U --> A3["3. Iaido Delayed Cut\n(blink-out -> im lặng -> slash-wipe -> nổ trễ)"]
    U --> A4["4. Critter / Summon Swarm\n(spawn-portal + đàn critters/* + status)"]
    U --> A5["5. Beam Overdrive\n(charge-up + god-rays -> beam xuyên màn)"]
    U --> A6["6. Chrono / Glitch Freeze\n(time-stop + glitch-wipe -> mưa đòn đồng loạt)"]
    U --> A7["7. Colossal Sky Drop\n(tối nền -> vật thể rơi từ sky + quake)"]
    U --> A8["8. Fortress / Tactical Counter\n(divine-shield + pickups/trận đồ -> phản đòn)"]
    U --> A9["9. Speed-Blitz Barrage\n(electrified/haste -> liên hoàn 6-8 điểm nổ)"]
    U --> A10["10. Theatrical / Musical Finale\n(star-iris/confetti + pháo hoa/nhạc/kịch bản)"]
```

- **Kiểm soát `impactFrame`:** Giảm từ **102 lần** xuống còn **~20 hero hạng nặng** (Saitama, Goku, Gojo, Sukuna, Luffy, Ichigo, Guts, Cid, Saitama, Zenitsu, Levi, Gon, Kenshiro, Escanor, Simon, Jinwoo, Netero, DIO, Tanjiro, Asta) để mỗi lần chớp đảo màu thực sự gây "nổi da gà".

---

## Phần 3: Kiến Trúc 100 Vũ Khí Độc Bản & Đánh Giá Repo Pixel Mở

### 3.1. Đánh Giá Các Repo Tài Nguyên Pixel Mã Nguồn Mở (MIT / CC0)

| Repo / Nguồn Mở | Giấy phép | Nội dung nổi bật | Phán quyết Hội đồng cho ME ENGLISH |
|---|---|---|---|
| **[patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)** | **MIT** | 244 hiệu ứng procedural JS + 27 hue-shifted `PAL.*`, zero ảnh, hỗ trợ recolor & `back`/`front` layer | **LÕI CHÍNH VFX (Vendor ~205/244 trong Worker).** |
| **[skulitom/Pixelbolt](https://github.com/skulitom/Pixelbolt)** | **MIT** | Toolkit công thức JSON sinh sprite/item/atlas pixel chuẩn lưới, có CLI build-time | **NÊN THAM KHẢO PATTERN** cho cấu trúc JSON recipe của Parametric Weapon Forge (không cần kéo runtime). |
| **[zfedoran/pixel-sprite-generator](https://github.com/zfedoran/pixel-sprite-generator)** & **[KilledByAPixel/ZzSprite](https://github.com/KilledByAPixel/ZzSprite)** | **MIT** | Thuật toán sinh đối xứng & outline pixel-art siêu nhẹ trong JS | **NÊN THAM KHẢO THUẬT TOÁN** để tự động đóng viền mực `#090b12` & shading 3 bậc hue-shifted trong `hero-chibi.ts`. |
| **[0x72 DungeonTileset II](https://0x72.itch.io/dungeontileset-ii)** & **[Kenney Tiny Dungeon / Roguelike](https://kenney.nl/assets)** | **CC0** | Bộ vũ khí, khiên, trượng, rìu, giáo, prop hầm ngục `16×16` sắc nét, sạch bản quyền | **KHÔNG gắn lên tay hero xoay góc** (sẽ gây mixel); **RẤT TỐT** làm **tài liệu tham khảo silhouette** hoặc **prop tĩnh trang trí nền 8 đấu trường Boss (`Static Pixel Stage`)** & **Icon Armory `16×16`** trong Lobby. |
| **[DCSS (Dungeon Crawl Stone Soup) Tiles](https://github.com/crawl/crawl)** | **CC0** | Hàng ngàn icon vũ khí/phép thuật `32×32` đa dạng chủng loại (tích trượng, rìu đôi, liềm, roi, sách ma đạo...) | Chỉ dùng làm **thư viện tham khảo hình khối** khi vẽ recipe vũ khí độc dị (32×32 quá to so với tay chibi `64×48`). |
| **[Universal LPC Spritesheet](https://github.com/sanderfrenken/Universal-LPC-Spritesheet-Character-Generator)** & **[doficia/project-cordon-sprites](https://github.com/doficia/project-cordon-sprites)** | **CC0 / OGA-BY** | Kho vũ khí cận chiến, súng, công cụ, giáp đa tầng | Chỉ tham khảo hoặc lấy icon tĩnh nếu chốt phương án Hybrid; không dùng làm sprite nhân vật chiến đấu. |

> [!WARNING]
> **Quy tắc "No Mixels" của Hội đồng:** Vũ khí cầm trên tay chibi `64×48` chỉ chiếm khoảng `14–28` art-pixel và phải xoay theo `rig.wa` liên tục trong combo. Xoay ảnh PNG từ repo ngoài bằng `ctx.rotate()` sẽ làm nhòe hạt pixel và lệch viền `#090b12`. Do đó, **100% vũ khí trên tay nhân vật PHẢI dựng bằng Parametric Pixel-Weapon Forge thuần lưới pixel nguyên**.

---

### 3.2. Kiến Trúc `Parametric Pixel-Weapon Forge` (100 Vũ Khí Độc Bản + Tiến Hóa Form 1→4)

Thay thế `WARRIOR_WEAPON: Record<id, WeaponKind>` + `drawWeapon` hiện tại bằng **`HERO_WEAPON_FORGE: Record<WarriorArchetypeId, WeaponBlueprint>`**, trong đó mỗi hero sở hữu **1 công thức độc bản** kết hợp:
- **`archetype` (20 Bộ Dựng Hình Chuyên Biệt — xóa bỏ hoàn toàn `if (isHandWeapon) return;`):**
  1. `katana_nichirin`: Katana cong nhẹ có sống kiếm 3 bậc, hình chắn tay (tsuba) riêng (hoa mặt trời, ngọn lửa, lục giác, cánh bướm, sóng nước) & dây quấn tsuka.
  2. `great_cleaver`: Đại đao/đại kiếm bản 4–5px có rãnh máu, khuyết lưỡi, đầu vuông (Zangetsu, Dragonslayer, Demon-Slayer Asta, Nozarashi có răng cưa).
  3. `twin_blades`: Song kiếm/song đoản/song châm 2 tay 2 màu riêng biệt (Kirito đen-xanh ngọc, Tengen song đao nối xích, Jinwoo song đoản Kasaka/Knight Killer, Levi ODM có dây móc).
  4. `triple_katana`: Tam kiếm Zoro — 2 thanh 2 tay + **thanh Wado Ichimonji ngậm ngang miệng** có vệt khí xanh/tím khi Form 3+.
  5. `whip_ribbon`: Kiếm roi uốn sin động theo `time` (Mitsuri kiếm dẻo hồng, Lucy dây Monowire cam, Hisoka sợi Bungee Gum tím, Hashirama dây mộc).
  6. `polearm_spear`: Thương/Kích/Đinh ba/Tích trượng với mũi riêng (Gae Bolg gai đỏ, Black March kim vàng, Shakujo 6 vòng đồng, Băng thương Khun, Thạch thương Rak, Gậy Như Ý/Trượng Rudeus).
  7. `reaper_scythe`: Lưỡi hái 2 tầng lưỡi cong + đuôi khói (Soul Eater lưỡi đen-đỏ, Juuzou Jason XIII lưỡi vuông gập).
  8. `war_axe_hammer`: Thần phủ / Song rìu Viking / Búa chiến (Rhitta rìu vàng 1 tay của Escanor, Song rìu Thorkell).
  9. `heavy_shield`: **Khiên tháp / Khiên Rồng** gắn trước tay trái (Naofumi Khiên Xanh có viên ngọc đỏ/xanh ở tâm, chuyển Khiên Phẫn Nộ đen-đỏ ở Form 4; Shiryu Khiên Rồng ngọc bích).
  10. `chainsaw_drill`: **Cơ giới có hoạt ảnh 2-frame sống động** (Denji 2 lưỡi cưa mọc từ 2 cẳng tay + vây cưa trên đầu ở Form 4!; Simon mũi khoan Core Drill xoắn phát sáng xanh lục phóng to thành Giga Drill!).
  11. `firearm_grenade`: Súng năng lượng / Găng lựu đạn / Chốt bom (Bakugo **2 găng lựu đạn khổng lồ màu xanh rêu-cam**, Reze cổ chốt bom + tay tóe tia lửa, Bulma súng laser Capsule Corp).
  12. `automail_alchemy`: Tay cơ khí Automail biến hình thành lưỡi kiếm khuỷu tay (Edward Elric) hoặc **Găng tay vải trắng in vòng ấn giả kim đỏ** (Roy Mustang).
  13. `fist_aura_gear`: **XÓA BỎ TAY KHÔNG TRỐNG TRƠN!** Vẽ chi tiết găng đỏ Saitama, băng quấn xanh lục + găng sắt Air Force Deku, găng thép đỏ đấm bốc Ippo, móng sét trắng Killua, nắm đấm bốc lửa Natsu/Ace, nắm đấm Haki đen-đỏ/khói trắng Gear 5 Luffy, móng hổ vàng Yoruichi, nắm đấm tinh tú Seiya, vòng tay bóng khí Goku/Vegeta.
  14. `flame_kick_gear`: **Dành riêng cho Sanji (và cước pháp):** Hai tay đút túi/thủ thế lịch lãm, **chân phải bọc vòng lửa cam (Form 1–2) → lửa xanh lam-trắng Ifrit Jambe (Form 3–4)** + vệt tia lửa dưới gót!
  15. `hand_seal_orb`: **Dành riêng cho Chú thuật/Siêu năng/Niệm:** Tay kết ấn rõ nét + **vật thể nguyên tố quay quanh tay** (Gojo cầu xanh-đỏ quay 2 tay, Tatsumaki hào quang xanh ngọc + đá bay, Uraraka 5 đệm ngón hồng + đá nổi, Gon quả cầu khí Jajanken vàng-cam, Kenshiro 7 điểm sao Bắc Đẩu trên tay).
  16. `throwing_arsenal`: Phi tiêu / Kunai 3 ngạnh vàng có bùa đỏ (Minato Flying Raijin!), Kunai + Rasengan xanh trên lòng bàn tay (Naruto), 4 lá bài bích-cơ bay xòe quạt (Hisoka), 3 con dao ném vàng lơ lửng (DIO), Song châm vàng mũi nhọn (Yor Forger), 5 sợi xích gắn mũi tên/thập giá/đầu nhọn trên 5 ngón (Kurapika).
  17. `grimoire_script_pen`: Sách mở trang lơ lửng + vũ khí phụ (Kim Dokja **Kiếm Unbroken Faith + bảng cửa sổ kịch bản xanh**, Han Sooyoung **Bút mực đen + trang bản thảo bay**, Noelle **Grimoire + Thủy thương Valkyrie**, Desir **Vòng ma trận đa tầng**, Sai **Bút lông đại tự + cuộn tranh mực**).
  18. `tech_gadget_blueprint`: Bình hóa chất + gậy điện Senku, Xẻng vàng thần thánh (The Holy Shovel!) + bản vẽ xanh Lloyd Frontera, Micro không dây + thanh hành baro xanh ngọc Hatsune Miku, Cờ-lê & Capsule Bulma.
  19. `summon_orbit_companion`: **Vũ khí + Vật thể bay quỹ đạo sau lưng chibi:** Slime xanh Rimuru lơ lửng bên vai, Khối vuông xanh Lighthouse bay cạnh Khun, 2 thanh kiếm hoa mai xoay quanh Yu Iseol, Đôi cánh Phượng Hoàng lửa sau lưng Ikki, Vòng hào quang trăm tay Quan Âm sau lưng Netero, Đôi cánh ác quỷ đen sau lưng Asta.
  20. `rapier_needle_jian`: Kiếm mảnh quý tộc có chuôi rổ bảo vệ (Asuna Lambent Light có rãnh sáng xanh, Shinobu lưỡi kim đầu nhọn nhỏ độc tím, Chung Myung kiếm Hoa Sơn có tua đỏ bay, Jin Mu-won kiếm đen Snow Flower, Cid kiếm đen nhánh Slime Sword, Aizen kiếm Kyoka Suigetsu có vân sương mù).

- **Cơ chế Tiến Hóa Vũ Khí Theo Form 1 → 4 (Gắn liền Streak học từ vựng):**
  - **Form 1 (Khởi đầu):** Vũ khí cơ bản đúng nguyên tác, viền mực `#090b12`, độ dài chuẩn.
  - **Form 2 (Combo 3+):** Xuất hiện 1px pixel rim-light theo `PAL.*` chính + tia lửa/hạt nguyên tố liếm dọc lưỡi/nắm đấm.
  - **Form 3 (Combo 6+):** Vũ khí **thức tỉnh hình thái** (Bankai / Shikai / Gear / Devil Union / Đổi màu lưỡi sang trạng thái thức tỉnh / Bật vật thể quỹ đạo).
  - **Form 4 (Combo 10+ / Max):** Vũ khí đạt **Hình thái Tối Thượng** + tự động triệu hồi **Linh thú / Thức thần đồng hành (`pixelfx/critters/*`)** bay sau lưng chibi trên `backCanvas`!

---

## Phần 4: Ma Trận Nâng Cấp Toàn Diện 100/100 Hero (16 Trường Phái)

> **Quy ước ký hiệu:**
> - `[SỬA LỆCH]`: Hero đang bị lệch vũ khí hoặc tạo hình giữa `warrior-weapons.ts`/`warrior-expansion.ts` và `hero-identity/*`, đề xuất chuẩn hóa dứt điểm.
> - **Bảng màu `PAL.*`:** Dùng trực tiếp 27 ramp hue-shifted của `pixelfx` (`PAL.water`, `PAL.fire`, `PAL.volt`, `PAL.arcane`, `PAL.shadow`, `PAL.blood`, `PAL.ice`, `PAL.gold`, `PAL.holy`, `PAL.heal`, `PAL.neon`, `PAL.cyber`, `PAL.matrix`, `PAL.poison`, `PAL.leaf`, `PAL.earth`, `PAL.stone`, `PAL.metal`, `PAL.bone`, `PAL.ember`, `PAL.lava`, `PAL.smoke`, `PAL.dust`, `PAL.electric`, `PAL.wood`, `PAL.candy`, `PAL.night`).

---

### 1. Trường Phái `breathing` — Hơi Thở Diệt Quỷ (10 Hero · *Kimetsu no Yaiba*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 1 | `water_breather` · **Tomioka Giyu** | `nichirin` → **Nichirin Xanh Chàm** (tsuba lục giác) → Form 4: Rồng nước quấn sống kiếm | `water` + `ice` | Dead Calm dùng `water/ripples` + `impacts/parry`; `rain` trên `back` | **Domain Override:** `weather/rain` (`back`) → `water/ripples` (Tĩnh lặng) → `transitions/slash-wipe` (`water`) → `water/wave-crash` + `critters/fish-school` (`water`) |
| 2 | `flame_pillar` · **Rengoku Kyojuro** | `flamekatana` → **Nichirin Hỏa Ngục** (tsuba ngọn lửa vàng-đỏ) → Form 4: Lưỡi cháy trắng-cam | `fire` + `gold` | `critters/wisp` (`fire`) làm hỏa hồn; `status/burning` lên Boss | **Beam Overdrive:** `fire/fire-ring` (`back`) → `transitions/burn-away` → `fire/flamethrower` + `fire/fire-tornado` + `spawn/dissolve-burn` (`ember`) |
| 3 | `thunder_ronin` · **Agatsuma Zenitsu** | `nodachi` → **Nichirin Tia Sét Vàng** (lưỡi đen sọc sét vàng) → Form 4: Lôi Long quấn lưỡi | `volt` + `electric` | `lightning/charge-up` + `lightning/electrified` (cúi thấp tụ sét) | **Iaido Delayed Cut:** `arcane/blink-out` (`volt`) → 180ms im lặng → `transitions/slash-wipe` (`volt`) → `lightning/thunderclap` + `impactFrame` → `lightning/lightning-strike` |
| 4 | `emerald_saber` · **Shinazugawa Sanemi** | `zsaber` `[SỬA LỆCH]` → **Nichirin Lục Phong Răng Cưa** (tsuba 8 cánh) → Form 4: Lốc xanh bọc lưỡi | `leaf` + `heal` | `status/bleeding` (`leaf`) + `nature/leaf-storm` đảo chiều | **Speed-Blitz Barrage:** `weather/falling-leaves` (`leaf`, `back`) → `melee/claw-swipe` ×3 → `nature/tornado` (`heal`) + `transitions/slash-wipe` (`leaf`) |
| 5 | `crimson_moon` · **Uzui Tengen** | `cleaver` → **Song Đại Đao Nối Xích Vàng** (2 tay 2 đại đao khuyết bán nguyệt + xích vàng) | `gold` + `fire` | `explosions/firework-rocket` + `explosions/barrel-explosion` (bom hạt nổ) | **Theatrical Finale:** `ui/confetti` (`gold`, `back`) → `explosions/firework-rocket` ×3 → `transitions/diamond-wipe` (`gold`) → `explosions/firework-burst` + `big-explosion` |
| 6 | `lunar_samurai` · **Kokushibo** | `katana` → **Huyết Nhục Trường Kiếm Lục Nhãn** (lưỡi dài có chấm mắt vàng) → Form 4: Mọc nhánh gai | `arcane` + `blood` | `critters/eyeball` (`blood`) lơ lửng + `projectiles/energy-disc` dày đặc | **Domain Override:** `shadow/eclipse` (`blood`, `back`) + `weather/cherry-blossoms` (`arcane`) → `transitions/slash-wipe` (`arcane`) → `melee/spin-slash` + `shadow/dark-explosion` |
| 7 | `sun_breath` · **Kamado Tanjiro** | `nichirin` → **Nichirin Hắc Kiếm (Tsuba Rengoku lửa)** → Form 4: **Hách Đao Đỏ Rực** | `water` → `fire` + `gold` | **Đa nguyên tố:** Chiêu 1–2 dùng `PAL.water` + `water/waterfall`; Chiêu 3–6 bùng `PAL.fire`/`gold` | **Dual-Element Convergence:** `water/whirlpool` (`water`, `back`) bị xé bằng `transitions/burn-away` → `holy/sunburst` (`gold`) + `fire/fire-tornado` (`fire`) + `impactFrame` |
| 8 | `mist_breath` · **Tokito Muichiro** | `katana` → **Nichirin Bạch Vụ** (tsuba hình chữ nhật rỗng) → Form 4: Ẩn hiện trong sương | `ice` + `smoke` | `arcane/blink-out` (`ice`) + `weather/snow` nhẹ + `status/slowed` | **Iaido Delayed Cut:** `weather/fog` (`ice`, `back`) che nửa sân → `arcane/blink-in` sau lưng Boss → `transitions/blinds` (`ice`) → `melee/double-slash` + `ice/ice-shatter` |
| 9 | `insect_breath` · **Kocho Shinobu** | `rapier` → **Nichirin Độc Châm Cánh Bướm** (lưỡi kim cực mảnh chỉ có mũi rộng) | `arcane` + `poison` | **Đàn `critters/butterfly` (`arcane` + `neon`)** + `nature/toxic-puddle` + `status/poisoned` | **Critter Swarm:** `critters/butterfly` ×3 bay vòng (`back`) → `melee/thrust` liên hoàn → `nature/poison-cloud` (`arcane`) + `status/poisoned` + `nature/acid-splash` |
| 10 | `love_breath` · **Kanroji Mitsuri** | `vine` `[SỬA LỆCH]` → **Kiếm Roi Hồng Luyến Uốn Sóng** (dải lưỡi hồng mềm rung hình sin) | `neon` + `candy` | `weather/cherry-blossoms` (`neon`) + `status/charmed` + `melee/whip-crack` (`neon`) | **Theatrical Finale:** `weather/cherry-blossoms` + `weather/fireflies` (`neon`, `back`) → `transitions/star-iris` (`neon`) → `melee/whip-crack` ×2 + `nature/healing-bloom` (`neon`) |

---

### 2. Trường Phái `ninja` — Nhẫn Thuật (8 Hero · *Naruto*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 11 | `spiral_ninja` · **Namikaze Minato** | `kunai` → **Phi Lôi Thần Tam Chĩa Vàng** (kunai 3 ngạnh có dải bùa trắng-đỏ) → Form 4: Đeo 2 thanh tỏa tia vàng | `volt` + `electric` | `arcane/blink-out` / `blink-in` (`volt`) + `scifi/teleporter-pad` (ấn dịch chuyển dưới chân Boss!) | **Iaido Delayed Cut:** `scifi/teleporter-pad` (`volt`, `floor`) → `arcane/blink-out` → `arcane/blink-in` ngay sát Boss → `transitions/slash-wipe` (`volt`) → `lightning/ball-lightning` (`electric`) |
| 12 | `nine_tails` · **Uzumaki Naruto** | `kunai` `[SỬA LỆCH]` → **Quả Cầu Rasengan Xanh + Kunai** → Form 4: **Áo Choàng Chakra Cửu Vĩ Vàng + Cầu Đạo Ngọc đen** | `electric` → `ember` + `gold` | **Đa nguyên tố:** Rasengan (`electric`), Gamabunta `critters/frog` (`ember`), Kurama `status/rage` (`gold`) | **Dual-Element Convergence:** `lightning/charge-up` (`gold`, `back`) + `critters/frog` (`ember`) → `projectiles/energy-disc` (`electric`, Rasenshuriken `travel`) → `explosions/nuke` (`gold`) |
| 13 | `storm_avenger` · **Uchiha Sasuke** | `chokuto` → **Thảo Thế Kiếm Kusanagi Đen-Tím** → Form 4: Lưỡi bọc sét Chidori & Hắc Viêm Amaterasu | `electric` + `shadow` | `critters/snake` (`shadow`), `critters/eyeball` (`blood` Sharingan), `fire/spirit-flame` (`shadow` Amaterasu) | **Colossal Sky Drop:** `weather/storm` (`electric`, `back`) + `lightning/storm-cloud` (`sky`) → `critters/eyeball` (`blood`) → `lightning/thunderclap` + `lightning/lightning-strike` (`electric`) |
| 14 | `scarlet_sharingan` · **Hatake Kakashi** | `chokuto` → **Đoản Đao Bạch Nha + Tay Phải Sét Raikiri** → Form 4: Đôi mắt Kamui xoáy tím | `electric` + `arcane` | `critters/eyeball` (`blood`) + `shadow/black-hole` (`arcane` Kamui) + `lightning/electrified` | **Chrono / Space Glitch:** `critters/eyeball` (`blood`) → `arcane/portal` (`arcane`, hút méo không gian) → `arcane/blink-out` → `lightning/thunderclap` (`electric`) + `transitions/iris` |
| 15 | `beast_tamer` · **Inuzuka Kiba** | `beastclaw` → **Song Vuốt Dã Thú + Akamaru (Bóng Trắng)** → Form 4: Xoáy Khuyển Song Đầu | `dust` + `ember` | `status/haste` + `melee/claw-swipe` liên hoàn + `nature/tornado` (`dust`) | **Speed-Blitz Barrage:** `explosions/smoke-bomb` (`dust`) → `melee/claw-swipe` ×3 → `nature/tornado` (`ember`) + `impacts/ground-slam` |
| 16 | `ink_painter` · **Sai** | `brush` → **Đại Bút Thấm Mực + Cuộn Tranh Siêu Thú** → Form 4: Rồng mực đen vây quanh | `smoke` + `bone` | `critters/bird` (`smoke`) + `critters/snake` (`smoke`) + `transitions/pixel-dissolve` (`smoke`) | **Critter Swarm:** `arcane/rune-circle` (`smoke`, `back`) → `critters/bird` + `critters/snake` (`smoke`) lao ra → `shadow/shadow-tendrils` (`smoke`) + `shadow/dark-explosion` (`bone`) |
| 17 | `insect_shifter` · **Aburame Shino** | `pincer` `[SỬA LỆCH]` → **Bàn Tay Đàn Bọ Ký Sinh (Kikaichu)** (khí đen-xanh bao 2 tay) | `poison` + `shadow` | `weather/fireflies` (`poison`) + `nature/toxic-puddle` + `shadow/life-steal` (`poison`) | **Critter Swarm:** `weather/fireflies` (`shadow`, `back`) → `nature/spore-burst` (`poison`) → `shadow/life-steal` (`poison`) + `nature/poison-cloud` (`shadow`) |
| 18 | `sprout_guardian` · **Senju Hashirama** | `vine` → **Cuộn Mộc Độn + Dây Leo Cổ Thụ** → Form 4: **Tiên Nhân Ấn trên trán + Rừng Cổ Thụ** | `leaf` + `wood` | `nature/root-snare` + `nature/thorns` + `holy/halo` (`gold` Tiên Thuật) | **Colossal Sky Drop:** `holy/halo` (`gold`, `back`) + `nature/root-snare` (`wood`, `floor`) → `nature/quake` → `impacts/heavy-landing` ×3 + `nature/earth-spike` (`wood`) |

---

### 3. Trường Phái `cosmo` — Khí Công & Tiểu Vũ Trụ (6 Hero · *Dragon Ball, Saint Seiya, Sailor Moon*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 19 | `sun_saiyan` · **Son Goku** | `ki` → **Khí Công Quyền + Gậy Như Ý (Form 1) → Hào Quang Siêu Saiyan Vàng / UI Bạc (Form 4)** | `gold` + `electric` | `lightning/charge-up` (`gold`) + `arcane/blink-out` (Dịch chuyển tức thời) + `weather/god-rays` | **Colossal Sky Drop + Beam:** `weather/clouds` + `weather/god-rays` (`electric`, `back`) → `pickups/xp-orb` (hút nguyên khí toàn sàn!) → `lightning/plasma-ball` (`sky` → `drop`) + `impactFrame` + `explosions/big-explosion` |
| 20 | `ki_master` · **Vegeta** | `ki` → **Đôi Tay Tụ Ki Tím-Vàng (Galick/Final Flash)** → Form 4: Khí Hoàng Tử Ultra Ego tím + Sét SSJ2 | `volt` + `arcane` | `lightning/electrified` (`volt`) + `arcane/arcane-missiles` (Big Bang barrage) + `status/rage` | **Beam Overdrive:** `lightning/charge-up` (`volt`, `back`) + `lightning/thunderclap` → `transitions/diamond-wipe` (`volt`) → `arcane/arcane-beam` (`volt`, toàn chiều ngang) + `explosions/plasma-explosion` |
| 21 | `pegasus_knight` · **Pegasus Seiya** | `starfist` → **Thánh Giáp Bạch Ngân + Nắm Đấm Sao Băng** → Form 4: **Thánh Giáp Vàng Nhân Mã có Cánh** | `electric` + `gold` | `pickups/power-star` (`electric`) + `weather/shooting-stars` + `projectiles/bullet-tracer` (`gold`) | **Speed-Blitz Barrage:** `weather/shooting-stars` (`electric`, `back`) → `transitions/star-iris` (`gold`) → `arcane/star-fall` + `projectiles/plasma-shot` ×5 + `holy/smite` (`gold`) |
| 22 | `dragon_emperor` · **Dragon Shiryu** | `dragonblade` `[SỬA LỆCH]` → **Khiên Rồng Ngọc Bích (tay trái) + Thủ Kiếm Excalibur Vàng (tay phải)** | `heal` + `gold` | `impacts/shield-block` (`heal`) + `water/waterfall` (Lư Sơn Thăng Long Bá chảy ngược!) | **Fortress / Counter:** `holy/divine-shield` (`heal`, `hero`) → `water/waterfall` (`heal`, `back`) → `transitions/slash-wipe` (`gold` Excalibur) → `water/geyser` (`heal`) + `holy/holy-pillar` |
| 23 | `phoenix_saint` · **Phoenix Ikki** | `fan` `[SỬA LỆCH]` → **Đôi Cánh Phượng Hoàng Lửa Sau Lưng + Quyền Hỏa Huyễn Ma** | `fire` + `neon` | `critters/bird` (`fire` Phượng Hoàng!) + `holy/resurrection` (`fire`) + `status/confused` (Huyễn Ma Quyền!) | **Critter Swarm + Rebirth:** `holy/resurrection` (`fire`, `hero`) → `critters/bird` (`fire`) lao qua Boss → `status/confused` (`neon`) → `transitions/burn-away` + `fire/fire-tornado` |
| 24 | `moon_sailor` · **Tsukino Usagi** | `wand` → **Quyền Trượng Mặt Trăng Lưỡi Liềm Vàng-Hồng** → Form 4: **Quyền Trượng Bạc Vĩnh Cửu + Cánh Trắng** | `holy` + `neon` | `pickups/power-star` (`holy`) + `holy/halo` (`gold`) + `holy/blessing` (`neon`) | **Theatrical Finale:** `transitions/star-iris` (`holy`) → `weather/shooting-stars` (`neon`, `back`) → `holy/feather-burst` (`holy`) + `holy/sunburst` + `holy/heal-aoe` (`neon`) |

---

### 4. Trường Phái `pirate` — Hải Tặc (4 Hero · *One Piece*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 25 | `rubber_captain` · **Monkey D. Luffy** | `fist` → **Quyền Cao Su Haki Đen-Đỏ** → Form 4: **Gear 5 Nika Khăn Mây Trắng + Nắm Đấm Khổng Lồ** | `blood` → `holy` + `smoke` | `weather/clouds` (`bone` mây Gear 5) + `explosions/cartoon-pow` + `ui/confetti` (chất hoạt hình!) | **Colossal Sky Drop:** `weather/clouds` (`bone`, `back`) + `transitions/iris` (màn hình tròn hoạt hình!) → `explosions/cartoon-pow` → `melee/hammer-smash` (`sky`, `blood` + `volt` Haki) + `impactFrame` + `explosions/big-explosion` |
| 26 | `three_sword` · **Roronoa Zoro** | `triple` → **Tam Kiếm (Wado Trắng ngậm miệng + Enma Tím + Sandai Đỏ)** → Form 4: **Haki Vương Giả Sét Lục-Đen (Vua Địa Ngục)** | `heal` + `shadow` | `fire/spirit-flame` (`heal` lửa địa ngục Enma) + `lightning/spark-arc` (`blood`) + `nature/tornado` (`heal`) | **Iaido Delayed Cut:** `shadow/shadow-flames` (`heal`, `back`) → `arcane/blink-out` → `transitions/slash-wipe` (`heal`) ×2 chéo → `melee/heavy-cleave` + `impactFrame` + `impacts/crit-hit` (`blood`) |
| 27 | `flame_brawler` · **Portgas D. Ace** | `fist` → **Quyền Hỏa Quyền Bọc Lửa Cam + Mũ Cao Bồi Cam** → Form 4: Hỏa Thân bùng cháy rực | `fire` + `lava` | `weather/fireflies` (`fire` Hotarubi!) + `fire/fire-ring` + `status/burning` | **Colossal Sky Drop:** `weather/fireflies` (`fire`, `back`) → `fire/fireball` (Mặt trời Đại Viêm Giới treo ở `sky`) → `transitions/burn-away` → `fire/meteor` (`lava`) + `spawn/dissolve-burn` |
| 28 | `dumpling_chef` · **Vinsmoke Sanji** | `ladle` `[SỬA LỆCH]` → **Cước Pháp Lửa (2 tay đút túi, Chân Phải Diable Jambe Cam)** → Form 4: **Lửa Xanh Trắng Ifrit Jambe + Sét Xanh** | `fire` → `electric` + `cyber` | `explosions/smoke-bomb` (Sky Walk) + `lightning/spark-arc` (`electric` Ifrit) + `status/burning` (`electric`) | **Speed-Blitz Barrage:** `status/haste` (`electric`, `hero`) → `fire/fire-ring` (`cyber`) → `melee/uppercut` + `fire/flamethrower` (`electric`) → `fire/fire-tornado` (`cyber`) |

---

### 5. Trường Phái `reaper` — Tử Thần (5 Hero · *Bleach, Soul Eater*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 29 | `soul_swordsman` · **Kurosaki Ichigo** | `cleaver` → **Trảm Phách Đao Zangetsu Quấn Băng Trắng** → Form 4: **Tensa Zangetsu Đen + Xích + Mugetsu** | `shadow` + `blood` | `arcane/blink-out` (Shunpo) + `weather/rain` (`shadow`) + `spawn/soul-rise` | **Iaido Delayed Cut:** `weather/rain` (`shadow`, `back`) + `shadow/shadow-flames` (`blood`) → `transitions/slash-wipe` (`shadow`) → `arcane/arcane-beam` (`shadow` + `blood` Mugetsu) + `impactFrame` |
| 30 | `dream_swordsman` · **Aizen Sosuke** | `dreamblade` → **Kyoka Suigetsu Thanh Kiếm Lục Giác Sương Mù** → Form 4: **Ngọc Hogyoku Tím Lơ Lửng Trước Ngực** | `arcane` + `ice` | `critters/eyeball` (`arcane`) + `status/confused` (Thôi miên hoàn toàn!) + `transitions/shatter-wipe` | **Chrono / Reality Glitch:** `arcane/rune-circle` (`arcane`, `back`) → `status/confused` (`boss`) → `transitions/shatter-wipe` (`ice` vỡ gương ảo ảnh!) → `shadow/black-hole` (Kurohitsugi) + `spawn/shatter-death` |
| 31 | `electric_cat` · **Shihoin Yoruichi** | `paw` → **Găng Móng Sét Lôi Thần + Đuôi Tia Chớp Vàng-Tím** → Form 4: **Lôi Thần Chiến Hình (Raiju)** | `volt` + `arcane` | `lightning/electrified` (`volt`) + `status/haste` + `melee/claw-swipe` (`volt`) | **Speed-Blitz Barrage:** `lightning/charge-up` (`arcane`, `hero`) → `arcane/blink-out` → `lightning/chain-lightning` + `lightning/thunderclap` (`volt`) → `explosions/plasma-explosion` |
| 32 | `saw_berserker` · **Zaraki Kenpachi** | `cleaver` → **Kiếm Mẻ Lưỡi Răng Cưa Cuốn Vải** → Form 4: **Đại Phủ Nozarashi Khổng Lồ Đỏ Máu + Khí Đầu Lâu Vàng** | `gold` + `blood` | `status/rage` (`blood`) + `critters/flying-skull` (`gold` linh áp đầu lâu!) + `status/bleeding` | **Colossal Sky Drop:** `critters/flying-skull` (`gold`, `back`) + `status/rage` (`blood`) → `transitions/slash-wipe` (`blood`) → `melee/heavy-cleave` + `nature/quake` + `impactFrame` |
| 33 | `void_reaper` · **Maka Albarn & Soul** | `scythe` → **Lưỡi Hái Đen-Đỏ Soul Eater (Mắt Trắng Trên Lưỡi)** → Form 4: **Kishin Hunter Khổng Lồ Ánh Trăng** | `blood` + `bone` | `spawn/soul-rise` (`blood` cộng hưởng linh hồn!) + `shadow/eclipse` + `melee/scythe-reap` | **Domain Override:** `shadow/eclipse` (`blood`, `back`) + `spawn/soul-rise` (`bone`) → `transitions/slash-wipe` (`blood`) → `melee/scythe-reap` + `holy/holy-pillar` (`bone`) |

---

### 6. Trường Phái `jujutsu` — Chú Thuật & Trừ Tà (5 Hero · *JJK, Inuyasha, Blue Exorcist*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 34 | `infinity_sorcerer` · **Gojo Satoru** | `seal` → **Kết Ấn Vô Hạ Hạn + 2 Quả Cầu Lam (Trái) & Đỏ (Phải) Quay Quanh Tay** → Form 4: **Lục Nhãn Xanh Rực** | `electric` + `blood` → `arcane` | **Đa nguyên tố chuẩn lore:** Blue=`electric` (`implosion`), Red=`blood` (`plasmaExplosion`), Infinity=`impacts/shield-block` (`cyber`), Six Eyes=`critters/eyeball` (`cyber`) | **Domain + Dual-Element Convergence:** `transitions/iris` (`night`, mở Vô Lượng Không Xứ) + `weather/aurora` (`cyber`, `back`) → `arcane/time-stop` → `shadow/void-orb` (`arcane`, hợp nhất ở `mid`) + `impactFrame` + `arcane/arcane-beam` (`arcane`) |
| 35 | `abyss_king` · **Ryomen Sukuna** | `demonblade` `[SỬA LỆCH]` → **Ấn Tay Phục Ma + Chú Khí Lôi Chùy Kamutoke & Lửa Fuga** → Form 4: **4 Tay Ấn Chú Đỏ Máu** | `blood` + `fire` | `status/bleeding` (`blood`) + `critters/flying-skull` (`blood`) + `status/cursed` + Fuga dùng `PAL.fire` | **Domain Override:** `shadow/hex-sigil` (`blood`, `back`) + `critters/flying-skull` (`blood`) → `transitions/slash-wipe` (`blood`) ×2 → `melee/spin-slash` (`blood`) + `fire/fire-tornado` (`fire`) + `impactFrame` |
| 36 | `shadow_summoner` · **Fushiguro Megumi** | `dagger` → **Ấn Tay Thập Chủng Ảnh Pháp + Đoản Kiếm Hắc Ảnh** → Form 4: **Bánh Xe 8 Nấc Mahoraga Vàng Trên Đầu** | `shadow` + `gold` | Triệu hồi đúng Thức Thần từ `critters/*`: `frog` (Cóc), `snake` (Đại Xà), `bird` (Nue + `zapHit`)! | **Critter / Summon Swarm:** `shadow/shadow-tendrils` (`shadow`, `floor`) + `spawn/summon-rise` (`gold` Mahoraga) → `holy/halo` (`gold`) → `melee/heavy-cleave` + `holy/holy-pillar` (`gold`) |
| 37 | `spirit_medium` · **Miroku** | `talisman` `[SỬA LỆCH]` → **Tích Trượng 6 Vòng Đồng Shakujo + Bàn Tay Phải Phong Huyệt (Kazaana)** | `holy` + `shadow` | `arcane/rune-circle` (`holy`) + `shadow/curse` (Phong Huyệt) + `shadow/black-hole` (`shadow`) | **Domain Override:** `arcane/rune-circle` (`holy`, `hero`) → `shadow/curse` → `shadow/black-hole` (`shadow`, hút mạnh) + `nature/tornado` (`shadow`) + `holy/smite` (`holy`) |
| 38 | `blue_exorcist` · **Okumura Rin** | `katana` → **Hàng Ma Kiếm Kurikara (Lưỡi Xanh Dương Bọc Lam Diễm)** → Form 4: **Cặp Sừng Lửa Lam + Đuôi Quỷ** | `cyber` + `electric` | `critters/wisp` (`cyber` Lam Diễm) + `fire/fire-ring` (`cyber`) + `status/burning` (`cyber`) | **Beam Overdrive:** `fire/spirit-flame` (`cyber`, `hero`) + `critters/wisp` (`cyber`) → `transitions/burn-away` (`cyber`) → `melee/heavy-cleave` + `fire/fire-tornado` (`electric`) |

---

### 7. Trường Phái `mage` — Ma Pháp Sư (9 Hero · *Fairy Tail, Black Clover, Mushoku, Slime, 7DS*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 39 | `fire_fairy` · **Natsu Dragneel** | `glove` → **Nắm Đấm Hỏa Long + Khăn Quàng Vảy Rồng Trắng** → Form 4: **Song Khí Lôi Viêm Long (Lửa Cam + Sét Vàng)** | `fire` + `volt` | **Đa nguyên tố:** Hỏa Long (`fire`) + Lôi Viêm (`volt`), `fire/fire-breath` + `lightning/electrified` | **Dual-Element Convergence:** `fire/fire-ring` (`fire`, `back`) + `lightning/charge-up` (`volt`) → `fire/fire-breath` (`fire`) + `lightning/lightning-strike` (`volt`) + `explosions/big-explosion` |
| 40 | `black_clover` · **Asta** | `greatsword` → **Đoạn Ma Kiếm Đen Rỉ Bản To (5px)** → Form 4: **Song Kiếm Phản Ma + Đôi Cánh Ác Quỷ Đen Đỏ** | `shadow` + `blood` | `transitions/slash-wipe` (`blood` Black Divider) + `status/cursed` (Anti-Magic xóa phép) | **Iaido / Anti-Magic Cut:** `shadow/shadow-flames` (`blood`, `back`) → `transitions/slash-wipe` (`shadow` + `blood`) → `melee/heavy-cleave` + `shadow/dark-explosion` (`blood`) + `impactFrame` |
| 41 | `wind_yuno` · **Yuno** | `zsaber` → **Thanh Kiếm Phong Linh Xanh (Spirit of Zephyr)** → Form 4: **Vương Miện Tinh Tú + Tinh Linh Sylph** | `heal` + `gold` | `pickups/power-star` (`gold` Star Magic!) + `critters/wisp` (`heal` Sylph) + `nature/tornado` | **Dual-Element Convergence:** `weather/shooting-stars` (`gold`, `back`) + `critters/wisp` (`heal`) → `transitions/star-iris` (`gold`) → `nature/tornado` (`heal`) + `arcane/arcane-beam` (`gold`) |
| 42 | `devil_hunter` · **Yami Sukehiro** | `demonblade` → **Katana Hắc Ám Dài Bọc Khí Đen-Tím** → Form 4: **Trảm Thứ Nguyên Chẻ Đôi Không Gian** | `shadow` + `arcane` | `shadow/black-hole` (Black Moon) + `transitions/slash-wipe` (`shadow`) | **Iaido Delayed Cut:** `shadow/black-hole` (`shadow`, `back`) → `arcane/spell-charge` → `transitions/slash-wipe` (`arcane`, chẻ dọc toàn màn!) → `shadow/dark-explosion` |
| 43 | `story_reader` · **Noelle Silva** | `book` `[SỬA LỆCH]` → **Thủy Trượng Đính Ngọc Lam + Grimoire** → Form 4: **Thủy Thương Valkyrie Dress + Cánh Nước** | `water` + `electric` | `water/fountain` + `critters/fish-school` (`water` Hải Long!) + `water/water-jet` | **Beam Overdrive:** `water/whirlpool` (`water`, `back`) + `critters/fish-school` (`water`) → `water/water-jet` (Sea Dragon's Roar) → `water/wave-crash` + `water/waterfall` |
| 44 | `reincarnated_mage` · **Rudeus Greyrat** | `staff` → **Pháp Trượng Thánh Thú Aqua Heartia (Đỉnh Ngọc Xanh)** → Form 4: **Vòng Ma Pháp Đế Cấp 4 Nguyên Tố** | `water` + `earth` + `fire` | **Đa nguyên tố:** Quagmire=`nature/root-snare` (`earth`), Stone Cannon=`nature/boulder`, Cumulonimbus=`weather/rain` + `lightning/storm-cloud` | **Colossal Sky Drop:** `weather/clouds` + `weather/rain` (`water`, `back`) → `lightning/storm-cloud` (`electric`) → `water/waterfall` + `lightning/lightning-strike` + `water/rain-splash` |
| 45 | `returner_magic` · **Desir Arman** | `wand` → **Vòng Phân Tích Ma Trận Lam (Inverted Magic Circle)** → Form 4: **Ngũ Vòng Đảo Nghịch Phép Thuật** | `cyber` + `arcane` | `scifi/scanner` (`cyber` phân tích phép!) + `impacts/shield-block` + `transitions/glitch-wipe` | **Fortress / Tactical Counter:** `scifi/scanner` (`cyber`, `boss`) → `arcane/magic-circle-cast` (`cyber`, `back`) → `transitions/diamond-wipe` (`arcane`) → `arcane/mana-burst` + `explosions/implosion` |
| 46 | `slime_king` · **Rimuru Tempest** | `sword` → **Katana Thép Xanh Lam + Đồng Hành Slime Xanh Bay Cạnh Vai** → Form 4: **Ma Vương Beelzebuth + Cánh Dơi** | `cyber` + `shadow` | **`critters/slime` (`cyber`)** + `shadow/life-steal` (Predator/Beelzebuth!) + `spawn/disintegrate` (`holy`) | **Domain Override:** `critters/slime` (`cyber`, `hero`) → `shadow/black-hole` (`shadow` Beelzebuth) → `transitions/pixel-dissolve` (`holy`) → `holy/holy-pillar` + `spawn/disintegrate` (`holy`) |
| 47 | `solar_flux` · **Escanor** | `buster` `[SỬA LỆCH]` → **Thần Phủ Rhitta (Rìu Vàng Khổng Lồ 1 Tay)** → Form 4: **The One (Ngọ Nhật — Lửa Mặt Trời Rực Trắng)** | `gold` + `fire` | `holy/halo` (`gold`) + `fire/fireball` (`gold` Cruel Sun) + `status/burning` | **Colossal Sky Drop:** `holy/sunburst` (`gold`, `sky`) + `weather/god-rays` (`gold`, `back`) → `transitions/burn-away` (`gold`) → `fire/meteor` (`gold` Cruel Sun) + `explosions/nuke` + `impactFrame` |

---

### 8. Trường Phái `alchemy` — Giả Kim & Kỹ Thuật (8 Hero · *FMA, Dr. Stone, TGED, Gurren Lagann, Dragon Ball, Cyberpunk*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 48 | `steel_alchemist` · **Edward Elric** | `automail` → **Cánh Tay Cơ Khí Automail Bạc Biến Lưỡi Kiếm** → Form 4: **Trường Thương Giả Kim + Tia Sét Xanh** | `cyber` + `earth` | `lightning/spark-arc` (`cyber` tia chuyển hóa!) + `nature/earth-spike` (`stone`) + `arcane/magic-circle-cast` | **Fortress / Tactical Counter:** `arcane/magic-circle-cast` (`cyber`, `floor`) + `lightning/spark-arc` (`cyber`) → `nature/earth-spike` (`stone`) ×2 → `impacts/ground-slam` + `explosions/dirt-explosion` |
| 49 | `alchemist_flame` · **Roy Mustang** | `automail` `[SỬA LỆCH]` → **Găng Tay Vải Trắng In Vòng Giả Kim Đỏ (Búng Tay Nổ Lửa)** | `fire` + `lava` | `impacts/hit-spark` (tia lửa búng tay!) + `status/burning` + `spawn/dissolve-burn` | **Beam Overdrive:** `impacts/hit-spark` (`gold`, `hero`) → `fire/fire-ring` (`fire`, `floor`) → `transitions/burn-away` (`fire`) → `fire/flame-pillar` ×3 liên tiếp + `spawn/dissolve-burn` |
| 50 | `alchemy_princess` · **Mei Chang** | `staff` `[SỬA LỆCH]` → **Bộ Phi Đao Kunai Luyện Đan + Vòng Trận Long Mạch Vàng** | `gold` + `heal` | `projectiles/arrow` (`gold` phi đao) + `holy/heal-aoe` (`heal`) + `arcane/rune-circle` (`gold`) | **Fortress / Tactical Counter:** `arcane/rune-circle` (`gold`, `floor`) → `holy/blessing` (`heal`) → `nature/earth-spike` (`gold`) + `holy/holy-pillar` (`gold`) |
| 51 | `stone_scientist` · **Ishigami Senku** | `blueprint` `[SỬA LỆCH]` → **Bình Hóa Chất Xanh + Cuộn Công Thức + Thiết Bị Medusa** | `matrix` + `electric` | `pickups/potion` (`matrix`) + `lightning/tesla-coil` + **`status/petrified` (Hóa Đá Medusa!)** | **Fortress / Science Finisher:** `scifi/hologram` (`matrix`, `back`) + `pickups/potion` (`arc`) → `transitions/crt-off` (`matrix`) → `scifi/emp-blast` (`matrix`) + **`status/petrified`** (`stone`, lên Boss!) |
| 52 | `estate_engineer` · **Lloyd Frontera** | `blueprint` `[SỬA LỆCH]` → **Xẻng Vàng Thần Thánh (The Holy Shovel!) + Bản Vẽ Công Trình Xanh** | `gold` + `earth` | **`pickups/coin-spin` & `spawn/coin-drop` (`gold` tiền tài!)** + `nature/boulder` + `water/wave-crash` (Vỡ đập!) | **Theatrical / Tactical Counter:** `pickups/coin-spin` (`gold`, `back`) + `scifi/hologram` (`cyber` bản vẽ) → `nature/quake` → `water/waterfall` (`water` vỡ đập Frontera!) + `ui/confetti` (`gold`) |
| 53 | `mecha_pilot` · **Simon** | `gauntlet` `[SỬA LỆCH]` → **Mũi Khoan Core Drill Xanh Ngọc Xoắn Động** → Form 4: **Giga Drill Khổng Lồ Xuyên Trời** | `matrix` + `gold` | `scifi/jetpack` (`fire`) + `scifi/energy-core` (`matrix`) + `lightning/charge-up` (`matrix`) | **Beam / Drill Overdrive:** `scifi/energy-core` (`matrix`, `hero`) + `weather/shooting-stars` (`gold`, `back`) → `transitions/diamond-wipe` (`matrix`) → `nature/tornado` (`matrix`, nằm ngang) + `explosions/nuke` + `impactFrame` |
| 54 | `greatest_builder` · **Bulma** | `blueprint` `[SỬA LỆCH]` → **Súng Laser Capsule Corp + Máy Quét Dragon Radar** → Form 4: **Cỗ Máy Thời Gian Capsule** | `cyber` + `neon` | `projectiles/muzzle-pistol` + `projectiles/laser-bolt` (`cyber`) + `scifi/teleporter-pad` | **Chrono / Tech Finale:** `scifi/scanner` (`matrix`, Dragon Radar) → `scifi/teleporter-pad` (`cyber`) + `scifi/warp-in` → `transitions/crt-off` (`cyber`) → `projectiles/rocket` + `explosions/plasma-explosion` |
| 55 | `nano_murim` · **Lucy** | `nanoblade` `[SỬA LỆCH]` → **Dây Quang Nhiệt Monowire Cam Rực + Mắt Netrunner** | `neon` + `cyber` | `scifi/glitch` (`neon`) + `scifi/hologram` (`cyber`) + `status/haste` (Sandevistan!) | **Chrono / Reality Glitch:** `scifi/hologram` (`cyber`, `back`) + `status/haste` (`neon`) → `transitions/glitch-wipe` (`neon`) → `melee/whip-crack` (`ember` Monowire) ×3 + `scifi/emp-blast` (`cyber`) |

---

### 9. Trường Phái `hero` — Anh Hùng & Siêu Năng (7 Hero · *My Hero Academia, One Punch Man*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 56 | `hero_academy` · **Midoriya Izuku** | `wraps` → **Găng Tay Trắng + Băng Xanh Lục Sét One For All** → Form 4: **Dây Roi Đen Blackwhip + Sét Ngọc Bích** | `heal` + `shadow` | `lightning/electrified` (`heal` Full Cowl!) + `nature/vine-whip` (`shadow` Blackwhip) + `status/haste` | **Speed-Blitz Barrage:** `lightning/electrified` (`heal`, `hero`) + `nature/vine-whip` (`shadow`) → `lightning/thunderclap` (`heal`) → `melee/uppercut` + `nature/tornado` (`heal`) + `impacts/ground-slam` |
| 57 | `blast_hero` · **Bakugo Katsuki** | `gauntlet` → **Song Găng Lựu Đạn Khổng Lồ (Grenadier Bracers Xanh-Cam)** → Form 4: Tia nổ Cluster trắng-vàng | `ember` + `fire` | `projectiles/muzzle-shotgun` (`fire` AP Shot!) + `scifi/jetpack` (`ember`) + `explosions/firework-rocket` | **Colossal Sky Drop:** `scifi/jetpack` (`fire`, `hero`) → `fire/fire-tornado` (`ember`, xoáy tụ Howitzer) → `transitions/burn-away` (`ember`) → `explosions/nuke` (`fire`) + `explosions/big-explosion` |
| 58 | `gravity_hero` · **Uraraka Ochaco** | `glove` → **Găng Không Trọng Lực Hồng + Mảnh Đá Nổi Quanh Tay** | `neon` + `stone` | `scifi/tractor-beam` (`neon` Zero Gravity!) + `nature/boulder` (Comet Home Run!) + `pickups/power-star` | **Colossal Sky Drop:** `scifi/tractor-beam` (`neon`, nâng sàn!) → `weather/shooting-stars` (`neon`, `back`) → `nature/boulder` (`sky` ×2) → `melee/hammer-smash` (`neon`) + `explosions/dirt-explosion` |
| 59 | `frost_flame` · **Todoroki Shoto** | `frostfire` → **2 Cực Rõ Nét: Tay Phải Sương Băng Xanh + Tay Trái Lửa Cam Đỏ** → Form 4: **Lửa Băng Hợp Nhất Phosphor** | `ice` + `fire` | **Đa nguyên tố chuẩn lore:** Băng=`ice/ice-spikes` + `ice/freeze` (`ice`); Lửa=`fire/flamethrower` (`fire`) | **Dual-Element Convergence:** `ice/blizzard-vortex` (`ice`, trái) + `fire/fire-ring` (`fire`, phải) → `transitions/shatter-wipe` (`ice`) → `explosions/big-explosion` (`ember` Flashfreeze Heatwave!) |
| 60 | `caped_puncher` · **Saitama** | `glove` → **Găng Tay Đỏ Huyền Thoại + Áo Choàng Trắng** → Form 4: **1 Cú Đấm Tối Giản Rách Bầu Trời** | `blood` + `gold` | **Tối giản có chủ đích!** Đòn thường chỉ `bluntHit` + `cartoonPow`; chỉ Ulti mới xé toạc cả màn hình! | **Colossal Single-Blow:** 300ms tĩnh lặng (`weather/clouds` rẽ đôi ở `back`) → **`impactFrame`** kéo dài → `transitions/shatter-wipe` (`bone`) → `explosions/nuke` + `nature/quake` (shake mạnh nhất game!) |
| 61 | `hero_hunter` · **Garou** | `fist` → **Song Chưởng Lưu Thủy Nham Toái Quyền (Vệt Nước Lam)** → Form 4: **Cosmic Fear Bầu Trời Tinh Tú Đen** | `water` → `night` + `arcane` | `impacts/parry` (`water` phản đòn!) + `water/whirlpool` (`electric`) + Form 4 chuyển `PAL.night` + `explosions/nuke` | **Dual-Element / Cosmic Overload:** `water/whirlpool` (`electric`, `hero`) → `transitions/glitch-wipe` (`night`) → `shadow/black-hole` (`arcane`, `back`) → `explosions/nuke` (`arcane` Nuclear Fission) |
| 62 | `esper_child` · **Tatsumaki** | `seal` `[SỬA LỆCH]` → **Hào Quang Niệm Lực Xanh Ngọc + Mảnh Đá Bay Quanh Người** (tóc xanh ngọc!) | `heal` + `matrix` | `scifi/force-field` (`heal`) + `scifi/tractor-beam` (`matrix`) + `nature/tornado` (`heal`) | **Colossal Sky Drop:** `weather/aurora` (`matrix`, `back`) + `scifi/tractor-beam` (`heal`) → `nature/tornado` (`heal`, xoáy khổng lồ) → `nature/boulder` (`sky`) + `nature/quake` |

---

### 10. Trường Phái `hunter` — Thợ Săn & Ác Ma (8 Hero · *HxH, Tokyo Ghoul, Spy x Family, Chainsaw Man*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 63 | `godspeed_kid` · **Killua Zoldyck** | `claw` → **Móng Sét Trắng-Xanh + Yo-yo Thép** → Form 4: **Thần Tốc Kanmuru Bọc Điện Toàn Thân** | `electric` + `cyber` | `lightning/electrified` (`electric`) + `status/haste` (`cyber`) + `arcane/blink-out` | **Speed-Blitz Barrage:** `lightning/electrified` (`electric`, `hero`) → `arcane/blink-out` → `lightning/chain-lightning` ×2 + `melee/claw-swipe` (`cyber`) → `lightning/thunderclap` |
| 64 | `hunters_chain` · **Kurapika** | `chainblade` → **5 Sợi Xích Bạc Trên 5 Ngón (Đầu Chữ Thập / Mũi Nhọn)** → Form 4: **Đôi Mắt Đỏ Rực Emperor Time** | `metal` + `blood` | `critters/eyeball` (`blood` Mắt Đỏ!) + `nature/root-snare` (`metal` Chain Jail!) + `holy/heal` (Holy Chain) | **Fortress / Judgment Bind:** `critters/eyeball` (`blood`, `back`) + `status/rage` (`blood`) → `melee/whip-crack` (`metal`) + `nature/root-snare` (`metal`, trói Boss) → `shadow/curse` (`blood` Judgment Chain!) |
| 65 | `card_magician` · **Hisoka Morow** | `cards` → **Quạt 4 Lá Bài Bích-Cơ Sắc Lẹm + Dây Bungee Gum Hồng-Tím** | `neon` + `blood` | `projectiles/energy-disc` (`bone` bài bay!) + `status/charmed` (`neon`) + `melee/whip-crack` (`neon`) | **Theatrical Finale:** `ui/confetti` (`candy`, `back`) → `melee/dagger-flurry` (`blood` mưa bài) → `transitions/diamond-wipe` (`neon`) → `melee/whip-crack` (`neon`) + `explosions/firework-burst` |
| 66 | `levelling_farmer` · **Gon Freecss** | `hoe` `[SỬA LỆCH]` → **Cần Câu Cá (Form 1) → Khí Quyền Jajanken Búa-Kéo-Bao Vàng Cam** → Form 4: **Adult Gon Tóc Đen Dựng Cao + Hắc Khí** | `gold` + `ember` → `shadow` | `lightning/charge-up` (`gold` "Đầu tiên là Búa...") + `status/rage` (`shadow`) | **Colossal Single-Blow:** `lightning/charge-up` (`ember`, `hero`) + `status/rage` (`shadow`, `back`) → `impactFrame` → `melee/hammer-smash` (`gold`) + `explosions/big-explosion` (`ember`) |
| 67 | `chain_hunter` · **Suzuya Juuzou** | `chainblade` `[SỬA LỆCH]` → **Lưỡi Hái Quinque 13's Jason Vuông Đen-Đỏ + Phi Dao Giấu Tay** | `blood` + `metal` | `melee/scythe-reap` (`blood`) + `melee/dagger-flurry` (`metal`) + `status/bleeding` | **Speed-Blitz Barrage:** `melee/dagger-flurry` (`metal`) → `transitions/slash-wipe` (`blood`) → `melee/scythe-reap` (`blood`) ×2 + `status/bleeding` |
| 68 | `spy_thorn` · **Yor Forger** | `dagger` `[SỬA LỆCH]` → **Song Châm Vàng Mũi Nhọn (Stiletto Needles) + Váy Sát Thủ Đen-Đỏ** | `blood` + `gold` | `melee/thrust` (`gold`) + `weather/cherry-blossoms` (`blood` cánh hoa hồng gai!) + `status/bleeding` | **Iaido / Assassin Cut:** `weather/cherry-blossoms` (`blood`, `back`) → `arcane/blink-out` (`blood`) → `transitions/slash-wipe` (`gold`) → `melee/dagger-flurry` (`blood`) + `impacts/crit-hit` |
| 69 | `chainsaw_heart` · **Denji** | `chainsaw` → **Song Lưỡi Cưa Chạy 2-Frame Mọc Từ 2 Cẳng Tay + Lưỡi Cưa Trán** → Form 4: **Hero of Hell Cưa Đen Quấn Ruột** | `ember` + `blood` | `status/bleeding` (`blood`) + `status/rage` + `impacts/ricochet` (tia lửa mài cưa!) | **Speed-Blitz Barrage:** `status/rage` (`blood`, `hero`) → `melee/spin-slash` (`ember`) + `impacts/ricochet` → `transitions/slash-wipe` (`blood`) → `melee/heavy-cleave` + `explosions/dirt-explosion` |
| 70 | `bomb_devil` · **Reze** | `gauntlet` `[SỬA LỆCH]` → **Chốt Rút Lựu Đạn Ở Cổ + Tay Phát Tia Nổ Pháo Hoa** → Form 4: **Đầu Bom Đen Bọc Khói Lửa** | `lava` + `fire` | `explosions/firework-rocket` + `explosions/grenade` + `explosions/barrel-explosion` | **Colossal Explosion:** `impacts/hit-spark` (giật chốt cổ!) → `explosions/firework-rocket` ×3 → `transitions/burn-away` (`lava`) → `fire/fire-tornado` + `explosions/big-explosion` |

---

### 11. Trường Phái `brawler` — Quyền Vương (4 Hero · *Ippo, Hokuto no Ken, HxH, Vinland Saga*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 71 | `boxer_ghost` · **Makunouchi Ippo** | `wraps` → **Găng Boxing Đỏ Da Bóng + Vệt Gió Máy Bay Phản Lực (Dempsey Roll)** | `blood` + `dust` | `status/haste` (`dust` chuyển động số 8!) + `impacts/blunt-hit` liên hoàn + `nature/tornado` (`smoke`) | **Speed-Blitz Barrage:** `status/haste` (`smoke`, `hero`) + `explosions/smoke-bomb` → `melee/uppercut` ×3 trái-phải → `impacts/heavy-landing` + `explosions/cartoon-pow` (`blood`) |
| 72 | `murim_log` · **Kenshiro** | `fist` → **Đôi Tay Không + 7 Ngôi Sao Chòm Bắc Đẩu Sáng Trên Ngực/Tay** | `electric` + `blood` | `weather/shooting-stars` (7 sao Bắc Đẩu!) + `pickups/power-star` + `spawn/disintegrate` ("Omae wa mou shindeiru"!) | **Iaido / Delayed Explosion:** `weather/shooting-stars` (`electric`, `back`) → `melee/dagger-flurry` (`electric` trăm cú điểm huyệt!) → 200ms im lặng → `impactFrame` → `explosions/implosion` + `spawn/disintegrate` (`blood`) |
| 73 | `iron_monk` · **Isaac Netero** | `staff` `[SỬA LỆCH]` → **Đôi Tay Chắp Niệm + Vòng Hào Quang Quan Âm Vàng Sau Lưng** → Form 4: **Tượng Bách Thức Quan Âm** | `gold` + `holy` | `holy/halo` (`gold`) + `holy/divine-shield` + `weather/god-rays` (`gold`) | **Beam / Zero Hand:** `holy/halo` + `weather/god-rays` (`gold`, `back`) → `melee/hammer-smash` (`gold` Thức 99!) → `impactFrame` → `arcane/arcane-beam` (`holy` Zero Hand!) + `holy/sunburst` |
| 74 | `barbarian_survivor` · **Thorkell** | `battleaxe` → **Song Chiến Phủ Viking Bản Rộng Cán Gỗ** → Form 4: Đập gãy cầu gỗ tung đá | `wood` + `dust` + `blood` | `status/rage` (`blood`) + `nature/boulder` (ném đá/cột gỗ!) + `nature/quake` | **Colossal Sky Drop:** `status/rage` (`blood`, `hero`) → `nature/boulder` (`wood`, `arc`) → `melee/hammer-smash` (`dust`) + `nature/quake` + `explosions/dirt-explosion` |

---

### 12. Trường Phái `shadow` — Bóng Đêm & Thời Không (6 Hero · *Solo Leveling, Eminence, Noblesse, JoJo, Re:Zero*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 75 | `solo_monarch` · **Sung Jinwoo** | `dagger` → **Song Đoản Đao Kasaka & Knight Killer (Bạc-Tím)** → Form 4: **Song Đao Kamish's Wrath + Khói Hắc Ảnh Tím** | `shadow` + `arcane` | **`spawn/soul-rise` + `critters/ghost` + `critters/flying-skull` (`shadow` Quân Đoàn Bóng Tối!)** + `ui/level-up` | **Critter / Shadow Army:** `shadow/shadow-tendrils` (`shadow`, `floor`) + `spawn/soul-rise` (`arcane`, "ARISE!") → `critters/ghost` + `critters/flying-skull` (`shadow`) → `impactFrame` + `shadow/dark-explosion` |
| 76 | `solo_iron` · **Igris** | `greatsword` → **Đại Kiếm Kỵ Sĩ Đỏ + Mũ Giáp Lông Đỏ Bay Ngược** → Form 4: **Thanh Quỷ Kiếm Sét Trắng-Tím** | `blood` + `shadow` | `impacts/shield-block` + `lightning/spark-arc` (`arcane` Quỷ Kiếm!) + `arcane/blink-out` | **Iaido Delayed Cut:** `shadow/shadow-flames` (`blood`, `back`) → `arcane/blink-out` (`shadow`) → `transitions/slash-wipe` (`blood`) → `melee/heavy-cleave` (`arcane`) + `lightning/lightning-strike` |
| 77 | `shadow_atomic` · **Cid Kagenou** | `jian` → **Hắc Kiếm Slime Mảnh Bóng Đêm** → Form 4: **Hào Quang Tím Nguyên Tử Phủ Toàn Sân** | `arcane` + `cyber` | `scifi/glitch` (`arcane`) + `arcane/magic-circle-cast` (`arcane` vòng tròn chữ cổ!) + `spawn/disintegrate` | **Beam / Atomic Overdrive:** `arcane/magic-circle-cast` (`arcane`, `back`) + `scifi/energy-core` (`cyber`) → 250ms nén tĩnh → `impactFrame` → `transitions/pixel-dissolve` (`arcane`) → `explosions/nuke` (`arcane`) + `spawn/disintegrate` |
| 78 | `noble_vampire` · **Cadis Etrama Di Raizel** | `rapier` `[SỬA LỆCH]` → **Đôi Tay Quý Tộc Huyết Vụ + Đôi Cánh Máu Sau Lưng (Blood Field)** | `blood` + `shadow` | `critters/bat` (`blood`!) + `shadow/life-steal` (`blood`) + `status/bleeding` | **Domain Override:** `critters/bat` (`blood`, `back`) + `weather/rain` (`blood` Mưa Huyết!) → `shadow/eclipse` (`blood`) → `shadow/life-steal` (`blood`) + `shadow/dark-explosion` (`blood`) |
| 79 | `time_sage` · **DIO** | `rapier` `[SỬA LỆCH]` → **3 Con Dao Ném Vàng Lơ Lửng + Hào Quang Stand The World Vàng Rực** | `gold` + `volt` | `arcane/time-stop` + `transitions/crt-off` / `glitch-wipe` (`gold` ZA WARUDO!) + `melee/dagger-flurry` (`gold`) | **Chrono / Reality Freeze:** `arcane/time-stop` (`gold`, `screen`) + `transitions/glitch-wipe` (`gold`) → `melee/dagger-flurry` (`gold`, treo dao!) → `impactFrame` → `impacts/heavy-landing` (`gold` ROAD ROLLER!) + `explosions/big-explosion` |
| 80 | `time_leaper` · **Natsuki Subaru** | `dagger` `[SỬA LỆCH]` → **Roi Đen (Whip) + Bàn Tay Vô Hình Tím Đen (Invisible Providence)** | `shadow` + `arcane` | `shadow/grasping-hands` (`shadow` Bàn Tay Phù Thủy!) + `holy/resurrection` (`shadow` Return by Death!) + `status/cursed` | **Chrono / Reality Glitch:** `shadow/curse` (`shadow`, `hero`) + `transitions/pixel-dissolve` (`shadow`, tua ngược!) → `holy/resurrection` (`arcane`) → `shadow/grasping-hands` ×2 + `shadow/dark-explosion` |

---

### 13. Trường Phái `tower` — Tháp Thần & Thương (5 Hero · *Tower of God, Fate, Shield Hero*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 81 | `tower_bam` · **Twenty-Fifth Bam** | `spear` `[SỬA LỆCH]` → **Kim Vàng Black March + Quả Cầu Thần Thủy Shinsu** → Form 4: **Gai Đỏ Enryu (Thorn) Bay Sau Lưng + Cánh Xanh-Đỏ** | `water` + `blood` | `water/water-orb` (`water`) + `critters/butterfly` (`cyber` Floral Butterfly Piercing!) + `nature/thorns` (`blood` Thorn!) | **Dual-Element Convergence:** `water/whirlpool` (`water`, `back`) + `nature/thorns` (`blood`) → `critters/butterfly` (`cyber`) → `water/water-jet` + `arcane/arcane-beam` (`water` + `blood`) |
| 82 | `tower_khun` · **Khun Aguero Agnis** | `spear` `[SỬA LỆCH]` → **Khối Lập Phương Lighthouse Xanh Lơ Lửng + Băng Thương Kết Tinh** | `ice` + `electric` | `scifi/hologram` (`ice` Lighthouse!) + `pickups/crystal-shard` (`ice`) + `ice/freeze` + `critters/jellyfish` (`electric` Sweetfish!) | **Fortress / Tactical Counter:** `scifi/laser-grid` (`ice`, `floor`) + `scifi/hologram` (`cyber`) → `ice/ice-lance` (`travel`) → `lightning/chain-lightning` (`electric`) + `ice/freeze` + `ice/ice-shatter` |
| 83 | `tower_rak` · **Rak Wraithraiser** | `spear` → **Đại Hắc Thương Đá Cỡ Lớn (Gấp 1.3× Thương Thường)** → Form 4: **Giáp Đá Cổ Đại Nứt Dung Nham** | `earth` + `stone` | `nature/boulder` + `nature/earth-spike` (`stone`) + `impacts/heavy-landing` | **Colossal Sky Drop:** `explosions/dirt-explosion` (`earth`, `hero`) → `melee/spear-sweep` (`stone`) → `nature/boulder` (`sky`) + `fire/meteor` (`earth`) + `nature/quake` |
| 84 | `tower_climber` · **Cu Chulainn** | `spear` → **Ma Thương Gae Bolg Đỏ Máu Có Ngạnh Gai** → Form 4: **Tia Sét Đỏ Quấn Chặt Mũi Thương** | `blood` + `arcane` | `arcane/rune-circle` (`blood` Cổ ngữ Rune) + `status/bleeding` + `projectiles/arrow` (`blood` lao đỏ rực!) | **Iaido / Piercing Fate:** `arcane/rune-circle` (`blood`, `floor`) → `transitions/slash-wipe` (`blood`) → `projectiles/arrow` (`blood`, `travel` siêu tốc) → `shadow/dark-explosion` (`blood`) + `status/bleeding` |
| 85 | `spear_hero` · **Kitamura Motoyasu** | `spear` → **Thánh Thương Vàng Gắn Ngọc Đỏ (Brionac)** → Form 4: **Lông Vũ Filo + Thương Thiên Thạch** | `gold` + `volt` | `holy/feather-burst` (`gold`) + `lightning/lightning-strike` (`volt`) + `weather/shooting-stars` | **Beam Overdrive:** `holy/feather-burst` (`gold`, `hero`) + `weather/shooting-stars` (`gold`, `back`) → `arcane/arcane-beam` (`gold`) → `fire/meteor` (`volt`) + `explosions/firework-burst` |

---

### 14. Trường Phái `murim` — Võ Lâm Kiếm Khí (4 Hero · *Mount Hua, Northern Blade, Nano Machine*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 86 | `mount_hua` · **Chung Myung** | `katana` `[SỬA LỆCH]` → **Kiếm Hoa Sơn (Jian Thép Trắng + Tua Đỏ Bay)** → Form 4: **Lưỡi Phủ Kiếm Khí Mai Hoa Tím-Hồng** | `neon` + `blood` | `weather/cherry-blossoms` (`neon` 24 Mai Hoa!) + `melee/sword-slash` (`neon`) + `nature/leaf-storm` (`neon`) | **Theatrical / Blossom Storm:** `weather/cherry-blossoms` (`neon`, `back`) → `transitions/slash-wipe` (`neon`) → `melee/spin-slash` (`neon`) ×2 + `nature/healing-bloom` (`neon`) |
| 87 | `plum_swordsman` · **Yu Iseol** | `jian` → **Băng Mai Kiếm Mảnh Ánh Trắng-Hồng + 2 Thanh Kiếm Khí Bay Quanh** | `ice` + `neon` | `weather/snow` (`ice`) + `weather/cherry-blossoms` (`neon`) + `ice/snowflake-burst` (`neon`) | **Dual-Element Convergence:** `weather/snow` (`ice`, `back`) + `weather/cherry-blossoms` (`neon`) → `transitions/shatter-wipe` (`ice`) → `melee/double-slash` (`neon`) + `ice/ice-shatter` |
| 88 | `murim_reborn` · **Jin Mu-won** | `jian` `[SỬA LỆCH]` → **Hắc Đao Tuyết Hoa (Snow Flower Đen Cong Sắc Lẹm)** → Form 4: **Bắc Thiên Kiếm Khí Đen-Xanh Lam** | `shadow` + `cyber` | `weather/fog` (`shadow`) + `transitions/slash-wipe` (`cyber`) + `melee/heavy-cleave` (`shadow`) | **Iaido Delayed Cut:** `weather/fog` (`shadow`, `back`) → `arcane/blink-out` (`shadow`) → `transitions/slash-wipe` (`cyber`) → `nature/tornado` (`shadow` Bắc Phong) + `shadow/dark-explosion` |
| 89 | `nano_demon` · **Cheon Yeo-woon** | `nanoblade` → **Thiên Ma Kiếm Vi Mạch Xanh Lơ + Mắt Quét Nano** → Form 4: **Vô Hình Kiếm Khí Tím-Xanh** | `cyber` + `arcane` | `scifi/scanner` (`cyber` Nano phân tích!) + `scifi/glitch` (`cyber`) + `projectiles/laser-bolt` (`cyber`) | **Chrono / Nano Overdrive:** `scifi/scanner` (`cyber`, `boss`) + `scifi/laser-grid` (`cyber`, `floor`) → `transitions/glitch-wipe` (`cyber`) → `melee/spin-slash` (`arcane`) + `scifi/emp-blast` |

---

### 15. Trường Phái `legend` — Kiếm Sĩ Huyền Thoại (7 Hero · *SAO, Berserk, AoT, Shield Hero, DanMachi*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 90 | `azure_blade` · **Kirito** | `twin` → **Song Kiếm Elucidator (Đen) + Dark Repulser (Xanh Ngọc)** → Form 4: **Vệt Sao Đôi 16 Nhát Starburst Stream** | `cyber` + `shadow` | `pickups/crystal-shard` (`cyber`) + `melee/double-slash` (`cyber` + `shadow`) + `status/haste` | **Speed-Blitz Barrage:** `status/haste` (`cyber`, `hero`) → `transitions/star-iris` (`cyber`) → `melee/double-slash` ×3 → `melee/spin-slash` + `explosions/plasma-explosion` (`cyber`) |
| 91 | `aurora_valkyrie` · **Asuna** | `lance` `[SỬA LỆCH]` → **Kiếm Mảnh Lambent Light (Bạc Chuôi Rổ Xanh Ngọc)** → Form 4: **11 Mũi Đâm Ánh Sáng Mother's Rosario** | `holy` + `cyber` | `pickups/crystal-shard` (`holy`) + `melee/thrust` liên hoàn + `holy/feather-burst` | **Speed-Blitz Barrage:** `holy/feather-burst` (`holy`, `hero`) → `melee/thrust` (`cyber`) ×4 (hình chữ thập 11 mũi) → `transitions/diamond-wipe` (`holy`) → `holy/holy-pillar` (`holy`) |
| 92 | `steel_vanguard` · **Guts** | `greatsword` → **Đại Kiếm Đồ Long (Dragonslayer Bản Siêu To 5px Mẻ Cạnh)** → Form 4: **Giáp Cuồng Chiến Đen Mắt Đỏ + Pháo Tay** | `blood` + `metal` | `projectiles/muzzle-shotgun` (Pháo tay trái!) + `status/rage` (`blood`) + `status/bleeding` | **Colossal Cleave:** `status/rage` (`blood`, `hero`) + `shadow/shadow-flames` (`blood`, `back`) → `transitions/slash-wipe` (`blood`) → `melee/heavy-cleave` (`metal`) + `impactFrame` + `nature/quake` |
| 93 | `sky_scout` · **Levi Ackerman** | `odm` → **Song Đao Cầm Ngược ODM + 2 Dây Móc Thép & Khí Nén Trắng** → Form 4: **Vòng Xoay Cưa Đôi Không Trung** | `metal` + `smoke` | `scifi/jetpack` (`smoke` khí nén ODM!) + `status/haste` + `melee/spin-slash` (`metal`) | **Iaido / Spin-Blitz:** `scifi/jetpack` (`smoke`, `hero`) + `arcane/blink-out` (`metal`) → `transitions/slash-wipe` (`metal`) ×2 → `melee/spin-slash` (`metal`) + `impactFrame` + `impacts/crit-hit` |
| 94 | `titan_heir` · **Eren Yeager** | `odm` → **ODM + Bàn Tay Cắn Chảy Máu Phát Sét Hóa Titan** → Form 4: **Hào Quang Sét Vàng + Khói Nóng Địa Chấn (The Rumbling)** | `volt` + `ember` + `smoke` | `lightning/lightning-strike` (`volt` biến hình Titan!) + `weather/fog` (`smoke` hơi nước!) + `nature/quake` | **Colossal Sky Drop (Rumbling):** `lightning/lightning-strike` (`volt`, `hero`) + `weather/fog` (`ember`, `back`) → `nature/quake` ×2 → `impacts/heavy-landing` (`ember`) + `explosions/big-explosion` |
| 95 | `shield_hero` · **Iwatani Naofumi** | `gauntlet` `[SỬA LỆCH]` → **Khiên Tháp Huyền Thoại Xanh Ngọc (Viên Ngọc Lục Ở Tâm)** → Form 4: **Khiên Phẫn Nộ Đen-Đỏ Rực Lửa (Wrath Shield)** | `heal` → `blood` + `shadow` | `impacts/shield-block` (`heal`) + `holy/divine-shield` (`heal`) → Form 4 bật `status/rage` (`blood`) + `shadow/curse` | **Fortress / Wrath Counter:** `holy/divine-shield` (`heal`, `hero`) → chuyển `status/rage` (`blood`) + `shadow/curse` → `nature/thorns` (`blood` Iron Maiden!) + `fire/flame-pillar` (`blood` Blood Sacrifice!) |
| 96 | `dungeon_farmer` · **Bell Cranel** | `dagger` → **Thần Đao Hestia Knife Đen Khắc Cổ Ngữ Xanh Trắng** → Form 4: **Chuông Anh Hùng Argonaut Tụ Quang Trắng-Đỏ** | `holy` + `fire` | `lightning/charge-up` (`holy` tiếng chuông Argonaut!) + `ui/level-up` (`gold`) + `fire/fireball` (Firebolt!) | **Beam / Charged Slash:** `lightning/charge-up` (`holy`, `hero`) + `pickups/loot-beam` (`holy`) → `transitions/star-iris` (`holy`) → `fire/flamethrower` (`fire` Argo Vesta!) + `holy/sunburst` |

---

### 16. Trường Phái `script` — Kịch Bản & Thần Tượng (4 Hero · *ORV, Vocaloid, unOrdinary*)

| # | `warriorId` · Nhân vật | Vũ khí hiện tại → **Vũ khí Độc Bản Nâng Cấp** (Form 4) | Bảng màu `PAL.*` | Chiêu thức & Hiệu ứng mới (`pixelfx`) | Ulti Director Archetype & Kịch bản Điện ảnh |
|---:|---|---|---|---|---|
| 97 | `reader_omniscient` · **Kim Dokja** | `book` → **Kiếm Trắng Unbroken Faith + Cửa Sổ Kịch Bản Xanh Lơ Lửng** → Form 4: **Đôi Cánh & Sừng Quỷ Vương Cứu Rỗi (Trắng-Đen)** | `cyber` + `holy` | `scifi/hologram` (`cyber` Fourth Wall!) + `pickups/loot-beam` (`gold` Tinh Tú tài trợ!) + `impacts/shield-block` | **Domain / Scenario Override:** `scifi/hologram` (`cyber`, `back`) + `weather/shooting-stars` (`gold`) → `transitions/pixel-dissolve` (`cyber`) → `holy/feather-burst` (`bone`) + `holy/holy-pillar` (`holy`) |
| 98 | `constellation_writer` · **Han Sooyoung** | `book` → **Bút Mực Đen + Màn Trang Bản Thảo Bay & Hỏa Diệm Đen (Black Flame)** | `shadow` + `arcane` | `fire/spirit-flame` (`shadow` Hắc Viêm!) + `transitions/blinds` (`bone` lật trang kịch bản!) | **Theatrical / Script Finale:** `transitions/blinds` (`arcane`, lật trang!) + `weather/shooting-stars` (`arcane`, `back`) → `fire/fire-tornado` (`shadow`) + `arcane/star-fall` (`gold`) |
| 99 | `idol_mage` · **Hatsune Miku** | `mic` → **Micro Sân Khấu Đính Đèn + Thanh Hành Baro Xanh Ngọc** → Form 4: **Ánh Đèn Sân Khấu Hologram** | `cyber` + `candy` | `ui/confetti` (`candy`) + `pickups/power-star` (`cyber`) + `status/charmed` (`candy`) + `scifi/hologram` | **Theatrical / Concert Beam:** `scifi/hologram` (`cyber`, `back`) + `ui/confetti` (`candy`) → `transitions/star-iris` (`cyber`) → `arcane/arcane-beam` (`cyber` MIKU MIKU BEAM!) + `explosions/firework-burst` (`candy`) |
| 100 | `unordinary_ace` · **John Doe** | `glove` → **Găng Tay Khí Đen-Vàng Copy Hào Quang Đối Thủ** → Form 4: **Bùng Nổ Tổng Hợp 4 Năng Lực (Sét + Lửa + Tia + Khiên)** | `shadow` + `volt` | `scifi/glitch` (`shadow` copy năng lực!) + `scifi/force-field` (`gold`) + `lightning/chain-lightning` (`shadow`) | **Chrono / Multi-Copy Overload:** `scifi/glitch` (`shadow`, `hero`) + `holy/divine-shield` (`gold`) → `transitions/glitch-wipe` (`volt`) → `lightning/lightning-strike` (`shadow`) + `arcane/arcane-beam` (`volt`) |

---

## Phần 5: Tiêu Chí Chấp Nhận (EARS) & Lộ Trình Triển Khai Đề Xuất

### 5.1. Tiêu Chí Chấp Nhận Cấp Cao (Chuẩn EARS từ BA Specialist)

- **`AC-WPN-01` (Ubiquitous):** Hệ thống phải gán cho đủ **100/100 hero** cấu hình vũ khí độc bản khớp nguyên tác Manga/Anime (bao gồm trang bị quyền/cước/ấn chú/đồng hành cho nhóm tay không), đạt **0%** trường hợp vũ khí lệch nguyên tác hay bỏ trống tay vô lý.
- **`AC-WPN-02` (State-driven):** Trong khi hiển thị ở **Lobby (chọn tướng)**, **Arena (chiến đấu)** và **Form 1 → 4**, hệ thống phải render nhất quán vũ khí đặc trưng và thể hiện rõ bước tiến hóa vũ khí theo Form.
- **`AC-VFX-01` (Event-driven):** Khi học viên đạt ngưỡng **Đòn thường → Finisher → Ulti**, hệ thống phải phân tầng rõ 3 cấp độ hiệu ứng; Đòn thường gọn nhẹ giữ nhịp học nhanh, Ulti trình diễn đúng 1 trong 10 Archetype Đạo Diễn.
- **`AC-VFX-02` (Ubiquitous):** Mọi chiêu thức/Ulti phải dùng đúng bảng màu Hue-Shifted `PAL.*` theo lore (hỗ trợ đa nguyên tố như Gojo Lam/Đỏ/Tím, Todoroki Băng/Lửa, Tanjiro Nước/Mặt Trời).
- **`AC-LRN-01` & `AC-LRN-02` (Learning-First):** Không bao giờ che khuất vùng từ vựng `.controls`; bấm `Enter` bỏ qua tức thì trong **`<= 16 ms`** không mất điểm/SRS/EXP và không đọng rác hiệu ứng trên cả `backCanvas` lẫn `frontCanvas`.
- **`AC-LRN-03` & `AC-LRN-04` (A11y & Perf):** Tôn trọng `prefers-reduced-motion: reduce` (chế độ `still`) và tự hạ tần số/cắt tile phụ trên mobile yếu để giữ P95 Worker `<= 12 ms`.

### 5.2. Lộ Trình Triển Khai 4 Đợt (Nối Tiếp Kế Hoạch `combat_arena_upgrade_brainstorm.md`)

| Đợt | Phạm vi kỹ thuật | Đầu ra nghiệm thu (Quality Gate) |
|---|---|---|
| **Đợt A · `pixelfx` Expanded & Dual-Layer Worker** | Vendor chọn lọc ~80 effect mới (`critters/*`, `transitions/*`, `water/*`, `weather/*`, `projectiles/*`, `pickups/*`, `scifi/*` + ~30 effect `meta.actor` qua **Chibi Silhouette Proxy**); mở rộng `FxCue` (`palette: PalId`, `layer`, `at`, `motion`); tách `backCanvas`/`frontCanvas`; bỏ eager warm-up sang **Scoped On-Demand Warm-Up**. | Unit test xác nhận `0` stock dummy, `Scoped Warm-Up <= 150ms`, `Enter`-skip `< 16ms`, P95 `<= 8ms`. |
| **Đợt B · Parametric Pixel-Weapon Forge** | Dựng 20 Archetype Renderer vũ khí (xóa `if (isHandWeapon) return;`), cấu hình 100 `WeaponBlueprint` + tiến hóa Form 1→4 + 12 `critters/*` đồng hành Form 4. | Chụp contact sheet kiểm tra 100 thumbnail Lobby render `< 120ms`, `0` mixel ở `1×/2×/3×`. |
| **Đợt C · Pilot 16 Flagship Heroes (16 Trường Phái)** | Nâng cấp đầy đủ chiêu thức, `PAL.*` đa cực và 10 Archetype Đạo Diễn Ulti cho **16 Hero đại diện** (Gojo, Luffy, Zoro, Sanji, Tanjiro, Zenitsu, Shinobu, Minato, Goku, Ichigo, Aizen, Escanor, Rimuru, Roy Mustang, Senku, Sung Jinwoo). | Anh trực tiếp duyệt hình ảnh, độ khác biệt, nhịp chiến đấu và FPS trên Desktop + Mobile. |
| **Đợt D · Rollout 84 Hero Còn Lại & Chốt QA/E2E** | Nhân bản nâng cấp hoàn chỉnh cho 84 hero còn lại; chạy full `npm test`, `tsc --noEmit`, `lint`, `build`, E2E Playwright luồng học từ vựng. | Đạt 100/100 hero độc bản vũ khí × chiêu thức × Ulti, 100% test xanh. |

---

## Phần 6: 5 Quyết Định Cốt Lõi Cần Anh Chốt Trước Khi Bước Sang Thiết Kế (BD/ADR)

1. **Chuẩn hóa ~16 Hero đang lệch vũ khí/tạo hình nguyên tác** *(VD: `dumpling_chef` Sanji bỏ muôi sang chân lửa; `solar_flux` Escanor bỏ súng buster sang Thần Phủ Rhitta; `levelling_farmer` Gon bỏ cuốc sang cần câu/Jajanken; `alchemist_flame` Mustang bỏ automail sang găng ấn giả kim; `shield_hero` Naofumi cầm Khiên; `time_sage` DIO bỏ rapier sang dao vàng + Stand; `esper_child` Tatsumaki sang tóc xanh + niệm lực; `tower_bam/khun` bỏ giáo thường sang Black March/Lighthouse)*:
   - **Đề xuất Hội đồng:** **Sửa dứt điểm toàn bộ 16 hero** (giữ nguyên 100% `warriorId` trong PostgreSQL để không ảnh hưởng tiến độ mở khóa của học viên). Anh đồng ý chứ?
2. **Tên hiển thị tiếng Việt (`displayName`) ở Lobby cho các hero vừa chuẩn hóa** *(VD: `levelling_farmer` đang là "Nông Phu Thăng Cấp", `greatest_builder` đang mang skill cũ "Lloyd Formation", `esper_child` đang là "Cô Bé Thần Giao")*:
   - **Đề xuất Hội đồng:** Giữ nguyên các tên Việt hóa đã khớp đẹp (an toàn bản quyền), **chỉ tinh chỉnh lại biệt danh tiếng Việt** cho đúng ~4–5 slot đang mâu thuẫn hoàn toàn với nhân vật mới (như Gon, Bulma, Tatsumaki, Noelle). Anh chọn giữ 100% tên cũ hay chỉnh ~4–5 tên lệch này?
3. **Vai trò của Repo tài nguyên pixel mã nguồn mở bên ngoài (0x72 / Kenney / DCSS — CC0):**
   - **Phương án 1 (Thuần Procedural + `pixelfx` — khuyến nghị của Architect & Skeptic):** 100% vũ khí trên tay và icon Armory vẽ từ cùng 1 **Parametric Pixel-Weapon Forge** + ~205 hiệu ứng `pixelfx` → đồng bộ 100% lưới pixel, 0 mixel, 0 ảnh ngoài.
   - **Phương án 2 (Hybrid):** Dùng Parametric Engine cho vũ khí trên tay trong trận, và dùng pack CC0 (0x72 / Kenney) làm **prop trang trí nền tĩnh** cho 8 đấu trường Boss (`Static Stage`) hoặc icon tĩnh Armory.
   - → Anh chọn **Phương án 1** hay **Phương án 2**?
4. **Phạm vi Vendor `pixelfx`:**
   - Đồng ý chiến lược **Vendor chọn lọc ~205/244 hiệu ứng** (gồm toàn bộ 12 `critters/*`, 10 `transitions/*`, 12 `weather/*`, 12 `water/*`, 13 `projectiles/*`, 11 `pickups/*`, và mở khóa ~30 effect `meta.actor` như `thunderclap`, `blink-in/out`, `divine-shield`, `status/*` bằng **Chibi Silhouette Proxy**, bỏ ~39 effect trùng lặp/stickman cứng) thay vì nạp mù 244/244?
5. **Cơ chế Tiến hóa Vũ khí & Đồng hành `critters/*` theo Streak + Nhịp triển khai Pilot:**
   - Anh có thích ý tưởng **Vũ khí tự tiến hóa theo Form 1→4 + triệu hồi đồng hành `critters/*` ở Form 4** (biến chuỗi học từ vựng thành sức mạnh nhìn thấy được) và đồng ý duyệt qua **Đợt C (Pilot 16 Flagship Heroes)** trước khi triển khai nốt 84 hero không?
