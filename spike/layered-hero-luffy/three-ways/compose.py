import numpy as np
from PIL import Image, ImageDraw, ImageFont
S = 'out/'; NAVY = (23, 28, 48, 255)
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
CELL_W, CELL_H, HEAD = 360, 300, 84
HERO_PX = 232           # on-screen hero height for every candidate
POSES = ['idle', 'attack', 'hit']; ROWS = ['Đứng yên', 'Ra đòn', 'Bị đánh']

def fit_h(im, hgt, resample):
    bb = im.getchannel('A').getbbox(); im = im.crop(bb); w = round(im.size[0] * hgt / im.size[1]); return im.resize((w, hgt), resample)
def put(sheet, im, col, row, same_scale=None):
    x = col * CELL_W + (CELL_W - im.size[0]) // 2; y = HEAD + row * CELL_H + (CELL_H - 12) - im.size[1]
    sheet.alpha_composite(im, (x, y))

cols = []
# current (real in-game sprite: 64x48 raw)
cur = [Image.open(f'{S}base-{p}-raw.png').convert('RGBA') for p in POSES]
bbs = [c.getchannel('A').getbbox() for c in cur]; u = (min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs))
k = HERO_PX / (u[3] - u[1])
cols.append(('Hiện tại trong game', 'sprite 64×48, hero ~30px', [c.crop(u).resize((round((u[2]-u[0])*k), round((u[3]-u[1])*k)), Image.NEAREST) for c in cur]))
# A baked
A = [Image.open(f'{S}Apx-{p}.png') for p in POSES]
cols.append(('A · 3D → pixel', 'khung 160×128, hero ~116px', [fit_h_u for fit_h_u in [a.resize((a.size[0] * 2, a.size[1] * 2), Image.NEAREST) for a in A]]))
# B smooth
B = [Image.open(f'{S}B-{p}.png').convert('RGBA') for p in POSES]
bb = [b.getchannel('A').getbbox() for b in B]; ub = (min(x[0] for x in bb), min(x[1] for x in bb), max(x[2] for x in bb), max(x[3] for x in bb)); kb = HERO_PX / (ub[3] - ub[1])
cols.append(('B · Cắt-ghép 2D', 'minh hoạ mượt (như bản trước)', [b.crop(ub).resize((round((ub[2]-ub[0])*kb), round((ub[3]-ub[1])*kb)), Image.LANCZOS) for b in B]))
# B baked
Bp = [Image.open(f'{S}Bpx-{p}.png') for p in POSES]
cols.append(('B2 · Cắt-ghép → pixel', 'khung 160×128, hero ~116px', [a.resize((a.size[0] * 2, a.size[1] * 2), Image.NEAREST) for a in Bp]))

ncol = 1 + len(cols); sheet = Image.new('RGBA', (CELL_W * ncol, HEAD + CELL_H * 3), NAVY); d = ImageDraw.Draw(sheet)
# reference art in the first column
art = Image.open('/home/user/English_ME/ENGLISHTRACKER_NEXTJS/public/heroes/art/rubber_captain.webp').convert('RGBA')
art = art.resize((CELL_W - 20, round(art.size[1] * (CELL_W - 20) / art.size[0])), Image.LANCZOS)
sheet.alpha_composite(art, (10, HEAD + 10)); 
d.text((12, 10), 'Hero gốc (mục tiêu giống)', fill=(241, 197, 131, 255), font=FB); d.text((12, 40), 'tranh minh hoạ trong Túi Mê', fill=(185, 189, 210, 255), font=FS)
for ci, (title, sub, ims) in enumerate(cols, start=1):
    d.text((ci * CELL_W + 12, 10), title, fill=(241, 197, 131, 255), font=FB); d.text((ci * CELL_W + 12, 40), sub, fill=(185, 189, 210, 255), font=FS)
    for ri, im in enumerate(ims): put(sheet, im, ci, ri)
for ri, name in enumerate(ROWS):
    d.text((CELL_W - 90 if False else 10, HEAD + 10 + art.size[1] + 14 + ri * 22), '', fill=(255,255,255,255), font=FS)
for ci in range(1, ncol):
    d.line([(ci * CELL_W, 6), (ci * CELL_W, sheet.size[1] - 6)], fill=(51, 57, 81, 255), width=1)
for ri, name in enumerate(ROWS):
    d.text((ncol * CELL_W - 0, 0), '', font=FS)
# row captions on the left side of the art column (below the art)
y0 = HEAD + 10 + art.size[1] + 24
d.text((12, y0), 'Hàng: ' + ' · '.join(ROWS), fill=(185, 189, 210, 255), font=FS)
d.text((12, y0 + 26), 'Mọi hero đều vẽ cao ~232px để so', fill=(185, 189, 210, 255), font=FS)
d.text((12, y0 + 48), 'độ chi tiết: mỗi khối vuông nhỏ', fill=(185, 189, 210, 255), font=FS)
d.text((12, y0 + 70), 'là 1 pixel dữ liệu thật của sprite.', fill=(185, 189, 210, 255), font=FS)
sheet.convert('RGB').save('out/compare.png'); print(sheet.size)
