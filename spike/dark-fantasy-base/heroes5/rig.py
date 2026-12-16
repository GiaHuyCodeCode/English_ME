"""Joint proof: slice body+outfit into head / torso / upper+fore arms / thigh+shin and pose them (nearest-neighbour rotation)."""
import math
from heroes import *
from render import bgfx, up, font
from PIL import ImageDraw

PIV = dict(shL=(46.5, 58.5), shR=(78.5, 58.5), elL=(42.0, 69.0), elR=(83.0, 69.0), hipL=(56.0, 86.0), hipR=(69.0, 86.0), knL=(54.0, 100.0), knR=(71.0, 100.0), neck=(62.5, 50.5), waist=(62.5, 84.0))
def rot(img, pivot, ang):
    if not ang: return img
    th = math.radians(ang); c, s_ = math.cos(th), math.sin(th); px_, py_ = pivot
    # PIL maps output -> input, so use the inverse rotation
    a, b, d, e = c, s_, -s_, c
    return img.transform((W, H), Image.AFFINE, (a, b, px_ - a * px_ - b * py_, d, e, py_ - d * px_ - e * py_), resample=Image.NEAREST)
def mask_img(img, m):
    A = np.array(img); A[~m] = 0; return Image.fromarray(A)

def parts_of(hero, expr='calm'):
    b = Body(hero['sex']); sprite, L = build_hero(hero, expr)
    bodyg = over(*[L[k] for k in ('body', 'outfit') if L[k] is not None])
    armM = b.am & ~b.cm; left = X < 63
    P = {}
    P['armL_up'] = mask_img(bodyg, armM & left & (Y <= 68)); P['armL_lo'] = mask_img(bodyg, armM & left & (Y > 68))
    P['armR_up'] = mask_img(bodyg, armM & ~left & (Y <= 68)); P['armR_lo'] = mask_img(bodyg, armM & ~left & (Y > 68))
    P['legL_up'] = mask_img(bodyg, b.lm & left & (Y <= 100)); P['legL_lo'] = mask_img(bodyg, b.lm & left & (Y > 100))
    P['legR_up'] = mask_img(bodyg, b.lm & ~left & (Y <= 100)); P['legR_lo'] = mask_img(bodyg, b.lm & ~left & (Y > 100))
    rest = ~(armM | b.lm)
    P['torso'] = mask_img(bodyg, rest)
    headg = over(*[L[k] for k in ('head', 'face', 'hair_front', 'brows', 'headgear', 'accessories') if L[k] is not None])
    P['head'] = lift(head_warp(headg)); P['back'] = lift(head_warp(L['hair_back'])) if L['hair_back'] is not None else None
    P['fx'] = L['fx']
    return P

def pose(P, p):
    g = lambda k: p.get(k, 0)
    armL = rot(rot(P['armL_lo'], PIV['elL'], g('elL')), PIV['shL'], g('shL')); armL = over(rot(P['armL_up'], PIV['shL'], g('shL')), armL)
    armR = rot(rot(P['armR_lo'], PIV['elR'], g('elR')), PIV['shR'], g('shR')); armR = over(rot(P['armR_up'], PIV['shR'], g('shR')), armR)
    legL = rot(rot(P['legL_lo'], PIV['knL'], g('knL')), PIV['hipL'], g('hipL')); legL = over(rot(P['legL_up'], PIV['hipL'], g('hipL')), legL)
    legR = rot(rot(P['legR_lo'], PIV['knR'], g('knR')), PIV['hipR'], g('hipR')); legR = over(rot(P['legR_up'], PIV['hipR'], g('hipR')), legR)
    upper = over(P['torso'], armL, armR, rot(P['head'], PIV['neck'], g('head')))
    upper = rot(upper, PIV['waist'], g('lean'))
    back = rot(P['back'], PIV['neck'], g('head')) if P['back'] is not None else None
    return over(rot(back, PIV['waist'], g('lean')) if back is not None else None, legL, legR, upper, P['fx'])

POSES = [('Đứng yên', {}), ('Thủ thế', dict(shL=22, elL=-70, shR=-22, elR=70, lean=-2)), ('Đấm', dict(shR=-92, elR=0, shL=24, elL=-75, lean=6, head=3)),
         ('Đá', dict(hipR=-38, knR=34, lean=-6, shL=30, shR=-26)), ('Bị đánh', dict(lean=-9, head=-8, shL=18, shR=-26, elL=-15)), ('Thắng', dict(shR=-150, elR=-14, shL=14, head=-3))]
if __name__ == '__main__':
    for h in (NARUTO, SHINOBU, LUFFY):
        P = parts_of(h); Z = 3; cw = 128 * Z
        sh = bgfx(cw * len(POSES), cw + 36); d = ImageDraw.Draw(sh)
        for i, (n, p) in enumerate(POSES):
            ex = {'Đứng yên': 'calm', 'Thủ thế': 'focus', 'Đấm': 'shout', 'Đá': 'angry', 'Bị đánh': 'hurt', 'Thắng': 'laugh'}[n]
            if ex != 'calm': P2 = parts_of(h, ex)
            else: P2 = P
            sh.alpha_composite(up(pose(P2, p), Z), (i * cw, 36)); d.text((i * cw + 10, 8), n, fill=(235, 228, 245, 255), font=font(16))
        sh.convert('RGB').save(f"out/{h['name'].lower()}-poses.png")
