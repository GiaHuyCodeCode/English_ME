"""Dark-fantasy pixel chibi base, 128x128, character on rows 20..119 (100px), centred on the 63|64 seam.
Every body part is its own full-canvas layer so layers stack without offsets. Throwaway generator (spike)."""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw

W = H = 128
CX = 63.5
PAL = dict(
    out_lit='#2a2036', out='#17121f', out_dark='#0e0a14',
    hi='#e2c8b9', base='#c4a091', shade='#906f77', deep='#574452', rim='#7f93b8', detail='#7a5d68',
)
RGB = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) + (255,) for k, v in PAL.items()}

def sym(rows):
    """rows: {y: full_width_even} -> mask symmetric about the 63|64 seam"""
    m = np.zeros((H, W), bool)
    for y, w in rows.items():
        x0 = 64 - w // 2; m[y, x0:x0 + w] = True
    return m

def lerp_rows(pts):
    ys = sorted(pts); out = {}
    for a, b in zip(ys, ys[1:]):
        for y in range(a, b + 1): out[y] = round(pts[a] + (pts[b] - pts[a]) * (y - a) / (b - a))
    return {y: w + (w % 2) for y, w in out.items()}

def shift(m, dx, dy):
    o = np.zeros_like(m)
    ys = slice(max(0, dy), H + min(0, dy)); yd = slice(max(0, -dy), H + min(0, -dy))
    xs = slice(max(0, dx), W + min(0, dx)); xd = slice(max(0, -dx), W + min(0, -dx))
    o[ys, xs] = m[yd, xd]; return o

def mirror(m): return m[:, ::-1].copy()

def capsule_chain(pts, radii, extra=()):
    """Polygon-ish union of circles + hulls between neighbours, supersampled to 128 then thresholded."""
    S = 8; im = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(im)
    for (x, y), r in zip(pts, radii): d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=255)
    for (p, q), (r1, r2) in zip(zip(pts, pts[1:]), zip(radii, radii[1:])):
        ang = math.atan2(q[1] - p[1], q[0] - p[0]); nx, ny = -math.sin(ang), math.cos(ang)
        poly = [(p[0] + nx * r1, p[1] + ny * r1), (q[0] + nx * r2, q[1] + ny * r2), (q[0] - nx * r2, q[1] - ny * r2), (p[0] - nx * r1, p[1] - ny * r1)]
        d.polygon([(x * S, y * S) for x, y in poly], fill=255)
    for (cx, cy, rx, ry) in extra: d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=255)
    return np.array(im.resize((W, H), Image.BOX)) > 127

# ------------------------------------------------------------------ silhouettes
def head_mask():
    rows = {}
    for y in range(20, 56):
        if y <= 40:
            t = (y - 40) / 20.6; w = 36 * math.sqrt(max(0, 1 - t * t))
        else:
            u = (y - 40) / 15; w = 36 * (1 - 0.5 * u ** 1.8)
        rows[y] = max(6, round(w / 2) * 2)
    rows[55] = 14; rows[54] = 20
    for y in range(40, 47): rows[y] = max(rows[y], 40 if 41 <= y <= 45 else 38)   # ears
    return sym(rows)

def torso_mask(sex):
    if sex == 'male':
        pts = {56: 10, 58: 10, 59: 24, 60: 32, 61: 36, 66: 36, 68: 34, 71: 31, 74: 28, 77: 26, 80: 26, 83: 28, 86: 28}
    else:
        pts = {56: 10, 58: 10, 59: 20, 60: 26, 61: 30, 66: 30, 68: 29, 71: 24, 74: 20, 77: 18, 79: 20, 82: 26, 85: 30, 86: 30}
    rows = {}
    ys = sorted(pts)
    for a, b in zip(ys, ys[1:]):
        for y in range(a, b + 1): rows[y] = round(pts[a] + (pts[b] - pts[a]) * (y - a) / (b - a))
    rows = {y: w + (w % 2) for y, w in rows.items()}
    last = max(rows); rows.update({last + 1: rows[last] - 2, last + 2: rows[last] - 4, last + 3: rows[last] - 8, last + 4: rows[last] - 12})
    return sym(rows)

LEG_OUTER = {**{y: 51 for y in range(86, 95)}, **{y: 50 for y in range(95, 100)}, **{y: 49 for y in range(100, 107)}, **{y: 50 for y in range(107, 111)},
             **{y: 51 for y in range(111, 114)}, 114: 52}
def gap(y): return 0 if y <= 90 else 2 if y <= 93 else 4 if y <= 98 else 6
FOOT = {115: (51, 61), 116: (49, 61), 117: (46, 61), 118: (45, 60), 119: (47, 59)}

def leg_mask_left():
    m = np.zeros((H, W), bool)
    for y in range(86, 115): m[y, LEG_OUTER[y]:64 - gap(y) // 2] = True
    for y, (a, b) in FOOT.items(): m[y, a:b + 1] = True
    return m

SHOULDER = {'male': (46.5, 63.0), 'female': (49.0, 63.0)}
HAND = (39.6, 82.0)
def arm_mask_left(sex):
    sx, sy = SHOULDER[sex]
    r = (3.8, 3.2, 2.8, 3.0) if sex == 'male' else (3.3, 2.8, 2.5, 2.8)
    ex, ey = sx + (HAND[0] - sx) * 0.45 - 0.6, sy + (HAND[1] - sy) * 0.45
    pts = [(sx, sy), (ex, ey), (HAND[0] + 0.6, HAND[1] - 4), (HAND[0], HAND[1])]
    return capsule_chain(pts, r, extra=[(HAND[0], HAND[1] + 0.4, 3.1 if sex == 'male' else 2.8, 3.9 if sex == 'male' else 3.6)])

# ------------------------------------------------------------------ shading
def edge_ring(S):
    n = shift(S, 1, 0) & shift(S, -1, 0) & shift(S, 0, 1) & shift(S, 0, -1)
    return S & ~n

def blur(a, n=3):
    a = a.astype(float)
    for _ in range(n):
        a = (a + shift_f(a, 1, 0) + shift_f(a, -1, 0) + shift_f(a, 0, 1) + shift_f(a, 0, -1)) / 5
    return a
def shift_f(a, dx, dy):
    o = np.zeros_like(a)
    ys = slice(max(0, dy), H + min(0, dy)); yd = slice(max(0, -dy), H + min(0, -dy))
    xs = slice(max(0, dx), W + min(0, dx)); xd = slice(max(0, -dx), W + min(0, -dx))
    o[ys, xs] = a[yd, xd]; return o

def paint(S, kind, details=(), hi_band=2, sh_band=3, strength=1.0):
    """Cel-shade one silhouette from a blurred height-field: lit upper-left, cool rim on the right, deep underside."""
    img = np.zeros((H, W, 4), np.uint8)
    E = edge_ring(S); I = S & ~E
    h = blur(S, 6)
    gy, gx = np.gradient(h)
    lit = (gx + gy) * 34.0 * strength                      # >0 : faces upper-left
    ys = np.arange(H)[:, None] + np.zeros((1, W))
    ys0 = np.where(S, ys, np.nan); ymin, ymax = np.nanmin(ys0), np.nanmax(ys0)
    amb = (ys - ymin) / max(1, ymax - ymin)               # 0 top .. 1 bottom
    v = lit - 0.28 * (amb - 0.4)
    tone = np.full((H, W), 'base', dtype=object)
    tone[v > 0.34] = 'hi'; tone[v < -0.16] = 'shade'; tone[v < -0.52] = 'deep'
    below = I & ~shift(I, 0, -1); right = I & ~shift(I, -1, 0)
    tone[right & (tone != 'deep')] = 'rim'
    tone[below] = 'deep'
    for (xs_, ys_, name) in details:
        for x, y in zip(xs_, ys_):
            if 0 <= x < W and 0 <= y < H and I[y, x]: tone[y, x] = name
    for name in ('hi', 'base', 'shade', 'deep', 'rim', 'detail'):
        img[(tone == name) & I] = RGB[name]
    litE = E & (~shift(S, 1, 0) | ~shift(S, 0, 1))
    darkE = E & (~shift(S, -1, 0) | ~shift(S, 0, -1))
    img[E] = RGB['out']; img[litE & ~darkE] = RGB['out_lit']; img[E & ~shift(S, 0, -1)] = RGB['out_dark']
    return img

def line(x0, y0, x1, y1):
    n = max(abs(x1 - x0), abs(y1 - y0), 1); xs = [round(x0 + (x1 - x0) * i / n) for i in range(n + 1)]; ys = [round(y0 + (y1 - y0) * i / n) for i in range(n + 1)]
    return xs, ys
def pts(*p): return [a for a, _ in p], [b for _, b in p]

def torso_details(sex):
    d = []
    def add(c, names): d.append((*c, names))
    add(pts((55, 62), (56, 62), (57, 62), (58, 63), (59, 63), (68, 63), (69, 63), (70, 62), (71, 62), (72, 62)), 'detail')          # collarbones
    add(line(63, 63, 63, 71), 'shade') if sex == 'male' else add(pts((63, 64), (64, 64)), 'shade')
    # chin shadow on the neck
    add(pts(*[(x, 56) for x in range(59, 69)], *[(x, 57) for x in range(59, 69)]), 'deep')
    if sex == 'male':
        add(pts(*[(x, 69) for x in range(53, 61)], *[(x, 69) for x in range(67, 75)], (52, 68), (75, 68)), 'shade')   # pec line
        for y in (73, 76, 79): add(pts((60, y), (61, y), (62, y), (65, y), (66, y), (67, y)), 'detail')                                  # abs
        add(pts((63, 82), (64, 82)), 'deep')
        add(pts((54, 86), (55, 85), (56, 84), (71, 84), (72, 85), (73, 86)), 'detail')
    else:
        add(pts(*[(x, 69) for x in range(54, 61)], *[(x, 69) for x in range(67, 74)], (53, 68), (74, 68)), 'shade')
        add(pts(*[(x, 70) for x in range(55, 60)], *[(x, 70) for x in range(68, 73)]), 'deep')
        add(pts((63, 80), (64, 80)), 'deep')
        add(pts((56, 87), (57, 86), (58, 85), (69, 85), (70, 86), (71, 87)), 'detail')
    return d

def head_details():
    d = []
    # ears: inner shadow
    for xs in ((44, 45), (82, 83)): d.append(([xs[0], xs[1], xs[0], xs[1]], [42, 42, 43, 43], 'shade'))
    # jaw shadow under the cheek, brow ridge hint stays off so the Face layer owns the face
    d.append(([x for x in range(52, 76)], [51] * 24, 'shade'))
    return d

def leg_details(L):
    d = [pts((54, 101), (55, 101), (54, 102)), ]                                       # kneecap shadow
    d = [(*pts((53, 101), (54, 101), (55, 101), (54, 102)), 'shade'), (*line(55, 92, 55, 98), 'shade')]
    d.append((*pts((56, 116), (57, 117)), 'detail'))                                    # toes
    return d if L else [(([127 - x for x in xs]), ys, n) for xs, ys, n in d]

def arm_details(L):
    d = [(*pts((43, 71), (44, 71)), 'shade'), (*pts((39, 83), (40, 84), (41, 83)), 'detail'), (*line(42, 74, 41, 77), 'shade')]
    return d if L else [(([127 - x for x in xs]), ys, n) for xs, ys, n in d]

def build(sex):
    head = head_mask(); torso = torso_mask(sex)
    lL = leg_mask_left(); lR = mirror(lL); aL = arm_mask_left(sex); aR = mirror(aL)
    parts = {
        'legL': paint(lL, 'leg', leg_details(True), hi_band=1, sh_band=2),
        'legR': paint(lR, 'leg', leg_details(False), hi_band=1, sh_band=2),
        'torso': paint(torso, 'torso', torso_details(sex), hi_band=2, sh_band=3),
        'armL': paint(aL, 'arm', arm_details(True), hi_band=1, sh_band=1),
        'armR': paint(aR, 'arm', arm_details(False), hi_band=1, sh_band=1),
        'head': paint(head, 'head', head_details(), hi_band=3, sh_band=3),
    }
    return parts

ORDER = ['legL', 'legR', 'armL', 'armR', 'torso', 'head']      # rest pose: arms tucked behind the torso
ORDER_ARMS_FRONT = ['legL', 'legR', 'torso', 'armL', 'armR', 'head']   # attack/raise poses
ANCHORS = {
    'canvas': [128, 128], 'rows': [20, 119], 'centerSeam': [63, 64],
    'head': {'top': [63.5, 20], 'center': [63.5, 38], 'neck': [63.5, 56], 'eyeLine': 40, 'noseY': 45, 'mouthY': 49, 'earY': [41, 45], 'hatAnchor': [63.5, 22], 'hairAnchor': [63.5, 30]},
    'torso': {'chest': [63.5, 66], 'waist': [63.5, 77], 'hips': [63.5, 86], 'backSocket': [63.5, 64]},
    'arm': {'shoulderL': 'male[46.5,63] female[49,63]', 'handSocketL': [39.6, 82], 'handSocketR': [87.4, 82]},
    'leg': {'hipL': [57, 88], 'hipR': [70, 88], 'kneeL': [54, 101], 'ankleL': [55, 114], 'footBottom': 119},
    'pivots': {'head': [63.5, 56], 'torso': [63.5, 86], 'armL': 'shoulder', 'armR': 'shoulder', 'legL': [57, 88], 'legR': [70, 88]},
}

def compose(parts, order=ORDER):
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k in order: c.alpha_composite(Image.fromarray(parts[k]))
    return c

if __name__ == '__main__':
    os.makedirs('parts/male', exist_ok=True); os.makedirs('parts/female', exist_ok=True)
    for sex in ('male', 'female'):
        parts = build(sex)
        for k, a in parts.items(): Image.fromarray(a).save(f'parts/{sex}/{k}.png')
        c = compose(parts); c.save(f'base-{sex}-128.png')
        bb = c.getchannel('A').point(lambda v: 255 if v else 0).getbbox(); print(sex, 'bbox', bb, 'height', bb[3] - bb[1], 'width', bb[2] - bb[0])
    json.dump(ANCHORS, open('anchors.json', 'w'), indent=1)
