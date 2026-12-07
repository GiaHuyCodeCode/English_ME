# Kế hoạch rework toàn bộ chiêu và ulti của Chibi Hero

> **Ngày:** 04-12-2026
> **Trạng thái:** Đã triển khai và kiểm tra trong worktree; báo cáo này ghi lại phạm vi thực tế.
> **Worktree:** `codex/chibi-hero-moves-plan`
> **Phạm vi:** toàn bộ hero trong `WARRIOR_ROSTER`: 52 archetype hiện có và 48 hero expansion, tổng cộng 100 hero theo mã nguồn tại nhánh này.
> **Cho phép tham chiếu:** anh đã cho phép bê nguyên tên và cơ chế chiêu gốc từ manga, anime, manhwa vào bản thiết kế. Kế hoạch sẽ ghi rõ tác phẩm/chiêu nguồn để team triển khai đúng chất.

## Kết quả triển khai

- Đã nối các nhịp kỹ thuật trong kit hiện có với Pixelfx theo đủ **47 họ `TechniqueFx`**. Hit thường chọn effect ngắn/gọn; finisher mới thêm lớp signature thứ hai để giữ màn hình dễ đọc.
- Đã gán đủ **100/100 hero** một sequence ulti hai effect riêng; coverage test xác nhận 100 cặp module khác nhau. Sequence phát impact frame, payload chính và accent theo các mốc 0.38 / 0.42 / 0.68 của progress ulti, mỗi pha chỉ chạy một lần.
- `BattleVfxCanvas` gọi pixel layer theo beat kỹ thuật và sequence ulti; effect vector/element mặc định cũ được bỏ qua với hero đã nhận diện, vẫn giữ fallback khi ID không có trong roster.
- Reduced motion giữ một frame tĩnh cho payload ulti. Seed, palette nhân vật, reset theo sequence, hit-stop và giới hạn effect sống tiếp tục đi qua pixel layer hiện có.
- Không thêm Pixelfx module hoặc thư viện mới; dùng catalog hiện tại. Không đổi công thức combat, nhịp input, điểm, tên chiêu hay cấu trúc kit.
- Kiểm tra đạt: `pixel-fx-layer.test.mjs` (7), `combat-engine.test.mjs` (22), `battle-vfx.test.mjs` (1), `tsc --noEmit`; tổng 30 test trực tiếp.
- Giới hạn đã biết: đây là rework VFX/timing mapping trên rig và kit hiện có. Pose/action animation độc quyền theo từng chiêu gốc, âm thanh mới, và browser QA trên mobile chưa được làm trong lượt này; các phần đó cần asset/đạo diễn chuyển động riêng để thể hiện đúng mechanics như Bankai, domain hay Shadow Army. Báo cáo ý tưởng bên dưới vẫn là art brief cho vòng mở rộng đó.

## 1. Mục tiêu

Biến đòn thường, 6 nhịp kỹ thuật cá nhân, chiêu kết thúc và ulti của từng hero thành một bộ nhận diện chiến đấu riêng. Người chơi nhìn silhouette, đường chuyển động, nhịp ra đòn và hiệu ứng Pixelfx là nhận ra nhân vật nào đang đánh.

Đích đến không phải chỉ đổi màu hoặc thay hạt. Mỗi chiêu cần có pose của chính hero, anticipation, đường đánh, điểm trúng, phản ứng mục tiêu, recovery và lớp âm thanh phù hợp. Ulti phải có một mini-sequence kể lại sức mạnh đặc trưng của nhân vật trong một lượt ngắn.

Giữ nguyên toàn bộ quy tắc gameplay: công thức điểm, chấm đáp án, attempts, SRS, ghost race, số tim, điều kiện mở form, rage, lịch sử trận, thời lượng nhận input. VFX không bắt pointer/focus, không khóa bàn phím trong lúc câu hỏi kế tiếp cần nhập.

## 2. Hiện trạng và điểm cần sửa

- `combat-engine.ts` có 19 `HeroSkillId`, được chọn theo form qua `HERO_SKILL_POOLS`; danh tính hero chỉ phủ lên một phần của đòn đánh.
- `WARRIOR_KITS` cho mỗi hero 6 nhịp kỹ thuật trên combo; các hero expansion lấy tên từ signature cộng `NEW_ATTACKS` nhưng hình thể move vẫn được phân phối từ một tập tổ hợp move chung.
- `WARRIOR_ULTI` có ultimate riêng cho 52 archetype hiện có; 48 hero expansion hiện map ulti id về chính hero id.
- `BattleVfxCanvas.tsx` vẫn chứa nhiều nhánh vector đặc thù, trong khi `pixel-fx-layer.ts` và `pixel-fx-catalog.ts` đã có Pixelfx, palette, vị trí, flip, fit và các effect theo nguyên tố.
- Báo cáo nền [`PIXELFX_BRAINSTORM_HERO_BOSS_VFX.md`](PIXELFX_BRAINSTORM_HERO_BOSS_VFX.md) đã mô tả nền tích hợp Pixelfx và các đợt thay VFX tổng quát. Kế hoạch này tập trung vào phần còn thiếu: **dàn dựng riêng từng hero và từng ulti**, không thay lại nền Pixelfx đã có.

### Luồng dữ liệu cần giữ nhất quán

`WARRIOR_ROSTER` → `WARRIOR_KITS` / `getWarriorTechnique()` → `WARRIOR_ULTI` / `buildHeroSkillSpec()` → `BattleVfxCanvas` + `pixel-fx-catalog.ts` → `pixel-fx-layer.ts`.

Tên chiêu, timing hit và effect phải có cùng một nguồn khai báo hoặc test bao phủ để không xảy ra trường hợp banner gọi tên một chiêu nhưng canvas phát nhầm effect.

## 3. Hướng mỹ thuật và cách dùng chất liệu gốc

Anh đã cho phép dùng trực tiếp tên và cơ chế chiêu gốc. Khi thiết kế, ghi song song **tên gốc để nhận diện** và **tên hiển thị Việt hóa/Anh hóa hiện có**; không tự đổi tên đã được duyệt. Có thể tái dựng cơ chế đặc trưng như phân thân, biến hình, Bankai, domain, alchemy, aura, shadow army, hồi quy thời gian, constellation system, murim sword qi hoặc skill của các nhân vật trong danh sách tham chiếu.

Với Pixelfx, lấy đúng hành vi thị giác của cơ chế: ví dụ Rasengan là khối chakra xoáy nén ở lòng bàn tay; Bankai là chuyển pha/giải phóng hình thái rồi một nhát chém diện rộng; domain là khung không gian đóng lại và đòn trúng được dàn như một phán quyết; shadow extraction là bóng tách khỏi mặt đất rồi dựng thành quân. Không cần bê nguyên sprite, logo, panel manga hay cảnh quay; vẽ lại bằng chibi 64×48 và palette của game.

| Nhóm tham chiếu | Tác phẩm/nguồn gợi ý | Ngôn ngữ chuyển động nên lấy |
|---|---|---|
| Ninja, chakra, phân thân, nhãn thuật | Naruto | Hand-seal → chakra gather → dash/clone feint → signature hit; màu và biểu tượng riêng cho từng hero. |
| Khí công, biến thân, dịch chuyển, năng lượng hội tụ | Dragon Ball | Guard, aura nén, pose charge, teleport smear, beam/palm release. |
| Cao su, Haki, kiếm hồn, Bankai | One Piece, Bleach | Độ co giãn và quán tính; pressure ring; rút kiếm im lặng rồi giải phóng; silhouette thay đổi theo trạng thái. |
| Diệt quỷ và kiếm pháp hơi thở | Demon Slayer | Chuỗi thức kiếm có đường cong nguyên tố, nhịp chân/mắt rõ, pose kết thúc giữ một beat. |
| Ma pháp và hội pháp sư | Fairy Tail, Black Clover | Rune/circle, vật thể triệu hồi, ma lực bám theo vũ khí, burst và recovery. |
| Titan, anh hùng, năng lực biến đổi | Attack on Titan, My Hero Academia | Cảm giác scale bằng camera/frame/foreground, lực cơ thể, recoil và impact frame; tránh kéo dài lượt. |
| Thợ săn, aura, năng lực điều kiện | Hunter × Hunter | Chain, seal, mark, aura state; hiệu ứng cơ chế cần đọc được theo thứ tự. |
| Chiến binh phép, ma thuật hồi quy, slime/dungeon | Mushoku Tensei, Re:Zero, That Time I Got Reincarnated as a Slime, Solo Leveling | Spell grammar, reset echo, absorption/stance adaptation, shadow summon. |
| Leo tháp, shinsu, constellation, kịch bản | Tower of God, Omniscient Reader’s Viewpoint | Dòng shinsu, constellation UI có chủ đích, trang/kịch bản lật khung, spear line. |
| Murim, kiếm pháp hoa mai, nano system | Return of the Mount Hua Sect, Nano Machine, The Legend of the Northern Blade | Sword qi, cánh hoa có đường kiếm, nano scan → edge highlight → lưỡi kiếm tăng cấp. |
| Kiếm sĩ atomic, time-loop, dungeon builder | The Eminence in Shadow, Re:Zero, The Greatest Estate Developer | Tích lực nhỏ rồi giải phóng cực lớn; frame lặp có lệch; blueprint/construct ráp thành sân khấu ulti. |
| Cưa máy, vampire, hunter, farming | Chainsaw Man, Noblesse, The Beginning After the End, Solo Leveling / dungeon fantasy | Máy nổ và giật dây; blood contract; mark/counter; harvest growth thành payoff. |

Các tên trên là thư viện chỉ dẫn cho hero tương ứng trong repo, không có nghĩa mọi hero cùng dùng một template. Mỗi hero chỉ mượn đúng một fantasy trung tâm và 1–2 motif phụ.

## 4. Chuẩn một bộ chiêu cho từng hero

Mỗi hero có một trang đặc tả chiêu trong review checklist (không cần tạo 100 file config mới). Trước code, điền:

1. **Fantasy một câu:** nhân vật là ai và khán giả muốn thấy gì.
2. **Từ khóa nguồn:** tác phẩm và chiêu gốc tham chiếu; ghi rõ tên chiêu được phép dùng.
3. **Silhouette/prop:** vũ khí, tay thuận, stance, accessory hoặc summon nhận ra ở canvas 64×48.
4. **Ramp màu:** lấy từ màu hero + palette Pixelfx; trắng chỉ dùng ở lõi impact.
5. **Bộ 6 nhịp:** mỗi nhịp có tên, pose, effect, vị trí gốc, hit timing, recovery.
6. **Ultimate:** tên, 4–6 beat, effect chính, frame cao trào và pose kết.
7. **Âm thanh:** chọn âm đang có trước; chỉ bổ sung biến thể nếu có thể phân biệt mà không lấn tiếng đọc từ.

### Cấu trúc 6 nhịp chuẩn

| Nhịp | Chức năng | Ví dụ theo vũ khí/nguồn |
|---|---|---|
| 1. Opener | Giới thiệu vũ khí hoặc cơ chế | Rút kiếm, kunai ném, jab, niệm rune, bật máy. |
| 2. Link | Đòn nối nhanh | Dash slash, clone feint, chain pull, teleport step, jab-cross. |
| 3. Control | Khống chế/đổi vị trí | Bind, knock-up, seal, gravity lift, sword qi arc. |
| 4. Power-up | Trạng thái hoặc nạp lực | Aura, breath stance, transformation, domain boundary, nano scan. |
| 5. Signature | Đặc sản nhân vật | Chiêu gốc được ghi trong bảng scope bên dưới. |
| 6. Finisher | Kết thúc combo | Một hit rõ, freeze 0.08–0.14 s, camera shake pixel-snap, effect tàn dần. |

Không nhất thiết mọi hero phải có cùng ngữ nghĩa của 6 nhịp; bảng chỉ giữ nhịp combo nhất quán, còn tên/pose/effect là riêng từng người. Nếu combo hiện tại cho phép 7 beat, beat dư dùng repetition/variant chứ không phát minh thêm cơ chế gameplay.

### Cấu trúc ulti

`Tell (0.25–0.4 s) → charge/transform (0.3–0.5 s) → signature movement → hit 1–3 nhịp theo cơ chế → 1–2 frame impact → payoff/payload → recovery/pose`.

Giữ tổng lượt theo duration hiện có (hero khoảng 2.6 s trở lên tùy beat). Dùng `act` của Pixelfx hoặc host timeline đồng bộ; toàn bộ hero + effect đứng ở hit-stop, không chỉ riêng hạt. Ultimate có thể 3–5 nhịp nếu fantasy cần, nhưng phải nằm trong một lượt và không chặn câu tiếp theo.

## 5. Ma trận bao phủ roster

Tên ulti đang nêu là `UltiId`/`NEW_ATTACKS` hiện hành để làm điểm đối chiếu; khi rework, trước hết tìm đúng tên gốc tương ứng trong source rồi chọn sequence mới. “Mẫu hình” là brief hình ảnh và gameplay-feel, chưa phải thiết kế cuối.

### A. Mười hero đầu

| Hero | Chiêu/ulti hiện hành | Mẫu hình rework |
|---|---|---|
| `azure_blade` | `tideBreaker` | Song kiếm; hai quỹ đạo lệch pha, đòn kết tạo thủy triều kiếm khí. |
| `crimson_moon` | `moonEclipse` | Kiếm sĩ hắc nguyệt; vệt chém đỏ đen che trăng rồi để lại một đường cắt duy nhất. |
| `flame_brawler` | `infernoRush` | Quyền cước lửa; bước vào tầm, chuỗi đấm nén lửa, finisher bùng ngắn. |
| `steel_vanguard` | `ironTempest` | Đại kiếm/giáp; nâng kiếm nặng, chém quạt và mảnh giáp vuông văng theo hướng lực. |
| `lunar_samurai` | `lunarDawn` | Song đao; xoay stance, hai cung trăng giao nhau, ánh bình minh bật ở hit cuối. |
| `solar_flux` | `elementalConvergence` | Ngũ hành; năm dấu màu chạy tuần tự, hợp thành một đòn duy nhất. |
| `emerald_saber` | `verdantRupture` | Kiếm lục quang; vết kiếm như dây leo nứt mặt sàn, lá pixel rơi. |
| `thunder_ronin` | `stormJudgement` | Ronin lôi điện; rút kiếm chớp nhoáng, sét đánh đúng đường rút kiếm. |
| `void_reaper` | `voidSingularity` | Lưỡi hái hư không; vòng hút co về lưỡi hái, cắt gọn rồi dither tan. |
| `aurora_valkyrie` | `valkyrieRagnarok` | Thương/cánh; lao xuống từ quỹ đạo ngắn, cánh mở đúng lúc impact. |

### B. Hero anime/manga archetype (14)

| Hero | Gốc chiêu/tác phẩm đối chiếu | Mẫu hình rework |
|---|---|---|
| `spiral_ninja` | Naruto — Shadow Clone, Rasengan/Rasenshuriken | Clone lệch pha trước; chakra nén ở tay; shuriken xòe thành vòng và tan thành pixel gió. |
| `ki_master` | Dragon Ball — Kamehameha/Spirit Bomb/Instant Transmission | Gồng stance, aura bật bậc, dịch chuyển smear, beam có charge và recoil. |
| `water_breather` | Demon Slayer — Water Breathing | Katana vẽ đường sóng rõ từng thức; nước là đường chuyển động, không che thân. |
| `three_sword` | One Piece — Santoryu/Asura | Hai kiếm + pose kiếm thứ ba; bóng tay/đầu chồng silhouette, chín đường kiếm ở ulti. |
| `sky_scout` | Attack on Titan — ODM gear | Hai móc neo, đường bay chéo, đổi hướng giữa không trung, strike kết thúc tại mục tiêu. |
| `infinity_sorcerer` | Jujutsu Kaisen — Limitless/Domain Expansion | Vòng không gian mở, khoảng cách bị bẻ cong, miền khép lại trước một hit impact. |
| `steel_alchemist` | Fullmetal Alchemist — transmutation circle | Chạm đất → vòng giả kim chạy từng đoạn → vật chất ráp thành fist/weapon → recoil. |
| `moon_sailor` | Sailor Moon — Moon Healing/tiara transformation | Pose biến hình gọn, tiara/crescent trail, healing payload sáng nhưng không flash full screen. |
| `flame_pillar` | Demon Slayer — Flame Breathing | Flame arc lấy quỹ đạo kiếm; hổ lửa chỉ xuất hiện 1 nhịp làm payoff ulti. |
| `godspeed_kid` | Hunter × Hunter — Godspeed/Killua lightning | Tín hiệu điện quanh cơ thể → hai bước dash nhanh → điện chạy trên vết hit. |
| `storm_avenger` | Naruto — Kirin | Mây tụ thành silhouette, chỉ sét tự nhiên giáng một nhát; giữ màu hero riêng. |
| `caped_puncher` | One-Punch Man — Serious Punch | Pose bình thường, vạt áo/không khí nén, một cú đấm và shockwall; tránh nhiều hit nhỏ. |
| `frost_flame` | My Hero Academia — Half-Cold Half-Hot | Băng dâng từ một phía, lửa quét từ phía kia, giao nhau ở trung tâm impact. |
| `pegasus_knight` | Saint Seiya — Pegasus Meteor Fist | Pose lao tới, 5–7 nắm đấm sao theo nhịp, chòm sao khóa ở kết. |

### C. Batch archetype manga/manhwa (28)

| Hero | Nguồn/motif | Mẫu hình rework |
|---|---|---|
| `shadow_summoner` | Solo Leveling — Shadow Extraction/Army | Bóng bị ghim xuống, rút lên thành quân, hàng bóng chào rồi lao tới. |
| `tower_climber` | Tower of God — shinsu/spear bearer | Dòng shinsu bọc mũi thương, vòng năng lượng theo tầng, đâm xuyên tâm. |
| `iron_monk` | Murim/manhwa — palm/qi | Dậm chân, chưởng ấn hiện như lớp giáp, sóng khí nén thành bàn tay vàng. |
| `plum_swordsman` | Return of the Mount Hua Sect — plum blossom sword | Mai hoa mở theo đường kiếm, không rải particle ngẫu nhiên; 24 cánh bố trí có chủ ý. |
| `card_magician` | Yu-Gi-Oh!/card battle manga | Rút/lật lá bài, suit/royal flush hiện theo thứ tự, card burst thành biểu tượng chiêu. |
| `chain_hunter` | Hunter × Hunter — chain abilities | Xích bật ra từ tay, quấn/khóa điểm yếu, nút xích siết đúng hit. |
| `beast_tamer` | Beast/monster manga | Gọi 1 sói linh hồn thành silhouette, bầy sói lao nối đuôi, không spam thú nhỏ. |
| `mecha_pilot` | Gundam/mecha manga | HUD khóa mục tiêu, thruster, pháo nạp quỹ đạo, recoil thân máy. |
| `idol_mage` | Idol magical girl | Nhịp beat 3 nốt, staff mic mở vòng sáng, chòm sao nổ theo nhịp cuối. |
| `ink_painter` | Eastern fantasy/manhwa | Nét mực vẽ dần thành phong cảnh; rồng mực bật khỏi tranh rồi cuộn về. |
| `dragon_emperor` | Dragon emperor/dragon fantasy | Long ảnh cuộn quanh thân, vảy sáng từng cụm, đầu rồng lao qua hit point. |
| `time_sage` | Time-stop/time-loop manga | Đồng hồ đóng frame, afterimage lặp cùng vị trí lệch 1 pixel, bùng lại ở thời điểm gốc. |
| `phoenix_saint` | Phoenix/resurrection fantasy | Cánh lửa khép thành trứng, nứt mở hồi sinh, chim phượng bay lên rồi tắt. |
| `abyss_king` | Abyss/dungeon fantasy | Cổng vực mở thành silhouette, xúc tu/void kéo mục tiêu, cửa đóng bằng impact. |
| `sprout_guardian` | Nature spirit manga | Hạt nảy mầm → rễ giữ mục tiêu → hoa/cây bật lên ở finisher. |
| `dumpling_chef` | Cooking battle manga | Tung chảo, nguyên liệu xoay theo quỹ đạo; xử lý hài hước nhưng hitbox thị giác rõ. |
| `story_reader` | Omniscient Reader’s Viewpoint — scenario/book | Trang sách lật, panel dựng thành khung truyện, dòng chữ/khung che rồi chém xuyên. |
| `spirit_medium` | Onmyoji/spirit manga | Phù dán theo trục, nét mực đóng dấu, linh thể xuất hiện 1 frame để phong ấn. |
| `electric_cat` | Electric speedster/mascot | Tai dựng, tích điện ở đuôi, biến thành dash z-shaped, paw-print sparks. |
| `estate_engineer` | The Greatest Estate Developer — construction | Blueprint bật, mảnh tường/giàn giáo ráp nhanh, công trình đẩy hoặc sập thành payoff. |
| `insect_shifter` | Insect transformation | Cánh mở theo 2 frame, bụi phấn bay theo cánh, mũi châm chính xác. |
| `dream_swordsman` | Dream/reality-cut manga | Màn mơ cuộn như giấy, nhát kiếm làm rách giấc mơ, tỉnh bằng pose tĩnh. |
| `saw_berserker` | Chainsaw Man — chainsaw hybrid | Kéo nổ máy, thân giật theo lực, xích cưa tạo vòng tròn dày, không glow mượt. |
| `boxer_ghost` | Boxing manga + ghost-step | Vai xoay/nhún chân, ghost jab lùi đúng trục, hit không có trail dài. |
| `barbarian_survivor` | Survival/battle manga | Nhận đòn vào guard, phản kích bằng rìu, debris đất, rage chỉ đổi pose/palette. |
| `nano_murim` | Nano Machine | Scan pixel dọc tay/kiếm, cạnh vũ khí nâng cấp theo lớp, thrust cuối có reticle nhỏ. |
| `hero_hunter` | Hero-hunter/manhwa | Đánh dấu điểm yếu, né một hit, phản đòn bằng đường chém ngược; mark không giả làm điểm học. |
| `dungeon_farmer` | Dungeon farming/fantasy | Hạt gieo theo đường luống, mùa vụ tăng tốc, harvest crescent gom vật phẩm thành vòng lá. |

### D. Expansion (48 hero)

Với các hero dưới đây, chiêu mở màn và 5 tên hỗ trợ hiện được khai báo trong `NEW_WARRIORS`/`NEW_ATTACKS`. Đợt rework cần giữ tên gốc đã có, nối từng tên với đúng hành vi/cơ chế nguồn thay vì chỉ đổi effect theo màu. Ultimate hiện là `WARRIOR_ULTI[id] === id`; dùng chiêu thứ sáu/chiêu kết trong `NEW_ATTACKS` làm gợi ý sequence nhưng vẫn phải có một ulti riêng đủ payoff.

| Hero | Tác phẩm / chiêu gốc hiện trong bộ | Sequence hình ảnh cần triển khai |
|---|---|---|
| `nine_tails` | Naruto: Kage Bunshin, Kurama Chakra, Rasen Shuriken | Clone feint → chakra cloak → Rasenshuriken quay → Cửu Vĩ Loạn Ảnh ulti. |
| `sun_saiyan` | Dragon Ball: Kaioken, Instant Transmission, Spirit Bomb | Aura tăng bậc → teleport → quả cầu hội tụ trên đầu → Long Quyền Thiên Giáng. |
| `rubber_captain` | One Piece: Gatling, Gear Second, Red Hawk, Haki | Tay co giãn → nhịp Gatling → gear steam → Haki pressure → Bajrang Gun. |
| `soul_swordsman` | Bleach: Shunpo, Hollow Mask, Bankai, Mugetsu | Shunpo afterimage → mask → sân khấu Bankai thu hẹp → Mugetsu chém một đường. |
| `scarlet_sharingan` | Naruto: Amaterasu, Susanoo, Kirin | Mắt khóa điểm → lửa đen → Susanoo guard → Kirin giáng xuống. |
| `fire_fairy` | Fairy Tail: Fire Dragon Fist/Roar, Dragon Force | Hỏa quyền → long hống → vảy/aura Dragon Force → long quyền ulti. |
| `titan_heir` | Attack on Titan: Hardening, Titan Shift, War Hammer | Cứng hóa pixel → flash chuyển hình bằng silhouette → búa tinh thể → địa chấn. |
| `hunters_chain` | Hunter × Hunter: Dowsing/Holy/Judgment Chain, Emperor Time | Xích dò tìm → chain bind → đỏ mắt/Emperor Time → xích khóa mục tiêu. |
| `sun_breath` | Demon Slayer: Water Surface Slash, Flame Dance, Sun Halo Dragon, 13th Form | Thức kiếm nối thành vòng mặt trời; ulti là một vòng 13 nhịp rút gọn, không kéo dài lượt. |
| `mist_breath` | Demon Slayer: Sea of Clouds, Eight Layered Mist, Obscuring Clouds | Màn sương che đường chạy; chớp lộ đúng lúc blade hit; ulti là liên hoàn 8 lớp. |
| `insect_breath` | Demon Slayer: Butterfly Dance, Bee Sting, Dragonfly Dance | Cánh bướm rung → thrust chấm nhỏ → vòng châm liên tiếp → độc tan thành chấm tím. |
| `love_breath` | Demon Slayer: Love Breathing | Kiếm roi uốn cong đọc rõ đường; tim chỉ là motif nhỏ, không biến thành particle spam. |
| `black_clover` | Black Clover: Demon Slayer Sword, Black Meteorite, Black Hurricane | Anti-magic cắt rune → lao kiểu meteorite → lốc đen; giữ lõi hit trắng. |
| `wind_yuno` | Black Clover: Spirit of Zephyr | Gió ráp thành kiếm → spirit dive silhouette → zephyr slash kéo màn hình chéo. |
| `hero_academy` | My Hero Academia: Full Cowl, Delaware/Detroit Smash, Fa Jin | Aura tích tụ theo chi/nhịp → Fa Jin nén động năng → smash tạo pressure cone. |
| `blast_hero` | My Hero Academia: Explosion, Stun Grenade, AP Shot, Cluster | Nổ định hướng lòng bàn tay → lựu flash nhỏ → AP shot thẳng → cluster bùng nhiều điểm. |
| `gravity_hero` | My Hero Academia: Zero Gravity, Meteor Shower | Chạm mục tiêu làm debris bay lên → gom quỹ đạo → comet home run rơi xuống. |
| `spy_thorn` | Spy × Family: Thorn Strike | Stiletto thrust ngắn → gai đen mở sau lưng → lướt vượt qua → huyết hoa xoáy. |
| `esper_child` | Mob Psycho 100: telepathy/psychic burst | Biểu cảm tỉnh → aura đo bằng ring → vật thể nâng lên → tâm ba bung gọn, tránh màn hình nhấp nháy. |
| `chainsaw_heart` | Chainsaw Man: Rip Cord, Chainsaw Dash | Giật dây → engine cough → cưa lao xuyên → giọt máu/kim loại tối giản. |
| `bomb_devil` | Chainsaw Man: Bomb Trigger | Pin rút → flash silhouette → cú đá nổ → rocket rush; nhịp cắt rõ để đọc hit. |
| `devil_hunter` | Black Clover: Demon Union/Anti-Magic | Cánh bóng khép → lưỡi anti-magic xóa rune → black slash → union burst. |
| `blue_exorcist` | Blue Exorcist: Kurikara Draw, Blue Flame | Rút kiếm xanh → lửa bọc lưỡi → trừ tà ba nhát → rồng lam. |
| `alchemist_flame` | Fullmetal Alchemist: Flame Alchemy/Spark Snap | Chụm ngón/tia lửa → vòng oxy nổ theo đường → cột lửa; giữ effect sạch ở tâm. |
| `stone_scientist` | Dr. Stone: Science Kingdom/Sulfa | Blueprint công thức → vật liệu ráp → sulfa burst; ulti dây chuyền phản ứng từng beat. |
| `alchemy_princess` | Fullmetal Alchemist: Transmutation/Alchemy Circle | Chạm/đập tay → vòng chuyển hóa → golden lance → crest khóa khi kết. |
| `slime_king` | That Time I Got Reincarnated as a Slime: Predator/Great Sage/Beelzebuth | Hấp thụ thành vòng xoáy → Great Sage scan → Beelzebuth mở hàm bóng → nuốt gọn. |
| `shield_hero` | The Rising of the Shield Hero: Shield Prison/Iron Maiden | Khiên mở nhiều lớp → khóa mục tiêu → Iron Maiden khép như bẫy rồi vỡ thành tia. |
| `spear_hero` | The Rising of the Shield Hero: lightning spear | Xoay thương → sét chạy dọc cán → thrust xuyên tâm → lôi vũ. |
| `reincarnated_mage` | Mushoku Tensei: Water Ball/Stone Cannon/Quagmire | Spell cast nhỏ → 3 projectile khác vật lý → quagmire giữ mục tiêu → thủy pháo lớn. |
| `shadow_atomic` | The Eminence in Shadow: I Am Atomic | Aura nén trong silhouette nhỏ → im lặng một beat → nguyên tử nở thành vòng đồng tâm. |
| `time_leaper` | Re:Zero: Return by Death/time reset | Echo của pose trước lặp 2–3 lần → kim đồng hồ lùi → phản kích kết ở vị trí ban đầu. |
| `solo_monarch` | Solo Leveling: Shadow Extraction/Army | Mark bóng → kéo bóng ra khỏi sàn → quân xuất hiện từng silhouette → Arise/ulti bùng đội hình. |
| `solo_iron` | Solo Leveling: shadow tank/iron | Guard giáp nặng → shadow exchange blink → thiết quyền → iron wall vỡ bung. |
| `tower_bam` | Tower of God: Shinsu Control/Black March | Shinsu orb chảy quanh tay → ignition glow → black march thrust → cột sóng lam. |
| `tower_khun` | Tower of God: Ice Shinsu/strategist | Vòng bẫy đóng → spear băng bật lên → đường băng chia ô → phong ấn lam tinh. |
| `tower_rak` | Tower of God: spear bearer/stone shinsu | Nạp trọng tâm → phóng lao đá → va chạm làm rạn pixel nền → cự thạch giáng. |
| `murim_reborn` | Return of the Mount Hua Sect: Plum Blossom/Sword Qi | Sword qi kẻ đường hoa → cánh mai theo quỹ đạo kiếm → hồi xuân phản kiếm. |
| `mount_hua` | Murim: Twenty-Four Plum Blossoms/Violet Sword Qi | 24 vệt kiếm theo formation, mỗi vệt sáng theo ramp cứng; ulti hoa mai thăng long. |
| `nano_demon` | Nano Machine: Nano System/Demon Sword | Scan mạch → lưỡi dao thay từng pixel → mạch xung → nano storm. |
| `murim_log` | Murim: Heavenly Demon Palm/Strike | Lòng bàn tay mở → huyết khí tụ → chưởng ép ngang sân → thiên ma đại quyền. |
| `reader_omniscient` | Omniscient Reader’s Viewpoint: Bookmark/Character List/Fourth Wall | Trang lật → khung panel đóng → Fourth Wall hiện viền bảo hộ → kịch bản giáng. |
| `constellation_writer` | Omniscient Reader’s Viewpoint: Celestial Script/Sponsor Gift | Viết rune lên trời → constellation nodes bật sáng → star stream bắn theo tọa độ. |
| `returner_magic` | A Returner’s Magic Should Be Special: Reverse Circle/Analyze | Scan pattern địch → rune đảo hướng → ma trận phản chiếu → spell quay lại người bắn. |
| `greatest_builder` | The Greatest Estate Developer: Lloyd Formation/Engineering Plan | Bản vẽ → công trình lắp block-by-block → waterway rush → pháo đài bật lên. |
| `noble_vampire` | Noblesse/vampire fantasy: Blood Spear/Dark Contract | Hợp đồng đóng dấu → blood spear hình học → huyết vũ liên thích → nguyệt thực đỏ. |
| `unordinary_ace` | unOrdinary: Aura Copy/Power Copy | Đọc aura → copy màu/stance trong một nhịp → đa sắc liên kích, giữ palette dễ đọc. |
| `levelling_farmer` | Dungeon-farming fantasy: Seed Rain/Harvest Spirit | Gieo hạt → buff growth → spirit hiện như bông lúa → harvest crescent gom cả sân. |

> Nếu tên/mapping trong `NEW_ATTACKS` thay đổi trước khi implementation bắt đầu, cập nhật bảng này từ code thay vì giữ tên cũ trong tài liệu.

## 6. Quy trình Pixelfx cho mỗi họ chiêu

1. **Tra cứu trước:** trong checkout Pixelfx, `node tools/list.mjs <từ khóa>`; xem `docs/CATALOG.md`; đọc 2–3 effect gần nhất. Tái dùng Pixelfx có sẵn trước khi viết mới.
2. **Art brief một câu:** nêu action, hướng di chuyển, palette, nhịp, điểm trúng và cách kết thúc. Chốt trước khi viết file effect.
3. **Chọn giải pháp:** ưu tiên Pixelfx có sẵn + palette/seed/flip/angle/knobs; ghép `moves/` và effects thành act; chỉ viết effect custom khi hiệu ứng gốc không biểu đạt đúng cơ chế.
4. **Draft 3–5 biến thể** cho signature/ulti mới khi art direction còn mở. Render và chọn từ contact sheet, không chọn chỉ qua code.
5. **Act test:** nhìn 12 fps pose sheet và MP4; xác nhận tay, vũ khí, hướng người, anticipation, contact/freeze và recovery khớp effect.
6. **Tối thiểu 3 vòng refine** cho effect mới: mỗi vòng sửa lỗi thị giác lớn nhất (mush, nhạt, đều tay, floaty, telegraph khó đọc), render lại và so sánh.
7. **Check sạch:** `node tools/check.mjs <id>`. Với effect đã có, chỉ cần render/soi act ở tổ hợp palette và canvas cuối, không tạo draft thừa.
8. **Tích hợp:** thêm đúng catalog entry; gắn vào hero/skill/ulti; test `fit`, cleanup khi đổi lượt, reduced motion và seed xác định.

### Tiêu chuẩn pixel-art

- Palette ramp 4–6 bước; cạnh cứng, không anti-alias/gradient vector; glow nhẹ 0.2–0.5 chỉ để đỡ màu.
- Một tiêu điểm chính, đọc được ở độ phân giải effect thực tế; mảnh nhỏ/khói không che input, hero hay boss.
- Trắng dành cho 1–2 frame ở lõi va chạm; không đảo màu/full-screen flash dày.
- Mọi random có seed; one-shot tan/rụng/co lại trước khi hết; loop có seam sạch.
- Mỗi effect đặt đúng anchor: vũ khí, bàn tay, chân/sàn, điểm trúng hoặc projectile; không dùng chung một tâm cho toàn chiêu.
- Timing hit lấy từ `act.hits` hoặc một constant chia sẻ với engine, không eyeball một con số khác nhau trong canvas.

## 7. Kế hoạch thực hiện

| Đợt | Phạm vi | Kết quả có thể duyệt |
|---|---|---|
| 0. Audit & schema | Chụp danh sách 100 hero, kiểm tra 6 nhịp, tên ulti, FX hiện tại; tạo checklist roster kiểm coverage | Không thiếu id, không trùng tên/chiêu, ma trận map tên → effect. |
| 1. Bộ chuẩn | Làm một hero kiếm, một cận chiến, một phép thuật, một manhwa/summon; thử 6 nhịp + ulti trọn bộ | Chốt chất lượng pixel, timeline, layout và duration trước khi nhân rộng. |
| 2. Hero theo họ | Triển khai theo vũ khí/cơ chế, mỗi batch 6–10 hero; viết move/effect mới chỉ khi catalog không đủ | PR nhỏ, contact sheet cho từng batch, dễ chỉnh art direction. |
| 3. Ulti showpiece | Làm riêng từng ulti; ưu tiên các mẫu có mechanic khác nhau (Bankai, domain, Serious Punch, Shadow Army, Fourth Wall, time rewind, alchemy) | Không còn ulti rơi về payload nguyên tố chung nếu tên/identity là riêng. |
| 4. Tích hợp và dọn | Xóa nhánh vector cũ khi đã có pixel thay thế; giữ DOM cut-in/chữ nếu sắc nét và dễ đọc | Không có VFX trùng, timer/effect cũ không tràn sang hero/round mới. |
| 5. Kiểm tra trong trận | Browser run, bàn phím mở, mobile, mute, reduced motion, replay cùng seed | Thấy/đọc được chiêu, âm không che từ, gameplay metric giữ nguyên. |

### Batch đề xuất

1. **Melee silhouette:** azure_blade, three_sword, water_breather, plum_swordsman, mount_hua, flame_pillar, caped_puncher, boxer_ghost.
2. **Energy/element:** ki_master, sun_saiyan, nine_tails, fire_fairy, frost_flame, storm_avenger, blue_exorcist, spear_hero.
3. **Space/system:** infinity_sorcerer, shadow_atomic, shadow_summoner, solo_monarch, time_leaper, time_sage, tower_bam, tower_khun.
4. **Control/summon/trap:** chain_hunter, hunters_chain, beast_tamer, spirit_medium, card_magician, esper_child, abyss_king, story_reader.
5. **Gadget/construct/style:** mecha_pilot, steel_alchemist, alchemy_princess, stone_scientist, greatest_builder, nano_demon, estate_engineer.
6. **Remaining hero + novelty:** phần còn lại theo cùng checklist, giữ unique kits như dumpling_chef, idol_mage, sprout_guardian, levelling_farmer.

## 8. Chạm code dự kiến khi bước sang implementation

- `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/combat-engine.ts`: roster, `WARRIOR_KITS`, `WARRIOR_ULTI`, kỹ năng/form, thời điểm hit. Không đổi điểm hay điều kiện chiến đấu.
- `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/BattleVfxCanvas.tsx`: bỏ dần nhánh vector khi pixel replacement đã khớp.
- `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/pixel-fx-layer.ts`: dùng timeline hiện có; chỉ sửa nếu cần anchor/act behavior thực sự mới.
- `ENGLISHTRACKER_NEXTJS/src/lib/pixel-fx-catalog.ts`: effect cho move/ulti; không thêm wrapper cho mỗi hero nếu có thể map thẳng catalog.
- `ENGLISHTRACKER_NEXTJS/src/lib/hero-chibi.ts`: chỉ thêm pose/prop nếu rig hiện có không thể diễn được cơ chế của nhân vật.
- `ENGLISHTRACKER_NEXTJS/src/lib/audio.ts`: thêm sound variant chỉ khi effect cần cue timing mới; tiếng đọc từ vẫn ưu tiên.
- Tests: `combat-engine.test.mjs`, `battle-vfx.test.mjs`, `pixel-fx-layer.test.mjs`, và test nhỏ kiểm tra roster coverage/tên ulti/FX mapping nếu thay đổi logic chọn chiêu.

Trước mỗi sửa trong code, grep tất cả caller của hàm/type đụng vào; một nguồn chung cho mapping beats/effect preferable hơn if-chain ở từng caller.

## 9. Cổng duyệt chất lượng

### Đạt mỹ thuật khi

- Hero nhận ra được ở idle và trong frame hành động; weapon/hand không xuyên thân hoặc teleport.
- Opener, signature, finisher và ulti khác nhau bằng silhouette/timing/cause-effect, không chỉ đổi palette.
- Contact sheet 1× đọc được; animation 12 fps có anticipation và follow-through; ulti có một frame cao trào dễ nhớ.
- Contact/HUD/input không bị hạt che; mobile không tụt khung thấy rõ; reduced-motion còn pose/motif tĩnh dễ hiểu.

### Đạt gameplay khi

- Một lần trả lời đúng/sai vẫn tạo cùng dữ liệu và điểm trước khi rework.
- Input không khóa thêm; chuyển hero/boss/round hủy effect và timer cũ.
- Replay cùng seed cho cùng pattern; âm không làm chìm voice/dictation; không có hiệu ứng lặp do render loop.

## 10. Rủi ro và cách giảm

| Rủi ro | Giảm thiểu |
|---|---|
| Có tới 100 hero, việc vẽ tay từng chiêu dễ kéo dài | Chọn một move kit nhỏ cho từng cơ chế, tái dùng primitive Pixelfx; custom art chỉ cho chiêu nhận diện và ulti. Không nhân bản effect vì đổi màu. |
| Tên gốc có thể không khớp với pose/effect hiện tại | Audit tên → source effect trước; có coverage assertion cho roster và catalog. |
| Timeline VFX lệch hit engine | Một constant/act metadata làm nguồn timing; freeze cả pose và effect. |
| Ulti dài làm chậm bài học | Giữ duration lượt hiện tại; cắt beat trang trí, không thêm thời gian chờ. |
| Hiệu ứng nổi hơn từ/ngữ âm | Hạt nằm trong arena, giảm mật độ mobile, ưu tiên voice, mute/reduced motion. |
| Khác biệt style giữa các batch | Dùng bảng palette/ramp, kích thước pixel, mật độ hạt, impact frame và checklist chung; duyệt batch chuẩn ở đợt 1. |

## 11. Việc chưa nằm trong kế hoạch

Không làm boss, hệ thống combat mới, thêm stat/damage, đổi công thức điểm, thêm asset spritesheet thủ công, thêm thư viện, hoặc thay toàn bộ chibi art. Chỉ mở scope đó nếu rework hero cho thấy phụ thuộc cụ thể.

**Bước tiếp theo:** nếu tiếp tục mở rộng beyond VFX mapping hiện tại, dùng bảng art brief từng hero làm đầu vào để tạo pose/action độc quyền và QA trực quan trên desktop/mobile. Phần mapping Pixelfx cho 100 hero đã có trong code và coverage test.
