import numpy as np, math
from PIL import Image, ImageDraw, ImageFont
import luffy as L
from luffy import *
from sheets import bgfx, up, font
P, A = luffy_parts()
names = list(POSES)
# 1. poses sheet
Z = 4; cw = 128 * Z
sheet = bgfx(cw * len(names), cw + 44)
d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    cfg, ex = POSES[n]; sheet.alpha_composite(up(pose(P, cfg, ex), Z), (i * cw, 44))
    d.text((i * cw + 12, 12), n, fill=(235, 228, 245, 255), font=font(18))
sheet.convert('RGB').save('luffy/luffy-poses.png')
# 2. buildup: base -> +shorts/sandals -> +vest/sash -> +hair -> +hat -> +face
base = build('male'); Pb = {k: Image.fromarray(v) for k, v in base.items()}
stages = ['Khung nền (trần)', '+ Quần & dép', '+ Áo ghi-lê & đai', '+ Tóc', '+ Mũ rơm', '+ Mặt (Face)']
def stage(i):
    q = {k: v for k, v in Pb.items()}
    if i >= 1:
        for k in ('legL', 'legR'): q[k] = P[k]
    if i >= 2: q['torso'] = P['torso']
    if i >= 3: q['head'] = P['head']
    if i == 1:    # shorts only on torso bottom: reuse full torso then mask vest region away
        T = np.array(P['torso']); Tb = np.array(Pb['torso']); Y = yy()
        T[Y < 84] = Tb[Y < 84]; q['torso'] = Image.fromarray(T)
    if i == 3:    # hair only: rebuild head with hair but no hat
        Hd = alpha(base['head']); X = xx(); Y = yy()
        hair = Hd & (Y <= 44) & ((Y <= 32) | (np.abs(X - 63.5) >= 15.5)) & (Y >= 22)
        for x0, x1, dd in [(50, 52, 4), (53, 55, 2), (57, 59, 3), (61, 63, 5), (65, 67, 2), (69, 71, 4), (73, 75, 3)]: hair |= Hd & (X >= x0) & (X <= x1) & (Y > 32) & (Y <= 32 + dd)
        hair |= Hd & (Y >= 32) & (Y <= 43) & ((X <= 48) | (X >= 79))
        q['head'] = over(Pb['head'], paint_r(hair, 'hair', hi_band=1, sh_band=1))
    if i == 2: q['head'] = Pb['head']
    if i < 2: q['head'] = Pb['head']
    c = Image.new('RGBA', (128, 128)); 
    for k in ORDER:
        c.alpha_composite(q[k])
        if k == 'head' and i >= 5: c.alpha_composite(face('calm'))
    return c
Z2 = 3; cw2 = 128 * Z2
b = bgfx(cw2 * 6, cw2 + 40); d = ImageDraw.Draw(b)
for i, n in enumerate(stages):
    b.alpha_composite(up(stage(i), Z2), (i * cw2, 40)); d.text((i * cw2 + 10, 12), n, fill=(235, 228, 245, 255), font=font(16))
b.convert('RGB').save('luffy/luffy-buildup.png')
# 3. expressions close-up
ex = bgfx(4 * 360, 330); d = ImageDraw.Draw(ex)
for i, k in enumerate(['calm', 'focus', 'shout', 'hurt']):
    c = Image.new('RGBA', (128, 128)); c.alpha_composite(P['head']); c.alpha_composite(face(k))
    crop = c.crop((28, 4, 100, 64)); ex.alpha_composite(crop.resize((72 * 5, 60 * 5), Image.NEAREST), (i * 360, 30)); d.text((i * 360 + 10, 6), k, fill=(235, 228, 245, 255), font=font(16))
ex.convert('RGB').save('luffy/luffy-expressions.png')
# 4. animation GIF: idle breathing -> guard -> pistol -> recoil -> victory
frames = []
def interp(a, b, t):
    out = {}
    for k in set(a) | set(b):
        va = a.get(k, (0, 1, 0, 0)); vb = b.get(k, (0, 1, 0, 0))
        if isinstance(va, dict) or isinstance(vb, dict): out[k] = vb if isinstance(vb, dict) and t > .5 else va
        else: out[k] = tuple(x + (y - x) * t for x, y in zip(va, vb))
    return out
seq = []
idle = lambda ph: {'torso': (0, 1, 0, round(math.sin(ph) * 0.9)), 'head': (0, 1, 0, round(math.sin(ph - .6) * 0.9))}
for i in range(8): seq.append((idle(i / 8 * 2 * math.pi), 'calm', 7))
g = POSES['Thủ thế'][0]; pist = POSES['Gomu Gomu Pistol'][0]; hit = POSES['Bị đánh'][0]; win = POSES['Thắng trận'][0]
for t in (.33, .66, 1): seq.append((interp({}, g, t), 'focus', 6))
seq += [(g, 'focus', 12)]
seq += [({**interp(g, {k: v for k, v in pist.items() if k != 'armR'}, .6)}, 'shout', 4)]
pistR = {'x': 118, 'y': 59}
for x in (95, 118, 118, 118, 106, 90): seq.append(({**{k: v for k, v in pist.items() if k != 'armR'}, 'armR': {'x': x, 'y': 59}}, 'shout', 5 if x == 118 else 4))
seq += [(interp(g, {}, .5), 'calm', 5)]
for t in (.5, 1): seq.append((interp({}, hit, t), 'hurt', 4))
seq += [(hit, 'hurt', 10)] + [(interp(hit, {}, .5), 'hurt', 5)]
for t in (.5, 1): seq.append((interp({}, win, t), 'calm', 5))
seq += [(win, 'calm', 14)]
Zg = 4
for cfg, ex_, dur in seq:
    im = bgfx(128 * Zg, 128 * Zg); im.alpha_composite(up(pose(P, cfg, ex_), Zg), (0, 0)); frames.append((im.convert('RGB'), dur * 20))
frames[0][0].save('luffy/luffy-anim.gif', save_all=True, append_images=[f for f, _ in frames[1:]], duration=[d_ for _, d_ in frames], loop=0, optimize=True)
print(len(frames), 'frames')
