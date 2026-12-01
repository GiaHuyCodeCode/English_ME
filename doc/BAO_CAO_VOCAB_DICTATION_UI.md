# Báo cáo: Nâng cấp UI Vocabulary Exercise (Dictation)

Ngày: 2026-12-01
Trạng thái: đã code xong, `tsc --noEmit` sạch. Chưa chạy thử trên trình duyệt. ESLint không chạy được vì project chưa có file cấu hình.

## File đã sửa
Thư mục: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/`
- `DictationBlock.tsx`
- `DictationBlock.module.css` (file mới)
- `VocabularyScene.module.css`

## 1. Bố cục bản web (từ 900px)
- Sân đấu nằm trên, rộng toàn chiều ngang (cao khoảng 11–15rem), không còn bị ép vào cột trái hẹp.
- Phần điều khiển nằm dưới, chia 2 cột: trái là nghĩa tiếng Việt + ô nhập + thanh năng lượng; phải là đồng nghĩa + gợi ý.
- Khung rộng hơn (`max-w-5xl`), nghĩa tiếng Việt to hơn. Không bỏ nội dung nào. Ô đồng nghĩa chỉ hiện khi có dữ liệu.
- Lưu ý: thay đổi trong `VocabularyScene.module.css` ảnh hưởng mọi nơi dùng `VocabularyScene`, không riêng Dictation.

## 2. Khi gõ sai
- Panel đỏ sẫm, viền đỏ, từ đúng chữ rất lớn (1.9–3rem), màu vàng kem có glow; dòng diff ký tự to hơn.
- Thời gian hiển thị khoảng 4.5–6 giây cộng theo độ dài từ (tối đa 9 giây); trước đây 2.5–3.5 giây. Có thanh đếm ngược.
- Ô nhập bị khoá (`readOnly`), chữ cũ gạch ngang, khung rung.
- 1.5 giây đầu chặn Enter và nút để kịp đọc. Sau đó Enter hoặc "Xoá & gõ lại" sẽ xoá sạch đáp án cũ, người học gõ lại từ đầu. Hết giờ cũng tự xoá.

## 3. Hiệu ứng combo
| Chuỗi đúng | Hiệu ứng |
|---|---|
| ≥3 | Viền xanh cyan có glow, chữ cyan |
| ≥5 | Viền xanh–vàng chạy động, chữ xanh lá |
| ≥10 | Viền hồng–vàng chạy nhanh, chữ vàng phát sáng |

- Mỗi lần đúng: popup "COMBO ×N" kèm nhãn BUSTER ON / FULL CHARGE / ULTIMATE ARMOR, khung nháy xanh.
- Gõ sai thì chuỗi về 0 như cũ.

## 4. Mượt hơn, kiểu Mega Man X
- Chuyển động nhân vật, boss, chữ hit/callout đổi từ `steps()` giật sang easing mượt. Hiệu ứng nháy (slash, flash) giữ kiểu pixel.
- Thanh năng lượng thành 4 ô kiểu thanh máu của X, kèm thanh Perfect Window.
- Tôn trọng `prefers-reduced-motion`.

## Cách kiểm tra
`npm run dev`, vào bài Dictation: gõ sai một từ để xem panel đáp án và việc khoá ô nhập; gõ đúng liên tiếp để xem các mức combo.
