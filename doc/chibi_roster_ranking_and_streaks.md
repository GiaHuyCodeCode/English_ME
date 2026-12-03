# Xếp hạng và phân bố 100 chiến binh chibi

Tài liệu này phản ánh roster và cơ chế chọn nhân vật trong `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/combat-engine.ts` và `src/lib/warrior-deck.ts` tại thời điểm cập nhật. Đây là **xếp hạng theo độ hiếm khi xuất hiện**, không phải sức mạnh: game không gán chỉ số sát thương riêng cho từng chiến binh. Số đòn và kỹ năng tăng theo dạng tiến hóa của chuỗi đúng.

## Hạng S — huyền thoại, chỉ ở mốc 20+

| Nhân vật | Mã |
| --- | --- |
| Lôi Thần Lãng Khách | `thunder_ronin` |
| Hư Không Tử Thần | `void_reaper` |
| Nữ Thần Cực Quang | `aurora_valkyrie` |
| Võ Thần Khí Công | `ki_master` |
| Chú Thuật Sư Vô Hạn | `infinity_sorcerer` |
| Quyền Vương Áo Choàng | `caped_puncher` |
| Long Hoàng Thiên Tử | `dragon_emperor` |
| Thời Không Hiền Giả | `time_sage` |
| Phượng Hoàng Thánh Nữ | `phoenix_saint` |
| Ma Vương Vực Thẳm | `abyss_king` |

Mười nhân vật hạng S có **cùng xác suất** trong nhóm huyền thoại. Không có thứ tự sức mạnh giữa các hàng.

## Hạng A — 90 chiến binh thường, mốc 0–19

| Nhóm | Nhân vật |
| --- | --- |
| Nền tảng | Kiếm Sĩ Lam Ngọc · Hắc Nguyệt Kiếm Sĩ · Hỏa Quyền Chiến Binh · Đại Kiếm Thiết Giáp · Song Đao Bạch Quang · Chiến Binh Nguyên Tố · Hồng Giáp Quang Kiếm |
| Manga/anime | Nhẫn Giả Phong Xoáy · Thủy Kiếm Hô Hấp · Tam Kiếm Lãng Khách · Trinh Sát Phi Kiếm · Giả Kim Thiết Thủ · Thủy Thủ Nguyệt Quang · Viêm Trụ Kiếm Sĩ · Thiếu Niên Thần Tốc · Ưng Nhãn Phục Thù · Băng Hỏa Song Thể · Thiên Mã Thánh Đấu Sĩ |
| Manhwa và thế giới chibi | Thợ Săn Bóng Đêm · Lữ Khách Leo Tháp · Thiết Côn La Hán · Mai Hoa Kiếm Khách · Ảo Thuật Gia Lá Bài · Thợ Săn Xích Kiếm · Thú Vương Rừng Thẳm · Phi Công Giáp Sắt · Ca Cơ Ma Pháp · Họa Sư Mặc Thủy · Mầm Mầm Hộ Vệ · Bánh Bao Đầu Bếp · Độc Giả Sao Băng · Linh Sư Phù Chú |
| Mười nhân vật mới | Mèo Điện Siêu Tốc · Kỹ Sư Mặt Méo · Thợ Săn Côn Trùng · Kiếm Sĩ Mộng Du · Chiến Binh Cưa Sao · Quyền Thủ Bóng Mờ · Dũng Sĩ Hoang Địa · Võ Sĩ Nano · Thợ Săn Anh Hùng · Nông Dân Hầm Ngục |
| 48 nhân vật mở rộng | Từ Cửu Vĩ Nhẫn Giả, Chiến Binh Thái Dương, Thuyền Trưởng Cao Su đến Độc Giả Toàn Tri, Kiến Trúc Sư Dị Giới và Nông Phu Thăng Cấp; danh sách đầy đủ ở `src/lib/warrior-expansion.ts` |

Các nhân vật hạng A **ngang hàng về cơ hội xuất hiện**; nhóm trong bảng chỉ giúp tìm tên, không tạo độ hiếm khác nhau. 48 nhân vật mở rộng có sáu tên đòn riêng và bộ động tác riêng; các hiệu ứng Canvas được kết hợp lại theo màu và hệ sức mạnh của từng nhân vật để tránh tăng tải ảnh.

## Nhân vật xuất hiện ở chuỗi đúng nào?

| Chuỗi trả lời đúng | Dạng | Nhóm nhân vật | Cách thay đổi |
| --- | --- | --- | --- |
| 0–4 | 0 | 90 chiến binh thường | Chọn nhân vật mở màn khi bắt đầu trận |
| 5–9 | 1 | 90 chiến binh thường | Rút nhân vật thường mới ở câu đúng thứ 5 |
| 10–14 | 2 | 90 chiến binh thường | Rút nhân vật thường mới ở câu đúng thứ 10 |
| 15–19 | 3 | 90 chiến binh thường | Rút nhân vật thường mới ở câu đúng thứ 15 |
| 20+ | 4 | 10 chiến binh huyền thoại | Rút huyền thoại mới ở câu đúng thứ 20 và mỗi 5 câu đúng tiếp theo |

Ở mỗi mốc chia hết cho 5, nhân vật cũ tung ulti trước khi nhân vật mới vào sân. Sau một câu sai, người chơi lùi đúng một dạng; dạng vừa quay về được rút lại nhân vật khác. Các lần rút lại tránh toàn bộ đội hình hiện tại và nhân vật vừa rời sân.

## Phân bố đã đều chưa?

**Đều theo nhóm, nhưng chưa bảo đảm từng nhân vật xuất hiện cùng số lần ở mọi mốc.** Khi không có lịch sử, mỗi nhân vật thường có xác suất `1/90` ở từng ô 0–3 lúc lập đội; một nhân vật huyền thoại có xác suất `1/10` ở ô 4. Bốn ô thường không lặp nhân vật trong cùng đội. Khi đã có lịch sử, ưu tiên nhân vật chưa gặp làm xác suất của từng lượt phụ thuộc lịch sử.

Từ bản cập nhật này, trò chơi ghi nhớ riêng **89 nhân vật mở màn gần nhất** và **9 huyền thoại gần nhất** trên thiết bị. Vì vậy, nếu dữ liệu trình duyệt được giữ nguyên, 90 lần bắt đầu trận liên tiếp sẽ cho đủ 90 nhân vật mở màn trước khi lặp; cứ 10 trận sẽ gặp đủ 10 huyền thoại trong ô dự kiến cho mốc 20. Đây là phân bố theo **đội hình được rút sẵn**, nên người chơi vẫn phải đạt chuỗi 20 để nhìn thấy huyền thoại.

Các ô giữa trận (mốc 5, 10, 15) vẫn rút ngẫu nhiên từ 90 nhân vật thường, tránh nhân vật đã nằm trong đội hiện tại. Chúng **không có bộ nhớ riêng xuyên trận**, nên không thể cam kết mỗi nhân vật có cùng số lần được nhìn thấy ở từng mốc. Xóa dữ liệu trình duyệt hoặc đổi thiết bị cũng bắt đầu lại chu kỳ ghi nhớ. Đây là giới hạn hiện tại nếu muốn phân bố đều tuyệt đối cho từng mốc.
