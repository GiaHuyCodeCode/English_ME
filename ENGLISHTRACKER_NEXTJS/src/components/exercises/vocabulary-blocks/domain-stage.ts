// A hero's domain: while the ultimate plays, the boss's own ground gives way to the hero's. One look per fighting school
// (24 schools, 6 motifs), tinted with the hero's own palette, so a hundred heroes do not share one backdrop. Flat
// fills and a few strokes per frame, drawn under the pixel effects like the other ultimate stagings.
import type { SchoolId } from './hero-schools';
import { band, type UltiStageView } from './ulti-stage';

export type DomainMotif = 'blades' | 'arcane' | 'aura' | 'shadow' | 'grid' | 'spirit';

export const SCHOOL_MOTIF: Readonly<Record<SchoolId, DomainMotif>> = {
  breathing: 'blades', bankai: 'blades', murim: 'blades', blades: 'blades',
  chakra: 'spirit', clan: 'spirit', nen: 'spirit',
  ki: 'aura', pirate: 'aura', academy: 'aura', onepunch: 'aura', brawler: 'aura', berserker: 'aura',
  stage: 'arcane', knight: 'arcane', archmage: 'arcane', alchemy: 'arcane', stars: 'arcane',
  domain: 'shadow', exorcist: 'shadow', devil: 'shadow', shadow: 'shadow',
  machina: 'grid', tower: 'grid',
};

/** Where in the ultimate the domain stands: it opens, holds, and gives the ground back before the last frames. */
export const DOMAIN_FROM = 0.03;
export const DOMAIN_TO = 0.95;

const rand = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
const mixCache = new Map<string, string>();
const skyCache = new Map<string, HTMLCanvasElement>();

/** `a` towards `b` by `t` (both #rrggbb); anything else comes back as `a`. */
export function mix(a: string, b: string, t: number): string {
  const k = Math.min(1, Math.max(0, t));
  const key = `${a}|${b}|${k}`;
  const hit = mixCache.get(key);
  if (hit !== undefined) return hit;
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return a;
  const out = [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * k));
  const res = '#' + out.map((c) => c.toString(16).padStart(2, '0')).join('');
  if (mixCache.size >= 128) mixCache.clear();
  mixCache.set(key, res);
  return res;
}

const SKY_BANDS = 8;
/** The domain replaces the boss's backdrop, and stays dark enough for the fighters to stand out against it. */
const SKY_ALPHA = 0.92;
const SKY_TINT = 0.27;

function paintSky(ctx: CanvasRenderingContext2D, v: UltiStageView, reveal: number, alpha: number) {
  const horizon = v.floorY;
  const bandH = Math.ceil(horizon / SKY_BANDS);
  for (let i = 0; i < SKY_BANDS; i++) {
    // The sky falls from the top: a band appears when the reveal reaches it.
    if (i / SKY_BANDS > reveal) break;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = mix(v.dark, v.main, (i / (SKY_BANDS - 1)) * SKY_TINT);
    ctx.fillRect(0, i * bandH, v.width, bandH + 1);
  }
  ctx.globalAlpha = alpha * 0.92;
  ctx.fillStyle = mix(v.dark, '#000000', 0.35);
  ctx.fillRect(0, horizon, v.width, v.height - horizon);
  ctx.globalAlpha = alpha * 0.8;
  ctx.fillStyle = v.main;
  ctx.fillRect(0, horizon, v.width, Math.max(1, v.scale));
}

function sky(ctx: CanvasRenderingContext2D, v: UltiStageView, reveal: number, alpha: number) {
  if (reveal >= 1 && typeof document !== 'undefined' && v.width > 0 && v.height > 0) {
    const key = `${v.width}x${v.height}:${v.floorY}:${v.scale}:${v.dark}:${v.main}`;
    let cached = skyCache.get(key);
    if (!cached) {
      const c = document.createElement('canvas');
      c.width = v.width;
      c.height = v.height;
      const sctx = c.getContext('2d');
      if (sctx) {
        paintSky(sctx, v, 1, 1);
        if (skyCache.size >= 8) {
          const oldest = skyCache.keys().next().value;
          if (oldest !== undefined) skyCache.delete(oldest);
        }
        skyCache.set(key, c);
        cached = c;
      }
    }
    if (cached) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(cached, 0, 0);
      return;
    }
  }
  paintSky(ctx, v, reveal, alpha);
}

function blades(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) {
  const s = v.scale;
  ctx.fillStyle = mix(v.main, '#ffffff', 0.45);
  for (let i = 0; i < 13; i++) {
    const x = Math.round((rand(i + 1) * v.width) / s) * s;
    if (Math.abs(x - v.bx) < 14 * s) continue;
    const h = (16 + rand(i + 20) * 22) * s * Math.min(1, u / 0.22);
    ctx.globalAlpha = a * (0.45 + rand(i + 40) * 0.35);
    ctx.fillRect(x, v.floorY - h, s, h);
    ctx.fillRect(x - 2 * s, v.floorY - h + 4 * s, 5 * s, s);
  }
}

function arcane(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) {
  const s = v.scale;
  ctx.strokeStyle = v.main;
  ctx.lineWidth = s;
  for (let r = 0; r < 3; r++) {
    ctx.globalAlpha = a * (0.7 - r * 0.15);
    ctx.setLineDash([(4 + r * 3) * s, 3 * s]);
    ctx.lineDashOffset = -u * (60 + r * 30) * s * (r % 2 ? 1 : -1);
    ctx.beginPath();
    ctx.ellipse(v.bx, v.floorY, (26 + r * 16) * s * Math.min(1, u / 0.2), (5 + r * 3) * s * Math.min(1, u / 0.2), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = mix(v.main, '#ffffff', 0.6);
  for (let i = 0; i < 18; i++) {
    ctx.globalAlpha = a * (0.3 + 0.6 * rand(i + 5 + Math.floor(u * 12)));
    ctx.fillRect(Math.round((rand(i + 60) * v.width) / s) * s, Math.round((rand(i + 80) * v.floorY * 0.7) / s) * s, s, s);
  }
}

function aura(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) {
  const s = v.scale;
  ctx.strokeStyle = mix(v.main, '#ffffff', 0.3);
  ctx.lineWidth = s;
  const spin = u * 0.6;
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + spin;
    ctx.globalAlpha = a * (i % 2 ? 0.28 : 0.5);
    ctx.beginPath();
    ctx.moveTo(v.bx + Math.cos(ang) * 14 * s, v.by + Math.sin(ang) * 14 * s);
    ctx.lineTo(v.bx + Math.cos(ang) * v.width, v.by + Math.sin(ang) * v.width);
    ctx.stroke();
  }
  ctx.globalAlpha = a * 0.6;
  ctx.beginPath();
  ctx.ellipse(v.bx, v.floorY, 34 * s * ((u * 3) % 1 + 0.2), 6 * s * ((u * 3) % 1 + 0.2), 0, 0, Math.PI * 2);
  ctx.stroke();
}

function shadow(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) {
  const s = v.scale;
  ctx.globalAlpha = a * 0.85;
  ctx.fillStyle = mix(v.main, '#ffffff', 0.15);
  ctx.beginPath();
  ctx.arc(v.bx, v.floorY * 0.34, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#02030a';
  for (let i = 0; i < 9; i++) {
    const x = (i / 8) * v.width;
    const h = (10 + rand(i + 3) * 26) * s * Math.min(1, u / 0.25);
    ctx.globalAlpha = a * 0.92;
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, v.floorY);
    ctx.lineTo(x, v.floorY - h);
    ctx.lineTo(x + 7 * s, v.floorY);
    ctx.fill();
  }
}

function grid(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) {
  const s = v.scale;
  ctx.strokeStyle = v.main;
  ctx.lineWidth = s;
  ctx.globalAlpha = a * 0.55;
  const floorH = v.height - v.floorY;
  for (let i = 1; i <= 5; i++) {
    const y = v.floorY + floorH * Math.pow(((i + u * 3) % 5) / 5, 1.6);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(v.width, y);
    ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(v.bx + i * 6 * s, v.floorY);
    ctx.lineTo(v.bx + i * 40 * s, v.height);
    ctx.stroke();
  }
  ctx.globalAlpha = a * 0.25;
  ctx.fillStyle = v.main;
  for (let y = 0; y < v.floorY; y += 6 * s) ctx.fillRect(0, y, v.width, s);
}

function spirit(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) {
  const s = v.scale;
  ctx.fillStyle = mix(v.main, '#ffffff', 0.5);
  for (let i = 0; i < 22; i++) {
    const rise = (rand(i + 9) + u * (0.5 + rand(i + 30))) % 1;
    const x = Math.round((rand(i + 1) * v.width + Math.sin(rise * 6 + i) * 6 * s) / s) * s;
    const y = Math.round((v.floorY * (1 - rise)) / s) * s;
    ctx.globalAlpha = a * (1 - rise) * 0.9;
    ctx.fillRect(x, y, 2 * s, 2 * s);
  }
  ctx.strokeStyle = v.main;
  ctx.lineWidth = s;
  ctx.globalAlpha = a * 0.5;
  ctx.beginPath();
  ctx.ellipse(v.bx, v.floorY, 30 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
}

const MOTIF: Record<DomainMotif, (ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, a: number) => void> = {
  blades, arcane, aura, shadow, grid, spirit,
};

export interface DomainHudCard {
  heroName: string;
  title: string;
  dark: string;
  color: string;
  accent: string;
}

export interface DomainHudWarrior {
  id: string;
  name: string;
  title: string;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
}

export interface DomainHudInput<T extends DomainHudWarrior> {
  combatPhase: boolean;
  isWrongPhase: boolean;
  isUlti: boolean;
  isGhostMode: boolean;
  hasTransformFx: boolean;
  exchangeKey: string;
  settledExchangeKey: string | null;
  hasIdentity: boolean;
  warrior: T;
  palette?: readonly [string, string, string];
}

/** Single source of truth for the hero domain HUD card so ultiTitle and bossHud swap in lockstep and restore on settle. */
export function resolveDomainHud<T extends DomainHudWarrior>(
  input: DomainHudInput<T>
): { ultiDef: T | null; domainHud: DomainHudCard | null } {
  if (!input.combatPhase || input.isWrongPhase || !input.isUlti || input.settledExchangeKey === input.exchangeKey) {
    return { ultiDef: null, domainHud: null };
  }
  const ultiDef = input.warrior;
  if (input.isGhostMode || !input.hasIdentity || input.hasTransformFx) {
    return { ultiDef, domainHud: null };
  }
  return {
    ultiDef,
    domainHud: {
      heroName: ultiDef.name,
      title: ultiDef.title,
      dark: input.palette?.[0] ?? ultiDef.accentColor,
      color: input.palette?.[1] ?? ultiDef.primaryColor,
      accent: input.palette?.[2] ?? ultiDef.glowColor,
    },
  };
}

export function drawDomain(ctx: CanvasRenderingContext2D, motif: DomainMotif, u: number, v: UltiStageView) {
  if (u <= DOMAIN_FROM || u >= DOMAIN_TO) return;
  const up = band(u, DOMAIN_FROM, DOMAIN_TO, 0.1);
  const alpha = 0.62 * up;
  if (alpha <= 0.01) return;
  ctx.save();
  sky(ctx, v, Math.min(1, (u - DOMAIN_FROM) / 0.12), SKY_ALPHA * up);
  MOTIF[motif](ctx, v, u, alpha);
  ctx.restore();
}
