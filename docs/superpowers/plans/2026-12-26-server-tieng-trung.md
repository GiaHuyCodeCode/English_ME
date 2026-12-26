# Server riêng theo ngôn ngữ: tiếng Trung trước, tiếng Nhật sau

Người dùng chốt: mỗi ngôn ngữ như một server riêng, không trộn lẫn; ưu tiên Trung rồi Nhật.

## Cách làm
Một bộ code, mỗi ngôn ngữ một bản chạy riêng (database, tài khoản, JWT secret, tên miền riêng).
Đã loại: gộp chung database rồi lọc theo ngôn ngữ (một chỗ quên lọc là lẫn dữ liệu).

- `APP_LANGUAGE` (backend) và `NEXT_PUBLIC_APP_LANGUAGE` (frontend): `en` (mặc định), `zh`, `ja`.
- Chấm chữ theo **loại chữ viết** (Hán, kana): mỗi ký tự là một từ, không tính dấu câu, không cần cấu hình. Chữ Latin chấm như cũ.

## Gói việc
1. Chấm điểm: dictation, viết câu, điền nghe, shadowing, lỗi chính tả từ vựng, đếm từ, ví dụ bị lộ đáp án.
2. Cấu hình server: giọng đọc và nhận dạng giọng nói, `lang`, chữ trên màn hình, AI, bộ gõ (Enter khi đang chọn chữ), dữ liệu mẫu, cách triển khai.

## Rủi ro
| Rủi ro | Phòng vệ |
|---|---|
| Server tiếng Anh đổi hành vi | Mặc định `en`; test cũ giữ nguyên |
| Dời V24 làm hỏng database đang chạy | Không sửa nội dung file; bản `en` vẫn nạp đúng chỗ mới |
| TS và Java chấm lệch | Ví dụ CJK trong bộ test dùng chung |
| Hai bản dùng chung cookie | Mỗi bản một tên miền con, ghi trong hướng dẫn |

## Để sau
PvP, thời gian trong trận, gợi ý theo chữ cái, từ điển bôi đen, sinh pinyin tự động, từ đồng tự (行), phần ngữ pháp riêng cho tiếng Nhật.
