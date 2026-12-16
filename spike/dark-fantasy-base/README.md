# Khung chuẩn 2D pixel-art dark fantasy (spike, throwaway)

- Canvas **128×128**, nhân vật **cao đúng 100 px** (hàng y=20 → y=119, bbox bottom=120), căn giữa tại khe x=63|64; chừa y=0–19 cho tóc/mũ.
- `base-male-128.png`, `base-female-128.png`: bản ghép (tay nằm sau thân ở tư thế nghỉ).
- `parts/<male|female>/*.png`: head, torso, armL, armR, legL, legR — mỗi mảnh là layer 128×128 cùng toạ độ, đã có viền đầy đủ để xoay.
- `anchors.json`: neo đầu/mũ/tóc, vai, tay cầm vũ khí, hông, chân, pivot.
- `make_base.py` sinh ảnh (PIL/numpy, không dùng ảnh nguồn), `sheets.py` sinh các sheet xem thử.
- Bảng màu 9 tông (viền tím than, da xám-hồng nhạt, bóng tím, rim xanh lạnh), không anti-alias, không dither.
- Khung nam/nữ dùng chung neo đầu, tay cầm, bàn chân; chỉ khác vai/eo/hông.

## Luffy (hero thử) — `luffy.py`, `luffy_sheets.py`
Mũ rơm, tóc, ghi-lê hở ngực + sẹo X, đai, quần xanh, dép, 4 biểu cảm (calm/focus/shout/hurt + chớp mắt) vẽ trên khung nam.
Mỗi bộ phận đã gồm trang phục (`luffy/parts/*.png`) nên xoay theo khớp. Tay Gomu Gomu vẽ riêng (capsule + nắm đấm) thay vì kéo dãn ảnh.
Ảnh: `luffy-128.png`, `luffy-poses.png`, `luffy-buildup.png`, `luffy-expressions.png`, `luffy-anim.gif`.

## Luffy trên khung hồng nhạt của anh — `userstyle.py`
Dùng đúng `male_base_128.png` anh gửi (đã làm sạch alpha, viền hồng thay viền tối) làm lớp thân; quần áo/tóc/mũ/mặt vẽ chồng lên.
Ảnh trong `userstyle/`: `luffy-userstyle-preview.png`, `-buildup.png`, `-expressions.png`, `compare-two-styles.png`.
