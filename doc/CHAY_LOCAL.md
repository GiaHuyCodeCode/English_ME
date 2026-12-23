# Chạy EnglishTracker trên Windows

Lần đầu, sao chép `.env.example` thành `.env` ở thư mục gốc và đặt `APP_SEED_ADMIN_PASSWORD` (bắt buộc, không có giá trị mặc định). Các biến Compose còn lại có thể để trống khi chạy local.

Cần cài **Docker Desktop** và bật Docker Engine. Mở PowerShell, copy-paste nguyên khối sau để chạy PostgreSQL, backend Spring Boot và frontend Next.js:

```powershell
Set-Location 'E:\English\ME'
docker info --format '{{.ServerVersion}}'
docker compose up --build -d --wait
docker compose ps
docker compose exec -T backend wget -qO- http://localhost:8080/actuator/health
Invoke-WebRequest 'http://localhost:3000' -UseBasicParsing | Select-Object StatusCode
```

Kết quả đúng: `docker compose ps` hiện 3 dịch vụ chạy, backend trả `"status":"UP"`, frontend trả `StatusCode 200`. Mở [EnglishTracker](http://localhost:3000) để kiểm tra. Tài khoản giáo viên mặc định: `admin`, mật khẩu lấy từ `APP_SEED_ADMIN_PASSWORD` trong `.env`; PIN học viên mặc định: `1234` (chỉ áp dụng khi dữ liệu được khởi tạo lần đầu).

Chọn học viên rồi vào **Bảng thông tin → Ôn từ đến hạn** ở Sảnh Tháp IELTS để thử Trắc nghiệm hoặc Nghe–gõ. Để thử đua có xếp hạng, phát hành bộ từ ở **Giáo viên → Kho từ vựng** trước khi vào khu **Vocabulary** của Sảnh.

Nếu báo cổng `3000` đang được sử dụng, dừng cửa sổ `npm run dev` cũ rồi chạy lại khối lệnh trên. Xem log khi cần; nhấn `Ctrl+C` để thoát chế độ theo dõi log.

```powershell
docker compose logs -f backend frontend
```

Dừng hệ thống bằng lệnh dưới đây. Dữ liệu PostgreSQL và tệp tải lên vẫn nằm trong các volume của Compose.

```powershell
Set-Location 'E:\English\ME'
docker compose down
```

## Chạy Next.js với hot reload

Cần Docker Desktop và Node.js. Từ thư mục gốc, chạy các lệnh sau để đưa backend ra cổng `8080` trên máy local. Lệnh `stop` giải phóng cổng `3000` nếu frontend Docker đang chạy.

```powershell
docker compose stop frontend
@'
services:
  backend:
    ports:
      - "127.0.0.1:8080:8080"
'@ | docker compose -f docker-compose.yml -f - up --build -d --wait backend

Invoke-RestMethod 'http://127.0.0.1:8080/actuator/health'
```

Mở một cửa sổ PowerShell khác ở thư mục gốc và chạy Next.js. Chạy `npm.cmd ci` lần đầu và sau khi `package-lock.json` thay đổi.

```powershell
Set-Location .\ENGLISHTRACKER_NEXTJS
$env:BACKEND_INTERNAL_URL = 'http://127.0.0.1:8080'
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

Mở [Next.js dev](http://127.0.0.1:3000). Khi xong, nhấn `Ctrl+C` trong cửa sổ Next.js rồi chạy `docker compose down` từ thư mục gốc.

## Chạy backend trực tiếp với Maven

Dùng cách này khi đã có JDK 21, Maven và PostgreSQL 16 đang chạy. Tạo sẵn cơ sở dữ liệu `englishtracker` và cấp quyền tạo bảng cho tài khoản kết nối. Flyway tự áp dụng migration lúc khởi động.

```powershell
Set-Location .\ENGLISHTRACKER_BACKEND
java -version
mvn.cmd -version

$env:SPRING_DATASOURCE_URL = 'jdbc:postgresql://127.0.0.1:5432/englishtracker'
$env:SPRING_DATASOURCE_USERNAME = 'englishtracker'
$env:SPRING_DATASOURCE_PASSWORD = 'mat-khau-postgresql-local'
$env:APP_SEED_ADMIN_PASSWORD = 'mat-khau-admin-tu-dat'
$env:STORAGE_ROOT = Join-Path $env:TEMP 'englishtracker-storage'
mvn.cmd spring-boot:run '-Dspring-boot.run.arguments=--server.address=127.0.0.1 --server.port=8080'
```

Thay tên tài khoản và mật khẩu mẫu bằng thông tin PostgreSQL local. Sau khi backend sẵn sàng, dùng khối lệnh Next.js ở mục trên trong một cửa sổ PowerShell khác.

## Chạy kiểm thử

Backend, từ thư mục `ENGLISHTRACKER_BACKEND` với JDK 21 đang hoạt động.

```powershell
mvn.cmd test
```

Frontend, từ thư mục `ENGLISHTRACKER_NEXTJS` sau `npm.cmd ci`. Lệnh kiểm thử chính tả bên dưới dùng Node.js 24.

```powershell
& '.\node_modules\.bin\tsc.cmd' --noEmit --incremental false
node --test --test-isolation=none src/tests/vocabulary-spelling.test.mjs
```
