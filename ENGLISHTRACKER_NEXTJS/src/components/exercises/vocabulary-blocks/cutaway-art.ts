// The stills a cut-away shows, drawn once into small canvases and then only moved with transform/opacity. The keys and
// the delay are pure (tested); the drawing needs a canvas and runs in idle time before the first cut-away.
import { getPixelStyle } from '../../../lib/pixel-style';
import { chibiFrontFor } from '../../../lib/sprite-sheet-loader';
import { drawHeroCombatSprite, type HeroCombatForm } from '../../../lib/pixel-sprites';
import { getHeroRigPoints } from '../../../lib/hero-chibi';
import { drawHero3DFaceToCanvas, warmHero3DUltiFrames } from '../../../lib/hero-3d/registry';
import { WARRIOR_WEAPON } from '../../../lib/warrior-weapons';
import { getBattleTuning } from './battle-tuning';
import type { WarriorArchetypeId } from './combat-engine';
import { drawBattleBoss } from './boss-art';
import type { BossArchetypeId } from './boss-stages';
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

const HEAD_W = 36;
const HEAD_H = 28;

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
 * them (the glowing sprite differs from the plain one exactly at the eye pixels). Closed, a lid of the skin around
 * them covers those pixels and a dark lash line sits on their lower row; open, the eyes are the glowing ones.
 */
function drawHero(ctx: CutawayArtContext, glow: boolean): HTMLCanvasElement {
  if (getBattleTuning().heroArtStyle === 'roblox3d' && ctx.warriorId) {
    const c3 = document.createElement('canvas');
    c3.width = 256;
    c3.height = 192;
    const g3 = c3.getContext('2d');
    if (g3 && drawHero3DFaceToCanvas(g3, { warriorId: ctx.warriorId, form: ctx.form, glow })) return c3;
  }
  // New pixel style: the hero faces the camera, eyes shut and then open in anger (the glow comes from the layer's CSS).
  if (getBattleTuning().heroArtStyle !== 'roblox3d' && getPixelStyle() === 'new' && ctx.warriorId) {
    const front = chibiFrontFor(ctx.warriorId, ctx.form);
    if (front) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 96;
    const g = c.getContext('2d');
    if (g) { g.imageSmoothingEnabled = false; g.drawImage(glow ? front.open : front.closed, 0, 0); }
    return c;
    }
  }
  const out = document.createElement('canvas');
  out.width = HEAD_W;
  out.height = HEAD_H;
  const og = out.getContext('2d');
  const plain = spriteOf(ctx, false);
  const lit = spriteOf(ctx, true);
  if (!og || !plain || !lit) return out;
  const eyes: number[] = [];
  for (let i = 0; i < 64 * 48; i++) {
    const o = i * 4;
    if (plain.data[o + 3] > 0 && (plain.data[o] !== lit.data[o] || plain.data[o + 1] !== lit.data[o + 1] || plain.data[o + 2] !== lit.data[o + 2])) eyes.push(i);
  }
  const base = glow ? lit : plain;
  if (!glow && eyes.length) {
    const eyeSet = new Set(eyes);
    const skinAt = (x: number, y: number): [number, number, number] | null => {
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0], [0, -2], [0, 2]]) {
        const k = (y + dy) * 64 + (x + dx);
        if (x + dx < 0 || x + dx > 63 || y + dy < 0 || y + dy > 47 || eyeSet.has(k)) continue;
        const o = k * 4;
        if (base.data[o + 3] > 0) return [base.data[o], base.data[o + 1], base.data[o + 2]];
      }
      return null;
    };
    const maxY = Math.max(...eyes.map((i) => Math.floor(i / 64)));
    for (const i of eyes) {
      const x = i % 64;
      const y = Math.floor(i / 64);
      const o = i * 4;
      const lid = y === maxY ? [24, 16, 30] : skinAt(x, y);
      if (lid) { base.data[o] = lid[0]; base.data[o + 1] = lid[1]; base.data[o + 2] = lid[2]; base.data[o + 3] = 255; }
    }
  }
  const full = document.createElement('canvas');
  full.width = 64;
  full.height = 48;
  full.getContext('2d')?.putImageData(base, 0, 0);
  const cx = eyes.length ? Math.round(eyes.reduce((sum, i) => sum + (i % 64), 0) / eyes.length) : 22;
  const cy = eyes.length ? Math.round(eyes.reduce((sum, i) => sum + Math.floor(i / 64), 0) / eyes.length) : 14;
  og.imageSmoothingEnabled = false;
  og.drawImage(full, Math.max(0, Math.min(64 - HEAD_W, cx - HEAD_W / 2)), Math.max(0, Math.min(48 - HEAD_H, cy - 11)), HEAD_W, HEAD_H, 0, 0, HEAD_W, HEAD_H);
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
  const style = getBattleTuning().heroArtStyle;
  if (style === 'roblox3d' && ctx.warriorId) {
    warmHero3DUltiFrames(ctx.warriorId, ctx.form, 'finisher');
  }
  const tag = `${style}:${ctx.warriorId ?? '-'}:${ctx.form}`;
  for (const key of cutawayArtKeys(script)) {
    const cacheKey = `${tag}|${key}`;
    let bmp = cache.get(cacheKey);
    if (!bmp) {
      if (key.startsWith('sunwheel:')) bmp = drawSunwheel(key.slice(9));
      else if (key.startsWith('boss:')) bmp = drawBoss(key.slice(5));
      else if (key.startsWith('hero:')) bmp = drawHero(ctx, key === 'hero:glow');
      else bmp = drawProp(ctx);
      // A side-view stand-in (front art still loading) is not kept, so the next cut-away gets the front-facing one.
      if (!(key.startsWith('hero:') && getPixelStyle() === 'new' && ctx.warriorId && !chibiFrontFor(ctx.warriorId, ctx.form))) cache.set(cacheKey, bmp);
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
