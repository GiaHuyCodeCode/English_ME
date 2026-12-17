from forms_b import F, cp, T
F['dumpling_chef'] = [T('Đầu Bếp Chân Đen', 'Diable Jambe'),
 T('Lửa Chân Quỷ', 'Premier Hachis', aura='#ff7a3a', wglow=('#ff7a3a', 1), o=dict(trim='#ff7a3a')),
 T('Hỏa Chân Hạ Sát', 'Hell Memories', aura='#ff4a2a', baura=('#ff5a2a', 3), wglow=('#ff4a2a', 1), hair2='#ff7a3a', hair2_mode='tips', acc=[cp('#1c1c28', '#ff5a2a', 'short')]),
 T('Ifrit Jambe', 'Ifrit Jambe: Cực Hạn', aura='#ffd84a', baura=('#ff7a2a', 5), wglow=('#ffd84a', 2), hair_hi='#fff0a0', o=dict(main='#2a0a0a', trim='#ffd84a'), acc=[cp('#ff3a1a', '#ffd84a')], gear=[('halo', '#ff7a2a')])]
F['story_reader'] = [T('Nữ Pháp Sư Ngân', 'Sea Dragon\'s Roar'),
 T('Valkyrie Giáp', 'Valkyrie Armor', wscale=1.1, blade='#c8d8ff', aura='#7aa8ff', o=dict(trim='#7aa8ff')),
 T('Sea Dragon Valkyrie', 'Sea Serpent\'s Scale', wscale=1.2, blade='#a8c8ff', wfx=('spark', '#7aa8ff'), wglow=('#7aa8ff', 1), aura='#7aa8ff', baura=('#7aa8ff', 3), acc=[cp('#3a4a9a', '#e8f0ff', 'short')]),
 T('Rồng Biển Tối Thượng', 'Poseidon\'s Trident', wscale=1.38, wwid=1.4, blade='#ffffff', wfx=('gem', '#a8d8ff'), wglow=('#a8d8ff', 2), aura='#e8f4ff', baura=('#a8d8ff', 5), hair_hi='#ffffff', o=dict(main='#e8f0ff', trim='#7aa8ff'), acc=[cp('#e8f4ff', '#7aa8ff')], gear=[('halo', '#a8d8ff')])]
F['spirit_medium'] = [T('Pháp Sư Lỗ Đen', 'Phong Huyệt'),
 T('Linh Chú Trượng', 'Kết Giới Linh Phù', wscale=1.1, aura='#a85ae0', wglow=('#a85ae0', 1), o=dict(trim='#d0b060')),
 T('Hòa Thượng Hộ Pháp', 'Ma Trận Phong Ấn', wscale=1.2, aura='#c890ff', baura=('#a85ae0', 3), wglow=('#c890ff', 1), acc=[cp('#2a1a5a', '#d0b060', 'short')]),
 T('Pháp Vương Hư Không', 'Hư Không Phong Ấn', wscale=1.35, aura='#ffffff', baura=('#d0b060', 5), wglow=('#fff0a0', 2), hair_hi='#ffffff', o=dict(main='#f0e8d0', trim='#d0b060'), acc=[cp('#8a5ae0', '#fff0a0')], gear=[('halo', '#d0b060')])]
F['electric_cat'] = [T('Mèo Chớp', 'Shunko Dạng Mở'),
 T('Thuấn Bộ', 'Shunpo Nhị Thức', aura='#ffb04a', wglow=('#ffb04a', 1), o=dict(trim='#ffb04a')),
 T('Thuấn Thần Mèo', 'Shunko', aura='#ffd84a', baura=('#ffd84a', 3), wglow=('#ffd84a', 1), hair2='#ffb04a', hair2_mode='tips', acc=[cp('#3a2a5a', '#ffd84a', 'short')]),
 T('Thần Bộ Sấm Mèo', 'Raigeki Shunko', aura='#ffffff', baura=('#ffd84a', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#f08a2c', trim='#ffffff'), acc=[('tail', '#f4a040'), cp('#2a1a3a', '#ffd84a')], gear=[('halo', '#ffd84a')])]
F['estate_engineer'] = [T('Kỹ Sư Lãnh Địa', 'Bản Thiết Kế Cơ Bản'),
 T('Kiến Tạo Tường Thành', 'Pháo Tự Hành', aura='#5a9aff', wglow=('#5a9aff', 1), o=dict(trim='#5a9aff')),
 T('Công Xưởng Tự Động', 'Thiên Tuyến Máy Móc', aura='#7ab0ff', baura=('#5a9aff', 3), wglow=('#7ab0ff', 1), acc=[cp('#2a3a5a', '#7ab0ff', 'short'), ('pauldron', '#9aa8c0')]),
 T('Kiến Trúc Sư Thành Phố', 'Thành Phố Chiến Tranh', aura='#e8f4ff', baura=('#7ab0ff', 5), wglow=('#e8f4ff', 2), hair_hi='#ffffff', o=dict(main='#3a4a6a', trim='#e8f4ff'), acc=[cp('#e8f4ff', '#5a9aff'), ('pauldron', '#e0e8f4')], gear=[('halo', '#7ab0ff')])]
F['insect_shifter'] = [T('Ninja Côn Trùng', 'Kikaichū'),
 T('Đàn Bọ Mở Rộng', 'Bọ Vây Giữ', aura='#8a8a4a', wglow=('#8a8a4a', 1), o=dict(trim='#aaaa5a')),
 T('Hóa Thân Côn Trùng', 'Hạm Đội Bọ Cánh', aura='#c8c85a', baura=('#8a8a4a', 3), wglow=('#c8c85a', 1), acc=[('wing_back', '#9a9a5a'), cp('#4a4a2a', '#c8c85a', 'short')]),
 T('Chúa Tể Côn Trùng', 'Bọ Nghìn Cánh', aura='#f0f090', baura=('#c8c85a', 5), wglow=('#f0f090', 2), hair_hi='#fffff0', o=dict(main='#5a5a3a', trim='#f0f090'), acc=[('wing_back', '#f0f090'), cp('#3a3a1a', '#f0f090')], gear=[('halo', '#c8c85a')])]
F['dream_swordsman'] = [T('Đội Trưởng Phản Bội', 'Kyōka Suigetsu'),
 T('Kiếm Thôi Miên', 'Kakushi Zukashi', blade='#d8d8ff', wscale=1.1, aura='#a8a8e8', o=dict(trim='#a8a8e8')),
 T('Hōgyoku Dung Hợp', 'Hado 90 · Kurohitsugi', blade='#f0e8ff', wfx=('spark', '#b890ff'), wglow=('#b890ff', 1), wscale=1.2, aura='#b890ff', baura=('#b890ff', 3), hair='#5a3a2a', acc=[cp('#2a1a4a', '#b890ff', 'short')]),
 T('Thần Hư Mộng', 'Kyōka Suigetsu · Chân Thiên', blade='#ffffff', wfx=('gem', '#f0e0ff'), wglow=('#f0e0ff', 2), wscale=1.38, wwid=1.3, baura=('#b890ff', 5), aura='#f0e0ff', hair='#d8c8f0', hair_hi='#ffffff', o=dict(main='#ffffff', trim='#b890ff'), acc=[cp('#ffffff', '#b890ff')], gear=[('halo', '#f0e0ff')])]
F['saw_berserker'] = [T('Kẻ Cuồng Chiến', 'Chém Thô Bạo'),
 T('Phá Giới Hạn', 'Kiếm Chém Rách Trời', blade='#c0c8d8', wscale=1.1, aura='#d03a3a', o=dict(trim='#d03a3a')),
 T('Kiếm Thần Chết Đỏ', 'Tứ Phương Phá Đao', blade='#ff7a7a', wfx=('spark', '#ff3a3a'), wglow=('#ff3a3a', 1), wscale=1.22, wwid=1.2, aura='#ff3a3a', baura=('#d03a3a', 3), acc=[cp('#3a0a0a', '#ff3a3a')]),
 T('Chiến Quỷ Vô Địch', 'Kiếm Thật Của Zaraki', blade='#ffffff', wfx=('flame', '#ff3a3a'), wglow=('#ff3a3a', 2), wscale=1.42, wwid=1.6, baura=('#ff3a3a', 5), aura='#ff3a3a', hair_hi='#ffe0e0', o=dict(main='#1a0a0a', trim='#ff3a3a'), acc=[cp('#2a0a0a', '#ff3a3a')], gear=[('halo', '#ff3a3a')])]
F['boxer_ghost'] = [T('Võ Sĩ Quyền Anh', 'Dempsey Roll'),
 T('Đấm Gió Sấm', 'Gazelle Punch', aura='#e84a3a', wglow=('#e84a3a', 1), o=dict(trim='#e84a3a'), acc=[('bracer', '#e84a3a', 74, 82)]),
 T('Hố Đen Thép', 'Dempsey Roll Hoàn Thiện', aura='#ff7a3a', baura=('#ff7a3a', 3), wglow=('#ff7a3a', 1), acc=[cp('#d03a3a', '#ffffff', 'short')]),
 T('Quán Quân Hạng Lông', 'Hawk Combo · Chung Kết', aura='#ffd84a', baura=('#ffd84a', 5), wglow=('#ffd84a', 2), hair_hi='#ffffff', o=dict(main='#ffe0a0', trim='#d03a3a'), acc=[cp('#d03a3a', '#ffd84a')], gear=[('halo', '#ffd84a')])]
F['barbarian_survivor'] = [T('Chiến Thần Nanh', 'Rìu Hú Biển'),
 T('Rìu Bão Tuyết', 'Rìu Nứt Băng', blade='#a8d0f0', wscale=1.1, aura='#7ac8ff', o=dict(trim='#7ac8ff')),
 T('Vua Vikings', 'Rìu Bạo Tuyết', blade='#d8f0ff', wfx=('spark', '#7ac8ff'), wglow=('#7ac8ff', 1), wscale=1.22, wwid=1.3, aura='#7ac8ff', acc=[cp('#6a5a4a', '#7ac8ff', 'cape')]),
 T('Thần Chiến Odin', 'Rìu Thần Gungnir', blade='#ffffff', wfx=('bolt', '#e8f8ff'), wglow=('#e8f8ff', 2), wscale=1.4, wwid=1.6, baura=('#7ac8ff', 5), aura='#e8f8ff', hair_hi='#ffffff', o=dict(main='#5a5a6a', trim='#e8f8ff'), acc=[cp('#e8f8ff', '#7ac8ff')], gear=[('halo', '#e8f8ff')])]
F['nano_murim'] = [T('Cô Gái Sừng', 'Vector Arms'),
 T('Diclonius Giải Phóng', 'Vector Chém', aura='#f08ab0', wglow=('#f08ab0', 1), blade='#e8b0c8', wscale=1.1, o=dict(trim='#f08ab0')),
 T('Vector Bạo Phát', 'Chín Vector', aura='#ff5a90', baura=('#ff5a90', 3), wglow=('#ff5a90', 1), blade='#ffa0c0', wfx=('spark', '#ff5a90'), wscale=1.25, acc=[cp('#f4f0f0', '#ff5a90', 'short')]),
 T('Nữ Hoàng Diclonius', 'Vector Vô Hạn', aura='#ffffff', baura=('#ff5a90', 5), wglow=('#ffffff', 2), blade='#ffffff', wfx=('gem', '#ffa0c0'), wscale=1.4, hair_hi='#ffffff', o=dict(main='#ffffff', trim='#ff5a90'), acc=[cp('#ff5a90', '#ffffff')], gear=[('halo', '#ff5a90')])]
F['hero_hunter'] = [T('Thợ Săn Anh Hùng', 'Quyền Lưu Thủy'),
 T('Quái Nhân', 'Quyền Nhất Thời', aura='#a8a8c0', wglow=('#a8a8c0', 1), o=dict(trim='#7a7a8a')),
 T('Quái Nhân Đỉnh Điểm', 'Quyền Thế Hỗn Mang', aura='#c8a0ff', baura=('#a878e0', 3), wglow=('#c8a0ff', 1), hair2='#a878e0', hair2_mode='tips', acc=[cp('#2a2a34', '#c8a0ff', 'short')]),
 T('Quái Nhân Vũ Trụ', 'Cosmic Fear Mode', aura='#ffffff', baura=('#ffd84a', 5), wglow=('#ffffff', 2), hair='#ffffff', hair_hi='#ffffff', iris='#ffd84a', o=dict(main='#f4f4fa', trim='#ffd84a'), acc=[cp('#1a1a24', '#ffd84a')], gear=[('halo', '#ffd84a')])]
F['dungeon_farmer'] = [T('Mạo Hiểm Giả Mới', 'Argonaut'),
 T('Hestia Knife', 'Firebolt', blade='#ff9a8a', wscale=1.1, aura='#ff7a5a', o=dict(trim='#ff7a5a')),
 T('Anh Hùng Tốc Độ', 'Argonaut · Hỏa Cầu', blade='#ffd0c0', wfx=('flame', '#ff5a3a'), wglow=('#ff5a3a', 1), wscale=1.25, aura='#ff7a5a', baura=('#ff7a5a', 3), acc=[cp('#e8e8f0', '#ff5a3a', 'short')]),
 T('Anh Hùng Tuyệt Đối', 'Argonaut · Hestia Chi Quang', blade='#ffffff', wfx=('flame', '#fff0a0'), wglow=('#ffd0a0', 2), wscale=1.45, wwid=1.5, baura=('#ffd0a0', 5), aura='#fff0a0', hair_hi='#ffffff', o=dict(main='#ffffff', trim='#ffd84a'), acc=[cp('#ffffff', '#ffd84a'), ('pauldron', '#ffe27a')], gear=[('halo', '#fff0a0')])]
F['nine_tails'] = [T('Nhẫn Giả Hokage', 'Rasengan'),
 T('Chế Độ Kurama', 'Kurama Chakra Cloak', aura='#ff8a2a', baura=('#ff8a2a', 3), wglow=('#ff8a2a', 1), acc=[cp('#f08a2c', '#ffd070', 'short')], o=dict(trim='#ff8a2a')),
 T('Lục Đạo Hiền Giả', 'Rasenshuriken Vĩ Thú', aura='#f4f0ea', baura=('#f4f0ea', 4), hair2='#2a2a34', hair2_mode='tips', iris='#a878ff', wglow=('#ffffff', 1), o=dict(main='#f4f0ea', trim='#2a2a34'), acc=[cp('#f4f0ea', '#2a2a34')]),
 T('Baryon Mode', 'Bijuu Dama · Baryon', aura='#ffd84a', baura=('#ffd84a', 5), hair='#ffd84a', hair_hi='#fff8c0', iris='#ffd84a', wglow=('#ffd84a', 2), o=dict(main='#e0a020', trim='#d03a2a'), acc=[cp('#ffd84a', '#d03a2a')], gear=[('halo', '#ffd84a')])]
F['sun_saiyan'] = [T('Chiến Binh Saiyan', 'Kamehameha'),
 T('Kaioken', 'Kaioken x10 Kamehameha', aura='#ff3a3a', baura=('#ff3a3a', 3), wglow=('#ff3a3a', 1), o=dict(trim='#ff3a3a')),
 T('Super Saiyan', 'Super Kamehameha', hair='#ffe34a', hair_hi='#fff8b0', aura='#ffe34a', baura=('#ffe34a', 4), iris='#3ac8a8', wglow=('#ffe34a', 1), style='wild', o=dict(trim='#ffe34a')),
 T('Bản Năng Vô Cực', 'Ultra Instinct Kamehameha', hair='#d8e0f0', hair_hi='#ffffff', aura='#d8e8ff', baura=('#c8d8ff', 5), iris='#c8d8ff', wglow=('#d8e8ff', 2), o=dict(main='#2a4aa8', trim='#d8e8ff'), acc=[cp('#f4f8ff', '#c8d8ff', 'short')], gear=[('halo', '#c8d8ff')])]
F['rubber_captain'] = [T('Thuyền Trưởng Mũ Rơm', 'Gum-Gum Pistol'),
 T('Gear Second', 'Jet Gatling', aura='#ff7a8a', baura=('#ff7a8a', 3), wglow=('#ff9aaa', 1), hair2='#ff7a8a', hair2_mode='tips', o=dict(trim='#ff9aaa'), acc=[('collar_fur', '#ffd0d8')]),
 T('Gear Fourth', 'Kong Gun', aura='#ff3a3a', baura=('#ff3a3a', 4), wglow=('#1c1c28', 2), hair2='#1c1c28', hair2_mode='lower', o=dict(main='#c94658', trim='#1c1c28', glove='#1c1c28'), acc=[('gauntlet', '#1c1c28')]),
 T('Gear Fifth · Nika', 'Bajrang Gun · Nika', hair='#f4f4ff', hair_hi='#ffffff', style='mane', aura='#f4f4ff', baura=('#ffffff', 5), iris='#ffffff', wglow=('#ffffff', 2), o=dict(main='#f4f4ff', trim='#c8d8ff', pants='#f4f4ff'), acc=[cp('#f4f4ff', '#c8d8ff', 'cape')], gear=[('halo', '#ffffff')])]
F['soul_swordsman'] = [T('Tử Thần Đại Diện', 'Getsuga Tenshō'),
 T('Shikai Tối Thượng', 'Getsuga Jūjishō', blade='#e8e8f0', wscale=1.1, aura='#ff3a3a', o=dict(trim='#ff3a3a')),
 T('Bankai', 'Tensa Zangetsu', wkind='katana', blade='#1c1c28', wscale=1.25, wfx=('flame', '#ff3a3a'), wglow=('#ff3a3a', 1), aura='#ff3a3a', baura=('#ff3a3a', 3), o=dict(kind='coat', main='#1c1c24', hem='#1c1c24', trim='#d03a3a'), acc=[cp('#1c1c24', '#d03a3a', 'short')]),
 T('Mugetsu Tối Hậu', 'Mugetsu', wkind='katana', blade='#ffffff', wfx=('bolt', '#ffffff'), wglow=('#ffffff', 2), wscale=1.35, aura='#ffffff', baura=('#ffffff', 5), hair='#f4f4ff', hair_hi='#ffffff', iris='#ffffff', o=dict(kind='coat', main='#f4f4ff', hem='#1c1c24', trim='#1c1c24'), acc=[cp('#f4f4ff', '#1c1c24')], gear=[('halo', '#e8f0ff')])]
F['scarlet_sharingan'] = [T('Ninja Sao Chép', 'Raikiri'),
 T('Kakashi Hokage', 'Chidori Nhị Thức', blade='#7ac8ff', wscale=1.1, wglow=('#7ac8ff', 1), aura='#7ac8ff', o=dict(trim='#7ac8ff')),
 T('Mangekyo Sharingan', 'Kamui Shuriken', blade='#a8e0ff', wfx=('bolt', '#7ac8ff'), wscale=1.2, wglow=('#a8e0ff', 1), iris='#d03a58', aura='#d03a58', baura=('#7ac8ff', 3), acc=[cp('#3a5a4a', '#d03a58', 'short')]),
 T('Susanoo Hoàn Chỉnh', 'Kamui · Raikiri Thần', blade='#ffffff', wfx=('bolt', '#ffffff'), wscale=1.35, wglow=('#e0f4ff', 2), iris='#ff3a58', aura='#e0f4ff', baura=('#a8e0ff', 5), hair_hi='#ffffff', o=dict(main='#e8f0f8', trim='#7ac8ff'), acc=[cp('#e8f0f8', '#d03a58')], gear=[('halo', '#a8e0ff')])]
F['fire_fairy'] = [T('Rồng Lửa Fairy Tail', 'Fire Dragon Roar'),
 T('Lôi Viêm Long', 'Lightning Flame Dragon Mode', aura='#ffd84a', baura=('#ff7a3a', 3), wglow=('#ffd84a', 1), hair2='#ffd84a', hair2_mode='tips', o=dict(trim='#ff7a3a')),
 T('Dragon Force', 'Dragon Force · Hỏa Long Kiếm Giác', aura='#ff4a2a', baura=('#ff4a2a', 4), wglow=('#ff7a3a', 1), o=dict(main='#1c1c24', trim='#ff4a2a'), acc=[('wing_back', '#ff7a3a'), ('scarf', '#f4f0f0')]),
 T('Hỏa Long Vương Igneel', 'Igneel\'s Fire Dragon King Mode', aura='#fff0a0', baura=('#ffd84a', 5), hair='#ff7a8a', hair_hi='#ffe0e0', wglow=('#fff0a0', 2), o=dict(main='#c03a1a', trim='#ffd84a'), acc=[('wing_back', '#ff9a3a'), cp('#ff5a2a', '#fff0a0')], gear=[('halo', '#ffd84a')])]
F['titan_heir'] = [T('Kẻ Phá Tường', 'Titan Cứng Hóa'),
 T('Titan Tấn Công', 'Attack Titan Quyền', blade='#f0f4ff', wscale=1.1, aura='#a8d0a0', o=dict(trim='#a8d0a0')),
 T('Titan Sáng Lập', 'Founding Titan Gọi', blade='#fff8c0', wfx=('spark', '#ffd84a'), wglow=('#ffd84a', 1), wscale=1.25, aura='#ffd84a', baura=('#ffd84a', 3), acc=[cp('#3a2a1a', '#ffd84a', 'short')]),
 T('Địa Chấn Hủy Diệt', 'Rumbling · Chuyển Động Đại Địa', blade='#ffffff', wfx=('flame', '#ff7a3a'), wglow=('#ff9a3a', 2), wscale=1.4, wwid=1.4, baura=('#ff9a3a', 5), aura='#ff9a3a', hair_hi='#ffe0b0', o=dict(main='#4a3a2a', trim='#ffd84a'), acc=[cp('#3a2a1a', '#ff9a3a')], gear=[('halo', '#ff9a3a')])]
F['hunters_chain'] = [T('Ấn Thần Xích', 'Judgment Chain'),
 T('Mắt Đỏ Giận', 'Chain Jail', blade='#c8ccd8', iris='#e03a3a', aura='#e03a3a', wscale=1.1, o=dict(trim='#e03a3a')),
 T('Emperor Time', 'Chain Jail · Holy Chain', blade='#f0f0ff', wfx=('spark', '#ffd84a'), wglow=('#ffd84a', 1), iris='#e03a3a', aura='#ffd84a', baura=('#e03a3a', 3), wscale=1.22, acc=[cp('#2a3a8a', '#ffd84a', 'short')]),
 T('Mắt Thiên Mệnh', 'Scarlet Eyes · Thiên Xích', blade='#ffffff', wfx=('gem', '#ff3a3a'), wglow=('#ffd84a', 2), iris='#ff2a2a', aura='#ffffff', baura=('#ff3a3a', 5), hair_hi='#ffffff', wscale=1.38, o=dict(main='#1a2a5a', trim='#ffd84a'), acc=[cp('#f4f0e8', '#ffd84a')], gear=[('halo', '#ff3a3a')])]
F['sun_breath'] = [T('Thợ Săn Quỷ', 'Thủy Chi Hô Hấp'),
 T('Dấu Ấn Hỏa', 'Hỏa Thần Thần Lạc', blade='#e84a2a', wscale=1.1, aura='#e84a2a', wfx=('flame', '#e84a2a'), o=dict(trim='#e84a2a'), acc=[('scarf', '#e84a2a', False)]),
 T('Nhật Chi Hô Hấp', 'Hinokami Kagura: Viên Vũ', blade='#ff8a3a', wfx=('flame', '#ffb04a'), wglow=('#ff7a2a', 1), wscale=1.22, wwid=1.2, aura='#ffb04a', hair2='#ff7a2a', hair2_mode='tips', iris='#ff5a2a', acc=[cp('#2a5a3a', '#ff7a2a', 'short')]),
 T('Thế Giới Trong Suốt', 'Hinokami Kagura: Thập Tam Thức', blade='#ffffff', wfx=('flame', '#fff0a0'), wglow=('#ffd84a', 2), wscale=1.38, wwid=1.4, baura=('#ff7a2a', 5), aura='#fff0a0', hair='#8a2a2a', hair_hi='#ffe0b0', iris='#ffd84a', o=dict(main='#1c3a2a', trim='#ffd84a'), acc=[cp('#ff7a2a', '#fff0a0')], gear=[('halo', '#ffb04a')])]
