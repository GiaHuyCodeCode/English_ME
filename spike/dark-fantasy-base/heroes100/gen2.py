"""Outfits, body accessories, capes (front) + assembling hero dicts + side-view data. Throwaway spike."""
from gen import *
import side as SD
from side import capsule

# ============================================================ OUTFIT (front)
def outfit_fn(o):
    kind = o.get('kind', 'shirt'); main = o['main']; trim = o.get('trim'); inner = o.get('inner'); pants = o.get('pants', darken(main, .35)); shoe = o.get('shoe', '#3a3048')
    belt = o.get('belt'); sleeve = o.get('sleeve', 'long'); sc = o.get('sleeve_c', main); legs = o.get('legs', 'long'); boot = o.get('boot'); glove = o.get('glove'); collar = o.get('collar'); hem = o.get('hem')
    def f(b):
        rm, rt, rp, rs = R(main, hi=lighten(main, .3)), R(trim or darken(main, .3)), R(pants, hi=lighten(pants, .25)), R(shoe, hi=lighten(shoe, .25))
        ls = []
        fem = b.sex == 'female'
        # ---- legs
        skirt = kind in ('dress', 'sailor') or legs == 'skirt'
        if legs == 'robe' or kind in ('robe', 'kimono'):
            long_ = poly((48, 80), (77, 80), (82, 112), (43, 112)); ls.append(paint(long_, rm if kind != 'kimono' else R(o.get('skirt_c', main)), hi_band=1, sh_band=2))
            ls.append(paint(b.feet(113), rs, hi_band=1, sh_band=1))
            if hem: ls.append(paint(long_ & (Y >= 109), R(hem), hi_band=1, sh_band=1, strength=.5))
        else:
            if legs == 'long': ls.append(paint(b.legs(84, 113) | b.T(84, 92), rp, hi_band=1, sh_band=2))
            elif legs == 'knee': ls.append(paint(b.legs(84, 100) | b.T(84, 92), rp, hi_band=1, sh_band=2))
            elif legs == 'short': ls.append(paint(b.legs(84, 94) | b.T(84, 92), rp, hi_band=1, sh_band=2))
            elif skirt: ls.append(paint(b.T(84, 92), rp, hi_band=1, sh_band=2))
            if o.get('socks'): ls.append(paint(b.legs(100 if skirt else 104, 114), R(o['socks'], hi=lighten(o['socks'], .3)), hi_band=1, sh_band=1))
            if boot: ls.append(paint(b.legs(103, 119), R(boot, hi=lighten(boot, .25)), hi_band=1, sh_band=1));
            ls.append(paint(b.feet(), R(boot or shoe, hi=lighten(boot or shoe, .25)), hi_band=1, sh_band=1))
            if o.get('cuff'): ls.append(paint(b.legs(111, 113), R(o['cuff']), hi_band=1, sh_band=1, strength=.5))
        if skirt:
            sk = poly((49, 80), (76, 80), (82, 99), (43, 99)); ls.append(paint(sk, R(o.get('skirt_c', pants), hi=lighten(o.get('skirt_c', pants), .3)), hi_band=1, sh_band=2))
            if hem: ls.append(paint(sk & (Y >= 96), R(hem), hi_band=1, sh_band=1, strength=.5))
        if kind == 'coat':
            tails = poly((46, 82), (80, 82), (86, 108), (40, 108)) & ~(np.abs(X - 63) < 2.5) & (Y >= 82)
            ls.append(paint(tails, rm, hi_band=1, sh_band=2))
            if hem: ls.append(paint(tails & (Y >= 105), R(hem), hi_band=1, sh_band=1, strength=.5))
        # ---- torso
        tmask = b.T(58, 84)
        if kind == 'open':
            tmask = tmask & ~b.opening(o.get('open_y', 60), .35, 1, o.get('open_w', 7))
        if kind == 'jacket':
            ls.append(paint(b.T(58, 84), R(inner or '#f0ece4'), hi_band=1, sh_band=1))
            tmask = tmask & ~(np.abs(X - 62.5) < np.clip(1 + (Y - 58) * .06, 1, 4))
        if kind in ('coat',): tmask = b.T(58, 88)
        if kind in ('robe', 'kimono'): tmask = b.T(58, 88)
        ls.append(paint(tmask, rm))
        if kind == 'kimono' or o.get('sash'):
            sc_ = o.get('sash', '#c9404f'); ls.append(paint(b.T(76, 83) if not fem else b.T(75, 81), R(sc_, hi=lighten(sc_, .3)), hi_band=1, sh_band=1))
        if kind == 'armor':
            plate = b.T(58, 82) & (np.abs(X - 62.5) <= 13)
            ls.append(paint(plate, R(trim or '#c0c8d8', hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1)); a = blank(); px(a, hexc('#3a4258'), [(63, y) for y in range(60, 80)]); ls.append(Image.fromarray(a))
        if kind == 'sailor':
            col = poly((51, 58), (74, 58), (76, 66), (63, 74), (50, 66)) & b.tm; ls.append(paint(col & ~(np.abs(X - 62.5) < 2) , R(o.get('collar_c', trim or '#2a3a7a')), hi_band=1, sh_band=1))
            ls.append(paint(b.T(66, 70) & (np.abs(X - 62.5) < 4), R('#d04a58'), hi_band=1, sh_band=1))
        if sleeve == 'long': ls.append(paint(b.sleeves(o.get('sleeve_end', 82)), R(sc, hi=lighten(sc, .3)), hi_band=1, sh_band=1))
        elif sleeve == 'short': ls.append(paint(b.sleeves(67), R(sc, hi=lighten(sc, .3)), hi_band=1, sh_band=1))
        elif sleeve == 'half': ls.append(paint(b.sleeves(74), R(sc, hi=lighten(sc, .3)), hi_band=1, sh_band=1))
        if o.get('cuff_c') and sleeve in ('long', 'half'): ls.append(paint(b.arms(o.get('sleeve_end', 82) - 3, o.get('sleeve_end', 82)), R(o['cuff_c']), hi_band=1, sh_band=1))
        if glove: ls.append(paint(b.arms(77, 92) & (Y >= 78), R(glove, hi=lighten(glove, .3)), hi_band=1, sh_band=1))
        if collar: ls.append(paint(b.M & (Y >= 56) & (Y <= 60) & (np.abs(X - 63) > 3 if o.get('collar_open', True) else (np.abs(X - 63) > -1)) & b.torso_poly, R(collar, hi=lighten(collar, .3)), hi_band=1, sh_band=1))
        if trim and kind in ('jacket', 'open', 'coat', 'dress', 'shirt'):
            a = blank(); px(a, hexc(trim), [(x, y) for y in range(60, 82) for x in (61, 64)] if kind in ('jacket', 'coat') else [])
            ls.append(Image.fromarray(a))
        if o.get('stripe'):           # horizontal stripe across chest (c, y0)
            c_, y0_ = o['stripe']; ls.append(paint(b.T(y0_, y0_ + 2), R(c_), hi_band=1, sh_band=1, strength=.4))
        if belt: ls.append(paint(b.T(79 if not fem else 78, 82 if not fem else 81), R(belt, hi=lighten(belt, .3)), hi_band=1, sh_band=1, strength=.5))
        if o.get('buckle'): a = blank(); px(a, hexc(o['buckle']), rect(61, 79, 64, 81)); ls.append(Image.fromarray(a))
        if o.get('emblem'):           # (color, shape) tiny chest emblem
            c_, sh = o['emblem']; a = blank(); cx = 63 if sh != 'side' else 68; cy = 67
            pts = {'dot': [(cx, cy), (cx + 1, cy), (cx, cy + 1), (cx + 1, cy + 1)], 'cross': [(cx, cy - 1), (cx, cy), (cx, cy + 1), (cx - 1, cy), (cx + 1, cy), (cx, cy + 2)],
                   'star': [(cx, cy - 2), (cx - 1, cy - 1), (cx + 1, cy - 1), (cx - 2, cy), (cx + 2, cy), (cx, cy), (cx - 1, cy + 1), (cx + 1, cy + 1), (cx - 2, cy + 2), (cx + 2, cy + 2)],
                   'diamond': [(cx, cy - 2), (cx - 1, cy - 1), (cx + 1, cy - 1), (cx - 2, cy), (cx + 2, cy), (cx - 1, cy + 1), (cx + 1, cy + 1), (cx, cy + 2)],
                   'side': [(cx, cy), (cx + 1, cy), (cx, cy + 1), (cx + 1, cy + 1), (cx, cy + 2), (cx + 1, cy + 2)], 'bar': hl(cx - 3, cx + 3, cy), 'ring': [(cx - 1, cy - 1), (cx, cy - 1), (cx + 1, cy - 1), (cx - 1, cy), (cx + 1, cy), (cx - 1, cy + 1), (cx, cy + 1), (cx + 1, cy + 1)]}[sh]
            px(a, hexc(c_), pts); ls.append(Image.fromarray(a))
        if o.get('scar_chest'):       # canon bare-chest scar (X)
            a = blank(); px(a, hexc('#a94a62'), [(61, 66), (62, 67), (63, 68), (64, 69), (65, 70), (65, 66), (64, 67), (62, 69), (61, 70)]); ls.append(Image.fromarray(a))
        return over(*ls)
    return f

# ============================================================ BODY ACCESSORIES (front, not lifted)
BA = {}
def ba(name):
    def d(f): BA[name] = f; return f
    return d
@ba('scarf')           # (color, tail=True)
def _(b, c='#d04a58', tail=True):
    L = [paint((ell(63, 55, 16, 4.2) | ell(63, 57, 13, 3)) & (Y >= 52) & (Y <= 60), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=1)]
    if tail: L.append(paint(S_((70, 58), (76, 68), (72, 82), 7, 5) | S_((68, 58), (66, 70), (69, 84), 6, 4), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=1))
    return over(*L)
@ba('collar_fur')
def _(b, c='#f0ece4'): return paint((ell(63, 56, 19, 5) | ell(63, 58, 21, 3.5)) & (Y >= 52) & (Y <= 62) & ~ell(63, 52, 8, 3), R(c, hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1)
@ba('pauldron')        # both shoulders (metal)
def _(b, c='#c0c8d8', trim=None):
    m = ell(47, 57, 6.5, 5) | ell(78, 57, 6.5, 5); L = [paint(m, R(c, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1)]
    if trim: a = blank(); px(a, hexc(trim), hl(42, 52, 59) + hl(73, 83, 59)); L.append(Image.fromarray(a))
    return over(*L)
@ba('shoulder_fur')
def _(b, c='#f0ece4'): return paint(ell(46, 57, 7, 5) | ell(79, 57, 7, 5), R(c, hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1)
@ba('bracer')          # forearm armour/wristbands
def _(b, c='#8a5a2a', y0=74, y1=82): return paint(b.arms(y0, y1) & (Y >= y0), R(c, hi=lighten(c, .3)), hi_band=1, sh_band=1)
@ba('gauntlet')
def _(b, c='#c0c8d8'): return paint(b.arms(72, 90) & (Y >= 72), R(c, hi='#ffffff', outline='#3a4258'), hi_band=1, sh_band=1)
@ba('pendant')
def _(b, c='#f0c850', gem=None):
    a = blank(); px(a, hexc(c), [(59, 55), (60, 56), (61, 57), (62, 58), (66, 55), (65, 56), (64, 57), (63, 58)] + [(62, 59), (63, 59), (62, 60), (63, 60)])
    if gem: px(a, hexc(gem), [(62, 61), (63, 61)])
    return Image.fromarray(a)
@ba('tie')             # necktie
def _(b, c='#c0303a'):
    a = blank(); px(a, hexc(c), rect(62, 58, 63, 59) + rect(62, 60, 63, 70) + rect(61, 71, 64, 73)); return Image.fromarray(a)
@ba('bow_chest')
def _(b, c='#e04a78'): return paint(poly((63, 60), (70, 56), (70, 64)) | poly((63, 60), (56, 56), (56, 64)) | ell(63, 60, 2, 2), R(c), hi_band=1, sh_band=1)
@ba('sword_hip')       # sheathed sword(s) at left hip (n swords)
def _(b, c='#2a2438', hilt='#d0b060', n=1):
    L = []
    for i in range(n):
        o_ = i * 3; sheath = poly((51 + o_, 80), (53 + o_, 79), (44 + o_ - 6, 100), (42 + o_ - 6, 100)); hb = poly((52 + o_, 79), (56 + o_, 76), (57 + o_, 78), (53 + o_, 81))
        L += [paint(sheath, R(c, outline=darken(c, .6)), hi_band=1, sh_band=1, strength=.5), paint(hb, R(hilt), hi_band=1, sh_band=1)]
    return over(*L)
@ba('sword_back')      # hilt over the shoulder
def _(b, c='#c8ccd8', hilt='#2a2438'):
    return over(paint(poly((78, 60), (82, 60), (74, 46), (72, 48)) | ell(74, 46, 2.6, 2.6), R(hilt), hi_band=1, sh_band=1), paint(poly((75, 49), (77, 49), (75, 40), (73, 41)), R(c, hi='#ffffff'), hi_band=1, sh_band=1))
@ba('belt_pouch')
def _(b, c='#8a5a2a'): return paint(rect_m(70, 80, 75, 86), R(c), hi_band=1, sh_band=1)
def rect_m(x0, y0, x1, y1): return (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
@ba('bandolier')
def _(b, c='#7a4a2a'): return paint(poly((52, 58), (58, 58), (74, 84), (68, 84)) & b.tm, R(c), hi_band=1, sh_band=1, strength=.6)
@ba('obi_bow')
def _(b, c='#f0c850'): return paint(poly((74, 76), (84, 72), (84, 84), (74, 82)) , R(c), hi_band=1, sh_band=1)
@ba('wing_back')       # small wings behind (drawn on cape layer)
def _(b, c='#f4f0e8'): return paint(poly((48, 56), (28, 44), (30, 70), (46, 72)) | mirror(poly((48, 56), (28, 44), (30, 70), (46, 72))), R(c, hi='#ffffff', outline='#8a8a9a'), hi_band=1, sh_band=1)
@ba('tail')            # animal tail at the back-right
def _(b, c='#f08a2c'): return paint(S_((72, 88), (92, 86), (94, 66), 6, 3), R(c), hi_band=1, sh_band=1)
@ba('gem_chest')
def _(b, c='#e04a78'): return paint(ell(63, 68, 2.4, 2.4), R(c, hi='#ffffff'), hi_band=1, sh_band=1)
@ba('hand_chain')      # Kurapika-style chain on wrist
def _(b, c='#d8d0a8'):
    a = blank(); px(a, hexc(c), [(38, 82), (37, 84), (38, 86), (37, 88), (38, 90), (88, 82), (87, 84), (88, 86), (87, 88), (88, 90)]); return Image.fromarray(a)
@ba('knee_wrap')
def _(b, c='#f0ece4'): return paint(b.legs(100, 104), R(c), hi_band=1, sh_band=1, strength=.5)
@ba('stole')           # long stole over shoulders
def _(b, c='#f0ece4'): return paint(poly((46, 56), (54, 56), (56, 86), (48, 86)) | mirror(poly((46, 56), (54, 56), (56, 86), (48, 86))), R(c, hi='#ffffff', outline='#7a7a8a'), hi_band=1, sh_band=1)
CAPE_ONLY = {'cape', 'wing_back', 'tail'}
def cape_fn(c, trim=None, kind='cape'):
    def f(b):
        m = poly((46, 55), (79, 55), (92, 100), (34, 100)) if kind == 'cape' else poly((46, 55), (79, 55), (84, 84), (41, 84)); r = R(c, hi=lighten(c, .3))
        L = [paint(m, r, hi_band=1, sh_band=2)]
        if trim: L.append(paint(m & (Y >= 97 if kind == 'cape' else Y >= 81), R(trim), hi_band=1, sh_band=1, strength=.5))
        return over(*L)
    return f

# ============================================================ ASSEMBLE a hero dict
def make_hero(h):
    """h: spec dict -> engine hero dict (front view)."""
    sex = h['sex']; hairc = h.get('hair', '#3a3250'); fr, bk = hair_pair(h.get('style', 'short'), hairc, h.get('hair2'), h.get('hair2_mode'), h.get('hair_hi'))
    hd = dict(name=h['name'], sex=sex, skin=h.get('skin'), eyes=dict(style=h.get('eye', 'big'), iris=h.get('iris', '#2a1e34'), shade=darken(h.get('iris', '#2a1e34'), .3), glow=h.get('glow', lighten(h.get('iris', '#7a5ae0'), .4))),
              brow=h.get('brow', darken(hairc, .5) if sum(hexc(hairc)[:3]) > 520 else (darken(hairc, .2) if sum(hexc(hairc)[:3]) > 250 else hairc)), brow_thick=h.get('brow_thick', 1))
    if h.get('hair2') and h.get('hair2_mode') == 'streak': hd['brow'] = hairc
    ex = {}; ex.update(MOODS.get(h.get('mood', 'cheer'), {})); ex.update(h.get('expr_over', {})); hd['expr_over'] = ex
    cheek = []
    for m_ in h.get('marks', []): cheek += MARKS[m_] if isinstance(m_, str) else m_
    hd['cheek'] = cheek
    hd['outfit'] = outfit_fn(h['outfit'])
    if h.get('style', 'short') != 'bald':
        hd['hair_front'] = fr
        if bk(Body.__new__(Body)) if False else True: hd['hair_back'] = lambda b: bk(b)
    gear = h.get('gear', []); acc = h.get('acc', [])
    def gearf(b):
        ims = [HG[g[0]](b, *g[1:]) for g in gear]; return over(*ims) if ims else None
    if gear: hd['headgear'] = gearf
    body_acc = [a for a in acc if a[0] in BA and a[0] not in CAPE_ONLY]
    if body_acc: hd['bodyacc'] = lambda b: over(*[BA[a[0]](b, *a[1:]) for a in body_acc])
    capes = [a for a in acc if a[0] == 'cape']
    backs = [BA[a[0]] for a in acc if a[0] in ('wing_back', 'tail')]
    if capes or backs:
        def cf(b):
            ims = [cape_fn(*c[1:])(b) for c in capes] + [BA[a[0]](b, *a[1:]) for a in acc if a[0] in ('wing_back', 'tail')]
            return over(*ims)
        hd['cape'] = cf
    return hd
