# Listening bước 1: Giọng đọc AI, trình phát mới, chấm nghe chép — Thiết kế

Ngày: 2026-12-22 · Trạng thái: đã duyệt, đã làm (xem mục 14)

## 1. Mục đích

Học viên (band 4.0–5.0, mục tiêu 6.5) đang nghe giọng máy của trình duyệt: mỗi máy một giọng, chỉ một người nói, và link audio giáo viên nhập bị bỏ qua. Bước này để giáo viên soạn kịch bản, tạo hội thoại nhiều giọng, và học viên nghe đúng file đó ở mọi máy. Đồng thời sửa cách chấm nghe chép.

Các bước Listening sau, thiết kế riêng: (2) bài từ YouTube, (3) sổ lỗi nghe, (4) câu hỏi nghe hiểu dạng IELTS.

## 2. Phạm vi

Làm:
- Soạn hội thoại, chọn giọng, tạo và lưu audio có mốc từng câu.
- Trình phát dùng cho Nghe chép và Shadowing.
- Chấm nghe chép mới, màn kết quả chỉ ra từ sai.

Không làm: YouTube, mp3 tải lên, sổ lỗi, câu hỏi nghe hiểu, chấm nói, phiên âm, giọng đọc từ vựng và PvP.

Cần tránh: học viên tưởng giọng máy dự phòng là giọng chuẩn; mất bài đang soạn vì tạo giọng lỗi; tính lại điểm cũ.

## 3. Các hướng đã cân nhắc

Giọng đọc:
- **Kokoro-82M (anh đã chọn sau khi nghe mẫu).** Apache 2.0, 20 giọng Mỹ, 8 giọng Anh, không cần GPU.
- VieNeu: 25 giọng có sẵn đều là giọng Việt, không hợp bài nghe IELTS.

Nơi chạy:
- **A. Trong trình duyệt máy tính của giáo viên (chọn).** Không thêm máy chủ. Chậm hơn và phải tải model lần đầu.
- B. Dịch vụ Python cạnh backend. Nhanh hơn, nhưng thêm một máy chủ phải trả tiền và trông coi. Dùng nếu A không đạt trên máy thật.
- C. API trả phí. Đơn giản nhất nhưng tốn phí đều và phụ thuộc bên ngoài.

### Đã đo thử

| | Kết quả |
|---|---|
| Bản nén trong Chromium, 1 luồng | Câu 4,7 giây tạo mất 6–7 giây (chậm hơn thời gian thực khoảng 1,3–1,4 lần) |
| 4 luồng | 4 giây. Không chọn: cần chế độ cô lập trang, có thể chặn khung YouTube ở bước 2 |
| Tải lần đầu | Model 92 MB, bộ chạy khoảng 15 MB, giọng 0,5 MB mỗi giọng |
| Độ rõ | Máy nhận dạng chép đúng nội dung các câu thường, giá tiền và số điện thoại. Câu đánh vần tên bị chép lộn xộn, cần người nghe lại |
| Dung lượng | MP3 64 kbps: khoảng 0,5 MB mỗi phút |

Bài 3 phút ước khoảng 4 phút tạo trên máy tương đương máy đo.

**Chưa kiểm chứng:** toàn bộ chuỗi trong trình duyệt gồm bước đổi chữ thành âm và tải model từ Hugging Face; tốc độ trên máy của giáo viên. Đây là việc đầu tiên khi làm. Nếu bài 3 phút mất hơn 10 phút trên máy giáo viên thì dừng lại và chuyển sang B.

## 4. Giáo viên soạn bài

Thêm ô "Kịch bản" vào form Nghe chép, cạnh cách nhập JSON hiện có:

```
A: Good morning, Riverside Sports Centre. How can I help you?
B: Hello, I'd like to book two tickets for Thursday.

A  [Nữ · Anh  ▾]    B  [Nam · Anh  ▾]    Tốc độ [Bình thường ▾]
[Tạo giọng đọc]   đang tạo câu 3/12 · còn khoảng 1 phút

1  A  Good morning, Riverside Sports Centre.   ▶  ↻
2  A  How can I help you?                      ▶  ↻
```

Quy tắc:
- `Tên:` ở đầu dòng là người nói, tối đa 4 người. Không có tên thì là một người đọc.
- App tự chia lượt nói thành câu. Câu dưới 3 từ được ghép với câu kế bên cùng người nói, vì Kokoro đọc câu quá ngắn kém hơn. Giáo viên sửa, gộp, tách được trước khi tạo.
- `▶` nghe thử, `↻` tạo lại riêng câu đó. Sửa chữ hoặc đổi giọng chỉ làm các câu liên quan cần tạo lại.
- Giọng cho chọn: Mỹ `af_heart`, `af_bella`, `af_nicole`, `am_michael`, `am_fenrir`, `am_puck`; Anh `bf_emma`, `bf_isabella`, `bm_george`, `bm_fable`. Hiện tên dễ hiểu, không hiện mã. Hai người nói mặc định khác giọng.
- Nghỉ 0,45 giây giữa các câu.
- Tối đa 6 phút audio mỗi bài, để file nằm dưới giới hạn tải lên 4,5 MB hiện có.

Tạo giọng chạy nền trong trang, form vẫn dùng được. Rời trang khi đang tạo thì hỏi lại. Nút **Lưu** luôn lưu được phần chữ; nếu chưa đủ audio, bài hiện nhãn "Chưa có giọng đọc" và học viên nghe giọng máy.

Trên điện thoại, nút tạo giọng thay bằng "Hãy mở trên máy tính để tạo giọng đọc".

**Bài cũ:** mở sửa bài Nghe chép hoặc Shadowing, chọn giọng, bấm tạo. Không tự tạo hàng loạt.

## 5. Dữ liệu và lưu trữ

- Mỗi bài là **một file MP3** và mốc `startTime`/`endTime` từng câu, lấy từ lúc ghép nên không phải tách.
- Câu giữ cấu trúc JSON hiện có (`text`, `startTime`, `endTime`, `audioUrl`), thêm `speaker` và `voice`. Không cần migration cho bảng bài tập.
- File lưu qua kho media hiện có, loại `sentence_audio` (database đã cho phép). Chỉ giáo viên tải lên được; server kiểm tra đúng là MP3 và tối đa 4 MB. Người đã đăng nhập nghe được.
- "Tạo kèm bài Shadowing" sao chép cả audio và mốc như các trường khác.
- "Xóa toàn bộ dữ liệu" phải xóa cả thư mục audio mới. File cũ sau khi tạo lại audio chưa tự xóa ở bước này.

## 6. Trình phát

- Phát đúng đoạn của câu rồi dừng, không lấn sang câu kế. Tốc độ 0,75–1,5 như hiện tại, không làm méo cao độ.
- Có "Nghe cả đoạn" trước khi chép để nắm ngữ cảnh.
- Đếm số lần học viên bấm nghe lại mỗi câu; lần tự phát đầu không tính.
- Bài chưa có audio, tải lỗi hoặc mất mạng: dùng giọng máy và hiện nhãn "Đang dùng giọng máy".
- Link YouTube/mp3 cũ vẫn chưa phát ở bước này; form ghi rõ "Link này chưa dùng được" thay vì im lặng bỏ qua.

## 7. Chấm nghe chép

Hiện so từ thứ i với từ thứ i, nên thiếu từ đầu của câu 10 từ là 0/10; `student` được chấp nhận cho `students`; từ thừa ở cuối bị bỏ qua.

Mới: căn hai câu ở mức từ, trả về `đúng / thiếu / thừa / thay thế`.

- **Điểm câu** = từ đúng ÷ (từ câu gốc + từ thừa), theo **lần kiểm tra đầu tiên**. Điểm bài là trung bình các câu.
- Từ phải đúng chính tả. Bỏ qua hoa thường và dấu câu.
- Chấp nhận tương đương: rút gọn (`I'm` = `I am`); số và chữ (`15` = `fifteen`, `077` = `oh seven seven`); tiền (`£15` = `fifteen pounds`); chính tả Anh–Mỹ thường gặp (`centre` = `center`).
- Học viên vẫn phải gõ đúng hết mới qua câu. Gợi ý tăng dần như hiện tại nhưng dùng kết quả căn mới.
- Ví dụ: gốc `She wants two tickets`, gõ `She want two tickets` → 75, đánh dấu `want → wants`.

Bài nộp lưu câu gõ lần đầu, danh sách từ sai và số lần nghe lại (các trường này đang có nhưng luôn rỗng), kèm `details.scoringVersion = 2`.

Màn kết quả hiện từng câu: câu gốc, câu của học viên, từ sai được đánh dấu cả màu lẫn ký hiệu, nút nghe lại.

Điểm cũ giữ nguyên. Server vẫn giữ lần điểm cao nhất, nên làm lại bài cũ có thể vẫn hiện điểm cũ.

`PRODUCT.md` và `domain-and-invariants.md` đang ghi fuzzy 80% là bất biến: cập nhật để ghi rõ Nghe chép dùng quy tắc mới. Từ vựng ngữ cảnh và Shadowing giữ nguyên.

## 8. Dọn

Trang kết quả Nghe chép không được liên kết và `/api/ai-feedback` bị xóa, vì màn kết quả mới thay thế và API đó gọi model đã ngừng.

## 9. Thứ tự làm

1. Thử trọn chuỗi Kokoro trên máy giáo viên (cổng quyết định A hay B).
2. Hàm chấm mới và màn kết quả.
3. Lưu audio và trình phát.
4. Soạn kịch bản và tạo giọng.

Bước 2 độc lập, giao được ngay cả khi bước 1 phải đổi hướng.

## 10. Kiểm thử và tiêu chí xong

- Chấm: thiếu từ đầu/giữa/cuối, thừa từ, câu rỗng, từ lặp, rút gọn, số, tiền, Anh–Mỹ. Câu 10 từ thiếu từ đầu được 90; `student` cho `students` là sai.
- Kịch bản: có/không có tên người nói, câu ngắn, dấu chấm trong `Mr.`, `7.30`, giờ và giá tiền; quá 4 người nói.
- Mốc câu: phát từng câu không mất đầu, không lấn câu sau.
- Backend: học viên không tải lên được; file giả MP3 và file quá 4 MB bị từ chối; xóa dữ liệu xóa cả audio.
- Trang: tạo lỗi giữa chừng vẫn lưu được chữ; mất audio thì chuyển giọng máy có nhãn.
- Chạy thật trên máy tính, Android và iPhone. Test hiện có vẫn qua.

## 11. Em tự quyết, anh sửa nếu không hợp

- Chấm theo lần gõ đầu, đúng chính tả từng từ.
- 10 giọng chất lượng cao hơn thay vì cả 28.
- Tối đa 4 người nói và 6 phút mỗi bài.
- Bài cũ không tự tạo giọng hàng loạt.
- Tạo giọng chỉ trên máy tính.

## 12. Lưu ý giấy phép

Kokoro là Apache 2.0. Phần đổi chữ thành âm của bản trình duyệt dựa trên eSpeak NG (GPL 3.0). Bộ mã hóa MP3 `@breezystack/lamejs` là LGPL 3.0, dùng nguyên bản. Dùng trong lớp thì không vướng gì đáng kể; nếu sau này bán hoặc phân phối app, cần xem lại điểm này.

## 13. Để người làm quyết

Bộ mã hóa MP3, cách lưu tạm các câu đã tạo, tên trường JSON phụ, bố cục chi tiết theo bộ giao diện hiện có.

## 14. Khác với bản duyệt

- Nút `↻` thay bằng ô **Cách đọc**: Kokoro luôn đọc cùng một câu ra cùng một kết quả nên tạo lại không đổi gì. Ô này để sửa câu máy đọc sai mà không đổi chữ học viên phải gõ.
- Tạo hai câu song song trên máy từ 4 nhân: đo được khoảng 1 giây cho mỗi giây audio, bài 3 phút khoảng 3 phút.
- "Nghe cả đoạn" chỉ hiện khi cả bài có giọng đọc AI.
- Mỗi dòng kịch bản là một câu riêng nếu xuống dòng; câu ngắn chỉ ghép trong cùng một dòng.
