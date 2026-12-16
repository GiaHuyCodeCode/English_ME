from forms_a import F, cp
def T(n, m, **k): return (n, m, k)
F['infinity_sorcerer'] = [T('Chú Thuật Sư', 'Cursed Technique: Lapse Blue'),
 T('Lục Nhãn Thức Tỉnh', 'Reversal Red', aura='#ff5a5a', iris='#7ad8ff', o=dict(trim='#7ad8ff'), gear_rm=['blind']),
 T('Vô Hạn Triển Khai', 'Hollow Purple', aura='#b05aff', baura=('#b05aff', 3), iris='#a8f0ff', wglow=('#b05aff', 1), acc=[cp('#1c2438', '#7ad8ff', 'short')]),
 T('Vô Lượng Không Xứ', 'Domain: Infinite Void', aura='#e8f8ff', baura=('#7ad8ff', 5), iris='#ffffff', hair_hi='#ffffff', wglow=('#e8f8ff', 2), o=dict(main='#0a1a3a', trim='#e8f8ff'), acc=[cp('#e8f8ff', '#7ad8ff')], gear=[('halo', '#e8f8ff')])]
F['steel_alchemist'] = [T('Thép Luyện Kim', 'Tay Kiếm Tự Chế'),
 T('Quốc Gia Luyện Kim', 'Luyện Kim Không Vòng', aura='#ffd84a', wglow=('#ffd84a', 1), acc=[('gauntlet', '#a8b0c0')], o=dict(trim='#ffd84a')),
 T('Hiền Giả Cấp', 'Gai Đá Hợp Nhất', aura='#ffd84a', baura=('#e04a3a', 3), wglow=('#ff5a3a', 1), hair2='#ffffff', hair2_mode='tips', acc=[cp('#b0302a', '#ffd84a', 'short'), ('gauntlet', '#d0d8e8')]),
 T('Cổng Chân Lý', 'Đại Luyện Kim Chân Lý', aura='#ffffff', baura=('#ffd84a', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', iris='#ffd84a', o=dict(main='#f4f0e8', trim='#ffd84a'), acc=[cp('#b0302a', '#ffd84a'), ('gauntlet', '#ffe27a')], gear=[('halo', '#ffd84a')])]
F['moon_sailor'] = [T('Chiến Sĩ Mặt Trăng', 'Moon Tiara Action'),
 T('Super Sailor Moon', 'Moon Spiral Heart Attack', wscale=1.1, aura='#ff9ac8', wglow=('#ff9ac8', 1), o=dict(trim='#e04a78'), acc=[('wing_back', '#ffffff')]),
 T('Eternal Sailor Moon', 'Silver Crystal Power', wscale=1.2, aura='#ffe27a', baura=('#ffe27a', 3), wglow=('#ffe27a', 1), wkind='wand', acc=[('wing_back', '#ffffff'), cp('#f4f0ea', '#ffe27a', 'short')], hair_hi='#fff8c0'),
 T('Công Chúa Serenity', 'Silver Imperium Crystal', wscale=1.35, aura='#fff4c0', baura=('#fff4c0', 5), wglow=('#fff4c0', 2), o=dict(main='#ffffff', trim='#ffe27a'), acc=[('wing_back', '#ffffff'), cp('#ffffff', '#ffe27a')], gear=[('halo', '#fff4c0'), ('crown', '#ffe27a')])]
F['flame_pillar'] = [T('Viêm Trụ', 'Hỏa Chi Hô Hấp'),
 T('Viêm Trụ Chiến', 'Hỏa Nhất Thức · Bất Tri Hỏa', blade='#ff8a2a', wscale=1.1, wfx=('flame', '#ff5a2a'), aura='#ff7a2a'),
 T('Ngọn Lửa Bất Diệt', 'Hỏa Tứ Thức · Thịnh Viêm Chi Hỏa', blade='#ffb04a', wfx=('flame', '#ffd84a'), wglow=('#ff7a2a', 1), wscale=1.22, aura='#ffd84a', acc=[cp('#f4f0ea', '#ff5a2a', 'cape')]),
 T('Hoả Thần Bất Khuất', 'Hỏa Cửu Thức · Luyện Ngục', blade='#ffffff', wfx=('flame', '#ffffff'), wglow=('#ffd84a', 2), wscale=1.38, wwid=1.4, baura=('#ff7a2a', 5), aura='#ffd84a', hair_hi='#fff4b0', o=dict(main='#fff4e0', trim='#ff5a2a'), acc=[cp('#ff7a2a', '#fff4b0')], gear=[('halo', '#ffd84a')])]
F['godspeed_kid'] = [T('Sát Thủ Zoldyck', 'Rhythm Echo'),
 T('Điện Từ Biến', 'Godspeed Dạng Hai', aura='#7ae0ff', wglow=('#7ae0ff', 1), hair2='#7ae0ff', hair2_mode='tips', o=dict(trim='#7ae0ff')),
 T('Thần Tốc', 'Godspeed · Thunderbolt', aura='#9af0ff', baura=('#7ae0ff', 3), hair='#f8f8ff', wglow=('#9af0ff', 1), iris='#7ae0ff', hair2='#7ae0ff', hair2_mode='fringe', acc=[cp('#3a4a7a', '#7ae0ff', 'short')]),
 T('Lôi Thần Ác Quỷ', 'Whirlwind · Thiên Lôi', aura='#ffffff', baura=('#9af0ff', 5), hair='#ffffff', hair_hi='#ffffff', iris='#ffffff', wglow=('#ffffff', 2), o=dict(main='#1a2a5a', trim='#9af0ff'), acc=[cp('#ffffff', '#7ae0ff')], gear=[('halo', '#9af0ff')])]
F['storm_avenger'] = [T('Kẻ Báo Thù', 'Chidori'),
 T('Sharingan Ba Tomoe', 'Chidori Nagashi', aura='#6a8aff', iris='#e04a3a', o=dict(trim='#6a8aff')),
 T('Mangekyo Sharingan', 'Susanoo Hoàn Chỉnh', aura='#8a5aff', baura=('#8a5aff', 3), iris='#e03a58', hair2='#8a5aff', hair2_mode='tips', wglow=('#8a5aff', 1), acc=[cp('#2a1a5a', '#8a5aff', 'cape')]),
 T('Rinnegan Lục Đạo', 'Indra\'s Arrow', aura='#c8a0ff', baura=('#8a5aff', 5), iris='#c8a0ff', hair_hi='#e8d8ff', wglow=('#c8a0ff', 2), o=dict(main='#f0eaff', trim='#8a5aff'), acc=[cp('#1a1a2a', '#c8a0ff')], gear=[('halo', '#8a5aff')])]
F['caped_puncher'] = [T('Anh Hùng Giải Trí', 'Đấm Thường Dân'),
 T('Mười Ngàn Cú Đấm', 'Consecutive Normal Punch', wglow=('#ffffff', 1), aura='#ffe27a', o=dict(trim='#d03a3a')),
 T('Nghiêm Túc', 'Serious Punch', aura='#fff4c0', baura=('#ffe27a', 5), wglow=('#fff4c0', 1), iris='#ff3a3a', mood='stern', o=dict(main='#f0d030', trim='#d03a3a', glove='#d03a3a'), acc=[cp('#ffffff', '#d03a3a', 'cape'), ('gauntlet', '#d03a3a')]),
 T('Một Đấm Hủy Diệt', 'Serious Series · Sức Mạnh Vô Hạn', aura='#ffffff', baura=('#ffffff', 5), wglow=('#ffffff', 2), o=dict(main='#fff8c0', trim='#ffffff'), acc=[cp('#ffffff', '#ffe27a')], gear=[('halo', '#ffffff')])]
F['frost_flame'] = [T('Băng Hỏa Song Sinh', 'Hỏa Băng Khẩu'),
 T('Hai Nửa Hòa Hợp', 'Heaven-Piercing Ice Wall', aura='#7ad8ff', wglow=('#7ad8ff', 1), o=dict(trim='#ff7a2a')),
 T('Hỏa Lực Mở Khóa', 'Flashfreeze Heatwave', aura='#ff9a4a', baura=('#ff7a2a', 3), hair2='#7ad8ff', hair2_mode='split', wglow=('#ffb06a', 1), acc=[('scarf', '#e0f4ff', False)]),
 T('Chí Tôn Băng Hỏa', 'Prominence Burn · Hyoen', aura='#ffffff', baura=('#e8f8ff', 5), hair_hi='#ffffff', iris='#ffd0a0', wglow=('#ffffff', 2), o=dict(main='#f4f4fa', trim='#ff7a2a'), acc=[cp('#e0f4ff', '#ff7a2a')], gear=[('halo', '#ffb06a')])]
F['pegasus_knight'] = [T('Thánh Đấu Sĩ Đồng', 'Pegasus Ryuseiken'),
 T('Giáp Đồng Hoàn Chỉnh', 'Pegasus Suisei Ken', aura='#7ac8ff', wglow=('#7ac8ff', 1), o=dict(main='#d4b48a', trim='#7ac8ff')),
 T('Giáp Thần Vải', 'Pegasus Rolling Crash', aura='#e0f0ff', baura=('#e0f0ff', 3), wglow=('#e0f0ff', 1), o=dict(main='#e8f0ff', trim='#ffd84a', boot='#e8f0ff'), acc=[('wing_back', '#ffffff')]),
 T('Thần Giáp Athena', 'Athena Exclamation', aura='#ffe27a', baura=('#ffe27a', 5), wglow=('#ffe27a', 2), hair_hi='#ffd8a0', o=dict(main='#f0d878', trim='#ffffff', pants='#f0d878', boot='#fff4c0', glove='#fff4c0'), acc=[('wing_back', '#ffffff'), cp('#ffffff', '#ffe27a')], gear=[('halo', '#ffe27a')])]
F['shadow_summoner'] = [T('Thuật Sư Bóng', 'Divine Dogs'),
 T('Mười Bóng Vương', 'Nue · Thiên Sấm', wscale=1.1, aura='#3a4a6a', wglow=('#5a6a8a', 1), o=dict(trim='#5a6a8a')),
 T('Triệu Hồi Bóng Lớn', 'Max Elephant', wscale=1.2, blade='#aab0c8', wfx=('spark', '#5a6a8a'), aura='#5a6a8a', baura=('#2a3a5a', 3), acc=[cp('#1c2438', '#5a6a8a', 'short')]),
 T('Bóng Nghìn Quỷ', 'Mahoraga · Thần Bát Tay', wscale=1.35, wwid=1.3, blade='#ffffff', wfx=('gem', '#8a9ac8'), aura='#a8b8e8', baura=('#2a3a5a', 5), wglow=('#a8b8e8', 2), o=dict(main='#1a1a2a', trim='#a8b8e8'), acc=[cp('#0a0a1a', '#a8b8e8')], gear=[('halo', '#8a9ac8')])]
F['tower_climber'] = [T('Anh Hùng Ulster', 'Gáe Bolg'),
 T('Gai Sâu Tử Vong', 'Gáe Bolg Ném', wscale=1.1, blade='#ff6a5a', aura='#ff4a4a', o=dict(trim='#ff4a4a')),
 T('Ma Thương Máu', 'Gáe Bolg · Ngược', wscale=1.2, blade='#ffb0a0', wfx=('flame', '#ff3a3a'), wglow=('#ff3a3a', 1), aura='#ff3a3a', hair2='#ff3a3a', hair2_mode='tips', acc=[cp('#2a4ad0', '#ff3a3a', 'short')]),
 T('Thương Kỵ Sĩ Nữ Thần', 'Gáe Bolg Alternative', wscale=1.35, wwid=1.5, blade='#ffffff', wfx=('flame', '#ff9a8a'), wglow=('#ff5a5a', 2), baura=('#ff3a3a', 5), aura='#ff9a8a', hair_hi='#9ab0ff', o=dict(main='#1a1a3a', trim='#ff3a3a'), acc=[cp('#1a1a3a', '#ff3a3a')], gear=[('halo', '#ff5a5a')])]
F['iron_monk'] = [T('Hội Trưởng Thợ Săn', 'Quyền Đạo 100'),
 T('Quyền Pháp Thiên Ngưu', 'Thiên Thủ Phật', aura='#f0d070', wglow=('#f0d070', 1), o=dict(trim='#f0d070')),
 T('Phật Bồ Tát', 'Tâm Tưởng Ý Phật', aura='#ffd84a', baura=('#ffd84a', 3), wglow=('#ffd84a', 1), acc=[('stole', '#d0a040')]),
 T('Phật Thủ Thiên Nghìn', 'Bách Thức Quan Âm', aura='#fff0a0', baura=('#fff0a0', 5), wglow=('#fff0a0', 2), hair_hi='#ffffff', o=dict(main='#f4e8c0', trim='#ffd84a'), acc=[cp('#ffd84a', '#fff0a0'), ('wing_back', '#ffe27a')], gear=[('halo', '#fff0a0')])]
F['plum_swordsman'] = [T('Kiếm Sĩ Mai Hoa', 'Mai Hoa Kiếm Pháp'),
 T('Mai Nở Ba Nhánh', 'Mai Hoa Tam Nhập', blade='#ffd0e0', wscale=1.1, aura='#f08ab0', o=dict(trim='#f08ab0')),
 T('Mai Tuyết Lưu', 'Mai Hoa Vũ', blade='#ffe0ec', wfx=('spark', '#f4a0c0'), wglow=('#f08ab0', 1), wscale=1.22, aura='#f4a0c0', hair2='#f08ab0', hair2_mode='tips', acc=[cp('#f4f0f0', '#f08ab0', 'short')]),
 T('Thiên Hạ Mai Hoa', 'Mai Hoa Thiên Địa Khai', blade='#ffffff', wfx=('gem', '#ffd0e0'), wglow=('#ffd0e0', 2), wscale=1.38, wwid=1.3, baura=('#f08ab0', 5), aura='#ffd0e0', hair_hi='#ffffff', o=dict(main='#ffffff', trim='#f08ab0'), acc=[cp('#f08ab0', '#ffffff')], gear=[('halo', '#ffd0e0')])]
F['card_magician'] = [T('Ảo Thuật Gia', 'Bungee Gum'),
 T('Bài Tây Chết Chóc', 'Texture Surprise', aura='#e8508a', wglow=('#e8508a', 1), o=dict(trim='#e8508a')),
 T('Hoa Điên Cuồng', 'Madly Joker', aura='#ff5aa0', baura=('#e8508a', 3), wglow=('#ff5aa0', 1), hair2='#ffd84a', hair2_mode='tips', acc=[cp('#6a1a4a', '#ff5aa0', 'short')]),
 T('Vua Joker', 'Trump Card · Joker Tuyệt Đối', aura='#ffffff', baura=('#ffd84a', 5), wglow=('#ffd84a', 2), hair_hi='#ffffff', o=dict(main='#2a0a2a', trim='#ffd84a'), acc=[cp('#e8508a', '#ffd84a')], gear=[('crown', '#ffd84a'), ('halo', '#ff5aa0')])]
F['chain_hunter'] = [T('Tiểu Đội Hạng Một', 'Hạ Lưỡi Hái'),
 T('Quinque Đỏ', 'Hồng Vũ Liêm', blade='#d03a3a', wscale=1.1, aura='#d03a3a', o=dict(trim='#d03a3a')),
 T('Quỷ Nhãn Điên', 'Đại Liêm Bạo Quét', blade='#ff7a7a', wfx=('spark', '#ff3a3a'), wglow=('#ff3a3a', 1), wscale=1.22, wwid=1.2, aura='#ff3a3a', iris='#ff3a3a', hair2='#d03a3a', hair2_mode='tips', acc=[cp('#2a1018', '#ff3a3a', 'short')]),
 T('Tử Thần Điên Loạn', 'Kakuja · Liêm Hủy Diệt', blade='#ffffff', wfx=('gem', '#ff3a3a'), wglow=('#ff5a5a', 2), wscale=1.4, wwid=1.5, baura=('#d03a3a', 5), aura='#ff5a5a', hair_hi='#ffffff', o=dict(main='#1a0a10', trim='#ff3a3a'), acc=[cp('#1a0a10', '#ff3a3a')], gear=[('halo', '#ff3a3a')])]
F['beast_tamer'] = [T('Móng Vuốt Sói', 'Gatsuga'),
 T('Song Sói Hợp Nhất', 'Tsuuga', aura='#c8c8d8', wglow=('#c8c8d8', 1), o=dict(trim='#d03a3a')),
 T('Hóa Thú Sói Đôi', 'Gatenga', aura='#f4f0e8', baura=('#c8c8d8', 3), hair2='#f4f0e8', hair2_mode='tips', wglow=('#f4f0e8', 1), acc=[('tail', '#a8a8b8')]),
 T('Chiến Lang Thú Vương', 'Garouga Tối Thượng', aura='#ffffff', baura=('#ffffff', 5), hair_hi='#ffffff', wglow=('#ffffff', 2), o=dict(main='#e8e8f4', trim='#d03a3a'), acc=[('tail', '#f4f0e8'), cp('#c8c8d8', '#d03a3a')], gear=[('halo', '#c8c8d8')])]
F['mecha_pilot'] = [T('Kẻ Khoan Thiên', 'Drill Break'),
 T('Gurren Lagann', 'Giga Drill Break', aura='#ff7a3a', blade='#e0e0e8', wscale=1.1, o=dict(trim='#ff7a3a')),
 T('Lagann Impact', 'Lagann Impact', aura='#6aff8a', wglow=('#6aff8a', 1), blade='#9af0b0', wscale=1.22, wfx=('spark', '#6aff8a'), acc=[cp('#2a7a4a', '#6aff8a', 'short')]),
 T('Thiên Nguyên Đột Phá', 'Giga Drill Breaker', aura='#ffffff', baura=('#6aff8a', 5), blade='#ffffff', wglow=('#ffffff', 2), wscale=1.4, wwid=1.5, wfx=('spark', '#ffffff'), o=dict(main='#f0f4ff', trim='#6aff8a'), acc=[cp('#3a5ad8', '#ffffff')], gear=[('halo', '#6aff8a')])]
F['idol_mage'] = [T('Ca Sĩ Ảo', 'World is Mine'),
 T('Sân Khấu Điện Tử', 'Senbonzakura', aura='#3ac8c8', wglow=('#3ac8c8', 1), wscale=1.1, o=dict(trim='#3ac8c8')),
 T('Diva Hologram', 'Tell Your World', aura='#7af0f0', baura=('#7af0f0', 3), wglow=('#7af0f0', 1), wscale=1.2, hair2='#e04a78', hair2_mode='tips', acc=[cp('#3ac8c8', '#e04a78', 'short')]),
 T('Nữ Hoàng Âm Nhạc', 'Hồn Ca Vô Hạn', aura='#ffffff', baura=('#e04a78', 5), wglow=('#ffffff', 2), wscale=1.35, hair_hi='#ffffff', o=dict(main='#f4f8ff', trim='#e04a78'), acc=[cp('#7af0f0', '#e04a78'), ('wing_back', '#7af0f0')], gear=[('halo', '#e04a78')])]
F['ink_painter'] = [T('Họa Sư Mực', 'Chōjū Giga'),
 T('Mực Sống', 'Hổ Mực Liên Hoàn', aura='#5a5a7a', wglow=('#5a5a7a', 1), wscale=1.1, o=dict(trim='#aab0c8')),
 T('Thần Bút Rồng Mực', 'Ink Dragon Cuốn', aura='#7a7aa8', baura=('#5a5a7a', 3), wglow=('#aab0c8', 1), wscale=1.2, acc=[cp('#2a2a3a', '#aab0c8', 'short')]),
 T('Họa Thánh Vô Hạn', 'Thiên Địa Họa Quyển', aura='#ffffff', baura=('#aab0c8', 5), wglow=('#ffffff', 2), wscale=1.35, hair_hi='#ffffff', o=dict(main='#f4f4fa', trim='#2a2a3a'), acc=[cp('#ffffff', '#2a2a3a')], gear=[('halo', '#aab0c8')])]
F['dragon_emperor'] = [T('Rồng Lô Sơn', 'Rozan Shō Ryū Ha'),
 T('Giáp Rồng Đồng', 'Rozan Ryū Hi Ten', aura='#4aff8a', wglow=('#4aff8a', 1), o=dict(trim='#4aff8a')),
 T('Rồng Xanh Thức Tỉnh', 'Rozan Kōryū Ha', aura='#4aff8a', baura=('#4aff8a', 3), wglow=('#7affaa', 1), o=dict(main='#3aa86a', trim='#e8ffe8'), acc=[cp('#2a7a4a', '#4aff8a', 'short')]),
 T('Giáp Thần Rồng', 'Rozan Hyakuryū Ha', aura='#e8ffe8', baura=('#e8ffe8', 5), wglow=('#e8ffe8', 2), hair_hi='#d0ffe0', o=dict(main='#f0d878', trim='#4aff8a', pants='#f0d878', boot='#fff4c0', glove='#fff4c0'), acc=[('wing_back', '#4aff8a'), cp('#e8ffe8', '#4aff8a')], gear=[('halo', '#4aff8a')])]
F['time_sage'] = [T('Thống Trị Đêm', 'The World · Muda'),
 T('Dừng Thời Gian 5 Giây', 'Time Stop', aura='#ffe84a', wglow=('#ffe84a', 1), o=dict(trim='#4aa8ff')),
 T('The World Over Heaven', 'Road Roller Da', aura='#ffd02a', baura=('#ffe84a', 3), wglow=('#ffd02a', 1), hair_hi='#fff8b0', acc=[cp('#4a2a1a', '#ffd02a', 'short')]),
 T('Chúa Tể Thời Gian', 'The World: Thời Gian Dừng Lại', aura='#ffffff', baura=('#ffe84a', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#fff8a0', trim='#ffffff'), acc=[cp('#2a1a0a', '#ffe84a')], gear=[('halo', '#ffe84a')])]
F['phoenix_saint'] = [T('Phượng Hoàng', 'Hō Yoku Ten Shō'),
 T('Giáp Phượng Đồng', 'Hōgyoku Ten Shō', aura='#ff7a3a', wglow=('#ff7a3a', 1), o=dict(trim='#ff7a3a')),
 T('Lửa Tái Sinh', 'Phượng Ma Ảo Nhân', aura='#ffb04a', baura=('#ff7a3a', 3), wglow=('#ffb04a', 1), hair2='#ff7a3a', hair2_mode='tips', acc=[('wing_back', '#ff7a3a')]),
 T('Giáp Thần Phượng Hoàng', 'Phượng Hoàng Hồi Sinh', aura='#fff0a0', baura=('#ffb04a', 5), wglow=('#fff0a0', 2), hair_hi='#ffe0a0', o=dict(main='#e8c060', trim='#ff5a1a', pants='#e8c060', boot='#fff4c0', glove='#fff4c0'), acc=[('wing_back', '#ff9a3a'), cp('#ff5a1a', '#fff0a0')], gear=[('halo', '#ff7a3a')])]
F['abyss_king'] = [T('Vua Nguyền Rủa', 'Cleave'),
 T('Tứ Tay Giải Phóng', 'Dismantle', aura='#d03a58', wglow=('#d03a58', 1), o=dict(trim='#d03a58')),
 T('Lửa Phù Phiếm', 'Fuga · Open', aura='#ff6a3a', baura=('#ff6a3a', 3), wglow=('#ff6a3a', 1), iris='#e03a58', acc=[cp('#4a1a1a', '#ff6a3a', 'short')]),
 T('Vương Giả Chú Hồn', 'Domain: Malevolent Shrine', aura='#ff3a3a', baura=('#ff3a3a', 5), wglow=('#ff3a3a', 2), iris='#ff3a3a', hair_hi='#ffe0e0', o=dict(main='#1a0a10', trim='#ff3a3a'), acc=[cp('#1a0a10', '#ff3a3a')], gear=[('halo', '#ff3a3a'), ('horns', '#2a1a1a')])]
F['sprout_guardian'] = [T('Thần Nhẫn', 'Mộc Độn: Thụ Giới Giáng Sinh'),
 T('Tiên Nhân Mode', 'Mộc Độn: Thâm Lâm', blade='#8ad88a', wscale=1.1, aura='#7ad88a', hair2='#7ad88a', hair2_mode='tips', o=dict(trim='#7ad88a')),
 T('Tiên Thuật Mộc Độn', 'Thủy Mộc Phân Thân', blade='#c8f8c8', wfx=('spark', '#7ad88a'), wglow=('#7ad88a', 1), wscale=1.22, aura='#7ad88a', baura=('#7ad88a', 3), acc=[cp('#2a4a2a', '#7ad88a', 'short')]),
 T('Thần Nhẫn Đại Thụ', 'Chân Số Thiên Thủ Phật', blade='#ffffff', wfx=('gem', '#a8f0a8'), wglow=('#a8f0a8', 2), wscale=1.4, wwid=1.3, baura=('#7ad88a', 5), aura='#a8f0a8', hair_hi='#e0ffe0', o=dict(main='#2a4a2a', trim='#a8f0a8'), acc=[cp('#e0ffe0', '#7ad88a'), ('pauldron', '#7ad88a')], gear=[('halo', '#a8f0a8')])]
