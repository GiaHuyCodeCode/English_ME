import type { BossArchetypeId } from '@/components/exercises/vocabulary-blocks/boss-stages';
import { CHIBI_SHEET_IDS } from './chibi-sheet-ids';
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

/** New chibi base: side-view combat sheets. NEXT_PUBLIC_CHIBI_SHEETS=false keeps the built-in sprites. */
const CHIBI_SHEETS_ON = !(process.env.NEXT_PUBLIC_CHIBI_SHEETS === 'false' || process.env.NEXT_PUBLIC_CHIBI_SHEETS === '0');
const SHEET_ROWS: Partial<Record<CombatActorPose, number>> = { idle: 0, dash: 1, windup: 2, attack: 3, hit: 4, stunned: 5, defeated: 6 };
const SHEET_FRAMES: Partial<Record<CombatActorPose, number>> = { idle: 2, dash: 2, windup: 2, attack: 2, hit: 2, stunned: 2, defeated: 2 };
/** Upgrade tier of a combat form (0..4): form I covers 0 and 1, then II, III, IV. Each tier has its own weapon, accessories and hair colour. */
export function chibiTier(form: number): 1 | 2 | 3 | 4 {
  return Math.min(4, Math.max(1, Math.round(form))) as 1 | 2 | 3 | 4;
}
const TIER_SLOTS = new Map<string, SpriteSheetSlot>();
/** The sheet for a hero at a given form, or undefined when the hero has none. */
export function heroSheetFor(id: string | undefined, form: number): SpriteSheetSlot | undefined {
  if (!CHIBI_SHEETS_ON || !id || !CHIBI_SHEET_IDS.includes(id)) return HERO_SPRITE_SHEETS[id as WarriorArchetypeId];
  const t = chibiTier(form);
  const key = `${id}:${t}`;
  let slot = TIER_SLOTS.get(key);
  if (!slot) {
    slot = { url: `/heroes/sheets/${id}${t === 1 ? '' : `_t${t}`}.png`, frameW: 64, frameH: 48, rowByPose: SHEET_ROWS, frameCountByPose: SHEET_FRAMES };
    TIER_SLOTS.set(key, slot);
  }
  return slot;
}
if (CHIBI_SHEETS_ON) {
  for (const id of CHIBI_SHEET_IDS) HERO_SPRITE_SHEETS[id as WarriorArchetypeId] = heroSheetFor(id, 1);
}
export const BOSS_SPRITE_SHEETS: Partial<Record<BossArchetypeId, SpriteSheetSlot>> = {};

const imageCache = new Map<string, HTMLImageElement>();
/** Sheets are tiny; fetch them once the browser is idle so the first frame of a fight already has its sprite. */
export function preloadHeroSheets(): void {
  if (typeof window === 'undefined') return;
  for (const id of CHIBI_SHEET_IDS) for (const t of [1, 2, 3, 4]) { const u = heroSheetFor(id, t)?.url; if (u) getOrLoadImage(u); }
}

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

if (typeof window !== 'undefined' && CHIBI_SHEETS_ON) setTimeout(preloadHeroSheets, 0);
