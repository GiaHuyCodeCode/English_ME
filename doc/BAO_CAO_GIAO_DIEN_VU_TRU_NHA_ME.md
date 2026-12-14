# Báo cáo: Thống nhất giao diện theo chủ đề "Vũ trụ nhà Mê"

Nhánh: `claude/beautiful-bell-3mvayn` · Linh vật: **Chú heo Chibi**

## 1. Đã làm (màn đăng nhập học viên)

Heo Chibi "mặt C" của PR #52 (`public/brand/me-pig-c-face.svg`) đứng đầu trang, tên **ME ENGLISH**, một dòng "Vũ trụ nhà Mê. Chọn nhân vật của bạn để vào học.", nền bầu trời sao, bỏ cụm "Sảnh Chiến Đấu 2D". Logic đăng nhập, cache danh sách, thử lại giữ nguyên.
File: `StudentCharacterPicker.tsx`, `tower-learning.css`. Nhánh này cần merge sau (hoặc cùng) PR #52 để có `public/brand/`.

## 1b. Kiểm tra lại bằng impeccable + taste-skill

Đã chạy thật: `tsc --noEmit` sạch; dựng `/login` với danh sách học viên giả, chụp 1440 và 390; `impeccable detect` (chỉ cảnh báo màu ngoài DESIGN.md ở `tower-learning.css`, đã có từ trước). Chưa thử trên thiết bị thật, chưa chạy `next build`.
`taste-skill` viết cho trang giới thiệu doanh nghiệp (ảnh thật, một mục một màn hình...), không áp cho màn đăng nhập của ứng dụng; chỉ dùng phần chống văn mẫu và kiểm tra nhìn thực tế.

Lỗi "AI slop" tìm thấy ở bản đầu của chính em, đã sửa:

| Lỗi | Sửa |
|---|---|
| Nhãn nhỏ viết hoa chữ mono phía trên tiêu đề (impeccable cấm hẳn kiểu kicker/eyebrow) | Bỏ |
| Lời chào dài, cute rập khuôn ("…bay vào nhé!"), rơi chữ "nhé!" một mình ở dòng 2 | Một dòng ngắn, `text-balance` |
| "Vũ trụ nhà Mê" lặp 2 lần, "Chạm để bay vào" lặp 4 lần trên 4 thẻ | Chỉ còn một lần; thẻ chỉ hiện "Đang vào..." khi bấm |
| Quầng hồng quanh heo (bóng không lệch, chỉ để trang trí) | Bỏ |
| Chỉ 7 chấm sao, trông như bụi | Thêm sao, vẫn tĩnh |

Còn lại, nói thẳng: chủ đề "vũ trụ" mới chỉ là nền sao + heo. Chưa có hành tinh/trạm nào, và hai nét vẽ (heo vector, nhân vật pixel) còn khác nhau. Đó là điểm 6 bên dưới, không phải đã xong.

## 2. Những điểm còn lệch chủ đề (cần chỉnh tiếp)

Mức ưu tiên là **nhận định của em**, không đo được: P1 làm trước · P2 nên làm · P3 để sau. Các mục dưới đã đối chiếu với code.

1. **P1 – Cổng giáo viên `/teacher/login`** vẫn là "Studio Ink" xanh cobalt, `BrandMark` 3 thanh, chữ "ADMIN". Hai cổng đăng nhập nhìn như hai sản phẩm khác nhau. Đề xuất: giữ giao diện làm việc tối giản của giáo viên, nhưng màn đăng nhập dùng cùng bầu trời sao + heo Chibi (đội kính/cầm bút) và nhãn "Cổng Giáo viên · Vũ trụ nhà Mê".
2. **P1 – Danh tính thương hiệu:** `BrandMark` (3 thanh) vẫn là logo ở sidebar/trang giáo viên. Favicon/icon PWA đã có heo ở PR #52; còn lại thay `BrandMark` bằng heo thu nhỏ.
3. **P1 – Từ vựng lẫn lộn (đã kiểm tra trong code):** "Sảnh học tập ME English" (`QuestLobby`), "Sảnh Chiến Đấu", "Cổng đấu", "Quay lại bản đồ Tháp". Cần chốt một bộ từ cho toàn app; đề xuất để anh quyết, em chưa đặt tên thay anh.
4. **P2 – Tài liệu cũ mâu thuẫn:** `doc/PHONG_CACH_UI_2D_PIXEL_ART.md`, `DESIGN.md`, `PRODUCT.md` còn mô tả "Learning Tower"/"2D Quest World"/"Studio Ink". `src/app/globals.css` còn comment "2D Quest World Theme". Cập nhật sau khi chốt chủ đề.
5. **P2 – Bảng màu:** token `--tower-*` (tên "tháp"). Nên đổi tên thành `--cosmos-*` (hoặc alias) và thêm hồng heo `#ffc2d1`/`#ff8fab`, tím tinh vân `#2b2a55`, vàng sao `#f1c583` (đã có).
6. **P2 – Nhân vật học viên:** `PixelCharacter` là pixel-art, còn heo là vector mềm. Hai phong cách trên cùng một màn. Chọn một: (a) chuyển nhân vật sang chibi vector cùng nét, hoặc (b) làm heo pixel-art. Khuyến nghị (a), vì chủ đề chibi.
7. **P2 – Thẻ giấy kem (`tower-paper`):** nền kem + chữ nâu hợp "tháp gỗ", hơi lệch với vũ trụ. Cân nhắc thẻ kính tối viền sao, hoặc giữ kem làm điểm nhấn ấm.
8. **P3 – Trạng thái rỗng/lỗi/tải:** chữ hiện là kỹ thuật ("Máy chủ đang khởi động…"). Có thể nói theo giọng linh vật, chỉ làm khi anh muốn.
9. **P3 – Heo ở nơi khác:** loading, rỗng, chúc mừng đúng bài. PR #52 đã có sẵn các tư thế (đứng, nghiêng, nhảy).

## 3. Thứ tự đề xuất
Màn đăng nhập học viên (xong) → Cổng giáo viên + BrandMark/favicon → Từ vựng Sảnh/Lobby → Bảng màu/tài liệu → Nhân vật đồng bộ nét → Biểu cảm heo & giọng văn.

## 4. Câu hỏi cần anh xác nhận
- "Vũ trụ nhà Mê" là tên cả app, hay chỉ khu học viên?
- Màu heo hồng nhạt đã hợp ý chưa, có phụ kiện (mũ phi hành gia, kính) không?
- Cổng giáo viên có muốn đổi sang chủ đề này luôn không?
