import type { BossArchetypeId } from '@/components/exercises/vocabulary-blocks/boss-stages';
import type { CombatActorPose, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';

export interface SpriteSheetSlot {
  url?: string;
  frameW: number;
  frameH: number;
  rowByPose: Partial<Record<CombatActorPose, number>>;
  frameCountByPose: Partial<Record<CombatActorPose, number>>;
}

/**
 * Optional PNG Sprite Sheet slots for custom external sprite sheets.
 * Leave `url` undefined to render the built-in crisp pixel-art sprites.
 */
export const HERO_SPRITE_SHEETS: Partial<Record<WarriorArchetypeId, SpriteSheetSlot>> = {};
export const BOSS_SPRITE_SHEETS: Partial<Record<BossArchetypeId, SpriteSheetSlot>> = {};

const imageCache = new Map<string, HTMLImageElement>();

function getOrLoadImage(url: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  let img = imageCache.get(url);
  if (!img) {
    img = new Image();
    img.src = url;
    imageCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function drawSpriteSheetFrame(
  ctx: CanvasRenderingContext2D,
  slot: SpriteSheetSlot | undefined,
  pose: CombatActorPose,
  frame: number,
  destW = 64,
  destH = 48
): boolean {
  if (!slot?.url) return false;
  const img = getOrLoadImage(slot.url);
  if (!img) return false;

  const row = slot.rowByPose[pose] ?? slot.rowByPose.idle ?? 0;
  const count = Math.max(1, slot.frameCountByPose[pose] ?? 1);
  const col = ((Math.trunc(frame) % count) + count) % count;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, destW, destH);
  ctx.drawImage(
    img,
    col * slot.frameW,
    row * slot.frameH,
    slot.frameW,
    slot.frameH,
    0,
    0,
    destW,
    destH
  );
  return true;
}
