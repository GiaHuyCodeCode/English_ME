"""Closed-eye front chibi -> public/heroes/chibi/<id>[_tN]_b.png (cut-in blink)."""
from make_fronts import *
def jobb(a):
    h0, t = a; h = tier_spec(h0, t); im = build_hero(make_hero(h), 'calm', blink=True)[0]
    im.save(f"{OUT}/{h0['id']}{'' if t == 1 else '_t%d' % t}_b.png"); return 1
if __name__ == '__main__':
    with Pool(4) as p: print(sum(p.map(jobb, [(h, t) for h in HEROES for t in (1, 2, 3, 4)], chunksize=4)), 'blinks')
