from forms_c import F, cp, T
def ladder(n, m, c1, c2, extra=(), **k): pass
F['mist_breath'] = [T('Hà Trụ', 'Hà Chi Hô Hấp'),
 T('Vô Tưởng Sương', 'Hà Tam Thức · Sương Trập', blade='#a8e0d8', wscale=1.1, aura='#a8e0d8', o=dict(trim='#a8e0d8')),
 T('Hà Trụ Dấu Ấn', 'Hà Thất Thức · Mông Lung Vạn Đóa', blade='#d0f8f0', wfx=('spark', '#a8e0d8'), wglow=('#a8e0d8', 1), wscale=1.22, aura='#a8e0d8', baura=('#a8e0d8', 3), hair2='#a8e0d8', hair2_mode='lower', acc=[cp('#f0f0f8', '#a8e0d8', 'short')]),
 T('Hà Thần Vô Tưởng', 'Hà Chi Hô Hấp · Vô Tưởng Thiên', blade='#ffffff', wfx=('gem', '#d0f8f0'), wglow=('#d0f8f0', 2), wscale=1.38, wwid=1.3, baura=('#a8e0d8', 5), aura='#d0f8f0', hair_hi='#ffffff', iris='#a8f0e8', o=dict(main='#ffffff', trim='#a8e0d8'), acc=[cp('#ffffff', '#a8e0d8')], gear=[('halo', '#d0f8f0')])]
F['insect_breath'] = [T('Trùng Trụ', 'Trùng Chi Hô Hấp'),
 T('Điệp Vũ', 'Điệp Vũ · Hí Bướm', blade='#c8a0f0', wscale=1.1, aura='#c8a0f0', o=dict(trim='#c8a0f0')),
 T('Độc Tố Điệp', 'Phi Thích Xà Độc', blade='#e8d0ff', wfx=('spark', '#c890ff'), wglow=('#c890ff', 1), wscale=1.22, aura='#c890ff', baura=('#c890ff', 3), acc=[cp('#f4f0f8', '#c890ff', 'short'), ('wing_back', '#c890ff')]),
 T('Điệp Thần Tối Thượng', 'Bách Độc Điệp Vũ', blade='#ffffff', wfx=('gem', '#f0d0ff'), wglow=('#f0d0ff', 2), wscale=1.38, baura=('#c890ff', 5), aura='#f0d0ff', hair_hi='#ffffff', o=dict(main='#f4f0f8', trim='#c890ff'), acc=[cp('#f0d0ff', '#8a5ab8'), ('wing_back', '#f0d0ff')], gear=[('halo', '#f0d0ff')])]
F['love_breath'] = [T('Luyến Trụ', 'Luyến Chi Hô Hấp'),
 T('Roi Kiếm Hồng', 'Luyến Nhị Thức · Tâm Động', blade='#f08aa8', wscale=1.1, aura='#f08aa8', o=dict(trim='#f08aa8')),
 T('Cuồng Luyến', 'Luyến Thất Thức · Lưỡi Xoắn', blade='#ffb0c8', wfx=('spark', '#ff8ab0'), wglow=('#ff8ab0', 1), wscale=1.25, aura='#ff8ab0', baura=('#ff8ab0', 3), hair2='#ff8ab0', hair2_mode='tips', acc=[cp('#f4c0d0', '#ff5a90', 'short')]),
 T('Luyến Thần Dấu Ấn', 'Luyến Chi Hô Hấp · Vạn Khúc', blade='#ffffff', wfx=('gem', '#ffd0e0'), wglow=('#ffd0e0', 2), wscale=1.4, baura=('#ff8ab0', 5), aura='#ffd0e0', hair_hi='#ffffff', o=dict(main='#ffe8f0', trim='#ff5a90'), acc=[cp('#ffd0e0', '#ff5a90')], gear=[('halo', '#ffd0e0')])]
F['black_clover'] = [T('Kẻ Không Ma Lực', 'Kiếm Hủy Ma Pháp'),
 T('Ma Phản Kiếm', 'Black Meteorite', blade='#3a3a4a', wscale=1.1, aura='#8a3ae0', o=dict(trim='#8a3ae0')),
 T('Quỷ Kiếm Hòa Hợp', 'Black Hurricane', blade='#1a1a2a', wfx=('flame', '#8a3ae0'), wglow=('#8a3ae0', 1), wscale=1.22, wwid=1.3, aura='#8a3ae0', baura=('#8a3ae0', 3), acc=[cp('#2a2a3a', '#8a3ae0', 'short')]),
 T('Quỷ Vương Zero', 'Demon Slayer · Black Asta', blade='#0a0a14', wfx=('flame', '#c890ff'), wglow=('#c890ff', 2), wscale=1.42, wwid=1.7, baura=('#8a3ae0', 5), aura='#c890ff', hair='#2a2a3a', hair_hi='#c890ff', iris='#c890ff', o=dict(main='#1a1a2a', trim='#c890ff'), acc=[cp('#1a1a2a', '#c890ff')], gear=[('halo', '#8a3ae0')])]
F['wind_yuno'] = [T('Kiếm Sĩ Gió', 'Wind Blade'),
 T('Tứ Diệp Linh', 'Spirit Storm', blade='#9af0b0', wscale=1.1, aura='#7aff9a', o=dict(trim='#7aff9a')),
 T('Linh Hợp Nhất', 'Spirit Dive · Sylph', blade='#c8ffd8', wfx=('spark', '#7aff9a'), wglow=('#7aff9a', 1), wscale=1.22, aura='#7aff9a', baura=('#7aff9a', 3), acc=[cp('#f4f4f4', '#7aff9a', 'short')]),
 T('Linh Hợp Tối Thượng', 'Spirit of Zephyr · Tối Hậu', blade='#ffffff', wfx=('gem', '#c8ffd8'), wglow=('#c8ffd8', 2), wscale=1.38, wwid=1.3, baura=('#7aff9a', 5), aura='#c8ffd8', hair_hi='#ffffff', o=dict(main='#ffffff', trim='#7aff9a'), acc=[cp('#ffffff', '#7aff9a'), ('wing_back', '#c8ffd8')], gear=[('halo', '#c8ffd8')])]
F['hero_academy'] = [T('Học Sinh Anh Hùng', 'Delaware Smash'),
 T('One For All 20%', 'Detroit Smash', aura='#4aff8a', wglow=('#4aff8a', 1), o=dict(trim='#4aff8a')),
 T('Full Cowl 45%', 'Blackwhip Smash', aura='#2aff6a', baura=('#2aff6a', 4), wglow=('#2aff6a', 1), hair2='#4aff8a', hair2_mode='tips', acc=[cp('#2a5a3a', '#2aff6a', 'short')]),
 T('One For All Toàn Phần', 'United States of Smash', aura='#ffffff', baura=('#4aff8a', 5), wglow=('#ffffff', 2), hair_hi='#d0ffe0', o=dict(main='#1c1c28', trim='#4aff8a'), acc=[cp('#1c1c28', '#4aff8a')], gear=[('halo', '#4aff8a')])]
F['blast_hero'] = [T('Quả Bom Nổ', 'Howitzer Impact'),
 T('Bạo Phá Cực Độ', 'AP Shot', aura='#ff9a3a', wglow=('#ff9a3a', 1), o=dict(trim='#ff9a3a')),
 T('Gauntlet Bom', 'Cluster Howitzer', aura='#ff7a2a', baura=('#ff7a2a', 3), wglow=('#ff7a2a', 1), hair2='#ff7a2a', hair2_mode='tips', acc=[('gauntlet', '#ff9a3a'), cp('#1c1c24', '#ff7a2a', 'short')]),
 T('Hoàng Thiên Bạo', 'Stun Grenade · Ultimate Howitzer', aura='#fff0a0', baura=('#ffd84a', 5), wglow=('#fff0a0', 2), hair_hi='#ffffff', o=dict(main='#2a1a1a', trim='#ffd84a'), acc=[('gauntlet', '#ffd84a'), cp('#ff7a2a', '#fff0a0')], gear=[('halo', '#ffd84a')])]
F['gravity_hero'] = [T('Bé Trọng Lực', 'Zero Gravity'),
 T('Phi Trọng Lượng', 'Comet Home', aura='#ffb0d0', wglow=('#ffb0d0', 1), o=dict(trim='#ffb0d0')),
 T('Thiên Thể Lơ Lửng', 'Gunhead Martial Arts', aura='#ff8ab8', baura=('#ff8ab8', 3), wglow=('#ff8ab8', 1), acc=[cp('#f08aa8', '#ffffff', 'short')]),
 T('Hành Tinh Trọng Lực', 'Meteor Shower · Tối Hậu', aura='#ffffff', baura=('#ffb0d0', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#ffe0ec', trim='#ff8ab8'), acc=[cp('#ffffff', '#ff8ab8')], gear=[('halo', '#ffb0d0')])]
F['spy_thorn'] = [T('Công Chúa Gai', 'Needle Dance'),
 T('Sát Thủ Đêm', 'Bloody Rose', blade='#e8a0b0', wscale=1.1, aura='#d03a58', o=dict(trim='#d03a58')),
 T('Hoa Hồng Gai', 'Rose Thorn Waltz', blade='#ffb0c0', wfx=('spark', '#d03a58'), wglow=('#d03a58', 1), wscale=1.22, aura='#d03a58', baura=('#d03a58', 3), acc=[cp('#2a0a14', '#d03a58', 'short')]),
 T('Nữ Hoàng Hồng Máu', 'Crimson Rose Requiem', blade='#ffffff', wfx=('gem', '#ff5a78'), wglow=('#ff5a78', 2), wscale=1.38, baura=('#ff5a78', 5), aura='#ff5a78', hair_hi='#ffe0e8', o=dict(main='#1a0a10', trim='#ff5a78'), acc=[cp('#d03a58', '#ffffff')], gear=[('halo', '#ff5a78')])]
F['esper_child'] = [T('Ngự Lực Nhỏ', 'Telekinesis'),
 T('Cuồng Phong Siêu Năng', 'Cơn Lốc Mảnh Đá', aura='#3ac88a', wglow=('#3ac88a', 1), o=dict(trim='#3ac88a')),
 T('Tai Ương Siêu Năng', 'Cự Thạch Rơi', aura='#5affaa', baura=('#3ac88a', 3), wglow=('#5affaa', 1), acc=[cp('#1c1c24', '#5affaa', 'short')]),
 T('Hạng B Cấp Thiên Tai', 'Thiên Tai Hủy Diệt', aura='#ffffff', baura=('#5affaa', 5), wglow=('#ffffff', 2), hair_hi='#d0ffe8', o=dict(main='#0a1a14', trim='#5affaa'), acc=[cp('#0a1a14', '#5affaa')], gear=[('halo', '#5affaa')])]
F['chainsaw_heart'] = [T('Quỷ Cưa', 'Chainsaw Hack'),
 T('Cưa Hai Tay', 'Đòn Cưa Liên Hoàn', blade='#e0e0e8', wscale=1.1, aura='#d04a3a', o=dict(trim='#d04a3a')),
 T('Chainsaw Man', 'Chainsaw Whip', blade='#ff8a7a', wfx=('spark', '#d04a3a'), wscale=1.22, wwid=1.2, aura='#d04a3a', baura=('#d04a3a', 4), hair='#f0d870', wglow=('#d04a3a', 1), acc=[cp('#1c1c28', '#d04a3a', 'short')]),
 T('Quỷ Cưa Địa Ngục', 'Chainsaw Devil Apocalypse', blade='#ffffff', wfx=('flame', '#ff3a2a'), wglow=('#ff3a2a', 2), wscale=1.42, wwid=1.6, baura=('#ff3a2a', 5), aura='#ff3a2a', hair_hi='#ffe0b0', o=dict(main='#2a0a0a', trim='#ff3a2a'), acc=[cp('#2a0a0a', '#ff3a2a')], gear=[('halo', '#ff3a2a')])]
F['bomb_devil'] = [T('Cô Gái Bom', 'Cú Đấm Nổ'),
 T('Ngòi Nổ', 'Bom Nút Thắt', aura='#d03a58', wglow=('#d03a58', 1), o=dict(trim='#d03a58')),
 T('Quỷ Bom Thức Tỉnh', 'Bom Chuỗi Hủy', aura='#ff5a3a', baura=('#ff5a3a', 3), wglow=('#ff5a3a', 1), acc=[cp('#2a1e3a', '#ff5a3a', 'short')]),
 T('Quỷ Bom Hủy Diệt', 'Bomb Devil · Khủng Bố', aura='#ffd84a', baura=('#ffd84a', 5), wglow=('#ffd84a', 2), hair_hi='#ffe0b0', o=dict(main='#1a0a1a', trim='#ffd84a'), acc=[cp('#3a2a4a', '#ffd84a')], gear=[('halo', '#ff5a3a')])]
F['devil_hunter'] = [T('Đội Trưởng Kỵ Sĩ', 'Chém Ma'),
 T('Ma Lực Xả', 'Dark Cloaked Black Slash', blade='#3a3a4a', wscale=1.1, aura='#5a3ac8', o=dict(trim='#5a3ac8')),
 T('Vô Hiệu Ma Cầu', 'Dimension Slash', blade='#2a1a4a', wfx=('flame', '#8a5aff'), wglow=('#8a5aff', 1), wscale=1.22, wwid=1.3, aura='#8a5aff', baura=('#5a3ac8', 3), acc=[cp('#1c1c24', '#8a5aff', 'short')]),
 T('Đại Chấn Dị Giới', 'Dimension Slash · Hoàn Hảo', blade='#0a0a1a', wfx=('flame', '#c8a0ff'), wglow=('#c8a0ff', 2), wscale=1.4, wwid=1.6, baura=('#8a5aff', 5), aura='#c8a0ff', hair_hi='#e8d8ff', o=dict(main='#14141c', trim='#c8a0ff'), acc=[cp('#14141c', '#c8a0ff')], gear=[('halo', '#8a5aff')])]
F['blue_exorcist'] = [T('Con Của Satan', 'Kurikara Rút Kiếm'),
 T('Hỏa Xanh', 'Lửa Xanh Chém', blade='#5aa8ff', wscale=1.1, aura='#5aa8ff', wfx=('flame', '#5aa8ff'), o=dict(trim='#5aa8ff')),
 T('Hóa Quỷ', 'Satan\'s Flame', blade='#8ac8ff', wfx=('flame', '#7ac8ff'), wglow=('#5aa8ff', 1), wscale=1.22, aura='#7ac8ff', baura=('#5aa8ff', 4), iris='#7ac8ff', acc=[cp('#1c1c24', '#5aa8ff', 'short')]),
 T('Quỷ Vương Xanh', 'Blue Flame Thần', blade='#ffffff', wfx=('flame', '#e8f4ff'), wglow=('#e8f4ff', 2), wscale=1.4, wwid=1.4, baura=('#5aa8ff', 5), aura='#e8f4ff', hair_hi='#e8f4ff', iris='#ffffff', o=dict(main='#14141c', trim='#7ac8ff'), acc=[cp('#1c1c34', '#7ac8ff')], gear=[('halo', '#5aa8ff')])]
F['alchemist_flame'] = [T('Quốc Gia Luyện Kim', 'Flame Alchemy'),
 T('Găng Thạch Đá', 'Hỏa Diễm Tuyến', aura='#ff7a3a', wglow=('#ff7a3a', 1), o=dict(trim='#ff7a3a')),
 T('Hỏa Tường Tinh Thông', 'Hỏa Long Hỏa Cầu', aura='#ff5a2a', baura=('#ff5a2a', 3), wglow=('#ff5a2a', 1), acc=[cp('#2a3a6a', '#ff5a2a', 'short')]),
 T('Đại Tướng Hỏa Diễm', 'Hỏa Diễm Thiên Hạ', aura='#fff0a0', baura=('#ff7a2a', 5), wglow=('#fff0a0', 2), hair_hi='#ffffff', o=dict(main='#1a2a5a', trim='#ffd84a'), acc=[cp('#d03a1a', '#ffd84a')], gear=[('halo', '#ff7a2a')])]
F['stone_scientist'] = [T('Nhà Khoa Học Đá', 'Bản Vẽ Khoa Học'),
 T('Khoa Học Hóa Chiến', 'Pháo Kali', aura='#7ae07a', wglow=('#7ae07a', 1), o=dict(trim='#7ae07a')),
 T('Kỷ Nguyên Máy Móc', 'Điện Phát Tia', aura='#9aff9a', baura=('#6ac05a', 3), wglow=('#9aff9a', 1), acc=[cp('#e0d8b8', '#6ac05a', 'short')]),
 T('Đại Thiên Tài Văn Minh', 'Tiết Kiệm Huyễn Cảnh · Tối Hậu', aura='#ffffff', baura=('#9aff9a', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#f4f4e8', trim='#6ac05a'), acc=[cp('#ffffff', '#6ac05a')], gear=[('halo', '#9aff9a')])]
F['alchemy_princess'] = [T('Công Chúa Nhỏ', 'Kunai Luyện Kim'),
 T('Luyện Đan Thuật', 'Nén Linh Đan', aura='#ff7a9a', wglow=('#ff7a9a', 1), o=dict(trim='#ffd84a')),
 T('Hoa Đan Diệu', 'Hoa Đan Mưa', aura='#ff9ab8', baura=('#ff9ab8', 3), wglow=('#ff9ab8', 1), acc=[cp('#d84a6a', '#ffd84a', 'short')]),
 T('Đan Hoàng Thiên Hạ', 'Vạn Dược Hoàn Hảo', aura='#ffe0a0', baura=('#ffd84a', 5), wglow=('#ffe0a0', 2), hair_hi='#ffffff', o=dict(main='#ffe8f0', trim='#ffd84a'), acc=[cp('#ffd84a', '#d84a6a')], gear=[('halo', '#ffd84a')])]
F['slime_king'] = [T('Slime Mới Sinh', 'Hóa Thân Slime'),
 T('Đại Yêu', 'Hắc Lôi', blade='#aadcf8', wscale=1.1, aura='#8ac8f0', o=dict(trim='#8ac8f0')),
 T('Ma Vương Thức Tỉnh', 'Hắc Viêm', blade='#c0e8ff', wfx=('flame', '#5a3ac8'), wglow=('#8a5aff', 1), wscale=1.22, aura='#8a5aff', baura=('#8a5aff', 3), hair2='#8a5aff', hair2_mode='tips', acc=[cp('#1c1c28', '#8a5aff', 'short')]),
 T('Chân Ma Vương', 'Thiên Lý Nuốt Chửng', blade='#ffffff', wfx=('gem', '#c8a0ff'), wglow=('#c8a0ff', 2), wscale=1.38, wwid=1.4, baura=('#8a5aff', 5), aura='#c8a0ff', hair_hi='#e8d8ff', iris='#ffd84a', o=dict(main='#1a1a28', trim='#c8a0ff'), acc=[cp('#2a1a4a', '#c8a0ff')], gear=[('halo', '#8a5aff'), ('horns', '#2a1a4a')])]
F['shield_hero'] = [T('Khiên Anh Hùng', 'Air Strike Shield'),
 T('Khiên Cứng', 'Shield Prison', aura='#7ab0ff', wglow=('#7ab0ff', 1), o=dict(trim='#7ab0ff')),
 T('Khiên Phẫn Nộ', 'Blood Sacrifice', aura='#ff3a3a', baura=('#ff3a3a', 3), wglow=('#ff3a3a', 1), o=dict(main='#4a1a1a', trim='#ff3a3a'), acc=[('pauldron', '#6a2a2a', '#ff3a3a'), cp('#2a0a0a', '#ff3a3a', 'short')]),
 T('Khiên Thánh Chiến', 'Shield of Rage · Ultimate', aura='#ffffff', baura=('#7ab0ff', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#e8f0ff', trim='#7ab0ff'), acc=[('pauldron', '#e8f0ff', '#7ab0ff'), cp('#e8f0ff', '#7ab0ff')], gear=[('halo', '#7ab0ff')])]
F['spear_hero'] = [T('Thương Anh Hùng', 'Brionac'),
 T('Thương Tổng Hợp', 'Chain Spear', wscale=1.1, blade='#ffe27a', aura='#ffd84a', o=dict(trim='#ffd84a')),
 T('Thương Thần Chiến', 'Meteor Spear', wscale=1.22, blade='#fff0a0', wfx=('spark', '#ffd84a'), wglow=('#ffd84a', 1), aura='#ffd84a', baura=('#ffd84a', 3), acc=[cp('#f0c840', '#ffffff', 'short')]),
 T('Thương Tối Thượng', 'Brionac · Thần Phạt', wscale=1.4, wwid=1.5, blade='#ffffff', wfx=('gem', '#fff0a0'), wglow=('#fff0a0', 2), baura=('#ffd84a', 5), aura='#fff0a0', hair_hi='#ffffff', o=dict(main='#fff0c0', trim='#ffd84a'), acc=[cp('#ffffff', '#ffd84a')], gear=[('halo', '#fff0a0')])]
F['reincarnated_mage'] = [T('Pháp Sư Tái Sinh', 'Stone Cannon'),
 T('Thủy Thánh Cấp', 'Water Blade', wscale=1.1, aura='#5aa8ff', wglow=('#5aa8ff', 1), o=dict(trim='#5aa8ff')),
 T('Ma Thuật Vương', 'Quad Magic Compound', wscale=1.22, aura='#c8a0ff', baura=('#c8a0ff', 3), wglow=('#c8a0ff', 1), acc=[cp('#4a4a8a', '#c8a0ff', 'short')]),
 T('Pháp Thần Dị Giới', 'Hợp Nhất Ngũ Hành', wscale=1.38, aura='#ffffff', baura=('#c8a0ff', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#e8e8f8', trim='#c8a0ff'), acc=[cp('#ffffff', '#c8a0ff')], gear=[('halo', '#c8a0ff')])]
F['shadow_atomic'] = [T('Ẩn Mình Trong Bóng', 'Slime Sword'),
 T('Thích Khách Bóng', 'I Am Atomic Nhỏ', blade='#a8b0f0', wscale=1.1, aura='#6a5ae0', o=dict(trim='#6a5ae0')),
 T('Kẻ Bóng Tối', 'Shadow Eminence', blade='#c8d0ff', wfx=('spark', '#8a7aff'), wglow=('#8a7aff', 1), wscale=1.22, aura='#8a7aff', baura=('#6a5ae0', 3), acc=[cp('#1c1c24', '#8a7aff', 'cape')]),
 T('Nhiếp Chính Bóng', 'I AM ATOMIC', blade='#ffffff', wfx=('bolt', '#e0d8ff'), wglow=('#e0d8ff', 2), wscale=1.38, baura=('#8a7aff', 5), aura='#e0d8ff', hair_hi='#e8e0ff', iris='#c8a0ff', o=dict(main='#0a0a14', trim='#8a7aff'), acc=[cp('#0a0a14', '#8a7aff')], gear=[('halo', '#8a7aff')])]
F['time_leaper'] = [T('Kẻ Tái Sinh', 'Return by Death'),
 T('Lưỡi Hái Tốc Độ', 'Chain Dash', blade='#e0e0e8', wscale=1.1, aura='#8a3ae0', o=dict(trim='#8a3ae0')),
 T('Ma Nữ Đồng Hành', 'Shamak Vô Hình', blade='#d8c0ff', wfx=('spark', '#8a3ae0'), wglow=('#8a3ae0', 1), wscale=1.22, aura='#8a3ae0', baura=('#8a3ae0', 3), acc=[cp('#2a6a4a', '#8a3ae0', 'short')]),
 T('Thần Sống Lại', 'Return by Death · Vô Hạn', blade='#ffffff', wfx=('gem', '#e8d8ff'), wglow=('#e8d8ff', 2), wscale=1.38, baura=('#8a3ae0', 5), aura='#e8d8ff', hair_hi='#e8d8ff', o=dict(main='#1a1a2a', trim='#c890ff'), acc=[cp('#1a1a2a', '#c890ff')], gear=[('halo', '#8a3ae0')])]
F['solo_monarch'] = [T('Thợ Săn Cấp E', 'Dagger Rush'),
 T('Cấp S Thức Tỉnh', 'Shadow Extraction', blade='#a898f0', wscale=1.1, aura='#8a5ae0', o=dict(trim='#8a5ae0')),
 T('Quân Vương Bóng', 'Ruler\'s Authority', blade='#c8b8ff', wfx=('spark', '#a78bff'), wglow=('#a78bff', 1), wscale=1.25, aura='#a78bff', baura=('#8a5ae0', 3), acc=[cp('#262234', '#a78bff', 'cape')], iris='#a78bff'),
 T('Quân Vương Hủy Diệt', 'Monarch of Destruction', blade='#ffffff', wfx=('gem', '#e0d0ff'), wglow=('#e0d0ff', 2), wscale=1.45, wwid=1.6, baura=('#a78bff', 5), aura='#e0d0ff', hair_hi='#e8e0ff', iris='#e0d0ff', o=dict(main='#14101e', trim='#a78bff'), acc=[cp('#2a1a5a', '#e0d0ff')], gear=[('crown', '#a78bff'), ('halo', '#a78bff')])]
F['solo_iron'] = [T('Hiệp Sĩ Máu', 'Chém Kỵ Sĩ'),
 T('Giáp Đỏ Thẫm', 'Đại Kiếm Tru', wscale=1.1, blade='#c0c8d8', aura='#d03a3a', o=dict(trim='#d03a3a')),
 T('Tướng Bóng Tối', 'Shadow Knight Strike', wscale=1.22, blade='#e08a8a', wfx=('flame', '#d03a3a'), wglow=('#d03a3a', 1), aura='#d03a3a', baura=('#d03a3a', 3), acc=[cp('#4a1a1a', '#d03a3a', 'cape')]),
 T('Thần Kỵ Sĩ Máu', 'Bloodbound Execution', wscale=1.4, wwid=1.5, blade='#ffffff', wfx=('flame', '#ff5a5a'), wglow=('#ff5a5a', 2), baura=('#d03a3a', 5), aura='#ff5a5a', o=dict(main='#4a0a0a', trim='#ff5a5a'), acc=[cp('#3a0a0a', '#ff5a5a')], gear=[('halo', '#ff5a5a')])]
F['tower_bam'] = [T('Kẻ Leo Tháp', 'Shinsu Kiếm'),
 T('Thợ Săn Ánh Sáng', 'Lighthouse Tạo Hình', blade='#a8c0f0', wscale=1.1, aura='#7aa8ff', o=dict(trim='#7aa8ff')),
 T('Chủ Thể Sinh Mệnh', 'Thiên Tinh Kiếm', blade='#d8e8ff', wfx=('spark', '#7aa8ff'), wglow=('#7aa8ff', 1), wscale=1.22, aura='#7aa8ff', baura=('#7aa8ff', 3), acc=[cp('#2a3a6a', '#7aa8ff', 'short')]),
 T('Vua Tháp', 'Thần Huyết Chi Tinh', blade='#ffffff', wfx=('gem', '#e8f0ff'), wglow=('#e8f0ff', 2), wscale=1.38, baura=('#7aa8ff', 5), aura='#e8f0ff', hair='#2a2a3a', hair_hi='#e8f0ff', iris='#ffd84a', o=dict(main='#14203a', trim='#e8f0ff'), acc=[cp('#e8f0ff', '#2a3a6a')], gear=[('halo', '#7aa8ff')])]
F['tower_khun'] = [T('Kẻ Mưu Lược', 'Giáo Băng Đơn'),
 T('Thương Băng', 'Mưa Giáo', wscale=1.1, blade='#a8d8ff', aura='#7ad8ff', o=dict(trim='#7ad8ff')),
 T('Đại Phù Thủy', 'Giáo Thủy Tinh', wscale=1.22, blade='#d0f0ff', wfx=('spark', '#7ad8ff'), wglow=('#7ad8ff', 1), aura='#7ad8ff', baura=('#7ad8ff', 3), acc=[cp('#2a4a8a', '#7ad8ff', 'short')]),
 T('Bậc Thầy Băng Vương', 'Giáo Sao Băng', wscale=1.4, wwid=1.4, blade='#ffffff', wfx=('gem', '#e8f8ff'), wglow=('#e8f8ff', 2), baura=('#7ad8ff', 5), aura='#e8f8ff', hair_hi='#ffffff', o=dict(main='#1a3a7a', trim='#e8f8ff'), acc=[cp('#e8f8ff', '#2a4a8a')], gear=[('halo', '#7ad8ff')])]
F['tower_rak'] = [T('Chiến Binh Sét', 'Giáo Cuồng Nộ'),
 T('Sát Thần Sấm', 'Lôi Mâu', wscale=1.1, blade='#ffe84a', aura='#ffe84a', o=dict(trim='#ffe84a')),
 T('Lôi Thần Chiến Giáp', 'Thương Sấm Chấn', wscale=1.22, blade='#fff8a0', wfx=('bolt', '#ffe84a'), wglow=('#ffe84a', 1), aura='#ffe84a', baura=('#ffe84a', 3), acc=[cp('#2a2a34', '#ffe84a', 'short')]),
 T('Thần Sấm Vĩnh Hằng', 'Thiên Lôi Phạt', wscale=1.4, wwid=1.5, blade='#ffffff', wfx=('bolt', '#ffffff'), wglow=('#fff8a0', 2), baura=('#ffe84a', 5), aura='#fff8a0', hair_hi='#ffffff', o=dict(main='#3a3a4a', trim='#fff8a0'), acc=[cp('#fff8a0', '#2a2a34')], gear=[('halo', '#ffe84a')])]
F['murim_reborn'] = [T('Kiếm Khách Tái Sinh', 'Thanh Phong Kiếm'),
 T('Nhất Lưu Cao Thủ', 'Phong Tuyết Trảm', blade='#d8e8ff', wscale=1.1, aura='#f472b6', o=dict(trim='#f472b6')),
 T('Hoa Cảnh Cao Thủ', 'Mai Hoa Vạn Điểm', blade='#ffe0f0', wfx=('spark', '#f472b6'), wglow=('#f472b6', 1), wscale=1.22, aura='#f472b6', baura=('#f472b6', 3), acc=[cp('#2a2a34', '#f472b6', 'short')]),
 T('Hóa Cảnh Tuyệt Đỉnh', 'Mai Hoa Thiên Hạ', blade='#ffffff', wfx=('gem', '#ffd0e8'), wglow=('#ffd0e8', 2), wscale=1.38, baura=('#f472b6', 5), aura='#ffd0e8', hair_hi='#ffffff', o=dict(main='#f8f4f8', trim='#f472b6'), acc=[cp('#ffffff', '#f472b6')], gear=[('halo', '#ffd0e8')])]
F['mount_hua'] = [T('Kiếm Thánh Hoa Sơn', 'Mai Hoa Kiếm'),
 T('Mai Hoa Nhập Hồn', 'Mai Hoa Vân Tán', blade='#f9a8d4', wscale=1.1, aura='#f9a8d4', o=dict(trim='#f9a8d4')),
 T('Kiếm Ma Tái Sinh', 'Hai Mươi Bốn Mai Hoa', blade='#ffd0e8', wfx=('spark', '#f9a8d4'), wglow=('#f9a8d4', 1), wscale=1.22, aura='#f9a8d4', baura=('#f9a8d4', 3), hair2='#f9a8d4', hair2_mode='tips', acc=[cp('#f4f0f0', '#f9a8d4', 'short')]),
 T('Hoa Sơn Đệ Nhất Kiếm', 'Mai Hoa Thiên Địa Khai', blade='#ffffff', wfx=('gem', '#ffe0f0'), wglow=('#ffe0f0', 2), wscale=1.4, wwid=1.3, baura=('#f9a8d4', 5), aura='#ffe0f0', hair_hi='#ffffff', o=dict(main='#ffffff', trim='#f9a8d4'), acc=[cp('#f9a8d4', '#ffffff')], gear=[('halo', '#ffe0f0')])]
F['nano_demon'] = [T('Ma Giáo Công Tử', 'Nano Kiếm Khí'),
 T('Thiên Ma Công', 'Ma Kiếm Hoa', wscale=1.1, blade='#8aeaff', aura='#22d3ee', o=dict(trim='#22d3ee')),
 T('Ma Giáo Lục Thân', 'Nano Thiên Ma', wscale=1.22, blade='#b8f4ff', wfx=('bolt', '#c084fc'), wglow=('#c084fc', 1), aura='#c084fc', baura=('#22d3ee', 3), acc=[cp('#1c1c24', '#c084fc', 'short')]),
 T('Thiên Ma Chí Tôn', 'Thiên Ma Diệt Thế', wscale=1.4, blade='#ffffff', wfx=('gem', '#e0c0ff'), wglow=('#e0c0ff', 2), baura=('#c084fc', 5), aura='#e0c0ff', hair_hi='#e8d8ff', o=dict(main='#0a0a14', trim='#e0c0ff'), acc=[cp('#1c1c24', '#e0c0ff')], gear=[('halo', '#c084fc')])]
F['murim_log'] = [T('Quyền Vương Hoang Dã', 'Bách Liệt Quyền'),
 T('Thiên Quyền Bạo Phát', 'Bắc Đẩu Thần Quyền', aura='#ef4444', wglow=('#ef4444', 1), o=dict(trim='#ef4444')),
 T('Kẻ Mang Tử Huyệt', 'Thiên Phá Hoạt Hồn', aura='#ff6a3a', baura=('#ef4444', 3), wglow=('#ff6a3a', 1), acc=[cp('#2a0a0a', '#ef4444', 'short')]),
 T('Cứu Thế Chủ Quyền', 'Bắc Đẩu Ngưu Thần Quyền', aura='#fff0a0', baura=('#facc15', 5), wglow=('#fff0a0', 2), hair_hi='#ffe0a0', o=dict(main='#1a0a0a', trim='#facc15'), acc=[cp('#ef4444', '#facc15')], gear=[('halo', '#facc15')])]
F['reader_omniscient'] = [T('Độc Giả Duy Nhất', 'Fourth Wall'),
 T('Kẻ Giữ Kịch Bản', 'Biến Hóa Truyện', aura='#a78bfa', wglow=('#a78bfa', 1), o=dict(trim='#a78bfa')),
 T('Vua Không Ngai', 'Kịch Bản Thứ Ba', aura='#c8b0ff', baura=('#a78bfa', 3), wglow=('#c8b0ff', 1), acc=[cp('#2a3a5a', '#c8b0ff', 'short')]),
 T('Biên Kịch Vô Tận', 'Hồi Kết Của Thế Giới', aura='#ffffff', baura=('#c8b0ff', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#1a1a3a', trim='#c8b0ff'), acc=[cp('#f8f8ff', '#a78bfa')], gear=[('halo', '#c8b0ff')])]
F['constellation_writer'] = [T('Tác Giả Hạng Sao', 'Star Stream'),
 T('Sao Trời Thức Tỉnh', 'Meteor Verse', aura='#facc15', wglow=('#facc15', 1), o=dict(trim='#facc15')),
 T('Tinh Tú Nhân Gian', 'Constellation Trọng Lực', aura='#ffe27a', baura=('#facc15', 3), wglow=('#ffe27a', 1), acc=[cp('#1c1c28', '#ffe27a', 'short')]),
 T('Tinh Vương Trên Cao', 'Big Bang Story', aura='#fff4c0', baura=('#ffe27a', 5), wglow=('#fff4c0', 2), hair_hi='#fff8d0', o=dict(main='#14141e', trim='#ffe27a'), acc=[cp('#312e81', '#ffe27a')], gear=[('halo', '#ffe27a')])]
F['returner_magic'] = [T('Pháp Sư Hồi Quy', 'Reverse Magic'),
 T('Ma Pháp Đảo Nghịch', 'Mana Reverse', wscale=1.1, aura='#a78bfa', wglow=('#a78bfa', 1), o=dict(trim='#a78bfa')),
 T('Đại Pháp Sư Vòng Chín', 'Nine Circle Burst', wscale=1.3, aura='#67e8f9', baura=('#67e8f9', 5), wglow=('#67e8f9', 1), iris='#67e8f9', hair2='#67e8f9', hair2_mode='tips', o=dict(main='#3a3a7a', trim='#67e8f9'), acc=[cp('#2a2a4a', '#67e8f9', 'short'), ('pauldron', '#a78bfa', '#67e8f9')]),
 T('Pháp Thần Hồi Quy', 'Origin Magic · Tận Cùng', wscale=1.4, aura='#ffffff', baura=('#67e8f9', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#14142a', trim='#67e8f9'), acc=[cp('#e8f4ff', '#a78bfa')], gear=[('halo', '#67e8f9')])]
F['greatest_builder'] = [T('Thiên Tài Capsule', 'Dragon Radar'),
 T('Phi Công Máy Bay', 'Tia Laser Capsule', wscale=1.1, aura='#38bdf8', wglow=('#38bdf8', 1), o=dict(trim='#38bdf8')),
 T('Nữ Hoàng Công Nghệ', 'Pháo Plasma Corp', wscale=1.22, aura='#7ad8ff', baura=('#38bdf8', 3), wglow=('#7ad8ff', 1), acc=[cp('#f08aa8', '#38bdf8', 'short')]),
 T('Chủ Tịch Vũ Trụ', 'Siêu Máy Thời Gian', wscale=1.38, aura='#ffffff', baura=('#7ad8ff', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#f4f8ff', trim='#f472b6'), acc=[cp('#ffffff', '#38bdf8')], gear=[('halo', '#7ad8ff')])]
F['noble_vampire'] = [T('Quý Tộc Ngủ Say', 'Blood Field'),
 T('Huyết Tộc Thức Tỉnh', 'Blood Weapon', aura='#ef4444', wglow=('#ef4444', 1), o=dict(trim='#ef4444')),
 T('Quý Tộc Vĩ Đại', 'Soul Weapon', aura='#ff3a3a', baura=('#ef4444', 4), wglow=('#ff3a3a', 1), iris='#ff3a3a', acc=[cp('#1c0a10', '#ef4444', 'cape')]),
 T('Ma Vương Quý Tộc', 'Blood Field · Hóa Thân Tối Hậu', aura='#ffffff', baura=('#ff3a3a', 5), wglow=('#ffffff', 2), hair_hi='#ffe0e0', iris='#ff2a2a', o=dict(main='#14141c', trim='#ff3a3a'), acc=[cp('#ef4444', '#14141c')], gear=[('halo', '#ff3a3a')])]
F['unordinary_ace'] = [T('Học Sinh Bình Thường', 'Copy Aura'),
 T('Aura Sao Chép', 'Mimic Strike', aura='#c084fc', wglow=('#c084fc', 1), o=dict(trim='#facc15')),
 T('Vua Aura', 'Aura Prism', aura='#e0b0ff', baura=('#c084fc', 3), wglow=('#e0b0ff', 1), acc=[cp('#2a3a5a', '#facc15', 'short')]),
 T('Thần Aura', 'Aura Tối Hậu', aura='#ffffff', baura=('#e0b0ff', 5), wglow=('#ffffff', 2), hair_hi='#ffffff', o=dict(main='#1a1a3a', trim='#facc15'), acc=[cp('#ffffff', '#c084fc')], gear=[('halo', '#e0b0ff')])]
F['levelling_farmer'] = [T('Thợ Săn Trẻ', 'Jajanken Choki'),
 T('Nen Tăng Cường', 'Jajanken Paa', aura='#22c55e', wglow=('#22c55e', 1), o=dict(trim='#fbbf24')),
 T('Nen Cam Kết', 'Rock · Gon Đấm Đá', aura='#7affaa', baura=('#22c55e', 4), wglow=('#7affaa', 1), hair='#e8e8f0', style='mane', acc=[cp('#2a8a4a', '#fbbf24', 'short')]),
 T('Gon Trưởng Thành', 'Jajanken · Rock Tối Hậu', aura='#ffffff', baura=('#e8e8f0', 5), wglow=('#ffffff', 2), hair='#f4f4ff', hair_hi='#ffffff', style='mane', iris='#ffd84a', o=dict(main='#e8f4e8', trim='#fbbf24'), acc=[cp('#f4f4ff', '#22c55e')], gear=[('halo', '#e8f4ff')])]
