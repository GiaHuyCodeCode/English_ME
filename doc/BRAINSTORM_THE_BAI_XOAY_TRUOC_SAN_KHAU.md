# Brainstorm: thẻ bài xoay tròn trước khi hiện sân khấu mở rương

## Hiện trạng (`timeline.ts`)

`tear` (xé túi) → 4 × `fact` (4 thông tin trong đường hầm) → *(Huyền Thoại: 2 × `legendaryExtra`)* → **`flip` (sân khấu hiện, hero rơi xuống)** → `banner` → `finale`.

Thẻ xoay chen vào **giữa `fact` cuối và `flip`**, thêm một beat mới `cardSpin` (khoảng 3 giây, Huyền Thoại +1 giây). Cảnh vẫn không có nút bỏ qua.

Cả ba phương án dùng chung: mặt lưng thẻ mang màu rank (không lộ hero), ảnh hero chỉ hiện ở nhịp cuối, sau đó thẻ phóng to lấp đầy màn rồi chớp trắng sang sân khấu.

## Ba phương án (ảnh minh hoạ trong `brainstorm_the_bai_xoay/`)

| | A. Xoay 3D rồi phóng vào sân khấu | B. Vòng thẻ quay, chọn 1 thẻ | C. Thẻ đổi màu theo từng rank rồi chốt |
|---|---|---|---|
| Ý tưởng | Một thẻ nổi lên từ đường hầm, xoay quanh trục dọc 3 vòng và chậm dần, dừng ở mặt có ảnh hero, rồi phóng to vào sân khấu. | 8 thẻ úp quay thành vòng tròn quanh màn hình, chậm dần, 7 thẻ rơi xuống mờ đi, thẻ còn lại lật ra hero. | Thẻ xoay nhanh, màu mặt lưng và thanh rank bên dưới chạy qua cả 8 rank như máy quay thưởng, chậm dần rồi chốt đúng rank của hero. |
| Cảm giác | Gọn, sang, dễ làm. | Hồi hộp kiểu "rút một thẻ trong nhiều thẻ", nhiều chuyển động nhất. | Hồi hộp về rank, hợp với việc rank đã có màu riêng. |
| Huyền Thoại | Thêm 1 vòng xoay, viền vàng, tia sáng quét qua. | Thẻ được chọn là thẻ vàng, 7 thẻ còn lại tối đi. | Quay gần trúng rank khác rồi mới nhảy sang vàng, có hiệu ứng "suýt trượt". |
| Chi phí làm | Thấp: 1 thẻ, CSS 3D. | Trung bình: 8 thẻ, cần chỉnh phối cảnh trên điện thoại. | Trung bình: cần đồng bộ nhịp đổi màu với âm thanh. |
| Rủi ro | Ít. | Tốn GPU hơn trên máy yếu. | Rank bị lộ trước hero (nhưng thông tin rank vốn đã hiện trong 4 fact). |

## Cách làm chung

- Thêm `cardSpin` vào `BeatKind` và `buildTimeline`, đặt trước `flip`. Kết thúc bằng `whiteOut` có sẵn rồi sang sân khấu.
- Chỉ dùng `transform` và `opacity` (`backface-visibility: hidden`), không đụng layout, để chạy mượt trên điện thoại.
- Tải trước ảnh hero và ảnh sân khấu trong lúc xé túi để không bị khựng khi thẻ lật.
- Âm thanh: mỗi lần thẻ lật qua cạnh phát một tiếng "tick" (có sẵn trong `audio.ts`), tần số giảm dần theo tốc độ xoay.
- `prefers-reduced-motion`: bỏ xoay, chỉ mờ chuyển từ mặt lưng sang mặt trước.
- Màu thẻ lấy từ `RANKS[rank].hue` (đã có), ảnh mặt trước từ `public/heroes/art/<id>.webp`.

## Đề xuất

Làm **A** trước (rủi ro thấp, đúng yêu cầu "thẻ xoay rồi mới hiện sân khấu"), rồi thêm cú "chạy qua các rank" của **C** vào nhịp chậm dần của A cho hero Huyền Thoại. **B** để dành nếu muốn một màn mở rương dài và hoành tráng hơn.
