import { getBattleTuning } from '@/components/exercises/vocabulary-blocks/battle-tuning';
import type { HeroMove, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { drawWarriorChibi } from './hero-chibi';
import { drawHero3DToCanvas } from './hero-3d/registry';
import { drawHybridHeroRig128 } from './hero-rig/registry';
import { isUpgradedHeroId, RIG_128_HEIGHT, RIG_128_WIDTH } from './hero-rig/skeleton';
import { drawSpriteSheetFrame, heroSheetFor, moveFrame } from './sprite-sheet-loader';

export type SpriteDirection = 'down' | 'right' | 'up' | 'left';

export type HairStyle = 'bob' | 'long' | 'short' | 'parted';
export type SpriteAccessory = 'glasses' | 'headphones' | 'cap' | 'ribbon' | 'none';

export interface ChibiProfile {
  hairStyle: HairStyle;
  accessory: SpriteAccessory;
  hair: string;
  hairHighlight: string;
  hairShade: string;
  skin: string;
  skinShade: string;
  coat: string;
  coatLight: string;
  coatShade: string;
  shirt: string;
  pants: string;
}

const PROFILES: ChibiProfile[] = [
  {
    hairStyle: 'long',
    accessory: 'ribbon',
    hair: '#4a323e',
    hairHighlight: '#7a525e',
    hairShade: '#34222d',
    skin: '#efbd93',
    skinShade: '#d99577',
    coat: '#ac7983',
    coatLight: '#c897a0',
    coatShade: '#7d525c',
    shirt: '#f2ede1',
    pants: '#2e2b42',
  },
  {
    hairStyle: 'bob',
    accessory: 'headphones',
    hair: '#503743',
    hairHighlight: '#8e5b55',
    hairShade: '#382430',
    skin: '#f2c79f',
    skinShade: '#d99c7b',
    coat: '#537c78',
    coatLight: '#79a195',
    coatShade: '#375c61',
    shirt: '#f2ede1',
    pants: '#2b2840',
  },
  {
    hairStyle: 'short',
    accessory: 'glasses',
    hair: '#3a3342',
    hairHighlight: '#5d556a',
    hairShade: '#26202e',
    skin: '#e8b388',
    skinShade: '#cf8e6e',
    coat: '#6c829e',
    coatLight: '#8ea4c0',
    coatShade: '#4a5d75',
    shirt: '#f2ede1',
    pants: '#262338',
  },
  {
    hairStyle: 'parted',
    accessory: 'cap',
    hair: '#5b3f35',
    hairHighlight: '#8a614f',
    hairShade: '#3f2a24',
    skin: '#eab68b',
    skinShade: '#d09172',
    coat: '#b38558',
    coatLight: '#d3a877',
    coatShade: '#825c3a',
    shirt: '#f2ede1',
    pants: '#2d283d',
  },
  {
    hairStyle: 'short',
    accessory: 'none',
    hair: '#493c46',
    hairHighlight: '#6f5d6b',
    hairShade: '#312630',
    skin: '#efbd93',
    skinShade: '#d99577',
    coat: '#738967',
    coatLight: '#93aa84',
    coatShade: '#506448',
    shirt: '#f2ede1',
    pants: '#2b2940',
  },
  {
    hairStyle: 'bob',
    accessory: 'glasses',
    hair: '#5c3c3a',
    hairHighlight: '#8b5d56',
    hairShade: '#3e2729',
    skin: '#f0c29a',
    skinShade: '#d69776',
    coat: '#89799c',
    coatLight: '#a697b8',
    coatShade: '#5e5070',
    shirt: '#f2ede1',
    pants: '#29263c',
  },
];

const KNOWN_STUDENT_INDEX: Record<string, number> = {
  'minh uyên': 0,
  'minh uyen': 0,
  'khả nhi': 1,
  'kha nhi': 1,
  'ngọc huy': 2,
  'ngoc huy': 2,
  'dương lâm': 3,
  'duong lam': 3,
};

function hashName(name: string): number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getChibiProfile(studentName?: string | null): ChibiProfile {
  const norm = (studentName || '').trim().toLowerCase();
  if (!norm) return PROFILES[1];
  if (norm in KNOWN_STUDENT_INDEX) {
    return PROFILES[KNOWN_STUDENT_INDEX[norm]];
  }
  return PROFILES[hashName(norm) % PROFILES.length];
}

export interface DrawChibiOptions {
  direction?: SpriteDirection;
  step?: number;
  typing?: boolean;
  holdingItem?: boolean;
  profile?: ChibiProfile;
  studentName?: string | null;
}

const OUTLINE = '#261e32';
const BOOT = '#342442';
const BOOT_SOLE = '#5b4867';
const EYE = '#2b2035';
const BLUSH = '#c97b74';

/**
 * Draws a 20x28 chibi pixel character onto a 2D canvas context.
 * (left, top) is the top-left of the 20x28 grid; center-bottom foot anchor is at (left + 10, top + 27).
 */
export function drawChibiSprite(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  options: DrawChibiOptions = {}
): void {
  const {
    direction = 'down',
    step = 0,
    typing = false,
    holdingItem = false,
    profile: explicitProfile,
    studentName,
  } = options;

  const profile = explicitProfile || getChibiProfile(studentName);
  const s = ((step % 4) + 4) % 4;
  const bob = s === 1 || s === 3 ? -1 : 0;

  const p = (color: string, x: number, y: number, w = 1, h = 1) => {
    const drawX = direction === 'left' ? 20 - x - w : x;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(left + drawX), Math.round(top + y), w, h);
  };

  p('rgba(20, 16, 32, 0.55)', 4, 26, 12, 2);

  const isSide = direction === 'right' || direction === 'left';
  const isUp = direction === 'up';

  if (isSide) {
    const frontShift = s === 1 ? -1 : s === 3 ? 1 : 0;
    const backShift = s === 3 ? -1 : s === 1 ? 1 : 0;
    p(OUTLINE, 6 + backShift, 22, 4, 4);
    p(BOOT, 7 + backShift, 23, 3, 2);
    p(BOOT_SOLE, 7 + backShift, 25, 3, 1);

    p(OUTLINE, 10 + frontShift, 22, 4, 4);
    p(BOOT, 10 + frontShift, 23, 3, 2);
    p(BOOT_SOLE, 10 + frontShift, 25, 3, 1);
  } else {
    const leftLift = s === 1 ? -1 : 0;
    const rightLift = s === 3 ? -1 : 0;
    p(OUTLINE, 5, 22 + leftLift, 4, 4);
    p(BOOT, 6, 22 + leftLift, 3, 3);
    p(BOOT_SOLE, 6, 25 + leftLift, 3, 1);

    p(OUTLINE, 11, 22 + rightLift, 4, 4);
    p(BOOT, 11, 22 + rightLift, 3, 3);
    p(BOOT_SOLE, 11, 25 + rightLift, 3, 1);
  }

  const ty = 15 + bob;
  if (isSide) {
    p(OUTLINE, 5, ty, 9, 8);
    p(profile.coat, 6, ty + 1, 7, 6);
    p(profile.coatLight, 7, ty + 1, 5, 2);
    p(profile.coatShade, 6, ty + 5, 7, 2);
    p(profile.pants, 7, ty + 6, 5, 2);
    const armShift = typing ? (s % 2 === 0 ? 1 : 0) : s === 1 ? 1 : s === 3 ? -1 : 0;
    p(OUTLINE, 8 + armShift, ty + 2, 4, 5);
    p(profile.coatLight, 9 + armShift, ty + 2, 2, 3);
    p(profile.skin, 9 + armShift, ty + 5, 2, 2);
  } else {
    p(OUTLINE, 4, ty, 12, 8);
    p(profile.coat, 5, ty + 1, 10, 6);
    p(profile.coatLight, 6, ty + 1, 8, 2);
    p(profile.coatShade, 5, ty + 5, 10, 2);
    p(profile.pants, 6, ty + 6, 8, 2);

    if (!isUp) {
      p(profile.shirt, 9, ty + 1, 2, 4);
      p('#f1c583', 9, ty + 2, 1, 1);
    }

    const leftArmY = typing && s % 2 === 1 ? ty + 2 : ty + 3 + (s === 1 ? -1 : 0);
    const rightArmY = typing && s % 2 === 0 ? ty + 2 : ty + 3 + (s === 3 ? -1 : 0);
    p(OUTLINE, 3, leftArmY, 2, 4);
    p(profile.skin, 3, leftArmY + 1, 2, 2);
    p(OUTLINE, 15, rightArmY, 2, 4);
    p(profile.skin, 15, rightArmY + 1, 2, 2);
  }

  if (holdingItem && !isUp) {
    const ix = 12;
    const iy = ty + 3;
    p(OUTLINE, ix, iy, 6, 5);
    p('#f8f1e5', ix + 1, iy + 1, 4, 3);
    p('#f1c583', ix + 2, iy + 2, 2, 1);
  }

  const hy = 2 + bob;
  p(OUTLINE, 4, hy, 12, 13);
  p(OUTLINE, 3, hy + 2, 14, 9);
  p(OUTLINE, 2, hy + 4, 16, 5);

  if (isUp) {
    p(profile.hair, 4, hy + 1, 12, 11);
    p(profile.hair, 3, hy + 3, 14, 8);
    p(profile.hairHighlight, 6, hy + 2, 8, 2);
    p(profile.hairShade, 5, hy + 9, 10, 3);
    if (profile.hairStyle === 'long') {
      p(OUTLINE, 4, hy + 11, 12, 4);
      p(profile.hair, 5, hy + 11, 10, 3);
      p(profile.hairShade, 6, hy + 13, 8, 1);
    }
  } else if (isSide) {
    p(profile.hair, 4, hy + 1, 11, 10);
    p(profile.hair, 3, hy + 3, 12, 6);
    p(profile.hairHighlight, 5, hy + 2, 6, 2);
    p(profile.skin, 9, hy + 5, 6, 7);
    p(profile.skin, 11, hy + 7, 5, 4);
    p(profile.skinShade, 9, hy + 11, 5, 1);
    p(profile.hair, 8, hy + 4, 7, 2);
    p(profile.hairShade, 4, hy + 8, 5, 3);
    if (profile.hairStyle === 'long') {
      p(profile.hair, 4, hy + 10, 5, 5);
    }
    p(EYE, 12, hy + 8, 2, 2);
    p(BLUSH, 10, hy + 10, 2, 1);
  } else {
    p(profile.hair, 4, hy + 1, 12, 6);
    p(profile.hair, 3, hy + 3, 14, 5);
    p(profile.hairHighlight, 6, hy + 2, 7, 1);
    p(profile.hair, 3, hy + 6, 2, 5);
    p(profile.hair, 15, hy + 6, 2, 5);
    if (profile.hairStyle === 'long') {
      p(profile.hair, 3, hy + 10, 2, 4);
      p(profile.hair, 15, hy + 10, 2, 4);
    }
    p(profile.skin, 5, hy + 6, 10, 6);
    p(profile.skinShade, 6, hy + 11, 8, 1);
    if (profile.hairStyle === 'parted') {
      p(profile.hair, 5, hy + 5, 4, 2);
      p(profile.hair, 11, hy + 5, 4, 2);
    } else {
      p(profile.hair, 5, hy + 5, 10, 2);
      p(profile.hairShade, 6, hy + 6, 3, 1);
    }
    p(EYE, 7, hy + 8, 2, 2);
    p(EYE, 11, hy + 8, 2, 2);
    p(BLUSH, 6, hy + 10, 2, 1);
    p(BLUSH, 12, hy + 10, 2, 1);
  }

  if (profile.accessory === 'glasses' && !isUp) {
    const glass = '#f1c583';
    if (isSide) {
      p(glass, 11, hy + 7, 4, 1);
      p(glass, 11, hy + 10, 4, 1);
      p(glass, 11, hy + 8, 1, 2);
      p(glass, 14, hy + 8, 1, 2);
    } else {
      p(glass, 6, hy + 7, 4, 1);
      p(glass, 10, hy + 7, 4, 1);
      p(glass, 6, hy + 10, 3, 1);
      p(glass, 11, hy + 10, 3, 1);
      p(glass, 6, hy + 8, 1, 2);
      p(glass, 9, hy + 8, 2, 1);
      p(glass, 13, hy + 8, 1, 2);
    }
  } else if (profile.accessory === 'headphones') {
    const band = '#f1c583';
    const cup = '#d98a5b';
    p(band, 4, hy + 1, 12, 1);
    if (isSide) {
      p(OUTLINE, 6, hy + 6, 4, 5);
      p(cup, 7, hy + 7, 2, 3);
    } else {
      p(OUTLINE, 2, hy + 6, 2, 5);
      p(cup, 2, hy + 7, 2, 3);
      p(OUTLINE, 16, hy + 6, 2, 5);
      p(cup, 16, hy + 7, 2, 3);
    }
  } else if (profile.accessory === 'cap') {
    const cap = '#7c8f78';
    const brim = '#f1c583';
    p(OUTLINE, 4, hy, 12, 4);
    p(cap, 5, hy + 1, 10, 3);
    if (isSide) {
      p(brim, 10, hy + 3, 7, 2);
    } else if (!isUp) {
      p(brim, 5, hy + 3, 10, 2);
    }
  } else if (profile.accessory === 'ribbon') {
    const ribbon = '#f1c583';
    if (isUp) {
      p(ribbon, 12, hy + 3, 3, 2);
    } else if (isSide) {
      p(ribbon, 6, hy + 4, 3, 2);
    } else {
      p(ribbon, 13, hy + 4, 3, 2);
    }
  }
}

export type HeroCombatForm = 0 | 1 | 2 | 3 | 4;
export type HeroCombatPose = 'idle' | 'dash' | 'windup' | 'attack' | 'hit' | 'stunned' | 'defeated';

export interface DrawHeroCombatOptions {
  studentName?: string | null;
  form: HeroCombatForm;
  pose: HeroCombatPose;
  warriorId?: WarriorArchetypeId;
  frame?: number;
  typing?: boolean;
  /** Combo beat being performed and its 0..1 time; drives the articulated attack rig. */
  move?: HeroMove | null;
  moveT?: number;
  /** 0..1 backflip after the combo. */
  flip?: number;
  /** Continuous clock in ms for aura flicker. */
  time?: number;
  /** Eyes lit in the warrior's aura color (ultimates). */
  glowEyes?: boolean;
  /** Turned to face left, kept on the same spot (the chibi stands at x=22 of 64): drawn flipped inside the canvas. */
  mirror?: boolean;
}

/**
 * Draws the Hero on a 64x48 combat canvas: 10 articulated warrior archetypes x 5 transformation tiers.
 */
export function drawHeroCombatSprite(
  ctx: CanvasRenderingContext2D,
  options: DrawHeroCombatOptions
): void {
  const { studentName, form, pose, warriorId, frame = 0, typing = false } = options;
  const cw = ctx.canvas.width || 64;
  const ch = ctx.canvas.height || 48;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cw, ch);
  if (options.mirror) {
    // Mirrored about the chibi's own column, so it turns on the spot. A CSS scaleX(-1) on the canvas did this before,
    // but flipping a layer that holds a live canvas stalled Safari on iPhone for ~0.3 s.
    ctx.save();
    ctx.translate(cw >= RIG_128_WIDTH ? 96 : 44, 0);
    ctx.scale(-1, 1);
    try {
      drawHeroCombatSprite(ctx, { ...options, mirror: false });
    } finally {
      ctx.restore();
    }
    return;
  }

  const artStyle = getBattleTuning().heroArtStyle;
  if (artStyle !== 'classic' && isUpgradedHeroId(warriorId)) {
    const rigOpts = {
      warriorId,
      form,
      pose,
      frame,
      move: options.move,
      moveT: options.moveT,
      time: options.time,
      glowEyes: options.glowEyes,
    };
    if (artStyle === 'roblox3d' && drawHero3DToCanvas(ctx, rigOpts)) {
      void typing;
      return;
    }
    let drewHybrid = false;
    if (cw >= RIG_128_WIDTH && ch >= RIG_128_HEIGHT) {
      drewHybrid = drawHybridHeroRig128(ctx, rigOpts);
    } else {
      ctx.save();
      ctx.scale(cw / RIG_128_WIDTH, ch / RIG_128_HEIGHT);
      drewHybrid = drawHybridHeroRig128(ctx, rigOpts);
      ctx.restore();
    }
    if (drewHybrid) {
      void typing;
      return;
    }
  }

  const drawClassic = () => {
    // During a combo beat the sheet's move-family frames replace the single attack pose.
    const beat = pose === 'attack' && options.move ? moveFrame(options.move, options.moveT ?? 1, frame) : null;
    if (warriorId && drawSpriteSheetFrame(ctx, heroSheetFor(warriorId, form), pose, frame, 64, 48, beat)) {
      return;
    }
    const profile = getChibiProfile(studentName);
    drawWarriorChibi(ctx, {
      warriorId,
      form,
      pose,
      move: options.move,
      moveT: options.moveT,
      flip: options.flip,
      frame,
      time: options.time,
      glowEyes: options.glowEyes,
      look: warriorId
        ? undefined
        : { hair: profile.hair, hairLight: profile.hairHighlight, skin: profile.skin, coat: profile.coat, coatLight: profile.coatLight, coatDark: profile.pants },
    });
  };

  if (cw !== 64 || ch !== 48) {
    ctx.save();
    ctx.scale(cw / 64, ch / 48);
    drawClassic();
    ctx.restore();
  } else {
    drawClassic();
  }
  void typing;
}
