import {
  BOSS_ATTACK_HITS,
  BOSS_ULTIMATE_HITS,
  type BossSkillId,
  type BossUltimateId,
} from './combat-engine';
import type { Particle } from './BattleVfxCanvas';

/**
 * Boss attacks (the hero answered wrong): each boss's three normal moves and its rage ultimate, drawn as
 * loudly as the hero's combos: a power-up, the technique name called out, a signature effect per move, and
 * impact particles, flashes and floor hits on every blow. Moves borrow from the manga/manhwa each boss is
 * inspired by (Overlord, One Piece, Attack on Titan, Solo Leveling, Jujutsu Kaisen, Demon Slayer).
 */

type Colors = readonly [string, string, string];

interface MoveInfo {
  name: string;
  /** Main, accent, white-hot core. */
  colors: Colors;
  /** What each blow throws off on impact. */
  hit: readonly HitKind[];
}

type HitKind = 'slash' | 'claw' | 'cross' | 'ring' | 'bolt' | 'pillar' | 'spike' | 'crescent' | 'orb' | 'glyph' | 'ember' | 'petal' | 'dust' | 'grid';

export const BOSS_MOVES: Record<BossSkillId, MoveInfo> = {
  soulReap: { name: 'TỬ THẦN LƯỠI HÁI!', colors: ['#0284c7', '#22d3ee', '#e0f2fe'], hit: ['crescent', 'orb', 'slash'] },
  azurePhantomBolt: { name: 'SONG LONG LÔI ĐIỆN!', colors: ['#0284c7', '#38bdf8', '#ffffff'], hit: ['bolt', 'ring', 'orb'] },
  necroticNova: { name: 'HẮC TINH TỬ VONG!', colors: ['#0e7490', '#22d3ee', '#ecfeff'], hit: ['ring', 'glyph', 'orb'] },
  magmaClaw: { name: 'ĐẠI PHÚN HỎA!', colors: ['#b91c1c', '#f97316', '#fde047'], hit: ['ember', 'ring', 'dust'] },
  infernoManeRoar: { name: 'HỐNG HỎA SƯ VƯƠNG!', colors: ['#dc2626', '#fb923c', '#fef08a'], hit: ['ember', 'ring'] },
  volcanicEruption: { name: 'HỎA SƠN BẠO PHÁT!', colors: ['#991b1b', '#f97316', '#fde047'], hit: ['pillar', 'ember', 'dust'] },
  shieldRam: { name: 'THIẾT GIÁP XUNG PHONG!', colors: ['#7f1d1d', '#ef4444', '#fecaca'], hit: ['ring', 'dust', 'slash'] },
  runeGauntletSmash: { name: 'THIẾT QUYỀN ĐỊA CHẤN!', colors: ['#991b1b', '#f87171', '#fde047'], hit: ['spike', 'ring', 'dust'] },
  crimsonOverdrive: { name: 'HUYẾT RUNE PHÁO!', colors: ['#b91c1c', '#ef4444', '#fff1f2'], hit: ['cross', 'glyph', 'ember'] },
  shadowLegion: { name: 'ĐẠO QUÂN BÓNG TỐI!', colors: ['#3b0764', '#a855f7', '#f5f3ff'], hit: ['spike', 'orb', 'slash'] },
  shadowExchange: { name: 'HOÁN ĐỔI BÓNG!', colors: ['#4c1d95', '#c084fc', '#ffffff'], hit: ['cross', 'slash', 'dust'] },
  rulerAuthority: { name: 'QUYỀN NĂNG THỐNG TRỊ!', colors: ['#581c87', '#a78bfa', '#f5f3ff'], hit: ['ring', 'glyph'] },
  curseCleave: { name: 'GIẢI!', colors: ['#9f1239', '#f43f5e', '#ffffff'], hit: ['slash', 'cross', 'petal'] },
  dismantleGrid: { name: 'PHÂN TÁCH!', colors: ['#881337', '#fb7185', '#ffffff'], hit: ['grid', 'petal'] },
  flameArrow: { name: 'KHAI · HỎA TIỄN!', colors: ['#c2410c', '#f97316', '#fef9c3'], hit: ['pillar', 'ember', 'ring'] },
  moonCrescent: { name: 'NGUYỆT THỨC · ÁM NGUYỆT!', colors: ['#6b21a8', '#c084fc', '#fdf4ff'], hit: ['crescent', 'slash'] },
  moonDragonTail: { name: 'NGUYỆT THỨC · LONG VĨ!', colors: ['#581c87', '#e879f9', '#ffffff'], hit: ['crescent', 'ring'] },
  crescentFlurry: { name: 'NGUYỆT THỨC · CÔ NGUYỆT!', colors: ['#7e22ce', '#f0abfc', '#ffffff'], hit: ['crescent', 'cross'] },
  antRush: { name: 'HẮC KIẾN XUNG KÍCH!', colors: ['#365314', '#84cc16', '#ecfccb'], hit: ['claw', 'dust'] },
  clawFrenzy: { name: 'LOẠN TRẢO VƯƠNG!', colors: ['#3f6212', '#a3e635', '#f7fee7'], hit: ['claw', 'petal'] },
  royalRoar: { name: 'VƯƠNG HỐNG!', colors: ['#365314', '#bef264', '#ffffff'], hit: ['ring', 'dust'] },
  dragonThunder: { name: 'THIÊN LÔI LONG TRẢO!', colors: ['#0369a1', '#38bdf8', '#fef08a'], hit: ['bolt', 'ring'] },
  thunderBagua: { name: 'LÔI MINH BÁT QUÁI!', colors: ['#075985', '#fde047', '#ffffff'], hit: ['bolt', 'glyph', 'dust'] },
  dragonTwister: { name: 'LONG QUYỂN PHONG!', colors: ['#0c4a6e', '#7dd3fc', '#fef08a'], hit: ['bolt', 'petal', 'dust'] },
};

export const BOSS_ULTIMATES: Record<BossUltimateId, MoveInfo> = {
  deathKnell: { name: 'CHUÔNG TỬ THẦN', colors: ['#0e7490', '#22d3ee', '#ecfeff'], hit: ['ring', 'orb', 'glyph'] },
  meteorVolcano: { name: 'LƯU TINH HỎA SƠN', colors: ['#991b1b', '#f97316', '#fde047'], hit: ['pillar', 'ember', 'dust'] },
  titanFall: { name: 'TITAN HÓA · THIẾT GIÁP', colors: ['#7f1d1d', '#fbbf24', '#ffffff'], hit: ['bolt', 'ring', 'dust'] },
  ariseLegion: { name: 'TRỖI DẬY!', colors: ['#3b0764', '#a855f7', '#f5f3ff'], hit: ['spike', 'slash', 'orb'] },
  malevolentShrine: { name: 'PHỤC MA NGỰ TRÙ TỬ', colors: ['#7f1d1d', '#f43f5e', '#ffffff'], hit: ['grid', 'cross', 'petal'] },
  moonbowCascade: { name: 'NGUYỆT THỨC THẬP LỤC', colors: ['#6b21a8', '#f0abfc', '#ffffff'], hit: ['crescent', 'ring'] },
  swarmApocalypse: { name: 'VẠN KIẾN TRIỀU VƯƠNG', colors: ['#365314', '#a3e635', '#f7fee7'], hit: ['claw', 'petal', 'dust'] },
  boroBreath: { name: 'LONG TỨC LÔI VIÊM', colors: ['#c2410c', '#fde047', '#ffffff'], hit: ['bolt', 'pillar', 'ember'] },
};

export interface BossFxState {
  particles: Particle[];
  lastHit: number;
  seed: number;
  flash: number;
  flashColor: string;
  bossIntro: boolean;
}

export interface BossFxArgs {
  progress: number;
  nowMs: number;
  width: number;
  height: number;
  size: number;
  hitIndex: number;
  /** Hero body center (the target), arena px. */
  hx: number;
  hy: number;
  /** Boss body center, arena px. */
  bx: number;
  by: number;
  floorY: number;
  skill: BossSkillId;
  ultimate: BossUltimateId | null;
}

function rnd(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Wide translucent stroke with a thin hot core: the house style for every energy line. */
function glow(ctx: CanvasRenderingContext2D, outer: string, core: string, w: number, path: () => void, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha * 0.4;
  ctx.strokeStyle = outer;
  ctx.lineWidth = w;
  ctx.beginPath();
  path();
  ctx.stroke();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = core;
  ctx.lineWidth = Math.max(1.5, w * 0.3);
  ctx.beginPath();
  path();
  ctx.stroke();
  ctx.restore();
}

/** Filled crescent blade (a moon slash), thick in the middle and sharp at both tips. */
function crescent(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, span: number, thick: number, color: string, core: string, alpha: number) {
  if (alpha <= 0.01 || r <= 1) return;
  const a0 = a - span / 2;
  const a1 = a + span / 2;
  const off = thick;
  ctx.save();
  ctx.globalAlpha = alpha * 0.55;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a1);
  ctx.arc(x - Math.cos(a) * off, y - Math.sin(a) * off, r, a1, a0, true);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = core;
  ctx.lineWidth = Math.max(1.5, thick * 0.25);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, a0 + 0.08, a1 - 0.08);
  ctx.stroke();
  ctx.restore();
}

function jagged(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, amp: number, seed: number, segs = 7) {
  ctx.moveTo(x0, y0);
  const nx = -(y1 - y0);
  const ny = x1 - x0;
  const len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < segs; i++) {
    const k = i / segs;
    const j = (rnd(seed + i * 3.7) - 0.5) * 2 * amp;
    ctx.lineTo(x0 + (x1 - x0) * k + (nx / len) * j, y0 + (y1 - y0) * k + (ny / len) * j);
  }
  ctx.lineTo(x1, y1);
}

function fist(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, hot: string, alpha: number, dir = -1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - s * 0.5, y - s * 0.42, s, s * 0.84, s * 0.22);
  ctx.fill();
  ctx.fillStyle = hot;
  for (let i = 0; i < 4; i++) ctx.fillRect(x + dir * s * 0.38 - s * 0.06, y - s * 0.36 + i * s * 0.2, s * 0.12, s * 0.12);
  ctx.globalAlpha = alpha * 0.8;
  // Forearm trailing behind the knuckles.
  ctx.fillRect(dir < 0 ? x + s * 0.5 : x - s * 0.85, y - s * 0.2, s * 0.35, s * 0.4);
  ctx.restore();
}

function skull(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.15, s * 0.5, Math.PI, 0);
  ctx.lineTo(x + s * 0.4, y + s * 0.25);
  ctx.lineTo(x - s * 0.4, y + s * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - s * 0.28, y + s * 0.2, s * 0.56, s * 0.25);
  ctx.fillStyle = '#020617';
  ctx.fillRect(x - s * 0.3, y - s * 0.15, s * 0.22, s * 0.22);
  ctx.fillRect(x + s * 0.08, y - s * 0.15, s * 0.22, s * 0.22);
  ctx.fillRect(x - s * 0.05, y + s * 0.1, s * 0.1, s * 0.1);
  for (let i = 0; i < 3; i++) ctx.fillRect(x - s * 0.2 + i * s * 0.16, y + s * 0.3, s * 0.05, s * 0.15);
  ctx.restore();
}

/** Armored shadow soldier rising out of the floor: helmet, spear, two glowing eyes. */
function soldier(ctx: CanvasRenderingContext2D, x: number, floor: number, h: number, rise: number, alpha: number, eye: string) {
  if (rise <= 0 || alpha <= 0.01) return;
  const top = floor - h * rise;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.rect(x - h, top - h * 0.6, h * 2, floor - top + h * 0.6);
  ctx.clip();
  ctx.fillStyle = '#12051f';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.22, floor);
  ctx.lineTo(x - h * 0.2, top + h * 0.3);
  ctx.lineTo(x - h * 0.13, top);
  ctx.lineTo(x + h * 0.13, top);
  ctx.lineTo(x + h * 0.2, top + h * 0.3);
  ctx.lineTo(x + h * 0.22, floor);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = eye;
  ctx.fillRect(x - h * 0.09, top + h * 0.1, h * 0.06, h * 0.03);
  ctx.fillRect(x + h * 0.03, top + h * 0.1, h * 0.06, h * 0.03);
  ctx.strokeStyle = '#c4b5fd';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.3, top + h * 0.5);
  ctx.lineTo(x - h * 0.55, top - h * 0.15);
  ctx.stroke();
  ctx.restore();
}

function ant(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, alpha: number, t: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x + s * 0.5, y, s * 0.4, s * 0.28, 0, 0, Math.PI * 2);
  ctx.ellipse(x, y, s * 0.22, s * 0.18, 0, 0, Math.PI * 2);
  ctx.ellipse(x - s * 0.4, y - s * 0.05, s * 0.25, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#bef264';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = color;
  const kick = Math.sin(t) * s * 0.12;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.12, y);
    ctx.lineTo(x + i * s * 0.25 + kick * (i % 2 ? 1 : -1), y + s * 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9f99d';
  ctx.fillRect(x - s * 0.55, y - s * 0.12, Math.max(1, s * 0.08), Math.max(1, s * 0.08));
  ctx.restore();
}

/** Local 0..1 time of blow `i`, starting `lead` before it lands and lasting `len`; -1 before it starts. */
function blowT(p: number, hits: readonly number[], i: number, lead = 0.07, len = 0.16): number {
  const start = hits[i] - lead;
  if (p < start) return -1;
  return clamp01((p - start) / len);
}

function darken(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, color = '5, 6, 12') {
  if (alpha <= 0.01) return;
  ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
  ctx.fillRect(0, 0, w, h);
}

/** Power-up before the blow: lines rushing into the boss and a ball of its energy growing in its hand. */
function drawCharge(ctx: CanvasRenderingContext2D, a: BossFxArgs, colors: Colors, k: number, big: boolean) {
  if (k <= 0) return;
  const { bx, by, size, nowMs } = a;
  ctx.save();
  ctx.strokeStyle = colors[1];
  ctx.lineWidth = big ? 2 : 1.5;
  const n = big ? 22 : 12;
  for (let i = 0; i < n; i++) {
    const ang = rnd(i * 7.3) * Math.PI * 2;
    const r0 = size * 0.5 + ((nowMs / (big ? 3 : 4) + i * 41) % (size * 2.2));
    ctx.globalAlpha = Math.min(1, k * 1.4) * 0.8;
    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(ang) * (r0 + size * 0.7), by + Math.sin(ang) * (r0 + size * 0.7));
    ctx.lineTo(bx + Math.cos(ang) * r0, by + Math.sin(ang) * r0);
    ctx.stroke();
  }
  const ox = bx - size * 0.55;
  const r = size * (0.12 + 0.3 * k) * (big ? 1.5 : 1);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = colors[0];
  ctx.beginPath();
  ctx.arc(ox, by, r * 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = colors[1];
  ctx.beginPath();
  ctx.arc(ox, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors[2];
  ctx.beginPath();
  ctx.arc(ox, by, r * 0.45 * (0.8 + 0.2 * Math.sin(nowMs / 40)), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Signature look of a normal move while its blows land. */
function drawMove(ctx: CanvasRenderingContext2D, a: BossFxArgs, info: MoveInfo) {
  const { progress: p, hx, hy, bx, by, size: S, nowMs, floorY, width } = a;
  const [c0, c1, c2] = info.colors;
  const hits = BOSS_ATTACK_HITS;
  const fade = p >= 0.76 ? Math.max(0, 1 - (p - 0.76) / 0.24) : 1;
  const each = (fn: (u: number, i: number) => void) => {
    for (let i = 0; i < hits.length; i++) {
      const u = blowT(p, hits, i);
      if (u >= 0 && u < 1) fn(u, i);
    }
  };

  switch (a.skill) {
    case 'soulReap':
      // A reaper's scythe swings three times, a ghost skull screams out of the last cut.
      each((u, i) => crescent(ctx, hx + S * 0.2, hy, S * 1.15, (i % 2 ? -0.5 : 0.5) + Math.PI + (u - 0.5) * 2.2 * (i % 2 ? -1 : 1), 1.5, S * 0.35, c1, c2, (1 - u) * fade));
      if (p > hits[2]) skull(ctx, hx, hy - S * 0.2 - (p - hits[2]) * S * 2, S * 0.9, c2, 0.85 * fade);
      break;
    case 'azurePhantomBolt':
      // Two lightning dragons coil out of the staff and bite into the hero.
      for (let d = 0; d < 2; d++) {
        const reach = clamp01((p - 0.28) / 0.14);
        if (reach <= 0) continue;
        const ex = bx + (hx - bx) * reach;
        glow(ctx, c0, c2, S * 0.4, () => {
          ctx.moveTo(bx - S * 0.5, by);
          for (let i = 1; i <= 12; i++) {
            const k = i / 12;
            const x = bx - S * 0.5 + (ex - bx + S * 0.5) * k;
            ctx.lineTo(x, by + (hy - by) * k + Math.sin(k * 9 + nowMs / 60 + d * Math.PI) * S * 0.45 * (1 - k * 0.5));
          }
        }, fade);
        ctx.fillStyle = c2;
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.arc(ex, hy + Math.sin(9 + nowMs / 60 + d * Math.PI) * S * 0.22, S * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      break;
    case 'necroticNova': {
      // A black star of negative energy flies over and collapses on the hero.
      const fly = clamp01((p - 0.28) / 0.11);
      const ox = bx + (hx - bx) * easeOut(fly);
      const oy = by + (hy - by) * fly - Math.sin(fly * Math.PI) * S * 0.6;
      if (p < hits[0] + 0.02) {
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(ox, oy, S * 0.38, 0, Math.PI * 2);
        ctx.fill();
        glow(ctx, c0, c1, S * 0.3, () => ctx.arc(ox, oy, S * 0.4, 0, Math.PI * 2), fade);
      }
      each((u) => {
        darken(ctx, width, a.height, 0.25 * (1 - u));
        glow(ctx, c0, c2, S * 0.3, () => ctx.arc(hx, hy, S * (0.3 + u * 1.6), 0, Math.PI * 2), (1 - u) * fade);
      });
      break;
    }
    case 'magmaClaw':
      // Giant magma fists punch in, dripping lava.
      each((u, i) => {
        const x = hx + S * 1.4 * (1 - easeOut(Math.min(1, u * 2.5))) + S * 0.1;
        fist(ctx, x, hy + (i - 1) * S * 0.25, S * (0.9 + 0.2 * i), '#7c2d12', c2, (1 - Math.max(0, u - 0.6) / 0.4) * fade);
        glow(ctx, c0, c1, S * 0.5, () => { ctx.moveTo(x + S * 0.5, hy + (i - 1) * S * 0.25); ctx.lineTo(x + S * 2, hy + (i - 1) * S * 0.25); }, (1 - u) * fade);
      });
      break;
    case 'infernoManeRoar': {
      // A cone of fire roars out of the mane and washes over the hero.
      const k = clamp01((p - 0.3) / 0.12);
      if (k > 0) {
        const tip = bx + (hx - S * 1.2 - bx) * k;
        const grad = ctx.createLinearGradient(bx, by, tip, by);
        grad.addColorStop(0, c2);
        grad.addColorStop(0.4, c1);
        grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.save();
        ctx.globalAlpha = 0.8 * fade;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - S * 0.4, by - S * 0.1);
        ctx.lineTo(tip, hy - S * (0.8 + 0.15 * Math.sin(nowMs / 50)));
        ctx.lineTo(tip, hy + S * (0.8 + 0.15 * Math.cos(nowMs / 50)));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      each((u) => glow(ctx, c0, c2, S * 0.25, () => ctx.arc(hx, hy, S * (0.4 + u), Math.PI * 0.5, Math.PI * 1.5), (1 - u) * fade));
      break;
    }
    case 'volcanicEruption':
      // The floor under the hero splits and three lava geysers burst up, rocks raining down.
      each((u, i) => {
        const x = hx + (i - 1) * S * 0.55;
        const h = S * 2.4 * easeOut(Math.min(1, u * 2.2));
        const w = S * 0.45 * (1 - u * 0.4);
        ctx.save();
        ctx.globalAlpha = (1 - u * 0.7) * fade;
        ctx.fillStyle = c0;
        ctx.fillRect(x - w, floorY - h, w * 2, h);
        ctx.fillStyle = c1;
        ctx.fillRect(x - w * 0.55, floorY - h, w * 1.1, h);
        ctx.fillStyle = c2;
        ctx.fillRect(x - w * 0.2, floorY - h, w * 0.4, h);
        ctx.restore();
      });
      break;
    case 'shieldRam':
      // Armored shoulder charge: a wall of red force with speed lines behind it.
      each((u) => {
        const x = hx + S * 0.45 - u * S * 0.3;
        glow(ctx, c0, c2, S * 0.6, () => { ctx.moveTo(x, hy - S); ctx.quadraticCurveTo(x - S * 0.45, hy, x, hy + S); }, (1 - u) * fade);
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.8 * fade;
        ctx.strokeStyle = c2;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
          const y = hy - S * 0.8 + i * S * 0.32;
          ctx.beginPath();
          ctx.moveTo(x + S * 0.3, y);
          ctx.lineTo(x + S * (1.2 + rnd(i) * 1.2), y);
          ctx.stroke();
        }
        ctx.restore();
      });
      break;
    case 'runeGauntletSmash':
      // The gauntlet comes down from above and the floor shatters.
      each((u, i) => {
        const drop = easeOut(Math.min(1, u * 3));
        fist(ctx, hx + (i - 1) * S * 0.3, a.height * -0.1 + (hy - a.height * -0.1) * drop, S * 1.1, '#1f2937', c1, (u < 0.7 ? 1 : (1 - u) / 0.3) * fade, 1);
        if (u > 0.33) {
          ctx.save();
          ctx.globalAlpha = (1 - u) * fade;
          ctx.strokeStyle = '#0b0b10';
          ctx.lineWidth = 2;
          for (let j = 0; j < 6; j++) {
            ctx.beginPath();
            jagged(ctx, hx, floorY, hx + (j - 2.5) * S * 0.6, floorY + (j % 2 ? 4 : 8), 3, j + i * 9, 4);
            ctx.stroke();
          }
          ctx.restore();
        }
      });
      break;
    case 'crimsonOverdrive': {
      // A rune circle spins up in front of the boss and fires a thick red beam.
      const k = clamp01((p - 0.22) / 0.1);
      if (k > 0) {
        const cx = bx - S * 0.8;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(cx, by);
        ctx.rotate(nowMs / 200);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, S * 0.7 * k, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          ctx.fillStyle = c2;
          ctx.fillRect(Math.cos(ang) * S * 0.7 * k - 2, Math.sin(ang) * S * 0.7 * k - 2, 4, 4);
        }
        ctx.restore();
      }
      if (p >= 0.33 && p < 0.72) {
        const w = S * (0.55 + 0.15 * Math.sin(nowMs / 30));
        glow(ctx, c0, c2, w * 1.6, () => { ctx.moveTo(bx - S * 0.8, by); ctx.lineTo(hx - S * 0.3, hy); }, fade);
      }
      break;
    }
    case 'shadowLegion':
      // Shadow soldiers rise out of the hero's own shadow and stab upward.
      each((u, i) => {
        soldier(ctx, hx + (i - 1) * S * 0.7, floorY, S * 1.5, easeOut(Math.min(1, u * 2.5)), (1 - Math.max(0, u - 0.6) / 0.4) * fade, c2);
      });
      break;
    case 'shadowExchange':
      // The boss melts into shadow and reappears behind the hero: crossing dagger cuts, afterimages.
      each((u, i) => {
        const len = S * 1.6;
        const ang = i % 2 ? 0.7 : -0.7;
        glow(ctx, c1, c2, S * 0.4, () => {
          ctx.moveTo(hx - Math.cos(ang) * len * u, hy - Math.sin(ang) * len * u);
          ctx.lineTo(hx + Math.cos(ang) * len * u, hy + Math.sin(ang) * len * u);
        }, (1 - u) * fade);
        ctx.save();
        ctx.globalAlpha = 0.35 * (1 - u) * fade;
        ctx.fillStyle = '#1e1033';
        ctx.fillRect(hx - S * (1.1 + i * 0.3), hy - S * 0.9, S * 0.5, S * 1.6);
        ctx.restore();
      });
      break;
    case 'rulerAuthority': {
      // An invisible giant hand (the Ruler's Authority) closes around the hero and crushes.
      const k = clamp01((p - 0.28) / 0.12);
      if (k > 0) {
        const grip = p < hits[0] ? 1 : 1 - 0.25 * Math.sin(((p - hits[0]) / 0.3) * Math.PI * 3);
        ctx.save();
        ctx.globalAlpha = 0.45 * k * fade;
        ctx.strokeStyle = c1;
        ctx.lineWidth = S * 0.22;
        ctx.lineCap = 'round';
        for (let f = 0; f < 4; f++) {
          const ang = -Math.PI * 0.75 + f * 0.35;
          const r = S * 1.2 * grip;
          ctx.beginPath();
          ctx.arc(hx, hy, r, ang, ang + 0.25);
          ctx.lineTo(hx + Math.cos(ang + 0.25) * r * 0.6, hy + Math.sin(ang + 0.25) * r * 0.6);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(hx, hy, S * 1.2 * grip, Math.PI * 0.35, Math.PI * 0.9);
        ctx.stroke();
        ctx.restore();
      }
      each((u) => glow(ctx, c0, c2, S * 0.2, () => ctx.arc(hx, hy, S * (1.3 - u * 0.9), 0, Math.PI * 2), (1 - u) * fade));
      break;
    }
    case 'curseCleave':
      // Cleave: heavy diagonal cuts, the cut line holds for a beat and then splits open.
      each((u, i) => {
        const ang = [-0.75, 0.6, -0.2][i];
        const len = S * 1.8;
        const split = u > 0.35 ? (u - 0.35) * S * 0.25 : 0;
        for (const side of [-1, 1]) {
          const ox = -Math.sin(ang) * split * side;
          const oy = Math.cos(ang) * split * side;
          glow(ctx, c0, c2, S * 0.22, () => {
            ctx.moveTo(hx + ox - Math.cos(ang) * len, hy + oy - Math.sin(ang) * len);
            ctx.lineTo(hx + ox + Math.cos(ang) * len * Math.min(1, u * 4), hy + oy + Math.sin(ang) * len * Math.min(1, u * 4));
          }, (1 - u) * fade);
        }
      });
      break;
    case 'dismantleGrid':
      // Dismantle: a net of razor cuts appears over the hero all at once.
      each((u, i) => {
        ctx.save();
        ctx.globalAlpha = (1 - u) * fade;
        ctx.strokeStyle = i % 2 ? c2 : c1;
        ctx.lineWidth = 1.5;
        for (let j = 0; j < 7; j++) {
          const ang = rnd(j + i * 11) * Math.PI;
          const ox = (rnd(j * 3 + i) - 0.5) * S * 1.4;
          const oy = (rnd(j * 5 + i) - 0.5) * S * 1.4;
          const len = S * (0.7 + rnd(j * 7 + i) * 0.8) * Math.min(1, u * 5);
          ctx.beginPath();
          ctx.moveTo(hx + ox - Math.cos(ang) * len, hy + oy - Math.sin(ang) * len);
          ctx.lineTo(hx + ox + Math.cos(ang) * len, hy + oy + Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.restore();
      });
      break;
    case 'flameArrow': {
      // Fuga: a flame bow is drawn, a fire arrow streaks across and the hero is engulfed in a fire pillar.
      const draw = clamp01((p - 0.12) / 0.2);
      if (p < hits[0]) {
        glow(ctx, c0, c2, S * 0.2, () => ctx.arc(bx - S * 0.3, by, S * 0.9, Math.PI * 0.6, Math.PI * 1.4), draw * fade);
        glow(ctx, c1, c2, S * 0.15, () => { ctx.moveTo(bx - S * 0.3 - S * 0.9 * 0.8, by); ctx.lineTo(bx - S * (0.4 + draw * 0.6), by); }, draw * fade);
      }
      const fly = clamp01((p - 0.32) / 0.07);
      if (fly > 0 && fly < 1) {
        const x = bx + (hx - bx) * fly;
        glow(ctx, c0, c2, S * 0.45, () => { ctx.moveTo(x + S * 1.5, hy); ctx.lineTo(x, hy); }, fade);
      }
      each((u) => {
        const h = S * 3 * easeOut(Math.min(1, u * 3));
        ctx.save();
        ctx.globalAlpha = (1 - u * 0.6) * fade;
        const g = ctx.createLinearGradient(0, floorY - h, 0, floorY);
        g.addColorStop(0, 'rgba(249, 115, 22, 0)');
        g.addColorStop(0.3, c1);
        g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(hx - S * 0.7, floorY);
        ctx.quadraticCurveTo(hx - S * 0.5 + Math.sin(nowMs / 40) * 4, floorY - h * 0.6, hx, floorY - h);
        ctx.quadraticCurveTo(hx + S * 0.5 + Math.cos(nowMs / 40) * 4, floorY - h * 0.6, hx + S * 0.7, floorY);
        ctx.fill();
        ctx.restore();
      });
      break;
    }
    case 'moonCrescent':
      // Moon Breathing: a flying crescent slash with a trail of small moons.
      each((u, i) => {
        const x = bx + (hx - bx) * easeOut(Math.min(1, u * 2));
        const y = hy + (i - 1) * S * 0.3;
        crescent(ctx, x, y, S * 0.9, Math.PI, 2.2, S * 0.35, c1, c2, (1 - Math.max(0, u - 0.5) * 2) * fade);
        for (let j = 1; j <= 3; j++) crescent(ctx, x + j * S * 0.6, y + Math.sin(j * 2 + i) * S * 0.4, S * 0.25, Math.PI + j, 2, S * 0.1, c1, c2, (1 - u) * 0.8 * fade);
      });
      break;
    case 'moonDragonTail':
      // A huge sweeping arc whips from the boss through the hero, crescents shedding off it.
      each((u, i) => {
        const r = Math.abs(bx - hx) * 0.7;
        const cx = (bx + hx) / 2;
        const sweep = easeOut(Math.min(1, u * 1.8));
        const a0 = i % 2 ? Math.PI * 1.1 : Math.PI * 0.9;
        glow(ctx, c0, c2, S * 0.5, () => ctx.arc(cx, hy + (i % 2 ? S : -S) * 0.6, r, a0, a0 + (i % 2 ? 1 : -1) * Math.PI * 0.9 * sweep, i % 2 === 0), (1 - u) * fade);
        for (let j = 0; j < 4; j++) {
          crescent(ctx, cx + Math.cos(a0 + j) * r, hy + Math.sin(a0 + j * 0.7) * S, S * 0.22, j * 1.3 + nowMs / 200, 2, S * 0.08, c1, c2, (1 - u) * fade);
        }
      });
      break;
    case 'crescentFlurry':
      // A storm of vertical crescent cuts all around the hero.
      each((u, i) => {
        for (let j = 0; j < 5; j++) {
          const v = clamp01(u * 1.6 - j * 0.12);
          if (v <= 0 || v >= 1) continue;
          crescent(ctx, hx + (rnd(j + i * 5) - 0.5) * S * 1.6, hy + (rnd(j * 2 + i) - 0.5) * S, S * 0.6, (j % 2 ? 0 : Math.PI) + Math.PI / 2 * (i - 1), 2, S * 0.18, c1, c2, (1 - v) * fade);
        }
      });
      break;
    case 'antRush':
      // The ant king lunges: green afterimages of its body and a raking claw.
      each((u, i) => {
        for (let j = 0; j < 3; j++) ant(ctx, hx + S * (0.8 + j * 0.7) - u * S * 0.4, hy - S * 0.1, S * 1.2, '#4d7c0f', (0.5 - j * 0.15) * (1 - u) * fade, nowMs / 30 + j);
        glow(ctx, c0, c2, S * 0.2, () => { ctx.moveTo(hx + S * 0.8, hy - S * (0.8 - i * 0.2)); ctx.lineTo(hx - S * 0.8, hy + S * (0.5 + i * 0.1)); }, (1 - u) * fade);
      });
      break;
    case 'clawFrenzy':
      // A frenzy of four-line claw rakes from every direction.
      each((u, i) => {
        for (let j = 0; j < 3; j++) {
          const v = clamp01(u * 1.8 - j * 0.25);
          if (v <= 0 || v >= 1) continue;
          const ang = rnd(i * 7 + j) * Math.PI;
          const ox = (rnd(j + i * 3) - 0.5) * S * 0.8;
          for (let l = -1.5; l <= 1.5; l += 1) {
            const off = l * S * 0.16;
            glow(ctx, c0, c2, S * 0.12, () => {
              const nx = -Math.sin(ang) * off;
              const ny = Math.cos(ang) * off;
              ctx.moveTo(hx + ox + nx - Math.cos(ang) * S * 0.9, hy + ny - Math.sin(ang) * S * 0.9);
              ctx.lineTo(hx + ox + nx + Math.cos(ang) * S * 0.9 * (v * 2 - 1), hy + ny + Math.sin(ang) * S * 0.9 * (v * 2 - 1));
            }, (1 - v) * fade);
          }
        }
      });
      break;
    case 'royalRoar':
      // A royal roar: shock arcs blast out of the boss's jaws and bowl the hero over.
      for (let j = 0; j < 5; j++) {
        const v = clamp01((p - 0.28 - j * 0.06) / 0.2);
        if (v <= 0 || v >= 1) continue;
        const x = bx - S * 0.4 + (hx - bx) * v;
        glow(ctx, c0, c2, S * 0.25, () => ctx.arc(x + S, by, S * (0.5 + v * 1.2), Math.PI * 0.7, Math.PI * 1.3), (1 - v) * fade);
      }
      break;
    case 'dragonThunder':
      // Lightning claws: bolts crash down from the storm onto the hero.
      each((u, i) => {
        const x = hx + (i - 1) * S * 0.35;
        glow(ctx, c0, c2, S * 0.35, () => jagged(ctx, x + S * 0.4, 0, x, hy, S * 0.35, Math.floor(nowMs / 50) + i, 9), (1 - u) * fade);
        if (u < 0.3) darken(ctx, width, a.height, 0.25, '2, 6, 23');
      });
      break;
    case 'thunderBagua': {
      // Thunder Bagua: the great club swings overhead and lands with an eight-sided thunder seal.
      each((u, i) => {
        const swing = easeOut(Math.min(1, u * 2.4));
        const ang = -Math.PI * 0.9 + swing * Math.PI * 0.75 * (i % 2 ? -1 : 1);
        const cx = hx + S * 0.8;
        const len = S * 1.9;
        ctx.save();
        ctx.globalAlpha = (1 - Math.max(0, u - 0.6) / 0.4) * fade;
        ctx.strokeStyle = '#3f3f46';
        ctx.lineWidth = S * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, hy);
        ctx.lineTo(cx + Math.cos(ang) * len, hy + Math.sin(ang) * len);
        ctx.stroke();
        ctx.restore();
        glow(ctx, c1, c2, S * 0.3, () => ctx.arc(cx, hy, len, ang - 0.6, ang), (1 - u) * fade);
        if (u > 0.4) {
          ctx.save();
          ctx.globalAlpha = (1 - u) * fade;
          ctx.strokeStyle = c1;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k <= 8; k++) {
            const t = (k / 8) * Math.PI * 2 + Math.PI / 8;
            const r = S * (0.6 + (u - 0.4) * 2);
            if (k === 0) ctx.moveTo(hx + Math.cos(t) * r, hy + Math.sin(t) * r);
            else ctx.lineTo(hx + Math.cos(t) * r, hy + Math.sin(t) * r);
          }
          ctx.stroke();
          ctx.restore();
        }
      });
      break;
    }
    case 'dragonTwister': {
      // A storm twister swallows the hero, lightning flickering inside.
      const k = clamp01((p - 0.28) / 0.1);
      if (k > 0) {
        ctx.save();
        for (let j = 0; j < 9; j++) {
          const y = floorY - j * S * 0.38;
          const r = S * (0.3 + j * 0.13) * k;
          ctx.globalAlpha = 0.5 * fade;
          ctx.strokeStyle = j % 2 ? c1 : '#e0f2fe';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(hx + Math.sin(nowMs / 90 + j) * S * 0.15, y, r, r * 0.25, 0, nowMs / 80 + j, nowMs / 80 + j + Math.PI * 1.4);
          ctx.stroke();
        }
        ctx.restore();
      }
      each((u, i) => glow(ctx, c0, c2, S * 0.2, () => jagged(ctx, hx, floorY - S * 3.2, hx + (i - 1) * S * 0.3, hy, S * 0.3, i * 13 + Math.floor(nowMs / 60), 6), (1 - u) * fade));
      break;
    }
  }
}

/** The ultimate: the arena turns into the boss's domain while four blows land. */
function drawUltimate(ctx: CanvasRenderingContext2D, a: BossFxArgs, info: MoveInfo, id: BossUltimateId) {
  const { progress: p, hx, hy, bx, by, size: S, nowMs, floorY, width: Wd, height: Ht } = a;
  const [c0, c1, c2] = info.colors;
  const hits = BOSS_ULTIMATE_HITS;
  const fade = p >= 0.9 ? Math.max(0, 1 - (p - 0.9) / 0.1) : 1;
  const dom = clamp01((p - 0.1) / 0.25) * fade;
  const each = (fn: (u: number, i: number) => void) => {
    for (let i = 0; i < hits.length; i++) {
      const u = blowT(p, hits, i, 0.05, 0.14);
      if (u >= 0 && u < 1) fn(u, i);
    }
  };

  switch (id) {
    case 'deathKnell': {
      // "Every life ends in death": a giant clock behind the hero ticks its twelve hours, a bell tolls on every
      // blow, and a skeletal reaper hand closes over the hero.
      darken(ctx, Wd, Ht, 0.55 * dom, '2, 6, 23');
      const R = Math.min(Ht * 0.42, S * 2.6);
      const cy = Ht * 0.45;
      ctx.save();
      ctx.globalAlpha = 0.85 * dom;
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        ctx.fillStyle = i < Math.floor(clamp01((p - 0.1) / 0.72) * 12) ? c2 : c0;
        ctx.fillRect(hx + Math.cos(ang) * R * 0.85 - 2, cy + Math.sin(ang) * R * 0.85 - 2, 4, 4);
      }
      const hand = -Math.PI / 2 + clamp01((p - 0.1) / 0.72) * Math.PI * 2;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(hx, cy);
      ctx.lineTo(hx + Math.cos(hand) * R * 0.75, cy + Math.sin(hand) * R * 0.75);
      ctx.stroke();
      ctx.restore();
      each((u) => glow(ctx, c0, c2, S * 0.3, () => ctx.arc(hx, cy, R * (0.4 + u * 0.9), 0, Math.PI * 2), (1 - u) * fade));
      if (p > hits[3] - 0.04) {
        const g = clamp01((p - hits[3] + 0.04) / 0.08);
        skull(ctx, hx, hy - S * 0.5, S * 1.6 * g, c2, 0.8 * fade);
      }
      break;
    }
    case 'meteorVolcano': {
      // The sky burns red and magma fists rain down like meteors.
      darken(ctx, Wd, Ht, 0.4 * dom, '69, 10, 10');
      for (let i = 0; i < 9; i++) {
        const start = 0.38 + i * 0.05;
        const v = clamp01((p - start) / 0.1);
        if (v <= 0 || v >= 1) continue;
        const tx = hx + (rnd(i * 3.1) - 0.5) * S * 2.4;
        const x = tx + S * 2 * (1 - v);
        const y = -S + (floorY - S * 0.4 + S) * v;
        glow(ctx, c0, c1, S * 0.6, () => { ctx.moveTo(x + S * 1.4, y - S * 1.4); ctx.lineTo(x, y); }, fade);
        fist(ctx, x, y, S * (0.7 + rnd(i) * 0.5), '#7c2d12', c2, fade);
      }
      ctx.save();
      ctx.globalAlpha = 0.6 * dom;
      ctx.fillStyle = c1;
      ctx.fillRect(0, floorY, Wd, Ht - floorY);
      ctx.restore();
      break;
    }
    case 'titanFall': {
      // Titan shift: a golden lightning bolt strikes the boss, then a giant armored silhouette charges across.
      if (p > 0.18 && p < 0.36) {
        darken(ctx, Wd, Ht, 0.5);
        glow(ctx, c1, c2, S * 0.6, () => jagged(ctx, bx + S * 0.3, 0, bx, by, S * 0.6, Math.floor(nowMs / 40), 10), 1);
      }
      if (p >= 0.4) {
        const run = clamp01((p - 0.4) / 0.45);
        const x = Wd + S * 2 - run * (Wd + S * 4);
        const h = Ht * 0.95;
        ctx.save();
        ctx.globalAlpha = 0.85 * fade;
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.moveTo(x - S * 1.4, floorY);
        ctx.lineTo(x - S * 1.6, floorY - h * 0.6);
        ctx.lineTo(x - S * 0.8, floorY - h * 0.85);
        ctx.lineTo(x + S * 0.4, floorY - h * 0.9);
        ctx.lineTo(x + S * 1.4, floorY - h * 0.6);
        ctx.lineTo(x + S * 1.2, floorY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(x - S * 0.9, floorY - h * 0.78, S * 0.35, S * 0.12);
        ctx.fillRect(x - S * 0.3, floorY - h * 0.78, S * 0.35, S * 0.12);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.5 * fade;
        ctx.fillStyle = '#d6d3d1';
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.arc(x + S * (1.5 + i * 0.5), floorY - S * 0.2 - rnd(i) * S * 0.6, S * (0.3 + rnd(i + 3) * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }
    case 'ariseLegion': {
      // "ARISE": hundreds of eyes open in the dark, then rows of shadow soldiers rise and charge.
      darken(ctx, Wd, Ht, 0.65 * dom, '9, 3, 20');
      ctx.save();
      for (let i = 0; i < 40; i++) {
        const on = clamp01((p - 0.12 - rnd(i) * 0.25) / 0.05);
        if (on <= 0) continue;
        ctx.globalAlpha = on * fade * (0.6 + 0.4 * Math.sin(nowMs / 120 + i));
        ctx.fillStyle = c2;
        const x = rnd(i * 1.7) * Wd;
        const y = Ht * 0.2 + rnd(i * 2.3) * Ht * 0.55;
        ctx.fillRect(x, y, 3, 1.5);
        ctx.fillRect(x + 5, y, 3, 1.5);
      }
      ctx.restore();
      for (let row = 0; row < 3; row++) {
        const rise = clamp01((p - 0.36 - row * 0.06) / 0.1);
        const run = clamp01((p - 0.48 - row * 0.06) / 0.3);
        for (let i = 0; i < 4; i++) {
          const x0 = bx - S * (0.6 + i * 0.9 + row * 0.4);
          const x = x0 + (hx - x0) * easeOut(run);
          soldier(ctx, x, floorY - row * 3, S * (1.2 + row * 0.15), rise, (1 - clamp01((run - 0.8) / 0.2)) * fade, c2);
        }
      }
      break;
    }
    case 'malevolentShrine': {
      // Domain expansion: blood-red sky, a shrine of skulls behind the boss, endless slashes over everything.
      darken(ctx, Wd, Ht, 0.55 * dom, '60, 5, 15');
      ctx.save();
      ctx.globalAlpha = 0.9 * dom;
      ctx.fillStyle = '#0c0306';
      const sx = bx + S * 0.2;
      const top = floorY - S * 3.2;
      ctx.beginPath();
      ctx.moveTo(sx - S * 2.2, top + S * 0.5);
      ctx.quadraticCurveTo(sx, top - S * 0.4, sx + S * 2.2, top + S * 0.5);
      ctx.lineTo(sx + S * 1.6, top + S * 0.8);
      ctx.lineTo(sx - S * 1.6, top + S * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(sx - S * 1.4, top + S * 0.8, S * 0.3, floorY - top - S * 0.8);
      ctx.fillRect(sx + S * 1.1, top + S * 0.8, S * 0.3, floorY - top - S * 0.8);
      ctx.restore();
      for (let i = 0; i < 5; i++) skull(ctx, sx - S * 1.2 + i * S * 0.6, floorY - S * 0.2, S * 0.45, '#e7e5e4', 0.8 * dom);
      if (p > 0.4) {
        ctx.save();
        ctx.strokeStyle = c2;
        ctx.lineWidth = 1.5;
        const n = Math.floor(clamp01((p - 0.4) / 0.45) * 26);
        for (let j = 0; j < n; j++) {
          const life = ((nowMs / 140 + j * 0.37) % 1);
          ctx.globalAlpha = (1 - life) * fade;
          const ang = rnd(j * 3.3) * Math.PI;
          const x = rnd(j * 1.9) * Wd * 0.75;
          const y = Ht * 0.15 + rnd(j * 2.7) * Ht * 0.7;
          const len = S * (0.4 + rnd(j) * 0.9);
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len);
          ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }
    case 'moonbowCascade': {
      // A blood moon rises; giant crescent blades fall in a fan onto the hero.
      darken(ctx, Wd, Ht, 0.5 * dom, '20, 5, 30');
      const mx = Wd * 0.5;
      const my = Ht * 0.22;
      ctx.save();
      ctx.globalAlpha = dom;
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.arc(mx, my, S * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(20, 5, 30, 0.9)';
      ctx.beginPath();
      ctx.arc(mx + S * 0.45, my - S * 0.2, S * 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      each((u, i) => {
        for (let j = 0; j < 3; j++) {
          const ang = Math.PI * (0.25 + (i * 3 + j) * 0.05);
          const fall = easeOut(Math.min(1, u * 1.6));
          const x = mx + (hx - mx) * fall + (j - 1) * S * 0.6;
          const y = my + (hy - my) * fall;
          crescent(ctx, x, y, S * (1.4 - j * 0.2), ang + Math.PI, 2.4, S * 0.4, c1, c2, (1 - u) * fade);
        }
      });
      break;
    }
    case 'swarmApocalypse': {
      // A tide of ants pours across the floor onto the hero, then giant mandibles snap shut.
      darken(ctx, Wd, Ht, 0.35 * dom, '10, 25, 5');
      for (let i = 0; i < 26; i++) {
        const v = clamp01((p - 0.32 - rnd(i) * 0.25) / 0.3);
        if (v <= 0 || v >= 1) continue;
        const x = bx + (hx - bx) * v + (rnd(i * 2) - 0.5) * S * 0.8;
        const y = floorY - S * 0.2 - rnd(i * 5) * S * 1.4 * Math.sin(v * Math.PI);
        ant(ctx, x, y, S * 0.5, '#4d7c0f', fade, nowMs / 25 + i);
      }
      if (p > hits[3] - 0.08) {
        const shut = clamp01((p - hits[3] + 0.08) / 0.08);
        for (const side of [-1, 1]) {
          crescent(ctx, hx, hy + side * S * (1.4 - shut * 1.1), S * 1.3, side * Math.PI / 2, 2.2, S * 0.45, c0, c1, fade);
        }
      }
      break;
    }
    case 'boroBreath': {
      // Bolo breath: the dragon inhales the storm, clouds crackle overhead, then a white-hot breath beam.
      darken(ctx, Wd, Ht, 0.4 * dom, '2, 10, 30');
      ctx.save();
      ctx.globalAlpha = 0.85 * dom;
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(i * Wd / 6, Ht * 0.04, S * (0.9 + rnd(i) * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (Math.floor(nowMs / 90) % 3 === 0) {
        const x = rnd(Math.floor(nowMs / 90)) * Wd;
        glow(ctx, '#38bdf8', '#fef08a', S * 0.25, () => jagged(ctx, x, 0, x + S * 0.4, floorY, S * 0.4, Math.floor(nowMs / 90), 8), 0.8 * dom);
      }
      if (p < 0.4) {
        for (let i = 0; i < 12; i++) {
          const v = ((nowMs / 300 + i / 12) % 1);
          const ang = rnd(i) * Math.PI * 2;
          ctx.fillStyle = c1;
          ctx.globalAlpha = v * dom;
          ctx.fillRect(bx - S * 0.5 + Math.cos(ang) * S * 2 * (1 - v), by + Math.sin(ang) * S * 2 * (1 - v), 3, 3);
        }
        ctx.globalAlpha = 1;
      }
      if (p >= 0.46 && p < 0.88) {
        const w = S * (0.9 + 0.2 * Math.sin(nowMs / 25));
        const g = ctx.createLinearGradient(0, by - w, 0, by + w);
        g.addColorStop(0, 'rgba(234, 88, 12, 0)');
        g.addColorStop(0.3, c0);
        g.addColorStop(0.5, c2);
        g.addColorStop(0.7, c0);
        g.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx - S * 0.5, by - w * 0.4);
        ctx.lineTo(hx - S * 1.5, hy - w);
        ctx.lineTo(hx - S * 1.5, hy + w);
        ctx.lineTo(bx - S * 0.5, by + w * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }
  }

  // The ultimate's name: big banner across the top while the boss powers up.
  const bannerK = clamp01((p - 0.04) / 0.06) * (1 - clamp01((p - 0.5) / 0.08));
  if (bannerK > 0) {
    const fs = Math.max(14, Math.min(30, S * 0.75));
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = bannerK;
    const y = Ht * 0.2;
    ctx.fillStyle = 'rgba(9, 11, 18, 0.75)';
    ctx.fillRect(0, y - fs * 1.15, Wd, fs * 2.1);
    ctx.font = `900 italic ${Math.round(fs * 0.45)}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('TUYỆT KỸ BOSS', Wd / 2, y - fs * 0.55);
    ctx.font = `900 italic ${Math.round(fs)}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    const fit = Math.min(1, (Wd - 16) / Math.max(1, ctx.measureText(info.name).width));
    ctx.font = `900 italic ${Math.round(fs * fit)}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#090b12';
    const x = Wd / 2 + (1 - bannerK) * 30;
    ctx.strokeText(info.name, x, y + fs * 0.35);
    ctx.fillStyle = c2;
    ctx.fillText(info.name, x, y + fs * 0.35);
    ctx.restore();
  }
}

/** Impact particles of one blow, by the move's hit kinds. */
function spawnHit(out: Particle[], info: MoveInfo, x: number, y: number, S: number, floorY: number, r: (k: number) => number, scale: number) {
  const [c0, c1, c2] = info.colors;
  out.push({ kind: 'star', x, y, size: 13 * scale, life: 0, max: 0.16 * scale, color: c1, rot: r(1) * Math.PI });
  const sparks = Math.round(10 * scale);
  for (let i = 0; i < sparks; i++) {
    const a = r(10 + i) * Math.PI * 2;
    const sp = 140 + r(30 + i) * 260 * scale;
    out.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp - 70, vy: Math.sin(a) * sp - 70, life: 0, max: 0.3 + r(50 + i) * 0.25, color: i % 3 === 0 ? '#ffffff' : i % 2 ? c1 : c0, len: 5 + r(70 + i) * 6 });
  }
  for (const kind of info.hit) {
    switch (kind) {
      case 'slash':
        out.push({ kind: 'slash', x, y, angle: (r(90) - 0.5) * 2.2, len: S * 2.2 * scale, life: 0, max: 0.22, color: c1, core: c2, width: 6 });
        break;
      case 'cross':
        for (const a of [Math.PI * 0.25, -Math.PI * 0.25]) out.push({ kind: 'slash', x, y, angle: a, len: S * 2.4 * scale, life: 0, max: 0.28, color: c0, core: c2, width: 7 });
        break;
      case 'claw':
        for (let l = 0; l < 3; l++) out.push({ kind: 'slash', x: x + (l - 1) * 6, y: y + (l - 1) * 4, angle: 1.0 + r(95) * 0.3, len: S * 1.8 * scale, life: 0, max: 0.24, color: c1, core: c2, width: 4 });
        break;
      case 'ring':
        out.push({ kind: 'ring', x, y, r0: 4, r1: S * 1.8 * scale, squash: 1, life: 0, max: 0.34, color: c0, core: c2, width: 4 });
        break;
      case 'bolt':
        out.push({ kind: 'bolt', x0: x + (r(100) - 0.5) * S, y0: 0, x1: x, y1: y, seed: Math.floor(r(101) * 1000), life: 0, max: 0.18, color: c1 });
        break;
      case 'pillar':
        out.push({ kind: 'pillar', x, y: floorY, w: S * 0.8 * scale, h: S * 2.6 * scale, life: 0, max: 0.4, color: c0, core: c2 });
        break;
      case 'spike':
        for (let i = 0; i < 3; i++) out.push({ kind: 'spike', x: x + (i - 1) * S * 0.45, y: floorY, w: S * 0.32, h: S * (1 + r(110 + i) * 0.8) * scale, life: 0, max: 0.45, color: c0 });
        break;
      case 'crescent':
        out.push({ kind: 'crescent', x, y, r: S * 0.9 * scale, a: r(120) * Math.PI * 2, spin: 9, life: 0, max: 0.3, color: c1, width: 5 });
        break;
      case 'orb':
        for (let i = 0; i < 4; i++) out.push({ kind: 'orb', x, y, vx: (r(130 + i) - 0.5) * 120, vy: -60 - r(135 + i) * 120, r: 3 + r(140 + i) * 3, life: 0, max: 0.6, color: i % 2 ? c1 : c2, hollow: i % 2 === 0 });
        break;
      case 'glyph':
        out.push({ kind: 'glyph', x, y, r: S * 0.9 * scale, rot: r(150) * Math.PI, sides: 6, life: 0, max: 0.4, color: c1 });
        break;
      case 'ember':
        for (let i = 0; i < 8; i++) out.push({ kind: 'ember', x: x + (r(160 + i) - 0.5) * S, y: y + (r(170 + i) - 0.5) * S * 0.6, vx: (r(180 + i) - 0.5) * 80, vy: -60 - r(190 + i) * 100, life: 0, max: 0.6, color: i % 2 ? c1 : c2, size: 2 });
        break;
      case 'petal':
        for (let i = 0; i < 6; i++) out.push({ kind: 'petal', x, y, vx: (r(200 + i) - 0.5) * 220, vy: -80 - r(210 + i) * 120, rot: r(220 + i) * 6, spin: (r(230 + i) - 0.5) * 20, size: 3, life: 0, max: 0.6, color: i % 2 ? c0 : c1 });
        break;
      case 'grid':
        for (let i = 0; i < 5; i++) out.push({ kind: 'slash', x: x + (r(240 + i) - 0.5) * S, y: y + (r(250 + i) - 0.5) * S, angle: r(260 + i) * Math.PI, len: S * 1.4, life: 0, max: 0.2, color: c1, core: '#ffffff', width: 2 });
        break;
      case 'dust':
        for (let i = 0; i < 5; i++) out.push({ kind: 'dust', x: x - 16 + i * 8, y: floorY, r: 4, vx: (i - 2) * 50, life: 0, max: 0.5 });
        break;
    }
  }
}

/**
 * Draws one frame of the boss's attack and spawns the particles of the blows that just landed. Returns
 * nothing; the caller steps and draws the shared particle list and the screen flash.
 */
export function drawBossAttack(ctx: CanvasRenderingContext2D, s: BossFxState, a: BossFxArgs) {
  const ult = a.ultimate;
  const info = ult ? BOSS_ULTIMATES[ult] : BOSS_MOVES[a.skill];
  const powerEnd = ult ? 0.4 : 0.28;

  // Power-up (gồng) before the move.
  if (a.progress < powerEnd + 0.04) {
    drawCharge(ctx, a, info.colors, clamp01(a.progress / powerEnd), Boolean(ult));
  }

  // Call out the move's name over the boss (the ultimate gets its own banner).
  if (!ult && !s.bossIntro && a.progress >= 0.03) {
    s.bossIntro = true;
    const fs = Math.max(11, Math.min(20, a.size * 0.5));
    s.particles.push({ kind: 'text', x: a.bx - a.size * 0.3, y: Math.max(fs, a.by - a.size * 1.35), text: info.name, life: 0, max: 0.9, color: info.colors[2], size: fs });
  }

  if (ult) drawUltimate(ctx, a, info, ult);
  else drawMove(ctx, a, info);

  // New blows: impact particles + flash.
  if (a.hitIndex > s.lastHit) {
    const total = ult ? BOSS_ULTIMATE_HITS.length : BOSS_ATTACK_HITS.length;
    for (let h = s.lastHit; h < a.hitIndex; h++) {
      const r = (k: number) => rnd(s.seed + h * 31 + k);
      const last = h === total - 1;
      const scale = (ult ? 1.5 : 1) * (last ? 1.4 : 1);
      spawnHit(s.particles, info, a.hx + (r(1) - 0.5) * 10, a.hy + (r(2) - 0.5) * 12, a.size, a.floorY, r, scale);
      s.flash = Math.max(s.flash, last ? (ult ? 0.7 : 0.45) : 0.25);
      s.flashColor = last ? '#ffffff' : info.colors[1];
    }
    s.lastHit = a.hitIndex;
  }
}
