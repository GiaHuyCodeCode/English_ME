# Hướng Dẫn Tự Cập Nhật Thủ Công (Manual) Backend & Frontend

Tài liệu này giúp anh tự build, khởi động lại và kiểm tra **Backend (Spring Boot)** và **Frontend (Next.js)** sau mỗi lần chỉnh sửa code tại `E:\English\ME` mà không cần trợ giúp.

> **Điều kiện bắt buộc trước khi chạy:** Mở **Docker Desktop** và đợi trạng thái **Engine running** (biểu tượng Docker dưới khay hệ thống hết nhấp nháy).  
> *(Lưu ý trên máy hiện tại: Docker Desktop và Node.js v24 đã có sẵn; Java local là bản 17 trong khi Backend cần Java 21, nên build/chạy Backend qua Docker là ổn định và đỡ lỗi nhất.)*

---

## 1. Quy tắc vàng: Phân biệt `restart` và `--build`

- ❌ **KHÔNG dùng `docker compose restart`** sau khi sửa code: lệnh này chỉ khởi động lại bản build cũ, **code mới sẽ không được áp dụng**.
- ✅ **LUÔN dùng `docker compose up -d --build ...`**: Docker sẽ đóng gói lại phần vừa sửa và thay thế container đang chạy, **giữ nguyên toàn bộ dữ liệu PostgreSQL (`pgdata`) và file đã upload (`media_storage`)**.

---

## 2. Cập nhật nhanh theo từng tình huống (Docker Compose)

Mở **PowerShell**, copy-paste đúng khối lệnh tương ứng với phần anh vừa sửa:

### Tình huống A: Chỉ sửa Backend (`ENGLISHTRACKER_BACKEND/...`)

```powershell
Set-Location 'E:\English\ME'
docker compose up -d --build --no-deps --wait backend
docker compose exec -T backend wget -qO- http://localhost:8080/actuator/health
```

- Kết quả đúng: trả về `{"status":"UP"}`.
- Nếu anh có thêm file SQL migration mới trong `ENGLISHTRACKER_BACKEND/src/main/resources/db/migration/`, Flyway sẽ **tự động chạy** khi `backend` khởi động lại.

### Tình huống B: Chỉ sửa Frontend (`ENGLISHTRACKER_NEXTJS/...`)

```powershell
Set-Location 'E:\English\ME'
docker compose up -d --build --no-deps --wait frontend
Invoke-WebRequest 'http://localhost:3000' -UseBasicParsing | Select-Object StatusCode
```

- Kết quả đúng: `StatusCode` là `200`.
- Sau đó mở trình duyệt `http://localhost:3000` và bấm **`Ctrl + Shift + R`** (Hard Refresh) để xóa cache cũ trên trình duyệt.

### Tình huống C: Sửa cả Backend lẫn Frontend (hoặc mới pull code về)

```powershell
Set-Location 'E:\English\ME'
docker compose up -d --build --wait
docker compose ps
docker compose exec -T backend wget -qO- http://localhost:8080/actuator/health
Invoke-WebRequest 'http://localhost:3000' -UseBasicParsing | Select-Object StatusCode
```

- Kết quả đúng: `docker compose ps` hiện 3 container (`postgres`, `backend`, `frontend`) đều đang chạy (`Up` / `healthy`).

### Tình huống D: Ép build sạch hoàn toàn khi nghi bị dính cache Docker

Dùng khi đổi `package.json`, `pom.xml`, hoặc thấy sửa code rồi mà chạy vẫn ra bản cũ:

```powershell
Set-Location 'E:\English\ME'
docker compose build --no-cache backend frontend
docker compose up -d --wait
```

*(Nếu chỉ muốn build sạch một bên thì thay `backend frontend` bằng `backend` hoặc `frontend`.)*

---

## 3. Chế độ sửa giao diện nhanh (Hot Reload Frontend + Backend Docker)

Nếu anh đang chỉnh sửa **Frontend liên tục**, mỗi lần đợi Docker build `next build` sẽ hơi lâu. Hãy chạy Frontend trực tiếp bằng Node.js (`npm run dev`) để **sửa file lưu lại là web tự cập nhật sau 1–2 giây**:

### Bước 1: Bật `postgres` + `backend` (mở cổng `8080`) và tắt `frontend` Docker

```powershell
Set-Location 'E:\English\ME'
docker compose stop frontend
@'
services:
  backend:
    ports:
      - "127.0.0.1:8080:8080"
'@ | docker compose -f docker-compose.yml -f - up --build -d --wait backend

Invoke-RestMethod 'http://127.0.0.1:8080/actuator/health'
```

### Bước 2: Mở một cửa sổ PowerShell khác để chạy Frontend dev

```powershell
Set-Location 'E:\English\ME\ENGLISHTRACKER_NEXTJS'
$env:BACKEND_INTERNAL_URL = 'http://127.0.0.1:8080'
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

- Mở trình duyệt tại: `http://127.0.0.1:3000`.
- **Khi sửa Frontend:** chỉ cần Save file (`.tsx`, `.ts`, `.css`), web tự cập nhật ngay. *(Chỉ khi sửa `package.json` mới cần bấm `Ctrl + C`, chạy `npm.cmd ci` hoặc `npm.cmd install`, rồi chạy lại `npm.cmd run dev`.)*
- **Khi sửa Backend trong lúc đang chạy dev:** ở cửa sổ PowerShell khác, chạy lại khối lệnh **Bước 1** ở trên. Cửa sổ `npm run dev` cứ để nguyên không cần tắt.
- **Khi muốn quay lại chạy full Docker:** bấm `Ctrl + C` ở cửa sổ `npm run dev` để trả cổng `3000`, rồi chạy lại khối lệnh **Tình huống C** ở Mục 2.

---

## 4. Kiểm tra lỗi code trước khi build (khuyên dùng)

Chạy kiểm tra nhanh giúp phát hiện lỗi cú pháp / kiểu dữ liệu ngay, đỡ mất công chờ Docker build:

### Kiểm tra Frontend (TypeScript + Lint + Unit Test)

```powershell
Set-Location 'E:\English\ME\ENGLISHTRACKER_NEXTJS'
& '.\node_modules\.bin\tsc.cmd' --noEmit --incremental false
npm.cmd run lint
Get-ChildItem .\src\tests\*.test.mjs | ForEach-Object { node --test --test-isolation=none $_.FullName }
```

*(Nếu mới cài thêm thư viện hoặc báo thiếu `node_modules`, chạy `npm.cmd ci` trước.)*

### Kiểm tra Backend (Biên dịch & Test bằng Docker Maven JDK 21)

Vì máy chưa cài JDK 21 và Maven trực tiếp, anh có thể chạy test Backend thông qua container Maven chính thức:

```powershell
Set-Location 'E:\English\ME\ENGLISHTRACKER_BACKEND'
docker run --rm -v "${PWD}:/app" -w /app maven:3.9.9-eclipse-temurin-21-alpine mvn test
```

---

## 5. Xem log & Dừng hệ thống an toàn

### Xem log trực tiếp khi bị lỗi (nhấn `Ctrl + C` để thoát)

```powershell
Set-Location 'E:\English\ME'
docker compose logs -f --tail=100 backend
# hoặc chỉ xem frontend:
docker compose logs -f --tail=100 frontend
```

### Dừng toàn bộ hệ thống (vẫn giữ dữ liệu DB & file upload)

```powershell
Set-Location 'E:\English\ME'
docker compose down
```

> ⚠️ **CẢNH BÁO:** Tuyệt đối **KHÔNG** chạy `docker compose down -v` nếu không muốn xóa sạch toàn bộ cơ sở dữ liệu (`pgdata`) và file PDF/ảnh (`media_storage`).

---

## 6. Đẩy code lên GitHub (nếu có deploy lên server / Vercel)

Sau khi đã kiểm tra chạy ổn ở local, nếu anh muốn lưu phiên bản lên GitHub (`origin/main`) hoặc kích hoạt auto-deploy (như Vercel cho `ENGLISHTRACKER_NEXTJS`):

```powershell
Set-Location 'E:\English\ME'
git status
git add -A
git commit -m "Mo ta ngan gon nhung gi da sua"
git push origin main
```

---

## 7. Xử lý nhanh các lỗi hay gặp

| Triệu chứng / Lỗi | Nguyên nhân | Cách xử lý |
|---|---|---|
| `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified` | Chưa bật **Docker Desktop** | Mở Docker Desktop, đợi Engine khởi động xong rồi chạy lại lệnh |
| `port is already allocated` hoặc `EADDRINUSE` ở cổng `3000` / `8080` | Đang có `npm run dev` hoặc container khác chiếm cổng | Bấm `Ctrl + C` tắt `npm run dev` cũ, hoặc chạy `docker compose down` rồi bật lại |
| Sửa Frontend/Backend rồi nhưng vào web vẫn thấy như cũ | Quên cờ `--build`, hoặc trình duyệt đang cache | Chạy lại `docker compose up -d --build ...` rồi bấm `Ctrl + Shift + R` trên trình duyệt |
| Backend báo lỗi Flyway `Validate failed` / `checksum mismatch` | Sửa trực tiếp file `V1__...` đến `V7__...` đã chạy trước đó | **Không sửa file migration cũ**; hãy tạo file mới tăng số thứ tự (ví dụ `V8__ten_thay_doi.sql`) |
| Kiểm tra tiến trình nào đang giữ cổng `3000` hoặc `8080` | Có tiến trình chạy ngầm | Chạy `Get-NetTCPConnection -LocalPort 3000,8080 -ErrorAction SilentlyContinue \| Format-Table LocalPort,State,OwningProcess` |


Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object { taskkill /PID $_.OwningProcess /T /F }