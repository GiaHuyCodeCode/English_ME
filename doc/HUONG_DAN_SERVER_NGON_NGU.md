# Chạy server riêng cho tiếng Trung hoặc tiếng Nhật

Một bộ code chạy được nhiều server, mỗi server dạy một ngôn ngữ. Hai server không dùng chung gì: database, tài khoản, mật khẩu, file nghe và tên miền đều riêng.

| `APP_LANGUAGE` | Server | Giọng máy, nhận dạng giọng nói | Tên trên màn hình |
|---|---|---|---|
| `en` (mặc định) | tiếng Anh, như đang chạy | `en-US` | Mê English |
| `zh` | tiếng Trung | `zh-CN` | Mê 中文 |
| `ja` | tiếng Nhật | `ja-JP` | Mê 日本語 |

Gõ sai giá trị (ví dụ `zh-CN`) thì server báo lỗi và không khởi động.

## 1. Chuẩn bị tên miền

Mỗi server cần một tên miền con riêng, ví dụ `en.tenmien.vn` và `zh.tenmien.vn`.

Không phân biệt hai server bằng cổng (`tenmien.vn:3000` và `tenmien.vn:3001`): cookie đăng nhập không tính đến cổng, đăng nhập server này sẽ đè server kia.

Trỏ mỗi tên miền con (qua nginx, Caddy hoặc Cloudflare Tunnel) vào cổng frontend của stack đó. Cần HTTPS thì trình duyệt mới cho dùng micro. Proxy phải cho WebSocket đi qua đường `/ws/pvp`.

## 2. Tạo file cấu hình `.env.zh`

Đặt ở thư mục gốc, cạnh `docker-compose.yml`. File này không được đưa lên git.

```env
STACK_NAME=mezhongwen
APP_LANGUAGE=zh
FRONTEND_PORT=3001

POSTGRES_DB=chinesetracker
POSTGRES_USER=chinesetracker
POSTGRES_PASSWORD=<mật khẩu database mới>

# Chuỗi ngẫu nhiên, KHÁC server tiếng Anh. Tạo bằng: openssl rand -base64 48
JWT_SECRET=<chuỗi mới>
APP_SEED_ADMIN_PASSWORD=<mật khẩu giáo viên mới>
APP_SEED_STUDENT_PIN=<PIN mặc định mới>

CORS_ALLOWED_ORIGINS=https://zh.tenmien.vn
COOKIE_SECURE=true

# AI chấm bài (không bắt buộc), xem HUONG_DAN_BAT_AI.md
GEMINI_API_KEY=
```

Nếu `JWT_SECRET` giống nhau (hoặc bỏ trống nên cả hai cùng dùng giá trị mặc định), phiên đăng nhập của server này sẽ được server kia chấp nhận là hợp lệ.

`NEXT_PUBLIC_PVP_WS_URL`: để trống. Trang sẽ nối WebSocket qua chính tên miền của nó. Chỉ điền khi backend có địa chỉ riêng, và phải là địa chỉ của backend tiếng Trung.

Dùng thử trên máy cá nhân không có tên miền: bỏ `COOKIE_SECURE` và `CORS_ALLOWED_ORIGINS`, mở server tiếng Anh bằng `http://localhost:3000` và server tiếng Trung bằng `http://127.0.0.1:3001` (hai địa chỉ khác tên nên không đè cookie). Khi đó đặt `CORS_ALLOWED_ORIGINS=http://127.0.0.1:3001`.

## 3. Khởi động

```bash
docker compose -p mezhongwen --env-file .env.zh up -d --build
```

Luôn ghi đủ `-p` và `--env-file` cho mọi lệnh của server tiếng Trung (`logs`, `down`, `up`). Lệnh không có hai tham số này tác động vào server tiếng Anh.

Server tiếng Anh vẫn chạy như cũ bằng `docker compose up -d --build`.

Với tên project `mezhongwen`, Docker tạo volume riêng cho database (`mezhongwen_pgdata`) và file nghe, ảnh (`mezhongwen_media_storage`). Nhớ sao lưu cả hai server.

Nếu không dùng Docker Compose (Render, Vercel, Supabase...):
- Backend: đặt `APP_LANGUAGE=zh`, database mới, `JWT_SECRET` mới, `CORS_ALLOWED_ORIGINS` là tên miền tiếng Trung. Dùng Supabase Storage thì tạo bucket mới và đặt `SUPABASE_STORAGE_BUCKET`.
- Frontend: tạo project mới, đặt `NEXT_PUBLIC_APP_LANGUAGE=zh` rồi build (giá trị này được đóng vào lúc build), `BACKEND_INTERNAL_URL` trỏ về backend tiếng Trung.
- Hai bên phải cùng một ngôn ngữ.

## 4. Database

Database của server `zh`, `ja` bắt đầu trống: không có 24 bài TOEIC, không có lớp học mẫu.

Không trỏ server ngôn ngữ này vào database của ngôn ngữ kia. Backend sẽ dừng lúc khởi động với lỗi Flyway nhắc đến migration `24`. Gặp lỗi đó thì kiểm tra lại `APP_LANGUAGE` và địa chỉ database, không chạy `flyway repair`.

## 5. Nhập nội dung đầu tiên

1. Mở `https://zh.tenmien.vn/teacher/login`, đăng nhập bằng `APP_SEED_ADMIN_PASSWORD`.
2. Thêm học viên (server mới chưa có ai).
3. Tạo bài tập, dán JSON.

Bài từ vựng, ví dụ tối thiểu:

```json
[
  { "word": "你好", "phonetic": "nǐ hǎo", "pos": "int", "core_meaning": "xin chào", "example": "___，很高兴认识你。", "answer": "你好", "synonyms": ["您好"] }
]
```

`phonetic` là pinyin (tiếng Trung) hoặc kana (tiếng Nhật) do giáo viên tự ghi. Phần mềm không tự sinh.

Bài Nghe chép hoặc Shadowing:

```json
{
  "title": "D1 - 打招呼",
  "sentences": [
    { "speaker": "A", "text": "你好！", "vi": "Xin chào!" },
    { "speaker": "B", "text": "你好，很高兴认识你。", "vi": "Chào bạn, rất vui được gặp bạn." }
  ]
}
```

Giọng đọc là giọng máy của thiết bị học viên. Muốn giọng người thật thì dùng bài theo video YouTube.

Bài ngữ pháp: câu ví dụ tiếng Trung vẫn ghi vào khóa `"en"`. Bài xếp từ thành câu cần đặt dấu cách giữa các từ trong `answer`.

## 6. Kiểm tra trên máy học viên

- Máy phải có giọng đọc tiếng Trung hoặc tiếng Nhật (iPhone, Android, Windows: thêm ngôn ngữ trong phần cài đặt giọng nói).
- Nhận dạng giọng nói tùy trình duyệt. Chrome và Safari có hỗ trợ; ở Trung Quốc đại lục, Chrome có thể không dùng được vì gọi dịch vụ của Google.
- Gõ chữ Hán, kana bằng bộ gõ: Enter lúc đang chọn chữ không nộp bài.

## Chưa hỗ trợ trên server `zh`, `ja`

- Giọng đọc AI (chỉ có tiếng Anh).
- Tra từ bôi đen, phiên âm tự động, tự sinh pinyin hoặc kana.
- Sân Tập 2 từ và Tháp IELTS (nội dung tiếng Anh).
- PvP: chưa chỉnh cho chữ Hán, kana (thời gian trận, gợi ý theo chữ cái).
- Gợi ý "bắt đầu bằng chữ cái, có bao nhiêu chữ cái" khi gõ từ vẫn viết theo kiểu tiếng Anh.
- JSON mẫu trong trang giáo viên vẫn là ví dụ tiếng Anh; dùng đúng khung đó và thay nội dung.
- Biểu tượng app và ảnh thương hiệu dùng chung cho mọi server.
- Từ đồng tự (ví dụ 行) và phần ngữ pháp riêng cho tiếng Nhật.
