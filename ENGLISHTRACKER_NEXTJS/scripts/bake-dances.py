"""Turns AIST++ dance motion capture into src/lib/hero-3d/dance-clips.ts for the chibi hero rig.

Source: AIST++ annotations (Google LLC, CC BY 4.0, https://google.github.io/aistplusplus_dataset/), read as an .npz of
five-second windows (name, pose, trans, scale) at 30 fps, each window starting 2.5 s after the one before.
Usage: python bake-dances.py windows.npz ../src/lib/hero-3d/dance-clips.ts      (needs numpy and scipy)

What it does: finds eight-beat phrases that hit the beat and face the front, re-times them to beats, re-aims the
arms and legs for the short chibi limbs (feet at the right height, hands kept out of the big head), sets the body down
on the floor, keeps the standing foot planted, and joins the end of each phrase to its start.
"""
import base64, collections, re, sys
from multiprocessing import Pool
import numpy as np
from scipy.ndimage import gaussian_filter1d, minimum_filter1d
from scipy.spatial.transform import Rotation as R

BEATS, PER_BEAT, FPS = 8, 6, 30
THIGH, SHIN, FLOOR, REST_Y = 0.22, 0.34, 0.10, 0.68
PARENT = [-1, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 12, 13, 14, 16, 17, 18, 19, 20, 21]
OFF = np.array([[0, 0, 0], [.06, -.09, 0], [-.06, -.09, 0], [0, .12, -.03], [.04, -.38, 0], [-.04, -.38, 0], [0, .14, 0],
    [-.015, -.42, -.04], [.015, -.42, -.04], [0, .055, 0], [.04, -.06, .12], [-.04, -.06, .12], [0, .21, -.03], [.08, .12, -.02],
    [-.08, .12, -.02], [0, .09, .05], [.11, .04, -.01], [-.11, .04, -.01], [.26, -.01, -.02], [-.26, -.01, -.02], [.25, .01, 0],
    [-.25, .01, 0], [.08, 0, 0], [-.08, 0, 0]])
# Phrases kept per style, KPop's own styles first: street jazz, LA hip hop, middle hip hop, waacking, locking, popping, house, krump.
GENRES = [('JS', 'Street jazz', 9), ('LH', 'LA hip hop', 9), ('MH', 'Hip hop', 8), ('WA', 'Waacking', 6),
          ('LO', 'Locking', 8), ('PO', 'Popping', 6), ('HO', 'House', 3), ('KR', 'Krump', 3)]
KPOP_GENRES = 4

norm = lambda v: v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
mv = lambda m, v: np.einsum('...ij,...j->...i', m, v)
tr = lambda m: np.swapaxes(m, -1, -2)
turn_about = lambda axis, a: R.from_rotvec(np.eye(3)[axis] * np.asarray(a)[:, None]).as_matrix()
smooth = lambda x, s: gaussian_filter1d(x, s, axis=0, mode='nearest')


def fk(pose, trans):
    n = len(pose)
    loc = R.from_rotvec(pose.reshape(-1, 3)).as_matrix().reshape(n, 24, 3, 3)
    G, J = np.zeros((n, 24, 3, 3)), np.zeros((n, 24, 3))
    G[:, 0], J[:, 0] = loc[:, 0], trans
    for j in range(1, 24):
        p = PARENT[j]
        G[:, j] = G[:, p] @ loc[:, j]
        J[:, j] = J[:, p] + mv(G[:, p], OFF[j])
    return G, J


def limb(d, f, ref, sign):
    """Rotation of an upper limb hanging down -y that points along d and whose hinge bends towards f, and the bend."""
    y = -norm(d)
    perp = lambda v: v - (v * y).sum(-1, keepdims=True) * y
    z = norm(perp(f) * sign + 0.2 * perp(ref))
    m = np.stack([np.cross(y, z), y, z], -1)
    return m, sign * np.arccos(np.clip((norm(f) * -y).sum(-1), -1, 1))


def clear_of(d, f, side, head_rot):
    """Turns the arm until forearm and hand are outside the head and the trunk."""
    d, f = norm(d), norm(f)
    shoulder = np.array([.44 * side, .22, 0])
    for _ in range(14):
        for centre, half, rot in ((np.array([0, .72, 0]), np.array([.53, .48, .47]), head_rot), (np.zeros(3), np.array([.40, .38, .29]), None)):
            for seg in (.02, .14, .26):
                p = shoulder + d * .18 + f * seg - centre
                q = p if rot is None else mv(tr(rot), p)
                depth = half - np.abs(q)
                inside = (depth > 0).all(-1)
                # Out by the nearest side; never backwards or through the middle of the head.
                out_x, out_z = depth[:, 0] + np.where(q[:, 0] * side < 0, 9, 0), depth[:, 2] + np.where(q[:, 2] < 0, 9, 0)
                push = np.where((out_x < out_z)[:, None], np.array([side, 0, 0.]) * np.minimum(out_x, .3)[:, None], np.array([0, 0, 1.]) * np.minimum(out_z, .3)[:, None])
                if rot is not None: push = mv(rot, push)
                push = push * inside[:, None]
                d, f = norm(d + push * .9), norm(f + push * 1.8)
    return d, f


def retarget(pose, trans):
    G, J = fk(pose, trans)
    J, G = J, G
    fwd = G[:, 0, :, 2]
    yaw = np.unwrap(np.arctan2(fwd[:, 0], fwd[:, 2]))
    Y = turn_about(1, yaw)
    hips = tr(Y) @ G[:, 0]
    # The short trunk reads best with the lean of the whole back in the spine and a softer tilt of the hips.
    hips = R.from_rotvec(R.from_matrix(hips).as_rotvec() * .7).as_matrix()
    H = Y @ hips
    # A big head on a short neck hides the body when it folds, so a deep bow stops at about 40 degrees...
    up = G[:, 9, :, 1]
    lean = np.arccos(np.clip(up[:, 1], -1, 1))
    axis = norm(np.cross(up, [0, 1, 0]))
    chest_at = R.from_rotvec(axis * np.maximum(0, lean - .7 * np.tanh(lean / .7))[:, None]).as_matrix() @ G[:, 9]
    spine = tr(H) @ chest_at
    # ...and the face keeps partly to where the body faces, for the audience.
    face = R.from_matrix(tr(Y) @ G[:, 15]).as_rotvec() * .6
    head = tr(chest_at) @ Y @ R.from_rotvec(face).as_matrix()
    out = dict(yaw=yaw, hips=hips, spine=spine, head=head, bowed=(chest_at @ head)[:, 1, 2] < -.5)
    feet = []
    # The filmed floor drifts, so it is measured around each moment; no jump lasts this long.
    ground = smooth(minimum_filter1d(J[:, [7, 8, 10, 11], 1].min(1), 41), 8)
    # The rig's left is the picture's left: the dancer's right.
    for name, side, sh, el, wr, hip, kn, an in (('L', -1, 17, 19, 21, 2, 5, 8), ('R', 1, 16, 18, 20, 1, 4, 7)):
        chest = tr(G[:, 9])
        d, f = clear_of(smooth(mv(chest, J[:, el] - J[:, sh]), .7), smooth(mv(chest, J[:, wr] - J[:, el]), .7), side, head)
        out['arm' + name], out['elbow' + name] = limb(d, f, mv(chest, G[:, sh, :, 2]), 1)
        out['elbow' + name] *= -.85  # short arms need longer lines
        hand = d * .18 + f * .85 * .24 + np.array([.44 * side, 0, 0])
        out['show' + name] = np.maximum(0, np.abs(hand[:, 0]) - .5) + np.maximum(0, hand[:, 1] + .05)
        # Legs: same foot place relative to the hip, scaled to the short leg, solved with the knee pointing as filmed.
        to = mv(tr(H), J[:, an] - J[:, hip])
        reach = np.linalg.norm(to, axis=-1) / .80
        L = np.clip(reach, .45, .995) * (THIGH + SHIN)
        aim = norm(to)
        aim[:, 0] = np.where(aim[:, 0] * side < -.12, -.12 * side, aim[:, 0])
        aim = norm(aim)
        pole = mv(tr(H), J[:, kn] - J[:, hip])
        pole = pole - (pole * aim).sum(-1, keepdims=True) * aim + .05 * mv(tr(H), G[:, hip, :, 2])
        pole = norm(pole - (pole * aim).sum(-1, keepdims=True) * aim)
        a = np.arccos(np.clip((THIGH ** 2 + L ** 2 - SHIN ** 2) / (2 * THIGH * L), -1, 1))[:, None]
        thigh = np.cos(a) * aim + np.sin(a) * pole
        shin = norm(aim * L[:, None] - thigh * THIGH)
        out['leg' + name], out['knee' + name] = limb(thigh, shin, mv(tr(H), G[:, hip, :, 2]), -1)
        out['knee' + name] *= -1
        knee_at = mv(H, np.array([.17 * side, -.02, 0]) + thigh * THIGH)
        K = H @ out['leg' + name] @ turn_about(0, out['knee' + name])
        corners = np.stack([knee_at + mv(K, np.array([x, -.34, z])) for x in (-.13, .13) for z in (-.13, .19)], 1)
        feet.append((corners[:, :, 1].min(1), corners.mean(1), J[:, [an, an + 3], 1].min(1) - ground))
    low = np.minimum(feet[0][0], feet[1][0])
    lift = np.maximum(0, np.minimum(feet[0][2], feet[1][2]) - .05) * .75
    out['y'] = smooth(FLOOR - low + lift, .6)
    # Planted foot: the body moves over the foot that stands, instead of the foot sliding under the body.
    w = np.stack([np.exp(-np.maximum(0, f[0] - low) / .025) for f in feet], 1)
    w /= w.sum(1, keepdims=True)
    step = np.zeros((len(yaw), 2))
    for i, f in enumerate(feet): step[1:] -= np.diff(f[1][:, [0, 2]], axis=0) * (w[1:, i:i + 1] + w[:-1, i:i + 1]) / 2
    out['xz'] = np.cumsum(step, 0)
    return out


def bpm_of(name):
    m = re.search(r'_m([A-Z]{2})(\d)_', name)
    return 110 + 5 * int(m[2]) if m[1] == 'HO' else 80 + 10 * int(m[2])


MATS = ['hips', 'spine', 'head', 'armL', 'armR', 'legL', 'legR']
HINGES = ['elbowL', 'elbowR', 'kneeL', 'kneeR']


def track(out):
    """All channels as smooth functions of the frame: 7 quaternions, 4 hinges, yaw, y, x, z."""
    q = []
    for m in MATS:
        v = R.from_matrix(out[m]).as_quat()
        s = np.cumprod(np.concatenate([[1], np.where((v[1:] * v[:-1]).sum(1) < 0, -1, 1)]))
        q.append(v * s[:, None])
    return np.concatenate(q + [np.stack([out[h] for h in HINGES] + [out['yaw'], out['y']], 1), out['xz']], 1)


def sample(tk, frames):
    i = np.clip(np.floor(frames).astype(int), 0, len(tk) - 2)
    w = np.clip(frames - i, 0, 1)[:, None]
    return tk[i] * (1 - w) + tk[i + 1] * w


def candidates(name, tk, spd, base, show):
    fpb = FPS * 60 / bpm_of(name)
    best = []
    n = len(tk)
    for bar in range(0, 48, 2):
        for shift in (-.25, -.125, 0, .125, .25):
            s = (bar + 1.5 + shift - .5) * fpb if bar == 0 else (bar + shift) * fpb
            if s < fpb or s + BEATS * fpb > n - 2: continue
            grid = s + np.arange(0, BEATS, .125) * fpb
            v = np.interp(grid, np.arange(n), spd)
            mean = v.mean()
            on, off = v[0::4].mean(), v[2::4].mean()
            clip = sample(tk, grid)
            yaw = clip[:, 32]
            c = np.cos(yaw - np.angle(np.exp(1j * yaw).mean()))
            seam = np.abs(sample(tk, np.array([s]))[0] - sample(tk, np.array([s + BEATS * fpb]))[0])[:28].mean()
            low = clip[:, 33].min()
            # Tracking glitches and turns too quick to follow: no joint covers more than this in an eighth of a beat.
            turn = 2 * np.arccos(np.clip(np.abs((clip[1:, :28] * clip[:-1, :28]).reshape(-1, 7, 4).sum(-1)), 0, 1))
            if turn.max() > 1.05 or np.abs(np.diff(yaw)).max() > .75: continue
            if mean < base: continue  # half-hearted
            if low < .42 or np.ptp(clip[:, 33]) < .03: continue
            turned = (c < .2).mean()
            quiet = v.reshape(BEATS, 8).mean(1).min() / mean
            score = 1.6 * (off - on) / mean + 1.1 * min(mean / base, 1.7) - 1.6 * turned - 1.2 * seam + .8 * min(quiet, .7)
            arms = np.interp(grid, np.arange(n), show)
            score += 5 * min(arms.mean(), .28) + 4 * min(arms.std(), .12)
            best.append((score, name, s, fpb))
    return best


def bake(tk, s, fpb):
    grid = s + np.arange(BEATS * PER_BEAT) / PER_BEAT * fpb
    tk = tk.copy()
    soft = smooth(tk, .8)
    k = sample(soft, grid)
    # The last beat runs into the beat before the phrase, so the phrase joins its own start.
    pre = sample(soft, grid[-PER_BEAT:] - BEATS * fpb)
    w = (np.arange(PER_BEAT) + .5) / PER_BEAT
    w = (w * w * (3 - 2 * w))[:, None]
    tail = k[-PER_BEAT:].copy()
    turns = np.round((tail[-1, 32] - pre[-1, 32]) / (2 * np.pi)) * 2 * np.pi
    pre[:, 32] += turns
    for j in range(7):
        a = slice(j * 4, j * 4 + 4)
        flip = np.where((pre[:, a] * tail[:, a]).sum(1) < 0, -1, 1)[:, None]
        pre[:, a] *= flip
    # Face the audience on average; the floor plan turns with the body.
    front = np.angle(np.exp(1j * k[:, 32]).mean())
    c, sn = np.cos(front), np.sin(front)
    for part in (k, tail, pre):
        part[:, 32] -= front
        x, z = part[:, 34].copy(), part[:, 35].copy()
        part[:, 34], part[:, 35] = x * c - z * sn, x * sn + z * c
    drift = np.linspace(0, 1, len(k))[:, None] * (k[-1, 34:] - k[0, 34:])
    k[:, 34:] -= drift
    pre[:, 34:] += k[0, 34:] - pre[-1, 34:]
    tail[:, 34:] = k[-PER_BEAT:, 34:]
    k[-PER_BEAT:] = tail * (1 - w) + pre * w
    k[:, 34:] -= (k[:, 34:].max(0) + k[:, 34:].min(0)) / 2
    k[:, 34:] *= np.minimum(1, np.array([.3, .2]) / np.maximum(1e-6, np.abs(k[:, 34:]).max(0)))
    for j in range(7): k[:, j * 4:j * 4 + 4] = norm(k[:, j * 4:j * 4 + 4])
    # The joined end is a mix of two poses: set those feet back on the floor.
    rot = lambda j: R.from_quat(k[:, j * 4:j * 4 + 4]).as_matrix()
    low = np.full(len(k), np.inf)
    for side, leg, knee in ((-1, 5, 30), (1, 6, 31)):
        shin = rot(leg) @ turn_about(0, k[:, knee])
        for x in (-.13, .13):
            for z in (-.13, .19):
                p = np.array([.17 * side, -.02, 0]) + mv(rot(leg), np.array([0, -THIGH, 0])) + mv(shin, np.array([x, -.34, z]))
                low = np.minimum(low, mv(rot(0), p)[:, 1])
    k[:, 33] = np.maximum(k[:, 33], FLOOR - low)
    k[:, 32] = np.angle(np.exp(1j * k[:, 32]))
    scale = np.concatenate([np.full(28, 127), np.full(5, 127 / np.pi), [127 / .4], [127 / .32] * 2])
    k[:, 33] -= REST_Y
    return np.clip(np.round(k * scale), -127, 127).astype(np.int8)


def load(src):
    d = np.load(src)
    seq = collections.defaultdict(dict)
    for i, x in enumerate(d['name']):
        m = re.match(r'(.*)_w(\d+)$', x)
        seq[m[1]][int(m[2])] = i
    return seq, d['pose'], d['trans'], d['scale']


def style(job):
    src, code, label, want = job
    seq, P, T, S = load(src)
    found = []
    for name, w in seq.items():
        if name[1:3] != code or sorted(w) != list(range(len(w))): continue
        order = [w[i] for i in range(len(w))]
        join = lambda A: np.concatenate([A[order[0]]] + [A[i][75:] for i in order[1:]])
        out = retarget(join(P), join(T) / S[order[0]])
        tk = track(out)
        v = np.zeros(len(tk))
        v[1:] = np.sqrt((np.diff(tk[:, :28], axis=0) ** 2 * 4).sum(1))
        found.append((name, tk, smooth(v, .6), np.maximum(out['showL'], out['showR']) - .5 * out['bowed']))
    base = np.median([v.mean() for _, _, v, _ in found])
    cand = sorted((c for name, tk, v, show in found for c in candidates(name, tk, v, base, show)), reverse=True)
    tracks = {name: tk for name, tk, _, _ in found}
    used, picked = set(), []
    for score, name, s, fpb in cand:
        key = re.search(r'_(s[BF]M)_.*_(ch\d+)$', name).groups()  # one phrase per choreography, so no two look alike
        if key in used or len(picked) >= want: continue
        used.add(key)
        picked.append((f'{label} {len(picked) + 1}', name, bake(tracks[name], s, fpb)))
        print(f'{picked[-1][0]}: {name} @{s / FPS:.1f}s score {score:.2f}', flush=True)
    return picked


def main(src, dst):
    with Pool(4) as pool: picked = [p for ps in pool.map(style, [(src, *g) for g in GENRES], 1) for p in ps]
    kpop = sum(p[0].rsplit(' ', 1)[0] in [g[1] for g in GENRES[:KPOP_GENRES]] for p in picked)
    with open(dst, 'w') as f:
        f.write('// Generated by scripts/bake-dances.py. Do not edit by hand.\n'
                '// Motion: AIST++ annotations, (c) Google LLC, CC BY 4.0 (https://google.github.io/aistplusplus_dataset/), cut to eight beats and refitted to the hero rig.\n'
                f'export const CLIP_BEATS = {BEATS};\nexport const KEYS_PER_BEAT = {PER_BEAT};\n'
                '/** The first this many clips are the KPop styles: street jazz, LA hip hop, hip hop, waacking. */\n'
                f'export const KPOP_CLIPS = {kpop};\n'
                '/** [name, AIST++ sequence, base64 of int8 keys: 7 quaternions xyzw, 4 hinge angles, yaw, height, x, z]. */\n'
                'export const DANCE_CLIPS: ReadonlyArray<readonly [string, string, string]> = [\n')
        for label, name, k in picked: f.write(f"  ['{label}', '{name}', '{base64.b64encode(k.tobytes()).decode()}'],\n")
        f.write('];\n')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
