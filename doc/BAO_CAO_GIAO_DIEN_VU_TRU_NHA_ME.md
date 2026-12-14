# Báo cáo: Thống nhất giao diện theo chủ đề "Vũ trụ nhà Mê"

Nhánh: `claude/beautiful-bell-3mvayn` · Linh vật: **Chú heo Chibi**

## 1. Đã làm trong đợt này (màn đăng nhập học viên)

| Hạng mục | Trước | Sau |
|---|---|---|
| Nhãn nhỏ | "Sảnh Chiến Đấu 2D" | "Vũ trụ nhà Mê" |
| Biểu tượng đầu trang | Ô vuông pixel hình tháp, không có danh tính | Chú heo Chibi "mặt C" đã chốt ở PR #52 (`public/brand/me-pig-c-face.svg`), nhún nhẹ, tắt khi bật reduced-motion |
| Lời chào | "Chọn đúng nhân vật … vào Sảnh" | Heo Chibi chờ ở cổng vũ trụ, mời chọn nhân vật |
| Nền | Gradient xanh đêm phẳng | Bầu trời sao + tinh vân nhẹ (`.cosmos-sky`) |
| Chữ phụ | "vào sảnh & xem xếp hạng", "Chạm để vào" | "bước vào Vũ trụ nhà Mê", "Chạm để bay vào" |
| Đã bỏ | Cụm "Hệ thống 2D" và khối `tower-room-header` | – |

File: `src/components/auth/StudentCharacterPicker.tsx`, `src/app/tower-learning.css`.
Logic đăng nhập, cache danh sách, thử lại: giữ nguyên.

**Chưa kiểm chứng:** môi trường không có `node_modules`, nên chưa chạy build/tsc và chưa chụp ảnh. Cần `npm i && npm run dev` xem thử `/login`.

Lưu ý: bản heo tự vẽ ban đầu đã bỏ, dùng linh vật của PR #52. Nhánh này cần merge sau PR #52 (hoặc cùng nó) để có `public/brand/` và `public/icons/`.

## 2. Những điểm còn lệch chủ đề (cần chỉnh tiếp)

Mức ưu tiên: **P1** làm ngay · **P2** nên làm · **P3** sau.

1. **P1 – Cổng giáo viên `/teacher/login`** vẫn là "Studio Ink" xanh cobalt, `BrandMark` 3 thanh, chữ "ADMIN". Hai cổng đăng nhập nhìn như hai sản phẩm khác nhau. Đề xuất: giữ giao diện làm việc tối giản của giáo viên, nhưng màn đăng nhập dùng cùng bầu trời sao + heo Chibi (đội kính/cầm bút) và nhãn "Cổng Giáo viên · Vũ trụ nhà Mê".
2. **P1 – Danh tính thương hiệu:** `BrandMark` (3 thanh) vẫn là logo ở sidebar/trang giáo viên. Favicon/icon PWA đã có heo ở PR #52; còn lại thay `BrandMark` bằng heo thu nhỏ.
3. **P1 – Sảnh `QuestLobby`:** tiêu đề "Sảnh học tập ME English", từ vựng "Sảnh", "Tháp", "Quest" lẫn nhau. Cần chốt bộ từ: *Vũ trụ nhà Mê* (toàn app) → *hành tinh/trạm* (từng khu) → *nhiệm vụ* (bài tập).
4. **P2 – Tài liệu cũ mâu thuẫn:** `doc/PHONG_CACH_UI_2D_PIXEL_ART.md`, `DESIGN.md`, `PRODUCT.md` còn mô tả "Learning Tower"/"2D Quest World"/"Studio Ink". `src/app/globals.css` còn comment "2D Quest World Theme". Cập nhật sau khi chốt chủ đề.
5. **P2 – Bảng màu:** token `--tower-*` (tên "tháp"). Nên đổi tên thành `--cosmos-*` (hoặc alias) và thêm hồng heo `#ffc2d1`/`#ff8fab`, tím tinh vân `#2b2a55`, vàng sao `#f1c583` (đã có).
6. **P2 – Nhân vật học viên:** `PixelCharacter` là pixel-art, còn heo là vector mềm. Hai phong cách trên cùng một màn. Chọn một: (a) chuyển nhân vật sang chibi vector cùng nét, hoặc (b) làm heo pixel-art. Khuyến nghị (a), vì chủ đề chibi.
7. **P2 – Thẻ giấy kem (`tower-paper`):** nền kem + chữ nâu hợp "tháp gỗ", hơi lệch với vũ trụ. Cân nhắc thẻ kính tối viền sao, hoặc giữ kem làm điểm nhấn ấm.
8. **P3 – Giọng văn:** thống nhất xưng hô thân thiện (heo Chibi nói chuyện với học viên) ở trạng thái rỗng, lỗi, tải ("Máy chủ đang khởi động…" có thể là "Heo đang đánh thức phi thuyền…").
9. **P3 – Heo Chibi ở nơi khác:** loading, trạng thái rỗng, kết quả bài tập, offline banner; chọn 3–4 biểu cảm (vui, buồn, ngủ, ăn mừng).
10. **P3 – Âm thanh/hiệu ứng:** `playVictorySfx` khi đăng nhập có thể thay bằng tiếng "oink" nhẹ (tùy chọn, tôn trọng reduced-motion/mute).

## 3. Thứ tự đề xuất
Màn đăng nhập học viên (xong) → Cổng giáo viên + BrandMark/favicon → Từ vựng Sảnh/Lobby → Bảng màu/tài liệu → Nhân vật đồng bộ nét → Biểu cảm heo & giọng văn.

## 4. Câu hỏi cần anh xác nhận
- "Vũ trụ nhà Mê" là tên cả app, hay chỉ khu học viên?
- Màu heo hồng nhạt đã hợp ý chưa, có phụ kiện (mũ phi hành gia, kính) không?
- Cổng giáo viên có muốn đổi sang chủ đề này luôn không?
