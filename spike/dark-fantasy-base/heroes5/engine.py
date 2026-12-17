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

SKIN = dict(hi=hexc('#fff1ed'), base=hexc('#fde5df'), shade=hexc('#eec6c8'), deep=hexc('#cc9cae'), rim=hexc('#cdd3f2'), detail=hexc('#d6a8b4'),
            out=hexc('#b0869a'), out_lit=hexc('#c29cae'), out_dark=hexc('#8a6078'))
def sym62(rows):
    m = np.zeros((H, W), bool)
    for y, w in rows.items(): x0 = 63 - w // 2; m[y, x0:x0 + w] = True
    return m
def _interp_rows(pts):
    ys = sorted(pts); out = {}
    for p, q in zip(ys, ys[1:]):
        for y in range(p, q + 1): out[y] = pts[p] + (pts[q] - pts[p]) * (y - p) / (q - p)
    return {y: int(round(w / 2)) * 2 for y, w in out.items()}
def body_geometry(sex='male'):
    """Hand-built heroic male body (100px figure: head 20-49, neck 50-52, shoulders 53, hips 84, feet 119)."""
    F = sex == 'female'
    torso = sym62(_interp_rows(({50: 8, 51: 8, 52: 16, 53: 22, 54: 24, 55: 26, 61: 26, 66: 24, 70: 21, 74: 18, 77: 16, 80: 18, 83: 22, 86: 24} if F else {50: 10, 51: 10, 52: 22, 53: 30, 54: 36, 55: 38, 61: 38, 66: 35, 70: 32, 74: 28, 78: 24, 82: 24, 84: 27, 86: 28})))
    core = sym62(_interp_rows({53: 14, 55: 18, 70: 16, 74: 14, 82: 14, 86: 18} if F else {53: 22, 55: 26, 70: 25, 74: 23, 82: 22, 86: 26}))
    pts = [(51.0, 58.5), (47.5, 68.5), (44.5, 77.5), (43.5, 82.5)] if F else [(46.0, 58.0), (42.0, 68.5), (39.6, 77.5), (38.8, 82.5)]
    rad = [3.0, 2.6, 2.2, 2.6] if F else [4.8, 4.2, 3.5, 4.0]
    arm = capsule(pts, rad)
    arms = arm | arm[:, ::-1][:, :]     # mirrored below
    # mirror about x=62.5 : x' = 125 - x
    armR = np.zeros_like(arm); armR[:, 125 - np.arange(W)[(125 - np.arange(W) >= 0) & (125 - np.arange(W) < W)]] = arm[:, np.arange(W)[(125 - np.arange(W) >= 0) & (125 - np.arange(W) < W)]]
    arms = arm | armR
    legL = np.zeros((H, W), bool)
    R_ = {84: (49, 62), 85: (49, 62), 86: (49, 62), 87: (49, 62), 88: (49, 62), 89: (49, 62), 90: (49, 61), 91: (50, 61), 92: (50, 61), 93: (50, 61), 94: (50, 60), 95: (50, 60), 96: (50, 60), 97: (50, 60), 98: (50, 60), 99: (50, 60),
          100: (51, 59), 101: (51, 59), 102: (51, 59), 103: (51, 59), 104: (51, 59), 105: (51, 58), 106: (51, 58), 107: (51, 58), 108: (51, 58), 109: (51, 58), 110: (51, 57), 111: (51, 57), 112: (51, 57), 113: (51, 57), 114: (51, 57),
          115: (50, 57), 116: (48, 57), 117: (46, 57), 118: (45, 56), 119: (45, 55)}
    for y, (x0, x1) in R_.items(): legL[y, x0 + ((2 if y < 95 else 3 if y <= 114 else 2) if F else 0):x1 + 1] = True
    legR = np.zeros_like(legL); legR[:, np.arange(W)[::-1][:]] = legL[:, :]   # plain mirror (x -> 127-x) then shift by -2 below
    legR = np.roll(legR, -2, axis=1)                                          # 127-x -> 125-x
    legs = legL | legR
    return torso, core, arms, legs
def capsule(pts, radii):
    S = 8; im = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(im)
    for (x, y), r in zip(pts, radii): d.ellipse([(x - r + .5) * S, (y - r + .5) * S, (x + r + .5) * S, (y + r + .5) * S], fill=255)
    for (p, q), (r1, r2) in zip(zip(pts, pts[1:]), zip(radii, radii[1:])):
        ang = np.arctan2(q[1] - p[1], q[0] - p[0]); nx, ny = -np.sin(ang), np.cos(ang)
        d.polygon([((p[0] + nx * r1 + .5) * S, (p[1] + ny * r1 + .5) * S), ((q[0] + nx * r2 + .5) * S, (q[1] + ny * r2 + .5) * S), ((q[0] - nx * r2 + .5) * S, (q[1] - ny * r2 + .5) * S), ((p[0] - nx * r1 + .5) * S, (p[1] - ny * r1 + .5) * S)], fill=255)
    return np.array(im.resize((W, H), Image.BOX)) > 127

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
        self.head = m & (Y <= 55)                       # the user's head (pre-warp) -> used by hair/hat shapes
        self.tm, self.cm, self.am, self.lm = body_geometry(sex)
        self.bm = self.tm | self.am | self.lm
        self.new_img = paint(self.bm, SKIN, hi_band=1, sh_band=2, strength=.8)
        self.torso_poly = self.tm
    def T(self, y0, y1): return self.tm & (Y >= y0) & (Y <= y1)
    def arms(self, y0=58, y1=92): return self.am & (Y >= y0) & (Y <= y1)
    def sleeves(self, y1): return self.am & ~self.cm & (Y <= y1)
    def legs(self, y0, y1): return self.lm & (Y >= y0) & (Y <= y1)
    def feet(self, y0=115): return self.lm & (Y >= y0)
    def opening(self, y0=61, grow=.22, mn=1, mx=5): return (np.abs(X - 62.5) < np.clip(mn + (Y - y0) * grow, mn, mx)) & (Y >= y0)

# ------------------------------------------------------------------ faces
DK = hexc('#2a1e34'); WH = hexc('#fbf2f0'); PINK = hexc('#e07a8a'); TEETH = hexc('#fbf2f0'); MOUTHC = hexc('#5a2236'); TONGUE = hexc('#e8788a')
EY = 42                      # top row of the eye boxes
EL, ER = 55, 67              # left x of the two 4-wide eye boxes (face centre 62.5)
TEMPL = {
    'big':   ["DDDD", "DHID", "DIID", "DSSD", " DD "],
    'dot':   [" DD ", "HDDD", "DDDD", "DDDD", " DD "],
    'lash':  ["DDDD", "DHID", "DIID", "DSLD", " DD "],
    'sharp': ["DDDD", "DIID", " DD ", "    ", "    "],
}
def eye(a, side, style, mode, iris, shade, glow=None):
    """4 wide x 5 tall eye. columns are mirrored on the right eye so lashes/slants always point outward."""
    x0 = EL if side < 0 else ER
    ix = (lambda c: x0 + c) if side < 0 else (lambda c: x0 + (3 - c))
    outer = -1 if side < 0 else 1
    iris = hexc(iris); shade = hexc(shade); light = hexc('#ffffff')
    cmap = dict(D=DK, I=iris, S=shade, H=WH, L=light)
    if glow: cmap.update(I=hexc(glow), S=hexc(glow))
    def draw(rows, y0=EY):
        for r, row in enumerate(rows):
            for c, ch in enumerate(row):
                if ch != ' ': a[y0 + r, ix(c)] = cmap[ch]
    if mode == 'happy':        # ^ arc
        px(a, DK, [(ix(0), EY + 3), (ix(1), EY + 2), (ix(2), EY + 2), (ix(3), EY + 3)])
        if style == 'lash': px(a, DK, [(ix(3) + outer, EY + 2)])
    elif mode == 'closed':
        px(a, DK, [(ix(0), EY + 2), (ix(1), EY + 3), (ix(2), EY + 3), (ix(3), EY + 2)])
        if style == 'lash': px(a, DK, [(ix(3) + outer, EY + 2)])
    elif mode == 'half':
        draw(TEMPL[style][2:] if style != 'sharp' else TEMPL[style][1:], EY + 2); px(a, DK, [(ix(c), EY + 1) for c in range(4)])
    elif mode == 'wide':
        for r in range(5):
            for c in range(4):
                if r in (0, 4) and c in (0, 3): continue
                a[EY + r, ix(c)] = DK if (r in (0, 4) or c in (0, 3)) else WH
        px(a, iris if not glow else hexc(glow), [(ix(1), EY + 2), (ix(2), EY + 2), (ix(1), EY + 3), (ix(2), EY + 3)]); px(a, DK, [(ix(1), EY + 2)])
    elif mode == 'x':
        px(a, DK, [(ix(0), EY + 1), (ix(1), EY + 2), (ix(2), EY + 3), (ix(3), EY + 4), (ix(3), EY + 1), (ix(2), EY + 2), (ix(1), EY + 3), (ix(0), EY + 4)])
    elif mode == 'glare':      # heavy flat lid, inner corner pulled down
        draw(TEMPL[style][1:], EY + 1)
        px(a, DK, [(ix(c), EY + 1) for c in range(4)] + [(ix(3), EY + 2)])
    elif mode == 'sad':
        draw(TEMPL[style]); px(a, hexc('#bfe3ff'), [(ix(1), EY + 1)]); px(a, WH, [(ix(0), EY + 2)])
    else:
        draw(TEMPL[style])
        if glow:
            for dx, dy in [(-1, 1), (-1, 3), (4, 1), (4, 3), (1, -1), (1, 5)]: px(a, tuple(list(hexc(glow)[:3]) + [150]), [(ix(0) + dx * (1 if side < 0 else -1), EY + dy)])

def brows(a, kind, color, thick=1):
    c = hexc(color); y = EY - 3
    L = {'flat': [(55, y), (56, y), (57, y)], 'up': [(55, y), (56, y - 1), (57, y - 1)],
         'angry': [(55, y - 1), (56, y), (57, y + 1)], 'worried': [(55, y + 1), (56, y), (57, y - 1)],
         'hurt': [(55, y), (56, y - 1), (57, y)], 'none': []}.get(kind, [])
    for (x, yy_) in L:
        pts = [(x, yy_)] + ([(x, yy_ + 1)] if thick > 1 else [])
        px(a, c, pts); px(a, c, [(125 - x, p[1]) for p in pts])

def mouth(a, kind, tongue=True):
    m = MOUTHC; t = TEETH
    S = lambda pts, col: px(a, col, pts)
    if kind == 'smile':
        S([(59, 49), (60, 50), (61, 50), (62, 50), (63, 50), (64, 50), (65, 50), (66, 49)], m)
    elif kind == 'grin':
        S(hl(59, 66, 49), m); S(hl(60, 65, 50), m); S(hl(61, 64, 51), m); S(hl(60, 65, 49)[1:-1], t); S(hl(62, 63, 51), TONGUE if tongue else m)
    elif kind == 'laugh':
        S(hl(58, 67, 48), m); S(hl(59, 66, 49), m); S(hl(59, 66, 50), m); S(hl(60, 65, 51), m); S(hl(59, 66, 48)[1:-1], t); S(hl(61, 64, 51), TONGUE); S(hl(61, 64, 50), TONGUE)
    elif kind == 'shout':
        S(rect(59, 48, 66, 52), m); S(hl(60, 65, 48), t); S(hl(61, 64, 52), TONGUE); S(hl(62, 63, 51), TONGUE)
    elif kind == 'smirk':
        S([(60, 50), (61, 50), (62, 50), (63, 49), (64, 49), (65, 48)], m)
    elif kind == 'frown':
        S([(60, 51), (61, 50), (62, 50), (63, 50), (64, 50), (65, 51)], m)
    elif kind == 'o':
        S([(62, 49), (63, 49), (61, 50), (64, 50), (62, 51), (63, 51)], m); S([(62, 50), (63, 50)], hexc('#8a3448'))
    elif kind == 'teeth':
        S(rect(59, 49, 66, 51), m); S(rect(60, 50, 65, 50), t); S([(63, 50)], m); S(hl(59, 66, 49), m)
    elif kind == 'flat':
        S(hl(60, 65, 50), m)
    elif kind == 'tiny':
        S(hl(61, 64, 50), m)
    elif kind == 'fang':
        S([(60, 50), (61, 50), (62, 50), (63, 49), (64, 49), (65, 48)], m); S([(62, 51)], t)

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
        if e == 'blush': px(a, hexc('#f08ea0', 200), rect(52, 46, 54, 47) + rect(71, 46, 73, 47))
        if e == 'sweat': px(a, hexc('#9fd4ff'), [(75, 34), (75, 35), (74, 36), (75, 36), (76, 36), (75, 37)]); px(a, WH, [(75, 36)])
        if e == 'vein':  px(a, hexc('#e8404c'), [(74, 31), (75, 31), (74, 32), (76, 32), (75, 33), (76, 33), (74, 34), (73, 34)][:6])
        if e == 'tears': px(a, hexc('#bfe3ff'), [(55, 48), (55, 49), (56, 50), (70, 48), (70, 49), (69, 50)])
        if e == 'glow':  px(a, tuple(list(hexc(st.get('glow', '#c084fc'))[:3]) + [255]), [(54, 43), (59, 46), (66, 43), (71, 46)])
    img = Image.fromarray(a)
    if dx or dy: img = img.transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, -dy), resample=Image.NEAREST)
    return img

# ------------------------------------------------------------------ proportions: smaller head, bulkier male body
DELR = (22, 26, 31, 36, 41); DELC = (47, 51, 74, 78); NECK_Y = 54      # head 36x36 -> 32x31, chin stays on the neck
def head_warp(img, on=True):
    if not on: return img
    A = np.array(img); out = np.zeros_like(A)
    rmap = {}
    for y in range(H):
        if y <= NECK_Y:
            if y in DELR: continue
            rmap[y] = y + sum(1 for d in DELR if d > y)
        else: rmap[y] = y
    cmap = {}
    for x in range(W):
        if x in DELC: continue
        cmap[x] = x - sum(1 for d in DELC if d < x) + len(DELC) // 2
    ys = np.array(list(rmap)); ny = np.array([rmap[y] for y in ys]); xs = np.array(list(cmap)); nx = np.array([cmap[x] for x in xs])
    out[np.ix_(ny, nx)] = A[np.ix_(ys, xs)]
    return Image.fromarray(out)

BULK = {54: 1.0, 58: 1.16, 62: 1.36, 72: 1.34, 82: 1.28, 88: 1.18, 100: 1.14, 119: 1.1}
def body_warp(img, sex, cx=63.0):
    if sex != 'male': return img
    A = np.array(img); out = np.zeros_like(A)
    ks = sorted(BULK)
    for y in range(H):
        f = np.interp(y, ks, [BULK[k] for k in ks]) if y >= 54 else 1.0
        for x in range(W):
            sx = int(round(cx + (x - cx) / f))
            if 0 <= sx < W: out[y, x] = A[y, sx]
    return Image.fromarray(out)

def muscle(body):
    """pecs / abs / clavicle / quads drawn on the male skin before the bulk warp (only shows where the outfit is open)."""
    a = np.array(body.img); M = body.M
    sh = (205, 150, 168, 255); dp = (170, 112, 136, 255); hi = (255, 236, 230, 255)
    P = lambda col, pts: [a.__setitem__((y, x), col) for x, y in pts if M[y, x]]
    P(sh, hl(55, 61, 69) + hl(66, 72, 69) + [(54, 68), (73, 68)]); P(dp, hl(56, 60, 70) + hl(67, 71, 70))      # lower pec edge
    P(sh, [(58, 61), (59, 61), (60, 62), (66, 62), (67, 61), (68, 61)])                                         # clavicle
    P(sh, [(63, y) for y in range(63, 70)])                                                                     # sternum line
    for y in (73, 76, 79): P(sh, [(60, y), (61, y), (62, y), (65, y), (66, y), (67, y)])                         # abs
    P(sh, [(63, y) for y in range(71, 82)]); P(hi, [(59, 66), (60, 66), (66, 66), (67, 66)])                    # linea alba + pec highlight
    P(sh, [(51, 66), (51, 67), (51, 68), (75, 66), (75, 67), (75, 68)])                                         # deltoid edge
    P(sh, [(55, y) for y in range(92, 100)] + [(71, y) for y in range(92, 100)])                                # quads
    body.img = Image.fromarray(a)

HEAD_UP = 5
FEM_DEL = (55, 56, 57, 64, 68, 72, 76, 80); FEM_DUP = (90, 94, 98, 102, 106, 110, 113, 116)
def edit_rows(img, delete, dup):
    A = np.array(img); rows = []
    for y in range(H):
        if y in delete: continue
        rows.append(y)
        if y in dup: rows.append(y)
    out = np.zeros_like(A); out[:len(rows)] = A[rows]
    return Image.fromarray(out)
def lift(img, n=HEAD_UP):
    A = np.array(img); out = np.zeros_like(A); out[:H - n] = A[n:]; return Image.fromarray(out)

def skin_ramp(hexc_):
    r = make_ramp(hexc_); r['out'] = _rgb(_hls(hexc_)[0] + .03, _hls(hexc_)[1] * .62, .3); r['out_lit'] = r['out']; r['out_dark'] = _rgb(_hls(hexc_)[0] + .03, _hls(hexc_)[1] * .42, .25)
    return r
def recolor_skin(img, hexc_):
    r = skin_ramp(hexc_); A = np.array(img).astype(float); out = np.array(img)
    lum = (A[..., 0] * .3 + A[..., 1] * .59 + A[..., 2] * .11)
    t = np.clip((lum - 140) / (248 - 140), 0, 1)
    stops = [r['out'], r['deep'], r['shade'], r['base'], r['hi']]; xs = [0, .18, .55, .82, 1.0]
    for ch in range(3): out[..., ch] = np.interp(t, xs, [c[ch] for c in stops]).astype(np.uint8)
    out[..., 3] = np.array(img)[..., 3]; return Image.fromarray(out)

def build_hero(hero, expr='calm', blink=False, only=None, scale_head=True):
    """(sprite, layers). Head: user's head scaled smaller and lifted 5px. Male body: hand-drawn. Female body: user's, re-proportioned."""
    body = Body(hero['sex']); A = np.array(body.img)
    skin_head = A.copy(); skin_head[NECK_Y + 1:] = 0; skin_head = Image.fromarray(skin_head)
    skin_body = body.new_img
    if hero.get('skin'):
        skin_body = paint(body.bm, skin_ramp(hero['skin']), hi_band=1, sh_band=2, strength=.8); skin_head = recolor_skin(skin_head, hero['skin'])
    L = {}
    L['hair_back'] = hero['hair_back'](body) if hero.get('hair_back') else None
    L['body'] = skin_body
    L['cape'] = hero['cape'](body) if hero.get('cape') else None
    L['outfit'] = hero['outfit'](body)
    L['bodyacc'] = hero['bodyacc'](body) if hero.get('bodyacc') else None
    L['head'] = skin_head
    L['face'] = face(hero, expr, blink)
    L['hair_front'] = hero['hair_front'](body) if hero.get('hair_front') else None
    L['brows'] = face(hero, expr, blink, part='brows')
    L['headgear'] = hero['headgear'](body) if hero.get('headgear') else None
    L['accessories'] = hero['accessories'](body) if hero.get('accessories') else None
    L['fx'] = hero['fx'](body) if hero.get('fx') else None
    inc = lambda k: L[k] is not None and (only is None or k in only or (k == 'head' and 'body' in only))
    bodyg = over(*[L[k] for k in ('cape', 'body', 'outfit', 'bodyacc') if inc(k)])
    headg = over(*[L[k] for k in ('head', 'face', 'hair_front', 'brows', 'headgear', 'accessories') if inc(k)])
    headg = lift(head_warp(headg, scale_head))
    back = lift(head_warp(L['hair_back'], scale_head)) if inc('hair_back') else None
    fx = L['fx'] if inc('fx') else None
    return over(back, bodyg, headg, fx), L
