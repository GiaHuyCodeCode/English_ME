# Rà soát giao diện và đề xuất bố cục (23/12/2026)

Cách làm: chạy ứng dụng với dữ liệu mẫu (6 học viên, 8 bài), chụp 30 màn hình ở 1280px và 390px, đọc code để xác nhận lỗi.
Chưa kiểm tra: trận PvP và phòng PvP thật, cửa hàng Túi Mê có hàng, tài liệu PDF thật, bài điền ngữ cảnh, dashboard từng học viên (dữ liệu mẫu không đủ).

## 1. Đã làm: Xếp hạng

- Nguồn điểm: người dẫn đầu và danh sách hạng ở sảnh trước đây lấy từ chế độ Race đang tắt, nên sẽ trống. Nay lấy từ bài học viên nộp.
- Bục vinh danh top 3, vị trí của bạn kèm số điểm còn thiếu, cả lớp, 4 danh hiệu, so sánh với một bạn. Có tuần, tháng, từ đầu.
- Một kiểu bục và một kiểu huy hiệu hạng cho mọi bảng xếp hạng.

## 2. Màn hình chưa đạt

**Trạng thái: cả 16 mục dưới đây đã làm xong (23/12/2026).**

Cập nhật sau góp ý: A2 bỏ hẳn tranh căn phòng và khung lớn. Đầu trang làm bài là một thanh trên mọi màn hình, hero của học viên đứng trên vạch tiến độ.

### Mức A: ảnh hưởng trực tiếp tới việc học hoặc hiểu sai số liệu

| # | Màn hình | Vấn đề |
| --- | --- | --- |
| A1 | Biểu đồ điểm, Tổng quan giáo viên | Ngày không nộp bài được vẽ thành 0 điểm, kể cả ngày chưa tới. Nhìn như cả lớp tụt điểm. Điểm nhiều bài trong ngày bị cộng dồn. |
| A2 | Đầu trang làm bài (trắc nghiệm, viết, PDF, nghe chép, shadowing) | Bốn loại bài dùng chung một tranh thư viện. Trên điện thoại phần này cao khoảng 1/3 màn hình, phải cuộn mới tới câu hỏi. |
| A3 | Xem lại bài nộp; kết quả nghe chép, shadowing | Điểm hiện hai lần liền nhau, có khoảng trống lớn, nút làm lại và về sảnh bị lặp. Chưa theo trang tổng kết mới. |
| A4 | Sảnh PvP | Trống, không có hình; "Phòng công khai" lệch lên trên; lỗi máy chủ hiện nguyên "HTTP 404". |
| A5 | Ôn từ đến hạn | Cả trang chỉ có một nút, không nói có bao nhiêu từ, từ nào. |

### Mức B: dùng được nhưng còn chung chung

| # | Màn hình | Vấn đề |
| --- | --- | --- |
| B1 | Bảng nhiệm vụ | Thẻ giống hệt nhau, không thấy hạn nộp; 3 ô số liệu chiếm hết màn hình đầu trên điện thoại. |
| B2 | Thư mục bài học | 10 thẻ bằng nhau, mục "(0)" vẫn chiếm chỗ, điện thoại phải cuộn hơn 2 màn hình. |
| B3 | Kho từ vựng, trang bộ từ | Thẻ trong thẻ, viền màu trên đầu thẻ. Mỗi từ cao khoảng 180px nên khó lướt. |
| B4 | Sảnh trên điện thoại | Đầu trang chiếm khoảng 1/3 màn hình; nhãn "Tiến độ & xếp hạng" che mặt nhân vật. |
| B5 | Nghe chép | "Bạn từng gặp lỗi ở câu này" nêu tên viết tắt của bạn học đã làm sai. Nhãn "Đang dùng giọng máy" khó đọc trên nền tối. |

### Mức C: chỉnh nhanh

| # | Màn hình | Vấn đề |
| --- | --- | --- |
| C1 | Trang báo lỗi | Đen, chữ hệ thống, không theo chủ đề. |
| C2 | Sân tập | Nhân vật bị lệch ra ngoài khung. |
| C3 | Hướng dẫn | Lộ thuật ngữ kỹ thuật với học viên: "KEPT_BEST", "Auto-submit 0s". |
| C4 | Giáo viên: Cài đặt, Kho từ vựng (điện thoại) | Tiêu đề bị bóp thành 4 dòng; "8 / 8" xuống 3 dòng, bảng bị cắt. |
| C5 | Bài tập, thư mục, kho từ | Nền xanh lá, các trang còn lại nền xanh đêm: chuyển trang thấy lệch tông. |
| C6 | Link bài chia sẻ hỏng | Nút ghi "Quay lại bản đồ Tháp", tên cũ. |

## 3. Hội đồng bàn luận

Bốn góc nhìn: **Học viên**, **Giáo viên**, **Thiết kế**, **Kỹ thuật**.

### A2. Đầu trang làm bài
- Học viên: mở bài là muốn thấy câu 1, tranh xem một lần là đủ.
- Thiết kế: giữ tranh ở máy tính, mỗi loại bài một góc phòng khác nhau; điện thoại chỉ còn một thanh.
- Kỹ thuật: sửa một chỗ (`GameStageShell`) là đổi cả 5 loại bài.
- **Chốt:** thanh gọn trên điện thoại.

```
TRƯỚC (390px)                SAU
[Về sảnh]      [?][loa]      [<] Present perfect quiz  0/3 [?]
TỦ CHÌA KHÓA                 ▓▓░░░░░░░░░░░░░░░░░░
Present perfect quiz         Câu 1
Chọn chìa khóa...            She ___ here since 2019.
[ tranh thư viện      ]      [A has worked] [B works]
--- cuộn mới tới câu 1 ---   [C worked]     [D is working]
```

### A3. Xem lại bài và kết quả nghe chép
- Giáo viên: thứ cần đọc là câu sai, không phải điểm lần thứ hai.
- **Chốt:** dùng lại khung trang tổng kết từ vựng: một điểm, phần cần sửa, rồi hạng.

```
V47-48: Travel      100/100  ★★★   [Làm lại] [Về sảnh]
-----------------------------------------------------
Cần xem lại (2)              |  Hạng của bạn: 1 / 6
 procedure   quy trình  [loa]|  1 Gia Huy   100   1:26
 sense       cảm giác   [loa]|  2 Minh Uyên  96   1:57
```

### A4. Sảnh PvP
- Học viên: cần thấy ai đang chờ và hero của mình.
- Kỹ thuật: hero đã có sẵn dạng 3D, danh sách phòng đã có API.
- **Chốt:** cổng đấu làm trung tâm, hai lựa chọn chính dưới chân, mã phòng là lối phụ.

```
        [ hero của bạn ]   VS   [ ? ]
   [ Ghép ngẫu nhiên ]   [ Tạo phòng ]    Có mã? [K7QX][Vào]
   Phòng đang chờ (2)
    Minh Uyên   V49-50   1/2   [Vào]
```

### A5. Ôn từ đến hạn
- Giáo viên: học viên phải biết ôn mất bao lâu thì mới bấm.
- **Chốt:** gộp vào Kho từ vựng thành dải đầu trang, bớt một trang trống.

```
Hôm nay ôn 8 từ, khoảng 3 phút   [Bắt đầu ôn]
Chặng:  1 ngày 2 | 3 ngày 2 | 7 ngày 2 | 14 ngày 1 | thuộc 1
```

### B1. Bảng nhiệm vụ
- Học viên hỏi "làm bài nào trước?", trang hiện trả lời "bài thuộc loại nào?".
- **Chốt:** xếp theo hạn nộp; loại bài chỉ còn là biểu tượng.

```
Làm tiếp:  V49-50 Work and career    còn 5 ngày   [Vào bài]
Quá hạn
  Relative clauses          PDF          20/12
Tuần này
  Present perfect quiz      3 câu        25/12
  Listening 12              đã xong 92
```

### B2, B3. Thư mục bài học, Kho từ
- Thiết kế: danh sách theo hàng thay cho lưới thẻ; mục trống ẩn đi.
- **Chốt:** kho từ mỗi từ một hàng, chạm để mở ví dụ. Một màn hình điện thoại xem được khoảng 10 từ thay vì 3.

```
sense        cảm giác       [loa]  chặng 1
procedure    quy trình      [loa]  chặng 2
 └ "We follow a strict procedure."
```

### A1. Biểu đồ giáo viên
- **Chốt:** ngày không có bài thì để trống, dùng điểm trung bình trong ngày, dừng ở hôm nay.

## 4. Thứ tự đề xuất

1. **Đợt 1:** A1, A2, A3. Mỗi học viên gặp mỗi ngày, và A1 đang làm giáo viên hiểu sai.
2. **Đợt 2:** B1, A5 cùng B3, A4.
3. **Đợt 3:** B2, B4, B5 và toàn bộ mức C.
