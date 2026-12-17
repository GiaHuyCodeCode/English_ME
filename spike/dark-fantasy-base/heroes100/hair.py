"""Hair built from tapered strand clumps instead of hard triangles: each clump gets its own light/dark edge so the mass reads as volume."""
from engine import *

def strand(p0, p1, p2, w0, w1, n=22):
    pts = [(((1 - t) ** 2) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], ((1 - t) ** 2) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in np.linspace(0, 1, n)]
    L, Rr = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[min(i + 1, n - 1)]; b = pts[max(i - 1, 0)]
        dx, dy = a[0] - b[0], a[1] - b[1]; ln = max(1e-6, (dx * dx + dy * dy) ** .5); nx, ny = -dy / ln, dx / ln
        w = (w0 + (w1 - w0) * i / (n - 1)) / 2
        L.append((x + nx * w, y + ny * w)); Rr.append((x - nx * w, y - ny * w))
    return poly(*(L + Rr[::-1]))

def cap(b, top=19.4, ry=11.5, cy=31, ymax=32):
    return ((b.head & (Y <= 30)) | (ell(CX, cy, top, ry) & (Y <= ymax)))

def paint_clumps(union, strands, ramp, lit=None):
    img = np.array(paint(union, ramp, hi_band=1, sh_band=1))
    ring = mb.edge_ring(union)
    for s in strands:
        inner = s & union & ~ring
        hi = inner & ~mb.shift(s, 1, 1); sh = inner & ~mb.shift(s, -1, -1)
        mix = tuple(int(ramp['base'][i] * .45 + ramp['hi'][i] * .55) for i in range(3)) + (255,)
        img[sh] = ramp['shade']; img[hi] = mix
    # keep the silhouette outline crisp
    return Image.fromarray(img)

def hair_from(b, base_ramp, cap_mask, strands):
    union = cap_mask.copy()
    for s in strands: union |= s
    return paint_clumps(union, strands, base_ramp)
