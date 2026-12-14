# Brainstorm: để học viên đắm chìm vào thế giới Mê English

> Đây là tập ý tưởng và phân tích, **chưa làm cái nào**. Phần "Bằng chứng trong code" là sự thật đã đọc; phần còn lại là đề xuất của em. Em **chưa có số liệu người dùng thật** (không thấy analytics trong repo), nên mọi nhận định về hành vi học viên là suy luận từ cách game được dựng, cần kiểm chứng.
>
> Anh đã cho phép đổi cơ chế hiện có, nên mỗi ý tưởng dưới đây ghi rõ **được gì, mất gì**, và khi nó phá một ràng buộc cũ thì nói thẳng.

## 0. Tóm tắt trong 1 phút

Học viên bỏ qua thẻ boss, hào quang, danh hiệu vì **các phần thưởng đó không có "nhà"**: chúng chỉ hiện một lần ở cuối trận, nằm trong một khung dày chữ, rồi biến mất. Ra khỏi trận, không chỗ nào trong game (sảnh, bảng xếp hạng, hồ sơ) cho thấy chúng tồn tại. Nên với học viên, "xong bài là xong".

Ba hướng đề xuất, theo thứ tự nên làm:

1. **Cho phần thưởng một nơi để sống:** Phòng Trưng Bày trong sảnh, lưu trên máy chủ, hiện cả ở bảng xếp hạng.
2. **Biến việc học thật thành thứ sưu tầm:** mỗi từ vựng là một thẻ, lên sao theo lịch ôn 1–3–7–14–30 có sẵn.
3. **Cho lý do quay lại ngày mai:** boss tuần của cả lớp, chuỗi ngày không phạt.

Phần còn lại (cinematic nhận thưởng, chiến binh có vai trò, nhiệm vụ do giáo viên đặt) là lớp bổ trợ.

---

## 1. Chẩn đoán: vì sao học viên không để ý đến phần thưởng

Bằng chứng trong code:

| # | Phát hiện | Nơi thấy | Hệ quả |
|---|---|---|---|
| 1 | **Thẻ boss, hào quang, danh hiệu, trí nhớ của boss đều lưu trong `localStorage` của trình duyệt** (`et_battle_loot_v1`, `et_battle_memory_v1`), ghi chú "this device only". | `battle-flavor.ts`, `battle-extras.ts` | Đổi điện thoại, xóa dữ liệu trình duyệt, hoặc học trên hai máy là mất sạch. Học viên học nhanh sẽ ngộ ra "đầu tư vào đây không bền", nên không đầu tư. Giáo viên và bạn bè cũng không thấy. |
| 2 | **Chỗ duy nhất thấy thẻ và loot là màn kết quả cuối trận**, nằm sau điểm, hạng, danh hiệu trong cùng một thẻ cuộn dài. | `DictationBlock.tsx` (khối `isFinished`) | Đó là lúc học viên mệt và muốn bấm "nộp bài". Phần thưởng thành chữ nhỏ cuối trang. |
| 3 | **Bộ thẻ chỉ là 8 chip chữ** ("Ainz", "Akainu"…) hoặc dấu `?`, không có hình, không có câu chuyện, không có hiệu ứng nhận. | khung "Bộ thẻ boss" | Thẻ không "đáng sở hữu". Boss có tranh pixel đẹp (`boss-art.ts` hơn 1.400 dòng), nhưng thẻ không dùng tranh đó. |
| 4 | **Hào quang chỉ tô màu quanh nhân vật trong trận** (`getAura` chỉ được dùng ở `DictationBlock` và `TestBlock`). | grep `getAura` | Không ai khác thấy, kể cả chính học viên khi ở sảnh. Phần thưởng không "mặc" ra ngoài. |
| 5 | **Sảnh có 6 trạm nhưng không có trạm nào cho bộ sưu tập.** Không thấy chuỗi ngày học nào trong sảnh. | `QuestLobby.tsx` | Không có mục tiêu dài hạn nhìn thấy được. Mỗi trận đứng riêng, không cộng dồn thành "hành trình". |
| 6 | **Từ vựng và game tách rời.** Boss "nhớ" từ em hay sai chỉ để nói thoại; điểm yếu là từ dài nhất; parry cứ 4 từ một lần. Việc học thật (ôn 1–3–7–14–30) không đổi gì trong thế giới game. | `battle-flavor.ts`, `battle-extras.ts` | Học viên cảm thấy game là lớp sơn bên ngoài bài tập. |
| 7 | Bot mô phỏng cho thấy học viên **trung bình khó mở khóa phần thưởng** nếu không có pity timer (đã làm), và người yếu thì gần như không bao giờ. | `scripts/battle-sim.mjs` | Phần thưởng chỉ dành cho người đã giỏi, nên đúng nhóm cần động lực lại bị loại. |

**Kết luận chẩn đoán:** vấn đề không phải thiếu tính năng, mà là **phần thưởng không có chỗ ở, không có trọng lượng, và không gắn với việc học thật**.

---

## 2. Nguyên tắc dẫn đường

Rút từ `PRODUCT.md` và từ bài của Lauren Tan:

1. **Phần thưởng phải được nhìn thấy ngoài trận.** Nếu chỉ có trong trận thì nó là hiệu ứng, không phải sở hữu.
2. **Sở hữu phải bền.** Lưu trên máy chủ theo học viên, không theo thiết bị.
3. **Thưởng cho việc học thật, không thưởng cho việc có mặt.** Gắn với từ khó, từ ôn lại, từ lên mốc SR.
4. **Không phạt vì vắng.** Lớp 4 người, có giáo viên kèm; mất chuỗi gây nản, không gây quyết tâm (`PRODUCT.md`: gamification "tiết chế").
5. **Không đụng công thức điểm bài tập** (`PRODUCT.md`: giữ nguyên điểm, `attempts`, SRS 5 giai đoạn). Mọi thưởng mới là lớp trình bày và sưu tầm, không đổi điểm số.
6. **Khung chiến đấu được phép phong phú**, UI ngoài chiến đấu thì tiết chế. Mọi hiệu ứng nhận thưởng phải bỏ qua được và tôn trọng `prefers-reduced-motion`.
7. **Kiểm cân bằng bằng bot trước khi tung.** Bot `battle-sim.mjs` đã có, mở rộng được.

---

## 3. Các ý tưởng

Mỗi ý có: mô tả, dựa trên gì đã có, **ưu**, **nhược**, công sức (S nhỏ / M vừa / L lớn), và ghi chú ràng buộc.

### Nhóm A: Cho phần thưởng một nơi để sống

#### A1. Phòng Trưng Bày (trạm thứ 7 của sảnh)

Thêm một trạm vào `QuestLobby`: bấm vào thấy **album 8 thẻ boss** (dùng tranh pixel thật của boss), các hào quang đã có, danh hiệu, và boss ẩn bị khóa với hình bóng đen.

- **Dựa trên:** `QuestLobby` đã có cơ chế trạm; `boss-art.ts` đã có tranh boss; dữ liệu thẻ và loot đã có sẵn.
- **Ưu:** giải quyết thẳng chẩn đoán #2, #3, #5. Học viên có chỗ để "ngắm" và có mục tiêu hiển thị (7/8 thẻ).
- **Nhược:** thêm một trạm có thể làm sảnh đông; cần giữ bản đồ mobile không rối.
- **Công sức:** M (giao diện), vì dữ liệu đã có. Nếu làm kèm A2 thì thêm phần máy chủ.
- **Ràng buộc:** nhãn chính phải rõ việc ("Bộ sưu tập"), tên đẹp chỉ là phụ đề (theo quy ước ở `BRAINSTORM_VU_TRU_NHA_ME.md`).

#### A2. Lưu bộ sưu tập trên máy chủ theo học viên

Chuyển `loot`, `memory.cards`, `memory.pity`, danh hiệu từ `localStorage` sang bản ghi theo học viên trên backend, `localStorage` giữ làm bộ nhớ đệm khi ngoại tuyến.

- **Ưu:** sở hữu bền qua thiết bị; giáo viên và bảng xếp hạng thấy được (mở đường cho A3, E1, G1). Đây là điều kiện để mọi thứ còn lại có ý nghĩa.
- **Nhược:** cần API mới, migration, xử lý xung đột giữa hai thiết bị; dữ liệu cũ trên máy học viên phải được gộp một lần. Em **chưa kiểm tra schema backend**, nên chưa ước được công sức chính xác.
- **Công sức:** M–L.
- **Rủi ro:** học viên đã có thẻ trên máy cũ; phải có bước nhập dữ liệu cũ, không để họ mất.

#### A3. Hào quang và thẻ "mặc" ra ngoài trận

Hào quang đang trang bị hiện ở: hồ sơ trong sảnh, avatar heo ở bảng xếp hạng (đã có huy chương và hào quang Top 3, nên khung có sẵn), và danh sách lớp.

- **Ưu:** biến phần thưởng thành **địa vị trong lớp 4 người**, thứ động lực mạnh nhất với nhóm nhỏ. Học viên thấy bạn đeo hào quang huyền thoại sẽ muốn có.
- **Nhược:** tạo so sánh; học viên yếu có thể thấy mình bị bỏ lại. Cần có đường kiếm hào quang cho người chơi đều (pity timer đã giúp một phần).
- **Công sức:** S–M (sau A2).

---

### Nhóm B: Khoảnh khắc nhận thưởng phải đáng nhớ

#### B1. Tách màn kết quả thành hai nhịp

Hiện tại một thẻ dài chứa: hoàn thành, điểm, hạng, danh hiệu, thẻ, loot, thống kê lớp. Đề xuất:

1. **Nhịp 1 (ngắn):** điểm nghe chép và hạng, một nút "Mở phần thưởng".
2. **Nhịp 2 (có hiệu ứng):** lần lượt lật thẻ boss, mở rương hào quang, hiện danh hiệu, mỗi bước bấm được để bỏ qua.

- **Ưu:** học viên không còn cuộn qua phần thưởng; "mở quà" là một hành động chủ động, có cảm giác sự kiện. Rẻ vì tài nguyên pixel và hiệu ứng có sẵn.
- **Nhược:** thêm một bước nữa trước khi nộp bài, có thể gây bực với học viên chỉ muốn xong. Cần nút "Bỏ qua" luôn thấy và nhớ lựa chọn.
- **Công sức:** M.
- **Ràng buộc:** `prefers-reduced-motion` thì hiện thẳng kết quả, không lật.

#### B2. Thẻ boss có tranh, câu chuyện và khung độ hiếm

Mỗi thẻ có: tranh boss pixel, tên, khu vực (đã có trường `area` và `armor` trong `boss-stages.ts`), một câu thoại đặc trưng (đã có `BOSS_VOICES`), và số lần đã thắng. Lore mở khóa dần theo số lần thắng.

- **Ưu:** biến tài nguyên đã có thành giá trị sở hữu; không cần vẽ mới. Lore mở dần cho lý do thắng lại cùng một boss.
- **Nhược:** phải viết lore cho 8 boss (nội dung, không phải code); tên boss hiện lấy cảm hứng từ nhân vật anime nổi tiếng, nên kiểm tra rủi ro bản quyền trước khi làm thẻ đẹp rồi quảng bá.
- **Công sức:** M.

#### B3. Âm thanh và rung riêng cho khoảnh khắc nhận thưởng

`audioManager` và `vibrate` đã có. Thêm tiếng "ting" theo độ hiếm, rung nhẹ khi lật thẻ hiếm.

- **Ưu:** rất rẻ, tác động cảm giác lớn. **Nhược:** nhiều học viên học trong lớp hoặc buổi tối, âm thanh phải tắt được (đã có nút tắt tiếng).
- **Công sức:** S.

---

### Nhóm C: Cho lý do quay lại ngày mai

#### C1. Chuỗi ngày học, không phạt

Chuỗi ngày hiện **không thấy** trong sảnh. Đề xuất: hiện "ngọn lửa" nhỏ ở sảnh; mỗi tuần có **2 ngày nghỉ miễn phí** (không đứt chuỗi); đứt chuỗi thì tính "chuỗi tốt nhất" chứ không về 0 trắng xóa.

- **Ưu:** thói quen hằng ngày là thứ quan trọng nhất với học từ vựng; ngày nghỉ miễn phí tránh được cái bẫy "mất chuỗi nên bỏ luôn".
- **Nhược:** chuỗi ngày vẫn là cơ chế gây áp lực với một số học viên; `PRODUCT.md` đã cảnh báo. Cần theo dõi phản hồi từ giáo viên.
- **Công sức:** S–M (cần ngày học trên máy chủ, tức sau A2).

#### C2. Boss tuần của cả lớp

Mỗi tuần có một boss lớn, **HP = tổng số từ cả lớp cần ôn**. Mỗi từ gõ đúng của bất kỳ học viên nào trừ HP. Cuối tuần, nếu cả lớp hạ được boss thì cả bốn người cùng nhận một thẻ hoặc hào quang riêng của tuần đó.

- **Ưu:** biến việc "xong bài" của từng người thành **đóng góp cho nhóm**, đúng quy mô lớp 4 người và có giáo viên. Cho lý do mở app đúng lúc bạn bè đang chơi. Đây là thứ mà bảng xếp hạng cạnh tranh không làm được.
- **Nhược:** áp lực xã hội lên người chậm ("tại bạn mà cả lớp không thắng"); cần thiết kế để **không** nêu tên người đóng góp ít. Cần máy chủ (sau A2). Tuần lớp ít người học thì boss thua mãi, nên HP phải co giãn theo số người đang hoạt động.
- **Công sức:** L.

#### C3. Sự kiện theo ngày/tuần do giáo viên đặt

Giáo viên gắn nhãn cho bài tập: "Tuần Thể thao" thì boss tuần có chủ đề đó, thẻ giới hạn thời gian ra đời.

- **Ưu:** nối công việc của giáo viên vào thế giới game, giáo viên có công cụ động viên thật. **Nhược:** thêm việc cho giáo viên; chỉ nên làm nếu giáo viên muốn.
- **Công sức:** M (sau C2).

---

### Nhóm D: Học thật và game phải là một

Đây là nhóm có giá trị học thuật cao nhất, và nên làm sớm.

#### D1. Mỗi từ vựng là một thẻ, lên sao theo lịch ôn

Mỗi từ trong kho (`vocab_cards`) là một thẻ trong "Từ điển Nhà Mê". Số sao = giai đoạn SR của từ (mốc 1, 3, 7, 14, 30 ngày = 1 đến 5 sao). Từ đạt 5 sao thì "thuần hóa" thành một thẻ vàng.

- **Dựa trên:** hệ SR 5 giai đoạn đã có sẵn trong `vocab_cards` và bảng tiến độ.
- **Ưu:** học viên **nhìn thấy** việc học tích lũy ("mình đã thuần hóa 120 từ"). Phần thưởng gắn trực tiếp vào việc ghi nhớ thật, không phải vào việc thắng trận. Cho lý do ôn bài đúng hạn: từ chưa ôn thì sao bị "mờ".
- **Nhược:** nhiều thẻ (hàng trăm) cần giao diện duyệt tốt (lọc, tìm); dữ liệu sao phải đáng tin, nên tình trạng "từ bị xóa mà thẻ còn" (đã ghi ở `BAO_CAO_SANH_NHIEM_VU_VOCABULARY.md`) phải được xử lý trước.
- **Công sức:** M–L.
- **Ràng buộc:** chỉ **hiển thị**, không đổi thuật toán SR.

#### D2. Boss do "từ yếu thật" quyết định (AI director)

Hiện điểm yếu là từ dài nhất và parry cố định 4 từ một lần. Đổi: parry và điểm yếu rơi vào **từ học viên hay sai nhất** (đã có `memory.misses`). Đánh trúng điểm yếu thật mới ×3.

- **Ưu:** học viên ôn đúng chỗ yếu qua gameplay, boss "hiểu" mình nên cảm giác trận đấu cá nhân hơn. Tận dụng dữ liệu đã thu mà chưa dùng.
- **Nhược:** làm trận khó hơn với người hay sai (nên có trần số lượt parry mỗi trận); thay đổi luật cần chạy lại bot để kiểm hạng. Cũng giảm tính "đều" của trận (học viên khác lớp gặp từ khác nhau).
- **Công sức:** S–M.

#### D3. "Vết nứt": từ từng sai hiện lên như vết thương của boss

Từ đã sai ở trận trước, trận sau hiện dưới dạng một vết nứt phát sáng trên giáp boss. Sửa đúng thì vết nứt vỡ ra và boss mất giáp.

- **Ưu:** gắn trực quan với "học lại từ sai", dùng được các con dấu `broken`/`restored` đã có trong `VocabularyScene`.
- **Nhược:** phải vẽ thêm lớp hiệu ứng trên canvas, đụng vào khung chiến đấu (hơn 2.700 dòng canvas) nên dễ lỗi hiệu năng trên máy yếu; phải đo lại (đã có harness Playwright).
- **Công sức:** L.

---

### Nhóm E: Cộng đồng nhỏ

#### E1. Hồ sơ phi hành đoàn

Bấm vào bạn cùng lớp trong bảng xếp hạng thì xem bộ thẻ, hào quang, danh hiệu, số từ đã thuần hóa của bạn (nếu bạn cho phép).

- **Ưu:** biến phần thưởng thành thứ để khoe và trò chuyện. **Nhược:** cần cài đặt riêng tư; cần A2.
- **Công sức:** M.

#### E2. Tặng thẻ hoặc cổ vũ

`PRODUCT.md` đã nhắc "cổ vũ bạn học". Mở rộng: tặng một thẻ trùng cho bạn còn thiếu.

- **Ưu:** hợp tác thay vì chỉ cạnh tranh. **Nhược:** phức tạp về luật (thẻ trùng là gì khi mỗi boss chỉ có 1 thẻ?); dễ bị lạm dụng. Nên để sau.
- **Công sức:** M–L.

---

### Nhóm F: Chiến binh có vai trò

Hiện 100 chiến binh **chỉ khác hình thức**, không có chỉ số riêng (`chibi_roster_ranking_and_streaks.md`). Đây là khối tài nguyên lớn nhất chưa đóng góp vào gameplay.

#### F1. Chiến binh yêu thích và đội hình

Học viên chọn **đội hình 3 chiến binh yêu thích** thay vì rút ngẫu nhiên hoàn toàn; chiến binh xuất hiện nhiều thì "thân thiết" tăng, mở thêm tư thế và tên đòn.

- **Ưu:** học viên gắn bó với nhân vật cụ thể (khác với 100 nhân vật vô danh rút ngẫu nhiên); có mục tiêu sưu tầm dài hạn.
- **Nhược:** bỏ tính ngẫu nhiên hiện tại (đã mất công làm bộ nhớ chống lặp 89 nhân vật); roster 100 có thể quá nhiều để chọn.
- **Công sức:** M.

#### F2. Mỗi chiến binh một "thiên phú" nhỏ có lợi cho việc học

Ví dụ: Kiếm Sĩ được 1 lần nghe lại miễn phí mỗi trận; Pháp Sư kéo dài cửa sổ parry 10%. Chỉ cho một thiên phú **không đổi điểm bài**.

- **Ưu:** biến lựa chọn nhân vật thành quyết định có ý nghĩa. **Nhược (nặng):** làm cân bằng phức tạp, 100 chiến binh khó cân; dễ thành "meta" mà ai cũng chọn cùng một nhân vật; **đây là ý em ít khuyến nghị nhất** so với công sức.
- **Công sức:** L.

---

### Nhóm G: Giáo viên là người ban thưởng

#### G1. Giáo viên trao danh hiệu và thẻ đặc biệt

Giáo viên bấm trao "Học viên chăm tuần này" hoặc một thẻ thủ công. Thẻ này không kiếm được trong game.

- **Ưu:** phần thưởng có trọng lượng thật vì đến từ người học viên tôn trọng; thẻ hiếm nhất lớp. Rẻ về cân bằng vì không qua công thức. **Nhược:** phụ thuộc giáo viên nhớ làm; có thể tạo cảm giác thiên vị.
- **Công sức:** S–M (sau A2).

---

### Nhóm H: Câu chuyện và dẫn đường

#### H1. Heo dẫn truyện lúc nhận thưởng

`BRAINSTORM_VU_TRU_NHA_ME.md` đã chốt heo xuất hiện **ít, đúng lúc** (đăng nhập, rỗng/lỗi, hoàn thành bài). Dùng heo ở đúng B1: heo trao thẻ, nhảy mừng khi lên sao.

- **Ưu:** không phá nguyên tắc cũ, tận dụng tư thế heo đã có. **Nhược:** không xuất hiện trong lúc làm bài, nên nếu muốn heo nhắc nhở hằng ngày thì phải thỏa hiệp với nguyên tắc đó.
- **Công sức:** S.

#### H2. Hành trình Tháp IELTS

Thư mục `public/thap-ielts/` và `tower-art.mjs` vẫn còn (`GameStageShell.tsx` đang dùng) nhưng tháp đã bị ẩn khỏi điều hướng (`vocab_battle_upgrade_plan.md`). Dùng lại làm **hành trình dài hạn**: mỗi tầng tháp mở khi đạt một mốc từ đã thuần hóa (D1); đỉnh mỗi chặng có boss lớn.

- **Ưu:** cho mục tiêu dài hạn mà sảnh đang thiếu; tận dụng tài nguyên đã vẽ. **Nhược:** dễ chồng lên cấu trúc sảnh hiện tại; lịch sử cho thấy tháp từng bị bỏ, nên cần hiểu lý do trước khi làm lại (em chưa tìm ra lý do cụ thể).
- **Công sức:** L.

---

## 4. Bảng so sánh và ưu tiên

| Ý | Giải quyết chẩn đoán | Tác động (suy đoán) | Công sức | Rủi ro | Gợi ý |
|---|---|---|---|---|---|
| A2 Lưu trên máy chủ | #1 | Nền tảng cho nhiều ý khác | M–L | Trung bình (migration) | **Làm đầu tiên** |
| A1 Phòng Trưng Bày | #2, #3, #5 | Cao | M | Thấp | **Đợt 1** |
| B1 Tách kết quả hai nhịp | #2 | Cao | M | Thấp | **Đợt 1** |
| B2 Thẻ có tranh + lore | #3 | Cao | M | Bản quyền tên boss | **Đợt 1** |
| D2 Điểm yếu thật | #6 | Cao (học thuật) | S–M | Thấp | **Đợt 1** (rẻ) |
| B3 Âm thanh, rung | #2 | Vừa | S | Rất thấp | Đợt 1 |
| A3 Hào quang ra ngoài | #4 | Cao | S–M | Trung bình (so sánh) | Đợt 2 |
| D1 Từ điển thẻ theo sao | #6 | Rất cao | M–L | Dữ liệu SR phải sạch | Đợt 2 |
| C1 Chuỗi ngày không phạt | #5 | Cao | S–M | Áp lực | Đợt 2 |
| G1 Giáo viên trao thẻ | #5 | Vừa | S–M | Thấp | Đợt 2 |
| E1 Hồ sơ phi hành đoàn | #4 | Vừa | M | Riêng tư | Đợt 2 |
| C2 Boss tuần cả lớp | #5 | Rất cao | L | Áp lực xã hội | Đợt 3 |
| H2 Tháp IELTS | #5 | Cao | L | Trùng cấu trúc | Đợt 3 |
| D3 Vết nứt | #6 | Vừa | L | Hiệu năng canvas | Đợt 3 |
| F1 Đội hình yêu thích | — | Vừa | M | Mất ngẫu nhiên | Cân nhắc |
| E2 Tặng thẻ, F2 Thiên phú | — | Thấp–vừa | L | Cao | **Không khuyến nghị** |

(Cột "Tác động" là **suy đoán của em**, chưa kiểm chứng bằng số liệu người dùng.)

## 5. Lộ trình đề xuất

**Đợt 1 – "Cho phần thưởng một ngôi nhà" (không cần máy chủ mới)**
D2 điểm yếu thật, B1 tách kết quả, B2 thẻ có tranh, B3 âm thanh, A1 Phòng Trưng Bày (dùng dữ liệu local trước). Mục tiêu: học viên nhìn thấy và muốn mở bộ sưu tập.

**Đợt 2 – "Phần thưởng bền và có ý nghĩa"**
A2 lưu máy chủ, rồi A3, D1, C1, G1, E1. Đây là đợt tốn công nhất vì chạm backend, nhưng mở khóa tất cả phần còn lại.

**Đợt 3 – "Lý do quay lại"**
C2 boss tuần, H2 Tháp IELTS, D3 vết nứt.

**Mỗi đợt:** mở rộng bot `battle-sim.mjs` để kiểm cân bằng; ví dụ D2 làm thay đổi luật parry thì phải chạy lại phân bố hạng và thời gian mở thẻ.

## 6. Rủi ro chung

- **Phình tính năng.** Roster 100 chiến binh và 8 boss cho thấy dự án có xu hướng đầu tư bề rộng nghệ thuật. Mỗi ý mới nên có tiêu chí "bỏ được" nếu học viên không dùng.
- **Gamification lấn át học.** `PRODUCT.md` nói rõ phải tiết chế; mọi thưởng nên đi kèm "học được gì". Đó là lý do nhóm D được đặt lên đầu.
- **Hiệu năng trên máy yếu.** Báo cáo Battle Modes cho thấy còn khung hình chậm ở CPU ×4 và chưa đo máy thật; mọi hiệu ứng mới (nhất là B1, D3) cần đo lại.
- **Riêng tư và áp lực xã hội** ở nhóm E, C2: cho học viên tắt hiển thị.
- **Bản quyền:** tên boss và chiến binh lấy cảm hứng trực tiếp từ nhân vật anime/game có thật (ví dụ tên trong `boss-stages.ts`). Nếu định chia sẻ ra ngoài lớp, nên đổi tên, nhất là khi làm thẻ đẹp.

## 7. Cách biết ý tưởng có hiệu quả

Repo chưa có analytics, nên cần thêm chỉ số tối thiểu trước đợt 1:

- Tỉ lệ học viên mở Phòng Trưng Bày mỗi tuần.
- Tỉ lệ quay lại trong 2 ngày sau một trận.
- Số từ được ôn đúng hạn (đã có dữ liệu SR) so với trước.
- Tỉ lệ bấm "Bỏ qua" ở màn nhận thưởng (nếu cao thì hiệu ứng đang làm phiền).

Với lớp 4 người, số liệu sẽ nhỏ; phản hồi trực tiếp từ giáo viên và học viên quan trọng hơn thống kê.

## 8. Câu hỏi cần anh chốt

1. Anh có sẵn lòng làm **A2 (lưu bộ sưu tập trên máy chủ)** không? Nó tốn công nhất nhưng là điều kiện cho gần hết phần còn lại.
2. Thẻ boss hiện dùng tên nhân vật có thật. Anh định **chia sẻ ngoài lớp** hay chỉ dùng nội bộ? Nếu chia sẻ thì nên đổi tên trước khi làm thẻ đẹp.
3. Giáo viên có muốn **trao thưởng thủ công** (G1) và **đặt sự kiện tuần** (C3) không, hay muốn game tự chạy?
4. Với đợt 1, anh muốn em bắt đầu từ ý nào: **B1 + A1** (nhìn thấy ngay), hay **D2** (rẻ nhất, và gắn với việc học)?

## Phụ lục: nơi đã đọc trong code

- Lưu trữ cục bộ: `battle-flavor.ts` (`LOOT_KEY`), `battle-extras.ts` (`MEMORY_KEY`).
- Màn kết quả: `DictationBlock.tsx`, khối `if (isFinished)` và khung "Bộ thẻ boss".
- Dùng hào quang: `getAura` chỉ ở `DictationBlock.tsx` và `TestBlock.tsx`.
- Sảnh: `src/components/map/QuestLobby.tsx` (6 trạm).
- Boss: `boss-stages.ts`, `boss-art.ts`, `BOSS_VOICES` trong `battle-flavor.ts`.
- Luật cân bằng: `scripts/battle-sim.mjs`, và các thay đổi hạng, pity timer đã làm.
