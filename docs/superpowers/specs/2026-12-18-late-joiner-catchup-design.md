# Thiết kế: SRS theo ngày nộp của từng học viên và bù bài cho học viên vào giữa chừng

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
- SRS của **mọi học viên, cũ lẫn mới**, tính từ **ngày em nộp thật**, không bám lịch lớp. Học viên cũ làm trễ bài ôn thì các mốc sau dịch theo.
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
| `personal` | **Mọi học viên** chạy SRS theo ngày nộp thật của chính mình. Lịch ôn chung `daily-review-*` không còn phát. Học viên vào muộn còn được bù bài (3.3). |

Cùng thẻ này có **hai số** giáo viên chỉnh, dùng khi chế độ là `personal`:

| Cài đặt | Mặc định | Ý nghĩa |
| --- | --- | --- |
| Số bài bù tối đa | **3** | Số bài bù chưa nộp mà một em có cùng lúc, tính chung mọi thể loại. |
| Số từ bù tối đa | **24** | Tổng số từ của các bài từ vựng bù chưa nộp mà em có cùng lúc. 24 từ ≈ một bài từ vựng hiện tại. |

Giao diện: một thẻ trong `teacher/settings`, làm theo mẫu công tắc Auto SR đang có, kèm một dòng giải thích cho từng chế độ và hai ô nhập số. Giá trị hợp lệ: số bài từ 1 đến 10, số từ từ 1 đến 200.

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

Học viên vẫn thấy mọi bài đã mở như hiện nay. Bài bù **không thay đổi quyền xem**, mà **đánh dấu** những bài cũ em cần làm ngay: chúng được đưa lên đầu danh sách việc cần làm kèm nhãn "Bài bù".

Cấp bài theo hai vòng, và mỗi lần cấp phải giữ hai trần của giáo viên (3.1):
- **Vòng 1:** mỗi thể loại chưa có bài bù mở thì lấy một bài cũ nhất của thể loại đó. Bài từ vựng đứng trước, sau đó theo ngày tạo cũ nhất.
- **Vòng 2:** còn chỗ trống thì lấy thêm bài cũ nhất còn lại, bất kể thể loại, cho đến khi đầy trần. Nhờ vòng này, trần số từ mới thật sự có tác dụng (ví dụ nhiều bài từ vựng ngắn cùng mở).
- Tổng số bài bù đang mở không vượt **số bài bù tối đa**.
- Tổng số từ của các bài từ vựng bù đang mở không vượt **số từ bù tối đa**. Một bài từ vựng bù mới chỉ được cấp khi cộng thêm số từ của nó vẫn nằm trong trần. Ngoại lệ: nếu em chưa có bài từ vựng bù nào mở và bài cũ nhất có nhiều từ hơn trần, vẫn cấp bài đó một mình, nếu không bài này sẽ chặn mãi hàng đợi.

Em nộp bài bù nào thì chỗ đó trống ra, hôm sau (hoặc lần mở kế) hệ thống cấp bài mới cho chỗ trống. Danh sách của em = bài lớp hôm nay + các bài bù.

### 3.4 SRS cá nhân (chế độ `personal`, mọi học viên)

**Mốc bắt đầu:** em nộp một bài từ vựng (bài lớp hoặc bài bù) vào ngày `D` (giờ VN). Hiện nay hệ thống ghi một bài nộp vào **ngày tạo bài**, kể cả em làm trễ vài ngày (`creationDaySubmissionTime`). Vì vậy thêm một cột `submissions.completed_at` lưu thời điểm nộp thật. Cột này chỉ được ghi **vào lúc nộp, khi lớp đang ở chế độ `personal`**; bài nộp ở chế độ `class` để trống và giữ giờ theo lịch lớp. Nhờ vậy việc đổi công tắc về sau không làm lệch hay đếm đôi các lần ôn đã có. Một câu sai ở bài bù không hạ stage của từ em đã học ở bài khác (tính là "khó", giữ stage). Các thống kê khác (chuỗi ngày, tiến độ lớp) giữ nguyên cách tính cũ. Các thẻ của bài vào `vocab_progress` của em ở stage 1, `next_review_date = D + 1 ngày`.

**Mốc tiếp theo:** mỗi lần em ôn xong một thẻ, `next_review_date = ngày ôn xong + STAGE_INTERVALS[stage kế]` với `{1, 3, 7, 14, 30}`. Đây là cơ chế đang có trong `VocabularyService`, nên **ôn trễ thì lịch dịch theo**.

Ngày ôn luôn tính theo **ngày** giờ VN (đến hạn từ đầu ngày), không theo giờ phút.

Ví dụ: bài nộp ngày 10, đến hạn ôn ngày 11. Học viên cũ làm trễ, ôn ngày 12 và đạt, thì lần ôn kế (cách 3 ngày) là ngày 15. Với bạn ôn đúng ngày 11 thì lần kế là ngày 14. Hai bạn có lịch khác nhau, và mỗi bạn đều đúng khoảng cách.

**Học viên đã có tiến độ từ trước:** giữ nguyên `next_review_date` hiện có. Từ lần ôn kế tiếp trở đi mới tính theo ngày ôn thật. Không hạ stage của từ đã có tiến độ.

**Em thấy bài ôn ở đâu:** một mục **"Ôn hôm nay"** riêng cho từng em, sinh từ các thẻ của em đã đến hạn (đúng luồng "Ôn từ đến hạn" đang có). Đây không phải một dòng `assignments`.

**Sửa gốc rễ:** `dueCards()` ở chế độ `personal` chỉ trả những thẻ **đã có dòng tiến độ và đến hạn**. Thẻ chưa từng học không còn tự thành "đến hạn".

**Chống ngập khi nghỉ lâu:** số thẻ ôn trễ hiện mỗi ngày bị chặn (mặc định 30), thẻ trễ lâu nhất lên trước, phần còn lại sang ngày sau. Con số 30 là quyết định của mình (xem 7).

### 3.5 Bài ôn chung của lớp

Ở chế độ `personal`: hệ thống **không phát** bài `daily-review-*` mới (tắt auto SR và `publishSr`), và các bài `daily-review-*` đã phát không còn hiện cho học viên. Lịch sử nộp cũ giữ nguyên. Nhờ vậy mỗi từ chỉ có một đường ôn, là đường cá nhân của em, và không có chuyện ôn hai lần.

### 3.6 Điểm và xếp hạng

Bài bù **không tính vào Bảng Vàng tuần và đua Ghost** (xem 7, quyết định của mình).

### 3.7 Đổi công tắc

- `class` sang `personal`: bài `daily-review-*` ngừng phát và ngừng hiện. Mỗi em chạy lịch riêng từ `next_review_date` đang có. Học viên vào muộn bắt đầu nhận bài bù. Tiến độ cũ giữ nguyên.
- `personal` sang `class`: auto SR phát lại như cũ, ngừng giao bài bù mới và ngừng hiện bài bù đang mở. Dữ liệu bù và tiến độ giữ nguyên, bật lại thì chạy tiếp.

## 4. Mô hình dữ liệu

Migration mới (`V18`):

- `ghost_pace_configs.srs_mode VARCHAR(16) NOT NULL DEFAULT 'class' CHECK (srs_mode IN ('class','personal'))`
- `ghost_pace_configs.catchup_max_assignments INT NOT NULL DEFAULT 3 CHECK (catchup_max_assignments BETWEEN 1 AND 10)`
- `ghost_pace_configs.catchup_max_words INT NOT NULL DEFAULT 24 CHECK (catchup_max_words BETWEEN 1 AND 200)`
- Bảng `student_catchup`:
  - `id`, `student_id` (FK students, ON DELETE CASCADE),
  - `assignment_id` (FK assignments, ON DELETE CASCADE),
  - `granted_on DATE NOT NULL`, `completed_at TIMESTAMPTZ NULL`,
  - `UNIQUE (student_id, assignment_id)`.
- `submissions.completed_at TIMESTAMPTZ NULL`: thời điểm nộp thật, dùng cho SRS ở chế độ `personal`.

Dùng khóa ngoại cascade để xóa bài dọn luôn các dòng bù, tránh dữ liệu mồ côi như báo cáo xóa bài trước đây đã nêu (`doc/BAO_CAO_SANH_NHIEM_VU_VOCABULARY.md`).

## 5. Các phần chạm tới

| Phần | Việc |
| --- | --- |
| `AssignmentService.listAssignments` (đường của học viên) | Thêm bài bù vào danh sách của em theo 3.3. Cấp bài bù bằng cách lười một lần mỗi ngày (giống auto SR). Khóa theo từng em để tránh cấp trùng. |
| `AssignmentService` (auto SR và `publishSr`) | Ở chế độ `personal`: không phát `daily-review-*` mới, ẩn các bài đã phát khỏi danh sách học viên (3.5). |
| `SubmissionService` | Khi em nộp bài bù: đặt `completed_at`, loại khỏi Bảng Vàng và đua theo 3.6. |
| `VocabularySessionService.dueCards` | Theo 3.4. |
| `VocabularyService` | Khởi tạo tiến độ theo ngày nộp thật khi em nộp bài từ vựng (bài lớp hoặc bù). Giới hạn số thẻ ôn trễ mỗi ngày. |
| `ghost_pace_configs`, endpoint và `teacher/settings` | Công tắc chế độ SRS và hai số bài bù tối đa, từ bù tối đa. |
| Dữ liệu học viên tải về (`/bootstrap`) | Thêm khóa `catchup` (các bài bù đang mở và số bài còn lại). Danh sách `assignments` giữ nguyên, trừ việc ẩn `daily-review-*` ở chế độ `personal`. |
| Giao diện học viên | Mục **Ôn hôm nay** (3.4). Nhãn **Bài bù** kèm ngày gốc ("bài ngày 12/11"), chỉ báo "Còn N bài nữa là em theo kịp lớp". |
| Giao diện giáo viên | Bản tối thiểu: mỗi em còn bao nhiêu bài bù và bao nhiêu thẻ ôn đang trễ. Giáo viên không còn thấy bài ôn chung của lớp trong chế độ này. |

## 6. Cách xây (Approaches)

- **P. Tính ngay lúc đọc, không lưu.** Không thêm bảng, nhưng bài bù đổi theo thời điểm đọc và khó giải thích cho giáo viên.
- **Q. Nhân bản bài thành bài riêng cho từng em.** Dùng lại luồng cũ nhưng làm ngập danh sách bài và nhân các lỗi dữ liệu mồ côi.
- **R. Bảng giao bù riêng cho từng em.** Ổn định, giải thích được, xóa bài dọn được qua cascade.

Chọn **R**. (Anh chưa nói rõ chọn, nhưng đã đi tiếp từ đề xuất này.)

## 7. Quyết định của mình, anh sửa nếu cần

1. Công tắc là **một cài đặt cho cả lớp**, không đặt riêng từng em. Chế độ `personal` áp dụng cho mọi học viên.
2. "Thể loại" = trường `type` của bài. Không dùng `skill`.
3. Khoảng cách SRS cố định `{1, 3, 7, 14, 30}`.
4. Bài bù **không** vào Bảng Vàng tuần và Ghost. Phần thưởng cá nhân (XP, gacha) thì cần người xây kiểm tra `RewardService` và quyết định tiếp.
5. Học viên vào lớp trước khi bật công tắc, nếu chưa học hết bài cũ, cũng được tính là "vào muộn" theo 3.2. Bật công tắc tức là họ bắt đầu nhận bài bù, đây là ý định của tính năng. Mình không giới hạn theo ngày bật như `auto_sr_since`.
6. Bài `repetition` không bù (bài ôn do hệ thống sinh).
7. Hai trần bù tính trên bài **đang mở cùng lúc** (không phải tổng mỗi ngày). Vì em nộp bài nào thì chỗ trống được cấp bù, hiệu quả gần như "tối đa mỗi ngày" nhưng không đẩy việc dồn cho em đang bận. Ưu tiên khi hết chỗ: bài từ vựng trước, rồi bài cũ nhất.
8. Hạn mức **30 thẻ ôn trễ mỗi ngày** là con số mình đặt để tránh ngập sau khi nghỉ lâu. Chưa có số liệu, anh có thể đổi hoặc bỏ.
9. Bài bù chỉ áp dụng cho bài tạo **trước ngày em vào lớp**. Học viên cũ bỏ lỡ một bài sau khi đã vào lớp thì không được bù tự động.

## 8. Kiểm thử

- Hai trần: cấu hình 3 bài và 24 từ. Em có bài từ vựng 24 từ đang mở thì không cấp thêm bài từ vựng bù. Có đủ 3 bài mở thì không cấp thêm. Bài cũ nhất 30 từ (vượt trần) được cấp khi em chưa có bài từ vựng bù nào mở. Đổi cấu hình thì áp dụng ở lần cấp kế, không rút bài đang mở.
- Cấp bài bù: ngày có bài thể loại đó thì không cấp, ngày không có thì cấp bài cũ nhất, bài mở được giữ qua ngày, không cấp trùng khi hai lần đọc đồng thời.
- Em có nhiều thể loại bù cùng lúc: mỗi thể loại một bài.
- Chế độ `personal`: học viên cũ ôn trễ một ngày thì mốc sau dịch đúng một ngày. Hai học viên ôn khác ngày có lịch khác nhau. Không còn bài `daily-review-*` mới nào được phát.
- Hạn mức ôn trễ: em có 100 thẻ trễ thì chỉ nhận 30, thẻ trễ lâu nhất lên trước.
- `dueCards()` chế độ `personal`: em mới không nhận thẻ chưa học. Chế độ `class` giữ nguyên hành vi cũ.
- Hoàn thành bài bù từ vựng: ngày ôn đầu = ngày xong + 1, ôn trễ thì dịch lịch, từ đã có tiến độ không bị hạ stage.
- Lọc `daily-review` theo 3.5, kể cả bài ôn trộn thẻ từ bài lớp và bài bù.
- Xóa bài: các dòng `student_catchup` biến mất, không sót thẻ.
- Đổi công tắc qua lại giữ nguyên dữ liệu.

## 9. Việc để người xây tự quyết

Cách đếm "còn N bài để theo kịp", thứ tự hiển thị bài bù trong danh sách, câu chữ nhãn, và các chi tiết kỹ thuật như tên endpoint hay cách khóa theo từng em.
