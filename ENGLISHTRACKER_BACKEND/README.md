# EnglishTracker Backend (Spring Boot 3 + Java 21 + PostgreSQL 16)

Backend chính thức thay thế Google Apps Script (GAS) và Google Sheets cho dự án **EnglishTracker**.

## Kiến trúc & Công nghệ
- **Java 21** + **Spring Boot 3.3.6** (Web, Data JPA, Security, Validation, Actuator)
- **PostgreSQL 16** + **Flyway** (`V1__init_schema.sql`, `V2__seed_defaults.sql`)
- **JWT Stateless Auth** (`BCrypt` cho tài khoản `admin` & `student` PIN)
- **Local / Docker Volume Media Storage** (`/app/storage/pdfs`, `/app/storage/images`)

## Tài khoản khởi tạo mặc định (`DatabaseSeeder`)
- **Giáo viên (`admin`)**: Mật khẩu đặt qua `APP_SEED_ADMIN_PASSWORD` (bắt buộc, không có giá trị mặc định; đổi được trên giao diện)
- **4 Học viên mặc định (`Minh Uyên`, `Khả Nhi`, `Ngọc Huy`, `Dương Lâm`)**: Mã PIN mặc định `1234` (có thể đổi qua `APP_SEED_STUDENT_PIN`, hoặc Giáo viên reset PIN trên Dashboard)

## Chạy bằng Docker Compose (từ `d:\English`)
```bash
docker compose up --build -d
```
- Backend healthcheck: `http://localhost:8080/actuator/health` (trong mạng Docker: `http://backend:8080`)
- Frontend Next.js: `http://localhost:3000`
