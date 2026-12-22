# Cinematic — nhân vật (hero) và boss đã thay đổi thế nào

Tài liệu này mô tả những gì **chỉ xảy ra ở chế độ Cinematic** của bài Dictation (Chính tả). Simple và Normal không đổi: không có cut-away, không có intro boss, nên không thêm một byte vẽ nào.

> Nguyên tắc dựng hình: mượn **tinh thần** của các cảnh "cắt cảnh" trong anime/game (đạo cụ cận cảnh → nhắm mắt → mở mắt phát sáng → trắng xoá → vào trận). Toàn bộ là pixel art gốc của dự án, vẽ từ sprite hero và boss có sẵn. Không có khung hình, logo, giọng hay nhạc của tác phẩm nào.

---

## 1. Công thức chung: "cut-away"

Một cut-away là một kịch bản gồm vài **shot** nối nhau (`cinematic-director.ts`). Trong lúc nó chạy, trận đấu phía sau **chưa bắt đầu** (đồng hồ của exchange đặt ở vô cực cho tới khi lộ ra), nên không có chi tiết nào bị đánh mất hay chạy ngầm.

| Phần | Làm gì |
|---|---|
| `sunwheel` | Bánh xe tia nắng pixel, quay chậm, tô bằng màu của hero hoặc boss |
| `prop` | Cận cảnh vũ khí, cắt từ chính sprite tư thế `attack` quanh tay và mũi vũ khí |
| `hero` | Sprite hero phóng to nearest-neighbor, mắt `closed` rồi `glow` |
| `boss` | Sprite boss thật (`drawBattleBoss`), rơi vào khung và gợn sóng |
| `marquee` | Dải chữ chạy dưới: tên chiêu hoặc tên boss/khu vực |
| `letterbox` | Hai dải đen trên dưới, vào bằng `scaleY` |
| `whiteout` | Loé trắng 250 ms che chỗ cắt về trận đấu, lộ trận ở ~45 % |

Điều chỉnh theo thiết bị (`adaptScript`): bàn phím mở thì bỏ hết cut-away; giảm chuyển động thì bánh xe đứng yên, bỏ hạt, và các hoạt hoạ tắt.

---

## 2. Nhân vật (hero): cut-away tuyệt kỹ, 1 650 ms

Áp dụng cho **100 hero**, mỗi hero một kịch bản (`ultiCutawayScript(warriorId)`). Chỉ khi hero tung tuyệt kỹ ở **mốc chuỗi 5/10/15/20** (kèm đổi chiến binh) hoặc **đòn kết liễu boss**. Các tuyệt kỹ khác vẫn dùng cut-in 0,5 s như cũ.

| Nhịp | ms | Cảnh |
|---|---|---|
| 1. Đạo cụ | 350 | Vũ khí của hero cận cảnh trong bóng tối (bánh xe tối màu `dark` của hero), trượt lên và phóng nhẹ |
| 2. Nhắm mắt | 450 | Hero đứng yên, **mắt nhắm**, phóng lớn dần |
| 3. Mở mắt | 600 | **Mắt phát sáng**, bánh xe đổi sang màu chính của hero, tên tuyệt kỹ chạy ở dải dưới, hạt bay lên |
| 4. Trắng xoá | 250 | Loé trắng, trận lộ ra ở đỉnh loé; tuyệt kỹ bắt đầu |

Cả 3 nhịp đầu có **letterbox**. Khi trận lộ ra, một lớp màu của hero phủ lên đấu trường (`ultiTint`).

**Cái gì khiến mỗi hero khác nhau**
- Vũ khí (`WARRIOR_WEAPON`) → nhịp 1 khác (kiếm, lưỡi hái, kunai, găng...).
- Bảng màu `[dark, main, hot]` của riêng hero (`HERO_PALETTE`) → bánh xe và màu đổi ở nhịp 3.
- Tên tuyệt kỹ từ `HERO_IDENTITY[hero].ulti.name`.
- Test bảo đảm hai hero cùng kiểu dàn dựng (staging) không bao giờ ra hai kịch bản giống hệt nhau.

**Biến thể "bành trướng lãnh địa" (K2, 6 hero)**
Hero thuộc kiểu dàn dựng K2 (domain) **không** dùng bánh xe ở nhịp 3: cả màn hình bị nhuộm bằng màu hero (`tintFade`), như thể không gian bị thay. Phần còn lại của kịch bản giữ nguyên để nhịp quen thuộc.

**Với học viên**
- Enter hoặc chạm bỏ cut-away: nhảy thẳng tới nhịp trắng xoá. Enter lần hai mới bỏ cả trận (một Enter không "ăn" hai lần).
- Từ đang hiển thị được giữ tới hết cut-away và trận.
- Tab bị ẩn giữa chừng: timer an toàn (`kịch bản + 1,2 s`) tự đóng cut-away, bài không bị kẹt.

---

## 3. Boss

> **Đã gỡ (22/12/2026):** intro boss (3.1) và cut-away giai đoạn hai không còn trong game. Cut-in tuyệt kỹ của hero giữ nguyên. Phần dưới chỉ để tham khảo.

### 3.1 Intro boss — tối đa 2 400 ms, lần đầu mỗi ngày

`bossIntroScript(bossId)` cho cả 8 boss. Mỗi boss dùng màu riêng của nó.

| Nhịp | ms | Cảnh |
|---|---|---|
| 1 | 650 | Nền chuyển dần sang màu boss (`tintFade`), dải chữ ghi **tên khu vực** |
| 2 | 800 | **Boss rơi vào khung** bằng sprite thật, gợn sóng |
| 3 | 700 | Boss đứng yên, dải chữ ghi **tên boss** |
| 4 | 250 | Trắng xoá, chuyển vào bài |

Quy tắc:
- Mỗi boss chỉ phát **một lần mỗi ngày** (`me_boss_intro_seen`, dạng `{ bossId: 'YYYY-MM-DD' }`). Bộ nhớ hỏng hoặc bị chặn thì coi như đã xem, không cản bài.
- Học viên **gõ được ngay** trong lúc intro; đồng hồ đua bị giữ (`'cutaway'`) nên không bị tính thời gian xem.
- Chạm để bỏ qua. Bàn phím mở hoặc rời Cinematic thì tắt ngay.

### 3.2 Giai đoạn hai — 800 ms

Khi boss bước vào giai đoạn hai (cùng thời điểm đấu trường hiện hiệu ứng giai đoạn hai), một cut-away ngắn: bánh xe quay nhanh theo màu boss, sprite boss gợn sóng, letterbox, rồi trắng xoá. Đồng hồ đua cũng bị giữ trong 0,8 s. Âm báo cũ của giai đoạn hai được thay bằng stinger riêng.

### 3.3 Âm thanh

`playCinematicStinger('intro' | 'ulti' | 'phase2')` trong `lib/audio.ts`: bước thăng cho intro và tuyệt kỹ (kèm tiếng xì), hai nhịp trầm cho giai đoạn hai. Dùng chung nút tắt tiếng và cơ chế hạ nhạc khi đang đọc từ của game.

---

## 4. Mượt: hợp đồng hiệu năng

| Cam kết | Cách giữ |
|---|---|
| Chỉ `transform` và `opacity` | Toàn bộ hoạt hoạ trong `CinematicCutaway.module.css` |
| Không vẽ nặng trong lúc chạy | Bitmap vẽ một lần (`prepareCutawayArt`, cache theo hero và dạng); sau đó chỉ di chuyển |
| Không phụ thuộc rAF | Shot chạy bằng timer, nên tab ẩn không làm kẹt |
| Máy yếu | Frame guard: p95 > 33 ms hoặc > 3 frame > 50 ms trong một exchange thì Cinematic tự lùi về Normal cho phiên (giữ lựa chọn đã lưu), có thông báo |
| Ngân sách | Cut-away không gọi worker pixelfx (`costMs = 0`); test chặn mọi shot vượt `ULTI_PEAK_BUDGET_MS` |
| Thời gian thêm | Chỉ tuyệt kỹ làm chậm từ kế tiếp; test chặn tổng thời gian thêm > 10 % bài mẫu |

Số đo xem `doc/BAO_CAO_BATTLE_MODES.md`.

---

## 5. Chưa làm (nói thẳng)

- **Parallax 2–3 lớp nền theo từng boss**: cần vẽ thêm nền cho 8 boss; đấu trường hiện chỉ có một canvas nền. Để dành.
- **Hạt trong cut-away** là điểm pixel CSS bay lên, không phải sprite pixelfx: pixelfx chạy trong worker nên không dịch được bằng `transform`. Trận đấu thật vẫn dùng pixelfx như cũ.
- **Demo telegraph** (`drawTelegraph`) trong intro: bỏ, boss rơi vào bằng sprite thật thay thế.
