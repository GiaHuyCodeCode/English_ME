# Spike: Luffy ghép layer trên khung chibi chung (bản thử, bỏ đi được)

Mục đích: xem một hero có "giống hero" không khi chỉ là các layer phủ lên **một thân mẫu nam dùng chung**,
và thân đã được tách mảnh để sau này dựng chuyển động chiến đấu. Không nối vào game. Giữ lại thì phải
qua bước duyệt thiết kế riêng.

- `luffy-layered-demo.html`: trang tương tác (tư thế, biểu cảm, bật/tắt layer). Một file, mở thẳng bằng trình duyệt.
- `luffy-layers-buildup.png`: Body → Outfit → Face → Hair → Accessories.
- `luffy-poses.png`, `luffy-layered-demo.gif`: 5 tư thế và chuyển động mẫu.
- `base-male.png`, `base-female.png`: hai thân mẫu cắt từ ảnh anh gửi (nguồn và giấy phép chưa xác nhận).
- `cut_parts.py`: cắt `base-male.png` thành 6 mảnh trong `parts/` (đầu, thân, 2 tay, 2 chân) + `parts.json` (vị trí, điểm xoay).
- `template.html` + `build.py`: nguồn của trang demo (SVG layer vẽ tay) và bước nhúng ảnh các mảnh.

## Thứ tự layer (sau → trước)
chân (+ ống quần, dép) → quần/hông → tay trái, tay phải → thân (+ áo vest, sash, sẹo ngực) → đầu (+ mặt, tóc, mũ rơm).

## Điều đã học
- Ghép 6 mảnh lại khớp ảnh gốc (lệch 257 trên 270.814 pixel opaque).
- Khớp vai cần là một "đầu tròn" có viền nằm dưới thân, và cằm cần một nét viền riêng, nếu không mép cắt phẳng lộ ra khi xoay.
- Hông/quần phải là nhóm riêng không nghiêng theo thân, nếu không phần da hông của chân lòi ra.
- Thân mẫu chỉ có góc nhìn chính diện, tay dang. Tư thế chiến đấu nhìn nghiêng sẽ cần thân mẫu góc 3/4 hoặc nghiêng.
- Bàn tay là bàn tay mở. Nắm đấm, cầm vũ khí cần lớp tay thay thế.
- Layer vẽ bằng SVG nên đổi màu bằng biến và nhẹ; thân mẫu vẫn là ảnh nên cần tô màu da bằng mặt nạ nếu hero có da khác màu.
