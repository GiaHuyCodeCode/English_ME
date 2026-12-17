from engine import *
from PIL import ImageFont
def bgfx(w, h):
    y = np.linspace(0, 1, h)[:, None, None]; base = np.array([30, 24, 46]) * (1 - y) + np.array([14, 11, 24]) * y
    return Image.fromarray(np.repeat(base, w, 1).astype(np.uint8)).convert('RGBA')
def up(img, z): return img.resize((img.width * z, img.height * z), Image.NEAREST)
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()
