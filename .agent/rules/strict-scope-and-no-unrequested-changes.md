# Quy Tắc Nghiêm Cấm Làm Ngoài Yêu Cầu & Tự Ý Thay Đổi Phạm Vi

Quy tắc này áp dụng bắt buộc cho **MỌI** phiên làm việc và **MỌI** thao tác chỉnh sửa trong workspace:

1. **Chỉ làm đúng những gì người dùng yêu cầu**:
   - Tuyệt đối **không** tự ý thêm tính năng, sửa giao diện, đổi bố cục, xóa file, hoặc refactor những phần không nằm trong yêu cầu trực tiếp của người dùng (hoặc bản kế hoạch đã được người dùng phê duyệt rõ ràng).
2. **Không tự ý sửa phần đang hoạt động ổn định ("tiện tay làm thêm")**:
   - Khi sửa một lỗi hoặc cập nhật một khu vực cụ thể, chỉ chỉnh đúng các file và dòng code liên quan trực tiếp.
   - Tuyệt đối không tự ý thay đổi kích thước canvas, độ phân giải, phong cách hiển thị (2D/3D), hoặc tài nguyên ở các màn hình/thành phần khác khi không được yêu cầu.
3. **Báo cáo trước — Hỏi ý kiến trước khi mở rộng phạm vi**:
   - Nếu trong lúc làm việc phát hiện lỗi tiềm ẩn hoặc điểm có thể cải thiện ngoài phạm vi được giao, **chỉ ghi chú báo cáo ngắn gọn** cho người dùng và **chờ xác nhận**, không tự ý chỉnh sửa trước.
4. **Bảo toàn nguyên vẹn chất lượng hiện hữu**:
   - Mọi thay đổi bắt buộc không được làm giảm chất lượng hiển thị (độ nét, tỷ lệ khung hình, responsive), hiệu năng hoặc hành vi đúng sẵn có so với các commit trước đó.
