import numpy as np
from PIL import Image, ImageDraw, ImageFont
from make_base import *
Z = 5
def bgfx(w, h):
    y = np.linspace(0, 1, h)[:, None, None]; base = np.array([22, 17, 34]) * (1 - y) + np.array([8, 7, 14]) * y
    a = np.repeat(base, w, 1).astype(np.uint8); im = Image.fromarray(a).convert('RGBA'); d = ImageDraw.Draw(im)
    for yy in range(int(h * .86), h, 1): d.line([(0, yy), (w, yy)], fill=(14, 11, 22, 255))
    d.line([(0, int(h * .86)), (w, int(h * .86))], fill=(46, 36, 66, 255))
    return im
def up(img, z=Z): return img.resize((img.width * z, img.height * z), Image.NEAREST)
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()

# --- 1. guide sheet (size / height)
def guide(sex):
    c = Image.open(f'base-{sex}-128.png'); im = Image.new('RGBA', (128 * Z, 128 * Z), (20, 16, 30, 255)); d = ImageDraw.Draw(im)
    for i in range(0, 129, 8): d.line([(i * Z, 0), (i * Z, 128 * Z)], fill=(36, 30, 52, 255)); d.line([(0, i * Z), (128 * Z, i * Z)], fill=(36, 30, 52, 255))
    d.rectangle([0, 0, 128 * Z - 1, 20 * Z - 1], fill=(40, 30, 70, 120))
    im.alpha_composite(up(c))
    d.line([(64 * Z, 0), (64 * Z, 128 * Z)], fill=(110, 90, 190, 255)); d.line([(0, 20 * Z), (128 * Z, 20 * Z)], fill=(230, 90, 90, 255)); d.line([(0, 120 * Z), (128 * Z, 120 * Z)], fill=(90, 200, 120, 255))
    f = font(13)
    d.text((6, 20 * Z + 3), 'y=20  dinh dau (hair/hat bay len vung tim 0-19)', fill=(240, 130, 130, 255), font=f)
    d.text((6, 120 * Z + 3), 'y=119  hang pixel cuoi cua ban chan (bottom=120)', fill=(120, 220, 150, 255), font=f)
    d.text((64 * Z + 4, 6), 'x=63|64', fill=(150, 130, 230, 255), font=f)
    d.text((6, 6), f'128x128 | cao 100px | {sex}', fill=(230, 225, 240, 255), font=font(14))
    return im
# --- 2. exploded parts
def exploded(sex):
    parts = build(sex); names = ['head', 'torso', 'armL', 'armR', 'legL', 'legR']
    Zp = 4; cell = (64 * Zp, 64 * Zp)
    im = Image.new('RGBA', (cell[0] * 3, cell[1] * 2 + 20), (20, 16, 30, 255)); d = ImageDraw.Draw(im)
    boxes = {'head': (30, 18, 98, 62), 'torso': (36, 54, 92, 94), 'armL': (30, 56, 56, 90), 'armR': (72, 56, 98, 90), 'legL': (40, 84, 68, 122), 'legR': (60, 84, 88, 122)}
    for i, n in enumerate(names):
        x0, y0, x1, y1 = boxes[n]; crop = Image.fromarray(parts[n]).crop((x0, y0, x1, y1))
        z = min((cell[0] - 20) // crop.width, (cell[1] - 40) // crop.height)
        cx, cy = (i % 3) * cell[0], (i // 3) * cell[1]
        im.alpha_composite(up(crop, z), (cx + (cell[0] - crop.width * z) // 2, cy + 28 + (cell[1] - 40 - crop.height * z) // 2))
        d.text((cx + 8, cy + 6), f'{n}  pivot {ANCHORS["pivots"].get(n)}', fill=(210, 200, 230, 255), font=font(12))
    return im
def hero_pair(c1, c2, z=Z):
    w = 128 * z * 2 + 40; h = 128 * z; im = bgfx(w, h)
    im.alpha_composite(up(c1, z), (10, 0)); im.alpha_composite(up(c2, z), (128 * z + 30, 0)); return im

M = Image.open('base-male-128.png'); F = Image.open('base-female-128.png')
hero_pair(M, F).convert('RGB').save('preview-dark-5x.png')
g = Image.new('RGB', (128 * Z * 2 + 10, 128 * Z)); g.paste(guide('male').convert('RGB'), (0, 0)); g.paste(guide('female').convert('RGB'), (128 * Z + 10, 0)); g.save('guide-size-height.png')
e1, e2 = exploded('male'), exploded('female'); ex = Image.new('RGB', (e1.width, e1.height * 2 + 6), (0, 0, 0)); ex.paste(e1.convert('RGB'), (0, 0)); ex.paste(e2.convert('RGB'), (0, e1.height + 6)); ex.save('parts-exploded.png')
# size ladder: 1x 2x 3x on dark bg for real-use readability
lad = bgfx(128 * 6 + 40, 128 * 3 + 20); x = 10
for z in (1, 2, 3):
    for c in (M, F): lad.alpha_composite(up(c, z), (x, 10 + (128 * 3 - 128 * z))); x += 128 * z + 8
lad.convert('RGB').save('preview-scale-ladder.png')
