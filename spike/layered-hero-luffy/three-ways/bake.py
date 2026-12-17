import numpy as np, glob
from PIL import Image
O = 'out/'
CW, CH, HERO_H, BASE_Y = 160, 128, 116, 122

def premult_resize(img, size):
    a = np.array(img).astype(np.float32); al = a[..., 3:4] / 255.0
    pm = np.concatenate([a[..., :3] * al, a[..., 3:4]], axis=2)
    pm_img = Image.fromarray(pm.astype(np.float32), mode='F') if False else None
    chans = [Image.fromarray(pm[..., i]).resize(size, Image.BOX) for i in range(4)]
    r = np.stack([np.array(c) for c in chans], axis=2)
    alpha = r[..., 3:4] / 255.0
    rgb = np.where(alpha > 1e-3, r[..., :3] / np.maximum(alpha, 1e-3), 0)
    return rgb, alpha[..., 0]

def union_bbox(imgs):
    bbs = [im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox() for im in imgs]
    return (min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs))

def kmeans(px, k=18, it=12):
    px = px.astype(np.float32); idx = np.linspace(0, len(px) - 1, k).astype(int)
    order = np.argsort(px.sum(axis=1)); cen = px[order[idx]]
    for _ in range(it):
        d = ((px[:, None, :] - cen[None]) ** 2).sum(axis=2); lab = d.argmin(axis=1)
        for j in range(k):
            m = lab == j
            if m.any(): cen[j] = px[m].mean(axis=0)
    return cen

def bake_set(frames, k=18):
    """frames: list of RGBA PIL images drawn with the same camera. Returns list of 160x128 RGBA pixel-art images."""
    x0, y0, x1, y1 = union_bbox(frames); s = HERO_H / (y1 - y0); w = int(round((x1 - x0) * s)); h = HERO_H
    assert w <= CW, (w, CW)
    cooked = []
    for im in frames:
        rgb, al = premult_resize(im.crop((x0, y0, x1, y1)), (w, h))
        cooked.append((rgb, al > 0.5))
    pool = np.concatenate([rgb[m] for rgb, m in cooked])
    sub = pool[np.random.RandomState(1).choice(len(pool), min(len(pool), 40000), replace=False)]
    cen = kmeans(sub, k)
    out = []
    for rgb, m in cooked:
        d = ((rgb[..., None, :] - cen[None, None]) ** 2).sum(axis=3); q = cen[d.argmin(axis=2)]
        rgba = np.zeros((h, w, 4), np.uint8); rgba[..., :3] = q.clip(0, 255).astype(np.uint8); rgba[..., 3] = np.where(m, 255, 0)
        canvas = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); canvas.alpha_composite(Image.fromarray(rgba), ((CW - w) // 2, BASE_Y - h))
        a = np.array(canvas); m2 = a[..., 3] > 0
        grow = np.zeros_like(m2); grow[1:] |= m2[:-1]; grow[:-1] |= m2[1:]; grow[:, 1:] |= m2[:, :-1]; grow[:, :-1] |= m2[:, 1:]
        ring = grow & ~m2; a[ring] = (58, 36, 36, 255)
        out.append(Image.fromarray(a))
    return out, cen

if __name__ == '__main__':
    for tag, names in [('A', ['idle', 'attack', 'hit']), ('B', ['idle', 'attack', 'hit'])]:
        frames = [Image.open(f'{O}{tag}-{n}.png').convert('RGBA') for n in names]
        baked, cen = bake_set(frames)
        for n, im in zip(names, baked): im.save(f'{O}{tag}px-{n}.png')
        print(tag, 'palette', len(cen))
    # GIF frames for A, same camera/palette
    fr = sorted(glob.glob(O + 'A-f*.png')); frames = [Image.open(f).convert('RGBA') for f in fr]
    baked, _ = bake_set(frames); 
    for i, im in enumerate(baked): im.save(f'{O}Apx-f{i:03d}.png')
    print('A frames', len(baked))
