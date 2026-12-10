import { type BossArchetypeId, DEFAULT_BOSS_ORDER } from './boss-stages';
import { drawBossProps } from './boss-props';
import { BOSS_SPRITE_SHEETS, drawSpriteSheetFrame } from '@/lib/sprite-sheet-loader';
import type { BossActorPose, CombatActorPose } from './combat-engine';

const BACKDROP_PALETTES: Record<BossArchetypeId, readonly [string, string, string, string, string, string]> = {
  spectral_lich: ['#111629', '#1b2442', '#26345a', '#354b75', '#38bdf8', '#a5f3fc'],
  magma_demon: ['#1a0e12', '#2c1518', '#4a1d19', '#7c2d12', '#f97316', '#fde047'],
  crimson_juggernaut: ['#120e1a', '#211626', '#3b1824', '#6b1d2f', '#ef4444', '#fca5a5'],
  shadow_monarch: ['#100d22', '#1e1638', '#34215c', '#493477', '#a855f7', '#e9d5ff'],
  curse_king: ['#1b0e17', '#341522', '#56202d', '#733342', '#f43f5e', '#fda4af'],
  six_eyed_swordsman: ['#160e23', '#2d193d', '#452457', '#583874', '#c084fc', '#f0abfc'],
  ant_emperor: ['#0d1713', '#172c23', '#294234', '#385940', '#84cc16', '#d9f99d'],
  storm_dragon: ['#0b1728', '#17304b', '#245474', '#33718b', '#38bdf8', '#fde047'],
};

function resolveBossId(boss: number | BossArchetypeId): BossArchetypeId {
  if (typeof boss === 'string' && boss in BACKDROP_PALETTES) return boss;
  const idx = typeof boss === 'number' && Number.isFinite(boss)
    ? ((Math.trunc(boss) % DEFAULT_BOSS_ORDER.length) + DEFAULT_BOSS_ORDER.length) % DEFAULT_BOSS_ORDER.length
    : 0;
  return DEFAULT_BOSS_ORDER[idx];
}

export function drawBattleBackdrop(
  canvas: HTMLCanvasElement | null,
  boss: number | BossArchetypeId,
  layer: 0 | 1 | 2
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  canvas.width = 480;
  canvas.height = 78;
  ctx.imageSmoothingEnabled = false;
  const bossId = resolveBossId(boss);
  const [sky, far, middle, stone, light, glow] = BACKDROP_PALETTES[bossId];
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  ctx.clearRect(0, 0, 480, 78);

  if (layer === 0) {
    rect(sky, 0, 0, 480, 78);
    for (let x = 0; x < 480; x += 1) {
      const ridge = Math.floor(36 + 11 * Math.cos((x + 0.5) * Math.PI / 120) + 6 * Math.cos((x + 0.5) * Math.PI / 40));
      rect(far, x, ridge, 1, 78 - ridge);
    }
    for (const x of [110, 350]) {
      rect(middle, x, 18, 13, 43);
      rect(middle, x - 2, 16, 17, 4);
      rect(middle, x + 4, 9, 5, 9);
      rect(light, x + 5, 25, 2, 4);
      rect(far, x + 3, 40, 7, 21);
      if (bossId === 'crimson_juggernaut') {
        rect(middle, x - 2, 11, 4, 6);
        rect(middle, x + 11, 13, 4, 5);
        rect(glow, x + 5, 34, 2, 4);
      }
    }
    for (const x of [42, 282]) {
      rect(middle, x, 11, 14, 1);
      rect(middle, x + 4, 9, 18, 2);
      if (bossId === 'magma_demon') {
        rect(light, x + 8, 13, 2, 5);
        rect(light, x + 5, 18, 5, 2);
      }
    }
  } else if (layer === 1) {
    for (const x of [22, 67, 185, 262, 307, 425]) {
      if (bossId === 'spectral_lich') {
        rect(middle, x + 3, 37, 16, 30);
        rect(stone, x + 6, 25, 10, 42);
        rect(light, x + 9, 18, 4, 47);
        rect(glow, x + 9, 18, 2, 21);
        rect(stone, x - 1, 46, 6, 21);
      } else if (bossId === 'crimson_juggernaut') {
        rect(far, x + 2, 26, 18, 41);
        rect(middle, x + 5, 20, 12, 47);
        rect(stone, x + 5, 20, 3, 47);
        rect(light, x + 5, 33, 12, 2);
        rect(far, x + 12, 42, 5, 5);
      } else {
        rect(far, x + 7, 29, 5, 39);
        rect(middle, x - 2, 26, 23, 11);
        rect(middle, x + 2, 19, 16, 12);
        rect(stone, x + 5, 17, 8, 4);
        rect(light, x + 1, 28, 4, 2);
      }
    }
    for (const x of [94, 334]) {
      rect(far, x, 46, 40, 21);
      rect(stone, x, 43, 10, 22);
      rect(stone, x + 28, 43, 10, 22);
      rect(stone, x + 6, 37, 26, 8);
      rect(light, x + 7, 37, 9, 2);
      rect(middle, x + 12, 44, 14, 23);
      rect(glow, x + 18, 51, 2, 5);
    }
  } else {
    rect(middle, 0, 66, 480, 12);
    rect(stone, 0, 66, 480, 3);
    rect(far, 0, 75, 480, 3);
    for (let i = 0; i < 48; i += 1) {
      const x = 5 + (i * 37) % 468;
      const y = 68 + (i * 3) % 7;
      rect(i % 3 === 0 ? light : far, x, y, 2 + i % 4, 1);
    }
    for (const x of [36, 153, 276, 393]) {
      rect(light, x, 62, 1, 4);
      rect(glow, x + 9, 48, 1, 1);
      rect(glow, x + 18, 57, 1, 2);
    }
  }
}

export type BossCombatPose = BossActorPose;

/** Armor wear shown on the sprite: 1 = cracked (half HP or less), 2 = last plate, about to shatter. */
export type BossDamage = 0 | 1 | 2;

export interface BossDrawOptions {
  /** Milliseconds since the boss entered `pose`: drives the 2D acting (power-up, laugh, fall). */
  poseMs?: number;
  /** Free-running clock in ms for looping effects (crack glow, falling chips, aura flicker). */
  clockMs?: number;
  damage?: BossDamage;
  /** Second phase (half the armor gone): a smouldering aura and burning eyes. */
  enraged?: boolean;
  /** The hidden boss: the same boss as a black shadow with red eyes. */
  shadow?: boolean;
}

const OUTLINE = '#090b12';
const W = 64;
const H = 48;
/** The boss canvas: the 64x48 body stands at the bottom centre, props fill the room around it. */
export const BOSS_W = 96;
export const BOSS_H = 72;
const BOSS_X = (BOSS_W - W) / 2;
const BOSS_Y = BOSS_H - H;
const FLOOR = 45;

type Box = readonly [number, number, number, number];
type Eye = readonly [number, number, number];

/**
 * Where each boss's face and body sit on its 64x48 sprite, so the acting overlays (laughing eyes, open
 * mouth, glowing eyes when it powers up, X eyes when knocked out) and the cracks land on the right pixels.
 */
interface BossActing {
  head: Box;
  eyes: readonly Eye[];
  eye: string;
  mouth: readonly [number, number, number];
  mouthInner: string;
  teeth: string;
  body: Box;
  /** Power-up aura: outer flame, inner flame, white-hot core. */
  aura: readonly [string, string, string];
  debris: readonly string[];
}

const ACTING: Record<BossArchetypeId, BossActing> = {
  spectral_lich: {
    head: [31, 1, 17, 23], eyes: [[35, 15, 2], [40, 15, 2]], eye: '#a5f3fc',
    mouth: [35, 20, 7], mouthInner: '#020617', teeth: '#e2e8f0',
    body: [25, 9, 28, 33], aura: ['#0284c7', '#22d3ee', '#e0f2fe'], debris: ['#cbd5e1', '#475569', '#38bdf8'],
  },
  magma_demon: {
    head: [28, 2, 19, 20], eyes: [[33, 16, 3], [40, 16, 3]], eye: '#fef08a',
    mouth: [33, 19, 9], mouthInner: '#7c2d12', teeth: '#fde047',
    body: [18, 8, 42, 36], aura: ['#b91c1c', '#f97316', '#fef08a'], debris: ['#110b0e', '#ea580c', '#facc15'],
  },
  crimson_juggernaut: {
    head: [29, 2, 20, 16], eyes: [[36, 12, 2], [40, 12, 2]], eye: '#fca5a5',
    mouth: [35, 14, 8], mouthInner: '#450a0a', teeth: '#ef4444',
    body: [14, 6, 44, 38], aura: ['#7f1d1d', '#ef4444', '#fecaca'], debris: ['#181822', '#64748b', '#dc2626'],
  },
  shadow_monarch: {
    head: [31, 5, 15, 15], eyes: [[35, 15, 2], [40, 15, 2]], eye: '#e9d5ff',
    mouth: [36, 18, 5], mouthInner: '#1e1033', teeth: '#f5f3ff',
    body: [21, 5, 33, 37], aura: ['#3b0764', '#a855f7', '#f5f3ff'], debris: ['#2e1065', '#6d28d9', '#c4b5fd'],
  },
  curse_king: {
    head: [28, 4, 20, 18], eyes: [[33, 13, 4], [40, 13, 4], [33, 17, 3], [41, 17, 3]], eye: '#ffffff',
    mouth: [34, 20, 8], mouthInner: '#1b0e17', teeth: '#ffffff',
    body: [19, 5, 39, 37], aura: ['#881337', '#f43f5e', '#ffe4e6'], debris: ['#4c1729', '#fda4af', '#f43f5e'],
  },
  six_eyed_swordsman: {
    head: [29, 4, 21, 20], eyes: [[34, 14, 2], [38, 14, 2], [42, 14, 2], [34, 18, 2], [38, 18, 2], [42, 18, 2]], eye: '#f0abfc',
    mouth: [36, 21, 6], mouthInner: '#1e1230', teeth: '#f5f3ff',
    body: [22, 5, 35, 36], aura: ['#581c87', '#c084fc', '#fdf4ff'], debris: ['#4c1d95', '#a78bfa', '#e5e7eb'],
  },
  ant_emperor: {
    head: [25, 2, 26, 22], eyes: [[33, 15, 4], [41, 15, 4]], eye: '#a3e635',
    mouth: [35, 21, 7], mouthInner: '#052e16', teeth: '#ecfccb',
    body: [14, 3, 48, 38], aura: ['#365314', '#84cc16', '#ecfccb'], debris: ['#111827', '#365314', '#a3e635'],
  },
  storm_dragon: {
    head: [29, 2, 28, 30], eyes: [[34, 19, 3], [42, 19, 3]], eye: '#e0f2fe',
    mouth: [33, 24, 11], mouthInner: '#0f172a', teeth: '#e0f2fe',
    body: [12, 2, 46, 40], aura: ['#0369a1', '#38bdf8', '#fef08a'], debris: ['#0c4a6e', '#7dd3fc', '#fde047'],
  },
};

const buffers: HTMLCanvasElement[] = [];
function scratch(index: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!buffers[index]) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    buffers[index] = c;
  }
  return buffers[index];
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Visits every pixel of a straight pixel line (Bresenham), so cracks stay crisp pixel art. */
function plotLine(x0: number, y0: number, x1: number, y1: number, plot: (x: number, y: number) => void) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const dx = Math.abs(tx - x);
  const dy = -Math.abs(ty - y);
  const sx = x < tx ? 1 : -1;
  const sy = y < ty ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 200; guard++) {
    plot(x, y);
    if (x === tx && y === ty) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}

interface Crack { pts: readonly (readonly [number, number])[]; level: 1 | 2; branch: boolean }

const crackCache = new Map<BossArchetypeId, Crack[]>();

/**
 * Fracture lines for one boss, fixed per boss so they never jump between frames: two jagged cracks with a
 * fork each at half HP, then three longer ones that split across the whole body on the last plate.
 */
function cracksFor(bossId: BossArchetypeId): Crack[] {
  const cached = crackCache.get(bossId);
  if (cached) return cached;
  const rng = mulberry(hashId(bossId));
  const [bx, by, bw, bh] = ACTING[bossId].body;
  const cracks: Crack[] = [];
  const walk = (level: 1 | 2, x: number, y: number, angle: number, segs: number, len: number, branch: boolean) => {
    const pts: [number, number][] = [[Math.round(x), Math.round(y)]];
    let a = angle;
    for (let i = 0; i < segs; i++) {
      // Zig-zag: alternate the bend so the line splinters instead of curving smoothly.
      a += (i % 2 === 0 ? 1 : -1) * (0.35 + rng() * 0.55) + (rng() - 0.5) * 0.3;
      const l = len * (0.65 + rng() * 0.7);
      x = Math.min(bx + bw - 1, Math.max(bx, x + Math.cos(a) * l));
      y = Math.min(by + bh - 1, Math.max(by, y + Math.sin(a) * l));
      pts.push([Math.round(x), Math.round(y)]);
    }
    cracks.push({ pts, level, branch });
    return pts;
  };
  for (let i = 0; i < 2; i++) {
    const sx = bx + bw * (i === 0 ? 0.3 + rng() * 0.15 : 0.55 + rng() * 0.15);
    const sy = by + bh * (0.22 + rng() * 0.18);
    const main = walk(1, sx, sy, Math.PI / 2 + (i === 0 ? 0.5 : -0.5) + (rng() - 0.5) * 0.5, 5, 3.2, false);
    const fork = main[2];
    walk(1, fork[0], fork[1], Math.PI / 2 + (i === 0 ? -0.9 : 0.9), 2, 2.8, true);
  }
  for (let i = 0; i < 3; i++) {
    const sx = bx + bw * (0.2 + i * 0.28 + rng() * 0.1);
    const sy = by + bh * (0.12 + rng() * 0.5);
    const main = walk(2, sx, sy, (i === 1 ? 0 : Math.PI) + (rng() - 0.5) * 1.2 + (i === 2 ? -0.6 : 0.6), 6, 3.6, false);
    for (const k of [2, 4]) {
      const p = main[Math.min(main.length - 1, k)];
      walk(2, p[0], p[1], rng() * Math.PI * 2, 2, 2.6, true);
    }
  }
  crackCache.set(bossId, cracks);
  return cracks;
}

/**
 * Paints the fractures onto the sprite buffer. `source-atop` keeps every crack pixel on the boss's own body,
 * so the cracks follow its silhouette instead of floating over it like a sticker. On the last plate the
 * cracks widen, glow from inside with the boss's own energy, and chunks of the body break off.
 */
function drawCracks(b: CanvasRenderingContext2D, bossId: BossArchetypeId, damage: BossDamage, clock: number, dx: number, dy: number) {
  if (damage === 0) return;
  const pal = BACKDROP_PALETTES[bossId];
  const glow = pal[5];
  const hot = pal[4];
  const pulse = 0.55 + 0.45 * Math.sin(clock / 170);
  b.save();
  b.globalCompositeOperation = 'source-atop';
  for (const crack of cracksFor(bossId)) {
    if (crack.level > damage) continue;
    const wide = damage === 2 && !crack.branch;
    const pixels: [number, number][] = [];
    for (let i = 1; i < crack.pts.length; i++) {
      const [x0, y0] = crack.pts[i - 1];
      const [x1, y1] = crack.pts[i];
      plotLine(x0 + dx, y0 + dy, x1 + dx, y1 + dy, (x, y) => pixels.push([x, y]));
    }
    // Lit upper edge: the broken surface catches the light.
    b.globalAlpha = 0.35;
    b.fillStyle = '#ffffff';
    for (const [x, y] of pixels) b.fillRect(x - 1, y - 1, 1, 1);
    // Deep fissure.
    b.globalAlpha = 1;
    b.fillStyle = '#030306';
    for (const [x, y] of pixels) b.fillRect(x, y, wide ? 2 : 1, 1);
    // Energy leaking out of the fissure.
    if (damage === 2) {
      b.globalAlpha = (crack.branch ? 0.55 : 0.95) * pulse;
      b.fillStyle = crack.branch ? hot : glow;
      for (const [x, y] of pixels) b.fillRect(x, y, 1, 1);
    }
  }
  b.restore();
  if (damage === 2) {
    // Chunks knocked out of the body where the big cracks end.
    b.save();
    b.globalCompositeOperation = 'destination-out';
    for (const crack of cracksFor(bossId)) {
      if (crack.level !== 2 || crack.branch) continue;
      const [ex, ey] = crack.pts[crack.pts.length - 1];
      b.fillRect(ex + dx, ey + dy, 2, 2);
      b.fillRect(ex + dx + 1, ey + dy - 1, 1, 1);
      const [mx, my] = crack.pts[2];
      b.fillRect(mx + dx + 1, my + dy, 1, 2);
    }
    b.restore();
  }
}

/** Chips and dust trickling from the cracks (drawn in front, they fall to the floor). */
function drawCrackDebris(ctx: CanvasRenderingContext2D, bossId: BossArchetypeId, damage: BossDamage, clock: number, ox: number, oy: number) {
  if (damage === 0) return;
  const pal = BACKDROP_PALETTES[bossId];
  const cracks = cracksFor(bossId).filter((c) => c.level <= damage && !c.branch);
  const period = damage === 2 ? 820 : 1500;
  cracks.forEach((crack, i) => {
    const [ex, ey] = crack.pts[Math.min(crack.pts.length - 1, 2 + (i % 3))];
    for (let j = 0; j < (damage === 2 ? 2 : 1); j++) {
      const u = ((clock + i * 337 + j * period * 0.5) % period) / period;
      const x = ex + ox + (i % 2 ? 1 : -1) * u * (2 + j);
      const y = ey + oy + u * u * (FLOOR - ey);
      if (y > FLOOR) continue;
      ctx.globalAlpha = 1 - u * 0.7;
      ctx.fillStyle = j === 0 ? pal[3] : '#0b0b10';
      ctx.fillRect(Math.round(x), Math.round(y), j === 0 && damage === 2 ? 2 : 1, 1);
    }
    if (damage === 2 && Math.sin(clock / 90 + i * 2.1) > 0.92) {
      // A spark of the boss's energy spits out of the fissure.
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal[5];
      ctx.fillRect(ex + ox - 1, ey + oy - 2, 1, 1);
      ctx.fillRect(ex + ox + 1, ey + oy - 3, 1, 1);
    }
  });
  ctx.globalAlpha = 1;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

const FALL_ANGLE = 1.22; // on its back, shoulders propped on the floor
/** How much a body lying on the floor is flattened toward it (seen from slightly above, like the arena). */
const LYING_FLAT = 0.62;

/**
 * Knockdown timeline (ms). The body is driven like a ragdoll with weight instead of a cut-out tipping over:
 * recoil from the blow, thrown back through the air, slam + two shrinking bounces, skid to a stop, lie
 * twitching, push up on an elbow and tremble, then stagger back to its feet.
 */
const FALL = { recoil: 90, land: 330, squash: 390, bounce1: 470, bounce2: 520, skid: 650, lie: 960, elbow: 1150, struggle: 1290, total: 1540 } as const;
export const BOSS_FALL_MS = FALL.total;
/** When a defeated boss bursts into pixels (after it has hit the floor and skidded to a stop). */
const SHATTER_AT = FALL.skid;

interface FallFrame { angle: number; slide: number; lift: number; sx: number; sy: number; airborne: boolean; flat?: number }

const REST: FallFrame = { angle: 0, slide: 0, lift: 0, sx: 1, sy: 1, airborne: false };

function fallFrame(t: number, stayDown: boolean): FallFrame {
  const A = FALL_ANGLE;
  const SLIDE = 5;
  if (t < FALL.recoil) {
    // The blow lands: the body jolts back and buckles.
    const k = easeOut(t / FALL.recoil);
    return { angle: 0.24 * k, slide: 2 * k, lift: 0, sx: 1 + 0.06 * k, sy: 1 - 0.07 * k, airborne: false };
  }
  if (t < FALL.land) {
    // Thrown backwards: a gravity arc, spinning at a steady rate, stretched by the speed.
    const k = (t - FALL.recoil) / (FALL.land - FALL.recoil);
    return { angle: 0.24 + (A + 0.12 - 0.24) * k, slide: 2 + 2 * k, lift: 11 * 4 * k * (1 - k), sx: 0.96, sy: 1.04, airborne: true };
  }
  if (t < FALL.squash) {
    // Slams into the floor: hard squash, the spin overshoots and snaps back.
    const k = (t - FALL.land) / (FALL.squash - FALL.land);
    return { angle: A + 0.12 * (1 - k), slide: 4 + 0.4 * k, lift: 0, sx: 1 + 0.14 * (1 - k), sy: 1 - 0.16 * (1 - k), airborne: false };
  }
  if (t < FALL.bounce1) {
    const k = (t - FALL.squash) / (FALL.bounce1 - FALL.squash);
    return { angle: A - 0.1 * Math.sin(Math.PI * k), slide: 4.4 + 0.3 * k, lift: 4 * Math.sin(Math.PI * k), sx: 1, sy: 1, airborne: true };
  }
  if (t < FALL.bounce2) {
    const k = (t - FALL.bounce1) / (FALL.bounce2 - FALL.bounce1);
    return { angle: A + 0.04 * Math.sin(Math.PI * k), slide: 4.7 + 0.1 * k, lift: 1.3 * Math.sin(Math.PI * k), sx: 1 + 0.04 * (1 - k), sy: 1 - 0.04 * (1 - k), airborne: false };
  }
  if (t < FALL.skid) {
    // Skids along the floor, friction bleeding off the speed.
    const k = (t - FALL.bounce2) / (FALL.skid - FALL.bounce2);
    return { angle: A, slide: 4.8 + (SLIDE - 4.8) * easeOut(k), lift: 0, sx: 1, sy: 1, airborne: false };
  }
  if (stayDown || t < FALL.lie) {
    // Out cold; a short twitch runs through the body.
    const twitch = t > 760 && t < 840 ? 0.03 * Math.sin((t - 760) / 9) : 0;
    const breath = 0.012 * Math.sin(t / 160);
    return { angle: A + twitch, slide: SLIDE, lift: 0, sx: 1, sy: 1 + breath, airborne: false };
  }
  if (t < FALL.elbow) {
    // Pushes itself up onto an elbow.
    const k = easeOut((t - FALL.lie) / (FALL.elbow - FALL.lie));
    return { angle: A - (A - 0.8) * k, slide: SLIDE, lift: 0, sx: 1, sy: 1, airborne: false };
  }
  if (t < FALL.struggle) {
    // Trembling with the effort.
    return { angle: 0.8 + 0.035 * Math.sin(t / 18), slide: SLIDE, lift: 0, sx: 1, sy: 1, airborne: false };
  }
  if (t < FALL.total) {
    // Heaves itself upright, lurches forward past vertical, catches its balance and steps back into place.
    const k = (t - FALL.struggle) / (FALL.total - FALL.struggle);
    return {
      angle: 0.8 * (1 - easeOut(k)) - 0.14 * Math.sin(Math.PI * k),
      slide: SLIDE * (1 - easeOut(k)),
      lift: 0,
      sx: 1,
      sy: 1 - 0.04 * Math.sin(Math.PI * Math.min(1, k * 2)),
      airborne: false,
    };
  }
  return REST;
}

interface PoseXform { angle: number; tx: number; ty: number; sx: number; sy: number; px: number; py: number; flat?: number }

/** Rotates `pt` around the pivot by the pose transform (to place stars over a fallen head, etc.). */
function applyXform(x: number, y: number, m: PoseXform): [number, number] {
  const lx = (x - m.px) * m.sx;
  const ly = (y - m.py) * m.sy;
  const c = Math.cos(m.angle);
  const s = Math.sin(m.angle);
  const wy = m.py + lx * s + ly * c + m.ty;
  return [m.px + lx * c - ly * s + m.tx, FLOOR + (wy - FLOOR) * (m.flat ?? 1)];
}

/** Extent of the drawn sprite (x0, y0, x1, y1), wider than the torso box. */
const ART = [8, 0, 60, 46] as const;

/**
 * Places a knocked-down body: pivot at the middle of the body, then keeps whatever part is lowest touching the
 * floor (where the feet stood), lifts it by `lift` while airborne, and keeps it inside the canvas.
 */
function fallXform(base: PoseXform, body: Box, fr: FallFrame): PoseXform {
  const [bx, by, bw, bh] = body;
  const m: PoseXform = { ...base, angle: fr.angle, sx: fr.sx, sy: fr.sy, px: bx + bw / 2, py: by + bh / 2, tx: 0, ty: 0, flat: 1 };
  const corners = [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]].map(([x, y]) => applyXform(x, y, m));
  const maxY = Math.max(...corners.map((c) => c[1]));
  // Clamp with the whole drawing (weapons, wings, flames), not only the torso, so nothing is cut off.
  const art = [[ART[0], ART[1]], [ART[2], ART[1]], [ART[0], ART[3]], [ART[2], ART[3]]].map(([x, y]) => applyXform(x, y, m));
  const maxX = Math.max(...art.map((c) => c[0]));
  const minX = Math.min(...art.map((c) => c[0]));
  let tx = fr.slide;
  if (maxX + tx > W) tx = W - maxX;
  if (minX + tx < 0) tx = -minX;
  const down = clamp01(fr.angle / FALL_ANGLE);
  return { ...m, tx, ty: by + bh - maxY - fr.lift, flat: fr.flat ?? 1 - (1 - LYING_FLAT) * down * down };
}

/** The boss body art (unchanged pixel art), painted into the sprite buffer for the given limb pose. */
function paintBody(ctx: CanvasRenderingContext2D, bossId: BossArchetypeId, pose: CombatActorPose, pulse: number, dx: number, dy: number) {
  const paint = (color: string, blocks: number[][], ox = dx, oy = dy) => {
    ctx.fillStyle = color;
    for (const [x, y, w, h] of blocks) {
      ctx.fillRect(Math.round(x + ox), Math.round(y + oy), w, h);
    }
  };
  if (bossId === 'spectral_lich') {
    // BOSS 1: Spectral Lich (Blue/Cyan Soul Flames, Dark Robes, Glowing Crescent Staff)
    // Flowing cyan soul-fire puddle at base
    paint('#0284c7', [[23, 41, 28, 4], [18, 42, 6, 2], [49, 42, 6, 2]], 0, 0);
    paint('#38bdf8', [[26, 40, 22, 4], [20 + pulse, 41, 4, 2]], 0, 0);
    paint('#e0f2fe', [[32, 41, 10, 2]], 0, 0);

    // Torn cloak tails and floating soul shards break up the square silhouette.
    paint(OUTLINE, [[26, 31, 4, 8], [23, 36, 4, 5], [47, 31, 5, 9], [51, 37, 3, 4]]);
    paint('#1e293b', [[25, 34, 3, 5], [48, 34, 3, 6]]);
    paint('#38bdf8', [[23, 16 + pulse, 3, 5], [51, 10 - pulse, 3, 6], [55, 23 + pulse, 2, 3]]);
    paint('#e0f2fe', [[24, 17 + pulse, 1, 2], [52, 11 - pulse, 1, 2]]);

    // Tall blue-flame hood & ragged dark cloak
    paint(OUTLINE, [
      [31, 9, 16, 13],  // hood/skull
      [28, 20, 21, 21], // draped shadow robe
      [44, 14, 9, 12],  // jagged back shoulder spikes
      [25, 22, 6, 10],  // left hand arm
    ]);
    // Cyan flame plume rising from hood
    paint('#0284c7', [[33, 3 + pulse, 12, 8], [37, 1, 6, 5], [43, 4 - pulse, 5, 4]]);
    paint('#38bdf8', [[34, 6 + pulse, 10, 7], [38, 3, 4, 5]]);
    paint('#a5f3fc', [[35, 9, 8, 4]]);

    // Robe folds & gaunt chest
    paint('#1e293b', [[29, 21, 19, 19], [45, 15, 7, 10]]);
    paint('#475569', [[30, 22, 6, 16], [38, 26, 4, 14]]);
    paint('#a88b76', [[34, 21, 9, 7]]); // spectral rib/chest
    paint('#090b12', [[33, 12, 11, 8]]); // hollow skull void
    paint('#e0f2fe', [[35, 15, 2, 2], [40, 15, 2, 2]]); // piercing white-cyan eyes
    paint('#cbd5e1', [[34, 12, 9, 3], [36, 18, 5, 3], [34, 22, 7, 2]]);
    paint('#090b12', [[35, 15, 2, 2], [40, 15, 2, 2], [38, 18, 1, 2], [36, 22, 1, 1], [39, 22, 1, 1]]);
    paint('#67e8f9', [[35, 16, 2, 1], [40, 16, 2, 1]]);

    // Crescent Moon Staff (hand-held left side -> prominent & super sharp!)
    if (pose === 'windup') {
      paint(OUTLINE, [[15, 4, 12, 12], [20, 14, 3, 24]]);
      paint('#7c2d12', [[21, 14, 2, 23]]);
      paint('#38bdf8', [[16, 5, 10, 10]]);
      paint('#e0f2fe', [[18, 7, 6, 6]]);
    } else if (pose === 'attack') {
      // Sweeping staff forward + giant cyan crescent wave
      paint('#7c2d12', [[12, 22, 18, 2]]);
      paint('#0284c7', [[4, 13, 12, 16]]);
      paint('#22d3ee', [[6, 15, 10, 12]]);
      paint('#ffffff', [[9, 18, 5, 6]]);
    } else {
      // Diagonal crescent staff clearly visible
      paint(OUTLINE, [[11, 8, 12, 12], [17, 18, 3, 22]]);
      paint('#9a3412', [[18, 18, 2, 21]]);
      paint('#94a3b8', [[12, 9, 10, 10]]);
      paint('#090b12', [[15, 11, 6, 6]]); // inner crescent cutout
      paint('#22d3ee', [[16, 12, 4, 4]]); // glowing cyan orb
      paint('#ffffff', [[17, 13, 2, 2]]);
      paint('#38bdf8', [[14, 7 + pulse, 4, 3], [22, 24, 3, 4]]);
    }
  } else if (bossId === 'magma_demon') {
    // BOSS 2: Molten Magma Shadow Demon (Shadowy obsidian body, fiery mane, glowing molten claws)
    paint(OUTLINE, [
      [30, 11, 15, 11], // demon head
      [27, 20, 21, 23], // towering magma torso & skirt
      [18, 13, 10, 14], // left shadow wing-arm
      [48, 12, 11, 14], // right shadow wing-arm
      [21, 24, 7, 12],  // front claw arm
    ]);
    // Bat wings and hooked horns give the demon a readable outline at game scale.
    paint(OUTLINE, [[12, 10, 7, 17], [9, 13, 4, 7], [14, 25, 5, 6], [55, 8, 5, 17], [59, 13, 4, 8], [54, 25, 5, 6], [29, 3, 4, 11], [45, 3, 4, 11]]);
    paint('#43121b', [[14, 13, 5, 11], [55, 11, 4, 13], [30, 4, 2, 8], [46, 4, 2, 8]]);
    paint('#f97316', [[14, 18, 2, 5], [57, 16, 2, 5], [30, 4, 1, 5], [47, 4, 1, 5]]);
    // Blazing Flame Mane rising above head
    paint('#dc2626', [[31, 4 + pulse, 13, 9], [28, 7, 5, 6]]);
    paint('#f97316', [[32, 5 + pulse, 11, 7], [36, 2 - pulse, 5, 5]]);
    paint('#fde047', [[34, 6 + pulse, 7, 5], [38, 4 - pulse, 2, 4]]);

    // Shadow Obsidian Body
    paint('#110b0e', [[31, 12, 13, 9], [28, 21, 19, 21], [19, 14, 8, 11], [49, 13, 9, 11]]);
    paint('#f8fafc', [[18, 20, 10, 8], [49, 20, 9, 8], [19, 27, 7, 13], [51, 27, 6, 13], [31, 8, 14, 4], [28, 11, 18, 2]]);
    paint('#facc15', [[19, 20, 8, 2], [50, 20, 7, 2], [36, 10, 4, 1]]);
    // Glowing lava cracks across body & base
    paint('#ea580c', [[32, 24, 4, 4], [39, 29, 5, 5], [31, 35, 13, 7], [22, 26, 4, 7]]);
    paint('#facc15', [[33, 25, 2, 2], [40, 30, 3, 3], [33, 37, 9, 4], [35, 16, 2, 2], [40, 16, 2, 2]]);
    paint('#fef08a', [[35, 38, 5, 2], [33, 19, 8, 2]]); // blazing molten grin & core
    paint('#fef08a', [[33, 16, 3, 2], [40, 16, 3, 2]]);
    paint('#110b0e', [[34, 16, 1, 2], [41, 16, 1, 2], [36, 21, 1, 2], [40, 21, 1, 2]]);
    paint('#fb923c', [[29, 27, 2, 6], [44, 24, 2, 7], [35, 32, 2, 5]]);

    // Molten Lava Claws
    if (pose === 'windup') {
      paint('#ea580c', [[16, 17, 7, 10], [50, 16, 7, 10]]);
      paint('#fde047', [[17, 18, 4, 6], [51, 17, 4, 6]]);
    } else if (pose === 'attack') {
      paint('#dc2626', [[3, 16, 19, 14]]);
      paint('#f97316', [[5, 18, 16, 10]]);
      paint('#fde047', [[4, 19, 12, 3], [4, 24, 14, 3]]);
      paint('#ffffff', [[4, 20, 6, 1], [4, 25, 7, 1]]);
    } else {
      paint('#ea580c', [[17, 30, 7, 8], [49, 27, 7, 8]]);
      paint('#fde047', [[18, 33, 2, 4], [21, 34, 2, 4], [50, 30, 2, 4]]);
    }
  } else if (bossId === 'crimson_juggernaut') {
    // BOSS 3: Obsidian Crimson Juggernaut (Horned Black Armor, Crimson Runes, Giant Shield + Flaming Fist)
    paint(OUTLINE, [
      [31, 6, 16, 12],  // horned dread helm
      [25, 16, 26, 16], // massive armored chest & pauldrons
      [27, 31, 22, 13], // lower tassets & greaves
      [46, 17, 12, 19], // right giant fire gauntlet
      [14, 14, 13, 26], // left giant crimson-rune tower shield
    ]);
    // Dark Obsidian Plates
    paint('#181822', [[32, 7, 14, 10], [26, 17, 24, 14], [28, 32, 9, 11], [39, 32, 9, 11]]);
    paint('#333344', [[27, 18, 9, 5], [40, 18, 9, 5], [33, 8, 12, 4]]);
    // Split horns and layered plates make the armored boss feel heavier.
    paint(OUTLINE, [[29, 3, 5, 8], [46, 2, 5, 9], [23, 17, 6, 9], [49, 16, 7, 9]]);
    paint('#64748b', [[30, 4, 2, 6], [47, 3, 2, 7], [26, 19, 5, 2], [47, 19, 5, 2], [29, 32, 7, 2], [40, 32, 7, 2], [30, 39, 5, 2], [41, 39, 5, 2]]);
    paint('#94a3b8', [[31, 4, 1, 3], [48, 3, 1, 3], [27, 19, 2, 1], [48, 19, 2, 1]]);
    paint('#6b2432', [[26, 26, 8, 2], [43, 26, 7, 2], [33, 34, 3, 5], [41, 34, 3, 5]]);

    // Glowing Crimson Runes across helmet, chest & legs
    paint('#dc2626', [
      [34, 9, 10, 2], [36, 12, 2, 2], [40, 12, 2, 2], // visor/eyes
      [28, 20, 6, 2], [42, 20, 6, 2], [35, 22, 6, 6], // chest runes
      [30, 34, 4, 6], [42, 34, 4, 6],
    ]);
    paint('#fca5a5', [[36, 12, 1, 1], [40, 12, 1, 1], [37, 24, 2, 2]]);

    // Giant Flaming Right Gauntlet
    const fistY = pose === 'windup' ? 12 : 18;
    if (pose === 'attack') {
      // Giant flaming fist rockets forward left
      paint(OUTLINE, [[2, 15, 18, 16]]);
      paint('#dc2626', [[3, 16, 16, 14]]);
      paint('#f97316', [[4, 18, 12, 10]]);
      paint('#fde047', [[5, 20, 7, 5]]);
      paint('#181822', [[11, 18, 7, 10]]);
    } else {
      paint('#dc2626', [[47, fistY - 3 + pulse, 10, 5]]); // gauntlet shoulder flames
      paint('#181822', [[47, fistY, 10, 16]]);
      paint('#ef4444', [[48, fistY + 3, 8, 2], [50, fistY + 8, 5, 5], [48, fistY + 14, 8, 2]]);
      paint('#facc15', [[51, fistY + 9, 3, 2]]);
    }

    // Crisp Giant Crimson-Rune Tower Shield (front left — zero blurry CSS overlay!)
    const shX = pose === 'attack' ? 18 : 15;
    paint('#181822', [[shX, 15, 11, 24]]);
    paint('#272736', [[shX + 2, 17, 7, 20]]);
    paint('#ef4444', [
      [shX, 15, 11, 2], [shX, 15, 2, 24], [shX + 9, 15, 2, 24], [shX + 2, 37, 7, 2], // crimson rim
      [shX + 5, 19, 1, 14], [shX + 3, 23, 5, 2], [shX + 4, 29, 3, 2], // rune sigil
    ]);
    paint('#fca5a5', [[shX + 5, 23, 1, 2]]);
    paint('#94a3b8', [[shX + 2, 19, 1, 15], [shX + 8, 19, 1, 15], [shX + 3, 35, 5, 1]]);
  } else if (bossId === 'shadow_monarch') {
    paint('#581c87', [[19, 41, 36, 3], [24, 37, 28, 5]], 0, 0);
    paint(OUTLINE, [[25, 9, 23, 32], [21, 20, 8, 17], [45, 19, 9, 19], [31, 5, 14, 13]]);
    paint('#2e1065', [[27, 19, 20, 22], [23, 24, 5, 12], [47, 23, 5, 12]]);
    paint('#6d28d9', [[29, 21, 3, 17], [43, 23, 2, 16], [30, 37, 15, 2]]);
    paint('#d6b39a', [[34, 12, 9, 8]]);
    paint('#111827', [[31, 6, 15, 9], [34, 9, 10, 4]]);
    paint('#e9d5ff', [[35, 15, 2, 1], [40, 15, 2, 1]]);
    paint('#a855f7', [[17, 9 + pulse, 3, 5], [53, 8 - pulse, 3, 5], [54, 28, 2, 3]]);
    paint('#c4b5fd', [[14, pose === 'attack' ? 20 : 28, 14, 2], [46, pose === 'windup' ? 12 : 29, 12, 2]]);
    paint('#f5f3ff', [[14, pose === 'attack' ? 20 : 28, 7, 1], [51, pose === 'windup' ? 12 : 29, 7, 1]]);
  } else if (bossId === 'curse_king') {
    paint(OUTLINE, [[28, 7, 20, 15], [25, 20, 25, 22], [19, 23, 8, 16], [49, 22, 9, 17]]);
    paint('#fda4af', [[31, 10, 14, 12], [20, 26, 5, 10], [51, 25, 5, 10]]);
    paint('#fb7185', [[32, 5, 12, 7], [29, 8, 5, 5], [42, 7, 5, 5]]);
    paint('#4c1729', [[28, 23, 19, 18], [31, 31, 3, 10], [43, 32, 3, 9]]);
    paint('#f43f5e', [[29, 25, 4, 12], [43, 25, 3, 12]]);
    paint('#1b0e17', [[33, 13, 4, 1], [40, 13, 4, 1], [33, 17, 3, 1], [41, 17, 3, 1], [37, 12, 2, 8], [32, 21, 4, 2], [42, 21, 4, 2]]);
    paint('#ffffff', [[34, 14, 2, 1], [41, 14, 2, 1], [34, 18, 1, 1], [42, 18, 1, 1]]);
    if (pose === 'attack') paint('#f43f5e', [[4, 14, 19, 2], [7, 22, 18, 2], [3, 30, 22, 2]]);
  } else if (bossId === 'six_eyed_swordsman') {
    paint(OUTLINE, [[27, 6, 23, 35], [22, 17, 8, 21], [49, 17, 8, 22]]);
    paint('#4c1d95', [[29, 20, 19, 21], [24, 23, 5, 14], [49, 23, 5, 14]]);
    paint('#a78bfa', [[29, 23, 3, 13], [43, 23, 3, 15], [34, 28, 9, 2]]);
    paint('#e9bcae', [[34, 11, 10, 12]]);
    paint('#1e1230', [[29, 5, 20, 10], [31, 10, 3, 18], [45, 10, 5, 23]]);
    paint('#f0abfc', [[34, 14, 2, 1], [38, 14, 2, 1], [42, 14, 2, 1], [34, 18, 2, 1], [38, 18, 2, 1], [42, 18, 2, 1]]);
    paint('#6b21a8', [[35, 14, 1, 1], [39, 14, 1, 1], [43, 14, 1, 1], [35, 18, 1, 1], [39, 18, 1, 1], [43, 18, 1, 1]]);
    paint('#e5e7eb', [[10, pose === 'attack' ? 17 : 29, 21, 2], [9, pose === 'attack' ? 16 : 28, 6, 1]]);
    paint('#c084fc', [[13, pose === 'attack' ? 19 : 31, 17, 1]]);
  } else if (bossId === 'ant_emperor') {
    paint(OUTLINE, [[14, 13, 18, 25], [45, 12, 17, 26], [28, 9, 20, 32], [25, 3, 4, 11], [47, 3, 4, 11]]);
    paint('#365314', [[17, 16, 14, 18], [46, 15, 12, 18], [30, 18, 17, 22]]);
    paint('#84cc16', [[19, 18, 2, 14], [52, 17, 2, 14], [33, 21, 3, 17], [43, 23, 2, 16]]);
    paint('#111827', [[31, 10, 15, 13], [27, 4, 2, 10], [48, 4, 2, 10]]);
    paint('#a3e635', [[33, 15, 4, 2], [41, 15, 4, 2], [25, 30, 3, 7], [49, 29, 3, 7]]);
    paint('#ecfccb', [[34, 15, 1, 1], [42, 15, 1, 1], [32, 22, 2, 6], [44, 22, 2, 6]]);
    if (pose === 'attack') paint('#bef264', [[5, 20, 15, 2], [6, 26, 14, 2], [8, 32, 12, 2]]);
  } else {
    paint('#0c4a6e', [[19, 33, 37, 9], [26, 22, 30, 14], [44, 15, 14, 15]]);
    paint(OUTLINE, [[29, 11, 25, 21], [23, 24, 28, 17], [12, 29, 17, 11], [31, 3, 5, 12], [50, 2, 5, 14]]);
    paint('#0284c7', [[31, 13, 21, 16], [24, 26, 25, 13], [13, 31, 15, 7]]);
    paint('#7dd3fc', [[33, 16, 15, 3], [28, 27, 15, 3], [19, 33, 8, 2], [32, 4, 2, 9], [51, 3, 2, 10]]);
    paint('#e0f2fe', [[34, 19, 3, 2], [42, 19, 3, 2], [49, 23, 8, 2], [54, 26, 4, 1]]);
    paint('#0f172a', [[35, 19, 1, 2], [43, 19, 1, 2]]);
    paint('#fde047', [[16, 10 + pulse, 3, 9], [19, 15 + pulse, 5, 2], [55, 6 - pulse, 3, 8], [52, 11 - pulse, 6, 2]]);
    if (pose === 'attack') paint('#fef08a', [[4, 19, 17, 2], [7, 23, 14, 2], [5, 27, 17, 2]]);
  }
}

type FaceMood = 'laugh' | 'flex' | 'dazed' | 'hurt' | null;

/** Hand-made expressions on each boss's own face (the sprite has no separate head layer). */
function paintFace(b: CanvasRenderingContext2D, bossId: BossArchetypeId, mood: FaceMood, t: number, dx: number, dy: number) {
  if (!mood) return;
  const act = ACTING[bossId];
  const px = (c: string, x: number, y: number, w = 1, h = 1) => {
    b.fillStyle = c;
    b.fillRect(x + dx, y + dy, w, h);
  };
  const [mx, my, mw] = act.mouth;
  const beat = Math.floor(t / 115) % 2 === 0;

  if (mood === 'laugh') {
    // Eyes squeezed into happy arcs, mouth flapping open and shut: HA, HA, HA.
    for (const [x, y, w] of act.eyes) {
      px(OUTLINE, x - 1, y - 1, w + 2, 3);
      px(act.eye, x, y - 1, w, 1);
      px(act.eye, x - 1, y, 1, 1);
      px(act.eye, x + w, y, 1, 1);
    }
    if (beat) {
      px(OUTLINE, mx - 1, my - 1, mw + 2, 5);
      px(act.mouthInner, mx, my, mw, 3);
      for (let i = 0; i < mw; i += 2) px(act.teeth, mx + i, my, 1, 1);
      for (let i = 1; i < mw; i += 2) px(act.teeth, mx + i, my + 2, 1, 1);
      if (bossId === 'magma_demon') px('#fde047', mx + 2, my + 1, mw - 4, 1);
      if (bossId === 'storm_dragon') px('#fef08a', mx + 3, my + 1, mw - 6, 1);
    } else {
      px(OUTLINE, mx - 1, my - 1, mw + 2, 3);
      px(act.teeth, mx, my, mw, 1);
      px(act.teeth, mx - 1, my - 1, 1, 1);
      px(act.teeth, mx + mw, my - 1, 1, 1);
    }
    switch (bossId) {
      case 'spectral_lich':
        // The jaw drops and clacks, the skull fire flares.
        if (beat) px('#cbd5e1', mx, my + 3, mw, 1);
        break;
      case 'crimson_juggernaut':
        // Visor slit flashes white on each laugh.
        px(beat ? '#ffffff' : '#fca5a5', 34, 9, 10, 2);
        break;
      case 'shadow_monarch':
        // Manhwa villain laugh: armored hand pressed over half the face, one eye glaring between the fingers.
        px(OUTLINE, 32, 10, 7, 10);
        px('#2e1065', 33, 11, 5, 8);
        px('#6d28d9', 33, 11, 1, 7);
        px('#6d28d9', 35, 11, 1, 7);
        px('#6d28d9', 37, 11, 1, 7);
        px('#f5f3ff', 40, 15, 2, 1);
        break;
      case 'curse_king': {
        // The second mouth on the belly laughs too, and the curse markings burn.
        px(OUTLINE, 32, 28, 11, 6);
        px('#7f1d1d', 33, 29, 9, beat ? 4 : 1);
        for (let i = 0; i < 9; i += 2) px('#ffffff', 33 + i, 29, 1, 1);
        if (beat) for (let i = 1; i < 9; i += 2) px('#ffffff', 33 + i, 32, 1, 1);
        px('#fecdd3', 29, 25, 2, 12);
        px('#fecdd3', 44, 25, 2, 12);
        break;
      }
      case 'six_eyed_swordsman': {
        // Sword lifted onto the shoulder, tapping in time with the laugh.
        const lift = beat ? 0 : 1;
        for (let i = 0; i < 18; i++) px(i < 3 ? '#a78bfa' : '#e5e7eb', 20 + i, 31 - Math.round(i * 0.9) + lift, 1, 1);
        px('#c084fc', 34, 18 + lift - 5, 1, 1);
        break;
      }
      case 'ant_emperor':
        // Mandibles clack open and shut.
        px(OUTLINE, 31, 21, 16, 8);
        px('#ecfccb', beat ? 30 : 33, 22, 2, 6);
        px('#ecfccb', beat ? 46 : 43, 22, 2, 6);
        px('#a3e635', beat ? 30 : 33, 27, 2, 1);
        px('#a3e635', beat ? 46 : 43, 27, 2, 1);
        break;
      default:
        break;
    }
    return;
  }

  if (mood === 'flex') {
    // Powering up: eyes blaze white, teeth gritted, veins bulging.
    for (const [x, y, w] of act.eyes) {
      px(act.aura[1], x - 1, y, w + 2, 1);
      px('#ffffff', x, y, w, 1);
    }
    px(OUTLINE, mx - 1, my - 1, mw + 2, 3);
    px(act.teeth, mx, my, mw, 1);
    for (let i = 1; i < mw; i += 2) px(OUTLINE, mx + i, my, 1, 1);
    switch (bossId) {
      case 'magma_demon':
        px('#fef9c3', 32, 24, 4, 4);
        px('#fef9c3', 39, 29, 5, 5);
        px('#fef9c3', 31, 35, 13, 3);
        break;
      case 'crimson_juggernaut':
        px('#fde047', 28, 20, 6, 2);
        px('#fde047', 42, 20, 6, 2);
        px('#ffffff', 35, 22, 6, 6);
        break;
      case 'curse_king':
        px('#ffe4e6', 29, 25, 4, 12);
        px('#ffe4e6', 43, 25, 3, 12);
        break;
      case 'shadow_monarch':
        px('#c4b5fd', 29, 21, 3, 17);
        px('#c4b5fd', 43, 23, 2, 16);
        break;
      default:
        break;
    }
    return;
  }

  if (mood === 'dazed') {
    // Knocked out: X eyes and a slack open mouth.
    for (const [x, y, w] of act.eyes) {
      const cx = x + Math.floor(w / 2);
      px(OUTLINE, cx - 2, y - 2, 5, 5);
      px('#f8fafc', cx - 1, y - 1, 1, 1);
      px('#f8fafc', cx + 1, y - 1, 1, 1);
      px('#f8fafc', cx, y, 1, 1);
      px('#f8fafc', cx - 1, y + 1, 1, 1);
      px('#f8fafc', cx + 1, y + 1, 1, 1);
    }
    px(OUTLINE, mx + Math.floor(mw / 2) - 2, my - 1, 4, 4);
    px(act.mouthInner, mx + Math.floor(mw / 2) - 1, my, 2, 2);
    return;
  }

  // Hurt: eyes squeezed shut in pain (> <).
  for (const [x, y, w] of act.eyes) {
    px(OUTLINE, x - 1, y - 1, w + 2, 3);
    px(act.eye, x - 1, y, w + 2, 1);
  }
}

/** Power-up aura licking up behind the body, flickering with the clock. */
function drawFlexAura(ctx: CanvasRenderingContext2D, act: BossActing, k: number, clock: number) {
  const [bx, by, bw] = act.body;
  const cols = Math.round(bw / 2);
  for (let i = 0; i < cols; i++) {
    const x = bx + i * 2;
    const edge = Math.sin((i / (cols - 1)) * Math.PI);
    const flick = 0.6 + 0.4 * Math.sin(clock / 55 + i * 1.7);
    const h = Math.round((8 + 26 * edge * flick) * k);
    const top = Math.max(0, by + 18 - h);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = act.aura[0];
    ctx.fillRect(x - 1, top, 3, FLOOR - top);
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = act.aura[1];
    ctx.fillRect(x, top + 4, 1, Math.max(0, FLOOR - top - 4));
  }
  ctx.globalAlpha = 1;
}

/** Translucent insect wings fanning out behind the ant king's shoulders (veined, tapered). */
function drawAntWings(ctx: CanvasRenderingContext2D, spread: number) {
  for (const [rootX, dir] of [[50, 1], [24, -1]] as const) {
    ctx.fillStyle = '#d9f99d';
    ctx.beginPath();
    ctx.moveTo(rootX, 16);
    ctx.lineTo(rootX + dir * 13 * spread, 2);
    ctx.lineTo(rootX + dir * 15 * spread, 8);
    ctx.lineTo(rootX + dir * 4, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4d7c0f';
    plotLine(rootX, 16, rootX + dir * 13 * spread, 3, (x, y) => ctx.fillRect(x, y, 1, 1));
  }
}

/** Effects in front of the boss while it powers up: rising sparks, cracking floor, anger vein, signature extras. */
function drawFlexFx(ctx: CanvasRenderingContext2D, bossId: BossArchetypeId, act: BossActing, k: number, clock: number, m: PoseXform) {
  const [bx, by, bw] = act.body;
  const cx = bx + bw / 2;
  // Energy sparks rising from the floor.
  for (let i = 0; i < 10; i++) {
    const u = ((clock / 520 + i * 0.137) % 1);
    const x = bx + ((i * 37) % bw);
    const y = FLOOR - u * 40;
    ctx.globalAlpha = (1 - u) * k;
    ctx.fillStyle = i % 3 === 0 ? act.aura[2] : act.aura[1];
    ctx.fillRect(x, Math.round(y), 1, i % 2 ? 2 : 1);
  }
  // The floor gives way under the boss's weight.
  ctx.globalAlpha = k;
  ctx.fillStyle = '#030306';
  for (const [a, len] of [[-1, 9], [1, 11], [-0.4, 6], [0.5, 7]] as const) {
    plotLine(cx, FLOOR + 1, cx + a * len * k, FLOOR + 2 + (len > 8 ? 1 : 0), (x, y) => ctx.fillRect(x, y, 1, 1));
  }
  ctx.fillStyle = act.aura[1];
  ctx.fillRect(Math.round(cx) - 1, FLOOR + 1, 2, 1);
  // Manga anger vein over the head.
  const [hx, hy, hw] = act.head;
  const [vx, vy] = applyXform(hx + hw - 3, hy + 2, m);
  if (Math.floor(clock / 160) % 2 === 0) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ef4444';
    const x = Math.round(vx);
    const y = Math.round(vy);
    ctx.fillRect(x - 2, y, 2, 1);
    ctx.fillRect(x + 1, y, 2, 1);
    ctx.fillRect(x, y - 2, 1, 2);
    ctx.fillRect(x, y + 1, 1, 2);
  }
  ctx.globalAlpha = k;
  switch (bossId) {
    case 'spectral_lich':
      // Soul orbs orbit the raised staff.
      for (let i = 0; i < 3; i++) {
        const a = clock / 160 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = i === 0 ? '#ffffff' : '#22d3ee';
        ctx.fillRect(Math.round(21 + Math.cos(a) * 9), Math.round(10 + Math.sin(a) * 5), 2, 2);
      }
      break;
    case 'magma_demon':
      // The flame mane roars twice as tall.
      for (let i = 0; i < 6; i++) {
        const h = 4 + Math.round(5 * (0.5 + 0.5 * Math.sin(clock / 60 + i)));
        ctx.fillStyle = i % 2 ? '#f97316' : '#fde047';
        ctx.fillRect(31 + i * 2, Math.max(0, 3 - h), 2, h);
      }
      break;
    case 'crimson_juggernaut':
      // Steam blasts out of the armor joints.
      for (let i = 0; i < 4; i++) {
        const u = ((clock / 380 + i * 0.25) % 1);
        ctx.globalAlpha = (1 - u) * 0.7 * k;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(Math.round((i % 2 ? 52 : 22) + (i % 2 ? 1 : -1) * u * 6), Math.round(16 - u * 10), 2 + Math.round(u * 2), 2);
      }
      break;
    case 'shadow_monarch':
      // Shadow tendrils crawl up from the floor.
      for (let i = 0; i < 5; i++) {
        const h = Math.round((6 + 8 * Math.abs(Math.sin(clock / 140 + i))) * k);
        ctx.fillStyle = i % 2 ? '#3b0764' : '#6d28d9';
        ctx.fillRect(16 + i * 9, FLOOR - h, 1, h);
        ctx.fillStyle = '#e9d5ff';
        ctx.fillRect(16 + i * 9, FLOOR - h, 1, 1);
      }
      break;
    case 'curse_king':
      // A second pair of arms unfolds from the shoulders.
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(14, 12, 9, 4);
      ctx.fillRect(52, 11, 9, 4);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(15, 13, 7, 2);
      ctx.fillRect(53, 12, 7, 2);
      break;
    case 'six_eyed_swordsman':
      // Little crescent moons spin around the swordsman.
      for (let i = 0; i < 3; i++) {
        const a = clock / 200 + (i * Math.PI * 2) / 3;
        const x = Math.round(cx + Math.cos(a) * 20);
        const y = Math.round(24 + Math.sin(a) * 12);
        ctx.fillStyle = '#f0abfc';
        ctx.fillRect(x, y, 1, 3);
        ctx.fillRect(x + 1, y - 1, 1, 1);
        ctx.fillRect(x + 1, y + 3, 1, 1);
      }
      break;
    case 'ant_emperor':
      // Wings spread and buzz.
      ctx.globalAlpha = 0.45 * k * (Math.floor(clock / 40) % 2 ? 1 : 0.6);
      drawAntWings(ctx, 1);
      break;
    case 'storm_dragon':
      // Lightning arcs between the horns.
      if (Math.floor(clock / 70) % 3 !== 0) {
        ctx.fillStyle = '#fef08a';
        plotLine(32, 4, 42, 8 + (Math.floor(clock / 70) % 3), (x, y) => ctx.fillRect(x, y, 1, 1));
        plotLine(42, 8, 52, 3, (x, y) => ctx.fillRect(x, y, 1, 1));
      }
      break;
  }
  ctx.globalAlpha = 1;
}

/** Laughing: manga emanata strokes by the head plus each boss's own flourish. */
function drawLaughFx(ctx: CanvasRenderingContext2D, bossId: BossArchetypeId, act: BossActing, t: number, clock: number, m: PoseXform) {
  const [hx, hy] = act.head;
  const [ax, ay] = applyXform(hx, hy + 4, m);
  if (Math.floor(t / 115) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    for (const [ddx, ddy, len] of [[-4, -1, 3], [-5, 3, 3], [-3, -5, 2]] as const) {
      const x = Math.round(ax + ddx);
      const y = Math.round(ay + ddy);
      plotLine(x, y, x - len, y - Math.sign(ddy || 1) * 1, (px, py) => ctx.fillRect(px, py, 1, 1));
    }
  }
  switch (bossId) {
    case 'spectral_lich':
      for (let i = 0; i < 5; i++) {
        const u = (clock / 400 + i * 0.2) % 1;
        ctx.globalAlpha = 1 - u;
        ctx.fillStyle = i % 2 ? '#22d3ee' : '#a5f3fc';
        ctx.fillRect(34 + i * 2, Math.round(4 - u * 6), 1, 2);
      }
      break;
    case 'magma_demon':
      // Lava spit flying from the laughing mouth.
      for (let i = 0; i < 3; i++) {
        const u = ((t / 420 + i * 0.33) % 1);
        ctx.globalAlpha = 1 - u * 0.5;
        ctx.fillStyle = i === 0 ? '#fde047' : '#f97316';
        ctx.fillRect(Math.round(32 - u * 10 - i * 2), Math.round(20 - Math.sin(u * Math.PI) * 6 + u * 10), 1, 1);
      }
      break;
    case 'crimson_juggernaut':
      for (let i = 0; i < 2; i++) {
        const u = ((t / 300 + i * 0.5) % 1);
        ctx.globalAlpha = (1 - u) * 0.6;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(Math.round(24 - u * 4 + i * 28), Math.round(15 - u * 8), 2, 2);
      }
      break;
    case 'shadow_monarch':
      for (let i = 0; i < 4; i++) {
        const u = ((clock / 600 + i * 0.25) % 1);
        ctx.globalAlpha = (1 - u) * 0.7;
        ctx.fillStyle = '#7c3aed';
        ctx.fillRect(Math.round(24 + i * 8 + Math.sin(u * 6 + i) * 2), Math.round(40 - u * 30), 2, 1);
      }
      break;
    case 'ant_emperor':
      ctx.globalAlpha = Math.floor(clock / 35) % 2 ? 0.4 : 0.15;
      drawAntWings(ctx, 0.6);
      break;
    case 'storm_dragon':
      if (Math.floor(clock / 60) % 2) {
        ctx.fillStyle = '#fef08a';
        plotLine(33, 3, 29, -1, (x, y) => ctx.fillRect(x, y, 1, 1));
        plotLine(52, 2, 57, -1, (x, y) => ctx.fillRect(x, y, 1, 1));
      }
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(Math.round(47 + ((t / 30) % 6)), 21 - Math.round((t / 60) % 4), 2, 1);
      break;
    default:
      break;
  }
  ctx.globalAlpha = 1;
}

/** Knockdown extras: speed lines in the air, impact dust, cracked floor, flying debris, skid trail, dizzy stars. */
function drawFallFx(ctx: CanvasRenderingContext2D, act: BossActing, t: number, clock: number, m: PoseXform, stayDown: boolean) {
  const [bx, by, bw, bh] = act.body;
  const [cx] = applyXform(bx + bw / 2, by + bh / 2, m);
  // Air: speed lines streaming off the flying body.
  if (t >= FALL.recoil && t < FALL.land) {
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#e2e8f0';
    for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(cx - 18 - i * 3), Math.round(by + 6 + i * 8 + m.ty), 6 + (i % 2) * 4, 1);
  }
  // Impact: dust blast both ways, the floor cracks, debris thrown up.
  if (t >= FALL.land && t < FALL.land + 520) {
    const u = (t - FALL.land) / 520;
    const gx = Math.round(cx);
    ctx.globalAlpha = (1 - u) * 0.85;
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 8; i++) {
      const dir = i % 2 ? 1 : -1;
      const reach = easeOut(u) * (8 + (i >> 1) * 5);
      const sz = 2 + Math.round((1 - u) * 2 + (i % 3));
      ctx.fillRect(Math.round(gx + dir * (5 + reach)), Math.round(FLOOR - 1 - u * (2 + (i % 4)) - sz / 2), sz, sz);
    }
    ctx.globalAlpha = Math.min(1, (1 - u) * 2);
    ctx.fillStyle = '#030306';
    for (const [dx, dy] of [[-12, 2], [-6, 2], [7, 2], [13, 2]] as const) {
      plotLine(gx, FLOOR + 1, gx + dx, FLOOR + dy, (x, y) => ctx.fillRect(x, y, 1, 1));
    }
    for (let i = 0; i < 7; i++) {
      const dir = i % 2 ? 1 : -1;
      const x = gx + dir * u * (5 + i * 3);
      const y = FLOOR - 2 - Math.sin(Math.min(1, u * 1.4) * Math.PI) * (6 + i * 2);
      ctx.globalAlpha = 1 - u * 0.5;
      ctx.fillStyle = act.debris[i % act.debris.length];
      ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + ((i >> 1) % 2));
    }
  }
  // Skid: dust kicked up at the leading edge.
  if (t >= FALL.bounce2 && t < FALL.skid + 120) {
    const u = (t - FALL.bounce2) / (FALL.skid + 120 - FALL.bounce2);
    ctx.globalAlpha = (1 - u) * 0.6;
    ctx.fillStyle = '#94a3b8';
    for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(cx - 14 - i * 4 - u * 4), FLOOR - 1 - i, 2 + i, 2);
  }
  // Stars and a dizzy spiral while it is down and still groggy getting up.
  const groggy = t >= FALL.squash && (stayDown || t < FALL.struggle + 60);
  if (groggy) {
    const [hx, hy, hw, hh] = act.head;
    const [sx, sy] = applyXform(hx + hw / 2, hy + hh / 2, m);
    for (let i = 0; i < 3; i++) {
      const a = clock / 150 + (i * Math.PI * 2) / 3;
      const x = Math.round(sx + Math.cos(a) * 7);
      const y = Math.round(sy - 7 + Math.sin(a) * 2.5);
      ctx.globalAlpha = 1;
      ctx.fillStyle = i === 1 ? '#ffffff' : '#fde047';
      ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillRect(x - 1, y, 3, 1);
    }
  }
  // Sweat flicks off while it struggles up.
  if (!stayDown && t >= FALL.elbow && t < FALL.total) {
    const [hx, hy, hw] = act.head;
    const [sx, sy] = applyXform(hx + hw, hy + 3, m);
    const u = ((t - FALL.elbow) / 220) % 1;
    ctx.globalAlpha = 1 - u;
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(Math.round(sx + 2 + u * 4), Math.round(sy - 2 + u * u * 6), 1, 2);
  }
  ctx.globalAlpha = 1;
}

/** Final blow: the boss crashes down, then bursts into pixels that blow away, leaving rubble and embers. */
function drawDefeatRubble(ctx: CanvasRenderingContext2D, bossId: BossArchetypeId, alpha: number, clock: number) {
  if (alpha <= 0) return;
  const ember = BACKDROP_PALETTES[bossId][4];
  ctx.globalAlpha = alpha;
  ctx.fillStyle = OUTLINE;
  for (const [x, y, w, h] of [[20, 34, 28, 10], [25, 31, 16, 5], [16, 38, 6, 6], [46, 37, 6, 7]]) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1e1b29';
  ctx.fillRect(21, 35, 26, 8);
  ctx.fillRect(26, 32, 14, 4);
  ctx.fillStyle = '#334155';
  ctx.fillRect(22, 36, 18, 5);
  ctx.fillRect(27, 33, 9, 3);
  for (let i = 0; i < 4; i++) {
    const u = ((clock / 900 + i * 0.27) % 1);
    ctx.globalAlpha = alpha * (1 - u);
    ctx.fillStyle = ember;
    ctx.fillRect(18 + i * 9, Math.round(38 - u * 16), 1, 2);
  }
  ctx.globalAlpha = 1;
}

/** Aura colors of the hidden shadow boss. */
const SHADOW_AURA = ['#0b0614', '#7f1d1d', '#ef4444'] as const;

/** Hidden boss: the body sinks into a black shadow, only the outline glints and the eyes burn red. */
function paintShadowForm(b: CanvasRenderingContext2D, act: BossActing, dx: number, dy: number, clock: number) {
  b.save();
  b.globalCompositeOperation = 'source-atop';
  b.globalAlpha = 0.82;
  b.fillStyle = '#0b0614';
  b.fillRect(0, 0, W, H);
  b.restore();
  const glow = 0.7 + 0.3 * Math.sin(clock / 120);
  b.globalAlpha = glow;
  for (const [x, y, w] of act.eyes) {
    b.fillStyle = '#ef4444';
    b.fillRect(x + dx - 1, y + dy, w + 2, 1);
    b.fillStyle = '#fecaca';
    b.fillRect(x + dx, y + dy, w, 1);
  }
  b.globalAlpha = 1;
}

/** Second phase: the eyes burn with the boss's own glow and flicker. */
function paintEnragedEyes(b: CanvasRenderingContext2D, act: BossActing, dx: number, dy: number, clock: number) {
  if (Math.floor(clock / 140) % 5 === 0) return;
  for (const [x, y, w] of act.eyes) {
    b.fillStyle = '#ef4444';
    b.fillRect(x + dx - 1, y + dy, w + 2, 1);
    b.fillStyle = '#fff7ed';
    b.fillRect(x + dx, y + dy, w, 1);
  }
}

/**
 * The arena takes damage as the fight goes on (heavy blows, ultimates): drawn over the near backdrop layer
 * (480x78). Level 1 cracks the floor, 2 adds scorch marks and rubble, 3 brings a pillar down across the
 * background, 4 leaves craters with smoke rising. Fixed per boss so the damage never jumps around.
 */
export function drawArenaWear(canvas: HTMLCanvasElement | null, boss: number | BossArchetypeId, level: number, clockMs = 0) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  if (canvas.width !== 480) canvas.width = 480;
  if (canvas.height !== 78) canvas.height = 78;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 480, 78);
  if (level <= 0) return;
  const bossId = resolveBossId(boss);
  const pal = BACKDROP_PALETTES[bossId];
  const rng = mulberry(hashId(bossId) ^ 0x51ed27);
  const px = (c: string, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  // 1. Floor cracks spreading from the impact zones.
  const cracks = 3 + level * 3;
  for (let i = 0; i < cracks; i++) {
    let x = 40 + rng() * 400;
    let y = 67 + rng() * 6;
    let a = rng() < 0.5 ? 0 : Math.PI;
    for (let seg = 0; seg < 5 + Math.floor(rng() * 4); seg++) {
      a += (rng() - 0.5) * 1.2;
      const nx = x + Math.cos(a) * (4 + rng() * 6);
      const ny = Math.min(77, Math.max(66, y + Math.sin(a) * 2));
      plotLine(x, y, nx, ny, (cx, cy) => {
        px('#05060a', cx, cy);
        px(pal[4], cx, cy - 1);
      });
      x = nx;
      y = ny;
    }
  }
  if (level >= 2) {
    // 2. Scorch marks and chunks of broken floor.
    for (let i = 0; i < 4 + level * 2; i++) {
      const x = 30 + rng() * 420;
      const w = 10 + rng() * 18;
      ctx.globalAlpha = 0.55;
      px('#0b0b10', x, 67 + rng() * 4, w, 3);
      ctx.globalAlpha = 1;
      px(pal[3], x + rng() * w, 64 + rng() * 2, 3, 2);
      px(pal[2], x + rng() * w, 65, 2, 1);
    }
  }
  if (level >= 3) {
    // 3. A pillar snapped and fallen across the background.
    const fx = 120 + rng() * 220;
    for (let i = 0; i < 46; i++) {
      const y = 54 - i * 0.28;
      px(pal[2], fx + i, y, 2, 7);
      px(pal[3], fx + i, y, 2, 2);
    }
    px(pal[1], fx - 6, 58, 8, 8);
    px(pal[3], fx - 4, 58, 3, 2);
    for (let i = 0; i < 6; i++) px(pal[3], fx + 48 + rng() * 14, 62 + rng() * 4, 3, 2);
  }
  if (level >= 4) {
    // 4. Craters with smoke curling up.
    for (const cx of [90 + rng() * 60, 300 + rng() * 80]) {
      ctx.globalAlpha = 0.85;
      px('#05060a', cx - 14, 69, 28, 3);
      px(pal[4], cx - 12, 68, 24, 1);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 5; i++) {
        const u = ((clockMs / 1600 + i * 0.2) % 1);
        ctx.globalAlpha = (1 - u) * 0.45;
        px('#94a3b8', cx - 3 + Math.sin(u * 6 + i) * 4, 66 - u * 40, 4 + u * 4, 3);
      }
      ctx.globalAlpha = 1;
    }
  }
}

const SHATTER_MS = 520;

/**
 * Hurt flicker painted into an actor's own canvas (red tint, then white, every 70 ms). It replaces a CSS
 * filter animation that cost a style recalc and a GPU blur on every frame of the combo.
 */
export function paintHurtFlash(ctx: CanvasRenderingContext2D, clockMs: number): void {
  const white = Math.floor(clockMs / 70) % 2 === 1;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = white ? 0.75 : 0.55;
  ctx.fillStyle = white ? '#ffffff' : '#ef4444';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

export function drawBattleBoss(
  canvas: HTMLCanvasElement | null,
  boss: number | BossArchetypeId,
  pose: BossCombatPose = 'idle',
  frame = 0,
  opts: BossDrawOptions = {}
) {
  drawBattleBossBody(canvas, boss, pose, frame, opts);
  const ctx = canvas?.getContext('2d');
  // A downed boss lies without its props: they would hang in the air above it.
  if (ctx && pose !== 'fall' && pose !== 'defeated') {
    const id = resolveBossId(boss);
    drawBossProps(ctx, id, ACTING[id].body, BOSS_X, BOSS_Y, opts.clockMs ?? 0, Boolean(opts.enraged || opts.shadow));
  }
  if (ctx && pose === 'hit') paintHurtFlash(ctx, opts.clockMs ?? 0);
}

function drawBattleBossBody(
  canvas: HTMLCanvasElement | null,
  boss: number | BossArchetypeId,
  pose: BossCombatPose = 'idle',
  frame = 0,
  opts: BossDrawOptions = {}
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  if (canvas.width !== BOSS_W) canvas.width = BOSS_W;
  if (canvas.height !== BOSS_H) canvas.height = BOSS_H;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, BOSS_W, BOSS_H);
  ctx.translate(BOSS_X, BOSS_Y);

  const bossId = resolveBossId(boss);
  const spritePose: CombatActorPose = pose === 'flex' ? 'windup' : pose === 'laugh' ? 'idle' : pose === 'fall' ? 'hit' : pose;
  if (drawSpriteSheetFrame(ctx, BOSS_SPRITE_SHEETS[bossId], spritePose, frame, W, H)) {
    return;
  }

  const f = Number.isFinite(frame) ? Math.abs(Math.trunc(frame)) : 0;
  const t = Math.max(0, Number.isFinite(opts.poseMs) ? opts.poseMs as number : f * 90);
  const clock = Number.isFinite(opts.clockMs) ? opts.clockMs as number : t;
  const damage: BossDamage = opts.damage ?? 0;
  const act = ACTING[bossId];
  const [bx, by, bw, bh] = act.body;
  const pulse = pose === 'idle' || pose === 'laugh' ? Math.floor(clock / 450) % 2 : f % 2;

  // Limb offsets (as before), plus the acting moves.
  let dx = 0;
  let dy = 0;
  if (pose === 'idle') dy = pulse === 1 ? -1 : 0;
  else if (pose === 'dash') { dx = -3; dy = -1; }
  else if (pose === 'windup') { dx = 2; dy = -1; }
  else if (pose === 'attack') { dx = -4; }
  else if (pose === 'hit') { dx = 3; dy = -1; }
  else if (pose === 'stunned') { dy = 1; }
  else if (pose === 'flex') { dy = 1; }
  else if (pose === 'laugh') { dy = Math.floor(t / 115) % 2 === 0 ? -1 : 0; }

  const stayDown = pose === 'defeated';
  const falling = pose === 'fall' || pose === 'defeated';
  const flexK = pose === 'flex' ? easeOut(clamp01(t / 200)) : 0;

  // Pose transform applied to the whole sprite (pivot at the feet).
  let xf: PoseXform = { angle: 0, tx: 0, ty: 0, sx: 1, sy: 1, px: bx + bw / 2, py: FLOOR };
  if (falling) {
    xf = fallXform(xf, act.body, fallFrame(t, stayDown));
  } else if (pose === 'flex') {
    xf.sx = 1 + 0.07 * flexK;
    xf.sy = 1 - 0.05 * flexK;
    xf.tx = (Math.floor(clock / 38) % 2 ? 1 : -1) * flexK;
  } else if (pose === 'laugh') {
    // Throws its head back and rocks with laughter.
    xf.angle = 0.06 + 0.05 * Math.sin(t / 75);
  } else if (pose === 'hit') {
    xf.angle = 0.1 * Math.max(0.3, 1 - t / 260);
    xf.tx = Math.floor(t / 45) % 2 ? 1 : 0;
  } else if (pose === 'stunned') {
    xf.angle = 0.05 * Math.sin(clock / 180);
  } else if (pose === 'attack') {
    xf.angle = -0.08;
  } else if (pose === 'windup') {
    xf.angle = 0.06;
  } else if (pose === 'dash') {
    xf.angle = -0.12;
  }

  if (pose === 'dash') {
    const streak = BACKDROP_PALETTES[bossId][4];
    ctx.fillStyle = streak;
    ctx.fillRect(54, 16, 8, 1);
    ctx.fillRect(56, 24, 7, 1);
    ctx.fillRect(53, 32, 9, 1);
  }

  if (flexK > 0) drawFlexAura(ctx, act, flexK, clock);
  else if ((opts.enraged || opts.shadow) && !falling) drawFlexAura(ctx, opts.shadow ? { ...act, aura: SHADOW_AURA } : act, 0.35 + 0.1 * Math.sin(clock / 260), clock);

  const shatter = pose === 'defeated' ? clamp01((t - SHATTER_AT) / SHATTER_MS) : 0;
  if (shatter >= 1) {
    drawDefeatRubble(ctx, bossId, 1, clock);
    return;
  }

  // Paint the body, face and cracks into the sprite buffer.
  const buf = scratch(0);
  const b = buf?.getContext('2d');
  if (!buf || !b) return;
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.globalAlpha = 1;
  b.globalCompositeOperation = 'source-over';
  b.imageSmoothingEnabled = false;
  b.clearRect(0, 0, W, H);
  paintBody(b, bossId, spritePose, pulse, dx, dy);
  const mood: FaceMood = pose === 'laugh' ? 'laugh'
    : pose === 'flex' ? 'flex'
      : falling && t >= FALL.land && (stayDown || t < FALL.struggle) ? 'dazed'
        : pose === 'hit' || falling ? 'hurt'
          : null;
  paintFace(b, bossId, mood, t, dx, dy);
  drawCracks(b, bossId, damage, clock, dx, dy);
  if (opts.shadow) paintShadowForm(b, act, dx, dy, clock);
  else if (opts.enraged) paintEnragedEyes(b, act, dx, dy, clock);
  if ((pose === 'hit' && Math.floor(t / 60) % 2 === 0) || (pose === 'fall' && t < FALL.recoil)) {
    // White hit flash on the silhouette itself.
    b.globalCompositeOperation = 'source-atop';
    b.globalAlpha = 0.75;
    b.fillStyle = '#ffffff';
    b.fillRect(0, 0, W, H);
    b.globalAlpha = 1;
    b.globalCompositeOperation = 'source-over';
  }

  // Afterimages trailing the body while it is thrown through the air.
  if (falling && t >= FALL.recoil && t < FALL.land) {
    for (const [lag, alpha] of [[70, 0.14], [35, 0.28]] as const) {
      const g = fallXform(xf, act.body, fallFrame(Math.max(0, t - lag), stayDown));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(0, FLOOR);
      ctx.scale(1, g.flat ?? 1);
      ctx.translate(0, -FLOOR);
      ctx.translate(g.px + g.tx, g.py + g.ty);
      ctx.rotate(g.angle);
      ctx.scale(g.sx, g.sy);
      ctx.translate(-g.px, -g.py);
      ctx.drawImage(buf, 0, 0);
      ctx.restore();
    }
  }

  // Composite the buffer with the pose transform.
  ctx.save();
  ctx.translate(0, FLOOR);
  ctx.scale(1, xf.flat ?? 1);
  ctx.translate(0, -FLOOR);
  ctx.translate(xf.px + xf.tx, xf.py + xf.ty);
  ctx.rotate(xf.angle);
  ctx.scale(xf.sx, xf.sy);
  ctx.translate(-xf.px, -xf.py);
  if (shatter > 0) {
    // The body flashes and dissolves from the top down while its pixels blow away.
    ctx.globalAlpha = 1 - shatter;
  }
  ctx.drawImage(buf, 0, 0);
  ctx.restore();

  if (shatter > 0) {
    const pal = BACKDROP_PALETTES[bossId];
    const rng = mulberry(hashId(bossId) ^ 0x9e3779b9);
    for (let i = 0; i < 40; i++) {
      const sx = bx + rng() * bw;
      const sy = by + rng() * bh;
      const [wx, wy] = applyXform(sx, sy, xf);
      const vx = (rng() - 0.3) * 30;
      const vy = -10 - rng() * 30;
      const x = wx + vx * shatter;
      const y = wy + vy * shatter + 18 * shatter * shatter;
      ctx.globalAlpha = 1 - shatter;
      ctx.fillStyle = i % 4 === 0 ? '#ffffff' : i % 2 ? pal[5] : pal[4];
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.globalAlpha = 1;
    drawDefeatRubble(ctx, bossId, shatter, clock);
    return;
  }

  if (!falling) drawCrackDebris(ctx, bossId, damage, clock, dx + xf.tx, dy);
  if (flexK > 0) drawFlexFx(ctx, bossId, act, flexK, clock, xf);
  if (pose === 'laugh') drawLaughFx(ctx, bossId, act, t, clock, xf);
  if (falling) drawFallFx(ctx, act, t, clock, xf, stayDown);

  if (pose === 'stunned') {
    const orbitA = (f % 4) * 4;
    const orbitB = ((f + 2) % 4) * 4;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(28 + orbitA, 3, 3, 2);
    ctx.fillRect(44 - orbitB, 5, 3, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(29 + orbitA, 3, 1, 1);
    ctx.fillRect(45 - orbitB, 5, 1, 1);
  }
}
