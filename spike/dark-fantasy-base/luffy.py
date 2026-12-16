"""Luffy (Mũ Rơm) built as pixel layers on the dark-fantasy male base. Throwaway spike."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw
import make_base as mb
from make_base import W, H, build, mirror, shift, edge_ring, sym, ORDER, ORDER_ARMS_FRONT

def hexc(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def ramp(hi, base, shade, deep, rim, out, out_lit=None, out_dark=None):
    return dict(hi=hexc(hi), base=hexc(base), shade=hexc(shade), deep=hexc(deep), rim=hexc(rim), detail=hexc(deep),
                out=hexc(out), out_lit=hexc(out_lit or out), out_dark=hexc(out_dark or out))
RAMPS = dict(
    vest=ramp('#d4505e', '#a52a3c', '#741f33', '#4a1428', '#8a88c0', '#2a0c1c', '#3d1224'),
    shorts=ramp('#5d7ec2', '#3a5a9e', '#2b3f78', '#1c2850', '#7e9ad0', '#101830', '#1a2548'),
    sash=ramp('#f0d478', '#cfa84a', '#9a7634', '#5e4424', '#c8c8e0', '#2c1e14', '#4a3418'),
    hat=ramp('#f2d78a', '#d4aa52', '#a2793a', '#634523', '#c0c8e0', '#2c1e14', '#4a3418'),
    band=ramp('#e0505a', '#b02a3a', '#7a1f33', '#4a1428', '#8a88c0', '#2a0c1c'),
    hair=ramp('#4a4468', '#262238', '#17141f', '#0c0a12', '#5a78b0', '#07050b'),
    sandal=ramp('#a87a52', '#7c5638', '#573b2a', '#38241c', '#8a88c0', '#1c120e'),
)
def paint_r(S, name, **kw):
    saved = dict(mb.RGB); mb.RGB.update(RAMPS[name])
    try: return mb.paint(S, name, **kw)
    finally: mb.RGB.clear(); mb.RGB.update(saved)

def over(*layers):
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for l in layers:
        if l is not None: c.alpha_composite(Image.fromarray(l) if isinstance(l, np.ndarray) else l)
    return c
def alpha(a): return a[..., 3] > 0
def yy(): return np.arange(H)[:, None] * np.ones((1, W), int)
def xx(): return np.ones((H, 1), int) * np.arange(W)[None, :]
def ell(cx, cy, rx, ry):
    return ((xx() - cx) / rx) ** 2 + ((yy() - cy) / ry) ** 2 <= 1.0
def px(arr, color, coords):
    for x, y in coords:
        if 0 <= x < W and 0 <= y < H: arr[y, x] = color
def rect(x0, y0, x1, y1): return [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
def hl(x0, x1, y): return [(x, y) for x in range(x0, x1 + 1)]

def luffy_parts():
    base = build('male'); P = {k: v.copy() for k, v in base.items()}
    A = {k: alpha(v) for k, v in base.items()}
    Y, X = yy(), xx()
    # ---- torso: open vest, sash, shorts top
    T = A['torso']
    half = np.clip(1 + (Y - 60) * 0.22, 1, 5)                   # opening grows downward
    opening = (np.abs(X - 63.5) < half) & (Y >= 61)
    vest = T & (Y >= 58) & (Y <= 80) & ~opening
    sash = T & (Y >= 79) & (Y <= 83)
    shorts_t = T & (Y >= 84)
    P['torso'] = over(P['torso'], paint_r(shorts_t, 'shorts', hi_band=1, sh_band=2), paint_r(vest, 'vest'), paint_r(sash, 'sash', strength=.5))
    # X scar on chest (inside the opening) + belly line stays from skin
    sc = np.zeros((H, W, 4), np.uint8)
    for (x, y) in [(60, 66), (61, 67), (62, 68), (65, 66), (64, 67), (63, 68), (63, 69), (62, 70), (61, 71), (64, 70), (65, 71)]: pass
    arr = np.array(P['torso'])
    scar = (110, 46, 66, 255)
    px(arr, scar, [(61, 66), (62, 67), (63, 68), (64, 69), (65, 70), (65, 66), (64, 67), (62, 69), (61, 70)])
    P['torso'] = Image.fromarray(arr)
    # ---- legs: shorts to y<=102, sandals on feet
    for k in ('legL', 'legR'):
        L = A[k]
        sh = L & (Y <= 102); sandal = L & (Y >= 116)
        img = over(P[k], paint_r(sh, 'shorts', hi_band=1, sh_band=2), paint_r(sandal, 'sandal', hi_band=1, sh_band=1))
        arr = np.array(img)
        px(arr, (24, 16, 12, 255), hl(48 if k == 'legL' else 66, 60 if k == 'legL' else 78, 102)[:0])
        P[k] = Image.fromarray(arr)
    # shorts hem line
    for k in ('legL', 'legR'):
        arr = np.array(P[k]); m = alpha(arr) & (Y == 102)
        arr[m] = hexc('#101830'); P[k] = Image.fromarray(arr)
    # ---- head: hair, hat
    Hd = A['head']
    hair = Hd & (Y <= 44) & ((Y <= 32) | (np.abs(X - 63.5) >= 15.5 + (Y - 32) * 0.0)) & (Y >= 22)
    # messy fringe pointing down under the hat brim
    for x0, x1, d in [(50, 52, 4), (53, 55, 2), (57, 59, 3), (61, 63, 5), (65, 67, 2), (69, 71, 4), (73, 75, 3)]:
        hair |= Hd & (X >= x0) & (X <= x1) & (Y > 32) & (Y <= 32 + d)
    sideburn = Hd & (Y >= 32) & (Y <= 43) & ((X <= 48) | (X >= 79))
    hair |= sideburn
    hat_c = ell(64, 17, 14.5, 10.5) & (Y <= 23)
    hat_b = ell(64, 25.5, 27, 5.2)
    band = hat_c & (Y >= 18) & (Y <= 22)
    crown = hat_c & ~band
    face = np.array(P['head'])
    img = over(P['head'], paint_r(hair, 'hair', hi_band=1, sh_band=1))
    img = over(img, paint_r(hat_b, 'hat', strength=.8), paint_r(crown, 'hat'), paint_r(band, 'band', hi_band=1, sh_band=1))
    P['head'] = img
    P = {k: (v if isinstance(v, Image.Image) else Image.fromarray(v)) for k, v in P.items()}
    return P, A

# ---------------------------------------------------------------- faces (drawn on a separate layer so we can swap)
EYE = (23, 18, 31, 255); WHITE = (240, 232, 236, 255); MOUTH = (70, 22, 38, 255); TEETH = (244, 236, 232, 255)
BROW = (23, 18, 31, 255); SCAR = (120, 52, 70, 255); BLUSH = (158, 100, 112, 255)
def face(kind='calm', blink=False):
    a = np.zeros((H, W, 4), np.uint8)
    # scar under left eye (viewer's left) — Luffy's mark
    px(a, SCAR, [(55, 44), (56, 45), (57, 45), (58, 46)] if kind != 'hurt' else [])
    ey = 40
    if blink or kind == 'hurt':
        if kind == 'hurt':
            for cx in (56, 71):
                px(a, EYE, [(cx - 2, ey - 1), (cx - 1, ey), (cx, ey + 1), (cx + 1, ey), (cx + 2, ey - 1), (cx - 2, ey + 3), (cx - 1, ey + 2), (cx + 1, ey + 2), (cx + 2, ey + 3)])
        else:
            for cx in (56, 71): px(a, EYE, hl(cx - 2, cx + 2, ey + 1))
    else:
        for cx in (56, 71):
            px(a, EYE, rect(cx - 1, ey - 1, cx + 1, ey + 3))      # big dot eye 3x5
            px(a, WHITE, [(cx - 1, ey - 1)])
    # brows
    if kind == 'focus' or kind == 'shout':
        px(a, BROW, [(53, ey - 4), (54, ey - 4), (55, ey - 3), (56, ey - 3), (57, ey - 2)] + [(74, ey - 4), (73, ey - 4), (72, ey - 3), (71, ey - 3), (70, ey - 2)])
    elif kind == 'hurt':
        px(a, BROW, [(53, ey - 3), (54, ey - 4), (55, ey - 4), (56, ey - 4)] + [(74, ey - 3), (73, ey - 4), (72, ey - 4), (71, ey - 4)])
    # mouth
    if kind == 'calm':
        px(a, MOUTH, hl(59, 68, 50) + [(58, 49), (69, 49)])
        px(a, TEETH, hl(60, 67, 51)); px(a, MOUTH, hl(61, 66, 52))
    elif kind == 'focus':
        px(a, MOUTH, hl(60, 67, 50) + [(59, 51), (68, 51)])
        px(a, TEETH, hl(61, 66, 51))
    elif kind == 'shout':
        px(a, MOUTH, rect(58, 49, 69, 53) + [(57, 50), (70, 50)])
        px(a, TEETH, hl(59, 68, 49)); px(a, (200, 70, 90, 255), hl(61, 66, 53))
        px(a, MOUTH, [(58, 49), (69, 49)])
    else:  # hurt
        px(a, MOUTH, hl(61, 66, 52) + [(60, 51), (67, 51)])
        px(a, BLUSH, hl(51, 53, 45) + hl(74, 76, 45))
    return Image.fromarray(a)

# ---------------------------------------------------------------- posing
PIV = dict(head=(63.5, 56), torso=(63.5, 86), armL=(46.5, 63), armR=(81.5, 63), legL=(57, 88), legR=(70, 88))
def xform(img, pivot, ang=0.0, stretch=1.0, tx=0.0, ty=0.0, flip=False):
    """Rotate (deg, screen-clockwise positive) + stretch along the limb's own axis + translate, nearest-neighbour."""
    px_, py_ = pivot; th = math.radians(ang)
    R = np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]])
    S = np.array([[1, 0], [0, stretch]])
    M = R @ S; Mi = np.linalg.inv(M)
    a, b, c, d = Mi[0, 0], Mi[0, 1], Mi[1, 0], Mi[1, 1]
    # PIL maps output (x,y) -> input: in = Mi @ (out - pivot - t) + pivot
    off_x = px_ - a * (px_ + tx) - b * (py_ + ty); off_y = py_ - c * (px_ + tx) - d * (py_ + ty)
    return img.transform((W, H), Image.AFFINE, (a, b, off_x, c, d, off_y), resample=Image.NEAREST)

def rubber_arm(sx, sy, ex, ey, r=3.5):
    """Stretched Gomu arm: constant-thickness pixel capsule + fist, painted with the skin ramp."""
    S = mb.capsule_chain([(sx, sy), ((sx + ex) / 2, (sy + ey) / 2), (ex - 3, ey)], [r + .4, r, r], extra=[(ex, ey, 5.4, 5.4)])
    img = Image.fromarray(mb.paint(S, 'arm', hi_band=1, sh_band=1, strength=.9))
    arr = np.array(img); fist = S & (xx() >= ex - 5)
    for dy_ in (-1, 0, 1): px(arr, (87, 68, 82, 255), [(int(ex) - 1, int(ey) + dy_ - 0)] if S[int(ey)+dy_, int(ex)-1] else [])
    return Image.fromarray(arr)

def pose(P, cfg, expr='calm', blink=False, arms_front=None):
    P = dict(P); cfg = dict(cfg)
    if isinstance(cfg.get('armR'), dict):
        spec = cfg.pop('armR'); P['armR'] = rubber_arm(81.5, 63 + spec.get('dy', 0), spec['x'], spec['y']); cfg['_front'] = True
    p = {k: xform(P[k], PIV[k], *(cfg.get(k, (0,)))) if k in cfg else P[k] for k in P}
    fc = face(expr, blink)
    if 'head' in cfg: fc = xform(fc, PIV['head'], *cfg['head'])
    order = ORDER_ARMS_FRONT if (arms_front if arms_front is not None else any(k in cfg for k in ('armL', 'armR', '_front'))) else ORDER
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k in order:
        c.alpha_composite(p[k] if isinstance(p[k], Image.Image) else Image.fromarray(p[k]))
        if k == 'head':
            c.alpha_composite(fc)
    return c
# cfg: part -> (angle, stretch, tx, ty)
POSES = {
    'Đứng yên': ({}, 'calm'),
    'Thủ thế': ({'armL': (-34, 1, -1, -1), 'armR': (34, 1, 1, -1), 'torso': (0, 1, 0, 0), 'head': (-2, 1, 0, 1)}, 'focus'),
    'Gomu Gomu Pistol': ({'armR': {'x': 118, 'y': 59}, 'armL': (30, 1, 0, -1), 'torso': (6, 1, 0, 0), 'head': (4, 1, 1, 0), 'legR': (-4, 1, 0, 0)}, 'shout'),
    'Bị đánh': ({'torso': (-7, 1, -3, 1), 'head': (-10, 1, -3, 2), 'armL': (-20, 1, -2, 0), 'armR': (22, 1, 1, 0)}, 'hurt'),
    'Thắng trận': ({'armR': (138, 1, 3, -1), 'armL': (-18, 1, 0, 0), 'head': (-3, 1, 0, 0)}, 'calm'),
}

if __name__ == '__main__':
    P, A = luffy_parts()
    os.makedirs('luffy/parts', exist_ok=True)
    for k, v in P.items(): v.save(f'luffy/parts/{k}.png')
    rest = pose(P, {}, 'calm'); rest.save('luffy/luffy-128.png')
    bb = rest.getchannel('A').point(lambda v: 255 if v else 0).getbbox(); print('bbox', bb)
    for n, (cfg, ex) in POSES.items(): pose(P, cfg, ex).save(f'luffy/pose-{list(POSES).index(n)}.png')
