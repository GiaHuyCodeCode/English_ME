# Thiết kế: Gacha "Túi Mê", Rương Hero, Sao & Mastery (bản 2)

> **Trạng thái:** đã nhận chỉnh sửa của anh, chờ anh duyệt bản này rồi mới làm. Chưa có dòng code nào được viết.
> **Kế hoạch triển khai:** [`KE_HOACH_TRIEN_KHAI_GACHA_TUI_ME.md`](./KE_HOACH_TRIEN_KHAI_GACHA_TUI_ME.md)
> **Phạm vi:** `ENGLISHTRACKER_NEXTJS` (trận đấu, Lobby, shop, cài đặt giáo viên) và `ENGLISHTRACKER_BACKEND` (Spring Boot 3, Java 21, PostgreSQL, Flyway: sổ coin, rương, mở túi).

## Những gì đổi so với bản 1
- **Túi theo Anime bị ẩn**, giáo viên bật trong Cài đặt (mục 5.1, 11).
- **Cảnh mở túi được đầu tư mạnh**, không có nút bỏ qua và không có tùy chọn (mục 6).
- **Fact song ngữ có công tắc** trong Cài đặt giáo viên: chỉ tiếng Anh hoặc song ngữ. Fact ngắn. Hero chưa mở thì fact không lộ hero (mục 7).
- **Tên nhân vật và chiêu thức giữ tiếng Anh hết.** Hero không dùng vũ khí hiển thị **Nhu thuật** (mục 7.3).
- **6 ý tưởng bổ sung đã được duyệt** nên vào phạm vi chính thức (mục 10).
- **Bỏ Combo 10 túi** vì xung đột với giới hạn 5 túi mỗi ngày.
- **Sửa số liệu sai ở bản 1:** có **24 trường phái** và mỗi nhóm có **1 đến 10 hero** (bản 1 ghi 16 và khoảng 6). Giá theo bậc được tính lại theo kích cỡ nhóm.
- Đã chốt pity là 5 túi.

---

## 1. Ý định

Biến việc học thành vòng lặp nuôi hero: **học (nhiệm vụ, luyện tập) → coin → mở túi → có hero → dùng hero trong trận → học thêm để hero lên sao**. Hiện tại hero trong trận là ngẫu nhiên, học viên không sở hữu gì. Mục tiêu là cho học viên một bộ sưu tập riêng và lý do quay lại mỗi ngày, mà không biến nó thành cờ bạc.

### Mục tiêu
- Học viên **sở hữu** hero và chỉ dùng hero mình có trong trận.
- Luyện tập nhiều thì mở được nhiều túi hơn, chỉ làm nhiệm vụ vẫn mở được túi nhưng chậm hơn.
- **Mỗi lần mở túi là một khoảnh khắc khiến học viên vui**, kể cả khi ra hero đã có.
- Cảnh mở túi và rương cũng là chỗ học từ vựng (fact song ngữ ngắn).
- Dùng lại tối đa tài nguyên có sẵn: 100 hero, hình thái vũ khí theo Form, linh thú `critters`, `hero-identity`, `pixelfx`.

### Không làm
- Không dùng tiền thật. Không Việt hóa tên hero và tên chiêu thức.
- Không đổi chiêu thức, boss, VFX trận đấu ngoài những gì ở mục 4.

### Điều không được xảy ra
- Hero mạnh hơn hẳn hero khác chỉ vì mua được (sao chỉ đổi hình thái và nội dung hiển thị).
- Học viên cày một bài lặp để lấy coin, hoặc sửa được coin và kết quả quay từ trình duyệt.
- Ô chưa mở trong Sưu tập để lộ hero là ai chỉ từ một lần đọc fact (xem rủi ro ở mục 13).

---

## 2. Hiện trạng code (đã kiểm tra)

| Điều tìm thấy | Ở đâu | Ý nghĩa |
|---|---|---|
| "Form" hiện là **đổi hero**: streak 5, 10, 15, 20 chuyển sang Form 1 đến 4, mỗi Form là một hero khác | `vocabulary-blocks/combat-engine.ts` (`HERO_FORM_MILESTONES`, `advanceHeroTransform`) | Cơ chế đổi hero thành chế độ **Random** |
| Mỗi trận bốc 5 hero (4 thường, 1 legendary); hero đã gặp lưu ở `localStorage` | `rollMatchWarriors`, `lib/warrior-deck.ts` | Random bốc trong rương, dữ liệu sở hữu chuyển lên server |
| Renderer có 5 bậc hình ảnh theo `form` (0 đến 4) | `lib/hero-chibi.ts` | Tái dùng cho hình thái theo sao |
| Blueprint vũ khí từng hero có `form3Variant`, `form4Companion` | `lib/weapon-forge.ts` | Form 3, 4 gần như có sẵn |
| Mỗi hero có nguồn tác phẩm, nhân vật, tên chiêu, tên Ulti | `vocabulary-blocks/hero-identity/*.ts` | Nguồn fact |
| **24 trường phái** (`SchoolId`); đo sơ bộ 96/100 hero đọc được: nhóm lớn nhất 10 hero (`breathing`), nhóm nhỏ nhất 1 hero (`stars`) | `hero-schools.ts`, `hero-identity/*` | Giá và pity phải tính theo kích cỡ nhóm |
| **46 anime/manhwa**, hơn 20 bộ chỉ có đúng 1 hero | `source.work` | Túi Anime nhiều khi chỉ ra 1 hero cố định |
| Trang Cài đặt giáo viên và cấu hình lưu server (`/api/gamification/ghost-pace`, `BootstrapController`) | `app/teacher/settings/page.tsx`, `GamificationController.java` | Chỗ đặt công tắc gacha |
| Em chưa tìm thấy khái niệm sở hữu hero, coin hay vàng trong code | | Dựng mới ở backend |

---

## 3. Các hướng đã cân nhắc
- **Ghép sao với trận:** đội 4 hero tiếp sức (giữ làm chế độ Random) và một hero chính nuôi bằng streak (chế độ chính). Chọn cả hai, học viên chọn ở màn setup.
- **Chặn cày coin:** trần coin cứng mỗi ngày bị bỏ. Chọn **giá túi cao + mỗi bài luyện tập tối đa 3 lần mỗi ngày với hệ số giảm + tối đa 5 túi mỗi ngày**.

---

## 4. Trận đấu và sao

- **Sao vĩnh viễn (★1 đến ★4)** thuộc thẻ trong rương, mọi hero mở từ túi bắt đầu ở ★1. **Sao trong trận** là hình thái đang hiển thị, bắt đầu bằng sao vĩnh viễn và tăng nhờ streak.
- **Chế độ Hero chỉ định:** streak 5, 10, 15 mỗi mốc +1★ trong trận, tối đa ★4. Hero ★2 lên ★4 ở streak 10, hero ★3 ở streak 5, hero ★4 bắt đầu ở ★4. **Streak 20 = Awakened** (Ulti đầy đủ), cố định cho mọi hero. Sai thì **mất Awakened trước**, rồi hạ 1★, **không thấp hơn sao vĩnh viễn**.
- **Chế độ Random từ rương:** giữ cơ chế đổi hero theo streak 5, 10, 15, 20 nhưng chỉ bốc trong rương (cho phép lặp hero nếu rương ít). Mỗi hero ở sao vĩnh viễn của nó, streak không nâng sao. Coin +10%. Mastery chia theo hero đã đánh.
- **Màn setup:** khi bấm bắt đầu nhiệm vụ chọn Normal/Cinematic và Random/Hero chỉ định (kèm chọn thẻ). Lobby có nút đổi phong cách. Lựa chọn được nhớ qua các bài.

---

## 5. Túi Mê

### 5.0. Khởi đầu
Học viên mới nhận **4 túi miễn phí và tự chọn trường phái cho từng túi**, được 4 hero ★1. Không tính vào giới hạn 5 túi mỗi ngày.

### 5.1. Loại túi và phạm vi
- **Túi trường phái:** luôn hiện trong shop (24 trường phái).
- **Túi Anime:** **ẩn mặc định**. Giáo viên bật từng bộ (hoặc bật hết) trong Cài đặt thì mới hiện trong shop (mục 11).
- Mỗi phạm vi có 3 loại túi:
  - **Túi thường:** hero ngẫu nhiên trong phạm vi.
  - **Túi Khám phá:** chỉ ra hero chưa có. Khi đã đủ bộ thì mờ đi với nhãn "Đã đủ bộ".
  - **Túi Nâng sao:** chỉ ra hero đã có, cộng 60 MP.
- Mọi hero đều độc bản, **không chia bậc hiếm**. Hero Legendary (10 hero) chỉ khác ở nhịp mở túi dài hơn.
- Tỉ lệ rơi hiển thị công khai trong shop.

### 5.2. Giá (theo kích cỡ nhóm, thay cho cách chia theo "độ nổi tiếng" ở bản 1)

| Nhóm có | Túi thường | Túi Khám phá | Túi Nâng sao |
|---|---|---|---|
| 5 hero trở lên | 400 | 560 | 440 |
| 3 đến 4 hero | 440 | 620 | 480 |
| 1 đến 2 hero | 500 | 700 | 550 |

Áp dụng giống nhau cho túi trường phái và túi Anime. Bỏ Combo 10.
Trường phái của tuần giảm 10% (mục 10).

### 5.3. Pity và giới hạn
- **Pity 5 túi:** nếu 5 túi thường liên tiếp trong cùng phạm vi chưa ra hero mới thì túi thứ 5 chắc chắn ra hero chưa có. Bộ đếm hiện ở shop (5 chấm). Hết hero chưa có thì pity không áp dụng.
- **Giới hạn 5 túi mỗi ngày** (reset 0h giờ Việt Nam), tính cả túi thưởng. Túi khởi đầu không tính.

---

## 6. Cảnh mở túi (đầu tư mạnh)

**Nguyên tắc:** học viên không chọn tốc độ hay chế độ, cảnh luôn là bản đầy đủ. **Không có nút bỏ qua.** Mỗi lần mở là một khoảnh khắc, và **không bao giờ có cảnh "hụt"**: hero đã có cũng được ăn mừng bằng tiến độ sao.
Tuân theo cài đặt giảm chuyển động của hệ điều hành một cách tự động (giảm rung và nháy sáng), không thêm tùy chọn trong app.

**Trình tự (khoảng 12 đến 14 giây, Legendary khoảng 20 giây)**
1. **Xé túi (tương tác):** túi rơi vào sân khấu tối có màu trường phái. Học viên **vuốt hoặc chạm giữ để xé**, càng xé càng rung, ánh sáng rò qua khe, âm thanh tăng dần và tay rung nhẹ trên Android. Không chạm thì sau 3 giây túi tự xé.
2. **Bốn nhịp fact:** mỗi nhịp là một thẻ lao vào màn hình kèm khựng hình 60ms, tia lửa và nền sáng dần.
   Nhịp 1: tác phẩm. Nhịp 2: trường phái. Nhịp 3: vũ khí hoặc Nhu thuật. Nhịp 4: tên Ulti. Mỗi nhịp cao hơn một nấc âm thanh.
3. **Lật thẻ:** khựng 300ms, chớp trắng, sóng xung kích, thẻ lật có hiệu ứng nghiêng. Hero **biểu diễn chiêu đầu tiên** (tên chiêu hiện bằng tiếng Anh) với bảng màu và VFX riêng.
4. **Tên và sao:** banner tên nhân vật, tên tác phẩm, ★ sáng lên có âm chuông.
5. **Hero đã có (thẻ trùng):** cảnh vẫn đi hết bước 3. Sau đó thanh **MP đầy lên +60** với tia sáng. Nếu vượt mốc sao thì **nghi thức lên sao**: vũ khí biến sang Form kế tiếp, dùng đúng hình thái của hero.
6. **Pity:** từ túi thứ 4 túi phát sáng vàng ("sắp có hero mới"), túi thứ 5 có cảnh riêng.
7. **Legendary:** thêm 2 nhịp, màn hình tối lại, hào quang, linh thú `critters` bay ngang, tên Ulti vang lên.
8. **Kết:** thẻ bay vào Rương, ô tương ứng trong Sưu tập sáng lên.

**Kỹ thuật:** tái dùng `pixelfx`, `cinematic-director`, `audioManager`/`game-sfx`. Nạp trước chỉ các hiệu ứng của đúng hero sắp mở, không nạp cả catalog (bài học từ lỗi lag Safari trước đây).

---

## 7. Fact

### 7.1. Công tắc ngôn ngữ (Cài đặt giáo viên)
- **Chỉ tiếng Anh**, hoặc **Song ngữ** (tiếng Anh trước, chạm để xem nghĩa Việt). Mặc định: song ngữ. Áp dụng cho cả lớp.
- Fact ngắn: tối đa khoảng 8 từ tiếng Anh. Từ vựng xuất hiện được ghi vào danh sách từ đã gặp.

### 7.2. Fact cho hero chưa mở (Sưu tập)
- 100 ô giống hệt nhau, mỗi ô ghi **tên anime hoặc manhwa**.
- Chạm vào xem **một từ gợi ý ngắn** mô tả phong cách (ví dụ "Fierce", "Swift"). Mỗi từ gợi ý phải được **dùng chung cho ít nhất 5 hero** nên không đủ để đoán ra hero. Đây cũng là một từ vựng học viên gặp.
- Không dùng silhouette thật. Dữ liệu chi tiết của hero chưa có (tên, chiêu) không được gửi xuống client.

### 7.3. Tên và vũ khí
- **Hạn chế Việt hóa.** Tên hero, tên anime/manhwa, tên chiêu và tên Ulti là tên riêng: **giữ nguyên, không dịch** ở mọi màn.
- **Rương và Sưu tập:** tên và chiêu thức hiển thị bằng tiếng Anh.
- **Cảnh mở túi (Gacha):** tên anime và tên hero giữ nguyên. Chỉ phần **mô tả và fact** (nhãn như Origin/Xuất xứ, trường phái, vũ khí, từ gợi ý) song ngữ để học viên dễ đoán khi mở, theo công tắc của giáo viên.
- Chuỗi `title` tiếng Việt cũ của hero không hiển thị ở gacha, rương và Sưu tập.
- Hero không dùng vũ khí (quyền, găng, cước pháp...) hiển thị **Nhu thuật** (bản chỉ tiếng Anh: "Martial Arts"). Danh sách loại vũ khí tính là không vũ khí do bước kiểm tra xác định.

---

## 8. Rương, Sưu tập, Mastery

- **Thẻ trong rương:** chibi, tên tiếng Anh, tác phẩm và trường phái, 4 chấm ★, thanh MP, dải 4 ô hình thái (ô chưa mở là **?**, chạm để xem trước), thống kê riêng của hero (số trận, streak cao nhất), fact.
- **Sưu tập ở Lobby:** lưới 100 ô nhóm theo 24 trường phái, tiến độ "x/n" theo kích cỡ nhóm. Gom đủ một nhóm thì nhận khung avatar riêng của trường phái đó.
- **Mastery (MP):** +1 MP cho mỗi từ đúng khi dùng hero đó (mỗi từ chỉ tính một lần mỗi ngày cho mỗi hero), +60 MP cho mỗi thẻ trùng.

| Lên sao | MP tích lũy |
|---|---|
| ★1 → ★2 | 100 |
| ★2 → ★3 | 400 |
| ★3 → ★4 | 1.000 |

- Hero đã ★4 thì thẻ trùng thành **Thẻ quà** (xem mục 10.5), hoặc đổi 80 coin.

---

## 9. Kinh tế coin

Giả định: một trận khoảng 24 câu, 2 đến 4 nhiệm vụ mỗi ngày, khoảng 10 bài luyện tập.

**Nhiệm vụ (mỗi bài):** hoàn thành +20; mỗi câu đúng +1,5; streak 5/10/15/20 thưởng +5/+10/+15/+25. Trận trung bình khoảng 63, tối đa khoảng 111.

**Luyện tập:** hệ số nhân vào toàn bộ phần thưởng trận. Lần 1 ×0,4 (khoảng 26), lần 2 ×0,25 (khoảng 16), lần 3 ×0,1 (khoảng 7). Mỗi bài tối đa 3 lần mỗi ngày, reset 0h, từ lần 4 không có coin. Không có trần coin theo ngày, nhận cho tới khi hết bài.

| Thói quen học | Coin/ngày | Túi thường (400) mỗi ngày |
|---|---|---|
| Chỉ nhiệm vụ (3 bài) | ~195 | ~0,5 (khoảng 2 ngày một túi) |
| Nhiệm vụ + 5 bài luyện tập lần 1 | ~325 | ~0,8 |
| Nhiệm vụ + cả 10 bài lần 1 | ~455 | ~1,1 |
| Nhiệm vụ + cả 10 bài đủ 3 lần | ~685 | ~1,7 |

---

## 10. Tính năng bổ sung đã duyệt

1. **Mục tiêu ngày:** đạt 50 từ đúng trong ngày được **+100 coin**. Đạt mục tiêu 7 ngày liên tiếp được **1 Túi Khám phá miễn phí** (tính vào giới hạn 5 túi mỗi ngày). *(Em tự chọn: thưởng bằng coin để không phá cân bằng kinh tế, một túi thường miễn phí mỗi ngày sẽ nhiều hơn cả thu nhập chỉ nhiệm vụ.)*
2. **Thông báo cả lớp:** khi có người mở được hero Legendary hoặc lên ★4, hiện toast cho lớp (dùng lại `SocialActivityToast`). Không báo mọi lượt mở để tránh nhiễu.
3. **Trường phái của tuần:** giáo viên ghim một trường phái trong Cài đặt, nếu không thì tự xoay vòng theo tuần. Giá túi của trường phái đó giảm 10% (làm tròn 10 coin), dùng hero trường phái đó ở chế độ Hero chỉ định thưởng thêm 10% coin.
4. **Nhiệm vụ riêng cho hero, khung avatar, danh hiệu:** mỗi hero có 3 nhiệm vụ cố định: "Streak 15 với hero này", "Awakened (streak 20) với hero này", "100 từ đúng với hero này". Hoàn thành được danh hiệu (tên hero kèm cột mốc, bằng tiếng Anh). Gom đủ nhóm trường phái được khung avatar. Danh hiệu và khung hiện trên bảng xếp hạng (`VocabLeaderboardModal`). Không thưởng coin.
5. **Gửi thẻ trùng:** áp dụng cho **Thẻ quà** (thẻ trùng của hero đã ★4). Gửi cho bạn cùng lớp: người nhận chưa có hero đó thì nhận ★1, đã có thì +60 MP. Tối đa 3 lần gửi mỗi ngày. *(Em tự chọn cách này vì thẻ trùng thường đã tự cộng MP ngay, nên chỉ phần dư ở ★4 mới còn để tặng.)*
6. **Giới hạn mở túi:** 5 túi mỗi ngày (mục 5.3).

---

## 11. Cài đặt giáo viên (trang `app/teacher/settings`)
- **Túi Anime:** công tắc chung và danh sách bật từng anime/manhwa (mặc định tắt hết).
- **Fact:** chỉ tiếng Anh hoặc song ngữ.
- **Trường phái của tuần:** ghim, hoặc để xoay vòng tự động.
- Giáo viên tắt một túi Anime khi học viên đang xem thì shop làm mới và báo "túi tạm đóng", không trừ coin.

---

## 12. Kỹ thuật (tóm tắt, chi tiết ở kế hoạch)
- Backend là nguồn sự thật cho coin, mở túi, pity, sao, MP, giới hạn ngày. Client chỉ hiển thị.
- Kết quả mở túi được **lưu ở server trước khi chiếu cảnh**, nếu học viên thoát giữa chừng thì lần sau cảnh được chiếu lại, không mất hero.
- Backend cần danh mục hero (id, trường phái, tác phẩm, legendary). Danh mục xuất từ code TypeScript thành JSON, có test chặn lệch giữa hai bên.
- Sổ coin chỉ ghi thêm, có khóa chống trừ hoặc cộng trùng.
- Reset hằng ngày lúc 0h giờ Việt Nam (UTC+7).

---

## 13. Việc còn mở, giả định, rủi ro

**Đã chốt với anh:** 4 túi khởi đầu, Awakened cố định streak 20, Sưu tập 100 ô giống nhau kèm tên anime, không chia bậc hiếm, Legendary chỉ có nhịp dài hơn, pity 5, 6 ý tưởng bổ sung, fact song ngữ có công tắc, giữ tên EN, Nhu thuật, không nút bỏ qua.

**Em đã tự quyết (anh sửa nếu khác):** mỗi từ chỉ cộng MP một lần mỗi ngày cho mỗi hero; Random không nâng sao trong trận; thẻ trùng ở ★4 thành Thẻ quà hoặc 80 coin; công tắc fact áp dụng cho cả lớp, mặc định song ngữ; Mục tiêu ngày thưởng +100 coin; bỏ Combo 10; giá theo kích cỡ nhóm; xé túi bằng vuốt hoặc chạm giữ có tự xé sau 3 giây.

**Giả định số liệu cần đo lại:** số câu mỗi trận (24), số nhiệm vụ mỗi ngày (2 đến 4), số bài luyện tập (khoảng 10), số hero mỗi nhóm (đo sơ bộ, kế hoạch có bước đo chính xác).

**Rủi ro**
- **Anh yêu cầu ô chưa mở ghi tên anime, nhưng hơn 20 anime chỉ có đúng 1 hero** (ví dụ một bộ chỉ có một nhân vật). Với những ô đó, tên anime đã đủ để biết hero là ai, dù fact không lộ thêm. Em làm đúng ý anh, anh cân nhắc nếu muốn che.
- Hero thuộc nhóm 1 đến 2 hero: túi thường gần như luôn ra cùng hero, nên thẻ trùng chắc chắn. Pity không có tác dụng.
- Tên tác phẩm và nhân vật gốc hiện to trong cảnh mở túi làm rõ hơn việc mượn IP. Nếu dự án công khai cần bản dùng biệt danh.
- Rung (vibrate) không chạy trên iOS Safari, iOS chỉ có hiệu ứng hình và âm.
- Cần đủ fact và hình thái cho cả 100 hero, hero nào thiếu sẽ làm nhịp bị trống. Có bước kiểm tra tự động.
