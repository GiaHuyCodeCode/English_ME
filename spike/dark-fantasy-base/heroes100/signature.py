"""Signature weapons: every hero carries one large, individually designed weapon (blade shape x guard x charm x inlay, or a hand piece, or a cast focus).
All sizes are in the 128px side-view space (it is shrunk x0.4 for the game), so features are chunky on purpose."""
import math
from gen2 import *
from sigdata import SPEC, DEFAULT

BIG = 2.2           # overall growth against the old weapons
def _rgba(c, a=235): return tuple(hexc(c)[:3]) + (a,)
def _mat(c, hi='#ffffff', out=None): return R(c, hi=hi, outline=out or darken(c, .62))
def _p(m, c, hi='#ffffff', out=None, bands=(1, 1)): return paint(m, _mat(c, hi, out), hi_band=bands[0], sh_band=bands[1])

class Fr:
    """Local frame at a hand: u along the weapon, v across it."""
    def __init__(s, x, y, ang): r = math.radians(ang); s.o = (x, y); s.d = (math.cos(r), math.sin(r)); s.n = (-s.d[1], s.d[0])
    def at(s, u, v=0): return (s.o[0] + s.d[0] * u + s.n[0] * v, s.o[1] + s.d[1] * u + s.n[1] * v)
    def poly(s, pts): return poly(*[s.at(u, v) for u, v in pts])
    def bar(s, u0, u1, w0, w1=None): return capsule([s.at(u0), s.at(u1)], [w0 / 2, (w1 if w1 is not None else w0) / 2])

def fit(x, y, ang, front, back=0.0):
    """Largest factor (<=1) that keeps both ends of a weapon spanning -back..front along the angle inside the canvas."""
    r = math.radians(ang); dx, dy = math.cos(r), math.sin(r); k = 1.0
    for L, sg in ((front, 1), (back, -1)):
        if L <= 0: continue
        ex, ey = x + sg * dx * L, y + sg * dy * L
        for v, lo, hi in ((ex, 3, 124), (ey, 3, 124)):
            pass
        for e, o, dd in ((ex, x, dx * sg), (ey, y, dy * sg)):
            if e > 124 and dd > 1e-6: k = min(k, (124 - o) / (dd * L))
            if e < 3 and dd < -1e-6: k = min(k, (o - 3) / (-dd * L))
    return max(.45, k)

# ---------------- blade outlines (u along blade 0..L, v across)
def blade_pts(prof, L, w):
    N = 9
    if prof == 'straight': return [(0, -w / 2), (L * .9, -w * .4), (L, 0), (L * .9, w * .4), (0, w / 2)]
    if prof == 'rapier': return [(0, -w * .28), (L * .97, -w * .12), (L, 0), (L * .97, w * .12), (0, w * .28)]
    if prof == 'katana':      # forward-curved, hamon-side thicker
        top = [(L * i / N, -w / 2 - .09 * L * (i / N) ** 2) for i in range(N + 1)]; bot = [(L * i / N * .98, w / 2 - .09 * L * (i / N) ** 2) for i in range(N, -1, -1)]
        return top[:-1] + [(L * 1.02, -.1 * L - .02 * L)] + bot[1:]
    if prof == 'cleaver': return [(0, -w * .62), (L * .86, -w * .78), (L, -w * .3), (L * .94, w * .72), (0, w * .62)]
    if prof == 'great': return [(0, -w * .62), (L * .92, -w * .62), (L, -w * .1), (L * .9, w * .62), (0, w * .62)]
    if prof == 'leaf': return [(0, -w * .3), (L * .45, -w * .62), (L * .8, -w * .38), (L, 0), (L * .8, w * .38), (L * .45, w * .62), (0, w * .3)]
    if prof == 'serrated':
        up = [(0, -w / 2), (L * .9, -w * .42), (L, 0)]; dn = []
        for i in range(8, -1, -1): u = L * .9 * i / 8; dn += [(u, w * .5 - (w * .34 if i % 2 else 0))]
        return up + dn
    if prof in ('flame', 'wave'):
        a = w * (.34 if prof == 'flame' else .26); pts_t = []; pts_b = []
        for i in range(N + 1):
            u = L * i / N * .96; ph = i * (1.55 if prof == 'flame' else 1.0); k = 1 - .45 * (i / N)
            pts_t.append((u, -w * .42 * k - a * math.sin(ph) * .8)); pts_b.append((u, w * .42 * k + a * math.sin(ph + 1.4) * .8))
        return pts_t + [(L, 0)] + pts_b[::-1]
    if prof == 'bolt':
        pts_t = [(0, -w / 2)]; pts_b = [(0, w / 2)]
        for i in range(1, 6): u = L * i / 6.2; s = 1 if i % 2 else -1; pts_t.append((u, -w * .42 + s * w * .3)); pts_b.append((u, w * .42 + s * w * .3))
        return pts_t + [(L, 0)] + pts_b[::-1]
    if prof == 'crystal':
        pts_t = [(0, -w * .3)]; pts_b = [(0, w * .3)]
        for i, k in enumerate((.25, .5, .75)): u = L * k; pts_t.append((u, -w * (.7 if i % 2 == 0 else .4))); pts_b.append((u, w * (.4 if i % 2 == 0 else .7)))
        return pts_t + [(L, 0)] + pts_b[::-1]
    if prof == 'odm': return [(0, -w * .55), (L * .7, -w * .5), (L * .78, -w * .78), (L, -w * .1), (L * .85, w * .5), (0, w * .55)]
    if prof == 'nano':    # segmented: gaps are cut afterwards
        return [(0, -w / 2), (L * .94, -w * .46), (L, 0), (L * .94, w * .46), (0, w / 2)]
    if prof == 'dagger': return [(0, -w * .5), (L * .5, -w * .62), (L, 0), (L * .5, w * .62), (0, w * .5)]
    if prof == 'kunai': return [(0, -w * .12), (L * .3, -w * .75), (L, 0), (L * .3, w * .75), (0, w * .12)]
    return blade_pts('straight', L, w)

def guard_layer(fr, g, w, col, acc):
    """Returns a list of images for the guard at u=0."""
    ims = []; gc = col
    if g == 'cross': ims.append(_p(fr.bar(1, 1, 2.6, 2.6) | fr.poly([(-1, -w * 1.15), (3, -w * 1.15), (3, w * 1.15), (-1, w * 1.15)]), gc, '#fff2a0', '#4a3a1a'))
    elif g == 'tsuba': ims.append(_p(_disc(fr, 1, w * .95), gc, '#fff2a0', '#2a2418'))
    elif g == 'wing': ims.append(_p(fr.poly([(2, 0), (-5, -w * 1.5), (-2, -w * .4), (4, -w * 1.8), (4, w * 1.8), (-2, w * .4), (-5, w * 1.5)]) , gc, '#ffffff', darken(gc, .6)))
    elif g == 'bell': ims.append(_p(_disc(fr, 3, w * 1.1) | fr.poly([(0, -w * 1.1), (5, -w * .7), (5, w * .7), (0, w * 1.1)]), gc, '#ffffff', darken(gc, .6)))
    elif g == 'horn': ims.append(_p(fr.poly([(2, -1), (-3, -w * 1.5), (3, -w * .8), (5, -1)]) | fr.poly([(2, 1), (-3, w * 1.5), (3, w * .8), (5, 1)]), gc, '#ffffff', darken(gc, .6)))
    elif g == 'ring': ims.append(_p(_disc(fr, 1, w * 1.15) & ~_disc(fr, 1, w * .55), gc, '#ffffff', darken(gc, .6)))
    elif g == 'skull': ims.append(_p(_disc(fr, 0, w * .95), '#e8e0d0', '#ffffff', '#3a3a3a'))
    elif g == 'leaf': ims.append(_p(fr.poly([(0, 0), (4, -w * 1.4), (7, -w * .5)]) | fr.poly([(0, 0), (4, w * 1.4), (7, w * .5)]), gc, '#ffffff', darken(gc, .55)))
    return ims

def _disc(fr, u, r): x, y = fr.at(u); return ell(x, y, r, r)

def charm_layer(fr, c, acc, back):
    ims = []; x, y = fr.at(-back)
    if c == 'gem': ims.append(_p(ell(x, y, 3.4, 3.4), acc, '#ffffff'))
    elif c == 'ring': ims.append(_p(ell(x, y, 4.2, 4.2) & ~ell(x, y, 2, 2), acc, '#ffffff'))
    elif c == 'tassel':
        q = fr.at(-back - 10, 3); ims.append(_p(capsule([(x, y), (x - 4, y + 5), q], [1.5, 1.8, 2.2]), acc, '#ffffff'))
    elif c == 'ribbon':
        ims.append(_p(poly((x, y - 1.5), (x - 13, y - 5), (x - 8, y + 1), (x - 15, y + 7), (x, y + 1.5)), acc, '#ffffff'))
    elif c == 'star': ims.append(_p(poly((x, y - 5), (x + 1.8, y - 1.6), (x + 5, y), (x + 1.8, y + 1.6), (x, y + 5), (x - 1.8, y + 1.6), (x - 5, y), (x - 1.8, y - 1.6)), acc, '#ffffff'))
    elif c == 'fox':
        ims.append(_p(poly((x, y - 3), (x - 12, y - 8), (x - 15, y + 2), (x - 6, y + 4), (x, y + 3)), acc, '#ffffff'))
    return ims

# ---------------- weapon classes
def blade_weapon(h, s, P, pose, x, y, ang, Lbase, wbase, col, acc, hilt):
    scale = h.get('wscale', 1) * BIG * s.get('size', 1)
    L = Lbase * scale; w = wbase * h.get('wwid', 1) * 1.45 * s.get('thick', 1)
    k = fit(x, y, ang, L + 2); L *= k; w *= (.7 + .3 * k)
    fr = Fr(x, y, ang); ims = []
    pts = blade_pts(s['p'], L, w)
    body = fr.poly([(u + 2, v) for u, v in pts])
    if s['p'] == 'nano':
        for i in range(1, 6): body &= ~fr.poly([(2 + L * i / 6 - .7, -w), (2 + L * i / 6 + .7, -w), (2 + L * i / 6 + .7, w), (2 + L * i / 6 - .7, w)])
    # grip + pommel
    back = 7 * (BIG * .7)
    if not s.get('nogrip'): ims.append(_p(fr.bar(-back, 3, 3.6), hilt, '#c8a060', darken(hilt, .6)))
    ims += charm_layer(fr, s.get('c', 'none'), acc, back)
    ims += guard_layer(fr, s.get('g', 'cross'), w, s.get('gcol') or ('#c8a040' if s['p'] not in ('crystal', 'bolt') else lighten(acc, .1)), acc)
    ims.append(_p(body, col, '#ffffff', darken(col, .62) if s['p'] != 'rapier' else '#6a6a8a'))
    # inlay / fuller line in the hero's accent
    if s.get('inl', 1) and s['p'] not in ('rapier', 'dagger', 'kunai', 'nano'):
        ims.append(_p(fr.bar(L * .1 + 2, L * .78 + 2, max(2.2, w * .22)), acc, '#ffffff', acc, (0, 0)))
    if s.get('x') == 'runes':
        for i in range(3): ims.append(_p(ell(*fr.at(L * (.25 + i * .2) + 2), 1.5, 1.5), acc, '#ffffff', acc, (0, 0)))
    if s.get('x') == 'edge':     # glowing cutting edge
        ims.append(_p(fr.bar(L * .15 + 2, L * .96 + 2, 2.6), acc, '#ffffff', acc, (0, 0)))
    return ims, fr.at(L + 2)

def twin_pair(h, s, P, pose, x, y, ang, col, acc, hilt, Lb, wb):
    ims, tip = blade_weapon(h, s, P, pose, x, y, ang, Lb, wb, col, acc, hilt)
    fx, fy = P['far_arm'][-1]
    s2 = dict(s); s2['inl'] = 0
    col2 = s.get('col2') or lighten(col, .35)
    ims2, _ = blade_weapon(h, s2, P, pose, fx, fy, ang - 22 if pose in ('slash', 'slash2') else ang + 20, Lb * .9, wb, col2, acc, hilt)
    return ims2 + ims, tip

def pole_weapon(h, s, P, pose, x, y, ang, Lbase, wbase, col, acc, hilt):
    """Spear / staff / scythe / glaive / halberd: held a third of the way up the shaft."""
    scale = h.get('wscale', 1) * BIG * s.get('size', 1); L = Lbase * scale * 1.0
    front = L * .62; back = L * .38
    k = fit(x, y, ang, front, back); L *= k; front *= k; back *= k
    fr = Fr(x, y, ang); ims = []; wd = max(3.2, 3.4 * s.get('thick', 1) * (.8 + .2 * k) * 1.2)
    shaft = fr.bar(-back, front, wd)
    ims.append(_p(shaft, hilt, lighten(hilt, .3), darken(hilt, .6)))
    # bands along the shaft in the accent
    for u in (-back * .55, front * .35): ims.append(_p(fr.bar(u - 1.6, u + 1.6, wd + 2.6), acc, '#ffffff', darken(acc, .5), (0, 0)))
    ims += charm_layer(fr, s.get('c', 'none'), acc, back)
    hp = s['p']; tip = fr.at(front); hd = []; Q = max(1.0, L / 50) * s.get('head', 1.15); wh = wd * Q * .9
    if hp == 'spear':
        hd.append(_p(fr.poly([(front - 3*Q, -wh * 1.4), (front + 9*Q, 0), (front - 3*Q, wh * 1.4)]) , col, '#ffffff', darken(col, .6)))
        hd.append(_p(fr.poly([(front - 7*Q, -wh * 1.8), (front - 2*Q, -wh * 1.8), (front - 2*Q, wh * 1.8), (front - 7*Q, wh * 1.8)]), '#c8a040', '#fff2a0', '#4a3a1a'))
        hd.append(_p(fr.poly([(front + 6*Q, -wh * 1.3), (front + 22*Q * scale / 1.85 + 6, 0), (front + 6*Q, wh * 1.3)]), col, '#ffffff', darken(col, .6)))
    elif hp == 'trident':
        for v in (-wh * 2.4, 0, wh * 2.4):
            hd.append(_p(fr.poly([(front - 2*Q, v - 1.6), (front + 22*Q + (4 if v == 0 else 0), v), (front - 2*Q, v + 1.6)]), col, '#ffffff', darken(col, .6)))
        hd.append(_p(fr.poly([(front - 5*Q, -wh * 2.8), (front, -wh * 2.8), (front, wh * 2.8), (front - 5*Q, wh * 2.8)]), col, '#ffffff', darken(col, .6)))
    elif hp == 'glaive':
        hd.append(_p(fr.poly([(front - 4*Q, -wh * .8), (front + 6*Q, -wh * 3.2), (front + 24*Q, -wh * 3.4), (front + 30*Q, 0), (front + 14*Q, wh * .4), (front - 4*Q, wh * .8)]), col, '#ffffff', darken(col, .6)))
    elif hp == 'halberd':
        hd.append(_p(fr.poly([(front - 6*Q, -wh * .8), (front + 4*Q, -wh * 4.6), (front + 14*Q, -wh * 3.6), (front + 12*Q, -wh * .8)]), col, '#ffffff', darken(col, .6)))
        hd.append(_p(fr.poly([(front - 2*Q, -wh * 1.2), (front + 26*Q, 0), (front - 2*Q, wh * 1.2)]), col, '#ffffff', darken(col, .6)))
        hd.append(_p(fr.poly([(front - 6*Q, wh * .8), (front + 4*Q, wh * 3.0), (front + 8*Q, wh * .8)]), col, '#ffffff', darken(col, .6)))
    elif hp == 'scythe':
        hd.append(_p(fr.poly([(front - 4*Q, -wh * .8), (front + 4*Q, -wh * 6.4), (front + 22*Q, -wh * 5.6), (front + 12*Q, -wh * 3.8), (front + 6*Q, -wh * 2.4), (front + 2*Q, wh * .6)]), col, '#ffffff', darken(col, .6)))
    elif hp == 'crystal':
        hd.append(_p(fr.poly([(front - 4*Q, 0), (front + 6*Q, -wh * 2.6), (front + 20*Q, 0), (front + 6*Q, wh * 2.6)]), acc, '#ffffff', darken(acc, .55)))
        hd.append(_p(_disc(fr, front - 4*Q, wh * 3.6) & ~_disc(fr, front - 4*Q, wh * 2.5), '#c8a040', '#fff2a0', '#4a3a1a'))
    elif hp == 'orb':
        hd.append(_p(_disc(fr, front + 3*Q, wh * 2.6), acc, '#ffffff', darken(acc, .55)))
        hd.append(_p(_disc(fr, front + 3*Q, wh * 3.8) & ~_disc(fr, front + 3*Q, wh * 3.0), '#c8a040', '#fff2a0', '#4a3a1a'))
    elif hp == 'crescent':
        hd.append(_p(_disc(fr, front + 3*Q, wh * 3.4) & ~_disc(fr, front + 6*Q, wh * 3.0), col, '#ffffff', darken(col, .6)))
        hd.append(_p(_disc(fr, front + 1*Q, wh * 1.6), acc, '#ffffff', darken(acc, .55)))
    elif hp == 'ring':       # shakujo: a ring with loose rings
        hd.append(_p(_disc(fr, front + 3*Q, wh * 3.0) & ~_disc(fr, front + 3*Q, wh * 1.9), '#c8a040', '#fff2a0', '#4a3a1a'))
        for v in (-wh * 2.8, wh * 2.8): hd.append(_p(ell(*fr.at(front + 1*Q, v), 2.4, 2.4), acc, '#ffffff', darken(acc, .55)))
    elif hp == 'axe':
        hd.append(_p(fr.poly([(front - 8*Q, -wh * .9), (front - 2*Q, -wh * 6.2), (front + 10*Q, -wh * 5.4), (front + 12*Q, -wh * .6)]) | fr.poly([(front - 8*Q, wh * .9), (front - 2*Q, wh * 5.2), (front + 8*Q, wh * 4.4), (front + 10*Q, wh * .6)]), col, '#ffffff', darken(col, .6)))
        hd.append(_p(fr.poly([(front + 8*Q, -wh * .8), (front + 20*Q, 0), (front + 8*Q, wh * .8)]), '#c8a040', '#fff2a0', '#4a3a1a'))
    elif hp == 'star':
        cx, cy = fr.at(front + 4*Q); r = wh * 2.6
        pts = [(cx + math.cos(math.pi / 5 * i - math.pi / 2) * (r if i % 2 == 0 else r * .45), cy + math.sin(math.pi / 5 * i - math.pi / 2) * (r if i % 2 == 0 else r * .45)) for i in range(10)]
        hd.append(_p(poly(*pts), acc, '#ffffff', darken(acc, .55)))
    elif hp == 'heart':
        cx, cy = fr.at(front + 4*Q); r = wh * 1.9
        hd.append(_p(ell(cx - r * .5, cy - r * .4, r * .7, r * .7) | ell(cx + r * .5, cy - r * .4, r * .7, r * .7) | poly((cx - r * 1.15, cy - r * .1), (cx + r * 1.15, cy - r * .1), (cx, cy + r * 1.3)), acc, '#ffffff', darken(acc, .55)))
    elif hp == 'ladle':
        hd.append(_p(_disc(fr, front + 5*Q, wh * 3.4) & ~_disc(fr, front + 7*Q, wh * 2.5), '#c8ccd8', '#ffffff', '#3a4258'))
        hd.append(_p(_disc(fr, front + 5*Q, wh * 2.5), '#f4e8c0', '#ffffff', '#8a7a4a'))
    elif hp == 'brush':
        hd.append(_p(fr.poly([(front - 2*Q, -wh * 1.3), (front + 16*Q, 0), (front - 2*Q, wh * 1.3)]), '#2a2438', '#6a6a8a', '#1a1428'))
        hd.append(_p(fr.poly([(front + 8*Q, -wh * .6), (front + 18*Q, 0), (front + 8*Q, wh * .6)]), acc, '#ffffff', darken(acc, .5)))
    ims += hd
    if s.get('x') == 'banner':
        bx, by = fr.at(front - 6); ims.append(_p(poly((bx, by), (bx - 14, by + 3), (bx - 11, by + 8), (bx - 16, by + 12), (bx, by + 6)), acc, '#ffffff'))
    if s.get('x') == 'chain':
        x0, y0 = fr.at(-back); pts = [(x0 - 5 * i, y0 + 4 * i + (3 if i % 2 else -2)) for i in range(5)]
        ims.append(_p(capsule(pts, [1.6] * 5), '#aab0be', '#ffffff', '#3a4258', (0, 0)))
    return ims, fr.at(front + 14 * Q)

def chain_weapon(h, s, P, pose, x, y, ang, Lbase, wbase, col, acc, hilt):
    """Chain-blade / vine: a handle, then a long sagging chain ending in a blade."""
    scale = h.get('wscale', 1) * BIG * s.get('size', 1); L = Lbase * scale * 1.15
    k = fit(x, y, ang, L); L *= k
    fr = Fr(x, y, ang); ims = [_p(fr.bar(-6, 3, 4), hilt, '#c8a060', darken(hilt, .6))]
    n = 9; pts = [fr.at(L * i / n, math.sin(i / n * math.pi) * (7 if s['p'] == 'vine' else 5) * (1 if i % 2 else .6)) for i in range(n + 1)]
    cc = col if s['p'] == 'vine' else '#aab0be'
    ims.append(_p(capsule(pts, [2.2 if s['p'] == 'vine' else 1.9] * (n + 1)), cc, '#ffffff', darken(cc, .55), (1, 1)))
    if s['p'] == 'vine':
        for i in range(2, n, 2): ims.append(_p(ell(pts[i][0], pts[i][1] - 4, 3, 2), lighten(col, .2), '#ffffff', darken(col, .5)))
        tx, ty = pts[-1]; ims.append(_p(poly((tx, ty - 4), (tx + 9, ty), (tx, ty + 4)), acc, '#ffffff', darken(acc, .5)))
    else:
        tx, ty = pts[-1]; ft = Fr(tx, ty, ang)
        ims.append(_p(ft.poly([(0, -3), (12, 0), (0, 3), (-2, 0)]), col if col != '#aab0be' else '#e8ecf4', '#ffffff', darken(col, .6)))
        ims.append(_p(ft.bar(-4, 0, 7), acc, '#ffffff', darken(acc, .5)))
    return ims, pts[-1]

# ---------------- hand pieces
def hand_weapon(h, s, P, pose, x, y, ang, col, acc):
    big = BIG * .68 * min(h.get('wscale', 1), 1.2) * s.get('size', 1); ims = []; k = s['p']      # hand pieces: sized to the fist, not to a blade
    px_, py_ = x + 2, y
    if pose == 'kick': px_, py_ = P['near_leg'][-1]
    r = 6.2 * big * .78
    fr = Fr(px_, py_, 0)
    if k == 'fist':      # wrapped fist with a studded knuckle plate
        ims.append(_p(ell(px_ + 1, py_, r, r * .92), col, '#ffffff'))
        for dy in (-r * .5, 0, r * .5): ims.append(_p(ell(px_ + r * .7, py_ + dy, 2.2, 2.2), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(fr.poly([(-r * .6, -r * 1.05), (-r * .6, r * 1.05), (-r * 1.7, r * .8), (-r * 1.7, -r * .8)]), lighten(col, .15), '#ffffff'))
    elif k == 'glove':
        ims.append(_p(ell(px_ + 2, py_, r * 1.2, r * 1.05), col, '#ffffff'))
        ims.append(_p(fr.poly([(-r * 1.4, -r * 1.2), (-r * .4, -r * 1.2), (-r * .4, r * 1.2), (-r * 1.4, r * 1.2)]), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(ell(px_ + r, py_ - r * .5, r * .45, r * .35), '#ffffff', '#ffffff', darken(col, .5), (0, 0)))
    elif k == 'gauntlet':
        ims.append(_p(fr.poly([(-r * 1.6, -r * 1.1), (r * .6, -r * 1.25), (r * 1.4, -r * .5), (r * 1.4, r * .6), (r * .6, r * 1.25), (-r * 1.6, r * 1.1)]), col, '#ffffff'))
        for dy in (-r * .8, 0, r * .8): ims.append(_p(fr.poly([(r * 1.2, dy - 2), (r * 2.4, dy), (r * 1.2, dy + 2)]), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(fr.poly([(-r * .4, -r * 1.5), (r * .2, -r * 1.5), (r * .2, r * 1.5), (-r * .4, r * 1.5)]), lighten(col, .2), '#ffffff'))
    elif k == 'claw':
        ims.append(_p(ell(px_, py_, r * .9, r * .85), col, '#ffffff'))
        for dy in (-r * .7, 0, r * .7): ims.append(_p(fr.poly([(r * .5, dy - 2.2), (r * 4.2, dy + (-2 if dy < 0 else 2 if dy > 0 else 0)), (r * .5, dy + 2.2)]), '#e8ecf4', '#ffffff', '#3a4258'))
    elif k == 'beastclaw':
        ims.append(_p(ell(px_, py_, r * 1.1, r), col, '#ffffff'))
        for dy in (-r * .8, 0, r * .8): ims.append(_p(fr.poly([(r * .6, dy - 3), (r * 3.2, dy + dy * .3), (r * .6, dy + 3)]), '#f4f0e0', '#ffffff', '#5a4a3a'))
    elif k == 'pincer':
        ims.append(_p(ell(px_, py_, r * .9, r * .9), col, '#ffffff'))
        ims.append(_p(fr.poly([(0, -r * .9), (r * 3.4, -r * 1.2), (r * 2.4, -r * .1), (r * 3.0, 0), (0, -r * .2)]), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(fr.poly([(0, r * .9), (r * 3.4, r * 1.2), (r * 2.4, r * .1), (r * 3.0, 0), (0, r * .2)]), acc, '#ffffff', darken(acc, .5)))
    elif k == 'automail':
        ims.append(_p(ell(px_ + 1, py_, r * 1.05, r), '#b8c0cc', '#ffffff', '#3a4258'))
        ims.append(_p(fr.poly([(-r * 2.2, -r * .9), (-r * .2, -r * .9), (-r * .2, r * .9), (-r * 2.2, r * .9)]), '#9aa4b4', '#ffffff', '#3a4258'))
        gx, gy = px_ - r * 1.3, py_; ims.append(_p(ell(gx, gy, r * .55, r * .55) & ~ell(gx, gy, r * .22, r * .22), acc, '#ffffff', darken(acc, .5)))
        for dy in (-r * .75, r * .75): ims.append(_p(ell(px_ - r * 2, py_ + dy, 1.6, 1.6), '#ffe27a', '#ffffff', '#6a5a2a', (0, 0)))
    elif k == 'paw':
        ims.append(_p(ell(px_, py_, r * 1.15, r * 1.05), col, '#ffffff'))
        for dx, dy in ((.3, -.5), (.75, 0), (.3, .5)): ims.append(_p(ell(px_ + r * dx * 1.2, py_ + r * dy * 1.2, r * .26, r * .26), acc, '#ffffff', darken(acc, .5), (0, 0)))
    elif k == 'wraps':
        ims.append(_p(ell(px_ + 1, py_, r * 1.1, r * 1.05), col, '#ffffff'))
        ims.append(_p(capsule([(px_ - r, py_ - 1), (px_ - r * 2.6, py_ + 4), (px_ - r * 3.6, py_ - 1), (px_ - r * 4.6, py_ + 5)], [2.4, 2.1, 1.8, 1.6]), acc, '#ffffff', darken(acc, .5)))
    elif k == 'starfist':
        ims.append(_p(ell(px_ + 1, py_, r, r * .95), col, '#ffffff'))
        cx, cy = px_ + r * 1.2, py_; R_ = r * 2.4
        pts = [(cx + math.cos(math.pi / 5 * i) * (R_ if i % 2 == 0 else R_ * .42), cy + math.sin(math.pi / 5 * i) * (R_ if i % 2 == 0 else R_ * .42)) for i in range(10)]
        ims.append(_p(poly(*pts), acc, '#ffffff', darken(acc, .5)))
    elif k == 'shield':     # forearm shield
        sx, sy = px_ - r * .2, py_ - r * .2
        ims.append(_p(ell(sx, sy, r * 2.2, r * 2.2), col, '#ffffff'))
        ims.append(_p(ell(sx, sy, r * 1.5, r * 1.5), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(ell(sx, sy, r * .7, r * .7), '#f0d060', '#fff2a0', '#6a5a2a'))
    x_ = s.get('x')
    if x_ == 'flame':
        ims.append(_p(poly((px_ - 2, py_ - r), (px_ + 3, py_ - r * 2.6), (px_ + 8, py_ - r * 1.1), (px_ + 13, py_ - r * 2.0), (px_ + 14, py_ - r * .4), (px_ + 4, py_ - r * .5)), acc, '#ffffff', darken(acc, .5), (0, 0)))
    if x_ == 'spark':
        for dx, dy in ((r * 1.6, -r * 1.4), (r * 2.2, r * .8), (r * .2, r * 1.8)): ims.append(_p(poly((px_ + dx, py_ + dy - 4), (px_ + dx + 2, py_ + dy), (px_ + dx, py_ + dy + 4), (px_ + dx - 2, py_ + dy)), acc, '#ffffff', acc, (0, 0)))
    if x_ == 'beads':
        for i in range(5): a = -2.6 + i * .5; ims.append(_p(ell(px_ - 6 + math.cos(a) * r * 1.8, py_ + 8 + math.sin(a) * r * 1.4, 2.0, 2.0), acc, '#ffffff', darken(acc, .5), (0, 0)))
    return ims, (px_ + r * 2.4, py_)

# ---------------- cast focus objects
def cast_weapon(h, s, P, pose, x, y, ang, col, acc):
    big = BIG * h.get('wscale', 1) * s.get('size', 1); ims = []; k = s['p']
    hand_on = pose in ('cast', 'guard', 'raise', 'high', 'thrust', 'slash', 'slash2', 'rise', 'upper', 'leap', 'dive', 'spin', 'punch')
    r = (9 if pose in ('cast', 'thrust', 'slash', 'slash2', 'punch', 'rise', 'dive', 'leap', 'spin', 'upper') else 6.5) * big * .72
    if pose in ('hit', 'stance', 'kick'): r *= .6
    ox = 9 if pose in ('cast', 'thrust', 'slash', 'slash2', 'punch', 'leap', 'dive') else 6
    cx, cy = x + ox * big * .7, y - (3 if pose in ('upper', 'high', 'raise') else 0)
    if pose == 'kick': cx, cy = P['near_leg'][-1][0] + 8, P['near_leg'][-1][1]
    if k == 'orb':
        ims.append(_p(ell(cx, cy, r * 1.35, r * 1.35), lighten(acc, .1), '#ffffff', darken(acc, .45), (2, 1)))
        ims.append(_p(ell(cx, cy, r * .75, r * .75), '#ffffff', '#ffffff', lighten(acc, .3), (0, 0)))
        ims.append(_p(ell(cx, cy, r * 1.95, r * .75) & ~ell(cx, cy, r * 1.6, r * .5), col, '#ffffff', darken(col, .5), (0, 0)))
    elif k == 'twin_orb':
        c2 = s.get('col2') or '#7ae0ff'
        ims.append(_p(ell(cx - 2, cy - r * .8, r * .95, r * .95), acc, '#ffffff', darken(acc, .45))); ims.append(_p(ell(cx + 2, cy + r * .8, r * .95, r * .95), c2, '#ffffff', darken(c2, .45)))
        ims.append(_p(ell(cx, cy, r * .55, r * .55), '#ffffff', '#ffffff', '#c8b8ff', (0, 0)))
    elif k == 'seal':
        ims.append(_p(ell(cx, cy, r * 1.6, r * 1.6) & ~ell(cx, cy, r * 1.15, r * 1.15), acc, '#ffffff', darken(acc, .5), (1, 0)))
        ims.append(_p(ell(cx, cy, r * .85, r * .85), col, '#ffffff', darken(col, .5)))
        for a in range(0, 360, 72):
            ims.append(_p(ell(cx + math.cos(math.radians(a - 90)) * r * 1.4, cy + math.sin(math.radians(a - 90)) * r * 1.4, 2.2, 2.2), '#ffffff', '#ffffff', acc, (0, 0)))
        if s.get('x') == 'twin':
            ims.append(_p(ell(cx - r * 1.9, cy, r * .6, r * .6), '#ff5a5a', '#ffffff', '#7a1a1a')); ims.append(_p(ell(cx + r * 1.9, cy, r * .6, r * .6), '#5a8aff', '#ffffff', '#1a2a7a'))
    elif k == 'cards':
        for i, a in enumerate((-32, -16, 0, 16, 32)):
            fr = Fr(cx, cy + r * .9, -90 + a); cc = '#f4f0e8' if i != 2 else acc
            ims.append(_p(fr.poly([(2, -r * .55), (r * 2.3, -r * .55), (r * 2.3, r * .55), (2, r * .55)]), cc, '#ffffff', '#3a3a4a', (0, 1)))
            ims.append(_p(Fr(*fr.at(r * 1.2), 0).poly([(-1.5, -1.5), (1.5, -1.5), (1.5, 1.5), (-1.5, 1.5)]), acc if i != 2 else '#ffffff', '#ffffff', acc, (0, 0)))
    elif k == 'book':
        ims.append(_p(poly((cx - r * 1.7, cy - r * 1.1), (cx, cy - r * .7), (cx, cy + r * 1.2), (cx - r * 1.7, cy + r * .8)), '#f4ecd0', '#ffffff', '#6a5a3a'))
        ims.append(_p(poly((cx + r * 1.7, cy - r * 1.1), (cx, cy - r * .7), (cx, cy + r * 1.2), (cx + r * 1.7, cy + r * .8)), '#e8dcc0', '#ffffff', '#6a5a3a'))
        ims.append(_p(ell(cx, cy - r * 1.9, r * .55, r * .55), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(capsule([(cx - r * 1.2, cy - r * .1), (cx - r * .3, cy - r * .1)], [1.1, 1.1]), acc, '#ffffff', acc, (0, 0)))
    elif k == 'scroll':
        r *= .72
        ims.append(_p(capsule([(cx - r * 1.6, cy), (cx + r * 1.6, cy)], [r * .8, r * .8]), '#e8dcc0', '#ffffff', '#6a5a3a'))
        ims.append(_p(ell(cx - r * 1.6, cy, r * .85, r * .85) | ell(cx + r * 1.6, cy, r * .85, r * .85), acc, '#ffffff', darken(acc, .5)))
        ims.append(_p(poly((cx - r * 1.1, cy - r * 2.2), (cx + r * 1.1, cy - r * 2.2), (cx + r * 1.1, cy - r * .9), (cx - r * 1.1, cy - r * .9)), lighten(acc, .3), '#ffffff', acc, (0, 0)))
    elif k == 'mic':
        ims.append(_p(capsule([(cx - r * .3, cy + r * 1.8), (cx, cy)], [2.4, 2.4]), '#2a2a34', '#8a8aa0', '#111118'))
        ims.append(_p(ell(cx + 1, cy - r * .1, r * .95, r * .95), '#e8ecf4', '#ffffff', '#3a4258'))
        ims.append(_p(ell(cx + 1, cy - r * .1, r * .55, r * .55), acc, '#ffffff', darken(acc, .5), (0, 0)))
    return ims, (cx + r * 1.3, cy)

# ---------------- glue
def accent_of(h, s): return s.get('acc') or h.get('aura') or '#e8d070'
def default_spec(kind, cls_): return dict(DEFAULT.get(kind) or DEFAULT.get(cls_) or dict(p='straight', g='cross'))

def weapon(h, aura, TAB, CAST, ANG, kind_, cls_, glow):
    """Returns f(P, pose) -> RGBA layer, or None when the hero has no signature design."""
    if kind_ in ('wand', 'brush'): cls_ = 'staff'
    s = default_spec(kind_, cls_); s.update(SPEC.get(h['id'], {}))
    acc = accent_of(h, s); tier = h.get('tier', 1)
    k_ = kind_
    row = TAB.get(k_)
    col = h.get('blade') or s.get('col') or (row[2] if row else '#dfe3ee')
    if tier >= 2 and h.get('blade'): col = h['blade']      # a form's own blade colour wins; otherwise the hero keeps its signature colour
    elif tier >= 2: col = lighten(col, .1 * (tier - 1))
    hilt = h.get('hilt') or s.get('hilt') or (row[3] if row else '#6a4a2a')
    def f(P, pose):
        x, y = P['near_arm'][-1]; a = ANG.get(pose, -62)
        if cls_ == 'hand':
            ims, tip = hand_weapon(h, s, P, pose, x, y, a, h.get('wcol') or s.get('col') or '#e8d8c0', acc)
        elif cls_ == 'cast':
            ims, tip = cast_weapon(h, s, P, pose, x, y, a, h.get('wcol') or s.get('col') or '#3a3a5a', acc)
        elif cls_ in ('spear', 'staff', 'scythe', 'axe'):
            ims, tip = pole_weapon(h, s, P, pose, x, y, a, row[1], 3.6, col, acc, hilt)
        elif cls_ == 'chain':
            ims, tip = chain_weapon(h, s, P, pose, x, y, a, row[1], 5, col, acc, hilt)
        elif cls_ == 'twin':
            ims, tip = twin_pair(h, s, P, pose, x, y, a, col, acc, hilt, row[1], 5.0)
            if kind_ == 'triple':
                hx_, hy_ = P['head']; ims3, _ = blade_weapon(h, dict(s, inl=0, g='none', c='none', nogrip=1, size=s.get('size', 1) * .62, thick=1), P, pose, 73 + hx_, 45 + hy_, -126, row[1] * .9, 5.0, col, acc, hilt); ims = ims + ims3   # clenched in the teeth, slanting up and back past the head so its whole length shows
        else:
            Lb = row[1] if row else 22; wb = {'blade': 5.6, 'great': 8.2, 'rapier': 3.6, 'dagger': 4.6}.get(cls_, 5.6)
            ims, tip = blade_weapon(h, s, P, pose, x, y, a, Lb, wb, col, acc, hilt)
        fx = h.get('wfx')
        if fx and cls_ not in ('hand', 'cast'):
            arr = blank(); kfx, cfx = fx; rr_ = math.radians(a); dd = (math.cos(rr_), math.sin(rr_)); nn = (-dd[1], dd[0])
            Lx = math.hypot(tip[0] - x, tip[1] - y); n_ = max(4, int(Lx / 4))
            for i in range(n_):
                tt = 6 + (Lx - 6) * i / max(1, n_ - 1); bx_, by_ = x + dd[0] * tt, y + dd[1] * tt; off = [(-1) ** i * 4, (-1) ** (i + 1) * 5][i % 2] if kfx != 'gem' else 0
                for j in range(3 if kfx == 'flame' else 2):
                    ix, iy = int(round(bx_ + nn[0] * off + (j if kfx != 'flame' else 0))), int(round(by_ + nn[1] * off - (j if kfx == 'flame' else 0)))
                    for ddx in (0, 1):
                        if 0 <= ix + ddx < W and 0 <= iy < H: arr[iy, ix + ddx] = hexc(cfx, 235)
            ims = ims + [Image.fromarray(arr)]
        res = over(*ims)
        if h.get('wglow'): res = over(glow(res, h['wglow'][0], h['wglow'][1]), res)
        return res
    return f
