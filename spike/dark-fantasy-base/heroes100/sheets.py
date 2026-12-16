import pickle
from util import *
from data100 import HEROES
A = pickle.load(open('/tmp/claude-0/s/616729417860/scratchpad/all.pkl', 'rb'))
cols = [('front_calm', 'Chính diện'), ('front_special', 'Biểu cảm'), ('side_stance', 'Nghiêng: thế đứng'), ('side_punch', 'Đấm'), ('side_kick', 'Đá'), ('side_hit', 'Trúng đòn')]
Z = 2; cw = 128 * Z
for bi in range(10):
    hs = HEROES[bi * 10:(bi + 1) * 10]; sh = bgfx(cw * 6 + 190, cw * 5 + 30); d = ImageDraw.Draw(sh)
    # 2 heroes per row-pair is too tall: use 5 rows x (2 heroes side by side) -> simpler: 10 rows with 6 cols cropped
    sh = bgfx(cw * 6 + 190, 190 * 10 + 30); d = ImageDraw.Draw(sh)
    for j, (k, t) in enumerate(cols): d.text((190 + j * cw + 8, 6), t, fill=(235, 228, 245, 255), font=font(15))
    for i, h in enumerate(hs):
        y = 30 + i * 190; d.text((8, y + 70), f"{bi*10+i+1}. {h['name']}", fill=(255, 255, 255, 255), font=font(14)); d.text((8, y + 92), f"{'Nam' if h['sex']=='male' else 'Nữ'} · {h['src']}"[:26], fill=(180, 170, 200, 255), font=font(11))
        for j, (k, t) in enumerate(cols): sh.alpha_composite(up(A[h['id']][k], Z).crop((0, 12, cw, 12 + 190)) if False else up(A[h['id']][k], Z).crop((0, 20, cw, 210)), (190 + j * cw, y))
    sh.convert('RGB').save(f'out/sheets/batch-{bi+1:02d}.png')
for k, name in (('front_calm', 'overview-front'), ('side_stance', 'overview-side')):
    ov = bgfx(1280, 1280)
    for i, h in enumerate(HEROES): ov.alpha_composite(A[h['id']][k], ((i % 10) * 128, (i // 10) * 128))
    ov.convert('RGB').save(f'out/sheets/{name}.png')
