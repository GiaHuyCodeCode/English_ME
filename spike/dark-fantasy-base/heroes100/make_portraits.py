"""Cut-in portraits: head close-up at 2x with big, detailed eyes -> public/heroes/chibi/<id>[_tN]_p.png (angry, open) and _pc.png (closed)."""
import numpy as np, sys
from PIL import Image
from collections import deque
from gen3 import *
from data100 import HEROES
from tiers import tier_spec
from engine import hexc
from multiprocessing import Pool
OUT = '/home/user/English_ME/ENGLISHTRACKER_NEXTJS/public/heroes/chibi'
ALL = {'hair_back', 'body', 'cape', 'outfit', 'bodyacc', 'head', 'hair_front', 'accessories', 'fx', 'headgear'}
DK = (42, 30, 52, 255); WH = (251, 242, 240, 255)
def comps(alpha):
    seen = np.zeros(alpha.shape, bool); out = []
    for y, x in zip(*np.nonzero(alpha)):
        if seen[y, x]: continue
        q = deque([(y, x)]); seen[y, x] = 1; pts = []
        while q:
            cy, cx = q.popleft(); pts.append((cy, cx))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < alpha.shape[0] and 0 <= nx < alpha.shape[1] and alpha[ny, nx] and not seen[ny, nx]: seen[ny, nx] = 1; q.append((ny, nx))
        out.append(pts)
    return out
def mix(c, k, to=(0, 0, 0)): return tuple(int(c[i] * (1 - k) + to[i] * k) for i in range(3)) + (255,)
def light(c, k): return mix(c, k, (255, 255, 255))
def put(a, x, y, c):
    if 0 <= y < a.shape[0] and 0 <= x < a.shape[1]: a[y, x] = c
GLOW = [None]
def vivid(c):
    c = [int(v) for v in c[:3]]; m = max(c)
    if m < 230: k = 230.0 / max(m, 1); c = [min(255, int(v * k)) for v in c] if m > 60 else [min(255, v + 150) for v in c]
    return tuple(c) + (255,)
def blend(a, x, y, c, al):
    if 0 <= y < a.shape[0] and 0 <= x < a.shape[1] and a[y, x, 3] > 0:
        a[y, x, :3] = (a[y, x, :3] * (1 - al) + np.array(c[:3]) * al).astype(np.uint8)
def halo(a, cx, cy, c):
    for dy in range(-12, 13):
        for dx in range(-13, 14):
            d = ((dx / 7.5) ** 2 + (dy / 6.5) ** 2) ** .5
            if 1.0 < d < 1.9: blend(a, cx + dx, cy + dy, c, 0.7 * ((1.9 - d) / .9) ** 1.5)
def eye_art(a, cx, cy, side, st, closed):
    """Big eye (about 15x15 at 2x) centred on (cx, cy); side -1 = viewer's left. Level eye (the brows carry the anger)."""
    src = hexc(st['iris']) if max(hexc(st['iris'])[:3]) >= 70 else hexc(st.get('glow') or '#c084fc'); iris = vivid(src); shade = mix(iris, 0.45); GLOW[0] = iris
    style = st['style']; R = 7.5; hh = 6.5 if style != 'sharp' else 5.0
    nose = -side  # direction toward the nose along x
    def slant(dx): return 0.0                         # eyes stay level; only the brows slant
    if closed:
        for dx in range(-7, 8):
            t = dx / 7.0; y = cy + 2 + int(round(2.2 * (1 - t * t))) - 3 + int(round(slant(dx) * 0.3))
            for k in (0, 1): put(a, cx + dx, y + k, DK)
        for k in range(3): put(a, cx - side * (8 + k // 2), cy - 1 + k, DK)  # outer lash flick
        return
    halo(a, cx, cy, iris)
    for dy in range(-9, 10):
        for dx in range(-9, 10):
            ex = dx / R; ey = dy / hh; d = ex * ex + ey * ey
            if d > 1.0: continue
            lid = dy + slant(dx) * 1.0 - (-hh * 0.55)       # above the slanted lid line = skin
            if lid < 0: continue
            rim = d > 0.72
            if rim: c = DK
            else:
                c = WH
                ix, iy = dx - (nose * 0.6), dy - 0.5
                ir = (ix * ix) / 22.0 + (iy * iy) / (22.0 if style != 'sharp' else 14.0)
                if style == 'dot': ir = 0.0 if (ix * ix + iy * iy) < 30 else 9
                if ir <= 1.0:
                    c = shade if ir > 0.72 else iris
                    if ir <= 0.72 and iy > 1.0: c = light(iris, 0.28)          # lighter lower half
                    if ir <= 0.72 and iy > 2.8: c = light(iris, 0.5)
                    if (ix * ix + iy * iy) < 3.2: c = DK                       # pupil
                    if ir > 0.9: c = DK
                elif dy > hh * 0.45: c = (226, 214, 222, 255)                   # soft shade on the white
            put(a, cx + dx, cy + dy, c)
    # upper lid: thick dark line along the slant, a lash flick at the outer corner
    for dx in range(-8, 9):
        y = cy + int(round(-hh * 0.55 - slant(dx)))
        if (dx / R) ** 2 <= 1.05:
            for k in (0, 1, 2): put(a, cx + dx, y + k - 1, DK)
    for k in range(3): put(a, cx - side * (7 + k), cy - 4 + k - int(round(slant(-side * 7) * 0)), DK)
    # catch-lights
    put(a, cx - 2 + (nose * 0), cy - 1, (255, 255, 255, 255)); put(a, cx - 1, cy - 1, (255, 255, 255, 255)); put(a, cx - 2, cy, (255, 255, 255, 255)); put(a, cx - 1, cy, (255, 255, 255, 255))
    put(a, cx + 3, cy + 3, (255, 255, 255, 255))
def brow_art(a, cx, cy, side, col):
    nose = -side
    for dx in range(-8, 9):
        y = cy - 9 + int(round(dx * nose * 0.35)) - 1
        for k in (0, 1, 2): put(a, cx + dx, y + k, col)
def portrait(h0, t, closed):
    h = tier_spec(h0, t); hero = make_hero(h); st = hero['eyes']
    base = np.array(build_hero(hero, 'angry', only=ALL)[0])
    face = np.array(build_hero(hero, 'angry', only={'face'})[0])
    brow = np.array(build_hero(hero, 'angry', only={'brows'})[0])
    cs = comps(face[..., 3] > 0)
    cs = [c for c in cs if len(c) >= 3]
    cy_ = lambda c: np.mean([y for y, x in c]); cx_ = lambda c: np.mean([x for y, x in c])
    best = None
    for i in range(len(cs)):
        for j in range(i + 1, len(cs)):
            a_, b_ = cs[i], cs[j]
            if abs(cy_(a_) - cy_(b_)) <= 1.6 and abs(cx_(a_) - cx_(b_)) >= 6 and min(len(a_), len(b_)) >= 3:
                if best is None or cy_(a_) + cy_(b_) < best[0]: best = (cy_(a_) + cy_(b_), a_, b_)
    eyes = [best[1], best[2]] if best else []
    eyes.sort(key=cx_)
    mouth = max(cs, key=cy_) if cs else []
    for c in cs:
        if c is not mouth:
            for (y, x) in c: face[y, x] = 0
    comp = base.copy(); m = face[..., 3] > 0; comp[m] = face[m]
    alpha = comp[..., 3] > 40; top = np.where(alpha.any(1))[0][0]
    xs = np.where(alpha[top:top + 12].any(0))[0]; cx0 = (xs[0] + xs[-1] + 1) / 2
    x0, y0 = int(round(cx0 - 32)), int(round(top - 3))
    pad = np.zeros((comp.shape[0] + 100, comp.shape[1] + 100, 4), np.uint8); pad[50:50 + comp.shape[0], 50:50 + comp.shape[1]] = comp
    crop = pad[y0 + 50:y0 + 50 + 48, x0 + 50:x0 + 50 + 64]
    big = np.repeat(np.repeat(crop, 2, 0), 2, 1).copy()
    bys, bxs = np.nonzero(brow[..., 3] > 0); bcol = tuple(int(v) for v in brow[bys[0], bxs[0]][:3]) + (255,) if len(bys) else DK
    if len(eyes) == 2:
        mid = ((np.mean([x for y, x in eyes[0]]) + np.mean([x for y, x in eyes[1]])) / 2 - x0) * 2
        ecy = int(round((np.mean([y for y, x in eyes[0] + eyes[1]]) - y0) * 2)) + 1
        # erase the old brows' area is unnecessary: base was drawn without brows. New eyes sit wider apart than the old ones.
        for side in (-1, 1):
            ex = int(round(mid + side * 15))
            eye_art(big, ex, ecy, side, st, closed)
            brow_art(big, ex, ecy, side, bcol)
    return Image.fromarray(big)
def job(a):
    h0, t = a; n = f"{h0['id']}{'' if t == 1 else '_t%d' % t}"
    portrait(h0, t, False).save(f"{OUT}/{n}_p.png"); portrait(h0, t, True).save(f"{OUT}/{n}_pc.png"); return 1
if __name__ == '__main__':
    if len(sys.argv) > 1:
        ims = []
        for i in map(int, sys.argv[1:]):
            ims += [portrait(HEROES[i], 1, False), portrait(HEROES[i], 3, False), portrait(HEROES[i], 1, True)]
        W = Image.new('RGBA', (128 * 3 * 2, 96 * 2 * ((len(ims) + 2) // 3)), (30, 30, 50, 255))
        for k, im in enumerate(ims): im = im.resize((256, 192), 0); W.paste(im, ((k % 3) * 256 * 1 // 1 if False else (k % 3) * 256, (k // 3) * 192), im)
        W.save('/tmp/claude-0/s/616729417860/scratchpad/portrait.png')
    else:
        with Pool(4) as p: print(sum(p.map(job, [(h, t) for h in HEROES for t in (1, 2, 3, 4)], chunksize=4)), 'portraits')
