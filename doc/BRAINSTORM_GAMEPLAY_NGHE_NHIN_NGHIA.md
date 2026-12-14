# Brainstorm: nâng cấp gameplay trong khung chiến đấu (nghe hoặc nhìn nghĩa để gõ từ)

> Đây là ý tưởng và phân tích, **chưa làm cái nào**. Phần "Hiện trạng" là điều em đã đọc trong code (`DictationBlock.tsx`, `battle-flavor.ts`, `TestBlock.tsx`, `audio.ts`). Em **chưa chạy game trên trình duyệt** và **chưa có số liệu học viên thật**; mọi nhận định về cảm giác chơi là suy luận. Anh đã cho phép đổi cơ chế cũ, nên mỗi ý ghi rõ được gì, mất gì, và chạm ràng buộc nào.

## 0. Tóm tắt trong 1 phút

Hiện tại mỗi lượt đánh chỉ có **một động từ**: nghe và đọc nghĩa rồi gõ từ. Cả hai gợi ý (âm thanh và nghĩa tiếng Việt) đều **luôn hiện cùng lúc**, nên học viên có thể bỏ qua một trong hai mà vẫn gõ được. Trận đấu (boss, rage, parry, ulti) là lớp phản ứng bên ngoài, **không làm thay đổi cách học viên nghe hay nhìn**.

Hướng nâng cấp em đề xuất: **biến "nghe" và "nhìn nghĩa" thành hai loại vũ khí khác nhau, và để boss tấn công vào chính chúng.**

1. **Thang gợi ý (cue ladder):** mỗi từ bắt đầu với ít gợi ý nhất; học viên *chủ động* mở thêm nghĩa, âm, chữ cái. Ít gợi ý hơn thì đòn mạnh hơn. (ý 1)
2. **Mỗi boss có một "luật cảm giác":** boss này làm nhiễu âm thanh, boss kia làm mờ nghĩa, boss nọ chỉ cho nghe một lần. (ý 2)
3. **Parry thành thử thách nhận diện nhanh:** nghe rồi chọn đúng nghĩa trong vài giây, tách khỏi "gõ nhanh". (ý 3)
4. **Gợi ý tự rút dần theo mức nhớ của từng từ:** từ mới thì đủ gợi ý, từ đã thuộc thì chỉ còn âm thanh. (ý 4)

Còn lại (đòn đánh theo ký tự, tài nguyên "Tai Thần", điền câu, cặp từ gần âm, phân loại lỗi) là lớp bổ trợ.

---

## 1. Hiện trạng: gameplay thật sự đang diễn ra thế nào

| Điều | Bằng chứng | Hệ quả cho cảm giác chơi |
|---|---|---|
| Nghĩa tiếng Việt **luôn hiện** trên màn hình trong suốt lượt | `DictationBlock.tsx`, nhãn "Nghĩa tiếng Việt" ở đầu cụm điều khiển | Âm thanh thành thứ thừa với học viên đã biết nghĩa; ngược lại học viên không nghe vẫn gõ được nếu nhớ mặt chữ. Hai kỹ năng (nghe, nhớ nghĩa) không bao giờ bị tách ra rèn riêng. |
| Chế độ `speakMode`: `'before'` (nghe trước khi gõ, mặc định) hoặc `'after'` | `VocabularyExercise.tsx`, `DictationBlock.tsx` | Đây là cách duy nhất thay đổi cách nghe, và học viên tự chọn, không phải trận đấu. |
| Gợi ý phiên âm (IPA) bật bằng một nút | `showHint`, `getLocalIPA` | Từ giờ có tốn điểm hạng (đã chỉnh), nhưng vẫn là nút bật/tắt đơn giản, không phải một lựa chọn chiến thuật. |
| **Sai một lần là đáp án hiện đầy đủ** ("CHƯA CHÍNH XÁC · ĐÁP ÁN ĐÚNG" kèm so sánh từng ký tự), có đồng hồ buộc đọc tối thiểu 1,5 giây | `wrongTimerActive`, `WRONG_MIN_READ_MS = 1500` | Lần gõ thứ hai thường là **chép lại đáp án vừa thấy**, không phải nhớ lại. Giữ kiến thức kém hơn so với tự nhớ. |
| Gợi ý chữ cái theo từng bậc chỉ xuất hiện từ lần sai thứ 3 và thứ 6 | `renderTieredHint` | Đã có ý tưởng "bậc thang" nhưng nó chạy sau khi đáp án đã lộ. |
| Boss có kỹ năng tấn công riêng nhưng **chỉ là hiệu ứng hình ảnh** | `boss-attack-vfx.ts`, `selectBossSkill` | 8 boss hơn 1.000 dòng VFX mà không boss nào đổi cách học viên phải nghe hay nhìn. |
| Parry = trả lời đúng nhanh trong 6 giây cộng 0,38 giây mỗi ký tự | `parryWindowMs` | Chỉ là "gõ đúng sớm hơn", không có kỹ năng riêng. |
| Không có áp lực thời gian cho lượt thường | không thấy đồng hồ ở lượt thường | Học viên có thể ngồi nghĩ bao lâu cũng được, trừ lượt parry. |
| `TestBlock` (trắc nghiệm) đã có sẵn logic sinh 4 lựa chọn | `generateOptions` | Tài nguyên để dựng mini-thử thách nhận diện (ý 3) mà không viết lại từ đầu. |
| Thẻ từ có sẵn `example`, `synonyms`, `phonetic`, `audioUrl` | `VocabCard` trong `types.ts` | Đủ dữ liệu để dựng dạng điền câu và cặp từ gần nghĩa. Chất lượng dữ liệu thì em chưa kiểm tra. |

**Một ràng buộc kỹ thuật quan trọng:** giọng đọc hiện lấy từ `speechSynthesis` của trình duyệt khi từ không có `audioUrl`. Web Audio API **không** cho đưa đầu ra của `speechSynthesis` qua bộ lọc (tiếng nhiễu, vọng, đảo). Chỉ chỉnh được tốc độ, cao độ, âm lượng. Muốn làm nhiễu âm thanh thật thì từ phải có file `audioUrl`. Điều này quyết định ý 2.

---

## 2. Nguyên tắc thiết kế

1. **Mỗi cơ chế phải rèn một kỹ năng ngôn ngữ cụ thể** (nghe, nhớ nghĩa, chính tả, phản xạ), không chỉ thêm độ khó.
2. **Khó hơn thì phải thưởng hơn**, và thưởng hiển thị (hạng, thẻ, hiệu ứng), không đổi điểm bài tập. `PRODUCT.md` giữ nguyên công thức điểm và `attempts`. Mọi ý dưới đây nên chỉ chạm hạng trận và phần thưởng.
3. **Học viên được chọn độ khó, không bị ép.** Lớp có người nghe yếu, máy yếu, tai nghe hỏng. Mọi cơ chế nhiễu phải tắt được (giáo viên hoặc học viên).
4. **Không làm lượt chơi chậm hơn.** Báo cáo Battle Modes cho thấy mỗi từ đã mất thêm khoảng 3 giây hoạt cảnh ở Normal so với Simple; cơ chế mới không được cộng thêm thời gian chờ.
5. **Mọi luật mới phải mô phỏng bằng bot trước khi tung** (`scripts/battle-sim.mjs` đã có).

---

## 3. Các ý tưởng

Mỗi ý có: mô tả, dựa trên gì, **ưu**, **nhược**, công sức (S nhỏ / M vừa / L lớn).

### Ý 1. Thang gợi ý chủ động ("cược tín hiệu")

**Mô tả.** Mỗi từ bắt đầu ở **tầng ít gợi ý nhất mà học viên chọn trước khi gõ** (hoặc mặc định theo chế độ):

| Tầng | Học viên thấy | Hệ số đòn (hiển thị) |
|---|---|---|
| 1. Nghe mù | Chỉ âm thanh, không nghĩa | cao nhất |
| 2. Nghe và nghĩa | Âm thanh + nghĩa (giống hiện tại) | bình thường |
| 3. + Phiên âm | thêm IPA | thấp |
| 4. + Chữ cái | thêm khung chữ cái đầu/cuối | thấp nhất |

Học viên **mở thêm tầng giữa lượt** bằng một nút; mở thì hệ số hạ xuống ngay. Không được thu lại.

- **Dựa trên:** `showHint`, `hintsUsed`, `renderTieredHint`, `playWord`. Hạng trận đã trừ điểm cho gợi ý nên phần tính điểm có sẵn.
- **Ưu:** biến nút gợi ý (hiện là nút bật/tắt) thành **quyết định có rủi ro và phần thưởng**. Tách được hai kỹ năng nghe và nhớ nghĩa. Học viên giỏi có đường "thử thách tự chọn", học viên yếu vẫn chơi ở tầng 2 như cũ.
- **Nhược:** thêm một lựa chọn trước mỗi lượt có thể làm chậm nhịp chơi và gây áp lực chọn. Có thể bị lạm dụng ("nghe mù" rồi mở hết ngay). Giao diện mobile, nơi bàn phím đã chiếm nửa màn hình, phải đủ gọn.
- **Công sức:** M.
- **Chạm ràng buộc:** phải để `attempts` và điểm bài không đổi; chỉ hệ số hiển thị và điểm hạng đổi.

### Ý 2. Boss có "luật cảm giác" riêng

**Mô tả.** Mỗi boss tấn công vào một giác quan, và **luật chạy suốt chặng của boss đó**:

| Boss (ví dụ) | Luật | Kỹ năng được rèn |
|---|---|---|
| Hồn ma (Lich) | "Thì thầm": giọng đọc nhỏ và nhanh hơn, có nhiễu | nghe trong ồn |
| Quỷ Dung Nham | "Hơi nóng": chữ nghĩa tiếng Việt rung và biến dạng nhẹ, vài giây sau thì rõ | đọc có nhiễu thị giác |
| Chiến giáp | "Khiên": chỉ cho nghe **một lần** | nghe tập trung |
| Quân Vương Bóng Tối | "Bóng": nghĩa bị che, chỉ hiện sau 2 giây | nhớ nghĩa chủ động |

- **Dựa trên:** 8 boss và `boss-attack-vfx.ts`, vốn có sẵn kỹ năng riêng nhưng chưa tác động gì đến luật.
- **Ưu:** biến 8 boss (đầu tư nghệ thuật lớn) thành 8 trải nghiệm học khác nhau. Mỗi trận có đa dạng thật chứ không chỉ khác hình. Gắn tự nhiên với nhân vật: người chơi nhớ "boss nào làm gì".
- **Nhược:**
  - **Nhiễu âm thanh thật chỉ làm được với từ có `audioUrl`** (xem ràng buộc kỹ thuật ở mục 1); với giọng trình duyệt chỉ chỉnh được tốc độ, cao độ, âm lượng.
  - Học viên nghe kém, tai nghe tệ, hoặc học trong lớp ồn sẽ bị thiệt. Phải có công tắc tắt cho học viên và giáo viên.
  - "Chỉ nghe một lần" tạo lỗi bực mình nếu có tiếng ồn xung quanh; nên cho một lượt nghe lại có giá.
  - Có thể làm một số trận khó hơn rõ rệt so với trận khác; cần bot kiểm cân bằng.
- **Công sức:** M–L. Phần thị giác (rung chữ, che nghĩa) rẻ; phần âm thanh phụ thuộc dữ liệu.

### Ý 3. Parry thành "thử thách nhận diện nhanh"

**Mô tả.** Khi boss gồng đòn, thay vì "gõ nhanh hơn", hiện ra **3–4 lựa chọn nghĩa** (hoặc 3–4 cách viết gần giống) và học viên chọn đúng trong khoảng 3 giây sau khi nghe từ. Chọn đúng thì phản đòn.

- **Dựa trên:** `isParryTurn`, `parryWindowMs`, và `generateOptions` của `TestBlock`.
- **Ưu:** tách riêng kỹ năng **nhận diện** (receptive) khỏi **nhớ lại và gõ** (productive); đây là thứ tự học hợp lý. Nhịp trận có thêm một kiểu hành động nhanh, tay đổi từ gõ sang chạm, rất hợp mobile. Tận dụng được mã đã có.
- **Nhược:** chọn đáp án dễ hơn gõ, nên cần chống đoán mò (3–4 lựa chọn gần nghĩa, không phải ngẫu nhiên). Phải thiết kế lại cách tính "né đòn" và ghi nhận. Mobile phải đủ chỗ cho 4 nút khi bàn phím chưa mở.
- **Công sức:** M.

### Ý 4. Gợi ý tự rút dần theo mức nhớ của từng từ

**Mô tả.** Mức gợi ý mặc định của từng từ phụ thuộc vào **lịch sử của riêng từ đó**: từ mới thì đủ nghe, nghĩa và IPA; từ ở giai đoạn ôn 3 trở lên thì chỉ còn âm thanh; từ đã thuộc thì chỉ hiện nghĩa mờ hoặc không hiện. Từ hay sai thì được thêm gợi ý.

- **Dựa trên:** `vocab_cards` với 5 giai đoạn SR, `BattleMemory.misses`.
- **Ưu:** đây là cách học có nền tảng nghiên cứu (rút dần giàn giáo và khó vừa đủ). Mỗi học viên được độ khó riêng mà không phải chọn. Làm game "hiểu" học viên, đúng tinh thần trí nhớ của boss.
- **Nhược:** phụ thuộc dữ liệu SR theo học viên phải đáng tin và có trên máy chủ (hiện bộ nhớ trận chỉ ở `localStorage`). Học viên khác nhau chơi cùng bài nhưng thấy luật khác nhau, nên **so sánh với Ghost và bảng xếp hạng kém công bằng**. Cần quyết định cách quy đổi (ví dụ chỉ tính hạng theo độ đúng, không theo độ khó).
- **Công sức:** M–L (cần dữ liệu từ máy chủ).

### Ý 5. Tài nguyên "Tai Thần" cho việc nghe lại

**Mô tả.** Hiện nghe lại bị trừ điểm hạng ngầm (tối đa 8). Biến thành **tài nguyên nhìn thấy**: mỗi chặng boss có 3 "lượt nghe lại"; hết thì chờ; đúng liên tiếp thì hồi một lượt.

- **Dựa trên:** `replayWord`, `stats.replays`, tính điểm hạng.
- **Ưu:** học viên thấy rõ cái giá và có chiến thuật ("để dành lượt cho từ khó"). Không mất điểm bí mật nữa, nên cảm giác công bằng hơn.
- **Nhược:** người nghe yếu bị phạt đúng chỗ họ cần luyện nhất; nếu hết lượt thì không nghe lại được là rất bực. Phải có hồi phục nhanh hoặc lượt miễn phí cho từ sai nhiều.
- **Công sức:** S–M.

### Ý 6. Đòn đánh theo từng ký tự (cảm giác gõ)

**Mô tả.** Mỗi ký tự gõ ra có tiếng và hiệu ứng nhỏ như một nhát chém; gõ liền mạch thì nhát nối thành combo trực quan trước khi nhấn Enter.

- **Dựa trên:** `typingRhythm` (đã đo nhịp gõ), `audioManager`, hệ combo.
- **Ưu:** cảm giác "gõ là đánh" rõ hơn, tăng sức sống mà không đổi luật.
- **Nhược (quan trọng):** **không** được báo đúng sai theo từng ký tự, vì khi đó game thành trình kiểm tra chính tả và phá việc nhớ lại. Chỉ làm hiệu ứng theo nhịp, không theo độ đúng. Có thể gây ồn trong lớp.
- **Công sức:** S–M.

### Ý 7. Điền câu ví dụ (nghe câu, gõ từ khuyết)

**Mô tả.** Một số lượt boss "đọc một câu" có tiếng bíp thay chỗ từ mục tiêu, kèm câu hiển thị có chỗ trống. Dùng trường `example` của thẻ.

- **Ưu:** học từ trong ngữ cảnh; đổi nhịp, bớt nhàm. **Nhược:** phụ thuộc chất lượng câu ví dụ (em chưa kiểm tra), nghe câu dài hơn và chậm hơn, TTS đọc câu có thể tệ. Cần quy ước khi nhiều từ khớp chỗ trống.
- **Công sức:** M.

### Ý 8. Cặp từ gần âm ("kẻ song sinh")

**Mô tả.** Nếu trong bài có hai từ viết hoặc nghe gần nhau (ví dụ accept/except), boss tung cả hai; âm thanh quyết định từ nào là mục tiêu.

- **Dựa trên:** `levenshtein` trong `domain-utils.ts`, danh sách từ cùng bài.
- **Ưu:** rèn đúng loại lỗi hay gặp nhất ở người học tiếng Anh. **Nhược:** trong một bài 10–30 từ ít khi có cặp gần âm; có thể ít khi kích hoạt. Hiệu quả phụ thuộc vào kho từ.
- **Công sức:** M.

### Ý 9. Phân loại lỗi và phản hồi theo loại

**Mô tả.** Nhận diện kiểu sai (thiếu chữ, thừa chữ, đảo chữ, nhầm nguyên âm, sai hậu tố) từ `spellingDiff`; boss và gợi ý phản ứng theo loại; từ sai lặp lại cùng loại thì được ghi vào "vết thương".

- **Ưu:** học viên biết *vì sao* sai, không chỉ *sai ở đâu*; dữ liệu cũng giúp giáo viên. **Nhược:** phân loại bằng quy tắc dễ gán sai; phải trình bày ngắn, không làm rối màn hình đang chật.
- **Công sức:** M.

### Ý 10. Giảm lộ đáp án sau lần sai đầu

**Mô tả.** Hiện sai một lần là đáp án đầy đủ hiện ra. Thử: lần sai đầu chỉ tô **vị trí** ký tự sai (không hiện chữ đúng), lần sai thứ hai mới hiện đáp án.

- **Ưu:** lần gõ thứ hai thành nhớ lại thật sự, không còn là chép; theo hướng "khó vừa đủ" nên giữ lại tốt hơn. **Nhược:** làm thêm một vòng, có thể gây bực; học viên yếu có thể đoán mò nhiều hơn. Cần bot và quan sát thật.
- **Công sức:** S–M. **Thay đổi này chạm cả đường học lẫn điểm (`attempts`), nên cần cân nhắc kỹ.**

### Ý 11. Chiều ngược: nghe rồi gõ nghĩa tiếng Việt

**Mô tả.** Thay thế đôi khi: nghe từ, gõ nghĩa tiếng Việt. **Nhược nặng:** gõ tiếng Việt có dấu trên điện thoại khó và chậm, chấm điểm chính tả tiếng Việt phức tạp, một từ có nhiều nghĩa. **Em không khuyến nghị.**

---

## 4. Bảng so sánh

| # | Ý | Kỹ năng rèn | Đa dạng gameplay | Công sức | Rủi ro | Gợi ý |
|---|---|---|---|---|---|---|
| 1 | Thang gợi ý chủ động | nghe, nhớ nghĩa | cao | M | giao diện mobile | **Làm trước** |
| 2 | Luật cảm giác theo boss | nghe, đọc trong nhiễu | rất cao | M–L | dữ liệu `audioUrl`, công bằng | **Làm trước (phần thị giác)** |
| 3 | Parry nhận diện nhanh | nhận diện | cao | M | chống đoán mò | **Làm trước** |
| 4 | Gợi ý rút dần theo từ | nhớ lâu | vừa | M–L | cần dữ liệu SR trên máy chủ | Đợt sau |
| 5 | Tài nguyên Tai Thần | quản lý nghe | vừa | S–M | phạt người nghe yếu | Đợt sau |
| 6 | Đòn theo ký tự | cảm giác | vừa | S–M | tiếng ồn, không báo đúng sai | Cân nhắc |
| 7 | Điền câu ví dụ | ngữ cảnh | cao | M | chất lượng câu | Đợt sau |
| 8 | Cặp từ gần âm | phân biệt âm | thấp–vừa | M | ít kích hoạt | Cân nhắc |
| 9 | Phân loại lỗi | chính tả | thấp | M | gán nhầm | Đợt sau |
| 10 | Giảm lộ đáp án | nhớ lại | thấp | S–M | khó chịu, chạm `attempts` | Thử nghiệm riêng |
| 11 | Gõ nghĩa tiếng Việt | — | — | — | nặng | Không |

## 5. Lộ trình đề xuất

**Đợt 1 (thấy khác ngay, ít chạm dữ liệu):** ý 1 (thang gợi ý), ý 2 phần thị giác (rung chữ, che nghĩa, nghe một lần), ý 3 (parry nhận diện). Cả ba chỉ thay đổi lượt chơi và hạng, không cần backend mới.

**Đợt 2 (cá nhân hóa):** ý 4 (gợi ý rút dần) và ý 5. Phụ thuộc lưu dữ liệu từng học viên trên máy chủ (đã nêu trong báo cáo brainstorm đắm chìm).

**Đợt 3 (thử và mở rộng):** ý 7, 9, 10 và phần âm thanh của ý 2 khi đã có đủ `audioUrl`.

**Mỗi đợt:** mở rộng `battle-sim.mjs` để mô phỏng người chơi chọn tầng gợi ý khác nhau, chạy lại phân bố hạng và thời gian một trận, và đo lại hiệu năng bằng harness Playwright (hiện chưa đo máy thật).

## 6. Rủi ro chung

- **Độ khó không đều giữa học viên và bài.** Cơ chế nhiễu và tầng gợi ý làm kết quả phụ thuộc thiết bị và môi trường. Giữ công tắc tắt và hiển thị rõ hệ số.
- **So sánh công bằng.** Ghost và bảng xếp hạng so điểm giữa người với người; nếu độ khó cá nhân hóa (ý 4) thì phải quyết định xếp hạng tính theo gì.
- **Phình tính năng.** Hiện đã hơn 20.000 dòng ở thư mục chiến đấu. Mỗi ý mới cần tiêu chí gỡ bỏ nếu học viên không dùng.
- **Màn hình mobile chật.** Cảnh chiến đấu chỉ 64×48 ở bàn phím mở; mọi thông tin mới phải đủ gọn.
- **Hiệu năng.** Báo cáo Battle Modes ghi còn khung hình chậm ở CPU ×4 và chưa đo máy thật. Hiệu ứng mới (nhất là rung chữ, nhiễu thị giác) cần đo lại.

## 7. Câu hỏi cần anh chốt

1. Học viên **tự chọn** tầng gợi ý (ý 1) hay game **tự quyết** theo mức nhớ (ý 4)? Em nghiêng về cho tự chọn trước, tự động sau.
2. Các từ trong kho **có file âm thanh (`audioUrl`) hay chủ yếu dùng giọng của trình duyệt**? Điều này quyết định ý 2 làm được tới đâu. Em chưa kiểm tra tỉ lệ.
3. Anh chấp nhận **đổi luật sai một lần (ý 10)** không? Nó chạm vào đường học và `attempts`, nên em muốn anh chốt trước khi động vào.
4. Anh muốn bắt đầu đợt 1 từ ý nào: **thang gợi ý**, **luật cảm giác theo boss**, hay **parry nhận diện**?

## Phụ lục: nơi đã đọc trong code

- Màn nhập và gợi ý: `DictationBlock.tsx` (cụm "Nghĩa tiếng Việt", `showHint`, `renderTieredHint`, `wrongTimerActive`, `WRONG_MIN_READ_MS`).
- Chế độ nghe: `speakMode`, `playWord`, `replayWord`.
- Parry, rage, tim: `battle-flavor.ts` (`isParryTurn`, `parryWindowMs`, `rageAfterWrong`).
- Nhịp gõ: `battle-extras.ts` (`typingRhythm`).
- Trắc nghiệm có sẵn: `TestBlock.tsx` (`generateOptions`).
- Dữ liệu thẻ: `ENGLISHTRACKER_NEXTJS/src/lib/types.ts` (`VocabCard`).
