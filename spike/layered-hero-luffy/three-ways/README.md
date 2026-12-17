# Spike: thử các hướng tạo hình cho Luffy (bản thử, bỏ đi được)

`compare.png` đặt cạnh nhau: tranh gốc, sprite hiện tại trong game (render từ chính code game), và các hướng thử.

| Cột | Là gì | Ghi chú |
|---|---|---|
| Hiện tại | `drawHeroCombatSprite` thật, canvas 64×48 | hero ~30px, màu tóc lấy từ bảng màu mặc định của code |
| A · 3D → pixel | Luffy dựng bằng khối cơ bản trong three.js, toon + viền, render 3/4, hạ về 160×128, 18 màu, viền 1px | **Không phải Blender + mô hình thật**; chỉ để thấy cách nướng 3D ra pixel và chuyển động góc nghiêng. Mô hình thô, chất lượng thật phụ thuộc mô hình dựng bằng Blender |
| B · Cắt-ghép 2D | thân mẫu + layer SVG (xem thư mục cha) | giống tranh nhất, nhưng chỉ có góc chính diện |
| B2 · Cắt-ghép → pixel | B nướng ra 160×128, 18 màu | mất chi tiết khi hạ độ phân giải bằng trung bình, cần xử lý tay khung chính |
| C · Vẽ khung bằng tay/AI | **chưa thử** | môi trường này không có công cụ tạo ảnh nhất quán nhiều khung |

`A-3d-to-pixel.gif`: chuỗi đứng yên → ra đòn → bị đánh → đứng yên của hướng A.

Tái dựng (trong thư mục làm việc có `npm i three@0.170.0 esbuild playwright`): `baseline.js` (cần `entry.ts` bundle bằng
esbuild với alias `@` → `ENGLISHTRACKER_NEXTJS/src`), `render3d.js` (phục vụ `luffy3d.html`), `render_b.js`,
`bake.py`, `compose.py`.
