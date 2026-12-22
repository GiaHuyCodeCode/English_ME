# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Học viên (4 người mặc định):** Minh Uyên, Khả Nhi, Ngọc Huy, Dương Lâm. Sử dụng trên cả **máy tính (chính)** và **điện thoại (quan trọng ngang nhau)** để làm bài tập hàng ngày và ôn từ vựng.
- **Giáo viên (1 tài khoản quản trị — Admin):** Sử dụng chủ yếu trên máy tính (và kiểm tra nhanh trên điện thoại) để tạo/sửa bài tập, theo dõi tiến độ từng học viên, xuất bản bài ôn tập Spaced Repetition (SR), và quản lý điểm số.

## Product Purpose

**Mê English** là nền tảng học và theo dõi luyện tập tiếng Anh cho lớp học nhóm nhỏ có giáo viên kèm sát. Học viên luyện tập mỗi ngày qua 8 dạng bài tập chuyên biệt (từ vựng, ngữ cảnh, viết lại câu, trắc nghiệm, nghe chép Dictation, luyện nói Shadowing, ngữ pháp PDF, ôn tập Spaced Repetition 5 mốc `1–3–7–14–30 ngày`); giáo viên theo dõi độ chính xác, thời gian làm bài và lỗi sai phổ biến để điều chỉnh bài giảng.

## Positioning

Khác với ứng dụng học đại trà kiểu game-hóa nặng tính giải trí, Mê English kết nối trực tiếp lịch học do giáo viên thiết kế với dữ liệu luyện tập thực tế của từng học viên trong lớp: chấm điểm fuzzy-match 80% (riêng nghe chép chấm đúng chính tả từng từ), đồng bộ 5 mốc lặp lại ngắt quãng, và theo dõi từng câu nghe chép / phát âm trên cùng một nguồn dữ liệu PostgreSQL.

## Operating Context

- **Chế độ hiển thị:** Ưu tiên **Dark mode trước** (nền xanh đen "vũ trụ") cho các buổi học và chấm bài buổi tối; Light mode sẽ được bổ sung ở giai đoạn sau.
- **Thiết bị:** Desktop là môi trường làm việc chính; Mobile (`390px`–`430px`) phải vận hành trơn tru tương đương cho học viên làm bài nghe/nói/từ vựng và giáo viên xem nhanh.
- **Ngôn ngữ giao diện:** Tiếng Việt làm ngôn ngữ điều hướng và hướng dẫn chính; thuật ngữ học thuật tiếng Anh (Dictation, Shadowing, Spaced Repetition, IPA) giữ nguyên có chủ đích, không pha trộn tùy tiện.

## Capabilities and Constraints

- **8 dạng bài tập & logic bất biến:** `vocabulary`, `multiple_choice`, `vocab_context`, `rewrite_vocab`, `dictation`, `shadowing`, `grammar` (PDF), `repetition` (SR 5 stage). Thuật toán fuzzy match 80% (trừ `dictation`: căn từ, đúng chính tả), `useSpeechRecognition` session guard, API routes `/api/*`, và `src/lib/local-store.ts` phải giữ nguyên hành vi.
- **Kiến trúc route:** Tách khu vực Giáo viên khỏi query-param `/?tab=` thành các route riêng rõ ràng (`/teacher/*`), giữ `/` điều hướng phù hợp cho Admin.
- **Gamification chức năng:** Giữ các tính năng động lực (streak, XP, leaderboard lớp, ghost pace, cổ vũ bạn học) nhưng thể hiện tiết chế ở UI bên ngoài (khung chiến đấu được phép phong phú hơn), rõ số liệu, không emoji thay icon và không hiệu ứng nhấp nháy gây nhiễu.
- **Tài khoản & bảo mật:** Đăng nhập theo vai trò (`admin` mật khẩu / `student` chọn tên + PIN), khóa màn hình giáo viên (`TeacherLockScreen`), không lộ mật khẩu mặc định hoặc chi tiết hạ tầng (như "PostgreSQL Backend") lên UI người dùng.

## Brand Commitments

- Tên thương hiệu duy nhất: **Mê English** (viết như vậy, không viết hoa toàn bộ). Cổng giáo viên giữ hậu tố "ADMIN".
- Chủ đề: **"Vũ trụ nhà Mê"**. Linh vật: **Chú heo Chibi** (tên chưa đặt), xuất hiện ít và đúng lúc: đăng nhập, màn chờ máy chủ, trạng thái rỗng/lỗi, hoàn thành bài; **không** xuất hiện trong lúc làm bài.
- Màu chủ đạo: **Pink Guava** (Charleston `#1E3309`, Citron `#849A28`, Cerise `#E23260`, Deep Blush `#F2678E`, Light Pink `#FCA9AA`). Hồng dùng làm nền nút hoặc chữ trên nền tối, không làm chữ nhỏ trên nền sáng. Màu hồng không dùng để báo lỗi.
- Phạm vi: chủ đề áp cho UI bên ngoài. **Khung chiến đấu/bài tập (tên hero, boss, roster, Đấu trường) giữ nguyên**, không đổi theo chủ đề.
- Loại bỏ hoàn toàn bộ nhận diện cũ ("Floral Dusk", "Bloom", "ME ENG", "VTNM", "EnglishTracker" trong UI người dùng) cùng các ảnh hoa nền và hệ icon hoa rời rạc.

## Evidence on Hand

- Mã nguồn Next.js 14 App Router (`src/app/**`), BFF API routes (`src/app/api/**`), 100 unit tests đang pass (`src/tests/shadowing-logic.test.mjs`, `src/tests/speech-recognition-session.test.mjs`).
- Không dùng ảnh stock hoặc số liệu tiếp thị giả lập; mọi số liệu hiển thị đến từ dữ liệu thực trong store/backend hoặc trạng thái rỗng hướng dẫn người dùng.

## Product Principles

1. **Rõ việc trước, trang trí sau:** Người học mở app là thấy ngay bài cần làm, hạn ôn từ đến kỳ, và thao tác bắt đầu; giáo viên thấy ngay tiến độ lớp và công cụ tạo/chấm bài.
2. **Nhất quán giữa desktop và mobile:** Cùng một hệ điều khiển, vùng chạm tối thiểu `44px` trên mobile, không cắt chữ, không che khuất thanh điều khiển khi làm bài nghe/nói.
3. **Phản hồi chính xác và bình tĩnh:** Đúng/sai, từ sai, độ chính xác %, và thời gian dùng kiểu số thẳng hàng (`tabular-nums`), màu trạng thái có ý nghĩa rõ ràng, không hiệu ứng phát sáng hay rung lắc thừa.
4. **Một hệ thành phần duy nhất:** Mọi nút, thẻ, tab, ô nhập, bảng, trạng thái rỗng/đang tải dùng chung bộ UI primitives, hỗ trợ đầy đủ bàn phím và trình đọc màn hình.
