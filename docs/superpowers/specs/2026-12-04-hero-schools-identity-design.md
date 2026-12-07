# Thiết kế: Trường phái & bản sắc riêng cho 100 chibi hero (trận đấu từ vựng)

> Ngày: 04-12-2026 · Nhánh: `worktree-vocab-battle-hero-schools` · Trạng thái: chờ anh duyệt

## 1. Ý định

Anh muốn mỗi chibi hero ra đòn — từ đánh thường, chiêu kỹ thuật, finisher đến ulti — **mang dấu ấn của một nhân vật anime/manga/manhwa cụ thể**, đủ rõ để người chơi xem là nhận ra "à, đây là Zenitsu", "đây là Gojo". Các hero được gom vào **trường phái** (cùng tác phẩm hoặc cùng lối đánh), nhưng trong trường phái mỗi người vẫn có màu, nhịp và chiêu tủ riêng.

Anh đã duyệt hai điều:
- **Giữ nguyên độ mượt chuyển cảnh hiện tại** (hit-stop, worker pixelfx, chuyển từ tức thì sau lượt — commit `8815052`).
- **Không còn quan tâm giới hạn thời gian**: hero có thể đánh chậm hơn để người xem kịp thấy; người chơi muốn đi nhanh thì **nhấn Enter để bỏ qua** màn đánh.

## 2. Mục tiêu / Không làm / Thất bại nếu

**Mục tiêu**
1. Cả 100 hero có nguồn cảm hứng rõ (tác phẩm + nhân vật), không trùng nhân vật.
2. Mỗi hero: 6 chiêu kỹ thuật đặt theo **tên chiêu gốc**, effect pixel riêng cho từng chiêu, và **ulti 3–5 pha** dàn cảnh theo cơ chế chiêu gốc (Kamehameha có nạp → bắn tia; Domain Expansion có miền khép lại; Arise có bóng trồi lên…).
3. 16 trường phái, mỗi trường phái có "ngữ pháp" chung nhìn là biết: cách xuất hiện, aura, kiểu tia hit, nhịp độ.
4. Nhịp đánh chậm hơn theo trường phái (≈ ×1.15–×1.45 so với hiện tại); Enter bỏ qua màn đánh bất cứ lúc nào.

**Không làm**
- Không đổi công thức điểm, chấm đáp án, tim, SRS, điều kiện lên form, boss.
- Không vẽ lại toàn bộ chibi (LOOKS giữ nguyên; chỉ đổi vũ khí cho vài hero khi lệch hẳn với nguồn — danh sách ở §6).
- Không đổi tên hiển thị của hero.

**Thất bại dù chạy được nếu**
- Hai hero khác nhau mà nhìn chiêu không phân biệt được (chỉ khác màu).
- Màn đánh giật hơn hiện tại, hoặc effect còn sót sang lượt/hero sau.
- Enter bỏ qua mà làm mất điểm/sát thương hay kẹt input.
- Chép sprite, logo, khung hình gốc. Ta chỉ dựng lại **tên chiêu và cơ chế/hình dạng chung** (cầu xoáy, tia sét trên tay, sóng trăng lưỡi liềm) bằng pixel của game.

## 3. Hiện trạng liên quan

- `combat-engine.ts`: 52 kit viết tay + 48 kit expansion sinh tự động (move ngẫu nhiên từ tổ hợp chung, effect theo họ `TechniqueFx`). 23 move độc quyền (cloneRush, kiBeam, chidoriLance…) vẽ bằng vector trong `BattleVfxCanvas.drawExclusiveMove`, một số tô màu cứng.
- `hero-battle-fx.ts`: effect chọn theo **họ** (47 họ dùng chung 36 effect) + ulti 2 pha cố định (impact 0.38 → payload 0.42 → accent 0.68).
- `lib/pixelfx`: chỉ vendored 36/246 effect. Bản upstream (patch-gg/pixelfx, MIT, core giống hệt bản đang dùng) có sẵn: `arcane-beam`, `arcane-orb`, `void-orb`, `black-hole`, `time-stop`, `summon-rise`, `soul-rise`, `necro-skulls`, `chain-lightning`, `shadow-flames`, `spirit-flame`, `fire-breath`, `fire-tornado`, `flamethrower`, `cartoon-pow`, `nuke`, `cherry-blossoms`, `leaf-storm`, `vine-whip`, `whip-crack`, `scythe-reap`, `heavy-cleave`, `dagger-flurry`, `spear-sweep`, `thrust`, `uppercut`, `claw-swipe`, `hammer-smash`, `ice-spikes`, `frost-nova`, `water-jet`, `whirlpool`, `geyser`, `divine-shield`, `force-field`, `portal`, `blink-in/out`, `star-fall`, `shooting-stars`, `glitch`, `scanner`, `energy-disc`, `rocket`, `smoke-bomb`, `eclipse`, `feather-burst`, `resurrection`, `sunburst`, `fog`, `slash-wipe`… — đủ để mỗi chiêu gốc có hình riêng.
- Enter hiện **không** cắt được màn đánh (`requestAdvance` chỉ xếp hàng chờ `exchangeEndsAt`).
- Không có giới hạn thời gian theo từ (chỉ có cửa sổ parry và thanh đọc đáp án sai) → kéo dài màn đánh không phá luật nào.

## 4. Các hướng đã cân nhắc

| Hướng | Mô tả | Đánh đổi |
|---|---|---|
| A. Chỉ đổi tên + màu | Đổi callout sang tên chiêu gốc, giữ effect theo họ | Rẻ, nhưng 100 hero vẫn trùng effect → không đạt mục tiêu nhận diện. |
| B. Vẽ tay chiêu độc quyền cho từng hero | 100 × (rig pose + vector) riêng | Đúng chất nhất nhưng khối lượng khổng lồ, phong cách lệch nhau, khó bảo trì. |
| **C. Trường phái + bảng bản sắc dữ liệu + mở rộng pixelfx (chọn)** | 16 trường phái định ngữ pháp chung; mỗi hero 1 bản ghi dữ liệu: nguồn, tên chiêu gốc, move, effect từng chiêu, ulti nhiều pha; vendored thêm effect upstream; move độc quyền cũ thành move của trường phái | Phủ đủ 100 hero, nhận diện bằng hình + tên + nhịp; tái dùng rig/move cũ; chỉ vẽ mới khi catalog không diễn được cơ chế. |

Anh giao phần "làm thế nào" cho em → chọn **C**.

## 5. Thiết kế

### 5.1 Lớp dữ liệu mới: `hero-identity.ts`

Một nguồn khai báo duy nhất cho mọi hero (thay `HERO_TECHNIQUE_FX` theo họ và `HERO_ULTIMATE_FX` 2 pha):

```ts
interface HeroIdentity {
  school: SchoolId;
  source: { work: string; character: string };       // dùng cho test/README, không bắt buộc hiển thị
  techniques: readonly [TechniqueSpec x6];            // move + tên chiêu gốc + effect riêng
  finisher: { name: string; fx: FxCue[] };
  ulti: { name: string; phases: UltiPhase[] };        // 3–5 pha
  weapon?: WeaponKind;                                // chỉ khi cần đổi (§6)
}
interface TechniqueSpec { move: HeroMove; name: string; fx: FxCue[] }   // 1–2 cue mỗi chiêu
interface FxCue { mod: PixelFxId; at?: 'boss'|'hero'|'floor'|'sky'|'hand'; delay?: number; palette?: 'hero'|'spark'|'own'|string[]; flip?: boolean; dx?: number; scale?: number }
interface UltiPhase extends FxCue { start: number /* 0..1 progress */; fit: number; shake?: number; freezeMs?: number }
```

`WARRIOR_KITS` được sinh từ bảng này (vẫn đảm bảo luật combo: có launcher, có move hạ cánh, ≥2 move trên không — test giữ nguyên). Tên callout lấy từ `name` (tên chiêu gốc, ví dụ `HINOKAMI KAGURA: ENBU!`, `RASENGAN!`, `DOMAIN EXPANSION: UNLIMITED VOID!`).

### 5.2 Trường phái (`hero-schools.ts`)

Mỗi trường phái định:
- **tempo**: hệ số thời lượng màn đánh (áp vào `meleeDurationMs` và ulti); hit-stop giữ nguyên tuyệt đối thời gian (ms) như hiện tại để giữ cảm giác mượt.
- **entry**: cách hero lao vào (shunpo/blink, smoke poof, rút kiếm iaido, vòng phép dưới chân, móc ODM, trồi lên từ bóng).
- **aura**: ramp + kiểu hạt quanh hero trong lượt (lửa, sét, khí, cánh hoa, bóng).
- **hitFx** mặc định cho các hit phụ trong beat (claw-swipe, sword-slash, thrust, blunt…) — thay cho hitSpark chung.
- **movePool**: các move độc quyền cũ trở thành move của trường phái (vd. `kiBeam` dùng cho Goku/Vegeta, `chidoriLance` cho Sasuke/Kakashi, `cloneRush` cho Naruto/Minato).

| # | Trường phái | Tempo | Hero (nguồn) |
|---|---|---|---|
| 1 | **Hơi Thở Diệt Quỷ** (Kimetsu no Yaiba) | ×1.25 | water_breather (Tomioka Giyu), flame_pillar (Rengoku), thunder_ronin (Zenitsu), emerald_saber (Shinazugawa Sanemi), crimson_moon (Uzui Tengen), lunar_samurai (Kokushibo), sun_breath (Tanjiro), mist_breath (Tokito Muichiro), insect_breath (Kocho Shinobu), love_breath (Kanroji Mitsuri) |
| 2 | **Nhẫn Thuật** (Naruto) | ×1.2 | spiral_ninja (Namikaze Minato), nine_tails (Naruto – Kurama), storm_avenger (Sasuke), scarlet_sharingan (Kakashi), beast_tamer (Kiba & Akamaru), ink_painter (Sai), insect_shifter (Aburame Shino), sprout_guardian (Senju Hashirama) |
| 3 | **Khí Công & Tiểu Vũ Trụ** (Dragon Ball, Saint Seiya, Sailor Moon) | ×1.35 | sun_saiyan (Goku), ki_master (Vegeta), pegasus_knight (Seiya), dragon_emperor (Shiryu), phoenix_saint (Ikki), moon_sailor (Sailor Moon) |
| 4 | **Hải Tặc** (One Piece) | ×1.2 | rubber_captain (Luffy), three_sword (Zoro), flame_brawler (Ace), dumpling_chef (Sanji) |
| 5 | **Tử Thần** (Bleach, Soul Eater) | ×1.3 | soul_swordsman (Ichigo), dream_swordsman (Aizen), electric_cat (Yoruichi), saw_berserker (Zaraki Kenpachi), void_reaper (Maka & Soul) |
| 6 | **Chú Thuật & Trừ Tà** (Jujutsu Kaisen, Inuyasha, Ao no Exorcist) | ×1.35 | infinity_sorcerer (Gojo), abyss_king (Sukuna), shadow_summoner (Fushiguro Megumi), spirit_medium (Miroku), blue_exorcist (Okumura Rin) |
| 7 | **Ma Pháp Sư** (Fairy Tail, Black Clover, Thất Hình Đại Tội, isekai) | ×1.35 | fire_fairy (Natsu), black_clover (Asta), wind_yuno (Yuno), devil_hunter (Yami Sukehiro), story_reader (Noelle Silva), reincarnated_mage (Rudeus), returner_magic (Desir Arman), slime_king (Rimuru), solar_flux (Escanor) |
| 8 | **Giả Kim & Kỹ Thuật** (FMA, Dr. Stone, Gurren Lagann, Edgerunners…) | ×1.3 | steel_alchemist (Edward Elric), alchemist_flame (Roy Mustang), alchemy_princess (Mei Chang), stone_scientist (Senku), estate_engineer (Lloyd Frontera), mecha_pilot (Simon – Gurren Lagann), greatest_builder (Bulma), nano_murim (Lucy – Edgerunners) |
| 9 | **Anh Hùng & Siêu Năng** (My Hero Academia, One Punch Man) | ×1.2 | hero_academy (Deku), blast_hero (Bakugo), gravity_hero (Uraraka), frost_flame (Todoroki), caped_puncher (Saitama), hero_hunter (Garou), esper_child (Tatsumaki) |
| 10 | **Quyền Vương** (Hajime no Ippo, Hokuto no Ken, HxH, Vinland Saga) | ×1.15 | boxer_ghost (Ippo), murim_log (Kenshiro), iron_monk (Netero), barbarian_survivor (Thorkell) |
| 11 | **Thợ Săn & Ác Ma** (Hunter × Hunter, Chainsaw Man, Spy × Family, Tokyo Ghoul) | ×1.2 | godspeed_kid (Killua), hunters_chain (Kurapika), card_magician (Hisoka), levelling_farmer (Gon), chain_hunter (Suzuya Juuzou), spy_thorn (Yor), chainsaw_heart (Denji), bomb_devil (Reze) |
| 12 | **Bóng Đêm & Thời Không** (Solo Leveling, Eminence in Shadow, Noblesse, JoJo, Re:Zero) | ×1.4 | solo_monarch (Sung Jinwoo), solo_iron (Igris), shadow_atomic (Cid – Shadow), noble_vampire (Raizel), time_sage (DIO – The World), time_leaper (Subaru) |
| 13 | **Tháp Thần & Thương** (Tower of God, Fate, Shield Hero) | ×1.25 | tower_bam (Bam), tower_khun (Khun), tower_rak (Rak), tower_climber (Cú Chulainn – Gáe Bolg), spear_hero (Motoyasu) |
| 14 | **Võ Lâm Kiếm Khí** (Murim manhwa) | ×1.3 | mount_hua (Chung Myung), plum_swordsman (Yu Iseol), murim_reborn (Jin Mu-won – Bắc Kiếm), nano_demon (Cheon Yeo-woon) |
| 15 | **Kiếm Sĩ Huyền Thoại** (SAO, Berserk, Attack on Titan, DanMachi, Shield Hero) | ×1.25 | azure_blade (Kirito), aurora_valkyrie (Asuna), steel_vanguard (Guts), sky_scout (Levi), titan_heir (Eren), shield_hero (Naofumi), dungeon_farmer (Bell Cranel) |
| 16 | **Kịch Bản & Thần Tượng** (Omniscient Reader, unOrdinary, Vocaloid) | ×1.3 | reader_omniscient (Kim Dokja), constellation_writer (Han Sooyoung), idol_mage (Hatsune Miku), unordinary_ace (John) |

Tổng: 10+8+6+4+5+5+9+8+7+4+8+6+5+4+7+4 = **100**, không trùng nhân vật.

### 5.3 Ví dụ bộ chiêu (mẫu cho cả bảng)

| Hero | 6 chiêu (tên gốc → effect) | Ulti (pha) |
|---|---|---|
| thunder_ronin – Zenitsu | Thunderclap and Flash (phantomDash → zap-hit + slash-wipe), Sixfold (×6 phantomDash ngắn), Eightfold, Rice Spirit, Heat Lightning, Distant Thunder | **Thunderclap and Flash: Godspeed** – nạp sét ở bao kiếm (charge-up) → hero biến mất (blink-out) → 1 tia vàng xuyên màn (lightning-strike nằm ngang) → hero tra kiếm, boss mới nổ (thunderclap) |
| sun_saiyan – Goku | Kaioken (aura đỏ), Instant Transmission (blink-out/in sau lưng boss), Dragon Fist, Kamehameha (kiBeam → arcane-beam xanh), Spirit Bomb, Ultra Instinct Dodge | **Spirit Bomb** – hero giơ tay (pose), cầu sáng lớn dần trên trời (arcane-orb, scale tăng) → ném xuống (meteor) → big-explosion xanh trắng |
| infinity_sorcerer – Gojo | Infinity (force-field), Blue (implosion xanh), Red (plasma đỏ đẩy lùi), Hollow Purple (void-orb tím), Blink, Black Flash | **Domain Expansion: Unlimited Void** – nền tối khép (black-hole + iris) → boss đứng hình (time-stop) → Hollow Purple quét ngang (void-orb + arcane-beam tím) |
| solo_monarch – Sung Jinwoo | Shadow Extraction, Dagger Rush (dagger-flurry), Ruler's Authority (grasping-hands), Stealth (smoke-bomb), Mutilation, Shadow Exchange | **ARISE** – vết bóng trên sàn → 4–5 lính bóng trồi lên lần lượt (summon-rise ×5, lệch thời gian) → lao vào boss (dark-explosion) |
| caped_puncher – Saitama | Normal Punch (cartoon-pow), Consecutive Normal Punches (meteorFist → bluntHit dày), Serious Side Hops, Serious Table Flip, Serious Sneeze, Serious Punch | **Serious Series: Serious Punch** – mặt nghiêm (impact-frame đen trắng) → 1 cú đấm → sóng khí xé ngang (slash-wipe + nuke trắng thu nhỏ) |
| rubber_captain – Luffy | Gomu Gomu no Pistol (rocketPunch co giãn), Gatling (meteorFist), Gear Second (aura hơi nước), Red Hawk (fireball + punch), Haki Bá Vương (sóng đen đỏ), Elephant Gun | **Bajrang Gun / Gear 5** – nắm đấm khổng lồ từ trời (meteor-call với nắm đấm, cartoon-pow trắng) |

Các hero còn lại theo đúng khuôn này; bảng đầy đủ 100 hero nằm trong code (`hero-identity.ts`) và được test bao phủ.

### 5.4 Ulti nhiều pha

`pixel-fx-layer.ultimate()` chạy danh sách `phases` của hero (thay mốc cố định 0.38/0.42/0.68): mỗi pha sinh đúng một lần khi progress vượt `start`, đặt tại neo (`boss`, `hero`, `floor`, `sky`, `hand`), có thể kèm rung/freeze riêng. Impact frame chung vẫn giữ ở cao trào nếu pha không tự khai báo. Reduced motion: chỉ giữ một khung tĩnh của pha cao trào (như hiện tại).

### 5.5 Nhịp chậm hơn + Enter bỏ qua

- `meleeDurationMs`, `heroExchangeDurationMs` nhân `school.tempo`; ulti tối đa ≈ 4.8 s. Hit-stop và `ULTI_FREEZE_MS` giữ nguyên ms.
- **Enter khi đang có màn đánh** → tua tới cuối: áp toàn bộ sát thương/điểm chưa áp, xóa effect (`reset`), gọi `onHeroExchangeEnd` rồi chuyển từ như cũ. Áp cho cả `DictationBlock` và `TestBlock`; boss đánh trả (khi sai) cũng bỏ qua được. Nhãn gợi ý bàn phím thêm "Enter: bỏ qua".
- Không đổi luồng ghi điểm: dữ liệu câu trả lời đã chốt trước khi màn đánh bắt đầu.

### 5.6 Effect pixelfx mới

- Vendored thêm **chỉ những effect upstream được bảng dùng tới** (ước ~70–90 file) vào `lib/pixelfx/fx/...`, giữ LICENSE/NOTICE. Core không đổi (đã giống hệt).
- Đăng ký trong `pixel-fx-catalog.ts` dưới id chuỗi (`PixelFxId`) để bảng dữ liệu tham chiếu được và test bắt lỗi id sai.
- Effect custom chỉ khi catalog không diễn nổi cơ chế (dự kiến ≤ 6: lưỡi liềm Getsuga, ruy băng nước Hơi Thở, cầu xoáy Rasengan có vòng xoay, lưới chòm sao, khung trang kịch bản, nắm đấm cao su co giãn). Làm theo quy trình skill pixelfx: draft → render contact sheet → sửa ≥3 vòng → `tools/check.mjs` sạch.

### 5.7 Move độc quyền → move trường phái

Các move vector cũ được tham số hóa màu (bỏ màu cứng như `#818cf8`) để hero cùng trường phái dùng chung với palette của mình; tên test "mỗi move độc quyền chỉ thuộc một hero" đổi thành "mỗi move trường phái chỉ thuộc hero trong trường phái đó".

## 6. Ràng buộc & các quyết định em tự chốt (anh kiểm tra giúp)

1. **Đổi nhân vật nguồn cho các hero đang trùng nguồn**, để 100 hero = 100 nhân vật khác nhau: spiral_ninja → Minato (Naruto đã có nine_tails), scarlet_sharingan → Kakashi (Sasuke đã có storm_avenger), ki_master → Vegeta, mount_hua giữ Chung Myung nên plum_swordsman → Yu Iseol và murim_reborn → Jin Mu-won, estate_engineer giữ Lloyd nên greatest_builder → Bulma, solo_iron → Igris, story_reader → Noelle.
2. **Tên chiêu callout đổi sang tên chiêu gốc** (Latin hóa/tiếng Anh phổ biến), kể cả 52 hero cũ đang dùng tên Hán Việt tự đặt. Tên hiển thị của hero giữ nguyên.
3. **Đổi vũ khí** cho 4 hero lệch nguồn rõ: saw_berserker (cưa máy → kiếm mẻ của Kenpachi), hero_hunter (phi tiêu → tay không, Garou), dungeon_farmer (cuốc → dao găm, Bell), iron_monk giữ gậy nhưng chiêu là chưởng Bồ Tát của Netero.
4. Palette hero giữ nguyên; effect chiêu gốc dùng màu đặc trưng khi màu đó là dấu nhận diện (lửa đen Amaterasu… — vd. Kokushibo trăng tím, Rin lửa xanh, Bakugo vụ nổ cam).
5. Tempo theo bảng §5.2; số liệu có thể tinh chỉnh khi chạy thử.

## 7. Phần để người làm tự quyết

Chọn effect cụ thể cho từng chiêu của 94 hero còn lại theo khuôn §5.3; thứ tự triển khai theo trường phái; giá trị `fit`/`dx`/`scale` từng cue; cách gom import effect cho worker.

## 8. Kiểm tra

- Test: bảng bao phủ 100/100 hero, 100 nhân vật nguồn không trùng, mọi `PixelFxId` tồn tại, mọi kit giữ luật combo, ulti 3–5 pha có `start` tăng dần, tempo trong [1, 1.5]. Test Enter-skip: điểm/sát thương sau khi bỏ qua bằng khi xem hết.
- `npm test`, `tsc --noEmit`, `npm run lint`, `npm run build`.
- Render contact sheet (tool pixelfx) cho effect custom; chạy app thật xem ít nhất 1 hero mỗi trường phái.
