// The stills a cut-away shows, drawn once into small canvases and then only moved with transform/opacity. The keys and
// the delay are pure (tested); the drawing needs a canvas and runs in idle time before the first cut-away.
import { drawHeroCombatSprite, type HeroCombatForm } from '../../../lib/pixel-sprites';
import { getHeroRigPoints } from '../../../lib/hero-chibi';
import { WARRIOR_WEAPON } from '../../../lib/warrior-weapons';
import type { WarriorArchetypeId } from './combat-engine';
import { drawBattleBoss } from './boss-art';
import type { BossArchetypeId } from './boss-stages';
import { HERO_PALETTE } from './hero-palettes';
import { scriptMs, type CinematicScript, type CutawayLayer } from './cinematic-director';

/** A hidden tab stops rAF; the cut-away still has to end, so a timer this far past the script closes it. */
export const CUTAWAY_SAFETY_MS = 1200;

export const cutawayDelayMs = (script: CinematicScript): number => scriptMs(script) + CUTAWAY_SAFETY_MS;

/** The bitmap a layer needs, or null for layers drawn with CSS only. */
export function cutawayArtKey(layer: CutawayLayer): string | null {
  switch (layer.type) {
    case 'sunwheel': return `sunwheel:${layer.color}`;
    case 'prop': return `prop:${layer.weapon}`;
    case 'hero': return `hero:${layer.eyes}`;
    case 'boss': return layer.id ? `boss:${layer.id}` : null;
    default: return null;
  }
}

export function cutawayArtKeys(script: CinematicScript): string[] {
  const keys = new Set<string>();
  for (const shot of script.shots) for (const layer of shot.layers ?? []) {
    const key = cutawayArtKey(layer);
    if (key) keys.add(key);
  }
  return Array.from(keys);
}

export interface CutawayArtContext {
  warriorId?: WarriorArchetypeId | null;
  form: HeroCombatForm;
  studentName: string;
}

export type CutawayArt = Map<string, HTMLCanvasElement>;

const cache = new Map<string, HTMLCanvasElement>();

function shade(hex: string, k: number): string {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${ch(n >> 16)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
}

// A 96x96 pixel sunwheel: alternating wedges in three shades of the hero's colour, with a darker core.
function drawSunwheel(color: string): HTMLCanvasElement {
  const size = 96;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;
  const img = g.createImageData(size, size);
  const tones = [shade(color, 0.5), shade(color, 0.85), shade(color, 1.15)];
  const rgb = tones.map((t) => t.match(/\d+/g)!.map(Number));
  const rays = 16;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - size / 2 + 0.5;
    const dy = y - size / 2 + 0.5;
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx) + Math.PI;
    const wedge = Math.floor((a / (Math.PI * 2)) * rays * 2) % 2;
    const tone = r < 8 ? 0 : wedge === 0 ? 1 : (Math.floor(r / 12) % 2 ? 0 : 2);
    const o = (y * size + x) * 4;
    img.data[o] = rgb[tone][0];
    img.data[o + 1] = rgb[tone][1];
    img.data[o + 2] = rgb[tone][2];
    img.data[o + 3] = r > size / 2 ? 0 : 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

const HEAD_W = 48;
const HEAD_H = 36;

function spriteOf(ctx: CutawayArtContext, glow: boolean): ImageData | null {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 48;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  drawHeroCombatSprite(g, { studentName: ctx.studentName, form: ctx.form, pose: 'idle', warriorId: ctx.warriorId ?? undefined, frame: 0, glowEyes: glow });
  return g.getImageData(0, 0, 64, 48);
}

/**
 * The hero's face, not the whole body: a head-and-shoulders crop of the real sprite. The eyes are found by lighting
 * them (the glowing sprite differs from the plain one exactly at the eye pixels). The closed, open and glowing portraits
 * share the same crop, with individual hero colours supplying the rim light and eye accents.
 */
function drawHero(ctx: CutawayArtContext, eyeState: 'closed' | 'open' | 'glow'): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = HEAD_W;
  out.height = HEAD_H;
  const og = out.getContext('2d');
  const plain = spriteOf(ctx, false);
  const lit = spriteOf(ctx, true);
  if (!og || !plain || !lit) return out;
  const eyePixels: number[] = [];
  for (let i = 0; i < 64 * 48; i++) {
    const o = i * 4;
    if (plain.data[o + 3] > 0 && (plain.data[o] !== lit.data[o] || plain.data[o + 1] !== lit.data[o + 1] || plain.data[o + 2] !== lit.data[o + 2])) eyePixels.push(i);
  }
  const cx = eyePixels.length ? Math.round(eyePixels.reduce((sum, i) => sum + (i % 64), 0) / eyePixels.length) : 22;
  const cy = eyePixels.length ? Math.round(eyePixels.reduce((sum, i) => sum + Math.floor(i / 64), 0) / eyePixels.length) : 21;
  const centers = [eyePixels.filter((i) => i % 64 < cx), eyePixels.filter((i) => i % 64 >= cx)]
    .map((pixels, index) => ({
      x: pixels.length ? Math.round(pixels.reduce((sum, i) => sum + (i % 64), 0) / pixels.length) : cx + (index ? 3 : -2),
      y: pixels.length ? Math.round(pixels.reduce((sum, i) => sum + Math.floor(i / 64), 0) / pixels.length) : cy,
    }));
  const base = eyeState === 'glow' ? lit : plain;
  const full = document.createElement('canvas');
  full.width = 64;
  full.height = 48;
  const fg = full.getContext('2d');
  fg?.putImageData(base, 0, 0);
  const sourceX = Math.max(0, Math.min(64 - HEAD_W, cx - HEAD_W / 2));
  const sourceY = Math.max(0, Math.min(48 - HEAD_H, cy - 14));
  og.imageSmoothingEnabled = false;
  og.drawImage(full, sourceX, sourceY, HEAD_W, HEAD_H, 0, 0, HEAD_W, HEAD_H);

  const [dark, main, hot] = HERO_PALETTE[ctx.warriorId ?? ''] ?? ['#1a1033', '#fde047', '#ffffff'];
  const eyeSet = new Set(eyePixels);
  for (const eye of centers) {
    const x = Math.max(0, Math.min(HEAD_W - 1, eye.x - sourceX));
    const y = Math.max(0, Math.min(HEAD_H - 1, eye.y - sourceY));
    const tones = new Map<string, { rgb: [number, number, number]; count: number }>();
    for (let fy = eye.y + 1; fy <= eye.y + 5; fy++) for (let fx = eye.x - 3; fx <= eye.x + 3; fx++) {
      if (fx < 0 || fx >= 64 || fy < 0 || fy >= 48 || eyeSet.has(fy * 64 + fx)) continue;
      const o = (fy * 64 + fx) * 4;
      if (plain.data[o + 3] < 128) continue;
      const rgb: [number, number, number] = [plain.data[o], plain.data[o + 1], plain.data[o + 2]];
      const key = rgb.join(',');
      const tone = tones.get(key);
      tones.set(key, { rgb, count: (tone?.count ?? 0) + 1 });
    }
    const [r, g, b] = Array.from(tones.values()).sort((a, z) => z.count - a.count)[0]?.rgb ?? [205, 155, 129];
    og.fillStyle = `rgb(${r}, ${g}, ${b})`;
    const left = Math.max(0, x - 3), top = Math.max(0, y - 2);
    og.fillRect(left, top, Math.min(HEAD_W, x + 4) - left, Math.min(HEAD_H, y + 3) - top);
    og.fillStyle = dark;
    og.fillRect(Math.max(0, x - 3), Math.max(0, y - 4), 6, 1);
    if (eyeState === 'closed') {
      og.fillStyle = dark;
      og.fillRect(Math.max(0, x - 2), y, 5, 1);
      og.fillStyle = main;
      og.fillRect(Math.max(0, x - 1), y, 2, 1);
      og.fillStyle = dark;
      og.fillRect(Math.max(0, x + 2), Math.max(0, y - 1), 1, 2);
    } else {
      og.fillStyle = dark;
      og.fillRect(Math.max(0, x - 3), Math.max(0, y - 1), 6, 4);
      og.fillStyle = eyeState === 'glow' ? hot : main;
      og.fillRect(Math.max(0, x - 2), y, 4, 2);
      og.fillStyle = dark;
      og.fillRect(x, y, 2, 2);
      og.fillStyle = '#ffffff';
      og.fillRect(x, y, 1, 1);
    }
  }
  og.save();
  og.globalCompositeOperation = 'source-atop';
  const rim = og.createLinearGradient(0, 0, HEAD_W, HEAD_H);
  rim.addColorStop(0, `${dark}55`);
  rim.addColorStop(0.55, `${main}12`);
  rim.addColorStop(1, `${hot}45`);
  og.globalAlpha = eyeState === 'glow' ? 0.5 : 0.22;
  og.fillStyle = rim;
  og.fillRect(0, 0, HEAD_W, HEAD_H);
  og.restore();
  return out;
}

// The weapon in the hero's hand: the attack pose cropped around hand and tip, so the prop is the real sprite's own pixels.
function drawProp(ctx: CutawayArtContext): HTMLCanvasElement {
  const full = document.createElement('canvas');
  full.width = 64;
  full.height = 48;
  const g = full.getContext('2d');
  const out = document.createElement('canvas');
  out.width = 32;
  out.height = 32;
  const og = out.getContext('2d');
  if (!g || !og) return out;
  const opts = { studentName: ctx.studentName, form: ctx.form, pose: 'attack' as const, warriorId: ctx.warriorId ?? undefined, frame: 0 };
  drawHeroCombatSprite(g, opts);
  const pts = getHeroRigPoints({ ...opts, studentName: undefined } as never);
  const cx = Math.round((pts.hand[0] + pts.tip[0]) / 2);
  const cy = Math.round((pts.hand[1] + pts.tip[1]) / 2);
  og.imageSmoothingEnabled = false;
  og.drawImage(full, Math.max(0, Math.min(32, cx - 16)), Math.max(0, Math.min(16, cy - 16)), 32, 32, 0, 0, 32, 32);
  return out;
}

function drawBoss(id: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 48;
  drawBattleBoss(c, id as BossArchetypeId, 'idle', 0);
  return c;
}

/** Draws what the script needs that is not cached yet. */
export function prepareCutawayArt(script: CinematicScript, ctx: CutawayArtContext): CutawayArt {
  const art: CutawayArt = new Map();
  const tag = `${ctx.warriorId ?? '-'}:${ctx.form}`;
  for (const key of cutawayArtKeys(script)) {
    const cacheKey = `${tag}|${key}`;
    let bmp = cache.get(cacheKey);
    if (!bmp) {
      if (key.startsWith('sunwheel:')) bmp = drawSunwheel(key.slice(9));
      else if (key.startsWith('boss:')) bmp = drawBoss(key.slice(5));
      else if (key.startsWith('hero:')) bmp = drawHero(ctx, key.slice(5) as 'closed' | 'open' | 'glow');
      else bmp = drawProp(ctx);
      cache.set(cacheKey, bmp);
    }
    art.set(key, bmp);
  }
  return art;
}

/** Draws the art in idle time, so the first cut-away costs the fight nothing. */
export function warmCutawayArt(script: CinematicScript, ctx: CutawayArtContext): void {
  if (typeof window === 'undefined') return;
  const run = () => { prepareCutawayArt(script, ctx); };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
  if (ric) ric(run); else setTimeout(run, 200);
}
