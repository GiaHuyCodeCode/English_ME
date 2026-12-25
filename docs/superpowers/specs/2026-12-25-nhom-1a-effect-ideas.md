# Ý tưởng chỉnh hiệu ứng: nhóm 1A (12 main chính)

## Đọc code thấy gì

1. **Mỗi hero chỉ có một nét đánh.** `hit()` được xoay theo `SWING` (flat, rise, fall, low, cross, spin, flurry, back), rồi gắn thêm một hiệu ứng chung (`frog`, `eyeball`, `xpOrb`, `haste`...). Sáu đòn nhìn như một.
2. **Tên chiêu và hình lệch nhau.** Đây là lỗi dễ thấy nhất.
3. **Ulti ★2–★4 đã có hình riêng và đẹp.** Đòn thường, đòn kết và ulti ★1 thì chưa. Nhiều ý trong ★3 dùng lại được cho đòn kết.

## Bước 1: ghép lại tên với hình (chỉ sửa dữ liệu, không vẽ)

| Hero | Hiện tại | Sửa |
|---|---|---|
| Naruto | `SHADOW CLONE` chạy `rasengan`; `ODAMA RASENGAN` chạy vuốt cào | Đổi `rasengan` sang `ODAMA RASENGAN` |
| Naruto | Đòn kết `RASENSHURIKEN` là vuốt chéo | Dùng lại hình shuriken gió của ulti ★3 |
| Ichigo | `SHUNPO` chạy `getsuga`; `GETSUGA TENSHO` chạy nét chém | Đổi chỗ hai đòn |
| Goku | Đòn kết `SUPER KAMEHAMEHA` là đấm chéo | Dùng luồng sáng kiểu ulti ★2, to hơn |
| Gojo | Đòn kết `PURPLE` là hai cầu chạm nhau như đòn thường | Cầu nhập một rồi quét ngang xóa một dải |

## Bước 2: vẽ mới cho mỗi hero 4 hình (ulti ★1, đòn kết, 2 đòn đinh)

Mỗi hình có lớp sau boss, lớp trước boss và một nhịp chạm.

| Hero | Ulti ★1 | Đòn kết | Đòn đinh 1 | Đòn đinh 2 |
|---|---|---|---|---|
| Gojo | Bịt mắt tuột, mắt mở; cả sân đứng hình, hai cầu trôi chậm rồi nhập | Dải tím quét, để lại rãnh trống | Xanh hút đá sàn thành vòng xoáy | Tia Lóe Đen: nổ đen viền đỏ, khung hình khựng |
| Naruto | Ba phân thân nhào vào từ ba phía, bản thể ấn rasengan xuống | Shuriken gió xoáy thành vòm trắng | Phân thân xếp chồng, đá boss lên trời | Bàn tay chakra cam vươn từ xa bóp chặt |
| Goku | Năm nhịp tụ khí giữa hai tay, đá vụn bay ngược lên | Luồng xanh đẩy boss, sàn cày thành rãnh | Dịch chuyển: tàn ảnh ba chỗ rồi đấm sau lưng | Rồng khí quấn theo cú đấm |
| Luffy | Tay kéo căng ra khỏi mép màn hình, bật về như ná | Sóng uy áp: vòng đen đỏ, sàn nứt, không chạm tay | Mưa nắm đấm xếp thành bức tường | Nắm đấm phồng khổng lồ giáng từ trên |
| Tanjiro | Điệu múa một vòng lửa liền, mặt trời mọc sau boss | 12 nhát khép thành nhẫn lửa | Bánh xe lửa lăn xuyên boss | Vệt trời quang: một đường cắt ngang, mây tách |
| Ichigo | Kiếm giơ cao hút năng lượng đen, chém một trăng khuyết lớn | Hai trăng khuyết bắt chéo thành chữ thập | Chớp bước: ba bóng đứt đoạn | Mặt nạ hiện nửa mặt, gầm đẩy sóng |
| Jinwoo | Mắt tím mở trong tối, bóng dưới sàn loang rộng | Lính bóng trồi từ sàn, đồng loạt đâm | Đổi chỗ với bóng sau lưng boss | Bàn tay vô hình nhấc boss lên rồi nện |
| Zoro | Buộc khăn, ba lưỡi sáng lần lượt, một nhát lướt | Bóng ba đầu sáu tay, chín nhát dồn một điểm | Lốc xoáy cuốn lá và vết chém | Đại bác khí nén ba vòng |
| Saitama | Mặt đang ngơ bỗng nghiêm, im lặng, một đường trắng | Gió đấm xé đôi mây phía sau | Đấm liên tiếp thành tường găng | Nhảy ngang tạo hàng tàn ảnh |
| Denji | Giật dây ba lần, mỗi lần một lưỡi cưa bung | Cưa bổ dọc, tia lửa cam bắn hai bên | Móc xích kéo người bay tới | Lăn như bánh cưa trên sàn |
| Levi | Dây móc bắn hai phía, người xoay thành lốc bạc | Một vết cắt chữ V ở gáy, áo choàng lướt qua | Thương nổ cắm rồi giật chuỗi | Chém xoáy dọc thân boss từ dưới lên |
| Sasuke | Sét tụ trong tay, tiếng chim, lao thẳng một vệt | Cung sét tím giương sau lưng, tên xuyên | Lửa đen bám và cháy dần | Hàng cầu lửa nhỏ bay vòng cung |

Hai đòn thường còn lại của mỗi hero giữ nét đánh cũ, chỉ thay hiệu ứng gắn kèm cho đúng tên.

## Cách làm cho gọn

- Kiểm tra chỉ gồm `tsc`, `hero-moves*` và `hit-contact-*`, chạy một lần khi xong nhóm.
- Bỏ task chơi thử, bỏ chạy toàn bộ test sau mỗi phần, bỏ review riêng từng task.
- Hình là thiết kế riêng theo chủ đề nhân vật, không chép khung hình gốc.
