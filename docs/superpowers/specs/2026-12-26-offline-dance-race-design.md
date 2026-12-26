# Offline: làm bài từ vựng bằng Nhảy hoặc Đua xe

## Mục đích
Khi **không có mạng**, học sinh có thể luyện bài từ vựng bằng game Nhảy (Audition) hoặc Đua xe.

## Phạm vi
- Chỉ bài từ vựng, chỉ khi `navigator.onLine === false`. Lượt đang chơi không bị ngắt khi có mạng lại.
- Không lưu kết quả, không cộng xu, không gọi API.
- Không đổi PvP online, không đổi backend.

## Luật
- Nhảy: mỗi từ một lượt; đúng trong 40% đầu là PERFECT, còn lại GOOD, hết giờ là MISS. Điểm và combo như `AuditionEngine`.
- Đua xe: mỗi từ một khúc cua, tiến/lùi như `RacingEngine`, không có hộp quà. Có 3 xe máy tự chạy.
- Câu hỏi: gợi ý là nghĩa (không có thì ví dụ đã đục từ, rồi đồng nghĩa); gõ từ tiếng Anh. So đáp án như `AnswerNormalizer`.
- Hết lượt: hiện bảng xếp hạng và các từ sai, có nút luyện lại các từ sai.

## Các cách đã cân nhắc
1. **Trọng tài chạy trên máy, phát đúng `ServerMessage` cho `pvpReducer`** (chọn): dùng lại nguyên sân khấu; chép lại công thức điểm sang TypeScript.
2. Vẽ game mới đơn giản cho offline: nhẹ hơn nhưng khác game online mà học sinh quen.
3. Chạy máy chủ PvP trong trình duyệt: phải chuyển cả lớp phòng/kết nối, quá lớn.

## Ràng buộc
- Không thêm thư viện. Chữ trên giao diện là tiếng Việt.
- Mã, hình 3D và nhạc cần cho hai game phải được tải sẵn khi còn mạng.

## Người làm tự quyết
Tên file, bài nhạc offline, nhịp và độ giỏi của xe máy.
