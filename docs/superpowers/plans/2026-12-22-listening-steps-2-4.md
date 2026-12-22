# Listening bước 2–4 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Sổ lỗi nghe, câu hỏi nghe hiểu, bài từ YouTube.

**Architecture:** Hàm thuần trong `src/lib/` (có test) + trang/khối giao diện mỏng. Không bảng mới: sổ lỗi tính lại từ `dictationResults` đã lưu; câu hỏi nằm ở `questions` có sẵn của bài; YouTube dùng `DictationSentence` hiện có (`startTime`/`endTime`) cộng `videoId` ở câu.

**Spec:** `docs/superpowers/specs/2026-12-22-listening-steps-2-4-design.md`

## Global Constraints
- Chữ giao diện tiếng Việt; dấu hiệu không chỉ bằng màu; vùng chạm ≥ 44px; ngày theo giờ Việt Nam (`toLocalDateString`).
- Điểm bài nộp vẫn là điểm nghe chép; nghe hiểu nằm riêng ở `details.comprehension`.
- Không tải/tách audio YouTube; chỉ IFrame Player API.
- Cài đặt lượt nghe (`plays`: 1, 2 hoặc 0 = không giới hạn) nằm trên từng câu hỏi (`questions[].plays`), vì bài tập không có cột cài đặt riêng. Câu trả lời điền chỗ trống chấm theo `answer` và `accept[]` sau khi chuẩn hóa (chữ thường, bỏ dấu câu); client và server dùng cùng quy tắc.

## Review Focus
- Bài nộp lại điểm thấp hơn: nghe hiểu không ghi đè (cùng nhánh KEPT_BEST).
- Học viên gửi điểm nghe hiểu giả: server tự chấm lại.
- Mốc YouTube đi lùi hoặc thiếu: tách vẫn ra danh sách hợp lệ + cảnh báo.
- Video bị chặn: câu vẫn nghe được bằng giọng máy có nhãn.
- Bài không có câu hỏi: luồng cũ không đổi.

### Task 1: Phân loại lỗi (`src/lib/listening-errors.ts`) + test
### Task 2: Trang Sổ lỗi nghe + luyện lại câu sai + lối vào + trang lỗi cả lớp của giáo viên
### Task 3: Nghe hiểu: kiểu dữ liệu, chấm (`src/lib/listening-questions.ts`), khối soạn, chặng nghe hiểu, kết quả, backend chấm lại + test
### Task 4: YouTube: tách phụ đề (`src/lib/youtube-script.ts`), trình phát (`src/lib/youtube-player.ts`), form soạn, tích hợp trình phát học viên
### Task 5: Kiểm thử trọn vòng bằng trình duyệt, test toàn bộ, build, đẩy nhánh
