"""Held weapons + armed poses for the side view. Kinds come from the game's own WARRIOR_WEAPON table (weapon_kinds.json)."""
import json, math
from gen2 import *
KINDS = json.load(open('weapon_kinds.json'))
# kind -> (class, length, blade colour, hilt colour)
TAB = {
 'sword': ('blade', 22, '#d8dce8', '#8a6a3a'), 'katana': ('blade', 26, '#dfe3ee', '#2a2438'), 'nichirin': ('blade', 26, '#2a2a34', '#2a2438'), 'flamekatana': ('blade', 26, '#ff9a3a', '#2a2438'),
 'chokuto': ('blade', 24, '#c8ccd8', '#2a2a3a'), 'jian': ('blade', 26, '#dfe3ee', '#7a3a3a'), 'dreamblade': ('blade', 26, '#eceaf4', '#8a8aa8'), 'nanoblade': ('blade', 24, '#7ae0ff', '#2a2a3a'),
 'zsaber': ('blade', 26, '#7ad88a', '#2a3a2a'), 'demonblade': ('great', 30, '#2a2a34', '#5a3a2a'), 'rapier': ('rapier', 28, '#eceaf4', '#c8a040'),
 'greatsword': ('great', 34, '#aab0be', '#3a3a4a'), 'nodachi': ('great', 34, '#dfe3ee', '#2a2438'), 'cleaver': ('great', 28, '#c0c8d8', '#4a3a2a'), 'battleaxe': ('axe', 26, '#b8c0cc', '#5a3a2a'),
 'twin': ('twin', 21, '#dfe3ee', '#2a2a3a'), 'triple': ('twin', 24, '#dfe3ee', '#e8e8d0'), 'odm': ('twin', 20, '#e8ecf4', '#5a5a6a'),
 'dagger': ('dagger', 12, '#dfe3ee', '#4a3a5a'), 'kunai': ('dagger', 11, '#aab0be', '#2a2a3a'),
 'spear': ('spear', 40, '#dfe3ee', '#6a4a2a'), 'staff': ('staff', 34, '#8a6a3a', '#e0c060'), 'wand': ('staff', 22, '#f0d060', '#e04a78'), 'scythe': ('scythe', 38, '#c8ccd8', '#4a3a2a'),
 'chainblade': ('chain', 22, '#c8ccd8', '#5a5a6a'), 'vine': ('chain', 24, '#6ac07a', '#3a7a4a'), 'chainsaw': ('great', 22, '#d0d0d8', '#d04a3a'),
 'brush': ('staff', 18, '#2a2438', '#8a6a3a'), 'mic': ('staff', 12, '#2a2a34', '#3ac8c8'),
}
CAST = {'ki', 'seal', 'frostfire', 'cards', 'book', 'blueprint', 'wand', 'mic', 'brush'}
ARMED_CLS = {'blade', 'great', 'rapier', 'axe', 'twin', 'dagger', 'spear', 'staff', 'scythe', 'chain'}
ANG = {'guard': -62, 'raise': -128, 'slash': 32, 'slash2': 118, 'thrust': -2, 'hit': 104, 'stance': -62, 'punch': -62, 'kick': -62, 'cast': -20}
EXTRA = {   # armed / cast poses (hands forward). format like side.POSES
 'guard':  dict(far_arm=[(57, 59), (60, 68), (69, 64)], near_arm=[(61, 59), (68, 66), (74, 60)], far_leg=[(58, 86), (50, 100), (43, 114)], near_leg=[(63, 86), (72, 99), (69, 114)], torso=[(60, 56), (60, 70), (60, 84)], head=(0, 0)),
 'raise':  dict(far_arm=[(57, 59), (62, 54), (66, 48)], near_arm=[(61, 59), (66, 52), (66, 44)], far_leg=[(58, 86), (50, 100), (43, 114)], near_leg=[(63, 86), (70, 99), (68, 114)], torso=[(59, 56), (59, 70), (60, 84)], head=(-1, 0)),
 'slash':  dict(far_arm=[(56, 59), (68, 63), (80, 70)], near_arm=[(61, 59), (72, 62), (82, 68)], far_leg=[(58, 86), (48, 100), (40, 114)], near_leg=[(64, 86), (76, 98), (76, 114)], torso=[(62, 56), (63, 70), (61, 84)], head=(2, 1)),
 'slash2': dict(far_arm=[(56, 59), (66, 68), (72, 80)], near_arm=[(61, 59), (70, 70), (76, 80)], far_leg=[(58, 86), (46, 100), (38, 114)], near_leg=[(64, 86), (78, 98), (78, 114)], torso=[(63, 57), (64, 71), (61, 85)], head=(3, 2)),
 'thrust': dict(far_arm=[(56, 59), (66, 61), (76, 61)], near_arm=[(61, 59), (72, 59), (84, 58)], far_leg=[(58, 86), (46, 100), (38, 114)], near_leg=[(64, 86), (78, 96), (80, 114)], torso=[(62, 56), (63, 70), (61, 84)], head=(2, 0)),
 'cast':   dict(far_arm=[(56, 59), (66, 62), (78, 62)], near_arm=[(61, 59), (72, 60), (84, 60)], far_leg=[(58, 86), (49, 100), (42, 114)], near_leg=[(63, 86), (73, 99), (71, 114)], torso=[(61, 56), (62, 70), (60, 84)], head=(1, 0)),
}
BLADE_BY_ID = {'sun_breath': '#4a4a5a', 'water_breather': '#3a8ac8', 'insect_breath': '#c8a0f0', 'mist_breath': '#a8e0d8', 'emerald_saber': '#7ab88a', 'thunder_ronin': '#f4d84a', 'love_breath': '#f08aa8', 'aurora_valkyrie': '#eceaf4', 'solo_monarch': '#a78bff', 'tower_bam': '#e0e0f0', 'solo_iron': '#c0c8d8', 'blue_exorcist': '#7ab0ff', 'cheon': '#7ae0ff'}
def kind(h): return h.get('wkind') or KINDS[h['id']]
def cls(h):
    k = kind(h)
    if k in CAST: return 'cast'
    return TAB[k][0] if k in TAB else 'hand'
def moves(h):
    c = cls(h)
    if c == 'hand': return dict(idle=('stance', 'calm'), dash=('kick', 'angry'), windup=('stance', 'focus'), attack=[('punch', 'shout'), ('kick', 'angry')], hit=('hit', 'hurt'), gallery='stance')
    if c == 'cast': return dict(idle=('stance', 'calm'), dash=('stance', 'angry'), windup=('guard', 'focus'), attack=[('cast', 'shout'), ('cast', 'angry')], hit=('hit', 'hurt'), gallery='stance')
    a = {'rapier': [('thrust', 'shout'), ('thrust', 'angry')], 'spear': [('thrust', 'shout'), ('thrust', 'angry')], 'staff': [('thrust', 'shout'), ('cast', 'angry')], 'twin': [('slash', 'shout'), ('thrust', 'angry')],
         'dagger': [('slash', 'shout'), ('thrust', 'angry')]}.get(c, [('slash', 'shout'), ('slash2', 'angry')])
    return dict(idle=('guard', 'calm'), dash=('guard', 'angry'), windup=('raise', 'focus'), attack=a, hit=('hit', 'hurt'), gallery='guard')
def _bar(p, a, L, w0, w1=None):
    w1 = w0 if w1 is None else w1; r = math.radians(a); d = (math.cos(r), math.sin(r)); q = (p[0] + d[0] * L, p[1] + d[1] * L)
    return capsule([p, q], [w0 / 2, (w1 or w0) / 2]), q, d
def glow(img, col, n):
    a = np.array(img)[..., 3] > 0; g = a.copy()
    for _ in range(n):
        g = g | np.roll(g, 1, 0) | np.roll(g, -1, 0) | np.roll(g, 1, 1) | np.roll(g, -1, 1)
    out = np.zeros((H, W, 4), np.uint8); out[g & ~a] = hexc(col, 150 if n < 2 else 190); return Image.fromarray(out)
def hand_glow(h):
    wg = h.get('wglow')
    if not wg: return None
    def f(P, pose):
        x, y = P['near_arm'][-1]; r = 3 + wg[1]; return paint(ell(x + 1, y, r, r), R(wg[0], hi='#ffffff', outline=darken(wg[0], .5)), hi_band=2, sh_band=1, strength=.8)
    return f
def weapon_fn(h, aura):
    k = kind(h)
    if k in CAST:
        def cf(P, pose):
            if pose not in ('cast', 'guard'): return None
            x, y = P['near_arm'][-1]; r = 7 if pose == 'cast' else 4; m = ell(x + 8, y, r, r) | ell(x + 8, y, r + 2.5, r + 2.5) & ~ell(x + 8, y, r + 1.2, r + 1.2)
            return paint(ell(x + 8, y, r, r), R(aura, hi='#ffffff', outline=darken(aura, .5)), hi_band=2, sh_band=1, strength=.9)
        return cf
    if k not in TAB: return hand_glow(h)
    c, L, col, hilt = TAB[k]; col = h.get('blade') or BLADE_BY_ID.get(h['id']) or col
    if h.get('tier', 1) >= 2 and not h.get('blade'): col = lighten(col, .3 if h['tier'] == 2 else .15) if not h.get('wglow') else lighten(h['wglow'][0], .55)
    hilt = h.get('hilt') or hilt
    def f(P, pose):
        x, y = P['near_arm'][-1]; a = ANG.get(pose, -62); L_ = L * h.get('wscale', 1)
        ims = []
        def one(ox, oy, ang):
            r = math.radians(ang); d = (math.cos(r), math.sin(r)); n = (-d[1], d[0])
            base = (ox + d[0] * 2, oy + d[1] * 2)
            grip, _, _ = _bar((ox - d[0] * 3.5, oy - d[1] * 3.5), ang, 6, 3.4)
            L2 = []
            wid = h.get('wwid', 1) * {'blade': 5.6, 'great': 8.2, 'rapier': 3.6, 'axe': 3.8, 'twin': 5.0, 'dagger': 4.6, 'spear': 3.6, 'staff': 3.8, 'scythe': 3.6, 'chain': 5.0}[c]
            if c in ('spear', 'staff', 'scythe', 'axe'):
                shaft, tip, _ = _bar((ox - d[0] * 6, oy - d[1] * 6), ang, L_ + 6, wid)
                L2.append(paint(shaft, R(hilt if c != 'spear' else '#8a6a3a', outline=darken(hilt, .6)), hi_band=1, sh_band=1))
                if c == 'spear': head = poly((tip[0] + d[0] * 9, tip[1] + d[1] * 9), (tip[0] + n[0] * 3.2, tip[1] + n[1] * 3.2), (tip[0] - n[0] * 3.2, tip[1] - n[1] * 3.2)); L2.append(paint(head, R(col, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
                if c == 'staff': L2.append(paint(ell(tip[0], tip[1], 3.4, 3.4), R(col if k != 'brush' else '#2a2438', hi='#ffffff', outline=darken(col, .5)), hi_band=1, sh_band=1))
                if c == 'scythe': bl = poly((tip[0], tip[1]), (tip[0] + n[0] * 12 + d[0] * 4, tip[1] + n[1] * 12 + d[1] * 4), (tip[0] + n[0] * 6, tip[1] + n[1] * 6 - 1), (tip[0] - d[0] * 3, tip[1] - d[1] * 3)); L2.append(paint(bl, R(col, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
                if c == 'axe': hd = ell(tip[0] + n[0] * 3, tip[1] + n[1] * 3, 6, 5) | ell(tip[0] - n[0] * 3, tip[1] - n[1] * 3, 5, 4); L2.append(paint(hd, R(col, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
            else:
                bl, tip, _ = _bar(base, ang, L_, wid, wid * .55)
                L2.append(paint(bl, R(col, hi='#ffffff', outline=darken(col, .62) if c != 'rapier' else '#6a6a8a'), hi_band=1, sh_band=1))
                guard, _, _ = _bar((ox + d[0] * 2 + n[0] * -3.4, oy + d[1] * 2 + n[1] * -3.4), ang + 90, 6.8, 2.4); L2.append(paint(guard, R('#c8a040' if c != 'great' else '#7a7a8a', hi='#fff2a0', outline='#4a3a1a'), hi_band=1, sh_band=1))
                L2.insert(0, paint(grip, R(hilt, outline=darken(hilt, .6)), hi_band=1, sh_band=1))
                if c == 'chain': L2.append(paint(capsule([tip, (tip[0] + d[0] * 6 + n[0] * 3, tip[1] + d[1] * 6 + n[1] * 3), (tip[0] + d[0] * 12, tip[1] + d[1] * 12 + 1)], [1.1, 1.1, 1.8]), R('#8a8a9a', hi='#ffffff'), hi_band=1, sh_band=1))
            return L2, tip, d
        parts, tip, d = one(x, y, a)
        fx = h.get('wfx')
        if fx and c in ('blade', 'great', 'rapier', 'twin', 'dagger', 'axe', 'spear', 'scythe', 'chain'):
            arr = blank(); kfx, cfx = fx; rr_ = math.radians(a); dd = (math.cos(rr_), math.sin(rr_)); nn = (-dd[1], dd[0]); n_ = max(3, int(L_ / 3.2))
            for i in range(n_):
                tt = 4 + (L_ - 3) * i / max(1, n_ - 1); bx_, by_ = x + dd[0] * tt, y + dd[1] * tt; off = [(-1) ** i * 3, (-1) ** (i + 1) * 4][i % 2] if kfx != 'gem' else 0
                if kfx == 'flame': pts = [(bx_ + nn[0] * off, by_ + nn[1] * off - j) for j in range(3)] + [(bx_ + nn[0] * off + 1, by_ + nn[1] * off - 1)]
                elif kfx == 'bolt': pts = [(bx_ + nn[0] * off, by_ + nn[1] * off), (bx_ + nn[0] * off + 1, by_ + nn[1] * off + 1), (bx_ + nn[0] * off - 1, by_ + nn[1] * off + 2)]
                elif kfx == 'gem': pts = [(bx_ + nn[0] * 1.5, by_ + nn[1] * 1.5), (bx_ - nn[0] * 1.5, by_ - nn[1] * 1.5)] if i % 2 == 0 else []
                else: pts = [(bx_ + nn[0] * off, by_ + nn[1] * off), (bx_ + nn[0] * off + 1, by_ + nn[1] * off)]
                for px_, py_ in pts:
                    ix, iy = int(round(px_)), int(round(py_))
                    if 0 <= ix < W and 0 <= iy < H: arr[iy, ix] = hexc(cfx, 235)
            parts = parts + [Image.fromarray(arr)]
        if c == 'twin':
            far = P['far_arm'][-1]; p2, _, _ = one(far[0], far[1], a - 20 if pose in ('slash', 'slash2') else a + 24); ims = p2 + parts
            if k == 'triple':   # third sword held in the mouth
                tx_, ty_ = P['torso'][0][0] + 15, P['torso'][0][1] - 22; p3, _, _ = one(tx_, ty_, a * .5 + 4); ims = ims + p3
        else: ims = parts
        # slash smear: faint arc behind the blade while it swings
        if pose in ('slash', 'slash2') and c in ('blade', 'great', 'axe', 'chain', 'twin', 'dagger', 'scythe'):
            arr = blank(); span = range(-6, 1) if pose == 'slash' else range(0, 7); rr = L_ * .85
            for t in span:
                ang = math.radians(a - 80 * (abs(t) / 6.0) * (1 if pose == 'slash' else -1)); px_ = int(x + math.cos(ang) * rr); py_ = int(y + math.sin(ang) * rr)
                for ddx, ddy in ((0, 0), (1, 0), (0, 1), (1, 1), (-1, 0)):
                    if 0 <= px_ + ddx < W and 0 <= py_ + ddy < H: arr[py_ + ddy, px_ + ddx] = (255, 255, 255, 200 if abs(t) < 3 else 120)
            ims = [Image.fromarray(arr)] + ims
        res = over(*ims)
        if h.get('wglow'): res = over(glow(res, h['wglow'][0], h['wglow'][1]), res)
        return res
    return f
