import { createFrame, clearFrame, createFx, composite } from '../pixelfx/core/index.js';
import { HERO_IDENTITY } from '@/components/exercises/vocabulary-blocks/hero-identity/index';
import { heroUltiAt } from '@/components/exercises/vocabulary-blocks/hero-identity/ulti-evolution';
import { heroPaletteFor } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { PFX, type PixelFxId } from '@/components/exercises/vocabulary-blocks/pixel-fx-catalog';
import type { HeroMove, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';

const FX_W = 96;
const FX_H = 72;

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

export interface HeroFxInfo {
  ultiName: string;
  paletteRamp: [string, string, string, string];
  backFxName?: PixelFxId;
  frontFxName: PixelFxId;
}

/**
 * Resolves the unique Ulti name, 4-stop color ramp (from heroPaletteFor),
 * and signature pixelfx modules for any of the 100 heroes at Evolution Level 1..4.
 */
export function resolveHeroSignatureFx(
  warriorId: WarriorArchetypeId | string,
  form: number,
  move?: HeroMove | null,
  isUlti = false
): HeroFxInfo {
  const pal = heroPaletteFor(warriorId, form) ?? ['#1e1b4b', '#38bdf8', '#ffffff'];
  const paletteRamp: [string, string, string, string] = [pal[0], pal[1], pal[2], '#ffffff'];

  const ident = HERO_IDENTITY[warriorId];
  const ulti = heroUltiAt(warriorId, form);
  const ultiName = ulti?.name ?? ident?.ulti.name ?? 'SIGNATURE STRIKE';

  let backFxName: PixelFxId | undefined;
  let frontFxName: PixelFxId = 'swordSlash';

  if (isUlti && ulti?.phases?.length) {
    for (const ph of ulti.phases) {
      if (ph.layer === 'back' && !backFxName && PFX[ph.fx]) {
        backFxName = ph.fx;
      } else if (ph.layer !== 'back' && PFX[ph.fx]) {
        frontFxName = ph.fx;
      }
    }
  } else if (ident?.techniques?.length) {
    const match = move
      ? ident.techniques.find((t) => t.move === move)
      : ident.techniques[(Math.max(1, form) - 1) % ident.techniques.length];
    const picked = match ?? ident.techniques[0];
    for (const cue of picked.cues) {
      if (cue.layer === 'back' && !backFxName && PFX[cue.fx]) {
        backFxName = cue.fx;
      } else if (PFX[cue.fx]) {
        frontFxName = cue.fx;
      }
    }
  }

  return { ultiName, paletteRamp, backFxName, frontFxName };
}

/**
 * Renders a hero's unique pixelfx module at normalized progress `t` (0..1)
 * tinted with the hero's exact level palette onto the target 2D canvas.
 */
export function drawHeroPixelFxLayer(
  targetCtx: CanvasRenderingContext2D,
  fxName: PixelFxId | undefined,
  paletteRamp: readonly string[],
  t: number,
  options?: { seed?: number; x?: number; y?: number; layer?: 'back' | 'front' }
): void {
  if (!fxName || !PFX[fxName] || !ensureFxSurface() || !fxCanvas || !fxCtx || !fxImgData || !fxFrame) {
    return;
  }

  const mod = PFX[fxName] as Parameters<typeof createFx>[0];
  const inst = createFx(mod, {
    x: options?.x ?? 56,
    y: options?.y ?? 42,
    seed: options?.seed ?? 7,
    palette: [...paletteRamp],
  });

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
