from side import *
import side as S
from render import bgfx, up, font

def hairsh(cx, cy, hero, skull, base, strands, capm=None):
    return hair_from(None, base, capm if capm is not None else np.zeros((H, W), bool), strands)
# ---------- hair / gear in profile (facing right)
def luffy_hair(cx, cy, hero, skull):
    back = ell(cx - 4, cy - 1, 13, 14.5) & (X <= cx - 1) & (Y >= 24)
    st = [strand((cx + 1, cy - 8), (cx + 1, cy - 2), (cx, cy + 6), 6, 2.5), strand((cx + 3, 25), (cx + 9, 28), (cx + 14, 34), 7, 2.5), strand((cx - 2, 25), (cx + 5, 27), (cx + 10, 32), 7, 2.5)]
    return hair_from(None, R('#3a3250', hi='#6a5a88'), back & skull | back, st)
def luffy_hat_side(cx, cy, skull):
    hat = R('#e8c46a', hi='#fbe6a0', outline='#4e3820')
    crown = ell(cx - 1, 17.5, 13, 10.5) & (Y <= 24); brim = ell(cx + 1, 26, 21, 4.6); band = crown & (Y >= 19) & (Y <= 23)
    return over(paint(brim, hat, strength=.8), paint(crown & ~band, hat), paint(band, R('#c9404f'), hi_band=1, sh_band=1))
def naruto_hair(cx, cy, hero, skull):
    y = R('#f7d447', hi='#fff2a0', outline='#7a5a10')
    back = ell(cx - 4, cy - 2, 13.5, 15) & (X <= cx - 1) & (Y >= 22)
    st = [strand((cx - 2, 26), (cx - 8, 20), (cx - 17, 15), 13, 4), strand((cx + 3, 24), (cx - 2, 17), (cx - 9, 10), 13, 4), strand((cx + 7, 25), (cx + 5, 18), (cx + 1, 11), 12, 4),
          strand((cx - 8, 30), (cx - 16, 29), (cx - 21, 33), 10, 3), strand((cx + 6, 27), (cx + 12, 29), (cx + 16, 34), 8, 3), strand((cx + 1, cy - 6), (cx + 1, cy), (cx, cy + 7), 6, 2.5)]
    return hair_from(None, y, back | ell(cx, cy - 7, 14, 8) & (Y <= cy - 9), st)
def naruto_gear(cx, cy, skull):
    cloth = R('#2a3f9a', outline='#161c38'); band = (ell(cx, cy, 16.4, 16.4) | ell(cx + 7, cy + 5, 7.8, 10.3)) & (Y >= cy - 9) & (Y <= cy - 5)
    plate = (X >= cx + 3) & (X <= cx + 13) & (Y >= cy - 10) & (Y <= cy - 4) & (ell(cx + 7, cy + 5, 8.5, 11))
    tails = strand((cx - 14, cy - 7), (cx - 20, cy - 4), (cx - 26, cy + 3), 4, 2) | strand((cx - 14, cy - 6), (cx - 21, cy - 8), (cx - 27, cy - 4), 4, 2)
    return over(paint(band | tails, cloth, hi_band=1, sh_band=1), paint(plate, R('#cfd8e8', hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
def shinobu_hair(cx, cy, hero, skull):
    base = R('#2a2438', hi='#5a4e72', outline='#0e0a16'); tip = R('#8a5ab8', hi='#b98adf', outline='#2e1a4a')
    mass = (poly((cx - 16, cy - 8), (cx + 1, cy - 14), (cx + 2, cy - 4), (cx + 1, cy + 12), (cx + 1, cy + 17), (cx - 14, cy + 18), (cx - 17, cy + 4)) | (ell(cx - 3, cy - 5, 15, 12) & (Y >= 21) & (X <= cx + 6)))
    fr = [strand((cx + 3, 24), (cx + 9, 26), (cx + 13, 31), 8, 3), strand((cx - 3, 22), (cx + 5, 24), (cx + 10, 28), 8, 3)]
    m = mass.copy()
    for s_ in fr: m |= s_
    low = m & (Y >= cy + 12)
    clip = blank(); px(clip, hexc('#b98adf'), [(cx - 3 + dx, cy - 13 + dy) for dx, dy in [(0, 0), (1, -1), (2, -1), (3, 0), (3, 1), (2, 2), (1, 2), (0, 1)]]); px(clip, hexc('#f4b8e0'), [(cx - 1, cy - 13), (cx, cy - 13)])
    return over(paint(m & ~low, base, hi_band=1, sh_band=1), paint(low, tip, hi_band=1, sh_band=1), Image.fromarray(clip))
def jinwoo_hair(cx, cy, hero, skull):
    y = R('#1f1b2c', hi='#4a4468', outline='#06040a'); back = ell(cx - 4, cy - 1, 14, 15) & (X <= cx) & (Y >= 21)
    st = [strand((cx + 8, 23), (cx - 2, 19), (cx - 16, 22), 11, 3), strand((cx + 10, 26), (cx, 23), (cx - 14, 31), 10, 3), strand((cx - 2, 22), (cx - 8, 16), (cx - 14, 14), 9, 3),
          strand((cx + 9, 27), (cx + 13, 31), (cx + 12, 37), 6, 2.5), strand((cx + 1, cy - 6), (cx + 1, cy), (cx, cy + 7), 6, 2.5)]
    return hair_from(None, y, back | (ell(cx, cy - 7, 14, 8) & (Y <= cy - 8)), st)
def goku_hair(cx, cy, hero, skull):
    y = R('#2a2438', hi='#5a5280', outline='#06040a'); back = ell(cx - 4, cy - 2, 13.5, 15) & (X <= cx) & (Y >= 22)
    st = [strand((cx - 8, 25), (cx - 14, 17), (cx - 20, 10), 15, 5), strand((cx - 2, 23), (cx - 6, 13), (cx - 7, 5), 15, 5), strand((cx + 4, 23), (cx + 4, 13), (cx + 8, 6), 15, 5),
          strand((cx + 9, 26), (cx + 14, 19), (cx + 20, 14), 14, 5), strand((cx - 12, 30), (cx - 19, 29), (cx - 23, 34), 10, 3),
          strand((cx + 8, 27), (cx + 13, 31), (cx + 16, 37), 10, 4), strand((cx + 1, cy - 6), (cx + 1, cy), (cx, cy + 7), 6, 2.5)]
    return hair_from(None, y, back | (ell(cx, cy - 7, 14, 8) & (Y <= cy - 8)), st)

def mk(c, **k): return R(c, **k)
SPEC = {
 'Luffy': dict(torso=mk('#c94658'), uarm=None, farm=None, hand=None, thigh=mk('#5d80c4'), shin=None, foot=mk('#9a7050'), belt=mk('#ecc866'), chest_skin=True),
 'Naruto': dict(torso=mk('#f08a2c', hi='#ffbd62'), uarm=mk('#f08a2c', hi='#ffbd62'), farm=mk('#f4f0ea'), hand=None, thigh=mk('#f08a2c'), shin=mk('#f4f0ea'), foot=mk('#2e3a6a', outline='#161c38'), belt=mk('#2e3a6a', outline='#161c38'), trim=mk('#2e3a6a', outline='#161c38'), collar=mk('#2e3a6a', outline='#161c38')),
 'Shinobu': dict(torso=mk('#2a2438', hi='#5a4e72', outline='#0e0a16'), uarm=mk('#f4f1f6', hi='#ffffff', outline='#7a6a8a'), farm=mk('#f4f1f6', hi='#ffffff', outline='#7a6a8a'), hand=None, thigh=mk('#2a2438', hi='#5a4e72', outline='#0e0a16'), shin=mk('#2a2438', hi='#5a4e72', outline='#0e0a16'), foot=mk('#3a3048', outline='#120e1a'), belt=mk('#9a6ac0'), trim=mk('#f4f1f6', outline='#7a6a8a'), collar=mk('#f4f1f6', hi='#ffffff', outline='#7a6a8a')),
 'Sung Jinwoo': dict(torso=mk('#262234', hi='#5a5272', outline='#0a0810'), uarm=mk('#262234', hi='#5a5272', outline='#0a0810'), farm=mk('#262234', hi='#5a5272', outline='#0a0810'), hand=None, thigh=mk('#1c1828', hi='#4a4262', outline='#06040a'), shin=mk('#1c1828', hi='#4a4262', outline='#06040a'), foot=mk('#16121f', outline='#06040a'), belt=mk('#c0c8d8', hi='#ffffff', outline='#30384a'), trim=mk('#8a5ae0', hi='#c0a0ff', outline='#2a1860'), collar=mk('#8a5ae0', hi='#c0a0ff', outline='#2a1860'), collar_tall=2),
 'Goku': dict(torso=mk('#f2862a', hi='#ffbe66', outline='#6a2c0c'), uarm=mk('#f2862a', hi='#ffbe66', outline='#6a2c0c'), farm=mk('#2e4aa8', hi='#5a7ae0', outline='#141c48'), hand=None, thigh=mk('#f2862a', hi='#ffbe66', outline='#6a2c0c'), shin=mk('#f2862a', hi='#ffbe66', outline='#6a2c0c'), foot=mk('#2e4aa8', hi='#5a7ae0', outline='#141c48'), belt=mk('#2e4aa8', hi='#5a7ae0', outline='#141c48'), trim=mk('#2e4aa8', hi='#5a7ae0', outline='#141c48'), collar=mk('#2e4aa8', hi='#5a7ae0', outline='#141c48'), collar_v=True),
}
SIDE = {'Luffy': (LUFFY, luffy_hair, luffy_hat_side, [dict(color='#b9566a', pts=[(8, 9), (9, 10), (10, 10)])]),
        'Naruto': (NARUTO, naruto_hair, naruto_gear, [dict(color='#8a4a2a', pts=[(8, 9), (9, 9), (10, 9), (8, 11), (9, 11), (10, 11)])]),
        'Shinobu': (SHINOBU, shinobu_hair, None, []), 'Sung Jinwoo': (JINWOO, jinwoo_hair, None, []), 'Goku': (GOKU, goku_hair, None, [])}
def sprite(name, pose='stance', expr='calm'):
    h, hair, gear, cheek = SIDE[name]
    h = dict(h); h['side_hair'] = hair; h['side_gear'] = gear; h['cheek_side'] = cheek
    return S.build_side(h, SPEC[name], pose, expr)
if __name__ == '__main__':
    os.makedirs('out', exist_ok=True)
    plan = [('stance', 'calm'), ('punch', 'shout'), ('kick', 'angry'), ('hit', 'hurt')]
    Z = 3; cw = 128 * Z; names = list(SIDE)
    sh = bgfx(cw * 4, (cw) * len(names) + 30); d = ImageDraw.Draw(sh)
    for j, (p, e) in enumerate(plan): d.text((j * cw + 10, 6), f'{p} · {e}', fill=(235, 228, 245, 255), font=font(16))
    for i, n in enumerate(names):
        d.text((8, 30 + i * cw + 6), n, fill=(235, 228, 245, 255), font=font(16))
        for j, (p, e) in enumerate(plan): sh.alpha_composite(up(sprite(n, p, e), Z), (j * cw, 30 + i * cw))
    sh.convert('RGB').save('out/side-fighting-poses.png')
    Z = 4; cw = 128 * Z; r = bgfx(cw * 5, cw + 36); d = ImageDraw.Draw(r)
    for i, n in enumerate(names): r.alpha_composite(up(sprite(n), Z), (i * cw, 36)); d.text((i * cw + 10, 8), n + ' - thế chiến đấu', fill=(235, 228, 245, 255), font=font(16))
    r.convert('RGB').save('out/side-stance-five.png')
