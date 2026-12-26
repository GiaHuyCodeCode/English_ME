# Nhận xét AI cho Writing và Speaking (Gemini)

Đã chốt: học viên đều từ 18 tuổi (người dùng xác nhận 26/12/2026); key miễn phí hoặc chưa rõ; lớp khoảng 10 người.

## Hướng
1. Gọi Gemini từ trình duyệt: lộ key. Loại.
2. Gọi từ route Next.js: phải tự đọc lại đề và bài, khó lưu cho giáo viên. Loại.
3. **Chọn:** backend đọc đề và bài đã lưu, gọi Gemini, lưu nhận xét Writing vào bài nộp.

## Luật
- Writing: chỉ sau khi nộp (AI không làm hộ bài tính điểm). Một bài viết chỉ gọi một lần; bài đổi thì gọi lại.
- Speaking: sau mỗi lượt nói, tự bấm mới gửi. Bản ghi chỉ đi qua, không lưu.
- AI không đổi điểm; thầy/cô vẫn là người chấm.
- Tối đa 10 lượt mỗi học viên mỗi ngày. Flash trước, hết hạn mức thì Flash-Lite.
- Không có key thì ẩn nút.
- Không gửi tên hay định danh học viên cho Google.

## Rủi ro
| Rủi ro | Phòng vệ |
|---|---|
| Bài viết chứa lệnh cho AI | Bài đặt trong khối dữ liệu, output theo schema, không ảnh hưởng điểm |
| Học viên đọc bài người khác | Kiểm tra chủ bài nộp |
| AI trả sai định dạng | Lọc lại ở server, lỗi thì báo thử lại |
| Hết hạn mức | Đổi model, rồi báo tiếng Việt rõ ràng |
| Gói miễn phí dùng dữ liệu | Ghi rõ trên nút trước khi gửi |
| Ghi nhận xét đè điểm giáo viên chấm cùng lúc | Chỉ thêm khóa `ai` trong details, trong một transaction |
