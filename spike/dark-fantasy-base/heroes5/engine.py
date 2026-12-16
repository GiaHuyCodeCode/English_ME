"""Layered pixel hero engine on the user's soft pale-pink bases. Throwaway spike (not product code).
Layers (back->front): hair_back, body, outfit, face, hair_front, headgear, accessories, fx."""
import colorsys, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '..')
import make_base as mb

W = H = 128
Y = np.arange(H)[:, None] * np.ones((1, W), int)
X = np.ones((H, 1), int) * np.arange(W)[None, :]
CX = 62.5

def hexc(h, a=255): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
def _hls(h):
    r, g, b = [v / 255 for v in hexc(h)[:3]]; return colorsys.rgb_to_hls(r, g, b)
def _rgb(hh, l, s): r, g, b = colorsys.hls_to_rgb(hh % 1, max(0, min(1, l)), max(0, min(1, s))); return (int(r * 255), int(g * 255), int(b * 255), 255)
def _toward(h, target, amt):
    d = ((target - h + .5) % 1) - .5
    return h + max(-amt, min(amt, d))
def make_ramp(base, hi=None, outline=None):
    """auto ramp: warm highlight, shadows pulled toward violet, dark outline of the same hue (soft, not black)."""
    h, l, s = _hls(base)
    d = dict(base=hexc(base))
    d['hi'] = hexc(hi) if hi else _rgb(_toward(h, .12, .02), l + .15, s)
    d['shade'] = _rgb(_toward(h, .76, .035), l * .8, min(1, s * 1.02))
    d['deep'] = _rgb(_toward(h, .76, .07), l * .58, min(1, s * .95))
    d['rim'] = _rgb(.62, min(.85, l + .25), .45)
    d['detail'] = d['deep']
    d['out'] = hexc(outline) if outline else _rgb(_toward(h, .78, .08), l * .3, min(1, s * .85))
    d['out_lit'] = d['out'] if outline else _rgb(_toward(h, .78, .06), l * .42, min(1, s * .85)); d['out_dark'] = _rgb(_toward(h, .78, .08), l * .18, s * .7)
    return d

def paint(S, ramp, **kw):
    saved = dict(mb.RGB); mb.RGB.update(ramp)
    try: return Image.fromarray(mb.paint(S, 'x', **kw))
    finally: mb.RGB.clear(); mb.RGB.update(saved)

def poly(*pts):
    im = Image.new('L', (W * 8, H * 8), 0); ImageDraw.Draw(im).polygon([(x * 8, y * 8) for x, y in pts], fill=255)
    return np.array(im.resize((W, H), Image.BOX)) > 127
def ell(cx, cy, rx, ry): return ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1.0
def spike(x0, y0, x1, y1, tx, ty): return poly((x0, y0), (x1, y1), (tx, ty))
def over(*ls):
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for l in ls:
        if l is not None: c.alpha_composite(l)
    return c
def blank(): return np.zeros((H, W, 4), np.uint8)
def px(a, color, pts):
    for x, y in pts:
        if 0 <= x < W and 0 <= y < H: a[y, x] = color
def hl(x0, x1, y): return [(x, y) for x in range(x0, x1 + 1)]
def rect(x0, y0, x1, y1): return [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]

class Body:
    def __init__(self, sex):
        self.sex = sex
        img = Image.open(f'{sex}_base_128.png').convert('RGBA'); a = np.array(img)
        m = a[..., 3] > 120
        nb = sum(mb.shift(m, dx, dy).astype(int) for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)])
        m = m & (nb >= 2); a[..., 3] = np.where(m, 255, 0)
        edge = m & ~(mb.shift(m, 1, 0) & mb.shift(m, -1, 0) & mb.shift(m, 0, 1) & mb.shift(m, 0, -1))
        a[edge, :3] = (176, 134, 150)
        self.img = Image.fromarray(a); self.M = m
        self.head = m & (Y <= 55)
        if sex == 'male':
            self.torso_poly = poly((47, 59), (80, 59), (79, 66), (75, 72), (72, 82), (75, 88), (52, 88), (55, 82), (52, 72), (48, 66))
        else:
            self.torso_poly = poly((50, 59), (75, 59), (74, 67), (71, 75), (74, 88), (52, 88), (54, 75), (51, 67))
        core = poly((53, 60), (72, 60), (71, 72), (70, 88), (55, 88), (54, 72)) if sex == 'male' else poly((54, 60), (71, 60), (70, 72), (70, 88), (55, 88), (55, 72))
        self.core = core
    def T(self, y0, y1): return self.M & self.torso_poly & (Y >= y0) & (Y <= y1)
    def arms(self, y0=58, y1=92): return self.M & ~self.core & (Y >= y0) & (Y <= y1) & (Y <= 90) & (((X < 54) | (X > 71)) | (Y < 66))
    def sleeves(self, y1): return self.M & (Y >= 60) & (Y <= y1) & ~self.core & ((X < 54) | (X > 71))
    def legs(self, y0, y1): return self.M & (Y >= y0) & (Y <= y1) & (X >= 47) & (X <= 81) & (Y >= 84)
    def hips(self, y0=83, y1=92): return self.M & (Y >= y0) & (Y <= y1) & (X >= 49) & (X <= 78)
    def feet(self, y0=115): return self.M & (Y >= y0)
    def opening(self, y0=61, grow=.22, mn=1, mx=5): return (np.abs(X - 63) < np.clip(mn + (Y - y0) * grow, mn, mx)) & (Y >= y0)

# ------------------------------------------------------------------ faces
DK = hexc('#2a1e34'); WH = hexc('#fbf2f0'); PINK = hexc('#e07a8a'); TEETH = hexc('#fbf2f0'); MOUTHC = hexc('#5a2236'); TONGUE = hexc('#e8788a')
EY = 41                      # top row of the eye boxes
EL, ER = 53, 68              # left x of the two 5-wide eye boxes (centres 55 and 70; face centre 62.5)
TEMPL = {
    'big':   ["DDDDD", "DHIID", "DIIID", "DISID", "DSSSD", " DDD "],
    'dot':   [" DDD ", "DHDDD", "DDDDD", "DDDDD", "DDDDD", " DDD "],
    'lash':  ["DDDDD", "DHIID", "DIIID", "DISID", "DSLSD", " DDD "],
    'sharp': ["DDDDD", "DIIID", "DISID", " DDD ", "     ", "     "],
}
def eye(a, side, style, mode, iris, shade, glow=None):
    x0 = EL if side < 0 else ER; outer = -1 if side < 0 else 1
    ix = (lambda c: x0 + c) if side < 0 else (lambda c: x0 + (4 - c))      # mirror columns for the right eye so lashes go outward
    iris = hexc(iris); shade = hexc(shade); light = hexc('#ffffff')
    cmap = dict(D=DK, I=iris, S=shade, H=WH, L=light)
    if glow: cmap.update(I=hexc(glow), S=hexc(glow), H=WH)
    def draw(rows, y0=EY, skip=()):
        for r, row in enumerate(rows):
            for c, ch in enumerate(row):
                if ch != ' ' and (r, c) not in skip: a[y0 + r, ix(c)] = cmap[ch]
    if mode == 'happy':       # ^ arc
        px(a, DK, [(ix(0), EY + 4), (ix(1), EY + 3), (ix(2), EY + 2), (ix(3), EY + 3), (ix(4), EY + 4)]); px(a, DK, [(ix(1), EY + 4), (ix(3), EY + 4)] if style == 'lash' else [])
        if style == 'lash': px(a, DK, [(ix(4) + outer, EY + 3)])
    elif mode == 'closed':    # u arc (calm eyes shut / blink)
        px(a, DK, [(ix(0), EY + 3), (ix(1), EY + 4), (ix(2), EY + 4), (ix(3), EY + 4), (ix(4), EY + 3)])
        if style == 'lash': px(a, DK, [(ix(4) + outer, EY + 2)])
    elif mode == 'half':
        rows = TEMPL[style]; draw(rows[2:] if style != 'sharp' else rows[1:], EY + 2 if style != 'sharp' else EY + 2)
        px(a, DK, [(ix(c), EY + 2) for c in range(5)]) if style != 'sharp' else None
    elif mode == 'wide':
        for r in range(6):
            for c in range(5):
                edge = r in (0, 5) or c in (0, 4)
                if (r in (0, 5) and c in (0, 4)): continue
                a[EY + r - 0, ix(c)] = DK if edge else WH
        px(a, iris if not glow else hexc(glow), rect(ix(1) if side < 0 else ix(3), EY + 2, (ix(3) if side < 0 else ix(1)), EY + 4)); px(a, DK, [(ix(2), EY + 3)])
    elif mode == 'x':
        px(a, DK, [(ix(0), EY + 1), (ix(1), EY + 2), (ix(2), EY + 3), (ix(3), EY + 4), (ix(4), EY + 5), (ix(4), EY + 1), (ix(3), EY + 2), (ix(1), EY + 4), (ix(0), EY + 5)])
    elif mode == 'glare':     # top row dropped + flat heavy lid, inner corner pulled down
        rows = TEMPL[style]; draw(rows[1:], EY + 1)
        px(a, DK, [(ix(c), EY + 1) for c in range(5)] + [(ix(4), EY + 2)] + ([(ix(3), EY + 2)] if style != 'sharp' else []))
    elif mode == 'sad':
        rows = TEMPL[style]; draw(rows); px(a, hexc('#bfe3ff'), [(ix(2), EY + 1)]); px(a, WH, [(ix(1), EY + 2)])
    else:                     # open
        draw(TEMPL[style])
        if glow:
            for dx, dy in [(-1, 1), (-1, 3), (5, 1), (5, 3), (2, -1), (2, 6)]: px(a, tuple(list(hexc(glow)[:3]) + [150]), [(ix(0) + (dx if side < 0 else -dx) if False else (ix(0) + dx * (1 if side < 0 else -1)), EY + dy)])

def brows(a, kind, color, thick=1):
    c = hexc(color); y = EY - 3
    L = {'flat': [(53, y), (54, y), (55, y), (56, y)], 'up': [(53, y - 1), (54, y - 2), (55, y - 2), (56, y - 1)],
         'angry': [(53, y - 1), (54, y - 1), (55, y), (56, y + 1)], 'worried': [(53, y + 1), (54, y), (55, y - 1), (56, y - 1)],
         'hurt': [(53, y), (54, y - 1), (55, y - 1), (56, y)], 'none': []}.get(kind, [])
    for (x, yy_) in L:
        pts = [(x, yy_)] + ([(x, yy_ + 1)] if thick > 1 else [])
        px(a, c, pts); px(a, c, [(125 - x, p[1]) for p in pts])   # mirror about 62.5

def mouth(a, kind, tongue=True):
    m = MOUTHC; t = TEETH; mx = 62     # centre seam is between 62 and 63
    S = lambda pts, col: px(a, col, pts)
    if kind == 'smile':
        S([(58, 49), (59, 50), (60, 51), (61, 51), (62, 51), (63, 51), (64, 51), (65, 51), (66, 50), (67, 49)], m)
    elif kind == 'grin':
        S(hl(58, 67, 49), m); S(hl(59, 66, 50), m); S(hl(60, 65, 51), m); S(hl(61, 64, 52), m)
        S(hl(59, 66, 49)[1:-1], t); S(hl(60, 65, 50), t) if False else None
        S(hl(61, 64, 51), TONGUE if tongue else m)
    elif kind == 'laugh':
        S(hl(57, 68, 48), m); S(hl(58, 67, 49), m); S(hl(58, 67, 50), m); S(hl(59, 66, 51), m); S(hl(60, 65, 52), m)
        S(hl(58, 67, 48), t); S(hl(59, 66, 49), t); S(hl(60, 65, 51), TONGUE); S(hl(61, 64, 52), TONGUE)
    elif kind == 'shout':
        S(rect(58, 48, 67, 53), m); S(hl(59, 66, 48), t); S(hl(60, 65, 53)[1:-1], TONGUE); S(hl(61, 64, 52), TONGUE)
    elif kind == 'smirk':
        S([(59, 51), (60, 51), (61, 51), (62, 50), (63, 50), (64, 49), (65, 49), (66, 48)], m)
    elif kind == 'frown':
        S([(59, 52), (60, 51), (61, 50), (62, 50), (63, 50), (64, 50), (65, 51), (66, 52)], m)
    elif kind == 'o':
        S([(61, 49), (62, 49), (63, 49), (60, 50), (64, 50), (60, 51), (64, 51), (61, 52), (62, 52), (63, 52)], m); S([(61, 50), (62, 50), (63, 50), (61, 51), (62, 51), (63, 51)], hexc('#8a3448'))
    elif kind == 'teeth':       # gritted
        S(rect(58, 49, 67, 52), m); S(rect(59, 50, 66, 51), t); S([(62, 50), (62, 51), (65, 50), (65, 51), (59, 50)][:2], m)
        S(hl(58, 67, 49), m)
    elif kind == 'flat':
        S(hl(60, 65, 51), m)
    elif kind == 'tiny':
        S(hl(61, 64, 51), m)
    elif kind == 'fang':        # cold smirk w/ fang
        S([(59, 51), (60, 51), (61, 51), (62, 50), (63, 50), (64, 49), (65, 49), (66, 48)], m); S([(63, 51)], t)

EXPR = {   # name: (eye mode, brow, mouth, extras)
    'calm':      ('open', 'flat', 'smile', ()),
    'happy':     ('happy', 'up', 'grin', ('blush',)),
    'laugh':     ('happy', 'up', 'laugh', ()),
    'focus':     ('glare', 'angry', 'flat', ()),
    'angry':     ('glare', 'angry', 'teeth', ('vein',)),
    'shout':     ('glare', 'angry', 'shout', ()),
    'smirk':     ('open', 'up', 'smirk', ()),
    'surprised': ('wide', 'up', 'o', ('sweat',)),
    'hurt':      ('x', 'hurt', 'frown', ()),
    'sad':       ('sad', 'worried', 'frown', ('tears',)),
    'sleepy':    ('half', 'flat', 'tiny', ()),
    'special':   ('open', 'angry', 'smirk', ('glow',)),
}
def face(hero, name, blink=False, dx=0, dy=0, part='main'):
    st = hero['eyes']; ex = dict(EXPR); ex.update(hero.get('expr_over', {}))
    em, bk, mk, extras = ex[name]
    a = blank(); style = st['style']
    if blink and em == 'open': em = 'closed'
    glow = st.get('glow') if 'glow' in extras else None
    eye(a, -1, style, em, st['iris'], st['shade'], glow); eye(a, 1, style, em, st['iris'], st['shade'], glow)
    if part == 'brows':
        a = blank(); brows(a, bk, hero.get('brow', '#2a1e34'), hero.get('brow_thick', 1)); return Image.fromarray(a)
    mouth(a, mk)
    for f in hero.get('cheek', []): px(a, hexc(f['color']), f['pts'])      # whiskers, scars... always on
    for e in extras:
        if e == 'blush': px(a, hexc('#f08ea0', 200), rect(50, 46, 52, 47) + rect(73, 46, 75, 47))
        if e == 'sweat': px(a, hexc('#9fd4ff'), [(77, 33), (77, 34), (76, 35), (77, 35), (78, 35), (77, 36)]); px(a, WH, [(77, 35)])
        if e == 'vein':  px(a, hexc('#e8404c'), [(74, 31), (75, 31), (74, 32), (76, 32), (75, 33), (76, 33), (74, 34), (73, 34)][:6])
        if e == 'tears': px(a, hexc('#bfe3ff'), [(54, 47), (54, 48), (55, 49), (71, 47), (71, 48), (70, 49)])
        if e == 'glow':  px(a, tuple(list(hexc(st.get('glow', '#c084fc'))[:3]) + [255]), [(52, 42), (58, 45), (67, 42), (73, 45)])
    img = Image.fromarray(a)
    if dx or dy: img = img.transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, -dy), resample=Image.NEAREST)
    return img

def build_hero(hero, expr='calm', blink=False, only=None):
    """returns composited sprite; only=set of layer names to include (for build-up sheet)"""
    body = Body(hero['sex']); L = {}
    L['hair_back'] = hero['hair_back'](body) if hero.get('hair_back') else None
    L['body'] = body.img
    L['outfit'] = hero['outfit'](body)
    L['face'] = face(hero, expr, blink)
    L['hair_front'] = hero['hair_front'](body) if hero.get('hair_front') else None
    L['brows'] = face(hero, expr, blink, part='brows')
    L['headgear'] = hero['headgear'](body) if hero.get('headgear') else None
    L['accessories'] = hero['accessories'](body) if hero.get('accessories') else None
    order = ['hair_back', 'body', 'outfit', 'face', 'hair_front', 'brows', 'headgear', 'accessories']
    return over(*[L[k] for k in order if (only is None or k in only)]), L
