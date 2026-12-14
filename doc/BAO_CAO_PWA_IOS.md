# Báo cáo PWA iOS và linh vật ME – các việc cần làm tiếp

Ngày: 2026-12-14. Trạng thái: **đã làm xong phần PWA cơ bản và bộ icon**. Chưa thử trên iPhone thật, chưa deploy.

## 1. Bối cảnh

Anh không có Mac nên không build được app iOS native. Cách phù hợp nhất lúc này là **PWA**: mở web bằng Safari rồi "Thêm vào MH chính". App có icon riêng, chạy toàn màn hình, vẫn dùng cache offline có sẵn. Không tốn 99 USD/năm.

Dự án đã có service worker offline (`public/sw.js`), banner offline và `appleWebApp` trong `layout.tsx`. Phần còn thiếu là icon PNG, manifest đúng tên, và hướng dẫn cho người dùng iPhone.

## 2. Đã làm

| Việc | File |
|---|---|
| Bộ icon PNG: 192, 512, maskable 512, apple-touch 180, favicon 48 | `ENGLISHTRACKER_NEXTJS/public/icons/` |
| Manifest đổi sang tên **ME ENGLISH**, màu nền `#0B0E14`, icon PNG, `lang`, `id`, `scope` | `src/app/manifest.ts` |
| Thẻ `icon` và `apple-touch-icon` | `src/app/layout.tsx` |
| Favicon mới | `src/app/favicon.ico` |
| Gợi ý cài đặt cho iPhone/iPad trong Safari (bấm Chia sẻ → Thêm vào MH chính), đóng được, nhớ lựa chọn | `src/components/layout/InstallHint.tsx`, `src/lib/pwa-install.ts` |
| Test cho điều kiện hiện gợi ý (4 test pass) | `src/tests/pwa-install.test.mjs` |
| File vẽ gốc của linh vật (mặt, đứng, nghiêng, nhảy) và logo kèm cờ Anh | `public/brand/` |

Đã kiểm tra: `tsc` sạch, `next build` thành công, manifest và các thẻ icon xuất ra đúng, `/icons/apple-touch-icon.png` trả về 200.

## 3. Linh vật đã chốt

- **Mặt C:** heo nét đen đều, mõm to hồng đậm, mắt cười, ngôi sao nhỏ trên đầu gợi "vũ trụ nhà Mê".
- Logo = mặt heo + huy hiệu cờ nước. Hiện dùng **cờ Anh** (tạm, anh chưa chọn giữa cờ Anh và cờ Mỹ).
- Tên linh vật **chưa đặt**. Gợi ý: Bánh Bao, Mê Mê, Sao Nhí.
- Cách vẽ lấy cảm hứng từ phong cách doodle, nhưng là nhân vật riêng. Không dùng nguyên nhân vật của tác giả khác để tránh rủi ro bản quyền và bị Apple từ chối khi lên App Store.

## 4. Cách cài trên iPhone (để anh thử)

1. Deploy bản này lên Vercel.
2. Mở địa chỉ web bằng **Safari** trên iPhone.
3. Bấm nút **Chia sẻ**, chọn **Thêm vào MH chính**, bấm **Thêm**.
4. Mở app từ icon ngoài màn hình chính.

## 5. Giới hạn cần biết của PWA trên iOS

- Không có trên App Store, không tìm thấy bằng tìm kiếm.
- iOS có thể xóa cache và dữ liệu cục bộ nếu không mở app nhiều tuần. Bài tập offline cần tải lại khi có mạng.
- Thông báo đẩy chỉ chạy từ iOS 16.4 trở lên và chỉ khi app đã thêm vào màn hình chính.
- Không có popup "Cài đặt" tự động như Android, nên em đã thêm gợi ý thủ công.

## 6. Việc cần làm tiếp

| # | Việc | Vì sao | Công sức | Ưu tiên |
|---|---|---|---|---|
| 1 | Anh chốt: cờ Anh hay Mỹ, tên linh vật | Em làm lại icon và chữ trong app theo lựa chọn | Nhỏ | Cao |
| 2 | Deploy và thử trên iPhone thật | Chưa kiểm tra icon, thanh trạng thái, vùng an toàn, bàn phím trên máy thật | Nhỏ | Cao |
| 3 | Thêm ảnh khởi động (splash) cho iPhone | Hiện màn hình đen trong lúc mở app lần đầu | Vừa | Trung bình |
| 4 | Đưa linh vật vào giao diện app: màn hình đăng nhập, trạng thái trống, lúc đang tải, chúc mừng đúng bài | Để thương hiệu hiện diện trong app, không chỉ ở icon | Vừa | Trung bình |
| 5 | Làm bộ icon cho từng ngôn ngữ (Nhật, Hàn, Trung, Pháp) | Mẫu logo kèm cờ đã có; cần tách cấu hình thương hiệu theo ngôn ngữ trong code | Vừa | Khi mở thêm ngôn ngữ |
| 6 | Làm linh vật chuyển động cho clip nhảy | Tách đầu, thân, tay, chân thành các lớp để làm hoạt hình (Lottie hoặc video) | Lớn | Theo kế hoạch clip |
| 7 | Kiểm tra tên "ME" và đăng ký nhãn hiệu nếu muốn bảo hộ | Linh vật là tài sản thương hiệu của anh | Ngoài code | Trước khi ra rộng |
| 8 | Nếu muốn lên App Store: bọc bằng **Capacitor**, build bằng máy Mac đám mây (Codemagic hoặc GitHub Actions), mua Apple Developer 99 USD/năm | Chỉ cần khi PWA không đủ (App Store, thông báo ổn định, tính năng native) | Lớn | Sau, khi cần |

## 7. Ghi chú

- Trang xem thử linh vật (ba mặt, các tư thế, logo theo nước) đã đăng ở artifact riêng tư của anh. Các file vẽ gốc nằm ở `public/brand/`.
- Chưa tạo pull request. Mọi thay đổi nằm trên nhánh `claude/funny-lamport-r3e8o0`.
