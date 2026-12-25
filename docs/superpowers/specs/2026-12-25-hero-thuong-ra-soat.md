# Rà soát chiêu thức hero thường (25/12/2026)

Phạm vi: 86 hero không thuộc `LEGENDARY_WARRIORS`. Chỉ chấm và lập danh sách, chưa sửa hiệu ứng nào.

## 1. Cách đo

Script `scripts/score-fx.mjs` vẽ cả 150 hero ở ★1 bằng chính lớp hiệu ứng của game (`createPixelFxLayer`, gộp lớp sau và trước boss), khung 240x130, 30 khung/giây.

```
node --loader ./src/tests/ts-loader.mjs scripts/score-fx.mjs [--json out.json] [--sheet id1,id2 out.png]
```

Chạy đủ mất khoảng 7 phút. `--sheet` chỉ vẽ các hero được nêu (mỗi hàng: ulti, đòn kết, 6 đòn thường, khung đậm nhất).

Điểm 0-100 cho mỗi chiêu: độ lớn lúc đỉnh 25, chuyển động 15, cú đánh mạnh hơn đoạn trước 15, hình không giống hero khác 15 (so độ phủ theo thời gian, bỏ màu), tương phản 12, có hiệu ứng riêng 10 (không tính logo; "riêng" = tối đa 2 hero dùng), số màu 8. Cột "Đòn thường" là trung bình 6 đòn; "chung" là số đòn trong 6 không có hiệu ứng riêng nào.

Mức trung bình cả 150 hero: **ulti 67, đòn kết 62, đòn thường 51**.

"Cần sửa": ulti hoặc đòn kết dưới trung bình (hoặc dưới 50), hoặc hơn 3/6 đòn thường chỉ dùng hiệu ứng chung.

Kết quả: **73/86 hero cần sửa**, gồm ưu tiên 1 (**44** hero: có ulti/đòn kết dưới 50 hoặc đa số đòn chung) và ưu tiên 2 (**29** hero: từ 50 đến dưới trung bình).

## 2. Giới hạn

- Điểm chỉ để lọc. Đã xem ảnh 10 hero thấp nhất: đúng là yếu hoặc lặp khuôn (một nhát cắt cộng logo lặp ở mọi đòn). Các hero còn lại cần xem ảnh trước khi sửa.
- Các hiệu ứng tham số hóa kiểu `xxxStrike {g: ...}` vẫn được tính là "riêng" dù cùng khuôn; chỉ cột điểm giống nhau bắt được một phần.
- Lớp mờ dưới 50% (thời tiết, màn phủ) không tính. Không vẽ nhân vật, boss, cú chạm chung (hit), sân khấu ulti và hạt của `BattleVfxCanvas`, không xét âm thanh, rung màn hình.
- Thời lượng ulti giả định 4 giây. Điểm lệch vài đơn vị giữa các máy (ngân sách hiệu ứng), nên hero sát ngưỡng có thể đổi phía.

## 3. Danh sách cần sửa (yếu nhất trước)

| # | Hero | Nguyên mẫu | Ưu tiên | Ulti | Đòn kết | Đòn thường (chung) | Chỗ yếu | File |
|---|---|---|---|---|---|---|---|---|
| 1 | `time_rebel` | Homura Akemi | 1 | 45 | 43 | 31 (6) | ulti: hình nhỏ, giống clock_spirit (0.83); kết: hình nhỏ, giống clock_spirit (0.82), chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 2 | `hydro_actress` | Furina | 1 | 51 | 45 | 33 (6) | ulti: hình nhỏ, cú đánh không mạnh hơn đoạn trước; kết: hình nhỏ, ít màu, cú đánh không mạnh hơn đoạn trước, giống iron_monk (0.83); đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 3 | `flower_breather` | Kanao Tsuyuri | 1 | 61 | 31 | 37 (6) | ulti: hình nhỏ, ít màu, ít chuyển động; kết: hình nhỏ, ít màu, ít chuyển động, cú đánh không mạnh hơn đoạn trước, giống plum_swordsman (0.89), chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 4 | `water_king_mage` | Roxy Migurdia | 1 | 39 | 57 | 36 (5) | ulti: hình nhỏ, tương phản thấp, cú đánh không mạnh hơn đoạn trước; kết: hình nhỏ, giống starlight_idol (0.84); đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 5 | `auto_memory_doll` | Violet Evergarden | 1 | 60 | 40 | 32 (6) | ulti: hình nhỏ, ít màu, ít chuyển động; kết: hình nhỏ, ít màu, giống iron_monk (0.85), chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 6 | `blood_fiend` | Power | 1 | 46 | 46 | 40 (6) | ulti: hình nhỏ, tương phản thấp, ít chuyển động, cú đánh không mạnh hơn đoạn trước; kết: hình nhỏ, chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 7 | `alchemist_flame` | Roy Mustang | 1 | 46 | 37 | 52 (0) | ulti: cú đánh không mạnh hơn đoạn trước, giống fire_fairy (0.86); kết: hình nhỏ, giống flame_brawler (0.92) | alchemy.ts |
| 8 | `water_goddess` | Aqua | 1 | 64 | 45 | 30 (6) | ulti: ít màu; kết: chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 9 | `imperial_apothecary` | Maomao | 1 | 55 | 54 | 33 (5) | ulti: ít chuyển động; kết: hình nhỏ, ít chuyển động; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 10 | `psychic_gyaru` | Momo Ayase | 1 | 58 | 38 | 46 (4) | ulti: hình nhỏ; kết: hình nhỏ, chỉ hiệu ứng chung; đòn thường: 4/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 11 | `obsidian_guardian` | Albedo | 1 | 50 | 58 | 36 (6) | ulti: hình nhỏ, ít chuyển động; kết: giống ink_painter (0.93), chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 12 | `chain_hunter` | Suzuya Juuzou | 1 | 59 | 41 | 47 (0) | ulti: hình nhỏ; kết: hình nhỏ, ít chuyển động, cú đánh không mạnh hơn đoạn trước, giống flame_brawler (0.90) | hunter.ts |
| 13 | `wind_yuno` | Yuno | 1 | 46 | 48 | 53 (0) | ulti: hình nhỏ, cú đánh không mạnh hơn đoạn trước; kết: giống mecha_pilot (0.99) | mage.ts |
| 14 | `ice_general` | Esdeath | 1 | 61 | 51 | 36 (5) | ulti: hình nhỏ, ít chuyển động; kết: chỉ hiệu ứng chung; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 15 | `goddess_hope` | Madoka Kaname | 1 | 61 | 53 | 34 (6) | ulti: hình nhỏ, ít chuyển động; kết: hình nhỏ, cú đánh không mạnh hơn đoạn trước; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 16 | `dancer_hunter` | Cha Hae-In | 1 | 66 | 47 | 38 (6) | ulti: hình nhỏ; kết: hình nhỏ, ít màu, chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 17 | `jade_lightning` | Keqing | 1 | 63 | 48 | 40 (5) | ulti: hình nhỏ, ít chuyển động; kết: hình nhỏ, cú đánh không mạnh hơn đoạn trước, chỉ hiệu ứng chung; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 18 | `murim_reborn` | Jin Mu-won | 1 | 55 | 47 | 50 (0) | ulti: hình nhỏ, cú đánh không mạnh hơn đoạn trước; kết: giống mecha_pilot (0.98) | murim.ts |
| 19 | `star_dress_mage` | Lucy Heartfilia | 1 | 57 | 60 | 36 (6) | ulti: ít chuyển động; kết: hình nhỏ; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 20 | `flame_brawler` | Portgas D. Ace | 1 | 53 | 45 | 57 (0) | ulti: hình nhỏ, ít màu, cú đánh không mạnh hơn đoạn trước; kết: giống alchemist_flame (0.92) | pirate.ts |
| 21 | `nano_murim` | Lucy | 1 | 43 | 62 | 50 (0) | ulti: hình nhỏ, ít chuyển động | alchemy.ts |
| 22 | `slug_hokage` | Senju Tsunade | 1 | 62 | 45 | 48 (5) | ulti: hình nhỏ, ít chuyển động; kết: hình nhỏ, giống oni_princess (0.86), chỉ hiệu ứng chung; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 23 | `plum_swordsman` | Yu Iseol | 1 | 58 | 48 | 51 (1) | ulti: hình nhỏ, ít màu, ít chuyển động; kết: cú đánh không mạnh hơn đoạn trước, giống flower_breather (0.89) | murim.ts |
| 24 | `noble_vampire` | Cadis Etrama Di Raizel | 1 | 47 | 60 | 50 (0) | ulti: ít màu, cú đánh không mạnh hơn đoạn trước | shadow.ts |
| 25 | `alchemy_princess` | Mei Chang | 1 | 46 | 56 | 56 (0) | ulti: hình nhỏ, ít chuyển động; kết: hình nhỏ, ít chuyển động | alchemy.ts |
| 26 | `solo_iron` | Igris | 1 | 48 | 60 | 50 (0) | ulti: ít chuyển động, cú đánh không mạnh hơn đoạn trước | shadow.ts |
| 27 | `snow_dancer` | Rukia Kuchiki | 1 | 70 | 50 | 39 (6) | kết: hình nhỏ, ít màu, ít chuyển động; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 28 | `sprout_guardian` | Senju Hashirama | 1 | 44 | 60 | 56 (0) | ulti: cú đánh không mạnh hơn đoạn trước; kết: ít chuyển động | ninja.ts |
| 29 | `crimson_archer` | Kaguya Shinomiya | 1 | 71 | 48 | 41 (6) | kết: hình nhỏ, giống purple_mage (0.84), chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 30 | `emerald_saber` | Shinazugawa Sanemi | 1 | 63 | 46 | 54 (0) | ulti: ít màu; kết: giống mecha_pilot (0.97) | breathing.ts |
| 31 | `blue_exorcist` | Okumura Rin | 1 | 44 | 61 | 58 (0) | ulti: ít màu, cú đánh không mạnh hơn đoạn trước; kết: giống frost_flame (0.92) | jujutsu.ts |
| 32 | `hunters_chain` | Kurapika | 1 | 49 | 60 | 55 (0) | ulti: hình nhỏ, ít màu, cú đánh không mạnh hơn đoạn trước | hunter.ts |
| 33 | `oni_princess` | Yamato | 1 | 77 | 49 | 38 (6) | kết: giống slug_hokage (0.86), chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 34 | `cyborg_eighteen` | Android 18 | 1 | 59 | 68 | 39 (5) | ulti: hình nhỏ, ít chuyển động; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 35 | `blossom_medic` | Haruno Sakura | 1 | 79 | 54 | 36 (6) | kết: chỉ hiệu ứng chung; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 36 | `red_diva` | Uta | 1 | 57 | 65 | 47 (6) | ulti: cú đánh không mạnh hơn đoạn trước; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 37 | `spirit_medium` | Miroku | 1 | 49 | 60 | 63 (0) | ulti: cú đánh không mạnh hơn đoạn trước; kết: giống shield_hero (0.89) | jujutsu.ts |
| 38 | `giant_maiden` | Diane | 1 | 75 | 57 | 40 (5) | kết: chỉ hiệu ứng chung; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 39 | `purple_mage` | Fern | 1 | 79 | 55 | 38 (5) | kết: giống crimson_archer (0.84), chỉ hiệu ứng chung; đòn thường: 5/6 chỉ hiệu ứng chung | wave-e-b.ts |
| 40 | `story_reader` | Noelle Silva | 1 | 78 | 49 | 47 (0) | kết: ít chuyển động, cú đánh không mạnh hơn đoạn trước | mage.ts |
| 41 | `void_reaper` | Maka Albarn & Soul | 1 | 49 | 70 | 58 (0) | ulti: cú đánh không mạnh hơn đoạn trước | reaper.ts |
| 42 | `bloom_scholar` | Nico Robin | 1 | 77 | 60 | 41 (6) | kết: cú đánh không mạnh hơn đoạn trước; đòn thường: 6/6 chỉ hiệu ứng chung | wave-e-a.ts |
| 43 | `mecha_pilot` | Simon | 1 | 93 | 46 | 51 (0) | kết: giống wind_yuno (0.99) | alchemy.ts |
| 44 | `crimson_moon` | Uzui Tengen | 1 | 92 | 46 | 58 (0) | kết: hình nhỏ, giống card_magician (0.85) | breathing.ts |
| 45 | `tower_climber` | Cu Chulainn | 2 | 64 | 50 | 40 (0) | kết: hình nhỏ, tương phản thấp, ít chuyển động | tower.ts |
| 46 | `dragon_emperor` | Dragon Shiryu | 2 | 53 | 51 | 51 (0) | ulti: hình nhỏ, ít chuyển động; kết: ít chuyển động | cosmo.ts |
| 47 | `dream_swordsman` | Aizen Sosuke | 2 | 55 | 50 | 50 (0) | ulti: ít màu, ít chuyển động; kết: ít màu | reaper.ts |
| 48 | `estate_engineer` | Lloyd Frontera | 2 | 51 | 56 | 49 (0) | ulti: hình nhỏ, ít màu, ít chuyển động; kết: hình nhỏ, ít chuyển động | alchemy.ts |
| 49 | `card_magician` | Hisoka Morow | 2 | 56 | 51 | 54 (0) | ulti: hình nhỏ, cú đánh không mạnh hơn đoạn trước; kết: giống flame_brawler (0.88) | hunter.ts |
| 50 | `nano_demon` | Cheon Yeo-woon | 2 | 61 | 57 | 45 (0) | ulti: hình nhỏ, ít chuyển động; kết: giống stone_scientist (0.90) | murim.ts |
| 51 | `hero_hunter` | Garou | 2 | 57 | 55 | 54 (0) | ulti: cú đánh không mạnh hơn đoạn trước; kết: giống mist_breath (0.82) | hero.ts |
| 52 | `constellation_writer` | Han Sooyoung | 2 | 51 | 63 | 55 (0) | ulti: ít màu, cú đánh không mạnh hơn đoạn trước | script.ts |
| 53 | `shadow_summoner` | Fushiguro Megumi | 2 | 52 | 62 | 57 (0) | ulti: ít chuyển động, cú đánh không mạnh hơn đoạn trước | jujutsu.ts |
| 54 | `tower_rak` | Rak Wraithraiser | 2 | 68 | 50 | 53 (0) | kết: giống card_magician (0.87) | tower.ts |
| 55 | `devil_hunter` | Yami Sukehiro | 2 | 57 | 63 | 52 (0) | điểm thành phần đều ở mức trung bình thấp | mage.ts |
| 56 | `mist_breath` | Tokito Muichiro | 2 | 63 | 55 | 55 (0) | ulti: ít màu, cú đánh không mạnh hơn đoạn trước; kết: ít màu, giống shadow_atomic (0.83) | breathing.ts |
| 57 | `ink_painter` | Sai | 2 | 51 | 67 | 56 (0) | ulti: ít màu, ít chuyển động, cú đánh không mạnh hơn đoạn trước | ninja.ts |
| 58 | `phoenix_saint` | Phoenix Ikki | 2 | 68 | 55 | 55 (0) | kết: hình nhỏ, giống iron_monk (0.84) | cosmo.ts |
| 59 | `electric_cat` | Shihoin Yoruichi | 2 | 53 | 67 | 59 (0) | ulti: ít màu | reaper.ts |
| 60 | `lunar_samurai` | Kokushibo | 2 | 55 | 72 | 54 (0) | ulti: hình nhỏ, ít chuyển động | breathing.ts |
| 61 | `spiral_ninja` | Namikaze Minato | 2 | 75 | 55 | 51 (0) | kết: hình nhỏ | ninja.ts |
| 62 | `dumpling_chef` | Vinsmoke Sanji | 2 | 51 | 77 | 53 (0) | ulti: tương phản thấp | pirate.ts |
| 63 | `insect_shifter` | Aburame Shino | 2 | 72 | 58 | 51 (0) | điểm thành phần đều ở mức trung bình thấp | ninja.ts |
| 64 | `boxer_ghost` | Makunouchi Ippo | 2 | 78 | 57 | 48 (1) | điểm thành phần đều ở mức trung bình thấp | brawler.ts |
| 65 | `bomb_devil` | Reze | 2 | 59 | 60 | 64 (0) | ulti: cú đánh không mạnh hơn đoạn trước; kết: giống greatest_builder (0.93) | hunter.ts |
| 66 | `barbarian_survivor` | Thorkell | 2 | 54 | 67 | 63 (0) | ulti: cú đánh không mạnh hơn đoạn trước | brawler.ts |
| 67 | `unordinary_ace` | John Doe | 2 | 73 | 56 | 55 (0) | kết: giống spear_hero (0.84) | script.ts |
| 68 | `beast_tamer` | Inuzuka Kiba | 2 | 76 | 60 | 50 (0) | kết: tương phản thấp, cú đánh không mạnh hơn đoạn trước | ninja.ts |
| 69 | `frost_flame` | Todoroki Shoto | 2 | 58 | 66 | 65 (0) | ulti: cú đánh không mạnh hơn đoạn trước | hero.ts |
| 70 | `spear_hero` | Kitamura Motoyasu | 2 | 79 | 60 | 51 (0) | kết: giống unordinary_ace (0.84) | tower.ts |
| 71 | `iron_monk` | Isaac Netero | 2 | 84 | 53 | 54 (0) | kết: giống flame_brawler (0.88) | brawler.ts |
| 72 | `greatest_builder` | Bulma | 2 | 58 | 69 | 67 (0) | ulti: cú đánh không mạnh hơn đoạn trước | alchemy.ts |
| 73 | `shadow_atomic` | Cid Kagenou | 2 | 92 | 53 | 66 (0) | kết: ít màu, giống card_magician (0.84) | shadow.ts |

## 4. Chia đợt sửa song song

File nằm trong `src/components/exercises/vocabulary-blocks/hero-identity/`. Số trong ngoặc là số thứ tự ở bảng trên.

### Đợt 1 (15 hero)

- `wave-e-a.ts`: `time_rebel` (1), `hydro_actress` (2), `water_king_mage` (4), `auto_memory_doll` (5), `water_goddess` (8), `imperial_apothecary` (9), `obsidian_guardian` (11), `ice_general` (14), `goddess_hope` (15), `slug_hokage` (22), `snow_dancer` (27), `oni_princess` (33), `cyborg_eighteen` (34), `blossom_medic` (35), `giant_maiden` (38)

### Đợt 2 (15 hero)

- `wave-e-a.ts`: `bloom_scholar` (42)
- `wave-e-b.ts`: `flower_breather` (3), `blood_fiend` (6), `psychic_gyaru` (10), `dancer_hunter` (16), `jade_lightning` (17), `star_dress_mage` (19), `crimson_archer` (29), `red_diva` (36), `purple_mage` (39)
- `ninja.ts`: `sprout_guardian` (28), `ink_painter` (57), `spiral_ninja` (61), `insect_shifter` (63), `beast_tamer` (68)

### Đợt 3 (14 hero)

- `alchemy.ts`: `alchemist_flame` (7), `nano_murim` (21), `alchemy_princess` (25), `mecha_pilot` (43), `estate_engineer` (48), `greatest_builder` (72)
- `hunter.ts`: `chain_hunter` (12), `hunters_chain` (32), `card_magician` (49), `bomb_devil` (65)
- `breathing.ts`: `emerald_saber` (30), `crimson_moon` (44), `mist_breath` (56), `lunar_samurai` (60)

### Đợt 4 (15 hero)

- `mage.ts`: `wind_yuno` (13), `story_reader` (40), `devil_hunter` (55)
- `murim.ts`: `murim_reborn` (18), `plum_swordsman` (23), `nano_demon` (50)
- `shadow.ts`: `noble_vampire` (24), `solo_iron` (26), `shadow_atomic` (73)
- `jujutsu.ts`: `blue_exorcist` (31), `spirit_medium` (37), `shadow_summoner` (53)
- `reaper.ts`: `void_reaper` (41), `dream_swordsman` (47), `electric_cat` (59)

### Đợt 5 (14 hero)

- `tower.ts`: `tower_climber` (45), `tower_rak` (54), `spear_hero` (70)
- `brawler.ts`: `boxer_ghost` (64), `barbarian_survivor` (66), `iron_monk` (71)
- `pirate.ts`: `flame_brawler` (20), `dumpling_chef` (62)
- `cosmo.ts`: `dragon_emperor` (46), `phoenix_saint` (58)
- `hero.ts`: `hero_hunter` (51), `frost_flame` (69)
- `script.ts`: `constellation_writer` (52), `unordinary_ace` (67)

Các file dùng chung mà mọi đợt đều có thể chạm (`pixel-fx-catalog.ts`, `pixel-fx-cost.ts`, `pixel-fx-contact.ts`, `ultimates.ts`) dễ đụng nhau: chỉ thêm dòng ở khối riêng của đợt, và đo lại cost/contact một lần sau khi gộp. Nếu một file identity bị chia cho hai đợt thì gộp theo thứ tự.
