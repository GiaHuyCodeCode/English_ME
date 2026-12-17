"""Data-driven front-view generator: hair styles, outfits, headgear, accessories -> engine hero dict. Throwaway spike."""
from engine import *
from hair import strand as S_, cap, hair_from

def R(c, **k): return make_ramp(c, **k)
def lighten(h, k=.25):
    r, g, b = hexc(h)[:3]; f = lambda v: int(v + (255 - v) * k)
    return '#%02x%02x%02x' % (f(r), f(g), f(b))
def darken(h, k=.4):
    r, g, b = hexc(h)[:3]; f = lambda v: int(v * (1 - k))
    return '#%02x%02x%02x' % (f(r), f(g), f(b))
def hr(c, hi=None):
    """hair ramp (outline = dark of same hue)"""
    return R(c, hi=hi or lighten(c, .28), outline=darken(c, .62))
NOMASK = lambda: np.zeros((H, W), bool)
def mirror(m):
    out = np.zeros_like(m); out[:, :] = m[:, ::-1]; return np.roll(out, -2, axis=1)    # x -> 125-x

# ============================================================ HAIR (front-view). strands are in pre-warp head coordinates
def st(*a): return S_(*a)
def _mir(p): return (125 - p[0], p[1])
def pair(p0, p1, p2, w0, w1): return [S_(p0, p1, p2, w0, w1), S_(_mir(p0), _mir(p1), _mir(p2), w0, w1)]
STY = {}
def style(name):
    def d(f): STY[name] = f; return f
    return d
SIDE_LOCKS = lambda: pair((46, 31), (44.5, 38), (46, 44), 4, 1.2)
@style('short')
def _(b): return dict(front=[st((51, 22), (48, 28), (48, 35), 6, 1.4), st((58, 21), (56, 27), (56, 34), 7, 1.4), st((65, 21), (65, 27), (64, 35), 7, 1.4), st((72, 22), (73, 28), (71, 34), 6, 1.4), st((77, 24), (79, 30), (78, 38), 5, 1.4)] + SIDE_LOCKS(), cap=cap(b))
@style('messy')
def _(b): return dict(front=[st((52, 22), (47, 29), (47, 38), 6, 1.4), st((59, 21), (55, 29), (54, 36), 7, 1.4), st((66, 21), (65, 28), (63, 36), 7, 1.4), st((72, 22), (73, 29), (70, 36), 6, 1.4), st((77, 24), (80, 31), (78, 41), 5, 1.4), st((46, 31), (44.5, 38), (46.5, 45), 4, 1.2)], cap=cap(b))
@style('spiky')
def _(b): return dict(front=[st((50, 28), (46, 21), (42, 14), 12, 1), st((57, 25), (55, 17), (52, 9), 13, 1), st((64, 24), (64, 16), (64, 7), 13, 1), st((71, 25), (73, 17), (76, 10), 13, 1), st((76, 28), (81, 22), (86, 17), 12, 1),
    st((47, 31), (46, 36), (49, 41), 6, 1), st((78, 31), (79, 36), (76, 41), 6, 1), st((45, 33), (42, 39), (42, 46), 5, 1), st((80, 33), (83, 39), (83, 46), 5, 1)], cap=cap(b, ymax=33))
@style('wild')
def _(b): return dict(front=[st((50, 28), (45, 20), (40, 12), 13, 1), st((56, 25), (52, 14), (48, 6), 13, 1), st((63, 24), (62, 14), (63, 4), 14, 1), st((69, 25), (72, 14), (77, 6), 13, 1), st((75, 28), (81, 21), (86, 14), 13, 1),
    st((46, 34), (41, 31), (38, 34), 8, 1), st((80, 34), (85, 31), (88, 34), 8, 1), st((55, 30), (53, 34), (54, 38), 8, 1), st((63, 30), (63, 34), (63, 38), 9, 1), st((71, 30), (73, 34), (71, 38), 8, 1),
    st((46, 35), (44, 42), (46, 47), 5, 1), st((80, 35), (82, 42), (80, 47), 5, 1)], cap=cap(b))
@style('sweep')
def _(b): return dict(front=[st((52, 22), (64, 22), (76, 37), 10, 1.4), st((58, 21), (69, 23), (79, 31), 9, 1.2), st((48, 24), (46, 31), (49, 38), 7, 1.2), st((53, 22), (59, 15), (57, 9), 8, 1), st((60, 21), (66, 14), (72, 9), 8, 1),
    st((67, 22), (74, 17), (80, 15), 7, 1)] + pair((46, 31), (44.5, 38), (46, 44), 4, 1.2), cap=cap(b))
@style('slick')
def _(b): return dict(front=[st((50, 27), (46, 22), (43, 17), 8, 1.2), st((57, 24), (55, 18), (52, 12), 9, 1.2), st((64, 23), (64, 16), (64, 10), 9, 1.2), st((71, 24), (73, 18), (76, 12), 9, 1.2), st((76, 27), (80, 22), (83, 17), 8, 1.2)] + pair((46, 33), (44.5, 39), (46, 44), 4, 1.2), cap=(b.head & (Y <= 28)) | (ell(CX, 27, 18.8, 8) & (Y <= 29)))
@style('part')       # neat centre/side parting
def _(b): return dict(front=[st((63, 21), (53, 24), (47, 36), 10, 1.4), st((63, 21), (73, 24), (78, 36), 10, 1.4), st((50, 24), (46, 31), (47, 42), 7, 1.2), st((75, 24), (79, 31), (78, 42), 7, 1.2)], cap=cap(b))
@style('bob')
def _(b): return dict(front=[st((51, 21), (49, 28), (52, 36), 7, 3), st((57, 20), (56, 28), (58, 37), 7, 3), st((63, 20), (63, 28), (63, 37), 7, 3), st((69, 20), (70, 28), (68, 37), 7, 3), st((75, 22), (77, 29), (74, 36), 7, 3)] + pair((46, 30), (43, 43), (45, 56), 7, 3.5),
    back=[ell(CX, 36, 19.5, 17) | poly((44, 34), (81, 34), (82, 55), (74, 58), (51, 58), (43, 55))], cap=cap(b, ymax=33))
@style('long')
def _(b): return dict(front=[st((51, 21), (48, 28), (50, 37), 7, 2.5), st((57, 20), (56, 28), (58, 37), 7, 2.5), st((63, 20), (63, 28), (63, 36), 7, 2.5), st((69, 20), (70, 28), (68, 37), 7, 2.5), st((75, 22), (78, 29), (76, 38), 7, 2.5)] + pair((46, 30), (42, 48), (44, 68), 8, 4),
    back=[ell(CX, 36, 20, 17) | poly((43, 34), (82, 34), (86, 66), (80, 82), (45, 82), (39, 66))], cap=cap(b, ymax=33))
@style('ponytail')
def _(b): return dict(front=[st((51, 22), (48, 28), (48, 35), 6, 1.4), st((58, 21), (56, 27), (56, 34), 7, 1.4), st((65, 21), (65, 27), (64, 35), 7, 1.4), st((72, 22), (73, 28), (71, 34), 6, 1.4), st((77, 24), (79, 30), (78, 38), 5, 1.4)] + SIDE_LOCKS(),
    back=[ell(CX, 34, 19, 15), st((74, 27), (92, 30), (88, 62), 10, 4), st((74, 27), (96, 40), (95, 72), 6, 2)], cap=cap(b), tie=(78, 28))
@style('twin')
def _(b): return dict(front=[st((51, 22), (48, 28), (50, 36), 7, 2), st((58, 21), (57, 28), (58, 36), 7, 2), st((65, 21), (66, 28), (66, 36), 7, 2), st((72, 22), (74, 28), (74, 36), 7, 2)] + SIDE_LOCKS(),
    back=[ell(CX, 34, 19, 15), st((46, 32), (30, 42), (34, 78), 11, 3), st((79, 32), (95, 42), (91, 78), 11, 3)], cap=cap(b), tie=(46, 33))
@style('braid')
def _(b): return dict(front=[st((51, 22), (48, 28), (48, 36), 6, 1.4), st((58, 21), (56, 27), (56, 35), 7, 1.4), st((65, 21), (65, 27), (64, 36), 7, 1.4), st((72, 22), (73, 28), (71, 35), 6, 1.4), st((77, 24), (79, 30), (79, 40), 5, 1.4), st((46, 32), (44, 38), (46, 44), 4, 1.2),
    st((47, 38), (43, 62), (47, 90), 9, 5)], back=[ell(CX, 34, 19, 15)], cap=cap(b), braid=True)
@style('bun')
def _(b): return dict(front=[st((51, 22), (48, 28), (48, 35), 6, 1.4), st((58, 21), (56, 27), (56, 34), 7, 1.4), st((65, 21), (65, 27), (64, 35), 7, 1.4), st((72, 22), (73, 28), (71, 34), 6, 1.4), st((77, 24), (79, 30), (78, 38), 5, 1.4)] + SIDE_LOCKS() + [ell(63, 14, 8, 7)],
    cap=cap(b))
@style('topknot')
def _(b): return dict(front=[st((51, 22), (48, 28), (48, 35), 6, 1.4), st((58, 21), (56, 27), (56, 34), 7, 1.4), st((65, 21), (65, 27), (64, 35), 7, 1.4), st((72, 22), (73, 28), (71, 34), 6, 1.4), st((77, 24), (79, 30), (78, 38), 5, 1.4)] + SIDE_LOCKS() + [st((63, 22), (63, 12), (70, 8), 9, 4), ell(70, 8, 4, 3.5)],
    cap=cap(b))
@style('mane')
def _(b): return dict(front=[st((50, 26), (44, 18), (38, 12), 12, 1), st((57, 24), (54, 12), (50, 4), 13, 1), st((64, 23), (64, 12), (66, 3), 13, 1), st((71, 24), (74, 12), (80, 5), 13, 1), st((76, 27), (84, 20), (90, 14), 12, 1),
    st((47, 31), (46, 38), (48, 44), 7, 1.5), st((78, 31), (80, 38), (78, 44), 7, 1.5), st((44, 36), (38, 50), (36, 66), 9, 2), st((81, 36), (87, 50), (89, 66), 9, 2)],
    back=[ell(CX, 36, 22, 18) | poly((41, 34), (84, 34), (92, 64), (88, 76), (36, 76), (33, 64))], cap=cap(b))
@style('bald')
def _(b): return None
@style('afro')
def _(b): return dict(front=[ell(63, 28, 25, 16)], cap=cap(b))
@style('dread')
def _(b): return dict(front=[st((51, 22), (48, 30), (49, 42), 6, 3), st((57, 21), (56, 30), (57, 44), 6, 3), st((63, 20), (63, 30), (63, 40), 6, 3), st((69, 21), (70, 30), (69, 44), 6, 3), st((75, 22), (78, 30), (77, 42), 6, 3)] + pair((46, 30), (41, 46), (44, 66), 6, 3) + pair((50, 26), (45, 44), (47, 62), 5, 3),
    cap=cap(b))

def hair_pair(sty, color, color2=None, mode=None, hi=None):
    """-> (front(b), back(b)) builders. mode for a 2nd colour: split | lower | streak | tips"""
    def build(b, part):
        d = STY[sty](b)
        if d is None: return None
        def mk(col):
            r = hr(col, hi)
            if part == 'front': return hair_from(b, r, d['cap'], d['front'])
            if not d.get('back'): return None
            return hair_from(b, r, NOMASK(), d['back'])
        base = mk(color)
        if base is None: return None
        if color2 and mode and part == 'front':
            sec = mk(color2); A = np.array(base); Bm = np.array(sec)
            sel = {'split': (X < 63), 'lower': (Y >= 49), 'streak': ((X >= 58) & (X <= 62) & (Y <= 40)), 'tips': (Y >= 45) | (np.abs(X - 63) >= 17) & (Y >= 38), 'fringe': (Y >= 30) & (Y <= 40) & (np.abs(X - 63) < 16)}[mode]
            A[sel] = Bm[sel]; base = Image.fromarray(A)
        if color2 and mode in ('split', 'tips', 'lower') and part == 'back':
            sec = mk(color2); A = np.array(base); Bm = np.array(sec)
            sel = {'split': (X < 63), 'lower': (Y >= 49), 'tips': (Y >= 52)}[mode]; A[sel] = Bm[sel]; base = Image.fromarray(A)
        if part == 'back' and d.get('tie') is None: return base
        return base
    def front(b):
        im = build(b, 'front')
        d = STY[sty](b) if sty != 'bald' else None
        if im is None or d is None: return im
        extra = []
        if d.get('tie'): a = blank(); px(a, hexc('#e8e8f0'), rect(d['tie'][0] - 1, d['tie'][1] - 1, d['tie'][0] + 1, d['tie'][1] + 1)); extra.append(Image.fromarray(a))
        if d.get('braid'):
            a = np.array(im)
            for yy in range(46, 92, 5): a[yy:yy + 1, 40:52][a[yy:yy + 1, 40:52, 3] > 0] = R(color)['shade']
            im = Image.fromarray(a)
        return over(im, *extra)
    return front, (lambda b: build(b, 'back'))

# ============================================================ HEADGEAR (front)
HG = {}
def hg(name):
    def d(f): HG[name] = f; return f
    return d
def band_mask(b, y0=28, y1=32): return (b.head | ell(CX, 30, 19, 4)) & (Y >= y0) & (Y <= y1)
@hg('headband')       # (cloth, plate=None, tails=True)
def _(b, cloth='#2a3f9a', plate=None, tails=True, y=28):
    L = [paint(band_mask(b, y, y + 4), R(cloth, outline=darken(cloth, .6)), hi_band=1, sh_band=1)]
    if plate: L.append(paint((X >= 53) & (X <= 72) & (Y >= y - 1) & (Y <= y + 5), R(plate, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
    if tails: a = blank(); px(a, hexc(cloth), [(80, y + 3), (81, y + 4), (82, y + 6), (83, y + 8), (82, y + 10), (81, y + 7)]); L.append(Image.fromarray(a))
    return over(*L)
@hg('hat')            # round/straw hat (brim, crown, band)
def _(b, c='#e8c46a', band='#c9404f'):
    hc = ell(CX, 17.5, 14.5, 10.5) & (Y <= 24); hb = ell(CX, 26.5, 27, 5.2); bd = hc & (Y >= 19) & (Y <= 23); r = R(c, hi=lighten(c, .3), outline=darken(c, .6))
    return over(paint(hb, r, strength=.8), paint(hc & ~bd, r), paint(bd, R(band), hi_band=1, sh_band=1))
@hg('kasa')
def _(b, c='#d8b878'):
    return paint(poly((63, 8), (30, 28), (95, 28)) | ell(CX, 28, 33, 4), R(c, hi=lighten(c, .3), outline=darken(c, .6)), hi_band=1, sh_band=1)
@hg('hood')
def _(b, c='#3a3a52'):
    m = (ell(63, 36, 25, 25) & (Y <= 60)) & ~ell(63, 43, 15, 13); return paint(m, R(c), hi_band=1, sh_band=1)
@hg('crown')
def _(b, c='#f0c850'):
    m = (X >= 50) & (X <= 76) & (Y >= 18) & (Y <= 25); m |= poly((50, 18), (54, 10), (58, 18)) | poly((58, 18), (63, 7), (68, 18)) | poly((68, 18), (72, 10), (76, 18))
    a = blank(); px(a, hexc('#e03a58'), [(63, 21), (55, 22), (70, 22)]); return over(paint(m, R(c, hi='#fff2a0', outline='#7a5a10'), hi_band=1, sh_band=1), Image.fromarray(a))
@hg('tiara')
def _(b, c='#f0e0a0', gem='#e03a58'):
    m = ell(CX, 26, 11, 2.5) | poly((57, 25), (63, 18), (69, 25)); a = blank(); px(a, hexc(gem), [(63, 22), (62, 22), (63, 23)])
    return over(paint(m, R(c, hi='#fffbe0', outline='#7a6a30'), hi_band=1, sh_band=1, strength=.5), Image.fromarray(a))
@hg('horns')
def _(b, c='#e8e0d0', tip='#d04a4a'):
    m = poly((50, 25), (44, 17), (38, 9), (46, 15), (53, 22)) | mirror(poly((50, 25), (44, 17), (38, 9), (46, 15), (53, 22)))
    return paint(m, R(c, outline=darken(c, .6)), hi_band=1, sh_band=1)
@hg('ears')           # animal/cat ears on top (c, inner)
def _(b, c='#2a2438', inner='#e08aa0'):
    L = poly((49, 26), (47, 12), (59, 22)); Rr = mirror(L); r = R(c, outline=darken(c, .6))
    return over(paint(L | Rr, r, hi_band=1, sh_band=1), paint(poly((50, 24), (49, 16), (56, 22)) | mirror(poly((50, 24), (49, 16), (56, 22))), R(inner), strength=.4))
@hg('helm')           # dome helmet: (metal, crest, wings)
def _(b, c='#c0c8d8', crest=None, wings=False):
    dome = ell(CX, 28, 20.5, 12) & (Y <= 30); L = [paint(dome | (poly((43, 28), (50, 28), (50, 46), (46, 46)) | mirror(poly((43, 28), (50, 28), (50, 46), (46, 46)))), R(c, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1)]
    if crest: L.append(paint(poly((58, 18), (63, 7), (68, 18)) | ell(63, 17, 5, 3), R(crest), hi_band=1, sh_band=1))
    if wings: L.append(paint(poly((44, 28), (34, 18), (33, 30), (43, 32)) | mirror(poly((44, 28), (34, 18), (33, 30), (43, 32))), R('#f4f0e8', hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1))
    return over(*L)
@hg('topHat')
def _(b, c='#1c1c28', band='#a83a58'):
    L = [paint(ell(CX, 22, 22, 3.2), R(c), hi_band=1, sh_band=1), paint((X >= 50) & (X <= 76) & (Y >= 4) & (Y <= 22), R(c), hi_band=1, sh_band=1), paint((X >= 50) & (X <= 76) & (Y >= 17) & (Y <= 20), R(band), strength=.5)]
    return over(*L)
@hg('cap')            # baseball/flat cap
def _(b, c='#d04040'):
    return over(paint((b.head | ell(CX, 30, 19, 10)) & (Y <= 30), R(c), hi_band=1, sh_band=1), paint(ell(70, 30, 18, 3) & (Y >= 29), R(darken(c, .15)), hi_band=1, sh_band=1))
@hg('goggles')        # pushed up on the forehead (strap, lenses)
def _(b, c='#8a5a2a', lens='#7ad8e8'):
    L = [paint(band_mask(b, 26, 29), R(c), hi_band=1, sh_band=1), paint(ell(57, 27, 5, 4) | ell(68, 27, 5, 4), R(lens, hi='#ffffff', outline='#3a2a1a'), hi_band=1, sh_band=1)]
    return over(*L)
@hg('blind')          # blindfold pushed up on forehead
def _(b, c='#202030'):
    return paint(band_mask(b, 26, 33), R(c), hi_band=1, sh_band=1)
@hg('blindfold')      # blindfold over the eyes
def _(b, c='#202030'):
    return paint((b.head | ell(CX, 42, 19, 5)) & (Y >= 40) & (Y <= 46), R(c), hi_band=1, sh_band=1)
@hg('glasses')
def _(b, c='#2a2a40', lens=None):
    a = blank(); col = hexc(c)
    for cx in (57, 69):
        px(a, col, [(cx - 3, y) for y in (42, 43, 44, 45)] + [(cx + 3, y) for y in (42, 43, 44, 45)] + hl(cx - 3, cx + 3, 41) + hl(cx - 3, cx + 3, 46))
        if lens: px(a, hexc(lens, 150), rect(cx - 2, 42, cx + 2, 45))
    px(a, col, [(62, 42), (63, 42)]); return Image.fromarray(a)
@hg('eyepatch')
def _(b, c='#1c1c28'):
    a = blank(); px(a, hexc(c), rect(53, 40, 59, 46)); px(a, hexc(c), hl(44, 55, 38) + hl(56, 60, 41)); return Image.fromarray(a)
@hg('mask_lower')     # covers nose/mouth
def _(b, c='#2a2a3a'):
    m = (b.head | ell(CX, 50, 17, 7)) & (Y >= 46) & (Y <= 56) & (np.abs(X - 63) <= 14); return paint(m, R(c), hi_band=1, sh_band=1)
@hg('mask_skull')     # bone/white mask pushed on the forehead
def _(b, c='#f0ece4'):
    a = blank(); L = [paint(ell(CX, 26, 9, 6), R(c, outline='#5a5a6a'), hi_band=1, sh_band=1)]; px(a, hexc('#2a2a3a'), [(60, 25), (61, 25), (65, 25), (66, 25), (62, 29), (64, 29)]); return over(*L, Image.fromarray(a))
@hg('ribbon')         # bow on the side/top of head
def _(b, c='#e04a78', x=74, y=24):
    L = poly((x, y), (x + 7, y - 4), (x + 7, y + 4)) | poly((x, y), (x - 7, y - 4), (x - 7, y + 4)) | ell(x, y, 2.2, 2.2); return paint(L, R(c, outline=darken(c, .6)), hi_band=1, sh_band=1)
@hg('flower')
def _(b, c='#f08ab0', x=74, y=26):
    a = blank(); px(a, hexc(c), [(x, y - 2), (x - 2, y), (x + 2, y), (x, y + 2), (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1), (x + 1, y + 1)]); px(a, hexc('#f8e060'), [(x, y)]); return Image.fromarray(a)
@hg('clip')           # hair clip: butterfly-ish
def _(b, c='#b98adf', x=74, y=27):
    a = blank(); px(a, hexc(c), [(x - 2, y - 1), (x - 1, y - 2), (x - 1, y), (x + 1, y - 2), (x + 1, y), (x + 2, y - 1), (x - 1, y + 1), (x + 1, y + 1)]); px(a, hexc('#2e1a4a'), [(x, y - 1), (x, y)]); return Image.fromarray(a)
@hg('halo')
def _(b, c='#ffe27a'):
    a = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(a); d.ellipse([46, 3, 80, 11], outline=hexc(c), width=2); return a
@hg('antenna')        # hair antenna / tuft stick
def _(b, c='#2a2438'):
    a = blank(); px(a, hexc(c), [(63, 17), (63, 16), (64, 15), (65, 15)]); return Image.fromarray(a)
@hg('scar')           # (x,y list) as accessory on face drawn above hair: forehead gem/mark
def _(b, c='#e03a58', x=63, y=33, n=2):
    a = blank(); px(a, hexc(c), rect(x, y, x + n - 1, y + n - 1)); return Image.fromarray(a)
@hg('forehead_protector')    # cloth plate like Naruto (alias for headband w/ plate)
def _(b, cloth='#2a3f9a', plate='#cfd8e8'): return HG['headband'](b, cloth, plate)
@hg('slant_protector')       # Kakashi: covers one eye
def _(b, cloth='#2a3f9a', plate='#cfd8e8'):
    band = poly((44, 36), (82, 24), (82, 30), (44, 42)) & (b.head | ell(CX, 30, 21, 8)) | (ell(55, 43, 7, 6) & b.head)
    pl = ell(63, 31, 7, 3.5) | ell(56, 44, 6, 5.5)
    return over(paint(band, R(cloth, outline=darken(cloth, .6)), hi_band=1, sh_band=1), paint(pl & (np.abs(X - 56) < 5) & (Y >= 40) & (Y <= 47), R(cloth), hi_band=1, sh_band=1))
@hg('earrings')       # (cols ...) dangling cards/studs both ears
def _(b, c='#f0c850', c2=None):
    a = blank(); px(a, hexc(c), [(44, 47), (44, 48), (44, 49), (81, 47), (81, 48), (81, 49)]);
    if c2: px(a, hexc(c2), [(44, 50), (44, 51), (81, 50), (81, 51)])
    return Image.fromarray(a)
@hg('earring_one')
def _(b, c='#f0c850'):
    a = blank(); px(a, hexc(c), [(81, 47), (81, 48), (81, 49)]); return Image.fromarray(a)
@hg('hanafuda')       # Tanjiro hanafuda earrings
def _(b, c='#e8e0d0'):
    a = blank(); px(a, hexc(c), rect(43, 47, 45, 51) + rect(80, 47, 82, 51)); px(a, hexc('#d04a58'), [(44, 48), (44, 49), (81, 48), (81, 49)]); return Image.fromarray(a)
@hg('stripe')         # face/forehead mark lines: (color, pts)
def _(b, c='#d04a58', pts=((63, 33),)):
    a = blank(); px(a, hexc(c), list(pts)); return Image.fromarray(a)
@hg('visor')          # eye visor/shades band
def _(b, c='#1a1a2a'): return paint(((b.head | ell(CX, 42, 19, 5)) & (Y >= 40) & (Y <= 47)), R(c, hi='#4a6a9a'), hi_band=1, sh_band=1)
@hg('feather')
def _(b, c='#e8d070'):
    a = blank(); px(a, hexc(c), [(75, 21), (76, 19), (77, 17), (78, 15), (76, 20), (77, 18), (79, 17)]); return Image.fromarray(a)
@hg('wings_head')     # head wings (Hermes-like)
def _(b, c='#f4f0e8'): return paint(poly((46, 34), (34, 26), (36, 38), (44, 40)) | mirror(poly((46, 34), (34, 26), (36, 38), (44, 40))), R(c, hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1)

# ============================================================ FACE MARKS (permanent, drawn in face layer)
def whisk(color='#8a4a2a'):
    pts = []
    for (x, y) in [(48, 44), (48, 46), (48, 48)]: pts += [(x, y), (x + 1, y), (x + 2, y)]
    return [dict(color=color, pts=pts + [(125 - x, y) for x, y in pts])]
MARKS = {
    'scar_eye_l': [dict(color='#b9566a', pts=[(55, 45), (56, 46), (57, 46), (58, 47)])],
    'scar_eye_r': [dict(color='#b9566a', pts=[(70, 38), (69, 39), (69, 40), (68, 41), (68, 43), (67, 45)])],
    'scar_cross': [dict(color='#b9566a', pts=[(52, 40), (53, 41), (54, 42), (54, 40), (53, 42), (52, 42)])],
    'scar_cheek': [dict(color='#c06070', pts=[(52, 47), (53, 48), (54, 49)])],
    'whiskers': whisk(),
    'blush': [dict(color='#f4a0b0', pts=rect(52, 46, 53, 47) + rect(72, 46, 73, 47))],
    'bags': [dict(color='#b08aa8', pts=hl(55, 58, 47) + hl(67, 70, 47))],
    'lines': [dict(color='#a88898', pts=[(53, 50), (54, 51), (72, 51), (73, 50)])],      # smile / fatigue lines
    'stitch': [dict(color='#8a5a70', pts=[(52, y) for y in range(46, 52)] + [(51, 47), (53, 47), (51, 49), (53, 49)])],
    'mark_fore': [dict(color='#d04a58', pts=[(63, 33), (62, 34), (64, 34)])],
    'tears': [dict(color='#e04a78', pts=[(56, 48), (56, 49), (69, 48), (69, 49)])],
    'fangs': [dict(color='#fbf2f0', pts=[(59, 50), (66, 50)])],
    'beard': [dict(color='#6a5040', pts=hl(57, 68, 51) + hl(59, 66, 52))],
    'mustache': [dict(color='#6a5040', pts=hl(57, 61, 48) + hl(64, 68, 48) + [(56, 49), (69, 49)])],
    'burn': [dict(color='#b05a6a', pts=rect(70, 37, 73, 40))],
    'mark_cheek_l': [dict(color='#d04a58', pts=[(52, 45), (53, 46), (54, 47), (52, 47)])],
    'rune_cheek': [dict(color='#7a5ae0', pts=[(52, 45), (52, 46), (52, 47), (53, 46), (73, 45), (73, 46), (73, 47), (72, 46)])],
    'dot_fore': [dict(color='#d04a58', pts=[(63, 34), (62, 34), (63, 35), (64, 34)])],
    'tattoo_face': [dict(color='#6a5a9a', pts=[(52, y) for y in range(40, 48)] + [(73, y) for y in range(40, 48)])],
}
MOODS = {   # calm mouth / eyes by temperament
    'cheer': {},
    'stern': {'calm': ('open', 'flat', 'flat', ()), 'happy': ('glare', 'up', 'smirk', ()), 'laugh': ('happy', 'angry', 'smirk', ()), 'smirk': ('open', 'angry', 'smirk', ()), 'special': ('open', 'angry', 'fang', ('glow',))},
    'smug': {'calm': ('open', 'up', 'smirk', ()), 'happy': ('happy', 'up', 'smirk', ()), 'laugh': ('happy', 'up', 'laugh', ()), 'special': ('open', 'angry', 'fang', ('glow',))},
    'grin': {'calm': ('open', 'flat', 'grin', ()), 'special': ('wide', 'angry', 'laugh', ('glow',)), 'smirk': ('open', 'up', 'smirk', ())},
    'sweet': {'calm': ('open', 'flat', 'smile', ()), 'happy': ('happy', 'up', 'smile', ('blush',)), 'laugh': ('happy', 'up', 'grin', ('blush',)), 'angry': ('happy', 'angry', 'smile', ('vein',)), 'special': ('happy', 'angry', 'smirk', ('glow',))},
    'soft': {'calm': ('open', 'worried', 'tiny', ()), 'happy': ('happy', 'up', 'smile', ('blush',)), 'special': ('open', 'angry', 'smile', ('glow',))},
    'blank': {'calm': ('half', 'flat', 'tiny', ()), 'happy': ('open', 'up', 'smile', ()), 'special': ('half', 'angry', 'flat', ('glow',))},
}

# ---- extra headgear / marks added for the 100-roster
@hg('odango')
def _(b, c='#f7d447'): return paint(ell(49, 20, 5.5, 5) | ell(76, 20, 5.5, 5), R(c, hi=lighten(c, .3), outline=darken(c, .6)), hi_band=1, sh_band=1)
@hg('headset')
def _(b, c='#2a2a34'):
    L = [paint(ell(CX, 30, 21, 17) & ~ell(CX, 30, 18.5, 14.5) & (Y <= 30), R(c), hi_band=1, sh_band=1), paint(ell(43, 40, 3.5, 5) | ell(82, 40, 3.5, 5), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=1)]
    a = blank(); px(a, hexc(c), [(43, 46), (44, 47), (46, 49), (50, 51), (54, 51)]); return over(*L, Image.fromarray(a))
@hg('cigarette')
def _(b, c='#f4f0e8'):
    a = blank(); px(a, hexc(c), hl(66, 72, 51)); px(a, hexc('#e07a3a'), [(73, 51)]); px(a, hexc('#b8b8c8', 180), [(74, 49), (75, 47)]); return Image.fromarray(a)
MARKS['freckles'] = [dict(color='#d08a78', pts=[(52, 46), (54, 47), (53, 48), (73, 46), (71, 47), (72, 48)])]
MARKS['tri_cheeks'] = [dict(color='#d04a58', pts=[(51, 45), (52, 45), (52, 46), (51, 47), (52, 47), (53, 47), (74, 45), (73, 45), (73, 46), (74, 47), (73, 47), (72, 47)])]
MARKS['sukuna'] = [dict(color='#3a2a4a', pts=[(52, y) for y in range(46, 52)] + [(73, y) for y in range(46, 52)] + hl(55, 57, 47) + hl(68, 70, 47) + [(51, 44), (74, 44)])]
MARKS['paint_red'] = [dict(color='#d04a58', pts=[(53, 41), (54, 40), (55, 40), (70, 40), (71, 40), (72, 41), (52, 42), (73, 42)])]
MARKS['star_tear'] = [dict(color='#e04a78', pts=[(53, 46), (52, 47), (53, 47), (54, 47), (53, 48), (72, 47), (72, 48), (72, 49)])]
MARKS['scar_nose'] = [dict(color='#b9566a', pts=[(62, 43), (63, 44), (62, 45), (63, 46)])]
MARKS['fang_cheek'] = [dict(color='#f4f4f4', pts=[(60, 51), (65, 51)])]
MARKS['tattoo_arm'] = []
