"""Side-view (facing right) fighting poses for the 5 heroes. Same 128px / 100px-tall frame, same palette. Throwaway spike."""
from engine import *
def R(c, **k): return make_ramp(c, **k)
from hair import strand, hair_from
from engine import capsule, SKIN, paint
from PIL import ImageDraw

def darker(r, k=.78):
    return {n: (tuple(int(c * k) for c in v[:3]) + (255,)) for n, v in r.items()}
POSES = {
 'stance': dict(far_arm=[(57, 59), (52, 70), (61, 67)], near_arm=[(61, 59), (68, 68), (74, 57)], far_leg=[(58, 86), (50, 100), (43, 114)], near_leg=[(63, 86), (72, 99), (69, 114)],
                torso=[(60, 56), (60, 70), (60, 84)], head=(0, 0)),
 'punch':  dict(far_arm=[(56, 59), (51, 66), (58, 62)], near_arm=[(62, 59), (74, 60), (89, 59)], far_leg=[(58, 86), (48, 99), (40, 114)], near_leg=[(64, 86), (75, 99), (73, 114)],
                torso=[(61, 56), (62, 70), (60, 84)], head=(2, 0)),
 'kick':   dict(far_arm=[(56, 59), (50, 65), (46, 73)], near_arm=[(60, 59), (66, 66), (70, 58)], far_leg=[(58, 86), (57, 100), (57, 114)], near_leg=[(63, 86), (77, 91), (92, 90)],
                torso=[(58, 56), (58, 70), (59, 84)], head=(-2, 0)),
 'hit':    dict(far_arm=[(56, 59), (50, 70), (45, 80)], near_arm=[(58, 59), (52, 66), (46, 60)], far_leg=[(59, 86), (52, 100), (46, 113)], near_leg=[(63, 86), (70, 99), (70, 113)],
                torso=[(56, 56), (58, 70), (61, 84)], head=(-4, 1)),
}
POSES_EXTRA_HOOK = None
def limb(pts, rad, foot=None):
    m = capsule(pts, rad)
    return m
def build_side(hero, spec, pose='stance', expr='calm'):
    P = {k: ([(x, y + (3 if i == 0 else 0)) for i, (x, y) in enumerate(v)] if k in ('far_arm', 'near_arm') else v) for k, v in (POSES.get(pose) or hero['extra_poses'][pose]).items()}; hx, hy = P['head']
    # ----- masks
    far_arm = capsule(P['far_arm'], [4.4, 3.9, 3.5]); far_hand = ell(*P['far_arm'][-1], 4.4, 4.4)
    near_arm = capsule(P['near_arm'], [4.8, 4.2, 3.7]); near_hand = ell(*P['near_arm'][-1], 4.6, 4.6)
    def leg(pts, up):
        m = capsule(pts, [6.2, 5.0, 3.6]); (ax, ay) = pts[-1]
        foot = capsule([(ax, ay), (ax + 7, ay + 4)] if not up else [(ax, ay), (ax + 4, ay + 5)], [3.4, 2.6]) if True else None
        return m, foot
    far_leg, far_foot = leg(P['far_leg'], False); near_leg, near_foot = leg(P['near_leg'], pose == 'kick')
    tp = [(x, y + (3 if i == 0 else 0)) for i, (x, y) in enumerate(P['torso'])]
    torso = capsule(tp, [6.6, 7.4, 7.4] if hero['sex'] == 'female' else [7.6, 8.8, 8.2])
    neck = capsule([(P['torso'][0][0] + 0.5, 58), (P['torso'][0][0] + hx * .5 + 0.5, 49)], [3.6, 3.6])
    # ----- split parts by height for clothing choice
    def yband(m, y0, y1): return m & (Y >= y0) & (Y <= y1)
    layers = []
    def part(m, ramp, **kw): layers.append(paint(m, ramp, hi_band=1, sh_band=1, **kw))
    sp = spec
    SK = sp.get('SK', SKIN)
    def arm_parts(arm, hand, far):
        d = (lambda r: darker(r)) if far else (lambda r: r)
        sh = sp['uarm'] if sp['uarm'] else SK
        fo = sp['farm'] if sp['farm'] else SK
        (x_el, y_el) = (arm_pts[1])
        up = arm & ((X + 0) * 0 == 0) & ~(ell(*arm_pts[-1], 4.5, 4.5))
        # upper arm = points up to the elbow, forearm beyond: split by distance to shoulder vs wrist
        dist_s = (X - arm_pts[0][0]) ** 2 + (Y - arm_pts[0][1]) ** 2; dist_w = (X - arm_pts[-1][0]) ** 2 + (Y - arm_pts[-1][1]) ** 2
        upper = arm & (dist_s <= dist_w); fore = arm & ~upper
        part(upper, d(sh)); part(fore, d(fo)); part(hand, d(sp.get('hand') or SK))
    layers_far = []
    # far arm & leg first
    if hero.get('side_back'): layers.append(hero['side_back'](P, hx, hy))
    arm_pts = P['far_arm']; arm_parts(far_arm, far_hand, True)
    for m, ft, pts in ((far_leg, far_foot, P['far_leg']),):
        d = darker
        dist = (Y - pts[0][1]); thigh = m & (Y <= (pts[0][1] + pts[1][1]) / 2 + 2) if pose != 'kick' else m & (X <= (pts[0][0] + pts[1][0]) / 2)
        part(m & ~thigh, d(sp['shin'] or SK)); part(thigh, d(sp['thigh'])); part(ft & ~m, d(sp['foot']))
    # torso
    part(torso, sp['torso'])
    if not sp.get('chest_skin'): part(neck, sp['torso'])      # garment runs up to the head: no bare neck
    if sp.get('belt') is not None: part(torso & (Y >= P['torso'][2][1] - 6) & (Y <= P['torso'][2][1] - 2), sp['belt'], strength=.4)
    if sp.get('chest_skin'):      # canon open vest: bare chest strip on the front edge
        fx = P['torso'][0][0] + 8
        part(torso & (X >= fx - 5) & (Y >= 58) & (Y <= 76), SK)
    if sp.get('trim'): part(torso & (Y <= 58), sp['trim'], strength=.5)
    if hero.get('side_mid'): layers.append(hero['side_mid'](P, hx, hy, torso))
    # near leg
    m, ft, pts = near_leg, near_foot, P['near_leg']
    thigh = m & (Y <= (pts[0][1] + pts[1][1]) / 2 + 2) if pose != 'kick' else m & (X <= (pts[0][0] + pts[1][0]) / 2)
    part(m & ~thigh, sp['shin'] or SK); part(thigh, sp['thigh']); part(ft & ~m, sp['foot'])
    # head layers
    head_layers = []
    cx, cy = 60 + hx, 35 + hy
    skull = ell(cx, cy, 15.5, 15.5) | ell(cx + 7, cy + 5, 7.5, 10)
    jaw = skull & ~(ell(cx + 7, cy + 5, 7.5, 10) & (Y < cy - 4))
    face = skull
    nose = ell(cx + 14.5, cy + 6, 1.8, 1.8)
    ear = ell(cx - 1.5, cy + 3, 2.6, 3.4)
    fm = paint(face | nose | (neck if sp.get('chest_skin') else np.zeros_like(neck)), SK, hi_band=1, sh_band=2)
    head_layers.append(fm)
    ea = np.array(paint(ear, R('#f4c8c0', outline='#b0869a'), hi_band=1, sh_band=1)); head_layers.append(Image.fromarray(ea))
    # face features
    a = blank(); ex, ey = cx + 7, cy + 4
    iris = hexc(hero['eyes']['iris']); shade = hexc(hero['eyes']['shade'])
    em = {'calm': 'open', 'shout': 'glare', 'hurt': 'x', 'smirk': 'open', 'angry': 'glare'}.get(expr, 'open')
    style = hero['eyes']['style']
    if em == 'open':
        rows = [" DD", "DHD", "DID", "DSD", " D "] if style in ('big', 'lash') else [" DD", "HDD", "DDD", "DDD", " D "]
        for r, row in enumerate(rows):
            for c, ch in enumerate(row):
                if ch != ' ': a[int(ey) + r - 1, int(ex) + c] = {'D': DK, 'I': iris, 'S': shade, 'H': WH}[ch]
        if style == 'lash': px(a, DK, [(int(ex) + 2, int(ey) - 2)])
    elif em == 'glare':
        for c in range(3): a[int(ey), int(ex) + c] = DK
        px(a, DK, [(int(ex) + 2, int(ey) + 1)] + [(int(ex) + c, int(ey) + 1 + (c > 0)) for c in range(1, 3)]); px(a, DK, [(int(ex), int(ey) + 1), (int(ex) + 1, int(ey) + 2), (int(ex), int(ey) + 3)] if False else [])
        for r in range(1, 4): a[int(ey) + r, int(ex) + 1] = iris if r > 1 else DK
    else:
        px(a, DK, [(int(ex), int(ey) - 1), (int(ex) + 1, int(ey)), (int(ex) + 2, int(ey) + 1), (int(ex) + 2, int(ey) - 1), (int(ex), int(ey) + 1), (int(ex) + 1, int(ey) + 2)][:6])
    # brow
    by = int(ey) - 3
    brow_kind = {'shout': 'angry', 'angry': 'angry', 'hurt': 'hurt'}.get(expr, 'flat')
    bxy = {'flat': [(0, 0), (1, 0), (2, 0)], 'angry': [(0, -1), (1, 0), (2, 1)][::-1] if False else [(0, 1), (1, 0), (2, -1)][::-1], 'hurt': [(0, 1), (1, 0), (2, -1)]}[brow_kind]
    if brow_kind == 'angry': bxy = [(0, -1), (1, 0), (2, 1)]
    px(a, hexc(hero.get('brow', '#2a1e34')), [(int(ex) - 1 + dx, by + dy) for dx, dy in bxy])
    # mouth
    mx, my = int(cx + 9), int(cy + 13)
    if expr in ('shout',): px(a, MOUTHC, rect(mx, my - 1, mx + 4, my + 3)); px(a, TEETH, hl(mx, mx + 4, my - 1)); px(a, TONGUE, hl(mx + 1, mx + 3, my + 3))
    elif expr == 'hurt': px(a, MOUTHC, [(mx, my + 2), (mx + 1, my + 1), (mx + 2, my + 1), (mx + 3, my + 2)])
    elif expr == 'smirk': px(a, MOUTHC, [(mx, my + 1), (mx + 1, my + 1), (mx + 2, my), (mx + 3, my - 1)])
    elif expr == 'angry': px(a, MOUTHC, rect(mx, my, mx + 4, my + 2)); px(a, TEETH, rect(mx + 1, my + 1, mx + 3, my + 1))
    else: px(a, MOUTHC, [(mx, my), (mx + 1, my + 1), (mx + 2, my + 1), (mx + 3, my + 1), (mx + 4, my)])
    for f in hero.get('cheek_side', []): px(a, hexc(f['color']), [(cx + dx, cy + dy) for dx, dy in f['pts']])
    head_layers.append(Image.fromarray(a))
    head_layers.append(hero['side_hair'](cx, cy, hero, skull))
    if hero.get('side_gear'): head_layers.append(hero['side_gear'](cx, cy, skull))
    if sp.get('collar'):
        tx = P['torso'][0][0] + hx * .5; col = sp['collar']
        tall = sp.get('collar_tall', 0)
        ring = ell(tx, 56.5, 6.8, 3.2) | (ell(tx, 54, 5.2, 3 + tall) & (Y >= 53 - tall))
        ring &= (Y >= 52 - tall) & (Y <= 60)
        if sp.get('collar_v'):                       # open V of an undershirt: leave the front throat bare
            ring &= ~((X >= tx + 1) & (Y <= 54))
        head_layers.append(paint(ring, col, hi_band=1, sh_band=1, strength=.5))
    near_arm_layers = []
    arm_pts = P['near_arm']
    layers_n = []
    saved = layers[:]; layers.clear()
    arm_parts(near_arm, near_hand, False); near_layers = layers[:]; layers.clear(); layers.extend(saved)
    if sp.get('wrap'): pass
    # compose: (layers already ordered far arm, far leg, torso, near leg) -> head -> near arm
    front = [hero['side_front'](P, hx, hy)] if hero.get('side_front') else []
    if hero.get('weapon'):
        w = hero['weapon'](P, pose)
        if w is not None: front.append(w)
    return over(*layers, *head_layers, *near_layers, *front)
