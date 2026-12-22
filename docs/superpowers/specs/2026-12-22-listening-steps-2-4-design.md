# Listening bước 2–4: Sổ lỗi nghe, Câu hỏi nghe hiểu, Bài từ YouTube — Thiết kế

Ngày: 2026-12-22 · Trạng thái: chờ duyệt

## 1. Mục đích

Bước 1 đã cho giọng đọc AI, trình phát và chấm nghe chép đúng. Ba phần còn lại biến một bài nghe thành một vòng học đủ cho band 4.0 → 6.5:

1. **Sổ lỗi nghe:** học viên thấy mình hay sai kiểu nào và luyện đúng chỗ đó.
2. **Câu hỏi nghe hiểu:** nghe để hiểu ý trước, rồi mới chép, giống đề IELTS Listening.
3. **Bài từ YouTube:** dùng hội thoại có sẵn thay vì tự soạn.

**Thứ tự em đề nghị:** Sổ lỗi → Câu hỏi nghe hiểu → YouTube. Sổ lỗi dùng dữ liệu đã lưu từ bước 1 nên làm được ngay và không cần thay backend. YouTube rủi ro nhất (phụ thuộc bên ngoài) nên làm cuối.

Ngoài phạm vi: Nói, phiên âm, Đọc, Viết, đề thi thử đủ 4 phần.

## 2. Sổ lỗi nghe

**Dữ liệu:** không thêm bảng. Mỗi bài nộp từ bước 1 đã lưu câu gõ lần đầu của từng câu; trang tính lại lỗi bằng `alignDictation` với câu gốc của bài. Bài cũ (`scoringVersion` thiếu) không có câu gõ nên không vào sổ.

**Phân loại lỗi** (một từ sai thuộc đúng một loại, theo thứ tự này):

| Loại | Ví dụ | Cách nhận |
|---|---|---|
| Đuôi từ | `ticket` / `tickets`, `walk` / `walked` | cùng gốc, khác `-s -es -ed -ing -ly` |
| Từ chức năng | thiếu `the`, `a`, `to`, `of`, `is` | từ gốc thuộc danh sách ~60 từ ngắn |
| Từ bị bỏ sót | thiếu một từ nội dung | thiếu |
| Sai chính tả | `Whitfeld` / `Whitfield` | sai ≤ 2 ký tự, không phải đuôi |
| Nghe nhầm | `fifteen` / `fifty` | thay bằng từ khác hẳn |
| Từ thừa | gõ thêm từ | thừa |

**Học viên** có trang **Sổ lỗi nghe** (mục trong khu Nghe):
- 30 ngày gần nhất: số lỗi theo loại, kèm một câu giải thích tiếng Việt cho loại nhiều nhất ("Em hay bỏ đuôi -s: hãy nghe kỹ âm cuối").
- Danh sách từ hay sai (từ đúng, từ em gõ, số lần), bấm vào để nghe lại câu chứa từ đó.
- Nút **Luyện lại các câu sai:** một lượt nghe chép gồm tối đa 10 câu từng sai nhiều nhất, trộn từ nhiều bài, dùng đúng trình phát và cách chấm của bước 1. Lượt này **không lưu điểm lên bảng xếp hạng**, chỉ đánh dấu một mục là "đã sửa" khi gõ đúng ở 2 ngày khác nhau (theo giờ Việt Nam); khi đó nó rời khỏi danh sách hay sai.
- Hiện dấu hiệu không chỉ bằng màu.

**Giáo viên:** ở trang bảng điểm một bài Nghe chép thêm tab **Lỗi cả lớp**: 10 từ cả lớp sai nhiều nhất và tỉ lệ từng loại lỗi, để biết cần dạy lại gì.

## 3. Câu hỏi nghe hiểu

**Luồng một bài nghe** gồm hai chặng, học viên làm lần lượt:
1. **Nghe hiểu:** nghe cả đoạn, trả lời câu hỏi.
2. **Nghe chép:** như bước 1.

Bài không có câu hỏi thì vào thẳng Nghe chép, đúng như hiện nay.

**Dạng câu hỏi** (vì học viên đang band 4–5, chỉ làm những dạng đỡ khó trước):
- Trắc nghiệm 3–4 đáp án (dùng lại cấu trúc `QuizQuestion` của bài Trắc nghiệm).
- Điền vào chỗ trống: mỗi chỗ một từ hoặc một số, kiểu form completion của IELTS Phần 1. Chấm bằng `alignDictation(...).perfect`, nên `fifteen` và `15` đều đúng, nhưng sai chính tả thì sai.
- Dạng nối và bản đồ để sau.

**Số lần nghe:** giáo viên chọn 1, 2 hoặc không giới hạn cho từng bài. Mặc định là **2** (đề thật chỉ cho 1 lần; em thấy với band 4–5 thì 1 lần quá khó để học). Quyết định này anh sửa được.

**Chấm điểm:** điểm bài nộp vẫn **chỉ là điểm nghe chép**, để bảng xếp hạng, huy hiệu và điểm cũ không đổi. Điểm nghe hiểu (số câu đúng ÷ tổng) lưu riêng trong `details.comprehension` và hiện cạnh điểm ở màn kết quả, trang xem lại và bảng điểm giáo viên.

**Giáo viên soạn:** khối "Câu hỏi nghe hiểu" trong form Nghe chép: thêm câu, chọn dạng, gõ đáp án và lời giải. Câu hỏi lưu ở trường `questions` có sẵn của bài tập; không cần migration.

**Backend:** nhánh `dictation` của `SubmissionService` giữ nguyên điểm; chỉ nhận thêm `details.comprehension` do client gửi. Server chấm lại phần nghe hiểu từ `questions` của bài, không tin điểm client gửi (giống nhánh `multiple_choice`).

## 4. Bài từ YouTube

**Nguyên tắc:** không tải, không tách audio của video. Chỉ nhúng trình phát YouTube chính thức (IFrame Player API) và tua tới đúng giây.

**Giáo viên soạn:** dán link video và bản phụ đề có mốc thời gian, mỗi dòng `0:05 câu thoại` (hoặc `0:05 A: câu thoại`). App tách câu, đặt `startTime` là mốc của dòng, `endTime` là mốc dòng sau (câu cuối: giáo viên nhập, hoặc mặc định 6 giây). Giáo viên nghe thử từng câu bằng chính trình phát và sửa mốc bằng nút ±0,5 giây. Phụ đề tự động của YouTube sai nhiều nên **giáo viên phải đọc lại** trước khi lưu; app nhắc điều này.

**Học viên:**
- Video luôn hiện (điều khoản YouTube không cho ẩn), cỡ nhỏ.
- Mỗi lần bấm nghe: tua tới `startTime`, phát, dừng ở `endTime`. Tốc độ 0,75–1,5 dùng tốc độ của YouTube (0,75 / 1 / 1,25 / 1,5).
- Trên iPhone, trình duyệt có thể chặn tự phát khi sang câu mới: khi đó hiện nút bấm, không âm thầm đổi sang giọng máy.
- Video bị xóa hoặc chặn nhúng, hoặc mất mạng: hiện "Video không phát được" và đọc câu bằng giọng máy có nhãn "Đang dùng giọng máy" (cùng cách của bước 1).
- Chặng nghe hiểu dùng cả đoạn từ câu đầu tới câu cuối.

**Không làm:** lấy phụ đề tự động của YouTube về, vì cần thêm một dịch vụ bên ngoài và dễ sai; giáo viên dán sẵn là cách chắc nhất.

## 5. Cách làm và kiểm thử

- **Sổ lỗi:** hàm `classifyDictationErrors(target, typed)` thuần, test từng loại và ranh giới (`-ing` / `-in`, `Whitfeld`, từ thừa, câu rỗng); gom theo từ; quy tắc "đã sửa sau 2 ngày khác nhau" với ngày giờ Việt Nam; trang chạy với dữ liệu thật.
- **Nghe hiểu:** test chấm trắc nghiệm và điền chỗ trống (`15` / `fifteen`, chính tả sai, bỏ trống), đếm số lần nghe, nộp lại không tăng điểm cũ; test backend tự chấm lại từ `questions`.
- **YouTube:** tách phụ đề (`1:05`, `01:05:30`, dòng không mốc, mốc đi lùi), kiểm bằng trình phát giả và một trang thử thật ở các tình huống video lỗi.
- Mỗi phần chạy trên khung máy tính và điện thoại, test hiện có phải qua (4 test cũ đã hỏng từ trước vẫn tách riêng).

## 6. Em tự quyết, anh sửa nếu không hợp

- Thứ tự Sổ lỗi → Nghe hiểu → YouTube.
- Nghe hiểu không tính vào điểm bài nộp, chỉ hiện riêng.
- Mặc định nghe 2 lần.
- "Luyện lại các câu sai" không lên bảng xếp hạng.
- Bài cũ không có câu gõ nên không vào sổ lỗi.
- YouTube: giáo viên tự dán phụ đề có mốc, không lấy tự động.
