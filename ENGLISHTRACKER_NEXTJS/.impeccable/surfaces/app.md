# Surface Brief: ME ENGLISH Application Shell & Workspaces

- **Scope:** Toàn bộ ứng dụng web (Login, Student Dashboard, Exercise Workspaces, Library/Lessons/Tracking, Teacher Dashboards & Forms).
- **Visitor Mode:** Operate (trừ màn Login giữ mức giới thiệu gọn, không phô trương).
- **Audience & Job:** Học viên luyện tập 8 dạng bài và ôn từ SR hàng ngày; Giáo viên theo dõi 4 học viên, tạo/sửa bài, xuất bản SR, xem điểm.

## Direction contract

- **THESIS:** Bàn làm việc học thuật tối giản kiểu phòng thu ngôn ngữ ("Studio Ink & Acoustic Cobalt"): thay thế hoàn toàn lớp kính mờ, phát sáng và trang trí hoa cũ bằng cấu trúc bề mặt nhiều lớp sắc nét, số liệu thẳng hàng (`tabular-nums`) và đường ray luyện tập tập trung vào từ ngữ và âm thanh.
- **OWN-WORLD:** Nền mực tối `#0B0E14`, thanh điều hướng `#0E121A`, bề mặt thẻ `#131823`, bề mặt nâng `#1A2130`, viền mảnh `1px` `#232B3B`, chữ chính `#EFF2F7`, chữ phụ `#A6B0C2`, accent duy nhất xanh Cobalt-Sky `#5AB9FC` (mực nút `#08101A`), màu trạng thái `#34D399` / `#FBBF24` / `#F87171` chỉ dùng cho đúng/cần ôn/sai. Font duy nhất `IBM Plex Sans` kết hợp `IBM Plex Mono` cho IPA, thời gian, phần trăm và phím tắt.
- **STORY:** Mở ứng dụng là nhận ra ngay việc cần làm hôm nay (bài chưa nộp, từ đến hạn SR, hoặc lớp học cần kiểm tra), bước vào phiên luyện tập không bị hiệu ứng phân tâm, xem kết quả đối chiếu từng từ rõ ràng và quay lại tổng quan nhanh.
- **FIRST VIEWPORT:** Trên Student/Teacher dashboard, tiêu đề trang + hành động chính nằm gọn trên một hàng đầu tiên; ngay bên dưới là dải tổng quan số liệu có ngữ cảnh và danh sách bài tập/học viên sẵn sàng thao tác ngay trong màn hình đầu tiên mà không cần cuộn qua banner hay thẻ trang trí.
- **FORM:** Code-led Operate shell (Sidebar cố định trên desktop `md:w-60` + Bottom Nav `4` mục tinh gọn trên mobile + workspace trung tâm tối đa `1280px`), `seed: none (unavailable)`.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
