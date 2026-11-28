# Bản Đồ API Routes, Modules & Components

Tài liệu tham chiếu các file thực tế trong `d:\English\ENGLISHTRACKER_NEXTJS` và `d:\English\ENGLISHTRACKER_BACKEND`.

---

## 1. Next.js BFF & API Route Handlers (`src/app/api/`)

| Nhóm Endpoint | File | Vai trò |
|---|---|---|
| `/api/auth/{login,logout,me,change-password,verify-teacher}` | `src/app/api/auth/*/route.ts` | Xác thực BCrypt qua Spring Boot, quản lý `HttpOnly` cookie `et_access_token`. |
| `/api/bootstrap` | `src/app/api/bootstrap/route.ts` | Nạp toàn bộ trạng thái ban đầu từ PostgreSQL (`/api/v1/bootstrap`). |
| `/api/students`, `/api/students/[id]`, `/reset-pin` | `src/app/api/students/**` | Lấy danh sách public cho `/login`, CRUD học viên & reset PIN (`ADMIN`). |
| `/api/assignments`, `/[id]`, `/[id]/sync-phase` | `src/app/api/assignments/**` | CRUD 8 loại bài tập, auto-unhide, tạo kèm `rewrite_vocab`, đồng bộ Phase 1..5. |
| `/api/sr/{preview,publish}` | `src/app/api/sr/*/route.ts` | Xem trước và xuất bản bài ôn tập SR `daily-review-YYYY-MM-DD` (5 stage). |
| `/api/submissions`, `/[id]`, `/teacher-sync`, `/fake` | `src/app/api/submissions/**` | Nộp bài (idempotency 5s + chấm điểm server), sửa điểm/ngày, đồng bộ giáo viên, dọn fake. |
| `/api/daily-trackings`, `/[id]` | `src/app/api/daily-trackings/**` | Lưu & quản lý điểm Daily Tracking gắn ảnh minh chứng. |
| `/api/vocabulary`, `/vocabulary/sync`, `/api/vocab-progress/*` | `src/app/api/vocab*/**` | Thư viện từ vựng, review 5-stage (`1,3,7,14,30`), import ngoài, recalculate SRS. |
| `/api/gamification/{badges,profiles,stats,ghost-pace,encouragements}` | `src/app/api/gamification/*/route.ts` | Huy hiệu, streak, Ghost Pace, leaderboard & cổ vũ bạn học. |
| `/api/media/upload`, `/api/media/[fileId]` | `src/app/api/media/**` | Upload multipart & stream PDF/ảnh từ Docker Volume backend Java. |
| `/api/admin/{integrity-check,clear-all-data}` | `src/app/api/admin/*/route.ts` | Kiểm tra toàn vẹn DB & xóa sạch dữ liệu (yêu cầu xác thực lại mật khẩu Giáo viên). |
| `/api/ai-feedback`, `/api/fetch-dictation`, `/api/transcribe`, `/api/proxy-pdf` | `src/app/api/*/route.ts` | API phụ trợ giữ tại Next.js (Gemini feedback, scraper, speech mock, fallback proxy PDF chống SSRF). |

---

## 2. Core Library Modules (`src/lib/`)

- `src/lib/bff-proxy.ts`: Helper forward request từ Next.js BFF sang Spring Boot (`BACKEND_INTERNAL_URL`) kèm Bearer JWT từ cookie.
- `src/lib/api-client.ts`: Client fetch BFF (`bffFetch`, `uploadMediaFile`).
- `src/lib/types.ts`: Toàn bộ TypeScript interfaces (`Assignment`, `Submission`, `DailyTracking`, `VocabCard`, `VocabProgress`, `Student`, `BadgeDef`, `UserSession`, ...).
- `src/lib/domain-utils.ts`: Pure helpers (`STAGE_CONFIG` 5-stage, `isFuzzyMatch` 80%, `validateAssignmentData`, `resolveSubmissionAnswers`, `generateTeacherSyncAnswers`).
- `src/lib/local-store.ts`: In-memory hydration facade (`memStore` đồng bộ từ `/api/bootstrap`), session UI mirror, re-export types/helpers và điều hướng mọi CRUD/auth sang BFF.
- `src/lib/utils.ts`, `src/lib/audio.ts`, `src/lib/usePhonetic.ts`, `src/lib/ipa-dictionary.ts`: Tiện ích ngày UTC+7, Web Audio/TTS, IPA.

---

## 3. Spring Boot 3 Backend (`d:\English\ENGLISHTRACKER_BACKEND`)

- `src/main/resources/db/migration/V1__init_schema.sql`, `V2__seed_defaults.sql`: Lược đồ 13 bảng PostgreSQL 16 + seed badges & ghost pace.
- `config/DatabaseSeeder.java`: Khởi tạo tài khoản `Admin` (`Meadmin1509`) và 4 học viên mặc định (PIN `1234`) với BCrypt thực tế.
- `config/SecurityConfig.java`, `JwtService.java`, `JwtAuthFilter.java`: Bảo mật Stateless JWT & RBAC.
- `service/*`, `controller/*`: Nghiệp vụ & REST API `/api/v1/*`.
