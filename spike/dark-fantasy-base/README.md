# Khung chuẩn 2D pixel-art dark fantasy (spike, throwaway)

- Canvas **128×128**, nhân vật **cao đúng 100 px** (hàng y=20 → y=119, bbox bottom=120), căn giữa tại khe x=63|64; chừa y=0–19 cho tóc/mũ.
- `base-male-128.png`, `base-female-128.png`: bản ghép (tay nằm sau thân ở tư thế nghỉ).
- `parts/<male|female>/*.png`: head, torso, armL, armR, legL, legR — mỗi mảnh là layer 128×128 cùng toạ độ, đã có viền đầy đủ để xoay.
- `anchors.json`: neo đầu/mũ/tóc, vai, tay cầm vũ khí, hông, chân, pivot.
- `make_base.py` sinh ảnh (PIL/numpy, không dùng ảnh nguồn), `sheets.py` sinh các sheet xem thử.
- Bảng màu 9 tông (viền tím than, da xám-hồng nhạt, bóng tím, rim xanh lạnh), không anti-alias, không dither.
- Khung nam/nữ dùng chung neo đầu, tay cầm, bàn chân; chỉ khác vai/eo/hông.
