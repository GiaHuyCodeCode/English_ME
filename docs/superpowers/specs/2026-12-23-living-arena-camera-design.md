# Camera động và rung màn hình cho trận đấu liên tục (phần còn lại của gói B)

Trạng thái: đã duyệt và chạy ngày 23-12-2026. Cinematic có camera zoom, lia và rung; Normal giữ camera đứng yên. Chưa đo trên iPhone thật. Phần giao tranh liên tục và khoảnh khắc quyết định nằm ở `2026-12-23-continuous-duel-design.md`.

## Ý định
Một góc máy cố định làm đòn nhẹ và đòn nặng trông như nhau. Camera tiến lại gần ở pha quyết định, lùi ra ở đòn lớn nhất, và đòn thật có sức nặng.

## Các cách đã cân nhắc
- **Zoom và lia trên một khung bọc (đã chọn).** Hình vẫn nét, không phải vẽ lại gì.
- Cắt cảnh ngắn từ góc khác: phương án dự phòng nếu iPhone khựng.
- Camera 3D tự do: không chọn, vì phải dựng lại 8 sân đấu và toàn bộ hiệu ứng bằng 3D.

## Quy tắc
- Chữ, tim, thanh máu, tên chiêu và ô gõ nằm ngoài khung camera: không zoom, không rung.
- Gõ từ thường thì máy về yên. Khoảnh khắc quyết định thì đặt khung một lần rồi giữ.
- Chỉ đòn thật và cú dậm của Boss mới rung. Đòn nhẹ không cắt ngang cú rung mạnh.
- Không bao giờ lộ mép sân đấu.
- Camera chỉ chạy ở Cinematic và khi "Trận động" chạy. Normal, chế độ đơn giản, đấu ma, giảm chuyển động, phát lại và máy yếu giữ góc cố định.
- Mọi phép đo vị trí được làm khi camera đứng ở gốc.

## Góc quay
| Lúc | Zoom |
|---|---|
| Giao tranh, chưa gõ | 1,06 |
| Đang gõ từ thường | 1,0 |
| Đỡ đòn, phá chiêu | 1,15, giữ yên |
| Phản công | 1,12, giữ yên |
| Khoảnh khắc biến thành đòn | 1,22 |
| Combo | 1,08 tăng dần tới 1,15 |
| Ulti: tụ lực, ra đòn, đòn cuối | 1,22, 1,12, bật về 1,0 |

## Đo trên máy thật
Chọn Cinematic, mở với `?cam=0&perf=1` rồi `?cam=1&perf=1` (nhớ trong tab). Đạt khi p95 của "Lượt đánh" có camera không chậm hơn quá 4 ms và không khựng ở đòn cuối hay ulti. Không đạt thì thay zoom liên tục bằng cắt cảnh ngắn. Máy bị hạ từ Cinematic xuống Normal vì giật thì camera cũng tắt.
