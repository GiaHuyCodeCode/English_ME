# Nâng hiệu quả học tập (26/12/2026)

Nhánh `claude/ecstatic-meitner-pjr84m`. Kế hoạch và bảng rủi ro: `docs/superpowers/plans/2026-12-26-hieu-qua-hoc-tap.md`.

## Đã đổi

**Lịch ôn từ vựng**
- Gõ sai ngay lần đầu, phải xem đáp án mới đúng: hạ 2 bậc, ôn lại ngày mai. Sai chính tả nhẹ: giữ bậc.
- Có dùng gợi ý hoặc nghe đáp án trước: không lên bậc.
- Ôn sớm hơn hạn: không lên bậc, không lùi hạn.
- "Đến hạn" tính theo ngày Việt Nam.
- Tự ôn mỗi đợt tối đa 40 từ (10 từ mới), quá hạn lâu nhất trước, có nút "Ôn đợt tiếp".
- Thẻ kiểu cũ: hết cảnh màn hình báo đúng mà máy chủ chấm sai.
- Lịch sử cũ không bị chấm lại.

**Chấm công bằng hơn**
- Viết câu: chấp nhận dạng rút gọn, chính tả Anh/Mỹ, số viết bằng chữ.
- Điền từ khi nghe: "7" và "seven" như nhau.
- Gợi ý dictation không còn lộ cả câu khi học sinh chỉ gõ thừa từ.

**Sổ lỗi**
- Câu sai chỉ rời sổ sau khi làm đúng ngay ở 2 ngày khác nhau.
- Sổ lỗi nghe chỉ ra từ sai và bắt gõ lại.
- Bài nghe nộp muộn vẫn vào sổ.
- Tải lại trang không mất bài dictation và trắc nghiệm đang làm.
- Màn kết quả có nút "Làm lại N câu sai".

**Vòng học hằng ngày**
- Thứ tự việc cần làm: bài đang dở, ôn đến hạn, bài quá hạn, bài mới. Sảnh có thẻ "Làm ngay".
- Sảnh hiện mục tiêu ngày và chuỗi ngày học.
- Giáo viên: ôn tập được tính là có mặt; thêm cảnh báo "Điểm thấp" (TB dưới 50, ít nhất 3 bài trong 14 ngày).

**Xu (thay đổi luật)**
- Đúng từ 50% trở lên: như cũ. Dưới 50%: xu cơ bản giảm dần; đúng 0 câu: không có xu.

## Kiểm chứng
- Backend: 532/532 test.
- Frontend: 1166/1166 test; `tsc`, `lint`, `build` đạt.
- Một agent độc lập soát chéo: không lỗi nặng; đã sửa 3 lỗi (sổ lỗi kẹt khi hơn 20 câu; lựa chọn khác loại tiền; chỉ số ghi nhớ của giáo viên).
- **Chưa thử** bằng trình duyệt với máy chủ thật. Chỉ sảnh được chụp thử (360px và 1280px, API giả).

## Lưu ý khi phát hành
- Phát hành backend và frontend cùng lúc.
- Không nên lùi backend về bản cũ: bản cũ có thể không đọc được phiên ôn lưu bằng bản mới (suy ra từ code, chưa chạy thử).
- Dictation nộp trước bản này, nếu nộp muộn, vẫn tính theo ngày tạo bài.
- Câu ngữ pháp "sửa lỗi" mà lỗi duy nhất là chính tả Anh/Mỹ hoặc số viết chữ giờ bị coi là đã đúng và bị từ chối khi lưu bài.
- Trên điện thoại 360px, thẻ và thanh mục tiêu đẩy bản đồ sảnh xuống thấp hơn.

## Cần anh quyết
| Việc | Hiện trạng | Đề xuất |
|---|---|---|
| Chia đợt 40 từ làm tăng xu | 200 từ đúng hết: 892 → 1260 xu | Chỉ trả xu cơ bản một lần mỗi ngày |
| Mục tiêu ngày | Làm lại cùng bài vẫn được tính | Đếm từ không trùng |
| Quiz, dictation, shadowing, writing | Không có xu | Trả xu cho quiz do máy chủ chấm |
| Vocab-in-context | Học sinh tự bấm "Chấm đúng" được tính điểm | Không tính điểm phần tự chấm |
| Bài ngữ pháp | Mở ra là được 100 điểm | Ghi "đã đọc", không tính trung bình |
| Lỗi khi luyện tự do | Không ảnh hưởng lịch ôn | Cho câu sai kéo lịch ôn về sớm |
| Xu đấu PvP | Có thể kiếm nhiều hơn mục tiêu ngày | Mở sau khi ôn xong |
| Từ đã thuộc | Lặp lại mãi mỗi 30 ngày | Giãn dần 60, 120 ngày |
