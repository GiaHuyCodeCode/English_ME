"""Combat sprite sheets for the game: 64x48 frames (hero ~40px tall, faces right), rows = CombatActorPose, 2 columns."""
import sys, os
from gen3 import *
from data100 import HEROES
import weapons as WP
from tiers import tier_spec
from multiprocessing import Pool
S = 0.4
POSEROWS = ['idle', 'dash', 'windup', 'attack', 'hit', 'stunned', 'defeated']
PLAN = {  # pose -> [(side pose, expr), ...]  (2 frames)
 'idle': [('stance', 'calm'), ('stance', 'calm')], 'dash': [('kick', 'angry'), ('stance', 'angry')], 'windup': [('stance', 'focus'), ('stance', 'focus')],
 'attack': [('punch', 'shout'), ('kick', 'angry')], 'hit': [('hit', 'hurt'), ('hit', 'hurt')], 'stunned': [('hit', 'hurt'), ('hit', 'sad')], 'defeated': [('hit', 'hurt'), ('hit', 'hurt')]}
def shrink(img):
    A = np.array(img).astype(float); a = A[..., 3:4] / 255
    pm = np.concatenate([A[..., :3] * a, A[..., 3:4]], 2)
    n = int(round(128 * S)); im = Image.fromarray(pm.astype(np.uint8), 'RGBA')
    sm = np.array(im.resize((n, n), Image.BOX)).astype(float)
    al = sm[..., 3:4]; rgb = np.where(al > 0, sm[..., :3] * 255 / np.maximum(al, 1), 0)
    out = np.concatenate([np.clip(rgb, 0, 255), np.where(al >= 110, 255, 0)], 2).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')
def frame(side_img, defeated=False):
    s = shrink(side_img)
    if defeated: s = s.rotate(90, expand=True, resample=Image.NEAREST)
    f = Image.new('RGBA', (64, 48), (0, 0, 0, 0)); n = s.width
    if defeated: f.alpha_composite(s, ((64 - s.width) // 2 + 4, 48 - s.height + 0 - (s.height - 24 if s.height > 24 else 0)) if False else ((64 - s.width) // 2, 48 - s.height))
    else: f.alpha_composite(s, ((64 - n) // 2 - 2, 46 - int(119 * S)))
    return f
os.makedirs('out/sheets_game', exist_ok=True)
def build(args):
    h0, t = args; h = tier_spec(h0, t)
    mv = WP.moves(h)
    PLANH = {'idle': [mv['idle']] * 2, 'dash': [mv['dash'], mv['idle']], 'windup': [mv['windup']] * 2, 'attack': mv['attack'], 'hit': [mv['hit']] * 2, 'stunned': [mv['hit'], ('hit', 'sad')], 'defeated': [mv['hit']] * 2}
    fam = WP.families(h)
    ROWS = [(p, PLANH[p]) for p in POSEROWS] + [(f, list(fam[f])) for f in WP.FAMILIES]
    sheet = Image.new('RGBA', (128, 48 * len(ROWS)), (0, 0, 0, 0)); cache = {}
    for r, (p, plan) in enumerate(ROWS):
        for c, (sp, ex) in enumerate(plan):
            k = (sp, ex)
            if k not in cache: cache[k] = side_sprite(h, sp, ex)
            sheet.alpha_composite(frame(cache[k], p == 'defeated'), (c * 64, r * 48))
    sheet.save(f"out/sheets_game/{h0['id']}{'' if t == 1 else '_t%d' % t}.png"); return h0['id'], t
if __name__ == '__main__':
    only = [a for a in sys.argv[1:] if not a.startswith('t=')]; tiers = [int(a[2:]) for a in sys.argv[1:] if a.startswith('t=')] or [1, 2, 3, 4]
    jobs = [(h, t) for h in HEROES if not only or h['id'] in only for t in tiers]
    with Pool(4) as p: print(len(list(p.imap_unordered(build, jobs, chunksize=2))), 'done')
