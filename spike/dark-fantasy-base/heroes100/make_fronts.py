"""Front-view chibi for every hero and form -> ENGLISHTRACKER_NEXTJS/public/heroes/chibi/<id>[_t2|_t3|_t4].png (used by the Túi Mê detail card)."""
import os
from gen3 import *
from data100 import HEROES
from tiers import tier_spec
from multiprocessing import Pool
OUT = '/home/user/English_ME/ENGLISHTRACKER_NEXTJS/public/heroes/chibi'
def job(a):
    h0, t = a; h = tier_spec(h0, t); im = build_hero(make_hero(h), 'calm')[0]
    im.save(f"{OUT}/{h0['id']}{'' if t == 1 else '_t%d' % t}.png"); return 1
if __name__ == '__main__':
    with Pool(4) as p: print(sum(p.map(job, [(h, t) for h in HEROES for t in (1, 2, 3, 4)], chunksize=4)), 'fronts')
