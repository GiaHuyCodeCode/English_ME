"""Luffy dressed on the user's own pale-pink soft chibi base (male_base_128.png). Throwaway spike."""
import numpy as np
from PIL import Image, ImageDraw
import make_base as mb
import luffy as L
from luffy import hexc, ramp, over, px, hl, rect, ell, yy, xx, W, H

base = Image.open('userstyle/male_base_128.png').convert('RGBA'); B = np.array(base)
M = B[..., 3] > 120
# clean the soft base for use as a layer: binary alpha, drop stray single pixels, pale-skin edge colour instead of dark fringe
nb = sum(mb.shift(M, dx, dy).astype(int) for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)])
M = M & (nb >= 2)
B[..., 3] = np.where(M, 255, 0)
edge = M & ~(mb.shift(M, 1, 0) & mb.shift(M, -1, 0) & mb.shift(M, 0, 1) & mb.shift(M, 0, -1))
B[edge, :3] = (B[edge, :3].astype(int) * 0.0 + np.array([176, 134, 150])).astype(np.uint8)   # soft rose outline, not black
base = Image.fromarray(B)
Y, X = yy(), xx()
# softer outlines than the dark-fantasy set: same hue, mid-dark, so the clothes match the base's gentle line
L.RAMPS.update(dict(
    vest=ramp('#e8707a', '#c94658', '#9a3050', '#6e2040', '#b8a0d0', '#6a2440', '#8a3050', '#4a1830'),
    shorts=ramp('#86a4de', '#5d80c4', '#4562a0', '#2f4272', '#a8b8e8', '#2f3f78', '#4a5f98', '#232e58'),
    sash=ramp('#fbe9a0', '#ecc866', '#c29a48', '#7e5e30', '#e8e0f0', '#7a5a30', '#a07838', '#4e3820'),
    hat=ramp('#fbe6a0', '#e8c46a', '#c19a4c', '#7c5a30', '#e8e0f0', '#7a5430', '#a67c3c', '#4e3820'),
    band=ramp('#ee6a76', '#c9404f', '#9a3050', '#6e2040', '#b8a0d0', '#6a2440', '#8a3050', '#4a1830'),
    hair=ramp('#6a5a88', '#3a3250', '#262238', '#16121e', '#7a94c8', '#16121e', '#2a2238', '#0c0a12'),
    sandal=ramp('#c49a72', '#9a7050', '#765038', '#4c3426', '#c8b8e0', '#4c3426', '#6a4a36', '#2c1c14'),
))
def pr(S, name, **kw): return Image.fromarray(L.paint_r(S, name, **kw))
def poly(pts):
    im = Image.new('L', (W * 8, H * 8), 0); ImageDraw.Draw(im).polygon([(x * 8, y * 8) for x, y in pts], fill=255)
    return np.array(im.resize((W, H), Image.BOX)) > 127

def dress(expr='calm', hat=True, hair=True, vest=True, shorts=True, sandals=True, face=True, blink=False):
    layers = [base]
    torso_poly = poly([(47, 59), (80, 59), (79, 66), (75, 72), (72, 82), (75, 88), (52, 88), (55, 82), (52, 72), (48, 66)])
    if shorts:
        sh = M & ((torso_poly & (Y >= 83)) | ((Y >= 83) & (Y <= 103) & (X >= 49) & (X <= 79)))
        layers.append(pr(sh, 'shorts', hi_band=1, sh_band=2))
    if vest:
        half = np.clip(1 + (Y - 60) * 0.22, 1, 5); opening = (np.abs(X - 63.5) < half) & (Y >= 61)
        v = M & torso_poly & (Y >= 58) & (Y <= 80) & ~opening
        layers.append(pr(v, 'vest'))
        layers.append(pr(M & torso_poly & (Y >= 79) & (Y <= 83), 'sash', strength=.5))
        sc = np.zeros((H, W, 4), np.uint8)
        px(sc, (150, 70, 86, 255), [(61, 66), (62, 67), (63, 68), (64, 69), (65, 70), (65, 66), (64, 67), (62, 69), (61, 70)])
        layers.insert(1, Image.fromarray(sc)) if False else None
        scar = Image.fromarray(sc)
    if sandals:
        layers.append(pr(M & (Y >= 116), 'sandal', hi_band=1, sh_band=1))
    if vest: layers.insert(2 if shorts else 1, scar)   # chest scar sits under the vest edge
    c = over(*layers)
    # head details, base head is centred on x=62.5
    Hd = M & (Y <= 56) & (X >= 43) & (X <= 82)
    cx = 62.5
    if hair:
        h = Hd & (Y >= 24) & (Y <= 46) & ((Y <= 33) | (np.abs(X - cx) >= 16.5))
        for x0, x1, d in [(49, 51, 4), (52, 54, 2), (56, 58, 3), (60, 62, 5), (64, 66, 2), (68, 70, 4), (72, 74, 3)]:
            h |= Hd & (X >= x0) & (X <= x1) & (Y > 33) & (Y <= 33 + d)
        h |= Hd & (Y >= 33) & (Y <= 44) & ((X <= 47) | (X >= 78))
        c = over(c, pr(h & Hd, 'hair', hi_band=1, sh_band=1))
    if face:
        f = L.face(expr, blink)
        f = f.transform((W, H), Image.AFFINE, (1, 0, 1, 0, 1, 1), resample=Image.NEAREST)   # base head sits 1px left, eyes 1px lower
        c.alpha_composite(f)
    if hat:
        hc = ell(cx, 17.5, 14.5, 10.5) & (Y <= 24); hb = ell(cx, 26.5, 27, 5.2)
        band = hc & (Y >= 19) & (Y <= 23)
        c = over(c, pr(hb, 'hat', strength=.8), pr(hc & ~band, 'hat'), pr(band, 'band', hi_band=1, sh_band=1))
    return c

if __name__ == '__main__':
    from sheets import bgfx, up, font
    from PIL import ImageFont
    full = dress(); full.save('userstyle/luffy-userstyle-128.png')
    Z = 5
    # side by side: user's base+Luffy, light bg and dark bg
    s = bgfx(128 * Z * 2 + 20, 128 * Z); s.alpha_composite(up(full, Z), (0, 0))
    light = Image.new('RGBA', (128 * Z, 128 * Z), (236, 232, 244, 255)); light.alpha_composite(up(full, Z)); s.alpha_composite(light, (128 * Z + 20, 0))
    s.convert('RGB').save('userstyle/luffy-userstyle-preview.png')
    stages = [('Khung nền của anh', dict(hat=0, hair=0, vest=0, shorts=0, sandals=0, face=0)), ('+ Quần & dép', dict(hat=0, hair=0, vest=0, face=0)), ('+ Áo ghi-lê', dict(hat=0, hair=0, face=0)), ('+ Tóc', dict(hat=0, face=0)), ('+ Mũ rơm', dict(face=0)), ('+ Mặt', {})]
    Z2 = 3; b = bgfx(128 * Z2 * 6, 128 * Z2 + 40); d = ImageDraw.Draw(b)
    for i, (n, kw) in enumerate(stages):
        b.alpha_composite(up(dress(**kw), Z2), (i * 128 * Z2, 40)); d.text((i * 128 * Z2 + 10, 12), n, fill=(235, 228, 245, 255), font=font(16))
    b.convert('RGB').save('userstyle/luffy-userstyle-buildup.png')
    e = bgfx(4 * 360, 330); d = ImageDraw.Draw(e)
    for i, k in enumerate(['calm', 'focus', 'shout', 'hurt']):
        cr = dress(k).crop((28, 4, 100, 64)); e.alpha_composite(cr.resize((360, 300), Image.NEAREST), (i * 360, 30)); d.text((i * 360 + 10, 6), k, fill=(235, 228, 245, 255), font=font(16))
    e.convert('RGB').save('userstyle/luffy-userstyle-expressions.png')
    # comparison with the dark-fantasy build
    dk = Image.open('luffy/luffy-128.png'); cmp_ = bgfx(128 * 4 * 2 + 20, 128 * 4 + 40); dd = ImageDraw.Draw(cmp_)
    cmp_.alpha_composite(up(full, 4), (0, 40)); cmp_.alpha_composite(up(dk, 4), (128 * 4 + 20, 40))
    dd.text((10, 10), 'Phong cách của anh (hồng nhạt, mềm)', fill=(235, 228, 245, 255), font=font(16)); dd.text((128 * 4 + 30, 10), 'Dark fantasy em dựng', fill=(235, 228, 245, 255), font=font(16))
    cmp_.convert('RGB').save('userstyle/compare-two-styles.png')
