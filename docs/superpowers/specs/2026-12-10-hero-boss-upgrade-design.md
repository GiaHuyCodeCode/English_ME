# Nâng cấp trận đấu từ vựng: 24 trường phái, 100 hero, boss khổng lồ

> Ngày: 10-12-2026 · Nhánh: `worktree-hero-boss-upgrade-plan` · **Trạng thái: anh đã duyệt (10-12). Đang làm đợt 0–1.**
> Nối tiếp [`2026-12-04-hero-schools-identity-design.md`](2026-12-04-hero-schools-identity-design.md) (16 trường phái và 100 hero đã làm xong).

## 0. Tóm tắt và những chỗ cần anh chốt

**Làm gì:** mỗi hero có dải màu riêng và một "khuôn ulti" riêng về nhịp; 16 trường phái tách thành 24; boss vẽ lại ở 96×72 (to gấp 1,5 lần, nhiều bộ phận hơn), chiêu mạnh hơn và đẩy áp lực lên người học.

**Giữ nguyên:** điểm, SRS, số tim, rage, thời gian khóa nhập liệu, độ mượt hiện tại.

**Anh đã chốt (10-12):**

1. Tạo áp lực **chỉ bằng hình và tiếng**, không đổi luật chơi.
2. Boss to gấp 1,5 lần, và **vẽ chi tiết hơn để trông đáng sợ, mạnh mẽ** (mục 7.2).
3. **Hero trước, boss sau.**
4. **Làm tốt 8 boss hiện có**, cả ngoại hình lẫn chiêu thức. Boss mới là phần tùy chọn, tính sau.

## 1. Hiện trạng đo được

Số đo ngày 10-12 trên máy dev (Intel i5-6200U, Node 20, khung 320×180). **Em chưa đo FPS trong trình duyệt hay trên điện thoại.** Việc đó là bước đầu tiên của lộ trình.

| Điều đo được | Con số | Hệ quả |
|---|---|---|
| Ulti kết bằng `impactFrame` | 100/100 | Cú chốt hero nào cũng giống nhau |
| Ulti 5 pha cùng mốc `0.02, 0.3, 0.5, 0.53, 0.64` | 60/100 | Cùng một nhịp, chỉ khác hình |
| Effect dùng lại nhiều trong chiêu thường | `meleeUppercut` 43, `spinSlash` 30, `groundSlam` 26 | 600 chiêu, chỉ 108 effect khác nhau |
| Hero có màu chính gần trùng một hero khác | 64/100 | "Màu riêng từng nhân vật" chưa đạt |
| Cặp `primary + glow` khác nhau | 79/100 | Có hero trùng hẳn bảng màu |
| Boss | 8 con, sprite 64×48, 4 effect pixelfx mỗi con | Chiêu boss chủ yếu là vector, chạy ở luồng chính |
| Chi phí đỉnh một ulti | trung vị 7,4 ms · p90 15,9 ms · max 20,8 ms | Đây là mức trần không được vượt |
| Pixelfx | đang vendored 125/244 effect | Còn 119 effect chưa dùng |

## 2. Mục tiêu, không làm, thất bại nếu

**Mục tiêu**
1. Nhìn 1 giây là biết hero nào đang đánh, nhờ màu, nhịp và hình, không cần đọc tên.
2. Boss trông là mối đe dọa: to, chi tiết, ra đòn có báo trước rồi giáng rất nặng.
3. FPS và khung hình không kém hiện tại.

**Không làm:** đổi điểm, chấm đáp án, SRS, ghost race, tim, rage; kéo dài thời gian khóa nhập liệu; chép sprite, logo, khung hình gốc.

**Thất bại dù chạy được nếu:** phải đọc chữ mới phân biệt được hai hero; điện thoại giật hơn; boss to che mất ô nhập hoặc HUD.

## 3. Các hướng đã cân nhắc

| Hướng | Nội dung | Đánh đổi |
|---|---|---|
| A. Chỉ đổi dữ liệu | Đổi màu, chia thêm trường phái | Nhanh và an toàn, nhưng nhịp vẫn giống nhau, boss không đổi |
| **B. Dữ liệu + khuôn dàn dựng + boss nướng sẵn (đề xuất)** | Màu riêng, 12 khuôn ulti, boss vẽ lại thành atlas, chiêu boss chuyển vào worker | Khối lượng lớn nhưng chia đợt được, và còn giảm tải luồng chính |
| C. Sprite sheet PNG / video VFX | Chi tiết nhất | Cần họa sĩ, tải nặng, tốn bộ nhớ, không được dùng hình gốc |

Chọn **B**. A nằm trọn trong đợt 1 của B nên không phí công.

## 4. Luật chống "AI slop"

Lấy từ skill **Impeccable** (phần motion: một khoảnh khắc trọng tâm, có ngân sách, không chồng kỹ thuật cho hoành tráng) và **TasteSkill** (danh sách "Never"). TasteSkill viết cho website giới thiệu nên phần lớn không áp vào game; em chỉ lấy tinh thần "không dùng khuôn mặc định".

1. **Một tâm điểm mỗi ulti.** Mọi thứ khác phải mờ hơn hoặc xong trước.
2. **Hình dạng trước, màu sau.** Đổi sang trắng đen vẫn phải đoán được chiêu.
3. **Ba tông và một lõi trắng.** Trắng chỉ xuất hiện đúng khung chạm.
4. **Màu theo nhân vật, không theo mặc định.** Tím chỉ dùng khi nhân vật thật sự màu tím (Gojo, Aizen…). Giao diện học không lấy màu này.
5. **Cấm tia tỏa tròn làm cú chốt chung** và cấm gradient mượt trong VFX.
6. **Im lặng là một hiệu ứng.** Chiêu rút đao hay Saitama có khoảng trống trước khi nổ.
7. **Không gắn `impactFrame` mặc định.** Chỉ khuôn nào cần mới dùng.
8. Giao diện bài tập (ô nhập, thẻ, nút) không đổi, theo `DESIGN.md`.

## 5. Hệ thống hero

### 5.1 Dải màu riêng

Thêm `signature: [tối, chính, lõi]` vào `HeroIdentity`. Ramp effect thành `tối → pha(tối, chính) → chính → lõi → trắng`; tia lửa giữ `secondaryColor`. `primaryColor` vẫn dùng cho sảnh và chibi, nên giao diện ngoài trận không đổi. Đổi màu trong pixelfx không tốn thêm khung hình, vì chỉ thay bảng tra.

Bộ 100 palette ở mục 6 đã được kiểm bằng script (khoảng cách OKLab): đủ 100 hero, không sót, không có cặp nào sát nhau dưới ngưỡng, không màu chính nào chìm vào nền đêm. 100 màu **không thể** khác nhau rõ rệt bằng mắt, nên danh tính là bộ ba **(màu, khuôn ulti, hình chiêu)**.

### 5.2 Mười hai khuôn ulti

Đây là thứ phá sự giống nhau. Mốc tính theo tiến độ ulti: `0–0.5` là combo, `0.5–1` là cú chốt. Tổng thời lượng giữ 3,55 s (trần 4,8 s).

| Khuôn | Tên | Nhịp (mốc → việc) | `impactFrame` |
|---|---|---|---|
| K1 | Rút đao, nổ trễ | 0 tối dần → **0.46 im lặng** → 0.52 một đường → 0.70 nổ | Không |
| K2 | Lãnh địa | 0.05 đổi phông nền → 0.35 boss bị khóa → 0.55 đòn liên tiếp → 0.85 nền vỡ | Không |
| K3 | Tụ cầu rồi ném | 0 hạt hút vào → 0.1–0.48 cầu lớn dần → 0.55 ném → 0.68 nổ | Có |
| K4 | Chùm tia | 0 nạp → 0.5 bắn → 0.5–0.8 giữ chùm, boss bị đẩy lùi → 0.85 tắt | Có |
| K5 | Quân đoàn | 0.05, 0.15, 0.25, 0.35 từng lính trồi → 0.55 cùng xông | Không |
| K6 | Loạn đả | 0.3 bắt đầu, 6–12 nhát tăng tốc → 0.9 nhát chốt lớn | Chỉ nhát chốt |
| K7 | Thiên giáng | 0.1 bóng đổ trên sàn → 0.4 vật xuất hiện → 0.6 rơi chạm | Có |
| K8 | Địa chấn | 0.05 vết nứt chạy → 0.3, 0.45, 0.6 trồi từng đợt | Không |
| K9 | Biến thân, một đòn | 0 biến hình (aura + đổi vũ khí) → 0.35 đứng yên → 0.55 một đòn cực lớn | Có |
| K10 | Ngưng / tua thời gian | 0.2 mất màu, boss đứng hình → 0.25–0.6 đòn xếp sẵn → 0.65 màu về, tất cả nổ | Không |
| K11 | Trói và phán quyết | 0.1 vật trói bay ra → 0.4 siết → 0.65 phán quyết | Không |
| K12 | Cuồng phong quét | 0 gom → 0.5 quét ngang cả arena → 0.7 dư âm | Không |

Chia cho 100 hero: K6 15 · K1 11 · K9 11 · K7 10 · K11 9 · K12 9 · K8 8 · K10 7 · K2 6 · K3 6 · K4 4 · K5 4.

Hai hero cùng trường phái mà cùng khuôn thì phải khác hình effect chính và hướng chuyển động. Test sẽ ép luật này.

### 5.3 Chiêu thường và finisher

- Giữ 600 tên chiêu gốc đã có. Việc cần làm là **thay effect bị lặp**: mỗi effect chiêu thường dùng tối đa 12 lần (hiện cao nhất 43).
- Mỗi trường phái có hit effect và cách xuất hiện riêng (trường `SchoolDef` sẵn có).
- Finisher theo khuôn của hero, ở bản rút gọn dưới 0,8 s.

### 5.4 Effect pixelfx vendored thêm

Chỉ thêm effect được bảng dữ liệu dùng tới. Số trong ngoặc là ms trung bình mỗi khung trên máy dev.

- **Nhẹ, dùng thoải mái (< 1,5):** `charge-up`, `thunderclap`, `blink-in/out`, `glitch`, `hologram`, `iris`, `soul-rise`, `shatter-death`, `halo`, `wisp`, `bat`, `snake`, `curse`, `life-steal`, `rage`, `petrified`, `frozen`, `dash-strike`.
- **Vừa (1,5–3,5):** `slash-wipe`, `shatter-wipe`, `warp-in` (đỉnh 16), `divine-shield`, `resurrection`, `flying-skull`, `butterfly`, `clouds`, `fireflies`.
- **Nặng, không chồng với nhau:** `rain` 4,3 · `snow` 5,1 · `earth-stomp` 3,6 · `meteor-call` 7,4 (đỉnh 20).

## 6. 24 trường phái và 100 hero

Cột "Ulti dàn dựng" là đề bài mỹ thuật. Tên chiêu gốc đang có trong code được giữ, trừ khi mô tả cần chiêu khác của cùng nhân vật.

### 1. Hơi Thở Diệt Quỷ (10)

**Dấu ấn sân khấu:** Kiếm vẽ ra nguyên tố; nền tối đi một nhịp trước nhát cuối. **Khuôn ulti chủ đạo:** K1, K12.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `water_breather` | Tomioka Giyu | `#062a4f` `#1479d1` `#8ff0ff` | K12 | Thủy long uốn quanh arena theo hình số 8, đớp xuống đỉnh đầu boss |
| `flame_pillar` | Rengoku Kyojuro | `#7a2600` `#ff8800` `#fff3a0` | K12 | Hổ lửa mở hàm kéo theo vệt cháy dài trên sàn, nổ cột ở cuối đường |
| `thunder_ronin` | Agatsuma Zenitsu | `#1a1400` `#ffd60a` `#fffbe0` | K1 | Màn hình lặng đen 0,3 s, một đường vàng xuyên qua, tra kiếm xong boss mới nổ |
| `emerald_saber` | Shinazugawa Sanemi | `#12301f` `#52b788` `#f1fff7` | K12 | Bốn lưỡi gió xoắn chồng, mảnh gió cào nát nền |
| `crimson_moon` | Uzui Tengen | `#3b0030` `#e8007a` `#ffd36b` | K6 | Chuỗi nổ theo nhịp nhạc, mỗi phách một quả, phách cuối gộp cả ba |
| `sun_breath` | Kamado Tanjiro | `#3b0006` `#e01e24` `#ff8f1f` | K12 | Vòng nhật luân quay quanh người, 13 nhát nối thành một đường tròn lửa |
| `mist_breath` | Tokito Muichiro | `#2c4a55` `#8fd8e8` `#f2feff` | K1 | Sương nuốt arena, hero biến mất, ba vết chém lóe lên từ ba phía |
| `insect_breath` | Kocho Shinobu | `#2e0f52` `#9b5de5` `#f1d9ff` | K6 | Mũi kiếm đâm liên hồi, độc tím loang dần trên thân boss, bướm tản ra |
| `love_breath` | Kanroji Mitsuri | `#5e0a3c` `#ff4fa3` `#d9ff8a` | K6 | Kiếm dải mềm quất thành lưới hồng viền xanh lá quanh boss |
| `lunar_samurai` | Kokushibo | `#1b0036` `#5a3fd9` `#ffb3f0` | K1 | Trăng khuyết nhiều tầng nở từ một nhát, mảnh trăng nhỏ rơi theo sau |

### 2. Nhãn Thuật & Chakra (4)

**Dấu ấn sân khấu:** Kết ấn, tụ chakra trong lòng bàn tay, phân thân đánh lừa. **Khuôn ulti chủ đạo:** K3, K11.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `spiral_ninja` | Namikaze Minato | `#4a2a00` `#ffb703` `#8ee9ff` | K10 | Phi lôi thần: ba tiêu cắm quanh boss, chớp qua lại, Rasengan giáng sau lưng |
| `nine_tails` | Uzumaki Naruto | `#6b3b00` `#ffb000` `#ff5a1f` | K3 | Phi tiêu Rasen xoay to dần trên đầu, ném, vòng cầu gió nuốt boss |
| `storm_avenger` | Uchiha Sasuke | `#0d0b45` `#4c4cff` `#c7e6ff` | K7 | Mây đen tích điện, con thú sét lao từ trời xuống đúng một lần |
| `scarlet_sharingan` | Hatake Kakashi | `#2a0014` `#b5003c` `#9fb4ff` | K1 | Không gian xoắn vào một điểm trên ngực boss, rồi chớp xanh xuyên qua |

### 3. Bí Thuật Gia Tộc & Linh Thú (5)

**Dấu ấn sân khấu:** Gọi thú, mực, trùng, mộc; đồng đội trồi lên cùng đánh. **Khuôn ulti chủ đạo:** K5, K8.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `beast_tamer` | Inuzuka Kiba | `#3a2410` `#9c8250` `#ff5a36` | K6 | Người và chó hóa hai mũi khoan xoáy cắt chéo liên tục |
| `ink_painter` | Sai | `#101018` `#8a8a9a` `#f5f5f0` | K5 | Rồng mực vẽ nét từ cuộn giấy, bay vòng rồi quấn xiết boss |
| `insect_shifter` | Aburame Shino | `#101a00` `#8db600` `#e2ff4d` | K11 | Đàn trùng đen phủ kín boss thành khối cầu, co lại |
| `sprout_guardian` | Senju Hashirama | `#2b1a08` `#8a5a2b` `#7ddf64` | K8 | Cột gỗ trồi liên tiếp, bàn tay Phật khổng lồ ập xuống |
| `shadow_summoner` | Fushiguro Megumi | `#0a0a14` `#1f6f78` `#e8e8e8` | K5 | Bóng loang trên sàn, Mahoraga đứng dậy, bánh xe trên đầu quay một nấc rồi chém |

### 4. Khí Công & Tiểu Vũ Trụ (5)

**Dấu ấn sân khấu:** Hào quang bùng quanh người, đất nứt, đá bay ngược lên. **Khuôn ulti chủ đạo:** K3, K4.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `sun_saiyan` | Son Goku | `#00335c` `#29d3ff` `#fff9c4` | K3 | Cầu nguyên khí lớn dần che nửa trời, hạt sáng bay vào, ném chậm rồi nổ trắng |
| `ki_master` | Vegeta | `#3a0066` `#b14cff` `#fff36b` | K4 | Hai tay mở, tụ giữa ngực, chùm vàng tím dày bằng cả boss |
| `pegasus_knight` | Pegasus Seiya | `#7a1f3d` `#cfe8ff` `#fff1a8` | K6 | Chòm Thiên Mã vẽ bằng sao, hàng trăm vệt đấm sao băng |
| `dragon_emperor` | Dragon Shiryu | `#003d2b` `#00c48c` `#ffe066` | K12 | Rồng Lư Sơn cuộn từ thác lên, tách thành bầy rồng nhỏ lao tới |
| `phoenix_saint` | Phoenix Ikki | `#3b0038` `#ff2d95` `#ffb347` | K9 | Hero cháy thành tro, phượng hoàng dựng dậy từ tro và lao xuyên |

### 5. Sân Khấu Tinh Tú (2)

**Dấu ấn sân khấu:** Đèn sân khấu, nốt nhạc và ruy băng; đòn rơi đúng nhịp. **Khuôn ulti chủ đạo:** K7, K4.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `moon_sailor` | Tsukino Usagi | `#5c2a6e` `#ff8ad8` `#fff3a6` | K7 | Trăng lớn hiện sau lưng, quyền trượng xoay, trăng khuyết hồng giáng xuống |
| `idol_mage` | Hatsune Miku | `#004d4a` `#00e5c7` `#ff6fd8` | K4 | Hàng loa hologram mở, chùm nốt nhạc dày quét ngang |

### 6. Ma Pháp Kỵ Sĩ Đoàn (4)

**Dấu ấn sân khấu:** Sách phép lật trang, vòng ma pháp mở trước đòn. **Khuôn ulti chủ đạo:** K1, K12.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `black_clover` | Asta | `#0e0e0e` `#8b0000` `#ff4040` | K9 | Phủ phản ma đen đỏ, một cánh mọc ra, đại kiếm chém xoáy đen |
| `wind_yuno` | Yuno | `#0b4f3a` `#5cffb0` `#fffbd1` | K12 | Cung gió ngôi sao, tinh linh gió bay quanh, bão lá xanh quét ngang |
| `devil_hunter` | Yami Sukehiro | `#050505` `#5b3a99` `#ff5470` | K1 | Cả màn bị cắt đôi bằng một đường đen, hai nửa lệch rồi khép |
| `story_reader` | Noelle Silva | `#1d2a7a` `#4d7cff` `#d9e4ff` | K7 | Giáp nước Valkyrie khoác lên, ngọn giáo nước rơi như sao |

### 7. Đại Pháp Sư Nguyên Tố (5)

**Dấu ấn sân khấu:** Vòng phép nhiều tầng, thời tiết đổi trước khi đòn rơi. **Khuôn ulti chủ đạo:** K7, K3.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `fire_fairy` | Natsu Dragneel | `#4d1400` `#ff7a1a` `#8ee3ff` | K9 | Long lực: sét quấn lửa, hít sâu, phun một cột lôi viêm |
| `reincarnated_mage` | Rudeus Greyrat | `#202040` `#8f9bd8` `#fff0c2` | K7 | Mây vũ tích dựng lên, mưa đổ, một tia sét trụ thẳng |
| `returner_magic` | Desir Arman | `#251357` `#7b61ff` `#7fffd4` | K11 | Năm vòng phép lồng nhau xoay ngược, khóa boss rồi đảo chiều nổ |
| `slime_king` | Rimuru Tempest | `#003a66` `#00c2e0` `#c8fff2` | K2 | Kết giới lục lăng nhốt boss, ánh sáng phân rã nó thành hạt |
| `solar_flux` | Escanor | `#7a4a00` `#ffc400` `#ffffff` | K3 | Mặt trời nhỏ nâng trên tay, càng lên cao càng sáng, thả xuống chậm |

### 8. Lãnh Địa & Phá Luật (5)

**Dấu ấn sân khấu:** Đổi cả phông nền, đóng băng thời gian, đảo nhân quả. **Khuôn ulti chủ đạo:** K2, K10.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `infinity_sorcerer` | Gojo Satoru | `#0a0626` `#5a4bff` `#ff4d6d` | K2 | Vô lượng không xứ: nền thành vũ trụ trắng, boss đứng hình, cầu tím Hư Thức quét |
| `abyss_king` | Ryomen Sukuna | `#240000` `#8f0f0f` `#f2e2c4` | K2 | Phục ma ngự trù tử: đền xương mọc sau lưng, lưới chém đỏ liên tục |
| `dream_swordsman` | Aizen Sosuke | `#1e1433` `#a78bfa` `#e9ffd6` | K10 | Kính vỡ: cảnh vừa thấy nứt ra, hero thật đã đứng sau lưng boss |
| `time_sage` | DIO | `#2b2400` `#e6c200` `#8cff66` | K10 | Ngưng thời gian, màn mất màu, phi dao dày đặc rồi xe lu ập xuống |
| `time_leaper` | Natsuki Subaru | `#120018` `#7b2f99` `#cfcfff` | K10 | Tua ngược: bàn tay bóng kéo cảnh lùi, đòn lặp lại hai lần chồng nhau |

### 9. Trừ Tà & Hỏa Ngục (3)

**Dấu ấn sân khấu:** Bùa, chuỗi hạt, lửa xanh; boss bị hút hoặc thiêu. **Khuôn ulti chủ đạo:** K11, K12.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `spirit_medium` | Miroku | `#2a1040` `#8e6bbf` `#ffd166` | K11 | Mở phong huyệt: gió xoáy hút mảnh nền và boss về lòng bàn tay |
| `blue_exorcist` | Okumura Rin | `#001a52` `#006dff` `#7df9ff` | K9 | Rút kiếm, đuôi và sừng lửa xanh bật lên, biển lửa xanh tràn sàn |
| `void_reaper` | Maka Albarn & Soul | `#1a0526` `#7a1fa2` `#ff6b6b` | K9 | Cộng hưởng linh hồn: lưỡi hái nở to thành lưỡi đỏ đen, một nhát vòng cung |

### 10. Giải Phóng Bankai (3)

**Dấu ấn sân khấu:** Áp lực linh lực đè xuống, hình dạng đổi, rồi một nhát. **Khuôn ulti chủ đạo:** K9, K1.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `soul_swordsman` | Kurosaki Ichigo | `#07070c` `#c1121f` `#3a86ff` | K9 | Mugetsu: cả màn chìm đen, chỉ còn một vệt đen viền đỏ chém dọc |
| `electric_cat` | Shihoin Yoruichi | `#2e1a00` `#ff9f1c` `#fff275` | K6 | Thiểm đả: sét khoác vai, tàn ảnh đá từ tám hướng |
| `saw_berserker` | Zaraki Kenpachi | `#2b0a00` `#d9480f` `#ffe8cc` | K8 | Nozarashi: rìu khổng lồ bổ xuống, mặt đất toác đôi |

### 11. Hải Tặc (4)

**Dấu ấn sân khấu:** Thân thể co giãn, haki đen tím, đòn to quá khổ. **Khuôn ulti chủ đạo:** K7, K6.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `rubber_captain` | Monkey D. Luffy | `#6e0b14` `#ff2a2a` `#ffffff` | K9 | Gear 5: người hóa trắng, nắm đấm khổng lồ từ trên trời, đất nảy như cao su |
| `three_sword` | Roronoa Zoro | `#0b1f0b` `#3f9d2f` `#f4ffb0` | K1 | Asura: ba đầu sáu tay hiện bóng, chín vệt chém đồng thời |
| `flame_brawler` | Portgas D. Ace | `#240300` `#ff5a14` `#ffe100` | K3 | Viêm Đế: cầu lửa to như mặt trời, ném thẳng |
| `dumpling_chef` | Vinsmoke Sanji | `#001d3d` `#0077ff` `#ff8800` | K6 | Ifrit Jambe: chân rực lửa xanh cam, mưa cước, cú đá chốt xoáy |

### 12. Giả Kim Thuật (3)

**Dấu ấn sân khấu:** Vỗ tay, vòng biến đổi trên sàn, địa hình mọc lên đánh. **Khuôn ulti chủ đạo:** K8, K11.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `steel_alchemist` | Edward Elric | `#3d2a1a` `#b07d4b` `#ffd7a0` | K8 | Tay đá khổng lồ trồi lên, kẹp boss, đấm bồi từ dưới |
| `alchemist_flame` | Roy Mustang | `#3a0500` `#ff2a00` `#ffd9a0` | K1 | Búng tay: tia lửa chạy sát sàn, oxy tụ rồi nổ chuỗi |
| `alchemy_princess` | Mei Chang | `#004b3a` `#2ec4a6` `#ffd1dc` | K11 | Trận ngũ giác từ phi tiêu, mạch long trào lên khóa boss |

### 13. Cơ Giới & Khoa Học (5)

**Dấu ấn sân khấu:** Bản vẽ, đếm ngược, máy lắp ráp ngay trên sân. **Khuôn ulti chủ đạo:** K8, K10.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `stone_scientist` | Ishigami Senku | `#0e2f10` `#35c759` `#eaffb0` | K2 | Đếm ngược 3-2-1, sóng hóa đá xanh lan tròn, boss thành tượng rồi vỡ |
| `estate_engineer` | Lloyd Frontera | `#2a3d2a` `#6b8fb3` `#ffd88a` | K8 | Dựng đập: khối đá xếp lên, vỡ đập, lũ cuốn |
| `mecha_pilot` | Simon | `#4a0010` `#ff1744` `#00e5ff` | K9 | Mũi khoan Giga lớn dần theo vòng xoắn xanh, đâm xuyên trời |
| `greatest_builder` | Bulma | `#103a5c` `#1fd1ff` `#ff8fc7` | K10 | Nang bật mở thành cỗ máy thời gian, kéo boss qua cổng |
| `nano_murim` | Lucy | `#00212b` `#00f0ff` `#ff2bd6` | K10 | Sandevistan: cả màn chậm lại, tàn ảnh xanh hồng xếp dày quanh boss |

### 14. Học Viện Anh Hùng (4)

**Dấu ấn sân khấu:** Thân người bật lực, sóng ép khí, tư thế siêu anh hùng. **Khuôn ulti chủ đạo:** K7, K4.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `hero_academy` | Midoriya Izuku | `#00241c` `#00b35f` `#b9ff3b` | K6 | One For All 100%: roi đen và sét xanh, cú Smash cuối thổi bay mây |
| `blast_hero` | Bakugo Katsuki | `#1f2a12` `#ff7a00` `#ffe9c2` | K7 | Howitzer: xoay người trên không tạo lốc nổ, lao xuống |
| `gravity_hero` | Uraraka Ochaco | `#4a2038` `#ff9ac1` `#b8f2ff` | K7 | Nhấc đá vụn lên không, giải trọng lực, mưa thiên thạch |
| `frost_flame` | Todoroki Shoto | `#0c2f4a` `#67e8f9` `#ff6a3d` | K8 | Băng mọc nửa sân, lửa nửa còn lại, hơi nước nổ trắng |

### 15. Siêu Cấp Một Đòn (3)

**Dấu ấn sân khấu:** Rất im, rất nhanh, hậu quả rất lớn. **Khuôn ulti chủ đạo:** K1, K12.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `caped_puncher` | Saitama | `#7a1010` `#ffe14a` `#ffffff` | K1 | Mặt nghiêm, một cú đấm, sóng khí xé toạc phông nền |
| `hero_hunter` | Garou | `#2a0a12` `#d90429` `#ffb3c1` | K6 | Dòng nước đá vỡ: quỹ đạo tay đỏ xoắn, nát dần |
| `esper_child` | Tatsumaki | `#14323b` `#33e08a` `#f0ff9e` | K12 | Nhấc cả mảng nền lên, xoáy lốc xanh, quật xuống |

### 16. Quyền Vương (4)

**Dấu ấn sân khấu:** Chỉ tay không: bộ pháp, loạn đả, rung chấn. **Khuôn ulti chủ đạo:** K6, K8.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `boxer_ghost` | Makunouchi Ippo | `#1d2433` `#a9bcd0` `#ff4d4d` | K6 | Dempsey Roll hình số vô cực, đấm hai phía tăng tốc |
| `murim_log` | Kenshiro | `#1f0f00` `#9c6644` `#ff2e2e` | K11 | Điểm huyệt bảy sao, boss khựng, đếm nhịp rồi nổ từ trong |
| `iron_monk` | Isaac Netero | `#4a3800` `#d4a017` `#fff4cc` | K7 | Bách thức Quan Âm: tượng nghìn tay hiện sau, chưởng ép xuống |
| `barbarian_survivor` | Thorkell | `#2d1b0e` `#a0522d` `#e9d8a6` | K8 | Hai rìu bổ cầu, ván và đá văng, cuối cùng húc đổ |

### 17. Niệm (4)

**Dấu ấn sân khấu:** Aura bọc nắm tay; điều kiện đặt trước thì đòn mạnh hơn. **Khuôn ulti chủ đạo:** K11, K6.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `godspeed_kid` | Killua Zoldyck | `#0a0f3d` `#5e8bff` `#ffffff` | K6 | Thần tốc: tóc dựng, sét trắng xanh đánh từ mọi góc |
| `hunters_chain` | Kurapika | `#3a0a0a` `#c9184a` `#ffd700` | K11 | Xiềng phán quyết quấn boss, kim cắm tim, mắt đỏ lóe |
| `card_magician` | Hisoka Morow | `#2d0036` `#d100d1` `#ffee32` | K11 | Kẹo cao su dính boss, kéo giật vào mưa bài |
| `levelling_farmer` | Gon Freecss | `#1b3a00` `#70e000` `#ffbe0b` | K9 | Gon trưởng thành, tóc dài dựng, Jajanken đấm lún sân |

### 18. Ác Ma & Sát Thủ (4)

**Dấu ấn sân khấu:** Đòn bẩn, nhanh, nổ và cưa; nền nhuốm đỏ sẫm. **Khuôn ulti chủ đạo:** K6, K8.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `chain_hunter` | Suzuya Juuzou | `#17171f` `#8d99ae` `#e63946` | K6 | Lưỡi hái xích 13 Jason quay tròn kéo lê trên sàn |
| `spy_thorn` | Yor Forger | `#14000a` `#a0153e` `#ff8fab` | K1 | Gai Công Chúa: đèn tắt, hai vệt hồng đỏ, cánh hoa rơi |
| `chainsaw_heart` | Denji | `#2b1200` `#e85d04` `#adb5bd` | K9 | Giật dây nổ máy, hóa quỷ cưa, cưa xuyên từ đầu tới chân |
| `bomb_devil` | Reze | `#2a0f2e` `#c9406b` `#ffc300` | K7 | Đầu hóa ngòi, bay lên, bom chuỗi hình cung |

### 19. Quân Đoàn Bóng Đêm (4)

**Dấu ấn sân khấu:** Bóng trồi khỏi sàn, quân đánh thay; màu rút khỏi nền. **Khuôn ulti chủ đạo:** K5, K2.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `solo_monarch` | Sung Jinwoo | `#0b0221` `#4a28d9` `#59e1ff` | K5 | Arise: mắt xanh sáng, năm lính bóng đứng dậy lần lượt rồi xông |
| `solo_iron` | Igris | `#2a0a04` `#d2452d` `#c0c0d8` | K1 | Hiệp sĩ đỏ quỳ chào, đứng dậy chém một nhát rực |
| `shadow_atomic` | Cid Kagenou | `#0f0030` `#9d4edd` `#ffffff` | K3 | I AM ATOMIC: giọt tím rơi, im lặng, vòng nổ lan hết màn |
| `noble_vampire` | Cadis Etrama Di Raizel | `#1a000d` `#c4005a` `#ffd6e8` | K7 | Huyết trường: thương máu kết từ trời, cánh hoa đỏ |

### 20. Tháp Thần & Thương (5)

**Dấu ấn sân khấu:** Shinsu và thương: đường thẳng, xuyên, ghim. **Khuôn ulti chủ đạo:** K4, K7.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `tower_bam` | Twenty-Fifth Bam | `#04204d` `#1e6fd9` `#ffd24a` | K11 | Gai shinsu vây boss thành hoa rồi khép |
| `tower_khun` | Khun Aguero Agnis | `#1b2a4a` `#9db8ff` `#e9f1ff` | K2 | Hải đăng bay xếp quanh, đóng băng, sét giữa các khối |
| `tower_rak` | Rak Wraithraiser | `#3a1f0b` `#b5651d` `#8ac926` | K8 | Giáo khổng lồ cắm xuống làm nứt sàn thành bậc |
| `tower_climber` | Cu Chulainn | `#3a0010` `#e5383b` `#4cc9f0` | K7 | Gáe Bolg: nhảy cao, thương đỏ tách thành ba mươi mũi rơi |
| `spear_hero` | Kitamura Motoyasu | `#453300` `#ffca3a` `#ff595e` | K4 | Brionac: đầu thương mở, chùm vàng đỏ |

### 21. Võ Lâm Kiếm Khí (4)

**Dấu ấn sân khấu:** Kiếm khí thành hình hoa, tuyết, gió đen, vi mạch. **Khuôn ulti chủ đạo:** K1, K12.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `mount_hua` | Chung Myung | `#4a0d2e` `#ff4778` `#ffffff` | K12 | Hoa mai nở kín trời từ mũi kiếm, cánh hoa hóa lưỡi |
| `plum_swordsman` | Yu Iseol | `#3b2147` `#c77dff` `#f8f7ff` | K1 | Tuyết rơi lặng, một cành mai vẽ ngang, tuyết nhuộm hồng |
| `murim_reborn` | Jin Mu-won | `#050b12` `#31572c` `#b7c9e2` | K12 | Bắc kiếm: gió đen cuộn thành bão thấp quét sàn |
| `nano_demon` | Cheon Yeo-woon | `#041f1e` `#14b8a6` `#ff3864` | K10 | Quét nano khoanh điểm yếu, thiên ma kiếm tăng cấp, chém theo vạch |

### 22. Kiếm Tốc (3)

**Dấu ấn sân khấu:** Chuỗi đâm chém đếm được từng nhát. **Khuôn ulti chủ đạo:** K6, K1.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `azure_blade` | Kirito | `#052a4a` `#00a6fb` `#e8f7ff` | K6 | Starburst Stream: song kiếm 16 nhát xanh, nhát cuối xuyên |
| `aurora_valkyrie` | Asuna | `#4a1033` `#b5179e` `#caf0f8` | K6 | Mother's Rosario: 11 mũi đâm thành chữ thập tím |
| `dungeon_farmer` | Bell Cranel | `#3a2a2a` `#e8e8f0` `#4895ef` | K3 | Argonaut: chuông ngân, tụ lửa trắng trong tay, phóng |

### 23. Cuồng Chiến & Người Khổng Lồ (4)

**Dấu ấn sân khấu:** Nặng nề: khiên, đại kiếm, bước chân rung màn. **Khuôn ulti chủ đạo:** K9, K8.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `steel_vanguard` | Guts | `#140000` `#9d0208` `#adb5bd` | K9 | Giáp Cuồng Chiến khép, mắt đỏ, đại kiếm quật liên tiếp |
| `sky_scout` | Levi Ackerman | `#14261c` `#588157` `#dad7cd` | K6 | ODM móc dây, xoáy người cắt dọc gáy boss |
| `titan_heir` | Eren Yeager | `#2a1206` `#9c4a1a` `#ffb347` | K8 | Địa chấn: hàng bóng khổng lồ dậm chân băng qua arena |
| `shield_hero` | Iwatani Naofumi | `#0d2b0d` `#2d6a4f` `#ff4d4d` | K11 | Khiên Phẫn Nộ: lửa nguyền, cũi sắt trồi lên nhốt boss |

### 24. Chòm Sao & Kịch Bản (3)

**Dấu ấn sân khấu:** Khung hội thoại, trang truyện, chòm sao dõi theo. **Khuôn ulti chủ đạo:** K2, K7.

| Hero (id) | Nhân vật | Ramp: tối / chính / lõi | Khuôn | Ulti dàn dựng |
|---|---|---|---|---|
| `reader_omniscient` | Kim Dokja | `#0b132b` `#e0e1dd` `#ffd166` | K2 | Trang truyện lật phủ nền, chòm sao thắp đèn, Ma Vương cứu rỗi giáng |
| `constellation_writer` | Han Sooyoung | `#1b1b1b` `#e9c46a` `#b46cff` | K5 | Avatar phân thân từ mực, rồng lửa đen |
| `unordinary_ace` | John Doe | `#102a12` `#38b000` `#c8b6ff` | K4 | Sao chép: ba năng lực quay quanh tay, hợp thành một chùm |

## 7. Boss

### 7.1 To và chi tiết

| | Hiện tại | Đề xuất |
|---|---|---|
| Độ phân giải sprite | 64×48 | **96×72** (2,25 lần số pixel) |
| Hiển thị desktop (3×) | 192×144 | 288×216 |
| Hiển thị mobile (1,5×) | 96×72 | 144×108 |
| Mobile đang mở bàn phím (1×) | 96×72 | 96×72 (giữ để không che ô nhập) |

Cỡ pixel của boss bằng hero, nên boss to hơn mà không bị "vỡ hạt" khác kiểu.

**Chi tiết đến từ cấu trúc, không từ hiệu ứng phủ lên:**
- Mỗi boss ghép từ 7 lớp: chi xa, áo choàng/cánh, thân, giáp, đầu, chi gần, vũ khí.
- Ramp 4 bậc mỗi chất liệu, nguồn sáng trên-trái, viền ngoài 1 px màu của boss.
- Idle 8 khung: thở, áo bay, mắt chớp. Mỗi tư thế (windup, attack, hit, stunned, laugh, flex, fall) có dáng riêng, không chỉ dịch cả khối như bây giờ.
- Giáp vỡ rơi từng mảng theo 3 mức; phase 2 đổi hẳn hình dạng.

**Hiệu suất:** vẽ các lớp **một lần** vào atlas lúc vào màn (chia nhỏ khi rảnh), sau đó mỗi khung chỉ một lệnh `drawImage`. Hiện nay boss được vẽ lại bằng nhiều lệnh `fillRect` mỗi khung, nên vẽ to và chi tiết theo cách cũ sẽ tốn hơn hẳn. Atlas khoảng 24 khung × 27,6 KB ≈ 0,7 MB mỗi boss mỗi phase.

**Phải sửa kèm:** khoảng cách tiếp xúc đang cứng `54px` (tính theo bề rộng boss); tọa độ mắt/miệng/vết nứt trong `ACTING`; hiệu ứng ngã và tan xác; vị trí HUD trên mobile.

### 7.2 Đáng sợ và mạnh mẽ (yêu cầu thêm của anh)

**Luật hình khối chung cho cả 8 boss**
- Vai và phần trên rộng ít nhất 2 lần hero; đầu cúi về phía hero, mắt nằm dưới bóng trán hoặc mũ.
- Đường bao gồ ghề, có ít nhất 3 điểm nhọn (sừng, gai, vuốt, mảnh giáp). Không để khối vuông.
- Mắt là điểm sáng nhất của boss ở mọi tư thế; chân tối hơn một bậc, đỉnh có viền sáng.
- Thân phủ chi tiết đọc được ở 1×: cơ, sẹo, khe giáp phát sáng, vải rách. Mỗi vùng tối đa 4 tông.
- Idle luôn "sống": thở nặng làm vai nhô, vũ khí hoặc vuốt co giật, khói thoát ra từ miệng hoặc khe giáp.
- Bóng dưới chân to hơn thân và lan dần khi rage tăng.

| Boss | Hình bóng nhận ra | Chi tiết gây sợ | Khi đứng chờ | Phase 2 |
|---|---|---|---|---|
| **Ainz** | Áo bào cổ cao, vai giáp sừng cong, trượng bảy rắn | Hốc mắt sâu hai chấm đỏ, xương sườn lộ, cầu đỏ trong lồng ngực | Ngón xương gõ vào trượng, hồn xanh quấn gấu áo | Áo bung, vòng ma pháp đen sau đầu |
| **Akainu** | Khối vai cực rộng, mũ lính che nửa mặt, áo choàng bay | Nắm đấm magma nứt phát sáng, sẹo ngang ngực, hàm nghiến | Dung nham nhỏ giọt cháy trên sàn | Nửa thân thành đá nóng chảy, mặt nứt rực |
| **Reiner** | Giáp tấm xếp lớp, đầu mũi nhọn, cao nhất trong 8 con | Thớ cơ đỏ giữa khe giáp, hàm không môi, hơi nóng phì ra | Gồng vai, đá vụn rơi khỏi giáp | Rụng giáp gối, cơ phơi ra, chồm tới |
| **Ashborn** | Vương miện sừng, áo choàng bóng xòe như cánh | Mặt tối hoàn toàn chỉ còn mắt tím, tay vuốt dài | Quân bóng lấp ló sau lưng | Cao thêm, vương miện bốc lửa bóng |
| **Sukuna** | Bốn tay, tóc dựng, ngực trần | Bốn mắt, miệng thứ hai ở bụng, ấn đen khắp người | Miệng bụng cười, ngón tay búng vết chém vào không khí | Hình Heian đầy đủ, ngai xương phía sau |
| **Kokushibo** | Tóc dài buộc cao, haori tím, kiếm thịt nhiều nhánh | Sáu mắt xếp ba hàng, đồng tử vàng đảo độc lập, ấn lửa trên mặt | Mắt trên thân kiếm mở và chớp | Sừng, nanh, lưỡi kiếm mọc từ người |
| **Beru** | Cánh gương, càng và vuốt khổng lồ, lưng gù | Hàm kìm mở bốn hướng, dãi nhỏ giọt, vỏ giáp bóng | Râu giật, cánh rung mờ | Cơ phình gấp rưỡi, thêm gai lưng |
| **Kaido** | Sừng dài, chùy gai, vai trần khổng lồ | Hình xăm vảy rồng, sẹo chữ X trên bụng, râu dài | Phả khói đen, sét đen đỏ nhảy quanh chùy | Hình lai rồng: vảy xanh, đuôi quật |

### 7.3 Bộ chiêu 8 boss

Mỗi boss tăng từ 3 lên **5 chiêu thường** và có ulti riêng cho 2 phase. Thời lượng giữ nguyên (thường 0,95 s / 0,65 s khi mở bàn phím; ulti 2,1 s / 1,6 s).

| Boss | 5 chiêu thường | Ulti phase 1 | Phase 2 (hình mới + ulti) | Áp lực đặc trưng |
|---|---|---|---|---|
| **Ainz** (Overlord) | Reality Slash · Grasp Heart · Black Hole · Chain Dragon Lightning · Triệu hồi vong linh | **The Goal of All Life is Death**: đồng hồ 12 nấc hiện sau lưng | Áo mở, lõi đỏ lộ ra · **Fallen Down** cột trắng từ trời | Bàn tay xương bóp nhịp, tim hero trên HUD rung |
| **Akainu** (One Piece) | Dai Funka · Meigo · Inugami Guren · Trồi dung nham · Chân dung nham | **Ryusei Kazan**: mưa nắm đấm magma | Nửa người hóa magma · Meigo xuyên đất | Sàn nóng chảy dần về phía hero |
| **Reiner** (Attack on Titan) | Đấm giáp cứng · Húc vai · Giậm địa chấn · Đá tảng văng · Gồng cứng phản đòn | **Sét hóa Titan** | Cởi giáp gối, chạy nước rút · tông thẳng cả arena | Mỗi bước rung nền |
| **Ashborn** (Solo Leveling) | Quyền năng thống trị · Hoán đổi bóng · Đạo quân bóng · Song đoản kiếm · Móng bóng từ sàn | **ARISE**: cả hàng quân đứng dậy sau lưng | Vương miện và áo choàng bóng · **Lãnh địa Quân Vương** | Màu bị rút khỏi nền, chỉ còn mắt sáng |
| **Sukuna** (Jujutsu Kaisen) | Giải · Bát · Mạng nhện · Khai (Hỏa tiễn) · Áp sát bốn tay | **Phục Ma Ngự Trù Tử**: đền xương mọc lên | Bốn tay, miệng bụng · **Trảm cắt thế giới** | Vết chém đọng lại trên phông nền đến hết màn |
| **Kokushibo** (Demon Slayer) | Nguyệt thức 1 · 5 · 6 · 14 · Chém rút đao | **Thức 16: Nguyệt Hồng, Bán Nguyệt** | Sừng và lưỡi kiếm thịt mọc nhánh · bão trăng liên hoàn | Trăng khuyết nhỏ lơ lửng bao quanh hero |
| **Beru** (Solo Leveling) | Xung kích · Loạn trảo · Tiếng gầm vương · Móng độc tê liệt · Bổ nhào | **Cuồng thực**: lao tới ngoạm | Phình cơ bắp, cánh bung · vạn kiến tràn sàn | Chớp áp sát đột ngột tới trước mặt hero |
| **Kaido** (One Piece) | Raimei Hakke · Boro Breath · Long quyển · Haki Bá Vương · Chùy quét | **Ragnaraku** | Hình lai rồng · **Boro Breath** quét cả sân | Sét đen đỏ nứt trên HUD |

Chiêu boss chuyển thành dữ liệu như hero (`boss-identity/`), chạy bằng pixelfx **trong worker**, thay cho 1.054 dòng vẽ vector ở `boss-attack-vfx.ts`.

### 7.4 Lớp áp lực (không đổi luật)

| Khi nào | Người học thấy và nghe |
|---|---|
| Rage tăng 1 vạch | Boss đứng thẳng hơn, aura dày lên, nền tối thêm một bậc |
| Rage đầy | Tên ulti hiện báo trước, tiếng nạp trầm |
| Boss ra đòn | Báo trước 25% thời lượng → khung đóng băng → hero bị hất lùi |
| Mất tim | Tim vỡ thành mảnh; vết nứt arena giữ đến hết màn |
| Còn 1 tim | Nhịp tim nhỏ, chạy dưới tiếng đọc từ |
| Phase 2 | Boss gầm, đổi hình, đổi nhạc nền trận |

Âm thanh không được lấn tiếng phát âm từ vựng. `prefers-reduced-motion` vẫn bỏ rung, zoom và lớp phủ như hiện nay. Không nhấp nháy toàn màn quá 3 lần mỗi giây.

## 8. Hiệu suất (điều kiện bắt buộc)

### 8.1 Đo mốc trước khi sửa

Thêm chế độ đo chỉ cho dev (`?perf=1`): thời gian giữa các khung `requestAnimationFrame`, long task, `paintMs` worker gửi về. Ghi mốc trên **một điện thoại Android tầm trung thật** và laptop dev, với 3 kịch bản: combo thường, ulti nặng nhất, ulti boss.

**Mốc máy dev (10-12)**: Edge ẩn trên i5-6200U, khung 412×860, 6 hero tung ulti vào một boss. Chưa phải số của điện thoại thật.

| Chỉ số | Không giả lập | CPU chậm 4× |
|---|---|---|
| p95 thời gian khung trong lượt đánh | 8,4 ms | 16,7 ms |
| Khung > 33 ms mỗi lượt (trừ hero đầu, lúc khởi động) | 0 | 1–7 |
| Một lần vẽ effect trong worker: p50 / p95 / max | 4–26 / 23–63 / 48–140 ms | chưa đo |

Phần vẽ effect trong worker đã có khung chậm từ trước đợt 1: đo lại với màu cũ cho cùng dải số. Nó không chặn luồng chính nhưng làm effect giật. Cần số trên điện thoại thật để biết có phải do Edge ẩn hay không; nếu không phải, xử lý trước đợt 3.

**Còn thiếu:** mốc trên một điện thoại Android thật (anh đo bằng `?perf=1`).

### 8.2 Cổng chất lượng mỗi đợt

| Chỉ số | Ngưỡng |
|---|---|
| p95 thời gian khung | không quá mốc + 1 ms |
| Số khung > 33 ms mỗi lượt đánh | không tăng |
| Long task trên luồng chính | không tăng |
| Chi phí đỉnh một ulti hero (máy dev) | ≤ 16 ms (p90 hiện tại) |
| Chi phí đỉnh một chiêu boss (máy dev) | ≤ 10 ms |
| Effect trung bình > 10 ms (`nuke`, `portal`, `bigExplosion`) | không chạy cùng effect lớn khác |

Không đạt thì không merge đợt đó.

### 8.3 Cách giữ ngân sách

1. **Test ngân sách:** bảng chi phí từng effect lưu trong repo; test cộng các pha chồng nhau của từng ulti và báo lỗi nếu vượt. Không đo thời gian trong CI nên không bị chập chờn.
2. **Mọi effect mới chạy trong worker.** Chiêu boss rời luồng chính.
3. **Boss nướng sẵn** thành atlas.
4. **Chỉ làm nóng cache cho hero và boss của trận hiện tại**, vì catalog tăng từ 125 lên khoảng 157 effect.
5. Giữ nguyên các van an toàn đang có: bước 30 Hz khi vẽ chậm, bỏ lớp thời tiết phụ, trần `MAX_LIVE = 14`, canvas một độ phân giải, không zoom khi ulti.
6. Lớp phủ chỉ animate `opacity` và `transform`; không `filter` hay `box-shadow` chạy liên tục.
7. Bundle: thêm ước khoảng 250 KB mã nguồn effect, chỉ nằm trong chunk worker. Đo lại sau `next build`.

## 9. Lộ trình

Mỗi đợt là một PR chạy được độc lập, có cờ bật/tắt để quay lại bản cũ.

| Đợt | Việc | File chính | Xong khi | Cỡ |
|---|---|---|---|---|
| 0 | Đo mốc, bảng chi phí effect, test ngân sách | `pixel-fx-client.ts`, worker, `tests/` | Có số mốc trên điện thoại | Nhỏ |
| 1 | 100 palette `signature` | `hero-identity/*`, `pixel-fx-layer.ts` | Test palette qua; xem thử 1 hero mỗi nhóm màu | Nhỏ |
| 2 | 24 trường phái | `hero-schools.ts`, `hero-identity/*` | 100 hero gán đủ; test trùng lặp | Vừa |
| 3 | 12 khuôn ulti, chuyển hero theo từng trường phái | `hero-identity/*`, catalog, `VocabularyScene.tsx` | Từng trường phái qua cổng 8.2 | Lớn (chia 4 PR) |
| 4 | Boss 96×72 và atlas | `boss-art.ts` tách `boss-parts/`, CSS | Làm Ainz trước làm mẫu, anh duyệt, rồi 7 con còn lại | Lớn |
| 5 | Chiêu boss mới trong worker | `boss-identity/`, `combat-engine.ts` | Cổng 8.2; xóa vector cũ | Lớn |
| 6 | Lớp áp lực và âm thanh | `VocabularyScene.tsx`, `lib/audio.ts` | Thử trên điện thoại có bàn phím | Vừa |

**Kiểm tra mỗi đợt:** `npm test` · `tsc --noEmit` · `npm run lint` · `npm run build` · contact sheet pixelfx cho effect mới · chơi thật trên điện thoại.

**Điểm dừng xin duyệt:** sau đợt 1 (màu), sau boss mẫu Ainz, sau khuôn ulti đầu tiên.

## 10. Rủi ro

| Rủi ro | Cách xử |
|---|---|
| Điện thoại yếu giật khi boss to + ulti | Đo ở đợt 0; van 30 Hz; nếu vẫn giật thì mobile giữ boss 1× |
| Boss to che HUD trên mobile | Thử ở boss mẫu, chuyển HUD sang một hàng |
| Vẽ 8 boss tốn công, phong cách lệch | Một khung lớp chung và boss mẫu duyệt trước |
| Chiêu giống tên mà không giống chất | Xem contact sheet theo trường phái trước khi merge |
| Bản quyền: tên và chiêu thuộc các tác giả gốc | Dùng nội bộ lớp học, tự vẽ lại, không lấy hình gốc. Nếu phát hành công khai hoặc thu phí thì cần đổi tên và ngoại hình |
