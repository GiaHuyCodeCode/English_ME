"""Form upgrades I..IV: each tier changes weapon (size, colour, glow), accessories and hair colour. Game forms: Thức tỉnh / Bùng phát / Giác ngộ / Tối thượng."""
import json, copy
from gen2 import *
COL = json.load(open('roster_colors.json'))
TIER_NAMES = {1: 'Thức tỉnh', 2: 'Bùng phát', 3: 'Giác ngộ', 4: 'Tối thượng'}
LONG = ('long', 'bob', 'twin', 'braid', 'mane', 'ponytail', 'bald')
# iconic canon forms (hair / outfit / weapon changes on top of the generic rules). tier -> overrides
X = {
 'sun_saiyan': {3: dict(hair='#ffe34a', hair_hi='#fff8b0', aura='#ffd84a'), 4: dict(hair='#58c8ff', hair_hi='#c0f0ff', aura='#58c8ff', style='wild')},
 'ki_master': {3: dict(hair='#ffe34a', hair_hi='#fff8b0', aura='#ffd84a'), 4: dict(hair='#58a8ff', hair_hi='#c0e0ff', aura='#58a8ff')},
 'rubber_captain': {3: dict(aura='#ff6a5a'), 4: dict(hair='#f4f4ff', hair_hi='#ffffff', aura='#f4f4ff', cape=('#f4f4ff', '#c8d8ff', 'cape'))},
 'nine_tails': {3: dict(aura='#ff9a3a', cape=('#f08a2c', '#ffd070', 'short')), 4: dict(hair='#ffd85a', hair_hi='#fff4b0', aura='#ffd070', cape=('#ffb83a', '#fff0a0', 'cape'))},
 'levelling_farmer': {4: dict(hair='#e8e8f0', hair_hi='#ffffff', style='mane', aura='#c8d8ff')},
 'godspeed_kid': {3: dict(hair='#f0f0ff', hair2='#7ae0ff', hair2_mode='tips', aura='#7ae0ff'), 4: dict(hair='#f8f8ff', hair2='#7ae0ff', hair2_mode='tips', aura='#7ae0ff', iris='#7ae0ff')},
 'thunder_ronin': {4: dict(hair='#fff06a', hair2='#ffffff', hair2_mode='tips', aura='#fff06a')},
 'flame_pillar': {4: dict(hair='#ff7a2a', hair2='#ffd84a', hair2_mode='tips', aura='#ff7a2a')},
 'fire_fairy': {4: dict(hair='#ff8aa0', hair2='#ffb84a', hair2_mode='tips', aura='#ff7a2a')},
 'solo_monarch': {4: dict(aura='#8a5ae0', cape=('#2a1a5a', '#8a5ae0', 'cape'))},
 'infinity_sorcerer': {4: dict(aura='#7ad8ff', iris='#a8f0ff')},
 'shadow_atomic': {4: dict(aura='#6a5ae0', cape=('#1c1c24', '#6a5ae0', 'cape'))},
 'soul_swordsman': {4: dict(aura='#ff4a4a', outfit=dict(kind='coat', main='#1c1c24', hem='#f4f0ea', trim='#d03a3a'))},
 'frost_flame': {4: dict(aura='#7ad8ff', hair2='#ff7a2a', hair2_mode='split')},
 'storm_avenger': {4: dict(aura='#8a5aff', hair='#1c1c28', hair2='#8a5aff', hair2_mode='tips')},
 'hero_academy': {3: dict(aura='#4aff8a'), 4: dict(aura='#4aff8a', hair2='#4aff8a', hair2_mode='tips')},
 'blast_hero': {4: dict(aura='#ff9a3a')},
 'spiral_ninja': {4: dict(aura='#ffd84a', cape=('#f4f0ea', '#ffd84a', 'cape'))},
 'moon_sailor': {4: dict(hair='#fff4c0', aura='#ffe27a')},
 'steel_alchemist': {4: dict(aura='#ffd84a')},
 'pegasus_knight': {4: dict(aura='#ffe27a', outfit=dict(kind='armor', main='#f0d878', trim='#fff4c0', pants='#f0d878', boot='#fff4c0', glove='#fff4c0'))},
}
def lighten_(c, k): return lighten(c, k)
def generic_spec(h, t):
    if t <= 1: return h
    h = copy.deepcopy(h); c = COL.get(h['id'], {}); A = c.get('p', '#7a5ae0'); S = c.get('s', '#f0c850'); o = h['outfit']
    h['aura'] = A; has = lambda n: any(a[0] == n for a in h.get('acc', [])); acc = h.setdefault('acc', []); gear = h.setdefault('gear', [])
    h['wscale'] = {2: 1.1, 3: 1.2, 4: 1.32}[t]; h['tier'] = t
    if t >= 2:
        h['hair_hi'] = lighten(h.get('hair', '#3a3250'), .45); o['trim'] = o.get('trim') or S
        if not (has('bracer') or has('gauntlet')): acc.append(('bracer', S, 72, 84))
        h['blade'] = None
    if t >= 3:
        h['wglow'] = (A, 1)
        if h.get('style') not in LONG and not h.get('hair2'): h['hair2'], h['hair2_mode'] = A, 'tips'
        elif not h.get('hair2'): h['hair2'], h['hair2_mode'] = A, 'lower'
        if not has('pauldron') and o.get('kind') != 'armor': acc.append(('pauldron', S))
        if not has('cape'): acc.append(('cape', A, S, 'short'))
        h['glow'] = lighten(A, .4)
    if t >= 4:
        h['wglow'] = (lighten(A, .35), 2)
        h['hair'] = lighten(h.get('hair', '#3a3250'), .0) if h.get('hair2') else h.get('hair')
        if not any(g[0] == 'halo' for g in gear): gear.append(('halo', lighten(S, .35)))
        acc[:] = [a if a[0] != 'cape' else ('cape', a[1], '#f0d060') for a in acc]
        if not has('shoulder_fur') and not has('pauldron'): acc.append(('pauldron', '#f0d060'))
        h['hair_hi'] = lighten(A, .6)
    # tier-specific canon overrides (tiers cascade upward: a T4 override also applies on T3 only if given there)
    for tt in range(2, t + 1):
        ov = X.get(h['id'], {}).get(tt)
        if not ov: continue
        for k, v in ov.items():
            if k == 'outfit': o.update(v)
            elif k == 'cape': acc[:] = [a for a in acc if a[0] != 'cape'] + [('cape', *v)]
            else: h[k] = v
    if h.get('aura'): h['wglow'] = (lighten(h['aura'], .3 if t == 4 else 0), 2 if t == 4 else 1) if t >= 3 else None
    return h

import forms_d
FORMS = forms_d.F
def _rep(lst, items):
    for it in items:
        lst[:] = [a for a in lst if a[0] != it[0]] + [it]
def tier_spec(h, t):
    if t <= 1 or h['id'] not in FORMS: return h if t <= 1 else generic_spec(h, t)
    h = copy.deepcopy(h); c = COL.get(h['id'], {}); h['tier'] = t
    h['aura'] = c.get('p', '#7a5ae0'); h['wscale'] = {2: 1.15, 3: 1.25, 4: 1.35}[t]
    h.setdefault('acc', []); h.setdefault('gear', [])
    for tt in range(2, t + 1):
        ov = FORMS[h['id']][tt - 1][2]
        for k, v in ov.items():
            if v is None: continue
            if k == 'o': h['outfit'].update(v)
            elif k == 'acc': _rep(h['acc'], v)
            elif k == 'gear': _rep(h['gear'], v)
            elif k == 'acc_rm': h['acc'] = [a for a in h['acc'] if a[0] not in v]
            elif k == 'gear_rm': h['gear'] = [g for g in h['gear'] if g[0] not in v]
            else: h[k] = v
    if t == 2 and not h.get('baura'): h['baura'] = (h['aura'], 3)
    if t >= 3 and not h.get('wglow'): h['wglow'] = (h['aura'], 1)
    if t == 2: h['wglow'] = h.get('wglow') if 'wglow' in FORMS[h['id']][1][2] else None
    if h.get('wglow') and t == 4 and h['wglow'][1] < 2: h['wglow'] = (h['wglow'][0], 2)
    h['form_name'] = FORMS[h['id']][t - 1][0]; h['form_move'] = FORMS[h['id']][t - 1][1]
    return h

# ---- canon alignment: the game's HERO_ARCS (names, hair / coat / aura colours, parts) are the truth; our own designs keep weapon + accessory choices
ARCS = json.load(open('arcs.json'))
_dark = lambda c: c if sum(int(c[i:i+2], 16) for i in (1, 3, 5)) < 170 else darken(c, .55)
_prev = tier_spec
def tier_spec(h, t):
    h = _prev(h, t)
    if t <= 1 or h['id'] not in ARCS: return h
    h = copy.deepcopy(h); st = ARCS[h['id']]['stars'][t - 2]; A = st['aura']; parts = st['parts']
    h['aura'] = A; h['arc_theme'] = ARCS[h['id']]['theme']; h['hair'] = st['hair']; h['hair_hi'] = lighten(A, .55)
    if st['hairStyle'] and h.get('style') not in ('bald',): h['style'] = st['hairStyle']
    o = h['outfit']; o['trim'] = A
    if o.get('kind') not in ('open',): o['main'] = st['coat']
    if o.get('kind') in ('armor',): o['pants'] = o.get('pants') if t < 4 else st['coat']
    steam = 'steam' in parts
    h['baura'] = (A, {2: 3, 3: 4, 4: 5}[t] + (1 if steam else 0)) if (t >= 3 or steam or h.get('baura')) else h.get('baura') or (A, 3)
    if t == 2: h['baura'] = (A, 3 + (1 if steam else 0))
    if h.get('wglow'): h['wglow'] = (A if t < 4 else lighten(A, .35), 2 if t == 4 else 1)
    if h.get('wfx'): h['wfx'] = (h['wfx'][0], lighten(A, .25))
    if h.get('blade') and sum(int(h['blade'][i:i+2], 16) for i in (1, 3, 5)) > 250: h['blade'] = lighten(A, .55 if t < 4 else .8)
    for k in ('acc',):
        out = []
        for a in h.get(k, []):
            if a[0] == 'cape': a = ('cape', _dark(st['coat']) if t < 4 else lighten(st['coat'], .1), A, a[3] if len(a) > 3 else 'cape')
            elif a[0] in ('pauldron',): a = ('pauldron', a[1] if len(a) > 1 else '#c0c8d8', A)
            elif a[0] == 'wing_back': a = ('wing_back', lighten(A, .6))
            out.append(a)
        h[k] = out
    g = [x for x in h.get('gear', []) if x[0] != 'halo']
    if 'halo' in parts: g.append(('halo', lighten(A, .35)))
    if 'shadowArmy' in parts and not any(a[0] == 'cape' for a in h['acc']): h['acc'].append(('cape', _dark(st['coat']), A, 'cape'))
    if 'hairFlame' in parts and h.get('style') != 'bald': h['hair2'], h['hair2_mode'] = A, 'tips'
    if 'orbs' in parts and not any(a[0] == 'pendant' for a in h['acc']): h['acc'].append(('pendant', A, lighten(A, .6)))
    h['gear'] = g; h['form_name'] = st['name']; h['form_move'] = st['ulti']
    return h
