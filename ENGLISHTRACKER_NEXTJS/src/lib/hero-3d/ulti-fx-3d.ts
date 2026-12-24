import { createFrame, clearFrame, createFx, composite, PAL, chibiSilhouetteProxy } from '../pixelfx/core/index.js';
import { HERO_IDENTITY, heroKitAt } from '@/components/exercises/vocabulary-blocks/hero-identity/index';
import { heroUltiAt } from '@/components/exercises/vocabulary-blocks/hero-identity/ulti-evolution';
import type { UltiPhase } from '@/components/exercises/vocabulary-blocks/hero-identity/types';
import { heroRamp } from '@/components/exercises/vocabulary-blocks/pixel-fx-layer';
import { heroPaletteFor } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { PFX, type PixelFxId } from '@/components/exercises/vocabulary-blocks/pixel-fx-catalog';
import type { HeroMove, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';

const FX_W = 160;
const FX_H = 112;

let fxCanvas: HTMLCanvasElement | null = null;
let fxCtx: CanvasRenderingContext2D | null = null;
let fxImgData: ImageData | null = null;
let fxFrame: ReturnType<typeof createFrame> | null = null;

function ensureFxSurface(): boolean {
  if (typeof document === 'undefined') return false;
  if (fxCanvas && fxCtx && fxImgData && fxFrame) return true;
  fxCanvas = document.createElement('canvas');
  fxCanvas.width = FX_W;
  fxCanvas.height = FX_H;
  fxCtx = fxCanvas.getContext('2d');
  if (!fxCtx) return false;
  fxImgData = fxCtx.createImageData(FX_W, FX_H);
  fxFrame = createFrame(FX_W, FX_H, 0, 0);
  return true;
}

export interface ResolvedUltiCue {
  fx: PixelFxId;
  start: number;
  layer: 'back' | 'front' | 'both';
  at: 'hero' | 'boss' | 'floor' | 'screen' | 'mid' | 'sky';
  motion?: 'static' | 'travel' | 'arc' | 'drop' | 'homing';
  paletteRamp?: [string, string, string, string];
  actorProxy?: 'hero' | 'boss';
  shake?: number;
}

export interface HeroFxInfo {
  ultiName: string;
  paletteRamp: [string, string, string, string];
  backFxName?: PixelFxId;
  frontFxName: PixelFxId;
  phases: ResolvedUltiCue[];
}

function resolvePhasePalette(
  paletteId: UltiPhase['palette'] | undefined,
  fallback: [string, string, string, string]
): [string, string, string, string] | undefined {
  if (paletteId === 'own') return undefined;
  if (!paletteId || paletteId === 'hero' || paletteId === 'spark') {
    return fallback;
  }
  const pal = (PAL as Record<string, readonly string[] | undefined>)[paletteId];
  if (!pal || pal.length < 3) return fallback;
  return [pal[0], pal[Math.min(2, pal.length - 1)], pal[pal.length - 1], '#ffffff'];
}

function coordsForCue(
  at: ResolvedUltiCue['at'],
  motion: ResolvedUltiCue['motion'],
  localT: number
): { x: number; y: number } {
  const base = (() => {
    switch (at) {
      case 'hero': return { x: 46, y: 64 };
      case 'mid': return { x: 88, y: 56 };
      case 'sky': return { x: 106, y: 20 };
      case 'floor': return { x: 98, y: 84 };
      case 'screen': return { x: 80, y: 56 };
      case 'boss':
      default: return { x: 108, y: 58 };
    }
  })();

  if (motion === 'drop') {
    const k = Math.min(1, Math.max(0, localT * 1.4));
    return { x: base.x, y: Math.round(16 + k * 52) };
  }
  if (motion === 'travel' || motion === 'homing') {
    const k = Math.min(1, Math.max(0, localT));
    return { x: Math.round(46 + k * 64), y: base.y };
  }
  return base;
}

/**
 * Resolves the unique Ulti name, 4-stop color ramp, and full Multi-Phase Director timeline
 * for any of the 100 3D Roblox heroes at Evolution Level 1..4.
 */
export function resolveHeroSignatureFx(
  warriorId: WarriorArchetypeId | string,
  form: number,
  move?: HeroMove | null,
  isUlti = false
): HeroFxInfo {
  const pal = heroPaletteFor(warriorId, form) ?? ['#1e1b4b', '#38bdf8', '#ffffff'];
  const ident = HERO_IDENTITY[warriorId];
  // The battle's own ramp for a hero that keeps her colour at every star; everyone else wears the look's palette.
  const own = ident?.stars && form >= 2 ? heroRamp([pal[1], pal[1], pal[2]], warriorId) : undefined;
  const paletteRamp: [string, string, string, string] = own ? [own[0], own[2], own[3], own[4]] : [pal[0], pal[1], pal[2], '#ffffff'];

  const kit = heroKitAt(warriorId, form);
  const ulti = heroUltiAt(warriorId, form);
  const ultiName = ulti?.name ?? ident?.ulti.name ?? 'SIGNATURE STRIKE';

  let backFxName: PixelFxId | undefined;
  let frontFxName: PixelFxId = 'swordSlash';
  const phases: ResolvedUltiCue[] = [];

  if (isUlti && ulti?.phases?.length) {
    for (const ph of ulti.phases) {
      if (!PFX[ph.fx]) continue;
      const layer = ph.layer ?? 'front';
      if (layer === 'back' && !backFxName) backFxName = ph.fx;
      if (layer !== 'back') frontFxName = ph.fx;
      phases.push({
        fx: ph.fx,
        start: ph.start,
        layer,
        at: ph.at ?? (layer === 'back' ? 'screen' : 'boss'),
        motion: ph.motion,
        paletteRamp: resolvePhasePalette(ph.palette, paletteRamp),
        actorProxy: ph.actorProxy,
        shake: ph.shake,
      });
    }
  } else if (kit?.techniques.length) {
    const picked = move === 'finisher' && ident?.stars
      ? kit.finisher
      : (move && kit.techniques.find((t) => t.move === move)) || kit.techniques[move ? 0 : (Math.max(1, form) - 1) % kit.techniques.length];
    for (const cue of picked.cues) {
      if (!PFX[cue.fx]) continue;
      const layer = cue.layer ?? 'front';
      if (layer === 'back' && !backFxName) backFxName = cue.fx;
      if (layer !== 'back') frontFxName = cue.fx;
      phases.push({
        fx: cue.fx,
        start: 0,
        layer,
        at: cue.at ?? (cue.travel ? 'hero' : 'boss'),
        motion: cue.motion ?? (cue.travel ? 'travel' : 'static'),
        paletteRamp: resolvePhasePalette(cue.palette, paletteRamp),
        actorProxy: cue.actorProxy,
      });
    }
  }

  return { ultiName, paletteRamp, backFxName, frontFxName, phases };
}

/** Returns the active rim-light color for 3D Roblox meshes when an Ulti payoff is firing. */
export function getUltiRimLightColor(
  warriorId: WarriorArchetypeId | string,
  form: number,
  t: number
): string | null {
  const info = resolveHeroSignatureFx(warriorId, form, 'finisher', true);
  let active: ResolvedUltiCue | null = null;
  for (const ph of info.phases) {
    if (ph.fx !== 'impactFrame' && t >= ph.start) active = ph;
  }
  return active ? (active.paletteRamp?.[2] ?? info.paletteRamp[2]) : info.paletteRamp[2];
}

/**
 * Renders a hero's pixelfx module at normalized progress `t` (0..1)
 * tinted with the resolved phase palette onto the target 2D canvas.
 */
export function drawHeroPixelFxLayer(
  targetCtx: CanvasRenderingContext2D,
  fxName: PixelFxId | undefined,
  paletteRamp: readonly string[] | undefined,
  t: number,
  options?: { seed?: number; x?: number; y?: number; layer?: 'back' | 'front'; actorProxy?: 'hero' | 'boss' }
): void {
  if (!fxName || !PFX[fxName] || !ensureFxSurface() || !fxCanvas || !fxCtx || !fxImgData || !fxFrame) {
    return;
  }

  const mod = PFX[fxName] as Parameters<typeof createFx>[0] & { meta?: { actor?: unknown } };
  const opts: Record<string, unknown> = {
    x: options?.x ?? 96,
    y: options?.y ?? 58,
    seed: options?.seed ?? 7,
  };
  if (paletteRamp) opts.palette = [...paletteRamp];
  if (mod.meta?.actor) {
    opts.actor = chibiSilhouetteProxy(options?.actorProxy === 'boss' ? 'boss' : 'hero');
  }
  const inst = createFx(mod, opts);

  const dur = Math.max(0.25, inst.meta?.duration ?? 0.8);
  const simTime = Math.max(0.04, Math.min(0.95, t)) * dur;
  const steps = Math.max(1, Math.min(18, Math.round(simTime / 0.045)));
  const dt = simTime / steps;
  for (let i = 0; i < steps; i++) {
    inst.update(dt);
  }

  clearFrame(fxFrame);
  inst.draw(fxFrame, options?.layer);
  composite(fxFrame, fxImgData.data, null, 1);
  fxCtx.putImageData(fxImgData, 0, 0);

  const cw = targetCtx.canvas.width || 256;
  const ch = targetCtx.canvas.height || 192;
  targetCtx.save();
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(fxCanvas, 0, 0, cw, ch);
  targetCtx.restore();
}

/**
 * Renders all active phases of a Multi-Phase Ulti Director (`back` or `front`) at normalized progress `t` (0..1).
 */
export function drawHeroUltiTimeline(
  targetCtx: CanvasRenderingContext2D,
  phases: readonly ResolvedUltiCue[],
  t: number,
  layer: 'back' | 'front',
  seedBase = 11
): void {
  for (let i = 0; i < phases.length; i++) {
    const ph = phases[i];
    if (ph.layer !== 'both' && ph.layer !== layer) continue;
    if (ph.fx === 'impactFrame') continue;
    if (t < ph.start) continue;
    const span = Math.max(0.22, 1 - ph.start);
    const localT = Math.min(1, (t - ph.start) / span);
    if (localT >= 0.98) continue;
    const pos = coordsForCue(ph.at, ph.motion, localT);
    drawHeroPixelFxLayer(targetCtx, ph.fx, ph.paletteRamp, localT, {
      x: pos.x,
      y: pos.y,
      seed: seedBase + i * 13,
      layer,
      actorProxy: ph.actorProxy,
    });
  }
}
