"""Per-hero form ladders. F[id] = [(name, signature move, overrides)] for forms I..IV (form I overrides ignored = base look).
Override keys: hair hair_hi hair2 hair2_mode style iris aura | blade hilt wkind wscale wwid wfx=(flame|bolt|gem|spark,col) wglow=(col,px) baura=(col,px) | o=outfit merge | acc/gear=list (same-name replaces) | acc_rm/gear_rm"""
def cp(c, t, k='cape'): return ('cape', c, t, k)
F = {}
F['azure_blade'] = [('Kiếm Sĩ Đơn Độc', 'Vorpal Strike', {}),
 ('Nhị Đao Lưu', 'Starburst Stream', dict(blade='#3a3a4a', wscale=1.1, aura='#7aa8ff', o=dict(trim='#5a6a9a'), acc=[('bracer', '#3a3a4a')])),
 ('Hắc Kiếm Sĩ', 'Dual Eclipse', dict(blade='#dff4ff', wscale=1.2, wfx=('spark', '#7ae0ff'), wglow=('#7ae0ff', 1), aura='#7ae0ff', iris='#7ae0ff', acc=[cp('#1c1c24', '#7ae0ff')])),
 ('Thánh Kiếm Sĩ', 'The Eclipse', dict(blade='#ffffff', hilt='#e8d070', wscale=1.35, wwid=1.3, wfx=('gem', '#ffe27a'), wglow=('#ffe27a', 2), aura='#ffe27a', baura=('#ffe27a', 5), hair_hi='#ffffff', o=dict(main='#2a2a34', trim='#f0d060'), acc=[cp('#f4f4fa', '#f0d060'), ('pauldron', '#f0d060')], gear=[('halo', '#ffe27a')]))]
F['crimson_moon'] = [('Thần Nhạc Công', 'Âm Hưởng Tráng Kiện', {}),
 ('Phá Giáp Âm', 'Lục Phách', dict(blade='#c0c8d8', wscale=1.1, o=dict(trim='#d03a58'), aura='#d03a58', acc=[('gauntlet', '#d0a040')])),
 ('Hoa Lệ Âm Phù', 'Địa Hỏa Liên Hoàn', dict(blade='#ff8a4a', wfx=('flame', '#ff5a2a'), wglow=('#ff5a2a', 1), wscale=1.2, aura='#ff5a2a', hair2='#d03a58', hair2_mode='tips', acc=[('pauldron', '#d0a040', '#ff5a2a')])),
 ('Hoa Lệ Cực Hạn', 'Hoa Lệ Tam Giai', dict(blade='#ffe27a', wfx=('flame', '#ff9a3a'), wglow=('#ffd84a', 2), wscale=1.35, wwid=1.3, baura=('#ff5a2a', 5), aura='#ffd84a', hair_hi='#ffffff', o=dict(main='#6a1a2a', trim='#f0d060'), acc=[cp('#d03a58', '#f0d060', 'short')], gear=[('halo', '#ffd84a')]))]
F['flame_brawler'] = [('Hỏa Quyền', 'Hiken', {}),
 ('Liệt Hỏa', 'Hỏa Quyền Liên Hoàn', dict(wglow=('#ff8a2a', 1), aura='#ff8a2a', o=dict(trim='#ff8a2a'), acc=[('bracer', '#c24a1a')])),
 ('Hỏa Quyền Vương', 'Đại Viêm Giới: Viêm Đế', dict(wglow=('#ff5a1a', 1), aura='#ff5a1a', baura=('#ff7a2a', 3), hair2='#ff7a2a', hair2_mode='tips', acc=[('collar_fur', '#f4f0e8')])),
 ('Hỏa Thần Whitebeard', 'Hồng Hạc Đại Viêm', dict(wglow=('#ffd84a', 2), baura=('#ff7a2a', 5), aura='#ffd84a', hair_hi='#ff9a3a', o=dict(main='#c0301a', trim='#ffd84a'), acc=[cp('#f4f0e8', '#d03a1a')], gear=[('halo', '#ff7a2a')]))]
F['steel_vanguard'] = [('Kiếm Sĩ Đen', 'Dragon Slayer', {}),
 ('Giáp Hầu', 'Phá Núi Chém', dict(blade='#c0c8d8', wscale=1.1, o=dict(trim='#6a6a7a'), acc=[('pauldron', '#7a7a8a', '#3a3a4a')])),
 ('Berserk', 'Cuồng Chiến Giáp Kiếm', dict(blade='#d04a3a', wfx=('spark', '#ff5a3a'), wglow=('#d03a3a', 1), wscale=1.22, wwid=1.2, aura='#d03a3a', o=dict(main='#4a1a1a', trim='#d03a3a'), iris='#d03a3a', gear=[('helm', '#5a5a6a', '#d03a3a', False)])),
 ('Hắc Giáp Cuồng Chiến', 'Hoàng Hôn Diệt Long', dict(blade='#ff6a3a', hilt='#2a1a1a', wfx=('flame', '#ff3a2a'), wglow=('#ff3a2a', 2), wscale=1.4, wwid=1.5, baura=('#d03a3a', 5), aura='#ff3a2a', hair_hi='#ffffff', o=dict(main='#2a1218', trim='#d03a3a'), acc=[cp('#2a0a12', '#d03a3a'), ('pauldron', '#3a3a4a', '#d03a3a')]))]
F['lunar_samurai'] = [('Thượng Huyền Nhất', 'Nguyệt Hô', {}),
 ('Nguyệt Hô Cấp Hai', 'Nguyệt Luân Triền', dict(blade='#c0b0f0', wscale=1.1, aura='#8a5ae0', o=dict(trim='#8a5ae0'), acc=[('bracer', '#5a3a8a')])),
 ('Lục Mắt Quỷ', 'Nguyệt Hồ Thiên Biến', dict(blade='#e0d0ff', wfx=('spark', '#b890ff'), wglow=('#b890ff', 1), wscale=1.2, iris='#e04a58', aura='#b890ff', hair2='#8a5ae0', hair2_mode='tips', acc=[cp('#2a1a4a', '#b890ff', 'short')])),
 ('Nguyệt Quỷ Tối Thượng', 'Nguyệt Thần Tuyệt Diệt', dict(blade='#ffffff', wfx=('gem', '#e04a58'), wglow=('#e0c0ff', 2), wscale=1.35, wwid=1.3, iris='#ff3a58', baura=('#8a5ae0', 5), aura='#e0c0ff', hair_hi='#ffffff', o=dict(main='#2a1a4a', trim='#e0c0ff'), acc=[cp('#1a0a2a', '#e0c0ff')], gear=[('halo', '#e0c0ff')]))]
F['solar_flux'] = [('Sư Tử Tội Lỗi', 'Cruel Sun', {}),
 ('Chính Ngọ', 'Cruel Sun · Hà Quang', dict(wglow=('#ffd84a', 1), aura='#ffd84a', blade='#ffe27a', wscale=1.12, o=dict(trim='#ffd84a'))),
 ('Mặt Trời Rực Rỡ', 'Sunshine', dict(blade='#fff0a0', wfx=('flame', '#ffb02a'), wglow=('#ffb02a', 1), wscale=1.25, wwid=1.3, aura='#ffb02a', hair='#f0d070', hair_hi='#fff4c0', o=dict(main='#c04a1a', trim='#ffd84a'), acc=[('shoulder_fur', '#f0d070')])),
 ('Thái Dương Cực Hạn', 'The One', dict(blade='#ffffff', wfx=('flame', '#fff0a0'), wglow=('#fff0a0', 2), wscale=1.45, wwid=1.6, baura=('#ffb02a', 5), aura='#fff0a0', hair_hi='#ffffff', o=dict(main='#a02a1a', trim='#fff0a0'), acc=[cp('#ffb02a', '#fff0a0')], gear=[('halo', '#fff0a0')]))]
F['emerald_saber'] = [('Phong Trụ', 'Phong Chi Hô Hấp', {}),
 ('Phong Trụ Chiến', 'Phong Xuy Tuyết', dict(blade='#7ad88a', wscale=1.1, aura='#7ad88a', o=dict(trim='#7ad88a'))),
 ('Ác Phong Cuồng Trảm', 'Kim Đao Phong Bạo', dict(blade='#c8f8d0', wfx=('spark', '#a0f0b0'), wglow=('#7ad88a', 1), wscale=1.2, aura='#a0f0b0', hair2='#7ad88a', hair2_mode='tips', acc=[cp('#2a3a2a', '#7ad88a', 'short')])),
 ('Phong Bạo Đại Hồng', 'Phong Chi Cực', dict(blade='#ffffff', wfx=('bolt', '#c8ffd8'), wglow=('#c8ffd8', 2), wscale=1.35, wwid=1.3, baura=('#7ad88a', 5), aura='#c8ffd8', hair_hi='#ffffff', o=dict(trim='#c8ffd8'), acc=[cp('#1c3a2a', '#c8ffd8')], gear=[('halo', '#c8ffd8')]))]
F['thunder_ronin'] = [('Kẻ Ngủ Gật', 'Sấm Chi Hô Hấp', {}),
 ('Lôi Chớp', 'Lôi Hô Nhất Thức · Tích Lịch', dict(blade='#ffe84a', wscale=1.1, aura='#ffe84a', o=dict(trim='#ffe84a'))),
 ('Lôi Tốc', 'Lôi Hô Lục Liên', dict(blade='#fff8a0', wfx=('bolt', '#ffe84a'), wglow=('#ffe84a', 1), wscale=1.2, aura='#ffe84a', hair2='#ffffff', hair2_mode='tips', acc=[cp('#f0c030', '#ffffff', 'short')])),
 ('Lôi Thần', 'Lôi Hô Thất Thức · Hỏa Lôi Thần', dict(blade='#ffffff', wfx=('bolt', '#fff8a0'), wglow=('#fff8a0', 2), wscale=1.4, wwid=1.3, baura=('#ffe84a', 5), aura='#fff8a0', hair='#fff06a', hair_hi='#ffffff', iris='#fff8a0', o=dict(main='#fff0a0', trim='#ffffff'), acc=[cp('#ffe84a', '#ffffff')], gear=[('halo', '#fff8a0')]))]
F['void_reaper'] = [('Thợ Săn Hồn', 'Soul Resonance', {}),
 ('Hồn Cộng Hưởng', 'Witch Hunter', dict(blade='#e8e0f0', wscale=1.1, aura='#a85ae0', o=dict(trim='#a85ae0'), acc=[('bracer', '#a85ae0')])),
 ('Sát Quỷ Kiếm', 'Soul Menace', dict(blade='#e0c0ff', wfx=('spark', '#c890ff'), wglow=('#c890ff', 1), wscale=1.22, wwid=1.2, aura='#c890ff', hair2='#a85ae0', hair2_mode='tips', acc=[cp('#2a1a3a', '#c890ff', 'short')])),
 ('Tử Thần Hồn Liêm', 'Death Scythe: Hồn Thần', dict(blade='#ffffff', wfx=('gem', '#f0b0ff'), wglow=('#f0b0ff', 2), wscale=1.4, wwid=1.4, baura=('#a85ae0', 5), aura='#f0b0ff', hair_hi='#ffffff', o=dict(main='#1a0a2a', trim='#f0b0ff'), acc=[cp('#2a0a3a', '#f0b0ff')], gear=[('halo', '#f0b0ff')]))]
F['aurora_valkyrie'] = [('Kiếm Sĩ Chớp', 'Linear', {}),
 ('Mũi Kiếm Sao', 'Flashing Penetrator', dict(blade='#ffffff', wscale=1.12, aura='#ffd0a0', o=dict(trim='#d9772b'), acc=[('bracer', '#d9772b')])),
 ('Nữ Thần Titania', 'Mother\'s Rosario', dict(blade='#ffe0c0', wfx=('spark', '#ffd0a0'), wglow=('#ffd0a0', 1), wscale=1.25, aura='#ffd0a0', hair='#e8a050', hair2='#ffd9b0', hair2_mode='tips', o=dict(main='#f8f4ff', trim='#d9a050'), acc=[cp('#f4f1f6', '#d9a050', 'short')])),
 ('Thánh Mẫu Stacia', 'Ánh Sáng Rosario 11 Đòn', dict(blade='#ffffff', wfx=('gem', '#ffe27a'), wglow=('#ffe27a', 2), wscale=1.4, wwid=1.3, baura=('#ffe27a', 5), aura='#ffe27a', hair='#ffd098', hair_hi='#ffffff', o=dict(main='#ffffff', trim='#f0d060'), acc=[cp('#ffffff', '#f0d060'), ('wing_back', '#ffffff')], gear=[('halo', '#ffe27a')]))]
F['spiral_ninja'] = [('Hokage Đệ Tứ', 'Hiraishin', {}),
 ('Chớp Vàng', 'Rasengan', dict(blade='#c8d8e8', aura='#7ac8ff', wscale=1.1, o=dict(trim='#7ac8ff'))),
 ('Tia Chớp Vàng', 'Hiraishin · Nhị Thức', dict(blade='#e8f4ff', wfx=('bolt', '#7ac8ff'), wglow=('#7ac8ff', 1), wscale=1.2, aura='#7ac8ff', cape=None, acc=[cp('#f4f0ea', '#d03a2a')], hair2='#7ac8ff', hair2_mode='tips')),
 ('Hokage Thần Tốc', 'Thần Tốc Đại Rasengan', dict(blade='#ffffff', wfx=('bolt', '#ffffff'), wglow=('#fff0a0', 2), wscale=1.3, wwid=1.3, baura=('#ffe84a', 5), aura='#fff0a0', hair_hi='#ffffff', o=dict(main='#f4f0ea', trim='#ffd84a'), acc=[cp('#ffffff', '#d03a2a')], gear=[('halo', '#fff0a0')]))]
F['ki_master'] = [('Vương Tử Saiyan', 'Galick Gun', {}),
 ('Siêu Saiyan', 'Final Flash', dict(hair='#ffe34a', hair_hi='#fff8b0', aura='#ffe34a', baura=('#ffe34a', 3), iris='#3ac8a8', wglow=('#ffe34a', 1))),
 ('Siêu Saiyan Hậu Kỳ', 'Big Bang Attack', dict(hair='#ffe34a', hair_hi='#ffffff', aura='#ffd02a', baura=('#ffd02a', 4), iris='#3ac8a8', style='wild', wglow=('#fff0a0', 2), o=dict(trim='#ffd02a'), acc=[('pauldron', '#e8e0c0', '#ffd02a')])),
 ('Siêu Saiyan Blue Tiến Hóa', 'Final Explosion', dict(hair='#2a9aff', hair_hi='#bfe8ff', aura='#58c8ff', baura=('#58c8ff', 5), iris='#58c8ff', wglow=('#bfe8ff', 2), o=dict(main='#1a3aa8', trim='#bfe8ff'), acc=[cp('#2a5ae0', '#bfe8ff', 'short')], gear=[('halo', '#58c8ff')]))]
F['water_breather'] = [('Thủy Trụ', 'Thủy Chi Hô Hấp', {}),
 ('Thủy Trụ Chiến', 'Thủy Nhị Thức · Thủy Xa', dict(blade='#5aa8e8', wscale=1.1, aura='#5aa8e8', o=dict(trim='#5aa8e8'))),
 ('Thủy Lưu Kiên', 'Thủy Thập Thức · Sinh Sinh Lưu Chuyển', dict(blade='#a8e0ff', wfx=('spark', '#7ac8ff'), wglow=('#7ac8ff', 1), wscale=1.2, aura='#7ac8ff', hair2='#3a8ac8', hair2_mode='tips', acc=[cp('#2a4a8a', '#7ac8ff', 'short')])),
 ('Thủy Thần Dấu Ấn', 'Thủy Thập Nhất Thức · Tĩnh Lặng', dict(blade='#ffffff', wfx=('spark', '#ffffff'), wglow=('#bfe8ff', 2), wscale=1.35, wwid=1.3, baura=('#58a8ff', 5), aura='#bfe8ff', hair_hi='#ffffff', o=dict(trim='#bfe8ff'), acc=[cp('#f4f8ff', '#3a8ac8')], gear=[('halo', '#bfe8ff')]))]
F['three_sword'] = [('Thợ Săn Hải Tặc', 'Santoryu · Oni Giri', dict(wkind='katana')),
 ('Tam Kiếm Lưu', 'Santoryu · Tora Gari', dict(wkind='triple', blade='#dfe3ee', wscale=1.05, aura='#3ac870', o=dict(trim='#3ac870'), acc=[('bracer', '#3a3a3a')], gear=[('headband', '#1c1c24')])),
 ('Tam Kiếm Hắc Đao', 'Asura · Ichibugin', dict(wkind='triple', blade='#c0c0e0', wfx=('spark', '#5a3a8a'), wglow=('#7a3ac8', 1), wscale=1.2, aura='#7a3ac8', iris='#e04a3a', acc=[('stole', '#3ac870'), ('pendant', '#d0a040')], o=dict(main='#e8e4d8', trim='#3ac870'))),
 ('Đại Kiếm Hào Asura', 'Santoryu Ōgi · Sanzen Sekai', dict(wkind='triple', blade='#ffffff', wfx=('flame', '#3ac870'), wglow=('#3a2a5a', 2), wscale=1.4, wwid=1.4, baura=('#5a3ac8', 5), aura='#7a3ac8', iris='#ff3a3a', hair_hi='#8af0a0', o=dict(main='#1a1a2a', trim='#3ac870'), acc=[cp('#1a1a2a', '#3ac870'), ('shoulder_fur', '#f4f0e8')]))]
F['sky_scout'] = [('Binh Sĩ Mạnh Nhất', 'Xoáy Lốc ODM', {}),
 ('Đội Trưởng Trinh Sát', 'Xoáy Kiếm 360', dict(blade='#f0f4ff', wscale=1.1, aura='#a8c0e8', o=dict(trim='#a8c0e8'))),
 ('Ackerman Thức Tỉnh', 'Vô Thanh Thần Tốc', dict(blade='#e0ecff', wfx=('spark', '#a8d0ff'), wglow=('#a8d0ff', 1), wscale=1.2, aura='#a8d0ff', iris='#a8d0ff', acc=[cp('#1a3a2a', '#a8d0ff')], hair2='#a8d0ff', hair2_mode='tips')),
 ('Ackerman Tối Thượng', 'Thiên Kiếm Xoáy', dict(blade='#ffffff', wfx=('bolt', '#e8f4ff'), wglow=('#e8f4ff', 2), wscale=1.35, wwid=1.3, baura=('#a8d0ff', 5), aura='#e8f4ff', hair_hi='#ffffff', o=dict(main='#2a2a34', trim='#e8f4ff'), acc=[cp('#f4f8ff', '#3a5a8a')], gear=[('halo', '#e8f4ff')]))]
