# Brainstorm: tên "Mê English" và màu chủ đạo Pink Guava

Phạm vi như đã chốt: **chỉ UI bên ngoài**, không động khung chiến đấu. Bảng màu anh gửi (Marusya Design) là **gợi ý màu để tham khảo**; ý tưởng dưới đây là đề xuất của em, **chưa áp màu vào code**.

## 1. Đổi tên: đã làm

Đổi thành **Mê English** (chữ thường có dấu, không viết hoa toàn bộ) ở các chuỗi hiển thị:

| Nơi | Trạng thái |
|---|---|
| Tiêu đề trang đăng nhập học viên | Đã đổi |
| Sảnh học tập ("Sảnh học tập Mê English") | Đã đổi |
| Sidebar giáo viên, cổng giáo viên (giữ hậu tố "ADMIN") | Đã đổi |
| `layout.tsx`: title, applicationName, description, openGraph | Đã đổi |

**Còn lại, cần anh đồng ý rồi mới làm:**
- `manifest.ts`, tên app dưới icon iPhone, nằm ở PR #52 (nhánh khác). Nên sửa khi PR đó merge, tránh xung đột.
- `PRODUCT.md` và `DESIGN.md` đang ghi "Tên thương hiệu duy nhất: ME ENGLISH". Hai file này cần cập nhật để các công cụ thiết kế không kéo ngược lại tên cũ.
- Logo PWA/icon có thể có chữ "ME": cần kiểm tra file vẽ gốc.
- Tên "Mê" có dấu: font IBM Plex Sans hiển thị đúng (đã thấy trong ảnh chụp), nhưng nhớ khi tên xuất hiện ở tên file, URL, email thì dùng "me-english".

## 2. Đo thực tế: bảng màu này dùng được ở đâu

Em tính độ tương phản (chuẩn WCAG, chữ thường cần ≥ 4.5:1, chữ lớn/biểu tượng ≥ 3:1):

| Chữ trên nền | Tỉ lệ | Kết luận |
|---|---|---|
| Charleston `#1E3309` trên Light Pink `#FCA9AA` | 7.43 | Tốt, dùng cho nút/thẻ hồng |
| Charleston trên Deep Blush `#F2678E` | 4.64 | Đạt, **nút chính nên là Deep Blush + chữ Charleston** |
| Charleston trên Cerise `#E23260` | 3.17 | Chỉ chữ lớn |
| Trắng trên Cerise | 4.32 | Sát ngưỡng: chỉ chữ đậm ≥ 14px |
| Trắng trên Deep Blush | 2.96 | **Không đạt** |
| Cerise trên Light Pink | 2.35 | **Không đạt**, tránh chữ Cerise trên nền hồng nhạt |
| Citron `#849A28` trên Charleston | 4.33 | Sát ngưỡng, dùng cho tiêu đề lớn/biểu tượng |
| Citron trên Light Pink | 1.72 | **Không đạt** |

Hệ quả: hồng dùng làm **nền** (nút, thẻ, huy hiệu) với chữ xanh Charleston thì đẹp và đọc tốt; hồng dùng làm **chữ** trên nền sáng thì hỏng.

## 3. Hai xung đột phải xử lý trước khi áp màu

1. **Hồng-đỏ và màu báo lỗi.** `DESIGN.md` quy định đỏ = sai/lỗi (`#F87171`), xanh lá = đúng. Cerise và Deep Blush rất gần hue đỏ này. Nếu nút chính hồng và thông báo lỗi cũng hồng-đỏ, học viên khó phân biệt. Hướng xử lý: Cerise không dùng cho nút/thao tác; lỗi luôn có biểu tượng + chữ; hoặc đổi màu lỗi sang đỏ cam đậm hơn hẳn.
2. **Xanh lá Citron và màu "đúng".** Citron (vàng-xanh olive) khác `#34D399` (xanh ngọc) đủ để không nhầm, nhưng không dùng Citron cho trạng thái đúng/sai.

## 4. Ba hướng dùng màu (để anh chọn)

**Hướng 1 – "Đêm ổi" (em khuyến nghị cho khu học viên).** Giữ cảm giác vũ trụ tối, nhưng nền đêm chuyển từ xanh navy sang xanh lá cực tối lấy từ Charleston (tối hơn `#1E3309` nhiều), sao màu Light Pink và Citron, tinh vân hồng mờ. Nút chính Deep Blush + chữ Charleston. Heo hồng nổi trên nền xanh đen.
- Ưu: khác biệt rõ, đúng "vũ trụ nhà Mê", khớp chế độ tối ưu tiên của PRODUCT.md.
- Rủi ro: xanh lá tối + hồng có thể giống "giáng sinh" nếu dùng nhiều Citron; hạn chế Citron ở điểm nhấn nhỏ.

**Hướng 2 – "Ngày ổi" (sáng).** Nền Light Pink rất nhạt, chữ Charleston, Cerise cho điểm nhấn lớn. Ưu: tươi, hợp trẻ em. Rủi ro: PRODUCT.md ghi light mode làm sau; heo hồng trên nền hồng mất nổi bật.

**Hướng 3 – Chỉ đổi điểm nhấn.** Giữ nền navy hiện tại, chỉ thay màu nhấn (vàng `#f1c583` → Deep Blush). Ưu: ít rủi ro, ít việc. Rủi ro: navy + hồng ít liên quan tới quả ổi, bảng màu của anh gần như không thể hiện.

## 5. Phân vai màu đề xuất cho Hướng 1 (tham khảo)

| Vai | Màu | Ghi chú |
|---|---|---|
| Nền sâu | Charleston tối hơn (khoảng `#0F1A06`, em tự pha, cần anh duyệt) | Có tông xanh, không phải đen thuần |
| Mặt phẳng/thẻ | Charleston `#1E3309` | |
| Nút chính, liên kết | Deep Blush `#F2678E`, chữ Charleston | 4.64 |
| Điểm nhấn lớn (huy hiệu, số lớn) | Cerise `#E23260` | Không dùng làm chữ nhỏ |
| Chữ nhẹ, sao | Light Pink `#FCA9AA` | Trên nền tối dùng thoải mái (7.43) |
| Điểm nhấn phụ | Citron `#849A28` | Chỉ lớn/biểu tượng |
| Đúng / sai / cảnh báo | Giữ nguyên semantic hiện có | Xử lý xung đột mục 3 |

Cổng giáo viên: nên giữ nền trung tính tối để dễ đọc bảng số; chỉ đổi màu nhấn `#5AB9FC` → Deep Blush, bớt hồng ở vùng dữ liệu.

## 6. Ý tưởng nhận diện

- **Lõi hồng của quả ổi** làm họa tiết: các hạt nhỏ li ti thay chấm sao trên nền (hạt = sao). Một hình ẩn dụ đủ, không cần thêm hành tinh.
- **Heo "mặt C"** vốn hồng; trên nền Đêm ổi nên thêm viền sáng mảnh Light Pink thay vì quầng sáng (quầng sáng đã bị loại ở lần kiểm tra trước).
- **Sao trên đầu heo** đang vàng; có thể đổi sang Citron hoặc Light Pink cho đồng bộ, hoặc giữ vàng làm điểm lạ duy nhất. Cần anh quyết.
- **Chữ "Mê English":** chỉ cần một kiểu chữ đậm sạch; chữ "Mê" có thể tô Deep Blush, "English" màu kem. Tránh chữ gradient.

## 7. Điều nên tránh

- Gradient hồng–xanh làm chữ hoặc nền lớn.
- Hồng làm màu chữ nhỏ trên nền sáng (đã đo, không đạt).
- Dùng Cerise cho nút làm bài (nhầm với lỗi).
- Màu tím/lavender pha vào để "dễ thương": bảng màu của anh không cần, và hồng + tím dễ thành khuôn mẫu.

## 8. Câu hỏi cần anh trả lời

1. Hướng nào: 1 (Đêm ổi), 2 (Ngày ổi) hay 3 (chỉ đổi điểm nhấn)?
2. Có đồng ý cập nhật `PRODUCT.md`/`DESIGN.md` sang tên "Mê English" và bảng màu mới không?
3. Màu báo lỗi: giữ đỏ nhạt `#F87171` hay đổi sang đỏ cam đậm để tách khỏi hồng?
4. Sao trên đầu heo: vàng, Citron hay Light Pink?

## 9. Đã áp dụng (sau khi anh duyệt)

| Khu | Thay đổi | Ghi chú |
|---|---|---|
| Khu giáo viên (`globals.css`) | Nền, thẻ, viền chuyển sang xanh đen tông Charleston; màu chính/vòng focus = Deep Blush, chữ nút = Charleston (4.64) | Màu lỗi đổi từ đỏ nhạt `#F87171` sang đỏ cam `hsl(8 90% 62%)` để tách khỏi hồng |
| Trang học viên bên ngoài | Nền xanh đen; màu chính = Cerise tối hơn một bậc (**màu em pha thêm**, để chữ/liên kết trên giấy kem đạt ≥ 4.5:1); nút `.tower-cta` = Deep Blush + chữ Charleston | Chỉ áp ở `/`, `/login`, `/student`, `/student/lessons`, `/student/library`, `/student/assignments` qua `data-zone="outer"` trong `MainLayout` |
| Khung chiến đấu và trang làm bài | **Không đổi** | Các trang này nằm ở `data-zone="game"`, giữ nguyên bảng màu cũ |

**Chưa làm / chưa kiểm chứng**
- Bản đồ Sảnh (`QuestLobby`) vẫn là hình gỗ/pixel nâu; đổi sang hành tinh là một việc vẽ lại riêng, chưa làm.
- Mới xem ảnh khung giáo viên (màn khóa quản trị) và một trang học viên rỗng; chưa xem các trang có dữ liệu thật, chưa xem điện thoại.
- Một số màu chữ gán cứng (ví dụ nâu `#815332`, `#754925` trong thẻ kem) chưa đổi.
- `PRODUCT.md`, `DESIGN.md`, `manifest.ts` (PR #52) chưa cập nhật.

## 10. Sảnh thành vũ trụ + màn chờ máy chủ

- **Sảnh (`QuestLobby.module.css`):** bỏ tường/thảm/cửa gỗ; phòng thành bầu trời sao xanh đen có tinh vân hồng; 6 trạm thành 6 hành tinh (Luyện tập hồng nhạt, Bảng nhiệm vụ Cerise, Tiến độ & xếp hạng Citron có vương miện, Thư viện Deep Blush, Học nhanh mận sẫm, Đấu trường xanh đậm viền hồng). Nhãn tiếng Việt, logic đi bộ và bấm trạm giữ nguyên. Chỉ sửa CSS, không sửa logic. Đã chụp 1440 và 390.
- **Màn chờ (`ServerWakeLoader`):** thay cho màn trống/nền trơn khi chờ máy chủ, dùng ở `AuthGuard` và Sảnh. Heo Chibi gõ máy tính (các dòng chữ chạy, con trỏ nhấp nháy, hai chân vỗ xen kẽ), thanh tiến trình chạy liên tục, số giây đã chờ, sau 8 giây hiện lời giải thích "30–90 giây". Làm bằng SVG + CSS (không phải file GIF) để nhẹ, nét, đúng màu; tắt chuyển động khi bật giảm chuyển động.
- **Chưa kiểm chứng:** dùng dữ liệu giả để chụp; góc dưới ảnh Sảnh có nhãn "1 error" của chế độ dev, nhiều khả năng do dữ liệu giả của em, chưa xác nhận; chưa thử với backend thật.
