# Kế hoạch nâng cấp hero theo độ yêu thích

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Làm cho các hero nhiều fan nhất lên hạng Huyền Thoại (Legendary) và có chiêu thức, ngoại hình đáng với hạng đó.

**Architecture:** Hạng Legendary chỉ có một nguồn là `LEGENDARY_WARRIORS`; backend đọc bản xuất `hero-catalog.json`. Chiêu riêng là các bộ tranh `dances()`/`move()` trong `pixelfx/fx/signature`, hero gọi bằng `{ dance: name }`. Ngoại hình 3D nằm ở `tier-gear-*.ts` và `canon-overrides.ts`.

**Tech Stack:** Next.js, TypeScript, canvas pixel-art, three.js, Spring Boot (gacha).

**Spec:** Báo cáo "Rà Soát Chiêu Thức & Giao Diện 150 Hero (Chuẩn Mực Shinobu)" và thứ tự ưu tiên anh giao ngày 2026-12-25.

## Thứ tự ưu tiên

| Nhóm | Nội dung | Số hero | Trong đó nâng mới lên Legendary |
|---|---|---:|---:|
| 1 | Main chính, fan đông | 24 (1A: 12, 1B: 12) | 7 |
| 2 | Waifu quốc dân | 24 (2A: 12, 2B: 12) | 7 |
| 3 | Legendary còn lại | 16 | 0 |

Việc chia nhóm là đánh giá của em, chưa có số liệu lượt chọn hero. Anh đổi chỗ bất kỳ hàng nào trong các bảng dưới.

## Quyết định cần anh duyệt trước khi làm

| # | Vấn đề | Mặc định trong kế hoạch | Lựa chọn khác |
|---|---|---|---|
| D1 | Legendary tăng từ 50 lên 64. Tỉ lệ cả nhóm vẫn 2% nên mỗi hero Legendary giảm từ 0,040% còn 0,031% mỗi túi; hero thường tăng từ 0,98% lên 1,14%. Túi Waifu: mỗi waifu Legendary từ 0,091% còn 0,069%. | Chỉ nâng, không hạ ai | Giữ 50: hạ 14 hero trong nhóm 3 |
| D2 | Trong trận chế độ ngẫu nhiên, 4 form đầu chỉ lấy hero thường, Legendary chỉ ra ở streak 20. 14 hero được nâng (có Zenitsu, Shinobu) sẽ **ít xuất hiện hơn**. | Giữ luật hiện tại | Tách danh sách riêng cho trận đấu, không đổi theo hạng |
| D3 | Học sinh đã sở hữu 14 hero này sẽ thấy thẻ đổi thành Legendary, có thể nhận danh hiệu "Legend Hunter", và lượt mở gần đây có thể hiện lại trên bảng tin. | Chấp nhận | Chặn bảng tin cho các lượt mở trước ngày phát hành |
| D4 | Nhân vật gốc là của tác giả khác. | Thiết kế ngoại hình và hình chiêu **của riêng game**, gợi đúng chủ đề (sấm, băng, bướm), không chép trang phục hay khung hình gốc | |

## Global Constraints

- Không đổi sát thương, điểm, tên hero và thời lượng ulti khi vẽ lại chiêu.
- Không nới lỏng test. Chỉ sửa các con số đếm Legendary ở Task 1, vì đó là thay đổi luật có chủ đích.
- Mọi đòn mới có lớp sau boss và lớp trước boss, có nhịp chạm (`contact` trong `_blow.js`) và dư âm.
- Hình không được che quá nửa thân boss ở khung chạm; mặt hero và boss phải còn nhìn thấy.
- Giữ ngân sách chi phí hiệu ứng trong `pixel-fx-cost.ts`; đo lại bằng `scripts/measure-fx-cost.mjs`.
- Test chạy bằng `node --loader ./src/tests/ts-loader.mjs --test <file>` trong `ENGLISHTRACKER_NEXTJS` (`npm test` đang lỗi trên bản Node này).
- Làm trên nhánh `claude/beautiful-gauss-gzxl3p`, không tạo PR nếu chưa được yêu cầu.

## Review Focus

1. Frontend đã lên bản mới mà backend còn `hero-catalog.json` cũ: túi mở ra hạng khác với thẻ hiển thị. Phải phát hành cùng lúc.
2. Học sinh đã có hero được nâng hạng: số sao và form giữ nguyên, chỉ đổi khung thẻ (Task 1, Step 6).
3. Điện thoại yếu phát hai chiêu mới liên tiếp: không tụt khung hình (Task 2 và các task vẽ chiêu).
4. Màn hình nhỏ có bàn phím mở: chiêu vẫn trúng boss (bảy file `hit-contact-*`).
5. Hero ★1 chưa mở hình thái: chiêu mới của ★2–★4 không lộ ra sớm (`hero-moves.test.mjs`).

---

## Bảng hero theo nhóm

Cột "Đòn thường riêng" và "Ulti ★1" lấy từ code hiện tại. Cột "3D": `canon` và `làm tay` là đã chế tác riêng, `khuôn G()` là sinh theo mẫu.

### Nhóm 1A: main chính

| # | id | Nguyên mẫu | Lên Legendary | Đòn thường riêng | Ulti ★1 đã vẽ lại | 3D |
|---|---|---|---|---|---|---|
| 1 | `infinity_sorcerer` | Gojo Satoru | đã là | chưa | chưa | canon |
| 2 | `nine_tails` | Uzumaki Naruto | đã là | chưa | chưa | canon |
| 3 | `sun_saiyan` | Son Goku | đã là | chưa | chưa | canon |
| 4 | `rubber_captain` | Monkey D. Luffy | đã là | chưa | chưa | canon |
| 5 | `sun_breath` | Kamado Tanjiro | đã là | chưa | chưa | canon |
| 6 | `soul_swordsman` | Kurosaki Ichigo | đã là | chưa | chưa | canon |
| 7 | `solo_monarch` | Sung Jinwoo | đã là | chưa | chưa | canon |
| 8 | `three_sword` | Roronoa Zoro | đã là | chưa | chưa | làm tay |
| 9 | `caped_puncher` | Saitama | đã là | chưa | chưa | canon |
| 10 | `chainsaw_heart` | Denji | đã là | chưa | chưa | canon |
| 11 | `sky_scout` | Levi Ackerman | đã là | chưa | chưa | làm tay |
| 12 | `storm_avenger` | Uchiha Sasuke | đã là | chưa | chưa | khuôn G() |

### Nhóm 1B: main và nhân vật fan đông

| # | id | Nguyên mẫu | Lên Legendary | Đòn thường riêng | Ulti ★1 đã vẽ lại | 3D |
|---|---|---|---|---|---|---|
| 1 | `hero_academy` | Midoriya Izuku | đã là | chưa | chưa | khuôn G() |
| 2 | `titan_heir` | Eren Yeager | đã là | chưa | chưa | khuôn G() |
| 3 | `black_clover` | Asta | đã là | chưa | chưa | khuôn G() |
| 4 | `azure_blade` | Kirito | đã là | chưa | chưa | canon |
| 5 | `levelling_farmer` | Gon Freecss | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 6 | `abyss_king` | Ryomen Sukuna | **nâng** | chưa | chưa | khuôn G() |
| 7 | `scarlet_sharingan` | Hatake Kakashi | **nâng** | chưa | chưa | khuôn G() |
| 8 | `godspeed_kid` | Killua Zoldyck | **nâng** | chưa | chưa | khuôn G() |
| 9 | `flame_pillar` | Rengoku Kyojuro | **nâng** | chưa | có | khuôn G() |
| 10 | `thunder_ronin` | Agatsuma Zenitsu | **nâng** | chưa | chưa | làm tay |
| 11 | `water_breather` | Tomioka Giyu | **nâng** | chưa | chưa | làm tay |
| 12 | `ki_master` | Vegeta | **nâng** | chưa | chưa | làm tay |

### Nhóm 2A: waifu quốc dân

| # | id | Nguyên mẫu | Lên Legendary | Đòn thường riêng | Ulti ★1 đã vẽ lại | 3D |
|---|---|---|---|---|---|---|
| 1 | `frost_demon_maid` | Rem | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 2 | `darling_pilot` | Zero Two | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 3 | `insect_breath` | Kocho Shinobu | **nâng** | có | có | khuôn G() |
| 4 | `spy_thorn` | Yor Forger | **nâng** | chưa | chưa | khuôn G() |
| 5 | `control_devil` | Makima | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 6 | `bamboo_demon` | Kamado Nezuko | đã là | chưa | có | khuôn G() |
| 7 | `yorha_blade` | 2B | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 8 | `byakugan_princess` | Hinata Hyuga | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 9 | `storm_navigator` | Nami | đã là | chưa | chưa | khuôn G() |
| 10 | `stone_empress` | Boa Hancock | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 11 | `electro_archon` | Raiden Shogun | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 12 | `frost_spirit` | Emilia | **nâng** | có | có | khuôn G(), ★4 vòng/miện |

### Nhóm 2B: waifu fan đông

| # | id | Nguyên mẫu | Lên Legendary | Đòn thường riêng | Ulti ★1 đã vẽ lại | 3D |
|---|---|---|---|---|---|---|
| 1 | `eternal_elf` | Frieren | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 2 | `crimson_explosion` | Megumin | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 3 | `aurora_valkyrie` | Asuna | đã là | chưa | chưa | làm tay |
| 4 | `scarf_sentinel` | Mikasa Ackerman | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 5 | `moon_sailor` | Tsukino Usagi | đã là | chưa | có | khuôn G(), ★4 vòng/miện |
| 6 | `clock_spirit` | Kurumi Tokisaki | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 7 | `quantum_bunny` | Mai Sakurajima | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 8 | `cosplay_queen` | Marin Kitagawa | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 9 | `idol_mage` | Hatsune Miku | **nâng** | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 10 | `starlight_idol` | Ai Hoshino | **nâng** | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 11 | `love_breath` | Kanroji Mitsuri | **nâng** | chưa | chưa | khuôn G() |
| 12 | `lycoris_ace` | Chisato Nishikigi | **nâng** | chưa | chưa | khuôn G(), ★4 vòng/miện |

### Nhóm 3: Legendary còn lại

| # | id | Nguyên mẫu | Lên Legendary | Đòn thường riêng | Ulti ★1 đã vẽ lại | 3D |
|---|---|---|---|---|---|---|
| 1 | `steel_alchemist` | Edward Elric | đã là | chưa | chưa | khuôn G() |
| 2 | `pegasus_knight` | Pegasus Seiya | đã là | chưa | có | khuôn G() |
| 3 | `time_sage` | DIO | đã là | chưa | chưa | khuôn G() |
| 4 | `fire_fairy` | Natsu Dragneel | đã là | chưa | chưa | khuôn G() |
| 5 | `stone_scientist` | Ishigami Senku | đã là | chưa | chưa | khuôn G() |
| 6 | `slime_king` | Rimuru Tempest | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 7 | `shield_hero` | Iwatani Naofumi | đã là | chưa | chưa | canon |
| 8 | `time_leaper` | Natsuki Subaru | đã là | chưa | chưa | khuôn G() |
| 9 | `tower_bam` | Twenty-Fifth Bam | đã là | chưa | chưa | khuôn G() |
| 10 | `mount_hua` | Chung Myung | đã là | chưa | chưa | khuôn G() |
| 11 | `reader_omniscient` | Kim Dokja | đã là | chưa | có | khuôn G() |
| 12 | `card_captor` | Sakura Kinomoto | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 13 | `crimson_magus` | Rin Tohsaka | đã là | chưa | có | khuôn G(), ★4 vòng/miện |
| 14 | `king_of_knights` | Artoria Pendragon | đã là | có | có | khuôn G(), ★4 vòng/miện |
| 15 | `titania_knight` | Erza Scarlet | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |
| 16 | `railgun_ace` | Misaka Mikoto | đã là | chưa | chưa | khuôn G(), ★4 vòng/miện |

---

## Các task

### Task 1: Nâng 14 hero lên Legendary

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/combat-engine.ts` (`LEGENDARY_WARRIORS`)
- Modify: `ENGLISHTRACKER_BACKEND/src/main/resources/gacha/hero-catalog.json` (bằng script xuất)
- Test: `src/tests/combat-engine.test.mjs`, `src/tests/gacha-catalog.test.mjs`, `ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/service/gacha/GachaCatalogTest.java`

**Interfaces:**
- Produces: `LEGENDARY_WARRIORS` dài 64; `HERO_CATALOG[i].legendary` và `rank === 'huyen_thoai'` đi theo tự động.

Danh sách thêm: `abyss_king`, `scarlet_sharingan`, `godspeed_kid`, `flame_pillar`, `thunder_ronin`, `water_breather`, `ki_master`, `insect_breath`, `spy_thorn`, `frost_spirit`, `idol_mage`, `starlight_idol`, `love_breath`, `lycoris_ace`.

- [ ] **Step 1:** Sửa test: `combat-engine.test.mjs` `assert.equal(LEGENDARY_WARRIORS.length, 64)`; `gacha-catalog.test.mjs` `femaleLegendaries.length === 29` (đổi cả tên test); `GachaCatalogTest.java` 29 và 64 (đổi cả tên hàm).
- [ ] **Step 2:** Chạy hai file JS, mong đợi FAIL ở các con số 50 và 22.
- [ ] **Step 3:** Thêm 14 id vào `LEGENDARY_WARRIORS`.
- [ ] **Step 4:** `node --loader ./src/tests/ts-loader.mjs scripts/export-hero-catalog.mjs`, mong đợi `wrote 150 heroes`.
- [ ] **Step 5:** Chạy `combat-engine`, `gacha-*`, `chest-lineup`, `battle-chest-mode`, `opening-fact-stage`; trong backend chạy `mvn test -Dtest='Gacha*'`. Mong đợi tất cả PASS.
- [ ] **Step 6:** Mở trang bộ sưu tập với tài khoản đã có `thunder_ronin`: khung vàng, số sao giữ nguyên.
- [ ] **Step 7:** Commit `feat(gacha): raise 14 fan favourites to Legendary`.

### Task 2: Chơi thử chuẩn hiện tại trên điện thoại

**Files:** `ENGLISHTRACKER_NEXTJS/src/lib/pixelfx/fx/signature/**` (chỉ sửa nếu thử thấy lỗi)

Làm trước khi vẽ hàng loạt, vì tới giờ các chiêu mới chỉ được xem qua ảnh tĩnh.

- [ ] **Step 1:** Chơi thật với `insect_breath`, `zenin_blade`, `king_of_knights`, `phantom_sniper` trên một điện thoại.
- [ ] **Step 2:** Ghi lại: hình nào che boss, nhịp nào quá nhanh, có giật không.
- [ ] **Step 3:** Chốt kích thước tối đa và nhịp chuẩn, ghi vào đầu `doc/RA_SOAT_CHIEU_HERO_2026-12-24.md`; sửa các hình vượt chuẩn.
- [ ] **Step 4:** Chạy bảy file `hit-contact-*` và `hero-moves*`, mong đợi PASS; commit.

### Task 3–7: Chiêu thức, mỗi nhóm một task (thứ tự 1A → 1B → 2A → 2B → 3)

**Files (mỗi hero):**
- Create: `src/lib/pixelfx/fx/signature/{heroes|heroines}/<tên>-dances.js`, xuất từ `index.js` cùng thư mục
- Modify: file `hero-identity/*.ts` chứa hero; `pixel-fx-cost.ts`; `pixel-fx-contact.ts`
- Test: `src/tests/hero-moves.test.mjs`, `hero-moves-vfx.test.mjs`, `hit-contact-*.test.mjs`

**Interfaces:**
- Consumes: `dances(id, by, pictures, heaviest, seed)` và `move(name, { is, d, front, back, tell }, seed)` trong `heroes/_kit.js`; `HIT, contact, hush, thrown` trong `heroes/_blow.js`.
- Produces: `pictures[name] = { back, front }`; hero gọi `c('<camelId>Strike', { opts: { dance: name } })`.

Mỗi hero đạt đủ: 6 đòn thường ★1 (hết mức này mới sang hero kế), đòn kết ★1, ulti ★1 bốn nhịp (báo trước, lặng, trúng, dư âm); sau đó 6 đòn ★2–★4 và đòn kết ★2–★4. Hero đã "có" ở cột nào thì bỏ qua phần đó.

- [ ] **Step 1:** Render ảnh "trước" của cả nhóm.
- [ ] **Step 2:** Vẽ xong từng hero, đăng ký chi phí và điểm chạm.
- [ ] **Step 3:** `npx tsc --noEmit`, `hero-moves*`, bảy file `hit-contact-*`, mong đợi PASS.
- [ ] **Step 4:** Render ảnh "sau", gửi anh duyệt cạnh ảnh "trước".
- [ ] **Step 5:** Commit theo cụm 4 hero.

### Task 8–12: Ngoại hình 3D, mỗi nhóm một task (làm ngay sau chiêu của nhóm đó)

**Files:** Modify `src/lib/hero-3d/tier-gear-*.ts`, `canon-overrides.ts`, `base-looks-100.ts`, `accessories/weapons.ts`; Test `tier-gear.test.mjs`, `form-looks.test.mjs`, `forms.test.mjs`, `hero-3d-*.test.mjs`, `stance-3q.test.mjs`.

Chỉ sửa hero đang ở cột 3D là `khuôn G()`. Mỗi hero đạt đủ:

- ★4 có hiệu ứng lưng và mũ riêng theo chủ đề, bỏ vòng sáng và vương miện đại trà.
- Vũ khí đổi dáng hoặc hiệu ứng qua ít nhất 3 trong 4 sao.
- Gương mặt đổi theo sao (`normal` → `fierce` → `awakened`).

- [ ] **Step 1:** Viết test trong `form-looks.test.mjs`: với mỗi id của nhóm, look ★1 khác ★4 ở vũ khí và mắt. Chạy, mong đợi FAIL.
- [ ] **Step 2:** Sửa dữ liệu từng hero cho tới khi test PASS.
- [ ] **Step 3:** Render bảng ★1–★4 (đứng chờ, thủ thế, chém), kiểm mặt không bị che, vũ khí đúng hướng.
- [ ] **Step 4:** Gửi anh duyệt, commit.

### Task 13: Chốt mỗi đợt

- [ ] Chạy toàn bộ `src/tests/*.test.mjs` và `mvn test`, mong đợi 0 fail.
- [ ] Cập nhật cột trạng thái trong các bảng trên.
- [ ] Push lên nhánh.

## Khối lượng

- Chiêu thức: vòng gần nhất 4 hero mất khoảng 41 phút subagent. Nhóm 1 và 2 còn khoảng 46 hero cần vẽ, suy ra khoảng 8 giờ subagent, chưa tính thời gian anh duyệt. Hạn mức sử dụng có thể ngắt quãng, như đã xảy ra một lần trong phiên này.
- Ngoại hình 3D: chưa có số đo. Làm xong nhóm 1A rồi mới ước lượng.
- Task 1 và 2 nhỏ, làm được trước.

## Ghi chú sai lệch trong báo cáo gốc

- `plum_swordsman` là nguyên mẫu Yu Iseol, không phải Chung Myung (Chung Myung là `mount_hua`, đã Legendary).
- "145/150 chỉ gọi `Strike`" không đúng: 104 hero có gọi `Strike` trong đòn thường, 46 hero dùng hiệu ứng chung khác.
