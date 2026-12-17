"""Cuts base-male.png (462x975) into 6 articulated pieces. Throwaway spike script."""
import json
from PIL import Image, ImageDraw
import numpy as np

W, H = 462, 975
SS = 4  # supersampling for clean polygon edges
base = Image.open('base-male.png').convert('RGBA')
mx = lambda pts: [(W - x, y) for x, y in pts]

# Polygons in base-male.png coordinates. Arms sit BEHIND the torso, so they carry ~20px of overlap under it.
POLY = {
    'head': [(-5, -5), (W + 5, -5), (W + 5, 410), (-5, 410)],
    'armL': [(-5, 412), (170, 412), (170, 505), (163, 512), (150, 540), (100, 622), (-5, 622)],
    'torso': [(165, 392), (W - 165, 392), (W - 165, 512), (W - 152, 512), (W - 146, 580), (W - 140, 634),
              (140, 634), (146, 580), (152, 512), (165, 512)],
    'legL': [(128, 604), (233, 604), (233, 981), (60, 981), (60, 640), (128, 624)],
}
POLY['armR'] = mx(POLY['armL'])
SHOULDER_R = 46  # the arm ends in a round ball joint around the shoulder pivot (hidden under the torso at rest)
POLY['legR'] = mx(POLY['legL'])
# the torso hugs the leg tops: widen so the pelvis outline is whole
PIVOT = {  # joint centres, base coordinates
    'head': (232, 412), 'armL': (178, 470), 'armR': (W - 178, 470),
    'legL': (186, 625), 'legR': (W - 186, 625), 'torso': (232, 640),
}

def mask_for(poly, disc=None):
    m = Image.new('L', (W * SS, H * SS), 0)
    d = ImageDraw.Draw(m)
    d.polygon([(x * SS, y * SS) for x, y in poly], fill=255)
    if disc:
        cx, cy = disc
        d.ellipse([(cx - SHOULDER_R) * SS, (cy - SHOULDER_R) * SS, (cx + SHOULDER_R) * SS, (cy + SHOULDER_R) * SS], fill=255)
    return m.resize((W, H), Image.LANCZOS)

meta = {}
recomposed = Image.new('RGBA', (W, H), (0, 0, 0, 0))
order = ['armL', 'armR', 'legL', 'legR', 'torso', 'head']
for name in order:
    m = mask_for(POLY[name], PIVOT[name] if name.startswith('arm') else None)
    a = np.array(base.getchannel('A')).astype(np.float32) * (np.array(m).astype(np.float32) / 255)
    piece = base.copy(); piece.putalpha(Image.fromarray(a.astype(np.uint8)))
    bb = piece.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    crop = piece.crop(bb)
    crop.save(f'parts/{name}.png')
    meta[name] = {'x': bb[0], 'y': bb[1], 'w': crop.size[0], 'h': crop.size[1], 'pivot': PIVOT[name]}
    recomposed.alpha_composite(piece)
json.dump({'size': [W, H], 'parts': meta}, open('parts/parts.json', 'w'), indent=1)

# sanity: the stack must reproduce the original picture
o = np.array(base).astype(int); r = np.array(recomposed).astype(int)
diff = np.abs(o - r).max(axis=2)
print('pixels differing by >24:', int((diff > 24).sum()), 'of', int((o[:, :, 3] > 20).sum()), 'opaque')
bg = Image.new('RGBA', (W, H), (255, 255, 255, 255)); bg.alpha_composite(recomposed); bg.save('/tmp/claude-0/s/616729417860/scratchpad/recomposed.png')
d = Image.fromarray(((diff > 24) * 255).astype(np.uint8)); d.save('/tmp/claude-0/s/616729417860/scratchpad/diff.png')
for k, v in meta.items(): print(k, v)
