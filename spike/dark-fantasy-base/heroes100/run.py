import sys, os, time, traceback
from gen3 import *
from util import *
from data100 import HEROES
import weapons as WP
os.makedirs('out/front', exist_ok=True); os.makedirs('out/side', exist_ok=True); os.makedirs('out/sheets', exist_ok=True)
POSES = [('stance', 'calm'), ('punch', 'shout'), ('kick', 'angry'), ('hit', 'hurt')]
EXS = ['calm', 'happy', 'angry', 'special']
fails = []
def render_one(h):
    hd = make_hero(h); out = {}
    for e in EXS: out['front_' + e] = build_hero(hd, e)[0]
    mv = WP.moves(h); plan = [('stance', mv['gallery'], 'calm'), ('punch', mv['attack'][0][0], mv['attack'][0][1]), ('kick', mv['attack'][1][0], mv['attack'][1][1]), ('hit', 'hit', 'hurt')]
    for name, sp, e in plan: out['side_' + name] = side_sprite(h, sp, e)
    return out
ALL = {}
only = sys.argv[1:]
for h in HEROES:
    if only and h['id'] not in only: continue
    try:
        o = render_one(h); ALL[h['id']] = o
        o['front_calm'].save(f"out/front/{h['id']}.png"); o['side_stance'].save(f"out/side/{h['id']}_stance.png")
        for p, _ in POSES[1:]: o['side_' + p].save(f"out/side/{h['id']}_{p}.png")
        for e in EXS[1:]: o['front_' + e].save(f"out/front/{h['id']}_{e}.png")
    except Exception as ex:
        fails.append((h['id'], repr(ex))); traceback.print_exc()
print('fails', fails)
import pickle; pickle.dump({k: {kk: vv for kk, vv in v.items()} for k, v in ALL.items()}, open('/tmp/claude-0/s/616729417860/scratchpad/all.pkl', 'wb'))
