# Báo cáo: 4 hình thái nâng cấp của 100 hero

Mỗi hero có 4 hình thái (I Thức tỉnh → IV Tối thượng). Từng hình thái đổi **vũ khí** (kích thước, độ rộng, màu lưỡi, hiệu ứng lửa/sét/ngọc/tia, một số hero đổi cả loại vũ khí), **trang phục/phụ kiện** (áo, viền, giáp vai, áo choàng, cánh, vầng hào quang, mũ), **màu tóc/kiểu tóc/màu mắt**, **hào quang quanh người** và **chiêu đặc trưng**. Dữ liệu: `spike/dark-fantasy-base/heroes100/forms_a..d.py`; sprite: `ENGLISHTRACKER_NEXTJS/public/heroes/sheets/<id>[_t2|_t3|_t4].png`; tên hình thái hiển thị trong game qua `src/lib/gacha/hero-forms.ts` (FormLadder).

| # | Hero | I | II | III | IV |
|---|---|---|---|---|---|
| 1 | Kirito | **Kiếm Sĩ Đơn Độc** — Vorpal Strike | **Nhị Đao Lưu** — Starburst Stream | **Hắc Kiếm Sĩ** — Dual Eclipse | **Thánh Kiếm Sĩ** — The Eclipse |
| 2 | Uzui Tengen | **Thần Nhạc Công** — Âm Hưởng Tráng Kiện | **Phá Giáp Âm** — Lục Phách | **Hoa Lệ Âm Phù** — Địa Hỏa Liên Hoàn | **Hoa Lệ Cực Hạn** — Hoa Lệ Tam Giai |
| 3 | Portgas D. Ace | **Hỏa Quyền** — Hiken | **Liệt Hỏa** — Hỏa Quyền Liên Hoàn | **Hỏa Quyền Vương** — Đại Viêm Giới: Viêm Đế | **Hỏa Thần Whitebeard** — Hồng Hạc Đại Viêm |
| 4 | Guts | **Kiếm Sĩ Đen** — Dragon Slayer | **Giáp Hầu** — Phá Núi Chém | **Berserk** — Cuồng Chiến Giáp Kiếm | **Hắc Giáp Cuồng Chiến** — Hoàng Hôn Diệt Long |
| 5 | Kokushibo | **Thượng Huyền Nhất** — Nguyệt Hô | **Nguyệt Hô Cấp Hai** — Nguyệt Luân Triền | **Lục Mắt Quỷ** — Nguyệt Hồ Thiên Biến | **Nguyệt Quỷ Tối Thượng** — Nguyệt Thần Tuyệt Diệt |
| 6 | Escanor | **Sư Tử Tội Lỗi** — Cruel Sun | **Chính Ngọ** — Cruel Sun · Hà Quang | **Mặt Trời Rực Rỡ** — Sunshine | **Thái Dương Cực Hạn** — The One |
| 7 | Shinazugawa Sanemi | **Phong Trụ** — Phong Chi Hô Hấp | **Phong Trụ Chiến** — Phong Xuy Tuyết | **Ác Phong Cuồng Trảm** — Kim Đao Phong Bạo | **Phong Bạo Đại Hồng** — Phong Chi Cực |
| 8 | Agatsuma Zenitsu | **Kẻ Ngủ Gật** — Sấm Chi Hô Hấp | **Lôi Chớp** — Lôi Hô Nhất Thức · Tích Lịch | **Lôi Tốc** — Lôi Hô Lục Liên | **Lôi Thần** — Lôi Hô Thất Thức · Hỏa Lôi Thần |
| 9 | Maka Albarn | **Thợ Săn Hồn** — Soul Resonance | **Hồn Cộng Hưởng** — Witch Hunter | **Sát Quỷ Kiếm** — Soul Menace | **Tử Thần Hồn Liêm** — Death Scythe: Hồn Thần |
| 10 | Asuna | **Kiếm Sĩ Chớp** — Linear | **Mũi Kiếm Sao** — Flashing Penetrator | **Nữ Thần Titania** — Mother's Rosario | **Thánh Mẫu Stacia** — Ánh Sáng Rosario 11 Đòn |
| 11 | Namikaze Minato | **Hokage Đệ Tứ** — Hiraishin | **Chớp Vàng** — Rasengan | **Tia Chớp Vàng** — Hiraishin · Nhị Thức | **Hokage Thần Tốc** — Thần Tốc Đại Rasengan |
| 12 | Vegeta | **Vương Tử Saiyan** — Galick Gun | **Siêu Saiyan** — Final Flash | **Siêu Saiyan Hậu Kỳ** — Big Bang Attack | **Siêu Saiyan Blue Tiến Hóa** — Final Explosion |
| 13 | Tomioka Giyu | **Thủy Trụ** — Thủy Chi Hô Hấp | **Thủy Trụ Chiến** — Thủy Nhị Thức · Thủy Xa | **Thủy Lưu Kiên** — Thủy Thập Thức · Sinh Sinh Lưu Chuyển | **Thủy Thần Dấu Ấn** — Thủy Thập Nhất Thức · Tĩnh Lặng |
| 14 | Roronoa Zoro | **Thợ Săn Hải Tặc** — Santoryu · Oni Giri | **Tam Kiếm Lưu** — Santoryu · Tora Gari | **Tam Kiếm Hắc Đao** — Asura · Ichibugin | **Đại Kiếm Hào Asura** — Santoryu Ōgi · Sanzen Sekai |
| 15 | Levi Ackerman | **Binh Sĩ Mạnh Nhất** — Xoáy Lốc ODM | **Đội Trưởng Trinh Sát** — Xoáy Kiếm 360 | **Ackerman Thức Tỉnh** — Vô Thanh Thần Tốc | **Ackerman Tối Thượng** — Thiên Kiếm Xoáy |
| 16 | Gojo Satoru | **Chú Thuật Sư** — Cursed Technique: Lapse Blue | **Lục Nhãn Thức Tỉnh** — Reversal Red | **Vô Hạn Triển Khai** — Hollow Purple | **Vô Lượng Không Xứ** — Domain: Infinite Void |
| 17 | Edward Elric | **Thép Luyện Kim** — Tay Kiếm Tự Chế | **Quốc Gia Luyện Kim** — Luyện Kim Không Vòng | **Hiền Giả Cấp** — Gai Đá Hợp Nhất | **Cổng Chân Lý** — Đại Luyện Kim Chân Lý |
| 18 | Tsukino Usagi | **Chiến Sĩ Mặt Trăng** — Moon Tiara Action | **Super Sailor Moon** — Moon Spiral Heart Attack | **Eternal Sailor Moon** — Silver Crystal Power | **Công Chúa Serenity** — Silver Imperium Crystal |
| 19 | Rengoku Kyojuro | **Viêm Trụ** — Hỏa Chi Hô Hấp | **Viêm Trụ Chiến** — Hỏa Nhất Thức · Bất Tri Hỏa | **Ngọn Lửa Bất Diệt** — Hỏa Tứ Thức · Thịnh Viêm Chi Hỏa | **Hoả Thần Bất Khuất** — Hỏa Cửu Thức · Luyện Ngục |
| 20 | Killua Zoldyck | **Sát Thủ Zoldyck** — Rhythm Echo | **Điện Từ Biến** — Godspeed Dạng Hai | **Thần Tốc** — Godspeed · Thunderbolt | **Lôi Thần Ác Quỷ** — Whirlwind · Thiên Lôi |
| 21 | Uchiha Sasuke | **Kẻ Báo Thù** — Chidori | **Sharingan Ba Tomoe** — Chidori Nagashi | **Mangekyo Sharingan** — Susanoo Hoàn Chỉnh | **Rinnegan Lục Đạo** — Indra's Arrow |
| 22 | Saitama | **Anh Hùng Giải Trí** — Đấm Thường Dân | **Mười Ngàn Cú Đấm** — Consecutive Normal Punch | **Nghiêm Túc** — Serious Punch | **Một Đấm Hủy Diệt** — Serious Series · Sức Mạnh Vô Hạn |
| 23 | Todoroki Shoto | **Băng Hỏa Song Sinh** — Hỏa Băng Khẩu | **Hai Nửa Hòa Hợp** — Heaven-Piercing Ice Wall | **Hỏa Lực Mở Khóa** — Flashfreeze Heatwave | **Chí Tôn Băng Hỏa** — Prominence Burn · Hyoen |
| 24 | Pegasus Seiya | **Thánh Đấu Sĩ Đồng** — Pegasus Ryuseiken | **Giáp Đồng Hoàn Chỉnh** — Pegasus Suisei Ken | **Giáp Thần Vải** — Pegasus Rolling Crash | **Thần Giáp Athena** — Athena Exclamation |
| 25 | Fushiguro Megumi | **Thuật Sư Bóng** — Divine Dogs | **Mười Bóng Vương** — Nue · Thiên Sấm | **Triệu Hồi Bóng Lớn** — Max Elephant | **Bóng Nghìn Quỷ** — Mahoraga · Thần Bát Tay |
| 26 | Cu Chulainn | **Anh Hùng Ulster** — Gáe Bolg | **Gai Sâu Tử Vong** — Gáe Bolg Ném | **Ma Thương Máu** — Gáe Bolg · Ngược | **Thương Kỵ Sĩ Nữ Thần** — Gáe Bolg Alternative |
| 27 | Isaac Netero | **Hội Trưởng Thợ Săn** — Quyền Đạo 100 | **Quyền Pháp Thiên Ngưu** — Thiên Thủ Phật | **Phật Bồ Tát** — Tâm Tưởng Ý Phật | **Phật Thủ Thiên Nghìn** — Bách Thức Quan Âm |
| 28 | Yu Iseol | **Kiếm Sĩ Mai Hoa** — Mai Hoa Kiếm Pháp | **Mai Nở Ba Nhánh** — Mai Hoa Tam Nhập | **Mai Tuyết Lưu** — Mai Hoa Vũ | **Thiên Hạ Mai Hoa** — Mai Hoa Thiên Địa Khai |
| 29 | Hisoka Morow | **Ảo Thuật Gia** — Bungee Gum | **Bài Tây Chết Chóc** — Texture Surprise | **Hoa Điên Cuồng** — Madly Joker | **Vua Joker** — Trump Card · Joker Tuyệt Đối |
| 30 | Suzuya Juuzou | **Tiểu Đội Hạng Một** — Hạ Lưỡi Hái | **Quinque Đỏ** — Hồng Vũ Liêm | **Quỷ Nhãn Điên** — Đại Liêm Bạo Quét | **Tử Thần Điên Loạn** — Kakuja · Liêm Hủy Diệt |
| 31 | Inuzuka Kiba | **Móng Vuốt Sói** — Gatsuga | **Song Sói Hợp Nhất** — Tsuuga | **Hóa Thú Sói Đôi** — Gatenga | **Chiến Lang Thú Vương** — Garouga Tối Thượng |
| 32 | Simon | **Kẻ Khoan Thiên** — Drill Break | **Gurren Lagann** — Giga Drill Break | **Lagann Impact** — Lagann Impact | **Thiên Nguyên Đột Phá** — Giga Drill Breaker |
| 33 | Hatsune Miku | **Ca Sĩ Ảo** — World is Mine | **Sân Khấu Điện Tử** — Senbonzakura | **Diva Hologram** — Tell Your World | **Nữ Hoàng Âm Nhạc** — Hồn Ca Vô Hạn |
| 34 | Sai | **Họa Sư Mực** — Chōjū Giga | **Mực Sống** — Hổ Mực Liên Hoàn | **Thần Bút Rồng Mực** — Ink Dragon Cuốn | **Họa Thánh Vô Hạn** — Thiên Địa Họa Quyển |
| 35 | Dragon Shiryu | **Rồng Lô Sơn** — Rozan Shō Ryū Ha | **Giáp Rồng Đồng** — Rozan Ryū Hi Ten | **Rồng Xanh Thức Tỉnh** — Rozan Kōryū Ha | **Giáp Thần Rồng** — Rozan Hyakuryū Ha |
| 36 | DIO | **Thống Trị Đêm** — The World · Muda | **Dừng Thời Gian 5 Giây** — Time Stop | **The World Over Heaven** — Road Roller Da | **Chúa Tể Thời Gian** — The World: Thời Gian Dừng Lại |
| 37 | Phoenix Ikki | **Phượng Hoàng** — Hō Yoku Ten Shō | **Giáp Phượng Đồng** — Hōgyoku Ten Shō | **Lửa Tái Sinh** — Phượng Ma Ảo Nhân | **Giáp Thần Phượng Hoàng** — Phượng Hoàng Hồi Sinh |
| 38 | Ryomen Sukuna | **Vua Nguyền Rủa** — Cleave | **Tứ Tay Giải Phóng** — Dismantle | **Lửa Phù Phiếm** — Fuga · Open | **Vương Giả Chú Hồn** — Domain: Malevolent Shrine |
| 39 | Senju Hashirama | **Thần Nhẫn** — Mộc Độn: Thụ Giới Giáng Sinh | **Tiên Nhân Mode** — Mộc Độn: Thâm Lâm | **Tiên Thuật Mộc Độn** — Thủy Mộc Phân Thân | **Thần Nhẫn Đại Thụ** — Chân Số Thiên Thủ Phật |
| 40 | Vinsmoke Sanji | **Đầu Bếp Chân Đen** — Diable Jambe | **Lửa Chân Quỷ** — Premier Hachis | **Hỏa Chân Hạ Sát** — Hell Memories | **Ifrit Jambe** — Ifrit Jambe: Cực Hạn |
| 41 | Noelle Silva | **Nữ Pháp Sư Ngân** — Sea Dragon's Roar | **Valkyrie Giáp** — Valkyrie Armor | **Sea Dragon Valkyrie** — Sea Serpent's Scale | **Rồng Biển Tối Thượng** — Poseidon's Trident |
| 42 | Miroku | **Pháp Sư Lỗ Đen** — Phong Huyệt | **Linh Chú Trượng** — Kết Giới Linh Phù | **Hòa Thượng Hộ Pháp** — Ma Trận Phong Ấn | **Pháp Vương Hư Không** — Hư Không Phong Ấn |
| 43 | Shihoin Yoruichi | **Mèo Chớp** — Shunko Dạng Mở | **Thuấn Bộ** — Shunpo Nhị Thức | **Thuấn Thần Mèo** — Shunko | **Thần Bộ Sấm Mèo** — Raigeki Shunko |
| 44 | Lloyd Frontera | **Kỹ Sư Lãnh Địa** — Bản Thiết Kế Cơ Bản | **Kiến Tạo Tường Thành** — Pháo Tự Hành | **Công Xưởng Tự Động** — Thiên Tuyến Máy Móc | **Kiến Trúc Sư Thành Phố** — Thành Phố Chiến Tranh |
| 45 | Aburame Shino | **Ninja Côn Trùng** — Kikaichū | **Đàn Bọ Mở Rộng** — Bọ Vây Giữ | **Hóa Thân Côn Trùng** — Hạm Đội Bọ Cánh | **Chúa Tể Côn Trùng** — Bọ Nghìn Cánh |
| 46 | Aizen Sosuke | **Đội Trưởng Phản Bội** — Kyōka Suigetsu | **Kiếm Thôi Miên** — Kakushi Zukashi | **Hōgyoku Dung Hợp** — Hado 90 · Kurohitsugi | **Thần Hư Mộng** — Kyōka Suigetsu · Chân Thiên |
| 47 | Zaraki Kenpachi | **Kẻ Cuồng Chiến** — Chém Thô Bạo | **Phá Giới Hạn** — Kiếm Chém Rách Trời | **Kiếm Thần Chết Đỏ** — Tứ Phương Phá Đao | **Chiến Quỷ Vô Địch** — Kiếm Thật Của Zaraki |
| 48 | Makunouchi Ippo | **Võ Sĩ Quyền Anh** — Dempsey Roll | **Đấm Gió Sấm** — Gazelle Punch | **Hố Đen Thép** — Dempsey Roll Hoàn Thiện | **Quán Quân Hạng Lông** — Hawk Combo · Chung Kết |
| 49 | Thorkell | **Chiến Thần Nanh** — Rìu Hú Biển | **Rìu Bão Tuyết** — Rìu Nứt Băng | **Vua Vikings** — Rìu Bạo Tuyết | **Thần Chiến Odin** — Rìu Thần Gungnir |
| 50 | Lucy | **Cô Gái Sừng** — Vector Arms | **Diclonius Giải Phóng** — Vector Chém | **Vector Bạo Phát** — Chín Vector | **Nữ Hoàng Diclonius** — Vector Vô Hạn |
| 51 | Garou | **Thợ Săn Anh Hùng** — Quyền Lưu Thủy | **Quái Nhân** — Quyền Nhất Thời | **Quái Nhân Đỉnh Điểm** — Quyền Thế Hỗn Mang | **Quái Nhân Vũ Trụ** — Cosmic Fear Mode |
| 52 | Bell Cranel | **Mạo Hiểm Giả Mới** — Argonaut | **Hestia Knife** — Firebolt | **Anh Hùng Tốc Độ** — Argonaut · Hỏa Cầu | **Anh Hùng Tuyệt Đối** — Argonaut · Hestia Chi Quang |
| 53 | Uzumaki Naruto | **Nhẫn Giả Hokage** — Rasengan | **Chế Độ Kurama** — Kurama Chakra Cloak | **Lục Đạo Hiền Giả** — Rasenshuriken Vĩ Thú | **Baryon Mode** — Bijuu Dama · Baryon |
| 54 | Son Goku | **Chiến Binh Saiyan** — Kamehameha | **Kaioken** — Kaioken x10 Kamehameha | **Super Saiyan** — Super Kamehameha | **Bản Năng Vô Cực** — Ultra Instinct Kamehameha |
| 55 | Monkey D. Luffy | **Thuyền Trưởng Mũ Rơm** — Gum-Gum Pistol | **Gear Second** — Jet Gatling | **Gear Fourth** — Kong Gun | **Gear Fifth · Nika** — Bajrang Gun · Nika |
| 56 | Kurosaki Ichigo | **Tử Thần Đại Diện** — Getsuga Tenshō | **Shikai Tối Thượng** — Getsuga Jūjishō | **Bankai** — Tensa Zangetsu | **Mugetsu Tối Hậu** — Mugetsu |
| 57 | Hatake Kakashi | **Ninja Sao Chép** — Raikiri | **Kakashi Hokage** — Chidori Nhị Thức | **Mangekyo Sharingan** — Kamui Shuriken | **Susanoo Hoàn Chỉnh** — Kamui · Raikiri Thần |
| 58 | Natsu Dragneel | **Rồng Lửa Fairy Tail** — Fire Dragon Roar | **Lôi Viêm Long** — Lightning Flame Dragon Mode | **Dragon Force** — Dragon Force · Hỏa Long Kiếm Giác | **Hỏa Long Vương Igneel** — Igneel's Fire Dragon King Mode |
| 59 | Eren Yeager | **Kẻ Phá Tường** — Titan Cứng Hóa | **Titan Tấn Công** — Attack Titan Quyền | **Titan Sáng Lập** — Founding Titan Gọi | **Địa Chấn Hủy Diệt** — Rumbling · Chuyển Động Đại Địa |
| 60 | Kurapika | **Ấn Thần Xích** — Judgment Chain | **Mắt Đỏ Giận** — Chain Jail | **Emperor Time** — Chain Jail · Holy Chain | **Mắt Thiên Mệnh** — Scarlet Eyes · Thiên Xích |
| 61 | Kamado Tanjiro | **Thợ Săn Quỷ** — Thủy Chi Hô Hấp | **Dấu Ấn Hỏa** — Hỏa Thần Thần Lạc | **Nhật Chi Hô Hấp** — Hinokami Kagura: Viên Vũ | **Thế Giới Trong Suốt** — Hinokami Kagura: Thập Tam Thức |
| 62 | Tokito Muichiro | **Hà Trụ** — Hà Chi Hô Hấp | **Vô Tưởng Sương** — Hà Tam Thức · Sương Trập | **Hà Trụ Dấu Ấn** — Hà Thất Thức · Mông Lung Vạn Đóa | **Hà Thần Vô Tưởng** — Hà Chi Hô Hấp · Vô Tưởng Thiên |
| 63 | Kocho Shinobu | **Trùng Trụ** — Trùng Chi Hô Hấp | **Điệp Vũ** — Điệp Vũ · Hí Bướm | **Độc Tố Điệp** — Phi Thích Xà Độc | **Điệp Thần Tối Thượng** — Bách Độc Điệp Vũ |
| 64 | Kanroji Mitsuri | **Luyến Trụ** — Luyến Chi Hô Hấp | **Roi Kiếm Hồng** — Luyến Nhị Thức · Tâm Động | **Cuồng Luyến** — Luyến Thất Thức · Lưỡi Xoắn | **Luyến Thần Dấu Ấn** — Luyến Chi Hô Hấp · Vạn Khúc |
| 65 | Asta | **Kẻ Không Ma Lực** — Kiếm Hủy Ma Pháp | **Ma Phản Kiếm** — Black Meteorite | **Quỷ Kiếm Hòa Hợp** — Black Hurricane | **Quỷ Vương Zero** — Demon Slayer · Black Asta |
| 66 | Yuno | **Kiếm Sĩ Gió** — Wind Blade | **Tứ Diệp Linh** — Spirit Storm | **Linh Hợp Nhất** — Spirit Dive · Sylph | **Linh Hợp Tối Thượng** — Spirit of Zephyr · Tối Hậu |
| 67 | Midoriya Izuku | **Học Sinh Anh Hùng** — Delaware Smash | **One For All 20%** — Detroit Smash | **Full Cowl 45%** — Blackwhip Smash | **One For All Toàn Phần** — United States of Smash |
| 68 | Bakugo Katsuki | **Quả Bom Nổ** — Howitzer Impact | **Bạo Phá Cực Độ** — AP Shot | **Gauntlet Bom** — Cluster Howitzer | **Hoàng Thiên Bạo** — Stun Grenade · Ultimate Howitzer |
| 69 | Uraraka Ochaco | **Bé Trọng Lực** — Zero Gravity | **Phi Trọng Lượng** — Comet Home | **Thiên Thể Lơ Lửng** — Gunhead Martial Arts | **Hành Tinh Trọng Lực** — Meteor Shower · Tối Hậu |
| 70 | Yor Forger | **Công Chúa Gai** — Needle Dance | **Sát Thủ Đêm** — Bloody Rose | **Hoa Hồng Gai** — Rose Thorn Waltz | **Nữ Hoàng Hồng Máu** — Crimson Rose Requiem |
| 71 | Tatsumaki | **Ngự Lực Nhỏ** — Telekinesis | **Cuồng Phong Siêu Năng** — Cơn Lốc Mảnh Đá | **Tai Ương Siêu Năng** — Cự Thạch Rơi | **Hạng B Cấp Thiên Tai** — Thiên Tai Hủy Diệt |
| 72 | Denji | **Quỷ Cưa** — Chainsaw Hack | **Cưa Hai Tay** — Đòn Cưa Liên Hoàn | **Chainsaw Man** — Chainsaw Whip | **Quỷ Cưa Địa Ngục** — Chainsaw Devil Apocalypse |
| 73 | Reze | **Cô Gái Bom** — Cú Đấm Nổ | **Ngòi Nổ** — Bom Nút Thắt | **Quỷ Bom Thức Tỉnh** — Bom Chuỗi Hủy | **Quỷ Bom Hủy Diệt** — Bomb Devil · Khủng Bố |
| 74 | Yami Sukehiro | **Đội Trưởng Kỵ Sĩ** — Chém Ma | **Ma Lực Xả** — Dark Cloaked Black Slash | **Vô Hiệu Ma Cầu** — Dimension Slash | **Đại Chấn Dị Giới** — Dimension Slash · Hoàn Hảo |
| 75 | Okumura Rin | **Con Của Satan** — Kurikara Rút Kiếm | **Hỏa Xanh** — Lửa Xanh Chém | **Hóa Quỷ** — Satan's Flame | **Quỷ Vương Xanh** — Blue Flame Thần |
| 76 | Roy Mustang | **Quốc Gia Luyện Kim** — Flame Alchemy | **Găng Thạch Đá** — Hỏa Diễm Tuyến | **Hỏa Tường Tinh Thông** — Hỏa Long Hỏa Cầu | **Đại Tướng Hỏa Diễm** — Hỏa Diễm Thiên Hạ |
| 77 | Ishigami Senku | **Nhà Khoa Học Đá** — Bản Vẽ Khoa Học | **Khoa Học Hóa Chiến** — Pháo Kali | **Kỷ Nguyên Máy Móc** — Điện Phát Tia | **Đại Thiên Tài Văn Minh** — Tiết Kiệm Huyễn Cảnh · Tối Hậu |
| 78 | Mei Chang | **Công Chúa Nhỏ** — Kunai Luyện Kim | **Luyện Đan Thuật** — Nén Linh Đan | **Hoa Đan Diệu** — Hoa Đan Mưa | **Đan Hoàng Thiên Hạ** — Vạn Dược Hoàn Hảo |
| 79 | Rimuru Tempest | **Slime Mới Sinh** — Hóa Thân Slime | **Đại Yêu** — Hắc Lôi | **Ma Vương Thức Tỉnh** — Hắc Viêm | **Chân Ma Vương** — Thiên Lý Nuốt Chửng |
| 80 | Iwatani Naofumi | **Khiên Anh Hùng** — Air Strike Shield | **Khiên Cứng** — Shield Prison | **Khiên Phẫn Nộ** — Blood Sacrifice | **Khiên Thánh Chiến** — Shield of Rage · Ultimate |
| 81 | Kitamura Motoyasu | **Thương Anh Hùng** — Brionac | **Thương Tổng Hợp** — Chain Spear | **Thương Thần Chiến** — Meteor Spear | **Thương Tối Thượng** — Brionac · Thần Phạt |
| 82 | Rudeus Greyrat | **Pháp Sư Tái Sinh** — Stone Cannon | **Thủy Thánh Cấp** — Water Blade | **Ma Thuật Vương** — Quad Magic Compound | **Pháp Thần Dị Giới** — Hợp Nhất Ngũ Hành |
| 83 | Cid Kagenou | **Ẩn Mình Trong Bóng** — Slime Sword | **Thích Khách Bóng** — I Am Atomic Nhỏ | **Kẻ Bóng Tối** — Shadow Eminence | **Nhiếp Chính Bóng** — I AM ATOMIC |
| 84 | Natsuki Subaru | **Kẻ Tái Sinh** — Return by Death | **Lưỡi Hái Tốc Độ** — Chain Dash | **Ma Nữ Đồng Hành** — Shamak Vô Hình | **Thần Sống Lại** — Return by Death · Vô Hạn |
| 85 | Sung Jinwoo | **Thợ Săn Cấp E** — Dagger Rush | **Cấp S Thức Tỉnh** — Shadow Extraction | **Quân Vương Bóng** — Ruler's Authority | **Quân Vương Hủy Diệt** — Monarch of Destruction |
| 86 | Igris | **Hiệp Sĩ Máu** — Chém Kỵ Sĩ | **Giáp Đỏ Thẫm** — Đại Kiếm Tru | **Tướng Bóng Tối** — Shadow Knight Strike | **Thần Kỵ Sĩ Máu** — Bloodbound Execution |
| 87 | Twenty-Fifth Bam | **Kẻ Leo Tháp** — Shinsu Kiếm | **Thợ Săn Ánh Sáng** — Lighthouse Tạo Hình | **Chủ Thể Sinh Mệnh** — Thiên Tinh Kiếm | **Vua Tháp** — Thần Huyết Chi Tinh |
| 88 | Khun Aguero Agnis | **Kẻ Mưu Lược** — Giáo Băng Đơn | **Thương Băng** — Mưa Giáo | **Đại Phù Thủy** — Giáo Thủy Tinh | **Bậc Thầy Băng Vương** — Giáo Sao Băng |
| 89 | Rak Wraithraiser | **Chiến Binh Sét** — Giáo Cuồng Nộ | **Sát Thần Sấm** — Lôi Mâu | **Lôi Thần Chiến Giáp** — Thương Sấm Chấn | **Thần Sấm Vĩnh Hằng** — Thiên Lôi Phạt |
| 90 | Jin Mu-won | **Kiếm Khách Tái Sinh** — Thanh Phong Kiếm | **Nhất Lưu Cao Thủ** — Phong Tuyết Trảm | **Hoa Cảnh Cao Thủ** — Mai Hoa Vạn Điểm | **Hóa Cảnh Tuyệt Đỉnh** — Mai Hoa Thiên Hạ |
| 91 | Chung Myung | **Kiếm Thánh Hoa Sơn** — Mai Hoa Kiếm | **Mai Hoa Nhập Hồn** — Mai Hoa Vân Tán | **Kiếm Ma Tái Sinh** — Hai Mươi Bốn Mai Hoa | **Hoa Sơn Đệ Nhất Kiếm** — Mai Hoa Thiên Địa Khai |
| 92 | Cheon Yeo-woon | **Ma Giáo Công Tử** — Nano Kiếm Khí | **Thiên Ma Công** — Ma Kiếm Hoa | **Ma Giáo Lục Thân** — Nano Thiên Ma | **Thiên Ma Chí Tôn** — Thiên Ma Diệt Thế |
| 93 | Kenshiro | **Quyền Vương Hoang Dã** — Bách Liệt Quyền | **Thiên Quyền Bạo Phát** — Bắc Đẩu Thần Quyền | **Kẻ Mang Tử Huyệt** — Thiên Phá Hoạt Hồn | **Cứu Thế Chủ Quyền** — Bắc Đẩu Ngưu Thần Quyền |
| 94 | Kim Dokja | **Độc Giả Duy Nhất** — Fourth Wall | **Kẻ Giữ Kịch Bản** — Biến Hóa Truyện | **Vua Không Ngai** — Kịch Bản Thứ Ba | **Biên Kịch Vô Tận** — Hồi Kết Của Thế Giới |
| 95 | Han Sooyoung | **Tác Giả Hạng Sao** — Star Stream | **Sao Trời Thức Tỉnh** — Meteor Verse | **Tinh Tú Nhân Gian** — Constellation Trọng Lực | **Tinh Vương Trên Cao** — Big Bang Story |
| 96 | Desir Arman | **Pháp Sư Hồi Quy** — Reverse Magic | **Ma Pháp Đảo Nghịch** — Mana Reverse | **Đại Pháp Sư Vòng Chín** — Nine Circle Burst | **Pháp Thần Hồi Quy** — Origin Magic · Tận Cùng |
| 97 | Bulma | **Thiên Tài Capsule** — Dragon Radar | **Phi Công Máy Bay** — Tia Laser Capsule | **Nữ Hoàng Công Nghệ** — Pháo Plasma Corp | **Chủ Tịch Vũ Trụ** — Siêu Máy Thời Gian |
| 98 | Cadis Etrama Di Raizel | **Quý Tộc Ngủ Say** — Blood Field | **Huyết Tộc Thức Tỉnh** — Blood Weapon | **Quý Tộc Vĩ Đại** — Soul Weapon | **Ma Vương Quý Tộc** — Blood Field · Hóa Thân Tối Hậu |
| 99 | John Doe | **Học Sinh Bình Thường** — Copy Aura | **Aura Sao Chép** — Mimic Strike | **Vua Aura** — Aura Prism | **Thần Aura** — Aura Tối Hậu |
| 100 | Gon Freecss | **Thợ Săn Trẻ** — Jajanken Choki | **Nen Tăng Cường** — Jajanken Paa | **Nen Cam Kết** — Rock · Gon Đấm Đá | **Gon Trưởng Thành** — Jajanken · Rock Tối Hậu |

## Giới hạn
- Sprite chiến đấu cao ~40px trên canvas 64×48 nên chi tiết nhỏ (giáp tay, gem, tia) chỉ thấy rõ qua màu và viền hào quang.
- Chiêu thức hiện là *tên chiêu đặc trưng + diện mạo* của từng hình thái; hiệu ứng kỹ năng trong engine combat vẫn dùng bộ FX chung của game.
- Cờ `NEXT_PUBLIC_CHIBI_SHEETS=false` trả combat về sprite cũ.