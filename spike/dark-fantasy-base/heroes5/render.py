from heroes import *
from PIL import ImageFont
def bgfx(w, h):
    y = np.linspace(0, 1, h)[:, None, None]; base = np.array([30, 24, 46]) * (1 - y) + np.array([14, 11, 24]) * y
    return Image.fromarray(np.repeat(base, w, 1).astype(np.uint8)).convert('RGBA')
def up(img, z): return img.resize((img.width * z, img.height * z), Image.NEAREST)
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()
from PIL import ImageDraw
def head_crop(img, crop=(30, 0, 96, 60)): return img.crop(crop)
os.makedirs('out', exist_ok=True)
def sprite(h, expr='calm', **k): return build_hero(h, expr, **k)[0]
Z = 5
# full-body overview
ov = bgfx(len(HEROES) * 128 * 4, 128 * 4 + 36); d = ImageDraw.Draw(ov)
for i, h in enumerate(HEROES):
    ov.alpha_composite(up(sprite(h), 4), (i * 512, 36)); d.text((i * 512 + 12, 8), h['name'], fill=(235, 228, 245, 255), font=font(18))
ov.convert('RGB').save('out/five-heroes.png')
# expression matrices
names = list(EXPR); 
def matrix(sel, fn):
    zc = 4; cw, ch = 66 * zc, 60 * zc
    m = bgfx(cw * len(sel) + 120, ch * len(HEROES) + 30); d = ImageDraw.Draw(m)
    for j, n in enumerate(sel): d.text((120 + j * cw + 10, 6), n, fill=(235, 228, 245, 255), font=font(16))
    for i, h in enumerate(HEROES):
        d.text((8, 30 + i * ch + ch // 2), h['name'], fill=(235, 228, 245, 255), font=font(15))
        for j, n in enumerate(sel): m.alpha_composite(head_crop(sprite(h, n)).resize((cw, ch), Image.NEAREST), (120 + j * cw, 30 + i * ch))
    m.convert('RGB').save(fn)
matrix(names[:6], 'out/expressions-1.png'); matrix(names[6:], 'out/expressions-2.png')
# per-hero card: build-up + 12 expressions
for h in HEROES:
    stages = [('Khung nền', {'body'}), ('+ Trang phục', {'body', 'outfit'}), ('+ Tóc sau', {'hair_back', 'body', 'outfit'}), ('+ Mặt', {'hair_back', 'body', 'outfit', 'face'}),
              ('+ Tóc trước', {'hair_back', 'body', 'outfit', 'face', 'hair_front', 'brows'}), ('+ Mũ/băng', {'hair_back', 'body', 'outfit', 'face', 'hair_front', 'brows', 'headgear'}), ('+ Phụ kiện', None)]
    z = 3; cw = 128 * z
    c = bgfx(cw * len(stages), cw + 36); d = ImageDraw.Draw(c)
    for i, (n, only) in enumerate(stages):
        c.alpha_composite(up(build_hero(h, 'calm', only=only)[0], z), (i * cw, 36)); d.text((i * cw + 10, 8), n, fill=(235, 228, 245, 255), font=font(16))
    c.convert('RGB').save(f"out/{h['name'].lower().replace(' ', '-')}-layers.png")
