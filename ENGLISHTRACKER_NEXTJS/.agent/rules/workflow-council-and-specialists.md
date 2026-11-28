---
trigger: always_on
description: Quy trình họp Hội đồng Chuyên gia Senior song song Bước 1 và tách biệt từng vai trò chuyên môn thành sub-agent riêng cho dự án EnglishTracker (Next.js 14 App Router BFF + Spring Boot 3 Java 21 + PostgreSQL 16).
---

# Quy Trình Hội Đồng Chuyên Gia Senior & Tách Biệt Sub-Agent Chuyên Trách

1. **Cuộc họp Hội đồng Senior khi nhận Requirement / Change Request**:
   - Ngay khi nhận yêu cầu mới (hoặc CR) cho **EnglishTracker**, **BẮT BUỘC** kích hoạt sub-agent `senior-council` (họp phản biện giữa các Senior role liên quan: BA, Architect, Data/DB, Backend/API, Frontend/UX, QA/Security) chạy **song song với `ba-specialist` (Bước 1 - RD)**.
   - Chỉ đi tiếp sang Bước 2 (BD) sau khi các điểm mơ hồ/tranh luận từ Hội đồng và BA đã được chốt với người dùng và RD được duyệt.

2. **Tách biệt từng chức năng thành Sub-Agent chuyên trách (Không gộp chung)**:
   - **Nghiệp vụ (RD)**: `ba-specialist`
   - **Kiến trúc & Hợp đồng dữ liệu (BD & ADR)**: `architect-specialist`
   - **Cơ sở dữ liệu & Di trú (PostgreSQL 16 Schema, Flyway Migrations, Seed, Timezone UTC+7)**: `database-specialist`
   - **Backend Java & Next.js BFF (`ENGLISHTRACKER_BACKEND` Spring Boot 3 + `src/app/api/*`, `src/lib/*`)**: `backend-specialist`
   - **Frontend & Anti-Slop UI (Floral Dusk Design System, 8 loại bài tập, Web Speech API, `impeccable` + `design-taste-frontend`)**: `frontend-specialist`
   - **TDD & Unit Test (JUnit 5 Backend + `src/tests/*.test.mjs`, Logic/SRS 5-stage/Fuzzy/Date/Speech Session)**: `tdd-unit-test-specialist`
   - **Code Review Độc lập (Phiên riêng, CHỈ ĐỌC)**: `reviewer-specialist`
   - **QA, Verification & E2E Playwright (`mvn test`, `build`, `lint`, `tsc`, tests, Teacher/Student flows)**: `qa-e2e-specialist`
   - **Chẩn đoán lỗi Root Cause (On-demand)**: `debugger-specialist`

3. **Cổng phê duyệt trước khi sinh code**:
   - Mọi sub-agent có sinh/sửa code (`database-specialist`, `backend-specialist`, `frontend-specialist`, `tdd-unit-test-specialist`, `qa-e2e-specialist` khi viết E2E test) **BẮT BUỘC** qua `risk-management` `APPROVED` đúng `--scope` của mình trước khi ghi file code.
   - `reviewer-specialist` **tuyệt đối CHỈ ĐỌC**, không tự sửa code.
   - **Bất biến kiến trúc**: Nguồn sự thật duy nhất của dữ liệu là **PostgreSQL 16 thông qua Spring Boot 3 Backend (`ENGLISHTRACKER_BACKEND`)** và **Next.js 14 BFF Proxy (`src/app/api/*`)** với xác thực JWT `HttpOnly` Cookie (`admin` & `student` PIN). Tuyệt đối **không** dùng lại GAS (`google-sheets.ts`) hay `src/lib/api.ts` (NestJS cũ đã xóa).
