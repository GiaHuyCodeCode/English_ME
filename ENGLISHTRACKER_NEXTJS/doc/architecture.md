# Kiến Trúc Hệ Thống (`Architecture`)

Tài liệu này mô tả kiến trúc tổng thể của **EnglishTracker** sau khi chuyển đổi sang **Spring Boot 3 (Java 21) + PostgreSQL 16 + Next.js 14 BFF Proxy + Docker Compose**.

---

## 1. Bối cảnh & Kiến trúc tổng thể

```mermaid
flowchart LR
    subgraph Client["Trình duyệt (Next.js 14 Client)"]
        UI["Pages & 8 Dạng Bài Tập"]
        AuthUI["AuthGuard / Login (Admin & Student PIN) / TeacherLockScreen"]
        Store["src/lib/local-store.ts (In-Memory Hydration + api-client.ts)"]
        Speech["Web Speech API (TTS/STT) + pdf.js"]
    end

    subgraph BFF["Next.js 14 BFF Proxy (d:/English/ENGLISHTRACKER_NEXTJS :3000)"]
        Proxy["/api/auth/*, /api/bootstrap, /api/assignments/*, /api/submissions/*, /api/sr/*, /api/students/*, /api/daily-trackings/*, /api/vocabulary/*, /api/vocab-progress/*, /api/gamification/*, /api/media/*, /api/admin/*"]
        Aux["API Phụ trợ: /api/ai-feedback (Gemini), /api/fetch-dictation, /api/transcribe, /api/proxy-pdf (Drive Fallback)"]
    end

    subgraph Backend["Spring Boot 3 Backend (d:/English/ENGLISHTRACKER_BACKEND :8080)"]
        Sec["Spring Security 6 + Stateless JWT + BCrypt + RBAC"]
        Svc["Assignment / Submission / SRS 5-Stage / Tracking / Gamification / Admin Services"]
        Media["MediaStorageService (Volume I/O + Magic-Byte Check + Range Stream)"]
        Flyway["Flyway Migrations (V1__init_schema.sql, V2__seed_defaults.sql)"]
    end

    subgraph Infra["Hạ tầng Lưu trữ (Docker Compose)"]
        PG[("PostgreSQL 16 (Single Source of Truth)")]
        Vol[("Docker Volume: media_storage (/app/storage/pdfs, /images)")]
    end

    UI --> Store
    AuthUI --> Store
    Store -->|"HttpOnly Cookie: et_access_token"| Proxy
    Proxy -->|"Authorization: Bearer <JWT>"| Sec
    Sec --> Svc
    Svc --> PG
    Flyway --> PG
    Media --> Vol
```

---

## 2. Nguồn Sự Thật Duy Nhất (Single Source of Truth)

- **PostgreSQL 16 (`englishtracker`)** là nguồn dữ liệu duy nhất cho toàn bộ 13 bảng (`users`, `students`, `teacher_config`, `media_files`, `assignments`, `submissions`, `daily_trackings`, `vocab_cards`, `vocab_progress`, `badges`, `student_badges`, `ghost_pace_configs`, `peer_encouragements`).
- **Không còn Tombstone hay 60s merge lock:** Xóa hoặc cập nhật bản ghi thực thi trực tiếp trong `@Transactional` ACID của Spring Boot + PostgreSQL (`ON DELETE CASCADE`), loại bỏ hoàn toàn 4 danh sách tombstone và cơ chế `no-cors` của GAS.
- **Xác thực Server-Side:** Tài khoản Giáo viên (`admin`) và Học viên (`student` PIN) lưu hash BCrypt trong `users`; Next.js BFF gắn JWT vào `HttpOnly` cookie `et_access_token`.

---

## 3. Lưu trữ Tệp & Tích hợp Phụ trợ

- **Media Upload & Stream (`/api/media/upload`, `/api/media/[fileId]`):** PDF bài Grammar (`<= 15MB`) và ảnh minh chứng `DailyTracking` (`<= 10MB`) được kiểm tra magic bytes và lưu vào Docker Volume `/app/storage`.
- **Fallback Google Drive (`/api/proxy-pdf`):** Giữ lại tại Next.js (đã bổ sung chặn SSRF) để đọc các URL PDF bên ngoài/Drive cũ nếu có.
- **AI & Speech:** Giữ `/api/ai-feedback` (Gemini + fallback), `/api/fetch-dictation`, `/api/transcribe` tại Next.js Server.
