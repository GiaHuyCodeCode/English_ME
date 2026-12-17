// Draws the 96x72 bosses. Every frame of a pose is rasterised once and kept; a redraw is then a drawImage plus
// the few loose pixels that move (aura, grit, stars, dust, the shatter), so the big art costs less to show
// than the old rect-by-rect sprite did.
import {
  BACKDROP_PALETTES, FALL, SHATTER_AT, SHATTER_MS, fallFrame, paintHurtFlash, resolveBossId,
  type BossCombatPose, type BossDamage, type BossDrawOptions,
} from '../boss-art';
import type { BossArchetypeId } from '../boss-stages';
import { HD_FLOOR, HD_H, HD_W } from './painter';
import { paintBossPixels } from './pixels';
import { getPixelStyle } from '../../../../lib/pixel-style';
import { POSE_FRAMES, type HdPose } from './rig';

export { HD_H, HD_W } from './painter';

/** Outer, inner and core tones for each boss's restrained phase aura. */
const AURA: Record<BossArchetypeId, readonly [string, string, string]> = {
  spectral_lich: ['#0284c7', '#22d3ee', '#e0f2fe'],
  magma_demon: ['#b91c1c', '#f97316', '#fef08a'],
  crimson_juggernaut: ['#7f1d1d', '#ef4444', '#fecaca'],
  shadow_monarch: ['#3b0764', '#a855f7', '#f5f3ff'],
  curse_king: ['#881337', '#f43f5e', '#ffe4e6'],
  six_eyed_swordsman: ['#581c87', '#c084fc', '#fdf4ff'],
  ant_emperor: ['#365314', '#84cc16', '#ecfccb'],
  storm_dragon: ['#0369a1', '#38bdf8', '#fef08a'],
};
const SHADOW_AURA = ['#0b0614', '#7f1d1d', '#ef4444'] as const;

interface Sprite {
  canvas: HTMLCanvasElement;
  box: readonly [number, number, number, number];
  /** Outline points of the solid body (loose sparks and grit left out): what touches the floor when it lies down. */
  hull: readonly (readonly [number, number])[];
}
interface Look { phase: 1 | 2; damage: BossDamage; shadow: boolean }

/** Frames of the last two bosses: the one on stage and the one just beaten. */
const cache = new Map<BossArchetypeId, Map<string, Sprite>>();

function sprite(bossId: BossArchetypeId, pose: HdPose, frame: number, look: Look): Sprite | null {
  if (typeof document === 'undefined') return null;
  let frames = cache.get(bossId);
  if (!frames) {
    frames = new Map();
    cache.set(bossId, frames);
    if (cache.size > 2) cache.delete(cache.keys().next().value as BossArchetypeId);
  }
  const style = getPixelStyle();
  const key = `${style}|${pose}|${frame}|${look.phase}|${look.damage}|${look.shadow ? 1 : 0}`;
  let found = frames.get(key);
  if (found) return found;
  const px = paintBossPixels(bossId, pose, frame, { ...look, style });
  const canvas = document.createElement('canvas');
  canvas.width = HD_W;
  canvas.height = HD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(HD_W, HD_H);
  new Uint32Array(image.data.buffer).set(px);
  ctx.putImageData(image, 0, 0);
  let x0 = HD_W, y0 = HD_H, x1 = 0, y1 = 0;
  for (let i = 0; i < px.length; i++) {
    if (!px[i]) continue;
    const x = i % HD_W, y = (i / HD_W) | 0;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x + 1);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y + 1);
  }
  const solid = (x: number, y: number) => x >= 0 && x < HD_W && y >= 0 && y < HD_H && px[y * HD_W + x] !== 0;
  const hull: [number, number][] = [];
  for (let y = 0; y < HD_H; y++) {
    let first = -1, last = -1;
    for (let x = 0; x < HD_W; x++) {
      if (!solid(x, y) || Number(solid(x - 1, y)) + Number(solid(x + 1, y)) + Number(solid(x, y - 1)) + Number(solid(x, y + 1)) < 3) continue;
      if (first < 0) first = x;
      last = x;
    }
    if (first >= 0) hull.push([first, y], [last + 1, y], [first, y + 1], [last + 1, y + 1]);
  }
  found = { canvas, box: [x0, y0, x1, y1], hull: hull.length ? hull : [[x0, y0], [x1, y1]] };
  frames.set(key, found);
  return found;
}

const lookOf = (opts: BossDrawOptions): Look => ({ phase: opts.enraged ? 2 : 1, damage: opts.damage ?? 0, shadow: Boolean(opts.shadow) });

let warmTimer: ReturnType<typeof setTimeout> | null = null;

/** Paints the boss's frames one per tick while nothing else runs, so a new pose never costs a hitch mid-fight. */
/** Stops a warm-up in progress, so it never paints on the main thread while an exchange plays. */
export function stopHdBossWarm() {
  if (warmTimer) clearTimeout(warmTimer);
  warmTimer = null;
}

export function prewarmHdBoss(boss: number | BossArchetypeId, opts: BossDrawOptions = {}) {
  if (typeof document === 'undefined') return;
  const bossId = resolveBossId(boss);
  const look = lookOf(opts);
  const jobs: [HdPose, number][] = [];
  for (const [pose, count] of Object.entries(POSE_FRAMES) as [HdPose, number][]) for (let f = 0; f < count; f++) jobs.push([pose, f]);
  if (warmTimer) clearTimeout(warmTimer);
  const step = () => {
    const job = jobs.shift();
    if (!job) {
      warmTimer = null;
      return;
    }
    sprite(bossId, job[0], job[1], look);
    warmTimer = setTimeout(step, 16);
  };
  warmTimer = setTimeout(step, 120);
}

/** Which of the pose's frames the clock is on. */
function frameOf(pose: HdPose, t: number, clock: number, enraged: boolean): number {
  const beat: Record<HdPose, number> = {
    idle: enraged ? 120 : 160, dash: 1, windup: 85, attack: 34, hit: 50, stunned: 130, laugh: 115, flex: 60, down: 1,
  };
  const time = pose === 'idle' ? clock : t;
  return Math.floor(time / beat[pose]) % POSE_FRAMES[pose];
}

function rect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function groundShadow(ctx: CanvasRenderingContext2D, half: number, centre: number) {
  ctx.globalAlpha = 0.42;
  rect(ctx, '#02030a', centre - half + 4, HD_FLOOR - 1, half * 2 - 8, 1);
  rect(ctx, '#02030a', centre - half, HD_FLOOR, half * 2, 2);
  rect(ctx, '#02030a', centre - half + 6, HD_FLOOR + 2, half * 2 - 12, 1);
  ctx.globalAlpha = 1;
}

/** A compact halo and one recognizable signature motif per boss, kept behind the silhouette. */
function aura(ctx: CanvasRenderingContext2D, bossId: BossArchetypeId, colors: readonly [string, string, string], strength: number, clock: number) {
  const tick = Math.floor(clock / 100) % 4;
  const pulse = [0.7, 0.88, 1, 0.82][tick] * strength;
  ctx.save();
  ctx.globalAlpha = 0.28 * pulse;
  ctx.strokeStyle = colors[0];
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(48, 47, 31, 28, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.68 * pulse;
  ctx.fillStyle = colors[1];
  const mark = (x: number, y: number, w = 2, h = 2) => ctx.fillRect(x, y, w, h);
  const slash = (points: readonly (readonly [number, number])[], color = colors[1]) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
  };
  switch (bossId) {
    case 'spectral_lich':
      for (const [x, y] of [[24, 31], [35, 21], [48, 17], [61, 21], [72, 31]] as const) mark(x, y + tick % 2, 2, 3);
      break;
    case 'magma_demon':
      for (const [x, h] of [[30, 8], [48, 13], [66, 8]] as const) {
        mark(x, 42 - h - tick % 3, 3, h + 2);
        mark(x + 1, 41 - h - tick % 3, 1, h);
      }
      break;
    case 'crimson_juggernaut':
      slash([[19, 34], [26, 27], [32, 32], [39, 23]], colors[2]);
      slash([[57, 23], [64, 32], [70, 27], [77, 34]], colors[2]);
      break;
    case 'shadow_monarch':
      slash([[23, 48], [28, 35], [35, 29]], colors[2]);
      slash([[73, 48], [68, 35], [61, 29]], colors[2]);
      mark(47, 16 + tick % 2);
      break;
    case 'curse_king':
      for (const [x, y] of [[26, 30], [35, 22], [61, 22], [70, 30]] as const) {
        mark(x, y, 4, 1);
        mark(x + 1, y - 2, 1, 5);
      }
      break;
    case 'six_eyed_swordsman':
      slash([[22, 39], [39, 24], [52, 17]], colors[2]);
      slash([[74, 39], [57, 24], [44, 17]], '#ffffff');
      break;
    case 'ant_emperor':
      slash([[45, 32], [34, 21], [23, 18], [17, 25]], colors[2]);
      slash([[51, 32], [62, 21], [73, 18], [79, 25]], colors[2]);
      break;
    case 'storm_dragon':
      slash([[26, 47], [33, 38], [29, 34], [40, 22]], colors[2]);
      slash([[70, 47], [63, 38], [67, 34], [56, 22]], '#ffffff');
      break;
  }
  ctx.restore();
}

const lastDrawn = new WeakMap<HTMLCanvasElement, string>();

export function drawHdBoss(
  canvas: HTMLCanvasElement | null,
  boss: number | BossArchetypeId,
  pose: BossCombatPose = 'idle',
  frame = 0,
  opts: BossDrawOptions = {}
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  const bossId = resolveBossId(boss);
  const look = lookOf(opts);
  const f = Number.isFinite(frame) ? Math.abs(Math.trunc(frame)) : 0;
  const t = Math.max(0, Number.isFinite(opts.poseMs) ? opts.poseMs as number : f * 90);
  const clock = Number.isFinite(opts.clockMs) ? opts.clockMs as number : t;
  const enraged = Boolean(opts.enraged);

  const falling = pose === 'fall' || pose === 'defeated';
  const stayDown = pose === 'defeated';
  const body: HdPose = !falling ? pose as HdPose : t < FALL.land ? 'hit' : stayDown || t < FALL.struggle ? 'down' : 'idle';
  const index = frameOf(body, t, clock, enraged);
  const flames = pose === 'flex' || ((enraged || look.shadow) && !falling);
  const moving = falling || pose === 'dash' || pose === 'hit' || pose === 'stunned' || pose === 'laugh';
  const signature = [getPixelStyle(), bossId, body, index, look.phase, look.damage, look.shadow ? 1 : 0, pose,
    flames || look.damage > 0 ? Math.floor(clock / 90) : 0, moving ? Math.floor(t / 16) : 0].join('|');
  if (canvas.width === HD_W && canvas.height === HD_H && lastDrawn.get(canvas) === signature) return;

  if (canvas.width !== HD_W) canvas.width = HD_W;
  if (canvas.height !== HD_H) canvas.height = HD_H;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, HD_W, HD_H);

  const art = sprite(bossId, body, index, look);
  if (!art) return;
  lastDrawn.set(canvas, signature);
  const colors = look.shadow ? SHADOW_AURA : AURA[bossId];
  const shatter = stayDown ? Math.min(1, Math.max(0, (t - SHATTER_AT) / SHATTER_MS)) : 0;

  groundShadow(ctx, look.shadow || enraged ? 40 : 32, 50);
  if (flames) aura(ctx, bossId, colors, pose === 'flex' ? Math.min(1, t / 200) : 0.62, clock);

  const [x0, y0, x1, y1] = art.box;
  /** Where the knocked-down body goes at time `at`: tipped back, its lowest corner on the floor. */
  const place = (at: number) => {
    const fr = fallFrame(at, stayDown);
    const px = (x0 + x1) / 2, py = (y0 + y1) / 2;
    const cos = Math.cos(fr.angle), sin = Math.sin(fr.angle);
    const points = art.hull.map(([x, y]) => {
      const lx = (x - px) * fr.sx, ly = (y - py) * fr.sy;
      return [px + lx * cos - ly * sin, py + lx * sin + ly * cos];
    });
    const low = Math.max(...points.map((c) => c[1])), high = Math.min(...points.map((c) => c[1]));
    const left = Math.min(...points.map((c) => c[0])), right = Math.max(...points.map((c) => c[0]));
    let tx = fr.slide * 1.5;
    if (right + tx > HD_W) tx = HD_W - right;
    if (left + tx < 0) tx = -left;
    const down = Math.min(1, Math.max(0, fr.angle / 1.22));
    // Never thrown out of the top of its own canvas.
    return { fr, px, py, tx, ty: Math.max(-high, HD_FLOOR + 1 - low - fr.lift), flat: 1 - 0.3 * down * down };
  };
  const stamp = (at: ReturnType<typeof place> | null, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (at) {
      ctx.translate(0, HD_FLOOR);
      ctx.scale(1, at.flat);
      ctx.translate(0, -HD_FLOOR);
      ctx.translate(at.px + at.tx, at.py + at.ty);
      ctx.rotate(at.fr.angle);
      ctx.scale(at.fr.sx, at.fr.sy);
      ctx.translate(-at.px, -at.py);
    }
    ctx.drawImage(art.canvas, 0, 0);
    ctx.restore();
  };

  if (shatter < 1) {
    if (falling && t >= FALL.recoil && t < FALL.land) {
      stamp(place(Math.max(0, t - 70)), 0.14);
      stamp(place(Math.max(0, t - 35)), 0.28);
    }
    stamp(falling ? place(t) : null, 1 - shatter);
  }

  if (shatter > 0) {
    // The body bursts: its own pixels fly off, then rubble is all that is left.
    const at = place(t);
    const cos = Math.cos(at.fr.angle), sin = Math.sin(at.fr.angle);
    const palette = BACKDROP_PALETTES[bossId];
    if (shatter < 1) {
      for (let i = 0; i < 90; i++) {
        const sx = x0 + ((i * 37) % Math.max(1, x1 - x0)), sy = y0 + ((i * 53) % Math.max(1, y1 - y0));
        const lx = sx - at.px, ly = sy - at.py;
        const wx = at.px + lx * cos - ly * sin + at.tx, wy = at.py + lx * sin + ly * cos + at.ty;
        ctx.globalAlpha = 1 - shatter;
        rect(ctx, i % 4 === 0 ? '#ffffff' : i % 2 ? palette[5] : palette[4], wx + (((i * 17) % 40) - 14) * shatter, wy - (8 + ((i * 29) % 34)) * shatter + 26 * shatter * shatter, i % 3 ? 1 : 2, 1);
      }
    }
    ctx.globalAlpha = shatter;
    for (let i = 0; i < 18; i++) {
      const x = 22 + ((i * 23) % 60);
      rect(ctx, i % 3 === 0 ? palette[4] : palette[3], x, HD_FLOOR - 1 - ((i * 7) % 4), 2 + (i % 4), 2 + (i % 2));
    }
    ctx.globalAlpha = 1;
    return;
  }

  if (falling && t >= FALL.land && t < FALL.skid) {
    // Dust thrown up where it hit.
    const k = (t - FALL.land) / (FALL.skid - FALL.land);
    ctx.globalAlpha = 0.7 * (1 - k);
    for (let i = 0; i < 10; i++) rect(ctx, '#cbd5e1', 26 + i * 6 + (i - 5) * k * 8, HD_FLOOR - 2 - ((i * 5) % 6) * k - k * 4, 3, 2);
    ctx.globalAlpha = 1;
  }
  if (look.damage > 0 && !falling) {
    const palette = BACKDROP_PALETTES[bossId];
    for (let i = 0; i < look.damage * 3; i++) {
      const u = ((clock / 700 + i * 0.37) % 1 + 1) % 1;
      rect(ctx, i % 2 ? palette[4] : palette[3], 30 + ((i * 29) % 42), 34 + u * 34, i % 3 ? 1 : 2, 2);
    }
  }
  if (pose === 'dash') {
    for (const [y, x] of [[22, 80], [34, 84], [46, 78], [58, 82]] as const) rect(ctx, BACKDROP_PALETTES[bossId][4], x - (Math.floor(t / 40) % 3) * 2, y, 12, 1);
  }
  if (pose === 'laugh') {
    // Short strokes beside the head, ringing with each bark of laughter.
    const beat = Math.floor(t / 115) % 2;
    for (const [x, y, dx] of [[26, 12, -1], [24, 20, -1], [72, 10, 1], [74, 18, 1]] as const) {
      rect(ctx, '#f8fafc', x + dx * beat * 2, y, 4, 1);
      rect(ctx, colors[1], x + dx * beat * 2 + dx, y + 2, 3, 1);
    }
  }
  if (pose === 'stunned' || (falling && body === 'down')) {
    const top = Math.max(2, falling ? 24 : y0 + 2);
    for (let i = 0; i < 3; i++) {
      const a = clock / 260 + (i * Math.PI * 2) / 3;
      const x = (falling ? 66 : 47) + Math.cos(a) * 15, y = top + Math.sin(a) * 3;
      rect(ctx, '#fde047', x - 1, y, 3, 1);
      rect(ctx, '#fde047', x, y - 1, 1, 3);
      rect(ctx, '#ffffff', x, y);
    }
  }
  if (pose === 'hit' || (pose === 'fall' && t < FALL.recoil)) paintHurtFlash(ctx, clock);
}
