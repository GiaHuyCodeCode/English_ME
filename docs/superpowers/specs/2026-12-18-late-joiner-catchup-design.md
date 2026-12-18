# Thiết kế: Bù bài và SRS cá nhân cho học viên vào giữa chừng

Ngày: 2026-12-18 · Trạng thái: chờ anh duyệt

## 1. Vì sao làm

Học viên vào lớp giữa chừng đang bị ngập. Gốc rễ nằm ở hai chỗ trong code:

- `VocabularySessionService.dueCards()` coi mọi thẻ **chưa có lịch** là **đến hạn ngay**. Em mới chưa có dòng `vocab_progress` nào nên nhận cả kho từ cùng lúc, bị recall từ chưa từng học. Hệ quả: không còn Recall Active và không còn Spaced Repetition, em nản và bỏ.
- Lịch ôn của lớp (`daily-review-<ngày>` ở mốc +1, +3, +10, +24, +54 ngày kể từ ngày tạo bài, `SR_MILESTONE_DAYS` trong `AssignmentService`) tính theo ngày trên lịch, không theo thời điểm từng em học.

Mục tiêu: em vào giữa chừng **vẫn theo kịp bạn** và vẫn nhận bài giáo viên giao như mọi người, mà mỗi từ vẫn đi đủ chu trình học, ôn giãn cách, recall.

Học sinh ít khi tự học lại, nên hệ thống phải **tự đưa** bài cũ vào mỗi ngày.

## 2. Mục tiêu, không mục tiêu, điều không được xảy ra

**Mục tiêu**
- Em vào muộn nhận bài bù tự động, bài nào thể loại nào thì bù thể loại đó.
- SRS cá nhân tính từ **ngày em hoàn thành**, không bám lịch lớp.
- Giáo viên có công tắc chế độ SRS cho lớp: **theo lớp** hoặc **theo lộ trình cá nhân**.

**Không mục tiêu**
- Không chỉnh khoảng cách SRS trong cài đặt (giữ `STAGE_INTERVALS = {1, 3, 7, 14, 30}`).
- Không có bài kiểm tra đầu vào (placement).
- Không có "bài bù nhẹ" thêm vào ngày đã có bài mới của thể loại đó.
- Không đổi cách các em vào đúng ngày học theo lớp.

**Điều không được xảy ra (anti-goal)**
- Em bị recall từ chưa từng được giới thiệu.
- Em làm hai bài ôn cho cùng một từ (lớp và cá nhân).
- Em bù bài làm biến dạng Bảng Vàng tuần của lớp.
- Mất tiến độ SRS đang có của em.

## 3. Luật

### 3.1 Công tắc chế độ SRS (giáo viên)

Một cài đặt cho cả lớp, lưu ở `ghost_pace_configs` (cùng chỗ với `auto_sr_enabled`):

| Giá trị | Ý nghĩa |
| --- | --- |
| `class` (mặc định, như hiện tại) | Mọi em theo lịch ôn của lớp. Không bù bài. |
| `personal` | Học viên vào muộn được bù bài và chạy SRS cá nhân cho phần học bù. Em theo lớp từ đầu vẫn ôn theo lịch lớp cho các bài cùng ngày. |

Giao diện: một thẻ trong `teacher/settings`, làm theo mẫu công tắc Auto SR đang có, kèm một dòng giải thích cho từng chế độ.

### 3.2 Bài nào là "bài bù" của em

Bài `A` là bài bù của em `S` khi:
- `A` có ngày tạo (giờ VN) **trước** ngày `S` vào lớp (`students.created_at`),
- `A` không ẩn và chưa phải bài tương lai,
- `A` không thuộc loại `repetition` (bài ôn của lớp không bù),
- `S` chưa nộp `A`.

### 3.3 Mỗi ngày em nhận gì

Lần đầu em mở danh sách bài trong ngày (giờ VN), với **từng thể loại** `type` đang có bài bù:
1. Nếu lớp **có bài thể loại đó hôm nay** (hiện với em): không giao bài bù cho thể loại đó.
2. Nếu thể loại đó đã có một bài bù **đang mở** (chưa nộp): giữ nguyên, không đổi.
3. Ngược lại: giao **bài bù có ngày tạo xa nhất trong quá khứ** (cũ nhất) mà em chưa được giao.

Một thể loại có tối đa **một** bài bù mở tại một thời điểm. Danh sách của em = bài lớp hôm nay + các bài bù.

### 3.4 SRS cá nhân

Em hoàn thành bài bù từ vựng ngày `D`:
- Các thẻ vào `vocab_progress` của em ở stage 1 với `next_review_date = D + 1 ngày`.
- Mỗi lần ôn xong: `next_review_date = ngày ôn xong + STAGE_INTERVALS[stage kế]`, đúng cơ chế đang có trong `VocabularyService`. Ôn trễ thì lịch dịch theo.
- Từ em đã có tiến độ (do học ở bài khác) thì **không bị hạ stage**.

Sửa gốc rễ: ở chế độ `personal`, `dueCards()` chỉ trả những thẻ **đã có dòng tiến độ và đến hạn**. Thẻ chưa từng được học không còn tự thành "đến hạn".

### 3.5 Ẩn phần ôn của lớp cho phần học bù

Trong chế độ `personal`, với em vào muộn, bài `daily-review-<ngày>` của lớp chỉ giữ các thẻ thuộc **bài em theo lớp** (bài tạo từ ngày em vào). Thẻ thuộc bài em học bù bị ẩn, vì đã có lịch cá nhân. Nếu không còn thẻ nào thì ẩn cả bài ôn đó với em.

### 3.6 Điểm và xếp hạng

Bài bù **không tính vào Bảng Vàng tuần và đua Ghost** (xem 7, quyết định của mình).

### 3.7 Đổi công tắc

- `class` sang `personal`: em vào muộn bắt đầu nhận bài bù từ ngày kế tiếp (hoặc lần mở sau). Tiến độ cũ giữ nguyên.
- `personal` sang `class`: ngừng giao bài bù mới và ngừng hiện bài bù đang mở. Dữ liệu bù và tiến độ giữ nguyên, bật lại thì chạy tiếp.

## 4. Mô hình dữ liệu

Migration mới (`V18`):

- `ghost_pace_configs.srs_mode VARCHAR(16) NOT NULL DEFAULT 'class' CHECK (srs_mode IN ('class','personal'))`
- Bảng `student_catchup`:
  - `id`, `student_id` (FK students, ON DELETE CASCADE),
  - `assignment_id` (FK assignments, ON DELETE CASCADE),
  - `granted_on DATE NOT NULL`, `completed_at TIMESTAMPTZ NULL`,
  - `UNIQUE (student_id, assignment_id)`.

Dùng khóa ngoại cascade để xóa bài dọn luôn các dòng bù, tránh dữ liệu mồ côi như báo cáo xóa bài trước đây đã nêu (`doc/BAO_CAO_SANH_NHIEM_VU_VOCABULARY.md`).

## 5. Các phần chạm tới

| Phần | Việc |
| --- | --- |
| `AssignmentService.listAssignments` (đường của học viên) | Thêm bài bù vào danh sách của em theo 3.3. Cấp bài bù bằng cách lười một lần mỗi ngày (giống auto SR). Khóa theo từng em để tránh cấp trùng. |
| `AssignmentService` (bài ôn lớp) | Lọc thẻ `daily-review-*` theo 3.5 cho em vào muộn ở chế độ `personal`. |
| `SubmissionService` | Khi em nộp bài bù: đặt `completed_at`, loại khỏi Bảng Vàng và đua theo 3.6. |
| `VocabularySessionService.dueCards` | Theo 3.4. |
| `VocabularyService` | Khởi tạo tiến độ cá nhân khi em xong bài bù từ vựng. |
| `ghost_pace_configs`, endpoint và `teacher/settings` | Công tắc chế độ SRS. |
| Giao diện học viên | Nhãn **Bài bù** kèm ngày gốc ("bài ngày 12/11"), chỉ báo "Còn N bài nữa là em theo kịp lớp". |
| Giao diện giáo viên | Đủ để thấy mỗi em còn bao nhiêu bài bù (bản tối thiểu: một cột trong danh sách học viên). |

## 6. Cách xây (Approaches)

- **P. Tính ngay lúc đọc, không lưu.** Không thêm bảng, nhưng bài bù đổi theo thời điểm đọc và khó giải thích cho giáo viên.
- **Q. Nhân bản bài thành bài riêng cho từng em.** Dùng lại luồng cũ nhưng làm ngập danh sách bài và nhân các lỗi dữ liệu mồ côi.
- **R. Bảng giao bù riêng cho từng em.** Ổn định, giải thích được, xóa bài dọn được qua cascade.

Chọn **R**. (Anh chưa nói rõ chọn, nhưng đã đi tiếp từ đề xuất này.)

## 7. Quyết định của mình, anh sửa nếu cần

1. Công tắc là **một cài đặt cho cả lớp**, không đặt riêng từng em.
2. "Thể loại" = trường `type` của bài. Không dùng `skill`.
3. Khoảng cách SRS cố định `{1, 3, 7, 14, 30}`.
4. Bài bù **không** vào Bảng Vàng tuần và Ghost. Phần thưởng cá nhân (XP, gacha) thì cần người xây kiểm tra `RewardService` và quyết định tiếp.
5. Học viên vào lớp trước khi bật công tắc và chưa học hết bài cũ cũng được tính là "vào muộn" theo 3.2. Bật công tắc tức là họ bắt đầu nhận bài bù, đây là ý định của tính năng. Mình không giới hạn theo ngày bật như `auto_sr_since`.
6. Bài `repetition` không bù (bài ôn do hệ thống sinh).

## 8. Kiểm thử

- Cấp bài bù: ngày có bài thể loại đó thì không cấp, ngày không có thì cấp bài cũ nhất, bài mở được giữ qua ngày, không cấp trùng khi hai lần đọc đồng thời.
- Em có nhiều thể loại bù cùng lúc: mỗi thể loại một bài.
- `dueCards()` chế độ `personal`: em mới không nhận thẻ chưa học. Chế độ `class` giữ nguyên hành vi cũ.
- Hoàn thành bài bù từ vựng: ngày ôn đầu = ngày xong + 1, ôn trễ thì dịch lịch, từ đã có tiến độ không bị hạ stage.
- Lọc `daily-review` theo 3.5, kể cả bài ôn trộn thẻ từ bài lớp và bài bù.
- Xóa bài: các dòng `student_catchup` biến mất, không sót thẻ.
- Đổi công tắc qua lại giữ nguyên dữ liệu.

## 9. Việc để người xây tự quyết

Cách đếm "còn N bài để theo kịp", thứ tự hiển thị bài bù trong danh sách, câu chữ nhãn, và các chi tiết kỹ thuật như tên endpoint hay cách khóa theo từng em.
