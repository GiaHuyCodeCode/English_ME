# Racing: đa dạng hơn, kịch tính hơn, nhẹ hơn

**Mục đích:** mỗi ván đua trông khác ván trước, đoạn cuối hồi hộp hơn, và máy yếu chạy mượt hơn.

## Hiện trạng (đo và xem trên bản cũ)

- Chỉ có 3 cảnh, mỗi cảnh một kiểu trời và một bộ đồ trang trí. Chơi hai, ba ván là đã thấy hết.
- Bản đồ chỉ lấy từ mã phòng, nên đấu lại trong cùng phòng là gặp đúng con đường cũ.
- Chướng ngại vật hiện theo vòng cố định, đoán được cái tiếp theo. Xe và thuyền mỗi loại chỉ có một màn nhào lộn.
- Mọi người đi cùng một mẫu xe, chỉ khác màu.
- Giữa hai từ (khoảng 4,5 giây) bên đường không có gì xảy ra. Vượt đối thủ, khúc cua cuối và lúc về đích không có điểm nhấn.
- Cảnh bị tối và ngả nâu, vì phiên bản three.js mới tính ánh sáng khác trước.
- Nặng ở chỗ không cần: mỗi bánh xe, mỗi tia lửa là một lệnh vẽ riêng. Điện thoại phải vẽ tới 85 lệnh lúc drift.

## Các ý tưởng

| Ý tưởng | Vui cho người học | Công làm | Tốn máy | Quyết định |
|---|---|---|---|---|
| 1. Mỗi cảnh có thêm 2 diện mạo (giờ, mùa, nơi khác) | Cao | Vừa | Không thêm lệnh vẽ | Làm |
| 2. Sự kiện ven đường (cá voi, rồng, đèn trời...) | Cao | Vừa | 1 lệnh vẽ | Làm |
| 3. Nhiều chướng ngại vật hơn, xáo trộn thứ tự | Cao | Vừa | Không thêm | Làm |
| 4. Nhiều màn nhào lộn cho cả ba loại xe | Cao | Thấp | Không thêm | Làm |
| 5. Khúc cua cuối, nước rút, khoảnh khắc vượt | Cao | Vừa | Không thêm | Làm |
| 6. Ba dáng xe cho mỗi loại, chọn theo người chơi | Vừa | Vừa | Giảm, vì gộp khối | Làm |
| 7. Camera lúc xuất phát và lúc thắng | Vừa | Thấp | Không thêm | Làm |
| 8. Khán giả, cổng xuất phát, tiếng gió, tiếng reo | Vừa | Thấp | 1 lệnh vẽ | Làm |
| 9. Núp gió sau đối thủ để chạy nhanh hơn | Cao | Cao | Không thêm | Để sau: đổi vị trí, phải sửa server |
| 10. Đường rẽ nhánh, lối tắt | Cao | Cao | Vừa | Để sau: phải sửa luật và server |
| 11. Mưa, tuyết rơi trên điện thoại | Vừa | Thấp | Cao | Bỏ: ngân sách máy yếu không cho |
| 12. Quay chậm lại pha về đích | Vừa | Vừa | Vừa | Để sau |

## Đã chọn và đã làm

**9 diện mạo** (3 cũ, 6 mới):

- Phố biển: Hoàng hôn, **Đêm hội đèn lồng**, **Trưa biển xanh**.
- Rừng: Sương sớm, **Mùa lá đỏ**, **Rừng nấm phát sáng**.
- Núi tuyết: Đêm cực quang, **Bình minh hồng**, **Thung lũng pha lê**.

Mỗi diện mạo có trời, đường chân trời, đồ ven đường, màu lề đường và chướng ngại vật riêng. Phòng chờ hiện tên diện mạo.

**Trên đường:** 9 loại sự kiện ven đường, khoảng 24 chướng ngại vật mới, ba kiểu va chạm mới. Xe có thêm nhảy, lộn, xoắn; thuyền có thêm phóng, trượt, lộn. Mỗi loại xe có 3 dáng.

**Kịch tính:**
- Xuất phát: camera lượn vào sau lưng hero.
- Vượt đối thủ: xe chồm lên kèm tiếng gió.
- Khúc cuối: biển "Khúc cua cuối!", rồi "Nước rút!" với mặt đường vàng, khán giả hai bên và camera hạ thấp.
- Về đích: camera vòng ra trước mặt hero đang nhảy mừng.

## Quy tắc

- Cả phòng thấy cùng một đường. Diện mạo, bản đồ, sự kiện và chướng ngại vật đều tính từ mã phòng, cảnh và bài hát mà mọi máy đã có sẵn.
- Không đổi server, API, điểm, luật trả lời hay vị trí trên đường.
- Ô nhập từ không bị che, không bị chậm. Tiếng gió không phát khi đang có từ.
- Người bật "giảm chuyển động" không thấy chuyển động mới nào.
- Toàn bộ hình là khối dựng bằng code, không tải thêm gì.

## Tối ưu

Đồ cùng loại được gộp thành một lệnh vẽ, mỗi xe gộp còn vài khối, vòng lặp khung hình không tạo đối tượng mới.

Đo ở cỡ điện thoại, trên máy chủ không có card đồ họa. Số mili giây chỉ dùng để so sánh, không phải tốc độ trên điện thoại thật.

| Đoạn (Phố biển, cùng bản đồ) | Lệnh vẽ trước | Sau | Khung hình trước | Sau |
|---|---|---|---|---|
| Đường thẳng | 37 | 34 | 224 ms | 90 ms |
| Drift | 80 | 44 | 223 ms | 83 ms |
| Mặt nước | 47 | 35 | 229 ms | 80 ms |
| Trên mây | 64 | 34 | 254 ms | 105 ms |
| Về đích | 75 | 24 | 257 ms | 106 ms |

- Rừng và Núi tuyết giảm tương tự. Sáu diện mạo mới cao nhất là 45 lệnh vẽ.
- Đổi lại, số tam giác tăng: cao nhất từ khoảng 11 nghìn lên 19 nghìn.

## Để lại sau

- **Hạt giống riêng cho mỗi ván, do server cấp.** Nếu phòng chọn cố định cả cảnh lẫn bài hát, đấu lại vẫn gặp đường cũ.
- Núp gió, đường rẽ nhánh, quay chậm pha về đích.
- Đo trên điện thoại thật, nhất là máy yếu.
