import type { BossArchetypeId } from '@/components/exercises/vocabulary-blocks/boss-stages';
import { CHIBI_SHEET_IDS } from './chibi-sheet-ids';
import { getPixelStyle } from './pixel-style';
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

/** New chibi base: side-view combat sheets, used while the player's pixel style is 'new' (see pixel-style.ts). */
const SHEET_ROWS: Partial<Record<CombatActorPose, number>> = { idle: 0, dash: 1, windup: 2, attack: 3, hit: 4, stunned: 5, defeated: 6 };
/** Move families: rows 7..16 of a sheet, each two frames (anticipation, strike) drawn for the hero's own weapon. */
export type MoveFamily = 'high' | 'low' | 'sweep' | 'lunge' | 'launch' | 'air' | 'slam' | 'kick' | 'beam' | 'finisher';
const FAMILY_ROWS: Record<MoveFamily, number> = { high: 7, low: 8, sweep: 9, lunge: 10, launch: 11, air: 12, slam: 13, kick: 14, beam: 15, finisher: 16 };
/** Which family each combo move is drawn with (exclusive moves included: each hero's kit resolves to its own weapon's version). */
export const MOVE_FAMILY: Record<string, MoveFamily> = {
  slashDown: 'high', slashUp: 'low', slashFlat: 'sweep', thrust: 'lunge', uppercut: 'launch', spinSlash: 'sweep', diveSlam: 'slam', roundKick: 'kick',
  rushJab: 'lunge', launcher: 'launch', quakeStomp: 'slam', aerialRave: 'air', phantomDash: 'lunge', drillSpin: 'lunge', heelDrop: 'kick',
  cloneRush: 'lunge', spiralOrb: 'beam', kiBeam: 'beam', flowingDance: 'sweep', tripleTornado: 'sweep', grappleSpin: 'air', hollowOrb: 'beam',
  earthSpikes: 'slam', tiaraDisc: 'beam', flameTiger: 'low', godspeedBlink: 'air', chidoriLance: 'lunge', seriousPunch: 'launch', glacierWall: 'slam',
  meteorFist: 'air', shadowRise: 'launch', plumBlossom: 'lunge', cardStorm: 'beam', chainLash: 'low', giantPalm: 'slam', rocketPunch: 'lunge',
  dragonCoil: 'low', chronoSlash: 'sweep', finisher: 'finisher',
};
/** Moves that strike over and over: they alternate wind-back and strike instead of holding the strike frame. */
const FLURRY: ReadonlySet<MoveFamily> = new Set<MoveFamily>(['lunge', 'air', 'sweep', 'beam']);
export function moveFrame(move: string, moveT: number, step: number): { row: number; col: number } | null {
  const family = MOVE_FAMILY[move];
  if (!family) return null;
  const t = Math.min(1, Math.max(0, moveT));
  const col = t < 0.2 ? 0 : FLURRY.has(family) && family !== 'beam' ? (step % 2 === 0 ? 1 : 0) : 1;
  return { row: FAMILY_ROWS[family], col };
}
const SHEET_FRAMES: Partial<Record<CombatActorPose, number>> = { idle: 2, dash: 2, windup: 2, attack: 2, hit: 2, stunned: 2, defeated: 2 };
/** Upgrade tier of a combat form (0..4): form I covers 0 and 1, then II, III, IV. Each tier has its own weapon, accessories and hair colour. */
export function chibiTier(form: number): 1 | 2 | 3 | 4 {
  return Math.min(4, Math.max(1, Math.round(form))) as 1 | 2 | 3 | 4;
}
const TIER_SLOTS = new Map<string, SpriteSheetSlot>();
/** The sheet for a hero at a given form, or undefined when the hero has none. */
export function heroSheetFor(id: string | undefined, form: number): SpriteSheetSlot | undefined {
  if (!id || getPixelStyle() !== 'new' || !CHIBI_SHEET_IDS.includes(id)) return HERO_SPRITE_SHEETS[id as WarriorArchetypeId];
  const t = chibiTier(form);
  const key = `${id}:${t}`;
  let slot = TIER_SLOTS.get(key);
  if (!slot) {
    slot = { url: `/heroes/sheets/${id}${t === 1 ? '' : `_t${t}`}.png`, frameW: 64, frameH: 48, rowByPose: SHEET_ROWS, frameCountByPose: SHEET_FRAMES };
    TIER_SLOTS.set(key, slot);
  }
  return slot;
}
export const BOSS_SPRITE_SHEETS: Partial<Record<BossArchetypeId, SpriteSheetSlot>> = {};

const imageCache = new Map<string, HTMLImageElement>();
/** Sheets are tiny; fetch them once the browser is idle so the first frame of a fight already has its sprite. */
export function preloadHeroSheets(): void {
  if (typeof window === 'undefined' || getPixelStyle() !== 'new') return;
  for (const id of CHIBI_SHEET_IDS) for (const t of [1, 2, 3, 4]) { const u = heroSheetFor(id, t)?.url; if (u) getOrLoadImage(u); }
}

/** Where the hero's body is centred inside its 64px frame: the old chibi stands at x=22, the new sheets are centred (~30). */
export function heroRootX(): number { return getPixelStyle() === 'new' ? 30 : 22; }

/** URL of the front-facing chibi (calm, eyes open) for a hero form, or null when it has none / the old style is on. */
export function chibiFrontUrl(id: string | undefined, form: number): string | null {
  if (!id || getPixelStyle() !== 'new' || !CHIBI_SHEET_IDS.includes(id)) return null;
  const t = chibiTier(form);
  return `/heroes/chibi/${id}${t === 1 ? '' : `_t${t}`}.png`;
}

const headBoxes = new Map<string, { cx: number; top: number }>();
/** Where the head sits in a front chibi: horizontal centre of the figure and the top row of its hair, so a crop can frame the face. */
export function chibiHeadBox(img: HTMLImageElement): { cx: number; top: number } {
  const hit = headBoxes.get(img.src);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  let box = { cx: c.width / 2, top: 8 };
  if (g) {
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let top = -1;
    let lo = c.width;
    let hi = -1;
    for (let y = 0; y < c.height && (top < 0 || y < top + 12); y++) {
      for (let x = 0; x < c.width; x++) {
        if (d[(y * c.width + x) * 4 + 3] > 40) { if (top < 0) top = y; if (x < lo) lo = x; if (x > hi) hi = x; }
      }
    }
    if (top >= 0) box = { cx: (lo + hi + 1) / 2, top };
  }
  headBoxes.set(img.src, box);
  return box;
}

/** Front-facing chibi (angry eyes open / eyes closed) for the pre-ultimate cut-in; null while loading, or in the old pixel style. */
export function chibiFrontFor(id: string | undefined, form: number): { open: HTMLImageElement; closed: HTMLImageElement } | null {
  if (!id || getPixelStyle() !== 'new' || !CHIBI_SHEET_IDS.includes(id)) return null;
  const t = chibiTier(form);
  const base = `/heroes/chibi/${id}${t === 1 ? '' : `_t${t}`}`;
  const open = getOrLoadImage(`${base}_p.png`); // angry close-up, big eyes, 128x96
  const closed = getOrLoadImage(`${base}_pc.png`);
  return open && closed ? { open, closed } : null;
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
  destH = 48,
  override?: { row: number; col: number } | null
): boolean {
  if (!slot?.url) return false;
  const img = getOrLoadImage(slot.url);
  if (!img) return false;

  const row = override ? override.row : slot.rowByPose[pose] ?? slot.rowByPose.idle ?? 0;
  const count = Math.max(1, slot.frameCountByPose[pose] ?? 1);
  const col = override ? override.col : ((Math.trunc(frame) % count) + count) % count;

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

if (typeof window !== 'undefined') setTimeout(preloadHeroSheets, 0);
