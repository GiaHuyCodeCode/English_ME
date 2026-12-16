import sys
from gen3 import *
from util import *
from data100 import HEROES
from tiers import tier_spec, FORMS
import weapons as WP
from multiprocessing import Pool
Z = 1
def cell(a):
    h0, t = a; h = tier_spec(h0, t); mv = WP.moves(h)
    fr = build_hero(make_hero(h), 'calm')[0]
    ph = WP.moves(h)['attack'][0]; sd = side_sprite(h, ph[0], ph[1])
    return fr, sd
def sheet(ids, path, cols=2):
    hs = [h for h in HEROES if h['id'] in ids]; cw = 128
    W_ = cols * (cw * 8 + 120); rows = (len(hs) + cols - 1) // cols; rh = cw + 44
    sh = bgfx(W_, rows * rh + 6); d = ImageDraw.Draw(sh)
    with Pool(4) as p: res = p.map(cell, [(h, t) for h in hs for t in (1, 2, 3, 4)])
    for i, h in enumerate(hs):
        col, row = i % cols, i // cols; ox = col * (cw * 8 + 120); y = row * rh + 4
        d.text((ox + 4, y + 2), f"{h['name']}", fill=(255, 255, 255, 255), font=font(13))
        for t in range(4):
            fr, sd = res[i * 4 + t]; nm = (tier_spec(h, t + 1).get('form_name') if t else 'Thức tỉnh')
            d.text((ox + 4 + t * cw, y + 22 + 4), f"{'I II III IV'.split()[t]} · {nm}"[:22], fill=(240, 220, 160, 255), font=font(10))
            sh.alpha_composite(fr, (ox + t * cw, y + 36 - 8)); sh.alpha_composite(sd, (ox + (4 + t) * cw, y + 36 - 8))
    sh.convert('RGB').save(path)
if __name__ == '__main__':
    ids = sys.argv[2:]; sheet(ids, sys.argv[1], cols=1)
