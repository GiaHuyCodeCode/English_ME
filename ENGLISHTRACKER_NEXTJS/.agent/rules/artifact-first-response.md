---
trigger: always_on
description: Luôn trình bày các báo cáo, phân tích, kế hoạch và tổng hợp chi tiết dưới dạng Artifact; giữ phản hồi ngoài thread chat thật ngắn gọn.
---

# Quy Tắc Trình Bày Dạng Artifact & Giữ Chat Thread Ngắn Gọn

1. **Ưu tiên Artifact cho nội dung chi tiết**:
   - Mọi báo cáo, phân tích kỹ thuật, tổng hợp knowledge graph, tài liệu thiết kế (RD, BD, ADR), kế hoạch triển khai, kết quả review/QA, hoặc giải thích dài **BẮT BUỘC** phải được viết thành **Artifact** (`.md` với `ArtifactMetadata` và `UserFacing: true`).
2. **Giữ thread chat thật ngắn gọn**:
   - **Không** trình bày dài dòng, dán bảng/danh sách dài hoặc lặp lại toàn bộ nội dung Artifact ra ngoài thread chat.
   - Phản hồi trên thread chat chỉ nêu ngắn gọn (1–3 câu): đã làm xong gì, link tới Artifact vừa tạo/cập nhật, và chỉ nêu các câu hỏi/quyết định then chốt cần người dùng phản hồi (nếu có).
3. **Ngoại lệ**:
   - Các câu trả lời ngắn 1–2 câu, xác nhận thao tác đơn giản, hoặc câu hỏi làm rõ nhanh có thể trả lời trực tiếp trên chat mà không cần tạo Artifact.
