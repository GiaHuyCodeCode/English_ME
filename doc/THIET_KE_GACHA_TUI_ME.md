# Thiết kế: Gacha "Túi Mê", Rương Hero, Sao & Mastery

> **Trạng thái:** bản nháp chờ anh duyệt. Chưa có dòng code nào được viết.
> **Phạm vi:** `ENGLISHTRACKER_NEXTJS` (trận đấu, Lobby, shop) và `ENGLISHTRACKER_BACKEND` (Java/Maven: sổ coin, rương, mở túi).
> **Nguồn:** hội đồng brainstorm với anh, kết hợp đọc code hiện tại. Mục "Việc còn mở" ở cuối liệt kê những chỗ chưa chốt.

---

## 1. Ý định

Biến việc học thành vòng lặp nuôi hero: **học (nhiệm vụ, luyện tập) → coin → mở túi → có hero → dùng hero trong trận → học thêm để hero lên sao**.

Hiện tại hero trong trận là ngẫu nhiên, học viên không sở hữu gì. Mục tiêu là cho học viên một bộ sưu tập của riêng mình và lý do quay lại mỗi ngày, mà không biến nó thành cờ bạc.

### Mục tiêu
- Học viên **sở hữu** hero, và chỉ dùng hero mình có trong trận.
- Luyện tập thêm thì mở được nhiều túi hơn, chỉ làm nhiệm vụ vẫn mở được túi chậm hơn.
- Cảnh mở túi vừa là phần thưởng vừa là bài học từ vựng (fact song ngữ).
- Dùng lại tối đa tài nguyên có sẵn: 100 hero, 4 hình thái vũ khí, linh thú `critters`, `hero-identity`.

### Không làm (non-goals)
- Không dùng tiền thật.
- Không đụng vào chiêu thức, ulti, boss, VFX của trận đấu ngoài những gì mô tả ở mục 4.
- Không Việt hóa tên hero, giữ tên tiếng Anh.

### Điều không được xảy ra (anti-goals)
- Hero nào mạnh hơn hẳn hero khác chỉ vì mua được (sao chỉ đổi hình thái và nội dung hiển thị, chiêu cơ bản giữ nguyên).
- Học viên cày một bài lặp lại để lấy coin.
- Học viên sửa được kết quả quay hay số coin từ phía trình duyệt.

---

## 2. Hiện trạng code (đã kiểm tra)

| Điều tìm thấy | Ở đâu | Ý nghĩa với thiết kế |
|---|---|---|
| "Form" hiện là **đổi hero**: streak 5, 10, 15, 20 chuyển sang Form 1 đến 4, mỗi Form là một hero khác | `vocabulary-blocks/combat-engine.ts` (`HERO_FORM_MILESTONES`, `advanceHeroTransform`) | Cơ chế đổi hero sẽ thành **chế độ Random**. Chế độ nuôi 1 hero là phần mới |
| Mỗi trận bốc 5 hero: 4 hero thường và 1 hero legendary (10 hero legendary) | `rollMatchWarriors`, `LEGENDARY_WARRIORS` | Random sẽ bốc trong rương thay vì toàn bộ 100 hero |
| Sai thì hạ 1 Form và bốc hero mới | `rerollFreshWarrior` trong `lib/warrior-deck.ts` | Chế độ nuôi 1 hero thay bằng hạ ★ có sàn |
| Lịch sử hero đã gặp lưu ở `localStorage` | `warrior-deck.ts` | Thay bằng dữ liệu rương trên server |
| Renderer đã có 5 bậc hình ảnh theo `form` (0 đến 4) | `lib/hero-chibi.ts` | Tái dùng cho hình thái theo sao |
| Blueprint vũ khí từng hero có `form3Variant` và `form4Companion` (linh thú) | `lib/weapon-forge.ts` | Hình thái Form 3 và 4 gần như có sẵn, cần kiểm tra đủ 100 hero |
| Mỗi hero có nguồn tác phẩm, nhân vật, tên chiêu, tên ulti | `vocabulary-blocks/hero-identity/*.ts` | Nguồn dữ liệu cho fact trong cảnh mở túi |
| Em chưa tìm thấy khái niệm sở hữu hero, coin hay vàng trong code | tìm trong `lib/local-store.ts` và theo tên | Cần dựng mới cả phía server |

---

## 3. Các hướng đã cân nhắc

### 3.1. Cách ghép sao với trận
| Hướng | Mô tả | Kết quả |
|---|---|---|
| Đội 4 hero tiếp sức (giữ đổi hero theo streak) | Sao quyết định hình thái hiển thị | Giữ làm chế độ Random |
| **Một hero chính nuôi bằng streak** | Hero biến hình qua ★ theo streak, sao vĩnh viễn là sàn | **Chọn làm chế độ chính** |
| Hai chế độ cùng tồn tại | Học viên chọn ở màn setup, nhớ lựa chọn | **Chọn** |

### 3.2. Chặn cày coin
| Hướng | Kết quả |
|---|---|
| Trần coin cứng mỗi ngày | Không chọn |
| **Giá túi cao, mỗi bài luyện tập tối đa 3 lần mỗi ngày với hệ số giảm** | **Chọn** |

---

## 4. Trận đấu và sao

### 4.1. Hai loại sao
- **Sao vĩnh viễn (★1 đến ★4):** thuộc về thẻ trong rương. Mọi hero mở từ túi bắt đầu ở ★1. Tăng nhờ Mastery (mục 6).
- **Sao trong trận:** hình thái hero đang hiển thị trong một trận. Bắt đầu bằng sao vĩnh viễn, tăng nhờ streak, tối đa ★4.

### 4.2. Chế độ **Hero chỉ định** (nuôi 1 hero)
- Trận bắt đầu ở sao vĩnh viễn của hero.
- Streak đúng liên tiếp 5, 10, 15 đẩy sao trong trận lên mỗi lần +1, cho tới ★4.
  - Hero ★1: ★2 ở streak 5, ★3 ở 10, ★4 ở 15.
  - Hero ★2: ★3 ở streak 5, ★4 ở 10. Hero ★3: ★4 ở streak 5. Hero ★4: bắt đầu ở ★4.
- **Streak 20** mở hình thái thưởng thêm: Ulti đầy đủ ("Awakened"). Mốc này **cố định ở streak 20 cho mọi hero**, kể cả hero ★4.
- Trả lời sai: nếu đang có Awakened thì **mất Awakened trước**, sau đó mới hạ sao trong trận 1 bậc, **không thấp hơn sao vĩnh viễn** của hero. Ví dụ hero ★2 chỉ tụt về ★2, không về ★1.
- Hình thái hiển thị dùng đúng hạ tầng `form` đã có ở mục 2. ★n ứng với Form n (viền hào quang, giáp vai, biến thể vũ khí, linh thú).

### 4.3. Chế độ **Random từ rương** (đổi hero)
- Giữ cơ chế đổi hero theo streak 5, 10, 15, 20 như hiện tại, nhưng chỉ bốc trong hero đã sở hữu.
- Mỗi hero hiển thị ở sao vĩnh viễn của nó, streak không nâng sao trong trận (mỗi hero chỉ xuất hiện ngắn).
- Rương ít hơn 5 hero thì cho phép lặp lại hero.
- Coin thưởng cao hơn nhẹ (+10%) vì phải xoay nhiều hero. Mastery chia theo hero đã đánh.

### 4.4. Màn setup và nút ở Lobby
- Khi bấm bắt đầu nhiệm vụ: màn setup chọn **Normal / Cinematic** và **Random / Hero chỉ định** (kèm chọn thẻ hero trong rương).
- Lobby có nút đổi phong cách chơi. Lựa chọn được nhớ cho các bài sau, học viên không phải chọn lại mỗi lần.

---

## 5. Túi Mê (gacha)

### 5.0. Khởi đầu
Học viên mới được tặng **4 túi miễn phí và tự chọn trường phái cho từng túi**, nhận 4 hero khởi đầu (đều ★1).

### 5.1. Loại túi
- **Túi thường:** chọn theo trường phái hoặc anime, ra hero ngẫu nhiên trong trường phái đó.
- **Túi Khám phá:** chỉ ra hero **chưa có**.
- **Túi Nâng sao:** chỉ ra hero **đã có** (cộng 60 MP, mục 6).
- Combo 10 túi giảm 10%.
- Mỗi trường phái khoảng 6 hero (16 trường phái, chưa đếm chính xác). Hiện tỉ lệ rơi công khai. Mọi hero đều độc bản và là nhân vật mạnh trong anime của mình, **không chia bậc hiếm**. Hero gắn nhãn Legendary (10 hero) chỉ khác ở **nhịp mở túi dài hơn**.

### 5.2. Giá

| Bậc | Đặc điểm trường phái | Túi thường | Túi Khám phá | Túi Nâng sao |
|---|---|---|---|---|
| I | Phổ thông, pool lớn, không legendary | 400 | 560 | 440 |
| II | Pool vừa, có hero nổi tiếng | 440 | 620 | 480 |
| III | Có hero legendary hoặc pool nhỏ | 500 | 700 | 550 |

Cách gán trường phái vào bậc em sẽ làm khi có dữ liệu `hero-schools.ts`.

### 5.3. Cảnh mở túi (5 nhịp, kiểu FIFA Online)
1. **Tác phẩm gốc** (`source.work`).
2. **Trường phái** (`school`).
3. **Vũ khí độc bản**.
4. **Tên Ulti** (`ulti.name`).
5. **Lật thẻ:** tên nhân vật, ★, độ hiếm.

- Mọi fact hiển thị **song ngữ: tiếng Anh trước, chạm xem nghĩa Việt**.
- Có nút bỏ qua. Hero Legendary có nhịp mở dài hơn và hiệu ứng nổi bật, hero khác lật nhanh khoảng 1,5 giây.
- Từ vựng xuất hiện trong cảnh được ghi vào danh sách từ đã gặp.
- Hiệu ứng dùng lại `pixelfx`, nạp khi mở túi để không làm nặng Lobby.
- Tùy chọn: học viên đoán tên nhân vật trước nhịp cuối, đoán đúng thì thưởng nhỏ.

---

## 6. Rương hero và Mastery

### 6.1. Thẻ trong rương
Mỗi thẻ có: chibi, tên tiếng Anh, tác phẩm hoặc trường phái, ★ (4 chấm), thanh MP, dải 4 ô hình thái (ô chưa mở là bóng **?**, chạm để xem trước), thống kê riêng (số trận, streak cao nhất), fact song ngữ.

### 6.2. Phần Sưu tập ở Lobby
- Lưới 100 ô nhóm theo 16 trường phái, tiến độ dạng "x/6" cho mỗi nhóm.
- Ô chưa có: **100 ô giống hệt nhau** (dấu **?**), mỗi ô kèm tên anime hoặc manhwa của thẻ. Chạm vào xem một fact tiếng Anh gợi ý nhưng **không đủ để đoán ra hero chỉ bằng một lần đọc**. Không dùng silhouette thật. Hero đã có: đủ màu kèm ★.
- Gom đủ một trường phái thì nhận thưởng (khung avatar hoặc danh hiệu).

### 6.3. Mastery (điểm MP)
- **+1 MP** cho mỗi từ trả lời đúng khi dùng hero đó, **mỗi từ chỉ tính một lần mỗi ngày cho mỗi hero**.
- **+60 MP** cho mỗi thẻ trùng của hero đó.

| Lên sao | MP tích lũy |
|---|---|
| ★1 → ★2 | 100 |
| ★2 → ★3 | 400 |
| ★3 → ★4 | 1.000 |

- Khi hero đã ★4, thẻ trùng đổi thành khoảng 80 coin.
- Chế độ Hero chỉ định gom MP vào một hero, nên lên sao nhanh hơn chế độ Random.

---

## 7. Kinh tế coin

Giả định: mỗi trận khoảng 24 câu; mỗi ngày 2 đến 4 nhiệm vụ; khoảng 10 bài luyện tập.

### 7.1. Nhiệm vụ (mỗi bài)
| Khoản | Coin |
|---|---|
| Hoàn thành bài | +20 |
| Mỗi câu đúng | +1,5 |
| Streak 5 / 10 / 15 / 20 | +5 / +10 / +15 / +25 |
| Trận trung bình | ~63 |
| Trận tối đa | ~111 |

### 7.2. Luyện tập (hệ số nhân vào toàn bộ phần thưởng)
Tối đa 3 lần mỗi bài mỗi ngày, reset hằng ngày. Từ lần 4 trở đi không có coin. Không có trần coin theo ngày, nhận được cho tới khi hết bài.

| Lần trong ngày | Hệ số | Trung bình | Tối đa |
|---|---|---|---|
| Lần 1 | ×0,4 | 26 | 44 |
| Lần 2 | ×0,25 | 16 | 28 |
| Lần 3 | ×0,1 | 7 | 11 |
| Tổng một bài/ngày | | 49 | 83 |

### 7.3. Tốc độ mở túi thường bậc I (400 coin)

| Thói quen học | Coin/ngày | Số túi/ngày |
|---|---|---|
| Chỉ nhiệm vụ (3 bài) | ~195 | ~0,5 (khoảng 2 ngày một túi) |
| Nhiệm vụ + 5 bài luyện tập lần 1 | ~325 | ~0,8 |
| Nhiệm vụ + cả 10 bài lần 1 | ~455 | ~1,1 |
| Nhiệm vụ + cả 10 bài đủ 3 lần | ~685 | ~1,7 |

Luyện tập càng nhiều thì mở được càng nhiều túi, đúng định hướng. Làm hết mọi thứ khoảng 33 trận mỗi ngày, nên thực tế tự giới hạn bằng thời gian.

---

## 8. Kỹ thuật (hướng, chưa phải kế hoạch)

- **Server là nguồn sự thật:** lượt mở túi, pity, sổ coin, sao, MP đều tính ở backend. Client chỉ hiển thị. Nếu client tự tính thì học viên sửa được.
- **Dữ liệu cần có:** hero sở hữu (người dùng, hero, ★, MP, số thẻ), sổ coin chỉ ghi thêm (mỗi dòng có lý do và mã giao dịch chống trừ trùng), số lần luyện tập của từng bài theo ngày, lượt mở túi.
- **Reset hằng ngày:** em tạm lấy múi giờ Việt Nam (UTC+7), cần xác nhận.
- **Tùy chọn người chơi** (Normal/Cinematic, Random/Chỉ định, hero đã chọn) lưu cùng hồ sơ để giữ qua thiết bị.
- **Hiệu năng Lobby:** phần Sưu tập vẽ 100 sprite nên cần cache và chỉ vẽ ô đang xem (doc cũ đã cảnh báo giật khi render 100 thumbnail).
- **Phần cần sửa phía trận:** `DictationBlock.tsx`, `VocabularyScene.tsx`, `combat-engine.ts`, `lib/warrior-deck.ts`.

---

## 9. Ý tưởng bổ sung (chưa chốt, để sau)
- Vé túi hằng ngày khi đạt số từ đúng, chuỗi 7 ngày liên tiếp thưởng túi lớn.
- Thông báo cả lớp khi có người mở được hero hiếm (dùng lại `SocialActivityToast.tsx`).
- Trường phái của tuần có tỉ lệ rơi và coin thưởng cao hơn.
- Nhiệm vụ riêng cho từng hero, khung avatar và danh hiệu, hiện trên bảng xếp hạng.
- Gửi thẻ trùng cho bạn cùng lớp.
- Giới hạn mở tối đa khoảng 5 túi mỗi ngày nếu cày quá đà.

---

## 10. Việc còn mở

**Đã chốt với anh**
- Khởi đầu: 4 túi miễn phí, tự chọn trường phái cho từng túi (mục 5.0).
- Awakened cố định ở streak 20, sai thì mất Awakened trước (mục 4.2).
- Sưu tập: 100 ô giống nhau, ghi tên anime hoặc manhwa và một fact không lộ hero (mục 6.2).
- Không chia bậc hiếm, hero Legendary chỉ có nhịp mở túi dài hơn (mục 5).

- Pity: sau **5 túi** liên tiếp (túi thường) mà không ra hero mới thì túi thứ 5 chắc chắn ra hero chưa có.

**Cần anh trả lời**
Không còn câu hỏi mở nào về thiết kế. Các mục "Em đã tự quyết" bên dưới anh có thể sửa khi duyệt.

**Em đã tự quyết (anh sửa nếu khác)**
- Mỗi từ chỉ cộng MP một lần mỗi ngày cho mỗi hero.
- Chế độ Random: mỗi hero ở sao vĩnh viễn, streak không nâng sao trong trận, coin +10%.
- Thẻ trùng ở ★4 đổi thành khoảng 80 coin.
- Reset lúc 0h theo giờ Việt Nam.
- Danh sách bậc giá theo trường phái sẽ gán lại khi đối chiếu `hero-schools.ts`.

**Giả định số liệu cần đo lại**
- Số câu mỗi trận (24 hay hơn), số nhiệm vụ mỗi ngày (2 đến 4), số bài luyện tập (khoảng 10), số hero từng trường phái (khoảng 6, chưa đếm).

**Rủi ro**
- Tên tác phẩm và nhân vật gốc hiện to trong cảnh mở túi làm rõ hơn việc mượn IP. Nếu dự án công khai, cần bản dùng biệt danh thay tên gốc.
- 100 hero cần đủ fact song ngữ cho 5 nhịp, hero nào thiếu dữ liệu vũ khí sẽ làm nhịp bị trống. Cần kiểm tra trước khi làm.
