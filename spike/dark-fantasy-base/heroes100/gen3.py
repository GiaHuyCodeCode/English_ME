"""Side-view (facing right) generator: profile hair, gear and outfit spec from the same hero spec. Throwaway spike."""
from gen2 import *
import side as SD

def sh_(cx, cy): return (ell(cx - 4, cy - 1, 13.5, 15) & (X <= cx) & (Y >= 22)), (ell(cx, cy - 7, 14, 8) & (Y <= cy - 8))
def side_hair_fn(sty, color, color2=None, mode=None, hi=None):
    def f(cx, cy, hero, skull):
        if sty == 'bald': return Image.new('RGBA', (W, H), (0, 0, 0, 0))
        back, top = sh_(cx, cy)
        burn = [st((cx + 1, cy - 6), (cx + 1, cy), (cx, cy + 7), 6, 2.5)]
        fringe = [st((cx + 9, 26), (cx + 13, 31), (cx + 12, 36), 6, 2.5)]
        topcap = ell(cx, cy - 7, 14, 8) & (Y <= cy - 8)
        S = {
         'short': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + burn,
         'messy': [st((cx + 1, cy - 8), (cx + 1, cy - 2), (cx, cy + 6), 6, 2.5), st((cx + 3, 25), (cx + 9, 28), (cx + 14, 34), 7, 2.5), st((cx - 2, 25), (cx + 5, 27), (cx + 10, 32), 7, 2.5)],
         'spiky': [st((cx - 2, 26), (cx - 8, 20), (cx - 17, 15), 13, 4), st((cx + 3, 24), (cx - 2, 17), (cx - 9, 10), 13, 4), st((cx + 7, 25), (cx + 5, 18), (cx + 1, 11), 12, 4), st((cx - 8, 30), (cx - 16, 29), (cx - 21, 33), 10, 3), st((cx + 6, 27), (cx + 12, 29), (cx + 16, 34), 8, 3)] + burn,
         'wild': [st((cx - 8, 25), (cx - 14, 17), (cx - 20, 10), 15, 5), st((cx - 2, 23), (cx - 6, 13), (cx - 7, 5), 15, 5), st((cx + 4, 23), (cx + 4, 13), (cx + 8, 6), 15, 5), st((cx + 9, 26), (cx + 14, 19), (cx + 20, 14), 14, 5), st((cx - 12, 30), (cx - 19, 29), (cx - 23, 34), 10, 3), st((cx + 8, 27), (cx + 13, 31), (cx + 16, 37), 10, 4)] + burn,
         'sweep': [st((cx + 8, 23), (cx - 2, 19), (cx - 16, 22), 11, 3), st((cx + 10, 26), (cx, 23), (cx - 14, 31), 10, 3), st((cx - 2, 22), (cx - 8, 16), (cx - 14, 14), 9, 3), st((cx + 9, 27), (cx + 13, 31), (cx + 12, 37), 6, 2.5)] + burn,
         'slick': [st((cx + 8, 24), (cx - 4, 18), (cx - 16, 20), 10, 2.5), st((cx + 9, 27), (cx - 3, 23), (cx - 15, 27), 8, 2.5)],
         'part': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + burn,
         'bob': [st((cx + 3, 24), (cx + 9, 26), (cx + 13, 31), 8, 3), st((cx - 3, 22), (cx + 5, 24), (cx + 10, 28), 8, 3), st((cx - 4, cy - 4), (cx - 6, cy + 8), (cx - 3, cy + 17), 14, 7)],
         'long': [st((cx + 3, 24), (cx + 9, 26), (cx + 13, 31), 8, 3), st((cx - 3, 22), (cx + 5, 24), (cx + 10, 28), 8, 3), st((cx - 2, cy - 6), (cx - 8, cy + 14), (cx - 4, cy + 34), 15, 6)] + burn,
         'ponytail': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + burn + [st((cx - 8, cy - 8), (cx - 26, cy - 5), (cx - 24, cy + 22), 10, 3)],
         'twin': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + [st((cx - 4, cy - 1), (cx - 16, cy + 4), (cx - 13, cy + 30), 11, 3)],
         'braid': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + burn + [st((cx - 7, cy + 2), (cx - 17, cy + 18), (cx - 12, cy + 38), 8, 4)],
         'bun': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + burn + [ell(cx - 3, cy - 18, 6.5, 5.5)],
         'topknot': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5)] + fringe + burn + [st((cx - 1, 22), (cx - 2, 12), (cx - 9, 9), 8, 4), ell(cx - 9, 9, 4, 3.5)],
         'mane': [st((cx - 8, 25), (cx - 14, 17), (cx - 20, 10), 15, 5), st((cx - 2, 23), (cx - 6, 13), (cx - 7, 5), 15, 5), st((cx + 5, 23), (cx + 6, 13), (cx + 10, 6), 14, 5), st((cx - 6, cy - 2), (cx - 22, cy + 14), (cx - 20, cy + 34), 18, 4), st((cx + 9, 26), (cx + 13, 31), (cx + 12, 37), 6, 2.5)],
         'afro': [ell(cx - 3, cy - 8, 18, 14)],
         'dread': [st((cx + 8, 23), (cx - 2, 19), (cx - 12, 22), 9, 2.5), st((cx - 4, cy - 4), (cx - 14, cy + 14), (cx - 12, cy + 32), 6, 3), st((cx - 1, cy - 4), (cx - 8, cy + 14), (cx - 6, cy + 30), 6, 3)] + fringe,
        }[sty]
        def mk(col):
            r = hr(col, hi); return hair_from(None, r, back | topcap, S)
        im = mk(color)
        if color2 and mode:
            A = np.array(im); B = np.array(mk(color2)); sel = {'split': X >= cx, 'lower': Y >= cy + 12, 'tips': Y >= cy + 12, 'streak': (X >= cx + 3) & (Y <= cy - 4), 'fringe': (X >= cx + 7) & (Y <= cy - 2)}[mode]
            A[sel] = B[sel]; im = Image.fromarray(A)
        return im
    return f

# ---------------- gear in profile
def side_gear_fn(gear, extra=None):
    def f(cx, cy, skull):
        L = []
        for g in gear:
            n = g[0]; a = g[1:]
            if n == 'headband' or n == 'forehead_protector':
                cloth = a[0] if a else '#2a3f9a'; plate = a[1] if len(a) > 1 else None; yb = cy - 9 if True else 0
                band = (ell(cx, cy, 16.4, 16.4) | ell(cx + 7, cy + 5, 7.8, 10.3)) & (Y >= cy - 9) & (Y <= cy - 5); r = R(cloth, outline=darken(cloth, .6))
                L.append(paint(band | S_((cx - 14, cy - 7), (cx - 20, cy - 4), (cx - 26, cy + 3), 4, 2) | S_((cx - 14, cy - 6), (cx - 21, cy - 8), (cx - 27, cy - 4), 4, 2), r, hi_band=1, sh_band=1))
                if plate: L.append(paint((X >= cx + 3) & (X <= cx + 13) & (Y >= cy - 10) & (Y <= cy - 4) & ell(cx + 7, cy + 5, 8.5, 11), R(plate, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
            elif n == 'hat':
                c = a[0] if a else '#e8c46a'; band = a[1] if len(a) > 1 else '#c9404f'; hat = R(c, hi=lighten(c, .3), outline=darken(c, .6))
                crown = ell(cx - 1, 17.5, 13, 10.5) & (Y <= 24); brim = ell(cx + 1, 26, 21, 4.6); bd = crown & (Y >= 19) & (Y <= 23)
                L += [paint(brim, hat, strength=.8), paint(crown & ~bd, hat), paint(bd, R(band), hi_band=1, sh_band=1)]
            elif n == 'kasa':
                c = a[0] if a else '#d8b878'; L.append(paint(poly((cx, 8), (cx - 28, 28), (cx + 28, 28)) | ell(cx, 28, 29, 4), R(c, hi=lighten(c, .3), outline=darken(c, .6)), hi_band=1, sh_band=1))
            elif n == 'hood':
                c = a[0] if a else '#3a3a52'; m = (ell(cx - 3, cy - 1, 19, 19) & (Y <= cy + 20)) & ~ell(cx + 8, cy + 5, 9, 11); L.append(paint(m, R(c), hi_band=1, sh_band=1))
            elif n == 'crown':
                c = a[0] if a else '#f0c850'; m = (X >= cx - 8) & (X <= cx + 10) & (Y >= 18) & (Y <= 25) | poly((cx - 8, 18), (cx - 4, 10), (cx, 18)) | poly((cx, 18), (cx + 3, 8), (cx + 6, 18)) | poly((cx + 6, 18), (cx + 9, 11), (cx + 11, 18)); L.append(paint(m, R(c, hi='#fff2a0', outline='#7a5a10'), hi_band=1, sh_band=1))
            elif n == 'tiara':
                c = a[0] if a else '#f0e0a0'; L.append(paint(ell(cx + 3, 25, 9, 2.4) | poly((cx + 1, 24), (cx + 4, 17), (cx + 8, 24)), R(c, hi='#fffbe0', outline='#7a6a30'), hi_band=1, sh_band=1, strength=.5))
            elif n == 'horns':
                c = a[0] if a else '#e8e0d0'; L.append(paint(poly((cx + 2, 22), (cx - 2, 15), (cx - 8, 6), (cx - 1, 13), (cx + 6, 20)) | poly((cx - 5, 23), (cx - 9, 15), (cx - 16, 8), (cx - 8, 14), (cx - 1, 21)), R(c, outline=darken(c, .6)), hi_band=1, sh_band=1))
            elif n == 'ears':
                c = a[0] if a else '#2a2438'; L.append(paint(poly((cx - 2, 22), (cx - 5, 8), (cx + 7, 19)), R(c, outline=darken(c, .6)), hi_band=1, sh_band=1))
            elif n == 'helm':
                c = a[0] if a else '#c0c8d8'; crest = a[1] if len(a) > 1 else None; wings = a[2] if len(a) > 2 else False
                m = (ell(cx - 1, cy - 5, 17, 14) & (Y <= cy - 3)) | (ell(cx - 4, cy + 3, 11, 12) & (X <= cx + 2)); L.append(paint(m & ~ell(cx + 9, cy + 5, 8, 10), R(c, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
                if crest: L.append(paint(poly((cx - 6, 16), (cx - 1, 6), (cx + 4, 16)) | ell(cx - 1, 15, 5, 3), R(crest), hi_band=1, sh_band=1))
                if wings: L.append(paint(poly((cx - 6, cy - 4), (cx - 20, cy - 16), (cx - 20, cy), (cx - 6, cy + 2)), R('#f4f0e8', hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1))
            elif n == 'topHat':
                c = a[0] if a else '#1c1c28'; band = a[1] if len(a) > 1 else '#a83a58'; L += [paint(ell(cx - 1, 22, 20, 3.2), R(c), hi_band=1, sh_band=1), paint((X >= cx - 10) & (X <= cx + 9) & (Y >= 4) & (Y <= 22), R(c), hi_band=1, sh_band=1), paint((X >= cx - 10) & (X <= cx + 9) & (Y >= 17) & (Y <= 20), R(band), strength=.5)]
            elif n == 'cap':
                c = a[0] if a else '#d04040'; L += [paint((ell(cx, cy - 4, 16, 14)) & (Y <= cy - 6), R(c), hi_band=1, sh_band=1), paint(ell(cx + 13, cy - 6, 8, 2.6), R(darken(c, .15)), hi_band=1, sh_band=1)]
            elif n == 'goggles' or n == 'blind':
                c = a[0] if a else '#8a5a2a'; L.append(paint((ell(cx, cy, 16.4, 16.4) | ell(cx + 7, cy + 5, 7.8, 10.3)) & (Y >= cy - 10) & (Y <= cy - 6), R(c), hi_band=1, sh_band=1))
                if n == 'goggles': L.append(paint(ell(cx + 5, cy - 9, 4.5, 3.6), R(a[1] if len(a) > 1 else '#7ad8e8', hi='#ffffff', outline='#3a2a1a'), hi_band=1, sh_band=1))
            elif n == 'blindfold' or n == 'visor':
                c = a[0] if a else '#202030'; L.append(paint((ell(cx, cy, 16.4, 16.4) | ell(cx + 7, cy + 5, 7.8, 10.3)) & (Y >= cy + 1) & (Y <= cy + 6), R(c), hi_band=1, sh_band=1))
            elif n == 'glasses':
                c = a[0] if a else '#2a2a40'; arr = blank(); px(arr, hexc(c), hl(cx + 5, cx + 12, cy + 2) + hl(cx + 5, cx + 12, cy + 7) + [(cx + 5, cy + 3), (cx + 5, cy + 4), (cx + 5, cy + 5), (cx + 5, cy + 6), (cx + 12, cy + 3), (cx + 12, cy + 4), (cx + 12, cy + 5), (cx + 12, cy + 6)] + hl(cx - 6, cx + 5, cy + 2)); L.append(Image.fromarray(arr))
            elif n == 'eyepatch':
                c = a[0] if a else '#1c1c28'; arr = blank(); px(arr, hexc(c), rect(cx + 5, cy + 1, cx + 10, cy + 7) + hl(cx - 14, cx + 6, cy - 4)); L.append(Image.fromarray(arr))
            elif n == 'mask_lower':
                c = a[0] if a else '#2a2a3a'; L.append(paint(((ell(cx + 7, cy + 5, 7.8, 10.3) | ell(cx, cy, 15.5, 15.5)) & (Y >= cy + 8) & (Y <= cy + 19) & (X >= cx + 1)), R(c), hi_band=1, sh_band=1))
            elif n == 'mask_skull':
                c = a[0] if a else '#f0ece4'; L.append(paint(ell(cx + 4, cy - 12, 7, 5), R(c, outline='#5a5a6a'), hi_band=1, sh_band=1))
            elif n == 'ribbon':
                c = a[0] if a else '#e04a78'; L.append(paint(poly((cx - 4, cy - 13), (cx + 3, cy - 17), (cx + 3, cy - 9)) | poly((cx - 4, cy - 13), (cx - 11, cy - 17), (cx - 11, cy - 9)) | ell(cx - 4, cy - 13, 2.2, 2.2), R(c, outline=darken(c, .6)), hi_band=1, sh_band=1))
            elif n in ('flower', 'clip'):
                c = a[0] if a else '#f08ab0'; arr = blank(); px(arr, hexc(c), [(cx + 3, cy - 14), (cx + 1, cy - 12), (cx + 5, cy - 12), (cx + 3, cy - 10), (cx + 2, cy - 13), (cx + 4, cy - 13)]); px(arr, hexc('#f8e060'), [(cx + 3, cy - 12)]); L.append(Image.fromarray(arr))
            elif n == 'halo':
                im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(im).ellipse([cx - 14, 3, cx + 12, 11], outline=hexc(a[0] if a else '#ffe27a'), width=2); L.append(im)
            elif n in ('earrings', 'earring_one', 'hanafuda'):
                c = a[0] if a else '#f0c850'; arr = blank(); px(arr, hexc(c), [(cx - 1, cy + 8), (cx - 1, cy + 9), (cx - 1, cy + 10)]); L.append(Image.fromarray(arr))
            elif n == 'wings_head':
                L.append(paint(poly((cx - 6, cy - 2), (cx - 22, cy - 12), (cx - 20, cy + 4), (cx - 6, cy + 4)), R('#f4f0e8', hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1))
            elif n == 'antenna':
                arr = blank(); px(arr, hexc(a[0] if a else '#2a2438'), [(cx, 18), (cx, 17), (cx + 1, 16), (cx + 2, 16)]); L.append(Image.fromarray(arr))
        return over(*L)
    return f

# ---------------- outfit / accessories in profile
def side_spec(h):
    o = h['outfit']; main = o['main']; pants = o.get('pants', darken(main, .35)); shoe = o.get('shoe', '#3a3048'); kind = o.get('kind', 'shirt'); sleeve = o.get('sleeve', 'long'); sc = o.get('sleeve_c', main)
    rr = lambda c, **k: R(c, hi=lighten(c, .28), **k)
    skin = R(h['skin'], hi=lighten(h['skin'], .3)) if h.get('skin') else None
    spec = dict(torso=rr(main), uarm=rr(sc) if sleeve in ('long', 'short', 'half') else None, farm=rr(sc) if sleeve == 'long' else None, hand=rr(o['glove']) if o.get('glove') else None,
                thigh=rr(pants), shin=rr(pants) if o.get('legs', 'long') in ('long',) and kind not in ('robe', 'kimono') else None, foot=rr(o.get('boot') or shoe), belt=rr(o['belt']) if o.get('belt') else None,
                trim=rr(o['collar']) if o.get('collar') else None, collar=rr(o['collar']) if o.get('collar') else None)
    if o.get('legs') == 'skirt' or kind in ('dress', 'sailor'): spec['thigh'] = rr(o.get('skirt_c', pants)); spec['shin'] = rr(o['socks']) if o.get('socks') else None
    if o.get('boot') and spec['shin'] is None: spec['shin'] = rr(o['boot'])
    if o.get('boot'): spec['shin'] = rr(o['boot'])
    if kind in ('robe', 'kimono'): spec['thigh'] = rr(main); spec['shin'] = rr(main)
    if kind == 'open': spec['chest_skin'] = True
    if kind == 'armor': spec['trim'] = rr(o.get('trim', '#c0c8d8'))
    for a in h.get('acc', []):
        if a[0] == 'bracer': spec['farm'] = rr(a[1] if len(a) > 1 else '#8a5a2a')
        if a[0] == 'gauntlet': spec['farm'] = rr(a[1] if len(a) > 1 else '#c0c8d8'); spec['hand'] = rr(a[1] if len(a) > 1 else '#c0c8d8')
    if skin: spec['SK'] = skin
    return spec
def ARMED_SIDE(h):
    import weapons as WP
    return WP.cls(h) in ('blade', 'great', 'rapier', 'twin', 'dagger', 'axe')
def side_hooks(h):
    o = h['outfit']; kind = o.get('kind', 'shirt'); acc = h.get('acc', []); main = o['main']
    def tx(P, hx): return P['torso'][0][0] + hx * .5
    def back(P, hx, hy):
        L = []; t = tx(P, hx)
        for a in acc:
            if a[0] == 'cape':
                c = a[1]; L.append(paint(poly((t - 3, 57), (t + 2, 57), (t - 10, 100), (t - 28, 96)) | poly((t - 3, 57), (t + 1, 57), (t - 18, 84), (t - 26, 80)), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=2))
            if a[0] == 'wing_back': c = a[1] if len(a) > 1 else '#f4f0e8'; L.append(paint(poly((t - 3, 58), (t - 24, 44), (t - 28, 70), (t - 4, 74)), R(c, hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1))
            if a[0] == 'tail': c = a[1] if len(a) > 1 else '#f08a2c'; L.append(paint(S_((t - 4, 86), (t - 22, 84), (t - 26, 66), 6, 3), R(c), hi_band=1, sh_band=1))
            if a[0] == 'sword_back' and not ARMED_SIDE(h): L.append(paint(capsule([(t - 5, 52), (t - 10, 78)], [1.8, 1.8]), R('#c8ccd8', hi='#ffffff'), hi_band=1, sh_band=1))
        if kind == 'coat':
            c = main; L.append(paint(poly((t - 5, 82), (t + 5, 82), (t - 8, 108), (t - 22, 106)), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=2))
        return over(*L) if L else None
    def mid(P, hx, hy, torso):
        L = []; t = P['torso'][2][0]
        skirt = o.get('legs') == 'skirt' or kind in ('dress', 'sailor')
        if skirt:
            c = o.get('skirt_c', o.get('pants', main)); L.append(paint(poly((t - 8, 82), (t + 8, 82), (t + 14, 98), (t - 14, 98)), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=2))
        if kind in ('robe', 'kimono'):
            c = o.get('skirt_c', main) if kind == 'kimono' else main; L.append(paint(poly((t - 8, 80), (t + 8, 80), (t + 13, 112), (t - 15, 112)), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=2))
        for a in acc:
            if a[0] == 'sword_hip' and not ARMED_SIDE(h):
                n = a[3] if len(a) > 3 else 1
                for i in range(n):
                    c = a[1] if len(a) > 1 else '#2a2438'; L.append(paint(capsule([(t + 1 - i * 2, 80), (t - 16 - i * 2, 98 + i)], [1.7, 1.7]), R(c, outline=darken(c, .6)), hi_band=1, sh_band=1)); L.append(paint(ell(t + 2 - i * 2, 79, 2.6, 2), R(a[2] if len(a) > 2 else '#d0b060'), hi_band=1, sh_band=1))
            if a[0] == 'pendant': pass
        return over(*L) if L else None
    def front(P, hx, hy):
        L = []; t = tx(P, hx)
        for a in acc:
            if a[0] == 'scarf':
                c = a[1] if len(a) > 1 else '#d04a58'; L.append(paint(ell(t, 56, 7.5, 3.8), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=1))
                L.append(paint(S_((t - 4, 57), (t - 16, 60), (t - 26, 54), 6, 4), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=1))
            if a[0] in ('pauldron', 'shoulder_fur'):
                c = a[1] if len(a) > 1 else '#c0c8d8'; sx, sy = P['near_arm'][0]; L.append(paint(ell(sx, sy + 1, 6.5, 5.5), R(c, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1))
            if a[0] == 'collar_fur': c = a[1] if len(a) > 1 else '#f0ece4'; L.append(paint(ell(t, 56, 8.5, 4.5), R(c, hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1))
            if a[0] == 'tie': c = a[1] if len(a) > 1 else '#c0303a'; arr = blank(); px(arr, hexc(c), [(int(t + 5), y) for y in range(60, 70)]); L.append(Image.fromarray(arr))
            if a[0] == 'stole': c = a[1] if len(a) > 1 else '#f0ece4'; L.append(paint(capsule([(t + 2, 56), (t + 4, 86)], [3, 3]), R(c, hi='#ffffff', outline='#7a7a8a'), hi_band=1, sh_band=1))
            if a[0] == 'bandolier': c = a[1] if len(a) > 1 else '#7a4a2a'; L.append(paint(capsule([(t - 5, 59), (t + 7, 82)], [1.8, 1.8]), R(c), hi_band=1, sh_band=1))
        return over(*L) if L else None
    return back, mid, front

def make_side(h):
    hd = make_hero(h); hd = dict(hd)
    hd['eyes'] = hd['eyes']
    hd['side_hair'] = side_hair_fn(h.get('style', 'short'), h.get('hair', '#3a3250'), h.get('hair2'), h.get('hair2_mode'), h.get('hair_hi'))
    hd['side_gear'] = side_gear_fn(h.get('gear', []))
    cs = []
    for m_ in h.get('marks', []):
        if m_ in ('scar_eye_l', 'scar_eye_r', 'scar_cross'): cs.append(dict(color='#b9566a', pts=[(8, 9), (9, 10), (10, 10)]))
        if m_ == 'whiskers': cs.append(dict(color='#8a4a2a', pts=[(8, 9), (9, 9), (10, 9), (8, 11), (9, 11), (10, 11)]))
        if m_ in ('burn', 'scar_cheek', 'stitch', 'rune_cheek', 'tattoo_face', 'mark_cheek_l'): cs.append(dict(color='#b05a6a' if m_ != 'rune_cheek' else '#7a5ae0', pts=[(9, 9), (10, 9), (10, 10), (9, 10)]))
        if m_ == 'blush': cs.append(dict(color='#f4a0b0', pts=[(6, 12), (7, 12), (6, 13), (7, 13)]))
        if m_ in ('beard', 'mustache'): cs.append(dict(color='#6a5040', pts=[(8, 14), (9, 14), (10, 14), (11, 14), (9, 16), (10, 16), (11, 16)]))
    hd['cheek_side'] = cs
    import weapons as WP
    hd['extra_poses'] = WP.EXTRA; hd['weapon'] = WP.weapon_fn(h, h.get('aura', lighten(h.get('iris', '#7a5ae0'), .2)))
    b, m, f = side_hooks(h); hd['side_back'] = b; hd['side_mid'] = m; hd['side_front'] = f
    return hd
def body_aura(img, h):
    ba = h.get('baura')
    if not ba: return img
    import weapons as WP
    return over(WP.glow(img, ba[0], ba[1]), img)
def side_sprite(h, pose='stance', expr='calm'):
    hd = make_side(h); return body_aura(SD.build_side(hd, side_spec(h), pose, expr), h)
