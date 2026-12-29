# Bật nhận xét AI

Đặt biến môi trường cho **backend** rồi khởi động lại. Không có key thì các nút AI tự ẩn.

| Biến | Bắt buộc | Ghi chú |
|---|---|---|
| `GEMINI_API_KEY` | Có (hoặc key dự phòng) | Lấy ở Google AI Studio. Cần cho góp ý phát âm từ bản ghi |
| `GEMINI_MODELS` | Không | Mặc định `gemini-3.8-flash,gemini-3.5-flash-lite` |
| `AI_FALLBACK_API_KEY` | Không | Groq hoặc dịch vụ tương thích OpenAI. Chỉ xử lý chữ |
| `AI_FALLBACK_BASE_URL`, `AI_FALLBACK_MODEL` | Không | Mặc định Groq, `openai/gpt-oss-120b` |
| `GEMINI_DAILY_LIMIT` | Không | Lượt mỗi học viên mỗi ngày, mặc định 10 |

## Điều cần biết
- Học viên phải từ 18 tuổi (điều khoản Gemini API). Có học viên dưới 18 thì không đặt key Gemini.
- Bản miễn phí có thể dùng nội dung gửi lên để cải thiện sản phẩm. Màn hình học viên đã ghi rõ.
- Tên học viên không được gửi đi. Bản ghi âm chỉ gửi khi học viên bấm, và không được lưu.
- Model và hạn mức thay đổi thường xuyên; xem trong AI Studio.
