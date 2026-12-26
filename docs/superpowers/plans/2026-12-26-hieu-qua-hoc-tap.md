# Kế hoạch: nâng hiệu quả học tập (26/12/2026)

Yêu cầu: "Kiểm tra nâng cấp cách function để kết quả học tập đạt hiệu quả cao nhất. Brainstorm và thực thi toàn bộ, được gọi subagent liên tục." Người yêu cầu đã cho chạy thẳng, không chờ duyệt thiết kế.

## Hướng đã cân nhắc
1. Thêm chế độ học mới: tốn công, không sửa được chỗ đang đánh giá sai trí nhớ.
2. Chỉ tăng phần thưởng/động lực: học sinh làm nhiều hơn nhưng lịch ôn vẫn sai.
3. **Chọn:** sửa đúng vòng học đang có: đo trí nhớ đúng, ôn đúng lúc, sai thì làm lại đến khi nhớ thật, chấm công bằng, dẫn học sinh tới việc cần làm nhất.

## Bốn gói việc (mỗi gói một agent, một worktree)
- **A. Từ vựng/SRS:** quên thì hạ bậc; có gợi ý hoặc nghe trước khi trả lời thì không lên bậc; ôn sớm không lên bậc; đến hạn tính theo ngày VN; mỗi phiên tối đa 40 từ (10 từ mới); thẻ kiểu cũ không còn báo đúng mà server chấm sai.
- **B. Chấm công bằng:** viết câu chấp nhận dạng rút gọn/Anh-Mỹ/số; điền nghe chấp nhận số viết chữ; gợi ý dictation không lộ cả câu.
- **C. Sổ lỗi và không mất bài:** lỗi chỉ rời sổ sau 2 ngày đúng khác nhau; sổ nghe chỉ ra chỗ sai và bắt gõ lại; bài nộp muộn vẫn vào sổ; tải lại trang không mất bài dictation/quiz; màn kết quả dẫn tới sổ lỗi.
- **D. Vòng học hằng ngày:** ưu tiên ôn đến hạn; hiện mục tiêu ngày và chuỗi; giáo viên thấy học sinh điểm thấp; ôn tập không bị tính vắng; sai hết không còn được xu cơ bản; chữ hướng dẫn xu đúng thực tế.

## Rủi ro (FMEA / pre-mortem)
| Rủi ro | Phòng vệ |
|---|---|
| Tính lại tiến độ (recalculate) hạ bậc hồi tố dữ liệu cũ | Luật mới chỉ áp dụng cho sự kiện từ ngày phát hành; có test |
| Client cũ không gửi `hinted` | Mặc định `false` |
| Chặn 40 từ làm sót từ | Lấy từ quá hạn lâu nhất trước; phiên sau lấy tiếp |
| Bản nháp dictation/quiz của học sinh khác trên máy chung | Khóa theo học sinh + bài; xóa khi nộp xong |
| Bài đã sửa đáp án, nháp cũ lệch | Bỏ nháp khi nội dung câu hỏi đổi |
| TS và Java chấm lệch nhau | Test dùng chung bộ ví dụ |
| Lệch ngày UTC | Dùng ngày Việt Nam |

Bất biến giữ nguyên: 5 bậc 1/3/7/14/30; ngưỡng fuzzy 80% cho shadowing và vocab-in-context; practice không làm **tăng** bậc; không migration phá dữ liệu.

## Cố ý chưa làm (cần người quyết)
Lỗi khi luyện tập tự do đẩy lịch ôn; mục tiêu ngày đếm từ không trùng; thưởng xu cho quiz/dictation; tự chấm đúng ở vocab-in-context; mở bài ngữ pháp được 100 điểm; cân bằng xu PvP; giãn cách dài hơn 30 ngày; nhật ký lỗi dạng append-only (spec 22/12 đang tạm dừng).
