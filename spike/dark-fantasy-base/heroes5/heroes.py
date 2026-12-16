from engine import *

def R(c, **k): return make_ramp(c, **k)

# ============================================================== 1. LUFFY — straw hat, messy hair, grin
def luffy_outfit(b):
    vest = R('#c94658'); shorts = R('#5d80c4'); sash = R('#ecc866'); sandal = R('#9a7050')
    hips = b.M & ((b.T(83, 92)) | b.legs(84, 103))
    ls = [paint(hips, shorts, hi_band=1, sh_band=2)]
    sc = blank(); px(sc, hexc('#a94a62'), [(61, 66), (62, 67), (63, 68), (64, 69), (65, 70), (65, 66), (64, 67), (62, 69), (61, 70)]); ls.append(Image.fromarray(sc))
    ls += [paint(b.T(58, 80) & ~b.opening(), vest), paint(b.T(79, 83), sash, strength=.5), paint(b.feet(), sandal, hi_band=1, sh_band=1)]
    return over(*ls)
def luffy_hair_front(b):
    h = b.head & (Y >= 24) & (Y <= 46) & ((Y <= 33) | (np.abs(X - CX) >= 16.5))
    for x0, x1, d in [(49, 51, 4), (52, 54, 2), (56, 58, 3), (60, 62, 5), (64, 66, 2), (68, 70, 4), (72, 74, 3)]: h |= b.head & (X >= x0) & (X <= x1) & (Y > 33) & (Y <= 33 + d)
    h |= b.head & (Y >= 33) & (Y <= 44) & ((X <= 47) | (X >= 78))
    return paint(h & b.head, R('#3a3250', hi='#6a5a88'), hi_band=1, sh_band=1)
def luffy_hat(b):
    hc = ell(CX, 17.5, 14.5, 10.5) & (Y <= 24); hb = ell(CX, 26.5, 27, 5.2); band = hc & (Y >= 19) & (Y <= 23)
    hat = R('#e8c46a', hi='#fbe6a0', outline='#4e3820')
    return over(paint(hb, hat, strength=.8), paint(hc & ~band, hat), paint(band, R('#c9404f'), hi_band=1, sh_band=1))
LUFFY = dict(name='Luffy', sex='male', eyes=dict(style='dot', iris='#2a1e34', shade='#2a1e34', glow='#ffd36a'), brow='#2a1e34',
    cheek=[dict(color='#b9566a', pts=[(55, 45), (56, 46), (57, 46), (58, 47)])],     # scar under the left eye
    expr_over={'happy': ('happy', 'up', 'laugh', ('blush',)), 'calm': ('open', 'flat', 'grin', ())},
    outfit=luffy_outfit, hair_front=luffy_hair_front, headgear=luffy_hat)

# ============================================================== 2. NARUTO — spiky blond, forehead protector, whiskers
def naruto_outfit(b):
    jacket = R('#f08a2c', hi='#ffbd62'); pants = R('#f08a2c'); black = R('#2e3a6a', outline='#161c38'); wrap = R('#f4f0ea'); sandal = R('#2e3a6a', outline='#161c38')
    ls = [paint(b.legs(84, 104) | b.T(84, 92), pants, hi_band=1, sh_band=2), paint(b.legs(105, 113), wrap, hi_band=1, sh_band=1),
          paint(b.feet(), sandal, hi_band=1, sh_band=1)]
    top = b.T(58, 82) & ~b.opening(61, .1, 1, 2)
    ls += [paint(top, jacket), paint(b.sleeves(80), jacket, hi_band=1, sh_band=1)]
    ls.append(paint(b.M & (Y >= 58) & (Y <= 63) & (np.abs(X - 63) > 3) & b.torso_poly, black, hi_band=1, sh_band=1))        # dark collar / shoulders
    ls.append(paint(b.arms(76, 84) & (Y >= 77), wrap, hi_band=1, sh_band=1))                                               # hand wraps
    a = blank(); px(a, hexc('#f4f0ea'), hl(55, 71, 83)); px(a, hexc('#1c2650'), hl(55, 71, 84))
    ls.append(Image.fromarray(a))
    return over(*ls)
def naruto_hair_back(b):
    return paint(spike(44, 40, 46, 30, 41, 38) | spike(81, 40, 79, 30, 84, 38), R('#f7d447', hi='#fff2a0'), hi_band=1, sh_band=1)
def naruto_hair_front(b):
    hair = R('#f7d447', hi='#fff2a0', outline='#7a5a10')
    cap = b.head & (Y <= 29) | (ell(CX, 28, 18.5, 9) & (Y <= 30))
    spikes = (spike(47, 25, 53, 22, 43, 11) | spike(52, 22, 59, 20, 52, 8) | spike(58, 21, 67, 21, 63, 6) | spike(66, 20, 73, 22, 73, 8) | spike(72, 23, 79, 26, 84, 13)
              | spike(45, 34, 47, 26, 39, 31) | spike(80, 34, 78, 26, 86, 31) | spike(44, 42, 46, 33, 38, 42) | spike(81, 42, 79, 33, 87, 42))
    bangs = spike(46, 33, 52, 33, 49, 39) | spike(74, 33, 79, 33, 77, 39) | spike(50, 33, 54, 33, 53, 37) | spike(71, 33, 75, 33, 72, 37)
    return paint((cap | spikes | bangs), hair, hi_band=1, sh_band=1)
def naruto_band(b):
    a = blank(); cloth = R('#2a3f9a', outline='#161c38')
    band = (b.head | ell(CX, 30, 19, 4)) & (Y >= 28) & (Y <= 32)
    L = [paint(band, cloth, hi_band=1, sh_band=1)]
    plate = (X >= 53) & (X <= 72) & (Y >= 27) & (Y <= 33)
    L.append(paint(plate, R('#cfd8e8', hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
    px(a, hexc('#3a4258'), [(60, 29), (61, 29), (62, 29), (63, 29), (62, 30), (61, 31), (62, 31), (63, 31), (64, 31)]); px(a, hexc('#3a4258'), [(59, 30), (64, 29)])
    L.append(Image.fromarray(a)); return over(*L)
def naruto_acc(b):
    a = blank(); px(a, hexc('#2a3f9a'), [(80, 31), (81, 32), (82, 34), (83, 36), (82, 38), (81, 35)])    # headband ties flutter
    return Image.fromarray(a)
def whiskers(color='#8a4a2a'):
    pts = []
    for (x, y) in [(48, 44), (48, 46), (48, 48)]: pts += [(x, y), (x + 1, y + (1 if y == 48 else 0)), (x + 2, y + (1 if y == 48 else 0))] if False else [(x, y), (x + 1, y), (x + 2, y)]
    pts2 = [(125 - x, y) for x, y in pts]
    return [dict(color=color, pts=pts + pts2)]
NARUTO = dict(name='Naruto', sex='male', eyes=dict(style='big', iris='#3a82e0', shade='#2456a8', glow='#ff4a3a'), brow='#8a6a1c', brow_thick=1,
    cheek=whiskers(), expr_over={'calm': ('open', 'flat', 'grin', ()), 'special': ('wide', 'angry', 'laugh', ('glow',)), 'smirk': ('open', 'up', 'smirk', ())},
    outfit=naruto_outfit, hair_back=naruto_hair_back, hair_front=naruto_hair_front, headgear=naruto_band, accessories=naruto_acc)

# ============================================================== 3. SHINOBU — bob with violet tips, butterfly clip, haori
def shinobu_outfit(b):
    black = R('#2a2438', hi='#5a4e72', outline='#0e0a16'); white = R('#f4f1f6', hi='#ffffff', outline='#7a6a8a'); violet = R('#9a6ac0')
    ls = [paint(b.legs(84, 112), black, hi_band=1, sh_band=2), paint(b.legs(105, 113), white, hi_band=1, sh_band=1), paint(b.feet(), R('#3a3048', outline='#120e1a'), hi_band=1, sh_band=1)]
    ls.append(paint(b.T(58, 86), black))                                                                                  # closed uniform top
    ls.append(paint(b.sleeves(90), white, hi_band=1, sh_band=1))                                                           # haori sleeves (arms)
    ls.append(paint(b.M & (Y >= 84) & (Y <= 92) & (X >= 50) & (X <= 76) & ((X <= 57) | (X >= 69)), white, hi_band=1, sh_band=1))   # haori hem flaring over the hips
    a = blank(); px(a, hexc('#b98adf'), hl(50, 57, 92) + hl(69, 76, 92))
    px(a, hexc('#9a6ac0'), [(48, 70), (49, 71), (47, 71), (48, 72), (77, 70), (78, 71), (76, 71), (77, 72), (52, 88), (74, 88)])        # butterfly pattern flecks
    px(a, hexc('#f4f1f6'), hl(59, 66, 59) + hl(60, 65, 60)); px(a, hexc('#c8a0e8'), [(63, 66), (62, 70), (63, 74), (63, 78)])             # collar + buttons
    ls.append(Image.fromarray(a)); 
    return over(*ls)
def shinobu_hair_back(b):
    hair = R('#2a2438', hi='#5a4e72', outline='#0e0a16')
    mass = ell(CX, 36, 19, 17) | poly((44, 34), (81, 34), (82, 54), (74, 57), (51, 57), (43, 54))
    return paint(mass, hair, hi_band=1, sh_band=1)
def shinobu_hair_front(b):
    hair = R('#2a2438', hi='#5a4e72', outline='#0e0a16'); tip = R('#8a5ab8', hi='#b98adf', outline='#2e1a4a')
    cap = ell(CX, 29, 18.5, 9.5) & (Y <= 32) | (b.head & (Y <= 30))
    fringe = poly((45, 30), (80, 30), (79, 36), (73, 33), (68, 37), (62, 33), (56, 37), (51, 33), (46, 37))
    side = poly((43, 32), (49, 32), (49, 44), (47, 52), (44, 58), (42, 50)) | poly((82, 32), (76, 32), (76, 44), (78, 52), (81, 58), (83, 50))
    tips = side & (Y >= 50)
    return over(paint(cap | fringe | (side & (Y < 50)), hair, hi_band=1, sh_band=1), paint(tips | (side & (Y >= 50)), tip, hi_band=1, sh_band=1))
def shinobu_clip(b):
    a = blank(); w1 = hexc('#b98adf'); w2 = hexc('#7a4aa8'); dk = hexc('#2e1a4a'); pk = hexc('#f4b8e0')
    wings = [(70, 25), (71, 24), (72, 24), (73, 25), (73, 26), (72, 27), (71, 27), (70, 26), (74, 26), (75, 25), (76, 25), (77, 26), (77, 27), (76, 28), (75, 28), (74, 27),
             (70, 28), (71, 29), (72, 29), (72, 28), (74, 28), (75, 29), (76, 29)]
    px(a, w1, wings); px(a, w2, [(71, 26), (76, 27), (71, 28), (75, 28)]); px(a, pk, [(72, 25), (75, 26)]); px(a, dk, [(73, 27), (74, 27), (73, 26), (74, 26), (73, 28), (74, 28)])
    px(a, dk, [(70, 24), (77, 24), (69, 27), (78, 28)]); return Image.fromarray(a)
SHINOBU = dict(name='Shinobu', sex='female', eyes=dict(style='lash', iris='#a86ad8', shade='#6a3a9a', glow='#d89aff'), brow='#2a2438',
    expr_over={'calm': ('open', 'flat', 'smile', ()), 'happy': ('happy', 'up', 'smile', ('blush',)), 'laugh': ('happy', 'up', 'grin', ('blush',)),
               'angry': ('happy', 'angry', 'smile', ('vein',)), 'focus': ('glare', 'angry', 'smirk', ()), 'special': ('happy', 'angry', 'smirk', ('glow',)),
               'shout': ('glare', 'angry', 'shout', ())},
    outfit=shinobu_outfit, hair_back=shinobu_hair_back, hair_front=shinobu_hair_front, accessories=shinobu_clip)

# ============================================================== 4. JINWOO — shadow monarch: swept black hair, coat, glowing eyes
def jinwoo_outfit(b):
    coat = R('#262234', hi='#5a5272', outline='#0a0810'); under = R('#4a4660', outline='#0a0810'); pants = R('#1c1828', hi='#4a4262', outline='#06040a')
    ls = [paint(b.legs(84, 112) | b.T(84, 92), pants, hi_band=1, sh_band=2), paint(b.feet(), R('#1c1828', outline='#06040a'), hi_band=1, sh_band=1)]
    ls.append(paint(b.T(58, 84) & ~b.opening(60, .15, 1, 3), under))
    ls.append(paint(b.T(58, 88) & ~b.opening(60, .15, 1, 3) & ((np.abs(X - 63) > 4) | (Y < 62)), coat))
    ls.append(paint(b.sleeves(88), coat, hi_band=1, sh_band=1))
    ls.append(paint(b.M & (Y >= 79) & (Y <= 82) & (X >= 54) & (X <= 72), R('#c0c8d8', hi='#ffffff', outline='#30384a'), hi_band=1, sh_band=1, strength=.4))   # belt
    a = blank(); px(a, hexc('#8a5ae0'), [(56, 60), (56, 61), (57, 62), (57, 63), (69, 60), (69, 61), (68, 62), (68, 63)] + hl(57, 61, 59) + hl(64, 68, 59))     # glowing collar trim
    px(a, hexc('#a78bff'), [(63, 81), (62, 80)]); ls.append(Image.fromarray(a))
    return over(*ls)
def jinwoo_hair_front(b):
    hair = R('#1f1b2c', hi='#4a4468', outline='#06040a')
    cap = (b.head & (Y <= 30)) | (ell(CX, 29, 18.8, 10) & (Y <= 32))
    spikes = spike(48, 24, 55, 21, 50, 14) | spike(55, 21, 63, 20, 61, 11) | spike(62, 20, 71, 21, 73, 12) | spike(70, 22, 78, 26, 82, 17)
    fringe = poly((45, 28), (80, 28), (79, 35), (75, 31), (73, 36), (68, 31), (66, 35), (60, 31), (56, 35), (51, 31), (48, 36), (46, 34))
    side = (b.head & (Y >= 30) & (Y <= 42) & ((X <= 46) | (X >= 79)))
    return paint(cap | spikes | fringe | side, hair, hi_band=1, sh_band=1)
def jinwoo_acc(b):
    a = blank(); px(a, hexc('#a78bff', 220), [(46, 38), (45, 36), (47, 40)] if False else [])
    px(a, hexc('#c0a0ff'), [(44, 48), (44, 49)])      # silver stud earring
    ps = [(40, 62), (38, 58), (42, 54), (86, 70), (88, 66), (84, 62), (36, 90), (90, 94), (34, 100), (92, 104)]
    px(a, hexc('#8a5ae0', 200), ps); px(a, hexc('#c0a0ff', 230), [(p[0] + 1, p[1] - 1) for p in ps[::2]])      # shadow motes
    return Image.fromarray(a)
JINWOO = dict(name='Sung Jinwoo', sex='male', eyes=dict(style='sharp', iris='#3a2a5a', shade='#2a1e48', glow='#b080ff'), brow='#1f1b2c', brow_thick=1,
    expr_over={'calm': ('open', 'flat', 'flat', ()), 'happy': ('glare', 'up', 'smirk', ()), 'laugh': ('happy', 'angry', 'smirk', ()), 'smirk': ('open', 'angry', 'fang', ()),
               'special': ('open', 'angry', 'fang', ('glow',)), 'focus': ('glare', 'angry', 'flat', ('glow',))},
    outfit=jinwoo_outfit, hair_front=jinwoo_hair_front, accessories=jinwoo_acc)

# ============================================================== 5. GOKU — wild spiky black hair, orange gi, wristbands
def goku_outfit(b):
    gi = R('#f2862a', hi='#ffbe66', outline='#6a2c0c'); blue = R('#2e4aa8', hi='#5a7ae0', outline='#141c48'); yellow = R('#f4d04a')
    ls = [paint(b.legs(84, 110) | b.T(84, 92), gi, hi_band=1, sh_band=2), paint(b.legs(111, 119), blue, hi_band=1, sh_band=1)]
    ls.append(paint(b.T(58, 78) & ~b.opening(60, .25, 1, 4), gi)); ls.append(paint(b.sleeves(76), gi, hi_band=1, sh_band=1))
    ls.append(paint(b.M & (Y >= 60) & (Y <= 77) & ((np.abs(X - 63) <= 4) & (np.abs(X - 63) >= 1) & (Y <= 66)), blue, hi_band=1, sh_band=1))            # blue undershirt at the neck
    ls.append(paint(b.arms(76, 90) & (Y >= 74), blue, hi_band=1, sh_band=1))                                                                           # wristbands
    ls.append(paint(b.T(78, 84), blue, hi_band=1, sh_band=1, strength=.5))                                                                              # sash
    a = blank()
    px(a, hexc('#141c48'), [(60, 71), (61, 72), (62, 73), (63, 72), (64, 71)] if False else [])
    ls.append(Image.fromarray(a)); return over(*ls)
def goku_hair_front(b):
    hair = R('#1f1b2c', hi='#4a4468', outline='#06040a')
    cap = b.head & (Y <= 30) | (ell(CX, 29, 18.8, 9.5) & (Y <= 32))
    sp = (spike(46, 26, 53, 23, 41, 8) | spike(51, 23, 59, 21, 52, 3) | spike(57, 21, 68, 21, 62, 0) | spike(66, 21, 74, 23, 75, 4) | spike(72, 24, 80, 27, 86, 9)
          | spike(45, 36, 47, 27, 37, 28) | spike(80, 36, 78, 27, 88, 28) | spike(45, 43, 46, 34, 37, 43) | spike(80, 43, 79, 34, 88, 43))
    bangs = spike(47, 30, 55, 32, 51, 38) | spike(57, 31, 67, 31, 62, 39) | spike(70, 32, 79, 30, 75, 37)
    return paint(cap | sp | bangs, hair, hi_band=1, sh_band=1)
GOKU = dict(name='Goku', sex='male', eyes=dict(style='dot', iris='#2a1e34', shade='#2a1e34', glow='#7ae6ff'), brow='#1f1b2c', brow_thick=2,
    expr_over={'calm': ('open', 'flat', 'smile', ()), 'happy': ('happy', 'up', 'laugh', ('blush',)), 'special': ('wide', 'angry', 'shout', ('glow',)),
               'smirk': ('open', 'angry', 'smirk', ())},
    outfit=goku_outfit, hair_front=goku_hair_front)

HEROES = [LUFFY, NARUTO, SHINOBU, JINWOO, GOKU]

# ============================================================ natural-volume hair (replaces the first pass)
from hair import strand, cap, hair_from, paint_clumps
def _hair_luffy(b):
    st = [strand((52, 22), (47, 29), (47, 38), 6, 1.4), strand((59, 21), (55, 29), (54, 36), 7, 1.4), strand((66, 21), (65, 28), (63, 36), 7, 1.4),
          strand((72, 22), (73, 29), (70, 36), 6, 1.4), strand((77, 24), (80, 31), (78, 41), 5, 1.4), strand((46, 31), (44.5, 38), (46.5, 45), 4, 1.2)]
    return hair_from(b, R('#3a3250', hi='#6a5a88'), cap(b), st)
def _hair_naruto_back(b):
    st = [strand((46, 34), (41, 38), (41, 45), 5, 1), strand((79, 34), (84, 38), (84, 45), 5, 1)]
    return hair_from(b, R('#f7d447', hi='#fff2a0', outline='#7a5a10'), np.zeros((H, W), bool), st)
def _hair_naruto(b):
    st = [strand((50, 28), (46, 21), (42, 14), 12, 1), strand((57, 25), (55, 17), (52, 9), 13, 1), strand((64, 24), (64, 16), (64, 7), 13, 1),
          strand((71, 25), (73, 17), (76, 10), 13, 1), strand((76, 28), (81, 22), (86, 17), 12, 1),
          strand((47, 31), (46, 36), (49, 41), 6, 1), strand((78, 31), (79, 36), (76, 41), 6, 1), strand((45, 33), (42, 39), (42, 46), 5, 1), strand((80, 33), (83, 39), (83, 46), 5, 1)]
    return hair_from(b, R('#f7d447', hi='#fff2a0', outline='#7a5a10'), cap(b, ymax=33), st)
def _hair_goku(b):
    st = [strand((50, 28), (45, 20), (40, 12), 13, 1), strand((56, 25), (52, 14), (48, 6), 13, 1), strand((63, 24), (62, 14), (63, 4), 14, 1), strand((69, 25), (72, 14), (77, 6), 13, 1),
          strand((75, 28), (81, 21), (86, 14), 13, 1), strand((46, 34), (41, 31), (38, 34), 8, 1), strand((80, 34), (85, 31), (88, 34), 8, 1),
          strand((55, 30), (53, 34), (54, 38), 8, 1), strand((63, 30), (63, 34), (63, 38), 9, 1), strand((71, 30), (73, 34), (71, 38), 8, 1),
          strand((46, 35), (44, 42), (46, 47), 5, 1), strand((80, 35), (82, 42), (80, 47), 5, 1)]
    return hair_from(b, R('#2a2438', hi='#5a5280', outline='#06040a'), cap(b), st)
def _hair_jinwoo(b):
    st = [strand((52, 22), (64, 22), (76, 37), 10, 1.4), strand((58, 21), (69, 23), (79, 31), 9, 1.2), strand((48, 24), (46, 31), (49, 38), 7, 1.2),
          strand((53, 22), (59, 15), (57, 9), 8, 1), strand((60, 21), (66, 14), (72, 9), 8, 1), strand((67, 22), (74, 17), (80, 15), 7, 1),
          strand((46, 31), (44.5, 38), (46, 44), 4, 1.2), strand((79, 31), (81, 38), (79, 44), 4, 1.2)]
    return hair_from(b, R('#1f1b2c', hi='#4a4468', outline='#06040a'), cap(b), st)
def _hair_shinobu_back(b):
    m = ell(CX, 36, 19.5, 17) | poly((44, 34), (81, 34), (82, 55), (74, 58), (51, 58), (43, 55))
    return paint(m, R('#2a2438', hi='#5a4e72', outline='#0e0a16'), hi_band=1, sh_band=1)
def _hair_shinobu(b):
    base = R('#2a2438', hi='#5a4e72', outline='#0e0a16'); tip = R('#8a5ab8', hi='#b98adf', outline='#2e1a4a')
    fr = [strand((51, 21), (49, 28), (52, 36), 7, 3), strand((57, 20), (56, 28), (58, 37), 7, 3), strand((63, 20), (63, 28), (63, 37), 7, 3), strand((69, 20), (70, 28), (68, 37), 7, 3), strand((75, 22), (77, 29), (74, 36), 7, 3)]
    sd = [strand((46, 30), (43, 43), (45, 57), 7, 3.5), strand((79, 30), (82, 43), (80, 57), 7, 3.5)]
    main = hair_from(b, base, cap(b, ymax=33), fr + [s & (Y < 51) for s in sd])
    low = (sd[0] | sd[1]) & (Y >= 50)
    return over(main, paint(low, tip, hi_band=1, sh_band=1))
LUFFY['hair_front'] = _hair_luffy
NARUTO['hair_front'] = _hair_naruto; NARUTO['hair_back'] = _hair_naruto_back
GOKU['hair_front'] = _hair_goku
JINWOO['hair_front'] = _hair_jinwoo
SHINOBU['hair_front'] = _hair_shinobu; SHINOBU['hair_back'] = _hair_shinobu_back

# ============================================================ v3: fully covered male outfits (new hand-drawn body) + thicker, calmer hair
def _cx(): return np.abs(X - 62.5)
def luffy_outfit3(b):
    vest = R('#c94658'); shorts = R('#5d80c4'); sash = R('#ecc866'); sandal = R('#9a7050')
    op = b.opening(53, .45, 1.5, 8.5)
    ls = [paint(b.T(84, 90) | b.legs(84, 104), shorts, hi_band=1, sh_band=2), paint(b.feet(116), sandal, hi_band=1, sh_band=1)]
    sc = blank(); px(sc, hexc('#c9788a'), [(59, 60), (60, 61), (61, 62), (62, 63), (63, 64), (64, 65), (65, 66), (65, 60), (64, 61), (63, 62), (61, 64), (60, 65), (59, 66)]); ls.append(Image.fromarray(sc))
    ls += [paint(b.T(52, 80) & ~op, vest), paint(b.T(79, 83), sash, strength=.5)]
    return over(*ls)
def naruto_outfit3(b):
    jacket = R('#f08a2c', hi='#ffbd62'); navy = R('#2e3a6a', outline='#161c38'); wrap = R('#f4f0ea'); sand = R('#2e3a6a', outline='#161c38'); pouch = R('#e8e0d0')
    ls = [paint(b.legs(84, 104) | b.T(84, 90), jacket, hi_band=1, sh_band=2), paint(b.legs(105, 113), wrap, hi_band=1, sh_band=1), paint(b.feet(114), sand, hi_band=1, sh_band=1),
          paint(b.T(52, 83), jacket), paint(b.sleeves(75), jacket, hi_band=1, sh_band=1),
          paint(b.T(52, 58) & (_cx() >= 12), navy, hi_band=1, sh_band=1), paint(b.T(52, 57) & (_cx() <= 8), navy, hi_band=1, sh_band=1),
          paint(b.arms(76, 81) & ~b.cm, wrap, hi_band=1, sh_band=1), paint(b.T(81, 84), navy, hi_band=1, sh_band=1, strength=.4),
          paint(rect_mask(73, 85, 78, 91), pouch, hi_band=1, sh_band=1)]
    z = blank(); px(z, hexc('#f4f0ea'), [(62, y) for y in range(58, 81)] + [(63, y) for y in range(58, 81)][:0]); ls.append(Image.fromarray(z))
    return over(*ls)
def rect_mask(x0, y0, x1, y1): return (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
def jinwoo_outfit3(b):
    coat = R('#262234', hi='#5a5272', outline='#0a0810'); pants = R('#1c1828', hi='#4a4262', outline='#06040a'); trim = R('#8a5ae0', hi='#c0a0ff', outline='#2a1860')
    ls = [paint(b.legs(84, 112) | b.T(84, 90), pants, hi_band=1, sh_band=2), paint(b.feet(112), R('#16121f', outline='#06040a'), hi_band=1, sh_band=1),
          paint(b.T(52, 88), coat), paint(b.sleeves(80), coat, hi_band=1, sh_band=1), paint(b.T(52, 56) & (_cx() <= 8), trim, hi_band=1, sh_band=1),
          paint(b.arms(77, 80) & ~b.cm, trim, hi_band=1, sh_band=1, strength=.4),
          paint(b.T(79, 82), R('#c0c8d8', hi='#ffffff', outline='#30384a'), hi_band=1, sh_band=1, strength=.4)]
    z = blank(); px(z, hexc('#8a7ab0'), [(62, y) for y in range(57, 79)]); px(z, hexc('#c0a0ff'), [(62, 80), (63, 80)]); ls.append(Image.fromarray(z))
    return over(*ls)
def goku_outfit3(b):
    gi = R('#f2862a', hi='#ffbe66', outline='#6a2c0c'); blue = R('#2e4aa8', hi='#5a7ae0', outline='#141c48')
    v = b.T(52, 61) & (_cx() <= (9 - (Y - 52)))
    ls = [paint(b.legs(84, 110) | b.T(84, 90), gi, hi_band=1, sh_band=2), paint(b.legs(111, 119), blue, hi_band=1, sh_band=1),
          paint(b.T(52, 82), gi), paint(b.sleeves(70), gi, hi_band=1, sh_band=1), paint(v, blue, hi_band=1, sh_band=1),
          paint(b.arms(71, 80) & ~b.cm, blue, hi_band=1, sh_band=1), paint(b.T(78, 84), blue, hi_band=1, sh_band=1, strength=.4),
          paint(rect_mask(51, 84, 56, 94), blue, hi_band=1, sh_band=1)]
    return over(*ls)
LUFFY['outfit'] = luffy_outfit3; NARUTO['outfit'] = naruto_outfit3; JINWOO['outfit'] = jinwoo_outfit3; GOKU['outfit'] = goku_outfit3

def capv(b): return cap(b, top=20.4, ry=12.5, ymax=34)
def _hair3_luffy(b):
    st = [strand((52, 22), (47, 29), (47, 38), 8, 3), strand((59, 21), (55, 29), (54, 36), 9, 3), strand((66, 21), (65, 28), (63, 36), 9, 3),
          strand((72, 22), (73, 29), (70, 36), 8, 3), strand((77, 24), (80, 31), (78, 41), 6, 2.5), strand((46, 31), (44.5, 38), (46.5, 45), 5, 2.5)]
    return hair_from(b, R('#3a3250', hi='#6a5a88'), capv(b), st)
def _hair3_naruto(b):
    st = [strand((50, 29), (47, 23), (44, 17), 15, 5), strand((57, 27), (56, 20), (54, 13), 15, 5), strand((64, 26), (64, 19), (64, 12), 15, 5),
          strand((71, 27), (73, 20), (75, 14), 15, 5), strand((77, 29), (81, 24), (85, 20), 14, 5),
          strand((48, 31), (46, 36), (49, 41), 8, 3), strand((77, 31), (79, 36), (76, 41), 8, 3), strand((45, 33), (42, 39), (42, 46), 6, 2.5), strand((80, 33), (83, 39), (83, 46), 6, 2.5)]
    return hair_from(b, R('#f7d447', hi='#fff2a0', outline='#7a5a10'), capv(b), st)
def _hair3_goku(b):
    st = [strand((50, 29), (46, 22), (42, 16), 16, 5), strand((57, 26), (54, 18), (51, 10), 16, 5), strand((64, 25), (63, 17), (64, 8), 17, 5), strand((70, 26), (73, 18), (77, 10), 16, 5),
          strand((76, 29), (81, 23), (86, 17), 16, 5), strand((46, 35), (42, 33), (39, 36), 10, 3), strand((80, 35), (84, 33), (87, 36), 10, 3),
          strand((55, 30), (53, 34), (54, 38), 10, 4), strand((63, 30), (63, 34), (63, 38), 11, 4), strand((71, 30), (73, 34), (71, 38), 10, 4),
          strand((46, 36), (44, 42), (46, 47), 6, 2.5), strand((80, 36), (82, 42), (80, 47), 6, 2.5)]
    return hair_from(b, R('#2a2438', hi='#5a5280', outline='#06040a'), capv(b), st)
def _hair3_jinwoo(b):
    st = [strand((52, 22), (64, 22), (76, 37), 13, 3), strand((58, 21), (69, 23), (79, 31), 11, 3), strand((48, 24), (46, 31), (49, 38), 9, 2.5),
          strand((55, 22), (60, 17), (59, 12), 11, 4), strand((62, 21), (68, 16), (73, 13), 11, 4),
          strand((46, 31), (44.5, 38), (46, 44), 5, 2.5), strand((79, 31), (81, 38), (79, 44), 5, 2.5)]
    return hair_from(b, R('#1f1b2c', hi='#4a4468', outline='#06040a'), capv(b), st)
LUFFY['hair_front'] = _hair3_luffy; NARUTO['hair_front'] = _hair3_naruto; GOKU['hair_front'] = _hair3_goku; JINWOO['hair_front'] = _hair3_jinwoo

def shinobu_outfit3(b):
    black = R('#2a2438', hi='#5a4e72', outline='#0e0a16'); white = R('#f4f1f6', hi='#ffffff', outline='#7a6a8a')
    ls = [paint(b.legs(84, 104) | b.T(84, 90), black, hi_band=1, sh_band=2), paint(b.legs(105, 113), white, hi_band=1, sh_band=1), paint(b.feet(114), R('#3a3048', outline='#120e1a'), hi_band=1, sh_band=1),
          paint(b.T(52, 86), black), paint(b.sleeves(88), white, hi_band=1, sh_band=1),
          paint(b.T(80, 92) & (_cx() >= 6), white, hi_band=1, sh_band=1), paint(b.T(52, 55) & (_cx() <= 6), white, hi_band=1, sh_band=1)]
    z = blank(); px(z, hexc('#b98adf'), hl(51, 56, 90) + hl(69, 74, 90)); px(z, hexc('#9a6ac0'), [(48, 66), (49, 67), (47, 67), (48, 68), (77, 66), (78, 67), (76, 67), (77, 68)])
    px(z, hexc('#c8a0e8'), [(62, 58), (63, 62), (62, 66), (63, 70), (62, 74)]); ls.append(Image.fromarray(z))
    return over(*ls)
SHINOBU['outfit'] = shinobu_outfit3
