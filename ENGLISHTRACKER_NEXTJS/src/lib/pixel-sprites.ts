import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { drawSpriteSheetFrame, HERO_SPRITE_SHEETS } from './sprite-sheet-loader';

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
}

const DARK_EDGE = '#090b12';

/**
 * Draws the Hero on a 64x48 combat canvas across 7 heroic warrior archetypes and 4 transformation tiers.
 */
export function drawHeroCombatSprite(
  ctx: CanvasRenderingContext2D,
  options: DrawHeroCombatOptions
): void {
  const { studentName, form, pose, warriorId, frame = 0, typing = false } = options;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 48);

  if (warriorId && drawSpriteSheetFrame(ctx, HERO_SPRITE_SHEETS[warriorId], pose, frame, 64, 48)) {
    return;
  }

  const f = Number.isFinite(frame) ? Math.abs(Math.trunc(frame)) : 0;
  const profile = getChibiProfile(studentName);
  const px = (color: string, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  let dx = 0;
  let dy = 0;
  if (pose === 'idle') dy = f % 2 === 1 ? -1 : 0;
  else if (pose === 'dash') { dx = 3; dy = -1; }
  else if (pose === 'windup') { dx = -2; dy = 1; }
  else if (pose === 'attack') { dx = 5; }
  else if (pose === 'hit') { dx = -3; dy = -1; }
  else if (pose === 'stunned') { dy = 1; }
  else if (pose === 'defeated') { dx = -1; dy = 7; }

  const baseX = 16 + dx;
  const baseY = 14 + dy;
  const step = pose === 'dash' ? (f % 2 === 0 ? 1 : 3) : pose === 'attack' ? 1 : f % 4;
  const pulse = f % 2;

  // Ground shadow
  px('rgba(9, 11, 18, 0.6)', baseX + 2, 43, pose === 'defeated' ? 20 : 17, 2);

  if (pose === 'defeated') {
    px(DARK_EDGE, baseX - 1, baseY + 12, 22, 10);
    px(profile.coat, baseX + 1, baseY + 13, 10, 7);
    px(profile.hair, baseX + 10, baseY + 11, 10, 8);
    px(profile.skin, baseX + 12, baseY + 14, 7, 5);
    return;
  }

  // Tiered aura backdrop around warrior for Form 1..3
  if (form >= 1) {
    const aura =
      warriorId === 'crimson_moon' ? '#ef4444'
      : warriorId === 'flame_brawler' ? '#f97316'
      : warriorId === 'emerald_saber' ? '#22c55e'
      : warriorId === 'solar_flux' ? '#f59e0b'
      : warriorId === 'lunar_samurai' ? '#22d3ee'
      : warriorId === 'thunder_ronin' ? '#facc15'
      : warriorId === 'void_reaper' ? '#a855f7'
      : warriorId === 'aurora_valkyrie' ? '#f472b6'
      : '#38bdf8';
    px(aura + '40', baseX - 5, baseY + 1, 30, 29);
    if (form >= 2) {
      px(aura, baseX - 6, baseY + 7 + pulse, 2, 8);
      px(aura, baseX + 23, baseY + 6 - pulse, 2, 8);
    }
    if (form >= 3) {
      px('#fde047', baseX - 4, baseY - 2 + pulse, 2, 4);
      px('#ffffff', baseX + 21, baseY - 3 - pulse, 2, 4);
    }
    if (form === 4) {
      // Legendary form: flickering energy wings + halo
      px(aura + '99', baseX - 12, baseY + 4 - pulse, 8, 3);
      px(aura + '99', baseX - 14, baseY + 8 - pulse, 9, 3);
      px(aura + '66', baseX - 13, baseY + 12 - pulse, 7, 3);
      px('#ffffff', baseX - 11, baseY + 5 - pulse, 5, 1);
      px('#fde047', baseX + 5, baseY - 5 - pulse, 10, 1);
      px('#fef9c3', baseX + 7, baseY - 6 - pulse, 6, 1);
    }
  }

  // Dash speed afterimage
  if (pose === 'dash') {
    const trail = warriorId === 'crimson_moon' ? 'rgba(239,68,68,0.42)' : 'rgba(56,189,248,0.42)';
    px(trail, baseX - 12, baseY + 5, 10, 19);
    px('#f8fafc', baseX - 15, baseY + 9, 6, 1);
    px('#f8fafc', baseX - 13, baseY + 17, 7, 1);
  }

  // If no warriorId is assigned (default Form 0 student), draw chibi core + crisp blade
  if (!warriorId) {
    drawChibiSprite(ctx, baseX + 2, baseY + 2, { studentName, direction: 'right', step, typing });
    const ty = baseY + 17;
    if (pose === 'attack') {
      px('#38bdf8', baseX + 18, ty - 2, 16, 2);
      px('#ffffff', baseX + 20, ty - 1, 16, 2);
      px('#fbbf24', baseX + 30, ty - 4, 4, 8);
    } else {
      px('#94a3b8', baseX + 17, ty + 1, 7, 2);
      px('#38bdf8', baseX + 22, ty, 5, 2);
    }
    return;
  }

  // Common heroic body helper (crisp dark outline + articulated legs/cape/head/weapon)
  const drawHeroBody = (cfg: {
    coat: string;
    coatLight: string;
    armor: string;
    armorLight: string;
    hair: string;
    hairLight: string;
    skin: string;
    cape?: string;
    capeLight?: string;
    visor?: string;
    eye: string;
  }) => {
    const stride = step === 1 ? 1 : step === 3 ? -1 : 0;
    // Flowing cape
    if (cfg.cape) {
      px(DARK_EDGE, baseX - 4, baseY + 11 + pulse, 8, 14);
      px(cfg.cape, baseX - 3, baseY + 12 + pulse, 6, 12);
      if (cfg.capeLight) px(cfg.capeLight, baseX - 2, baseY + 13 + pulse, 2, 9);
    }
    // Boots & legs
    px(DARK_EDGE, baseX + 4 - stride, baseY + 22, 6, 7);
    px(DARK_EDGE, baseX + 11 + stride, baseY + 22, 6, 7);
    px(cfg.armor, baseX + 5 - stride, baseY + 23, 4, 5);
    px(cfg.armor, baseX + 12 + stride, baseY + 23, 4, 5);
    px(cfg.armorLight, baseX + 5 - stride, baseY + 23, 2, 3);
    px(cfg.armorLight, baseX + 12 + stride, baseY + 23, 2, 3);

    // Armored torso
    px(DARK_EDGE, baseX + 3, baseY + 12, 14, 11);
    px(cfg.coat, baseX + 4, baseY + 13, 12, 9);
    px(cfg.coatLight, baseX + 5, baseY + 14, 5, 7);
    px(cfg.armor, baseX + 5, baseY + 13, 10, 4);
    px(cfg.armorLight, baseX + 6, baseY + 14, 7, 2);

    // Head & spiky/styled hair
    px(DARK_EDGE, baseX + 3, baseY + 1, 14, 12);
    px(cfg.skin, baseX + 6, baseY + 5, 10, 7);
    px(cfg.hair, baseX + 4, baseY + 2, 12, 5);
    px(cfg.hair, baseX + 2, baseY + 4, 4, 6);
    px(cfg.hairLight, baseX + 6, baseY + 2, 6, 2);
    if (cfg.visor) {
      px(cfg.visor, baseX + 10, baseY + 7, 6, 2);
      px('#ffffff', baseX + 13, baseY + 7, 2, 1);
    } else {
      px(cfg.eye, baseX + 12, baseY + 7, 2, 2);
      px('#ffffff', baseX + 13, baseY + 7, 1, 1);
    }
  };

  switch (warriorId) {
    case 'azure_blade': {
      // Dual-blade black swordsman (cyan + gold blades)
      drawHeroBody({
        coat: '#181c28',
        coatLight: '#2e364f',
        armor: '#334155',
        armorLight: '#94a3b8',
        hair: '#0f172a',
        hairLight: '#334155',
        skin: '#f2c6a0',
        cape: '#111827',
        capeLight: '#38bdf8',
        eye: '#38bdf8',
      });
      // Crossed back sheath + dual energy swords (Elucidator & Dark Repulser vibe)
      if (pose === 'attack') {
        px('#0284c7', baseX + 16, baseY + 11, 24, 3);
        px('#38bdf8', baseX + 18, baseY + 12, 24, 2);
        px('#ffffff', baseX + 22, baseY + 12, 20, 1);
        px('#eab308', baseX + 16, baseY + 18, 22, 3);
        px('#fef08a', baseX + 20, baseY + 19, 19, 1);
      } else if (pose === 'windup') {
        px('#38bdf8', baseX + 1, baseY + 6, 12, 2);
        px('#fbbf24', baseX + 2, baseY + 17, 11, 2);
      } else {
        px('#38bdf8', baseX + 15, baseY + 12, 12, 2);
        px('#ffffff', baseX + 18, baseY + 12, 8, 1);
        px('#fbbf24', baseX - 2, baseY + 17, 11, 2);
      }
      break;
    }

    case 'crimson_moon': {
      // Dark moon swordsman with half skull mask & crimson-black blade
      drawHeroBody({
        coat: '#0f0d14',
        coatLight: '#291e2e',
        armor: '#7f1d1d',
        armorLight: '#ef4444',
        hair: '#f97316',
        hairLight: '#fdba74',
        skin: '#f3d1b0',
        cape: '#09090b',
        capeLight: '#dc2626',
        eye: '#facc15',
      });
      // Half skull mask over left cheek/brow
      px('#f8fafc', baseX + 10, baseY + 4, 6, 6);
      px('#090b12', baseX + 12, baseY + 7, 3, 2);
      px('#facc15', baseX + 13, baseY + 7, 2, 1);
      px('#dc2626', baseX + 11, baseY + 5, 4, 1);
      // Giant black-red Zangetsu-style cleaver
      if (pose === 'attack') {
        px(DARK_EDGE, baseX + 16, baseY + 9, 26, 6);
        px('#dc2626', baseX + 18, baseY + 10, 24, 4);
        px('#090b12', baseX + 19, baseY + 11, 18, 2);
        px('#fecaca', baseX + 35, baseY + 10, 6, 3);
      } else {
        px(DARK_EDGE, baseX + 13, baseY + 10, 15, 5);
        px('#334155', baseX + 15, baseY + 11, 12, 2);
        px('#ef4444', baseX + 14, baseY + 13, 12, 1);
      }
      break;
    }

    case 'flame_brawler': {
      // Straw-hat fire brawler
      drawHeroBody({
        coat: '#dc2626',
        coatLight: '#f87171',
        armor: '#1d4ed8',
        armorLight: '#facc15',
        hair: '#111827',
        hairLight: '#374151',
        skin: '#efc298',
        eye: '#111827',
      });
      // Iconic straw hat on top
      px(DARK_EDGE, baseX + 2, baseY - 1, 16, 4);
      px('#eab308', baseX + 3, baseY, 14, 2);
      px('#dc2626', baseX + 5, baseY + 1, 10, 1);
      px('#fde047', baseX + 5, baseY - 2, 10, 2);
      // Blazing fire fist / giant Haki fist on attack
      if (pose === 'attack') {
        px(DARK_EDGE, baseX + 16, baseY + 9, 24, 12);
        px('#1e1b24', baseX + 27, baseY + 10, 12, 10); // Black Haki giant fist
        px('#f97316', baseX + 17, baseY + 11, 12, 8);
        px('#fde047', baseX + 19, baseY + 13, 8, 4);
      } else {
        px('#f97316', baseX + 15, baseY + 14, 6, 5);
        px('#fde047', baseX + 16, baseY + 15, 4, 3);
      }
      break;
    }

    case 'steel_vanguard': {
      // 8-Hit Swordsman Knight (Silver Greatsword + Crimson Tabard)
      drawHeroBody({
        coat: '#991b1b',
        coatLight: '#dc2626',
        armor: '#64748b',
        armorLight: '#e2e8f0',
        hair: '#78350f',
        hairLight: '#b45309',
        skin: '#f0c49e',
        cape: '#7f1d1d',
        capeLight: '#f87171',
        eye: '#1e293b',
      });
      if (pose === 'attack') {
        px(DARK_EDGE, baseX + 15, baseY + 8, 25, 6);
        px('#e2e8f0', baseX + 17, baseY + 9, 22, 4);
        px('#ffffff', baseX + 19, baseY + 10, 20, 2);
      } else {
        px(DARK_EDGE, baseX + 14, baseY + 6, 4, 15);
        px('#cbd5e1', baseX + 15, baseY + 7, 2, 13);
        px('#facc15', baseX + 13, baseY + 18, 6, 2);
      }
      break;
    }

    case 'lunar_samurai': {
      // Dual-Blade White-Cyan Light Samurai (Topknot + Navy Trench Coat + Twin White-Cyan Katanas)
      drawHeroBody({
        coat: '#1e293b',
        coatLight: '#475569',
        armor: '#cbd5e1',
        armorLight: '#f8fafc',
        hair: '#1e1b4b',
        hairLight: '#4338ca',
        skin: '#d99b72',
        cape: '#0f172a',
        capeLight: '#22d3ee',
        eye: '#e0f2fe',
      });
      // Samurai topknot bun
      px(DARK_EDGE, baseX + 6, baseY - 3, 6, 5);
      px('#1e1b4b', baseX + 7, baseY - 2, 4, 3);
      // Twin luminous white-cyan blades
      if (pose === 'attack') {
        px('#22d3ee', baseX + 16, baseY + 8, 25, 3);
        px('#ffffff', baseX + 18, baseY + 9, 23, 1);
        px('#22d3ee', baseX + 16, baseY + 17, 23, 3);
        px('#ffffff', baseX + 18, baseY + 18, 21, 1);
      } else {
        px('#f8fafc', baseX + 15, baseY + 11, 13, 2);
        px('#22d3ee', baseX + 17, baseY + 12, 11, 1);
        px('#f8fafc', baseX - 1, baseY + 16, 11, 2);
      }
      break;
    }

    case 'solar_flux': {
      // Mega Man Zero Dark/Gold Elemental Armor (Gold Mane + Obsidian Armor + Multi-element Buster/Saber)
      drawHeroBody({
        coat: '#272030',
        coatLight: '#581c87',
        armor: '#d97706',
        armorLight: '#fde047',
        hair: '#facc15',
        hairLight: '#fef9c3',
        skin: '#f3caa6',
        visor: '#a855f7',
        eye: '#fde047',
      });
      // Horned cyber helmet crest
      px(DARK_EDGE, baseX + 5, baseY - 2, 11, 4);
      px('#f59e0b', baseX + 6, baseY - 1, 9, 2);
      px('#22d3ee', baseX + 10, baseY, 3, 2);
      if (pose === 'attack') {
        px('#a855f7', baseX + 16, baseY + 10, 24, 5);
        px('#f59e0b', baseX + 18, baseY + 11, 22, 3);
        px('#ffffff', baseX + 20, baseY + 12, 20, 1);
      } else {
        px('#a855f7', baseX + 15, baseY + 14, 11, 3);
        px('#fde047', baseX + 18, baseY + 15, 7, 1);
      }
      break;
    }

    case 'emerald_saber': {
      // Mega Man Zero Red Armor + Blonde Ponytail + Emerald Z-Saber
      drawHeroBody({
        coat: '#b91c1c',
        coatLight: '#ef4444',
        armor: '#f8fafc',
        armorLight: '#fde047',
        hair: '#fde047',
        hairLight: '#fef9c3',
        skin: '#f3caa6',
        cape: '#eab308',
        capeLight: '#fef08a',
        visor: '#38bdf8',
        eye: '#38bdf8',
      });
      // Red cyber helmet + forehead crystal
      px(DARK_EDGE, baseX + 4, baseY - 2, 12, 5);
      px('#dc2626', baseX + 5, baseY - 1, 10, 3);
      px('#22d3ee', baseX + 11, baseY, 3, 2);
      // Iconic Emerald Z-Saber
      if (pose === 'attack') {
        px('#16a34a', baseX + 15, baseY + 6, 26, 8);
        px('#4ade80', baseX + 17, baseY + 8, 24, 4);
        px('#ffffff', baseX + 19, baseY + 9, 22, 2);
      } else {
        px('#22c55e', baseX + 15, baseY + 10, 14, 4);
        px('#bbf7d0', baseX + 17, baseY + 11, 11, 2);
      }
      break;
    }

    case 'thunder_ronin': {
      // Storm ronin: indigo kimono, gold lightning nodachi
      drawHeroBody({
        coat: '#312e81',
        coatLight: '#4f46e5',
        armor: '#1e1b4b',
        armorLight: '#facc15',
        hair: '#e5e7eb',
        hairLight: '#ffffff',
        skin: '#efc298',
        cape: '#1e1b4b',
        capeLight: '#facc15',
        eye: '#facc15',
      });
      // Straw kasa hat
      px(DARK_EDGE, baseX + 1, baseY - 1, 18, 3);
      px('#ca8a04', baseX + 2, baseY - 1, 16, 2);
      px('#fde047', baseX + 7, baseY - 3, 6, 2);
      if (pose === 'attack') {
        px('#facc15', baseX + 16, baseY + 9, 26, 3);
        px('#ffffff', baseX + 18, baseY + 10, 24, 1);
        px('#fde047', baseX + 26 + pulse * 3, baseY + 5, 2, 4);
        px('#fde047', baseX + 34 - pulse * 3, baseY + 12, 2, 4);
      } else {
        px('#94a3b8', baseX + 14, baseY + 12, 14, 2);
        px('#facc15', baseX + 20, baseY + 11, 2, 1);
      }
      break;
    }

    case 'void_reaper': {
      // Void reaper: hooded violet cloak + crescent scythe
      drawHeroBody({
        coat: '#1e1033',
        coatLight: '#3b0764',
        armor: '#581c87',
        armorLight: '#c084fc',
        hair: '#0f0a1e',
        hairLight: '#3b0764',
        skin: '#d8b4fe',
        cape: '#0f0a1e',
        capeLight: '#a855f7',
        visor: '#e879f9',
        eye: '#e879f9',
      });
      // Hood peak
      px(DARK_EDGE, baseX + 4, baseY - 2, 12, 4);
      px('#3b0764', baseX + 5, baseY - 1, 10, 3);
      if (pose === 'attack') {
        px(DARK_EDGE, baseX + 16, baseY + 2, 3, 22);
        px('#a855f7', baseX + 18, baseY + 2, 20, 3);
        px('#e9d5ff', baseX + 22, baseY + 3, 16, 1);
        px('#a855f7', baseX + 34, baseY + 5, 4, 6);
      } else {
        px('#475569', baseX + 15, baseY + 2, 2, 22);
        px('#a855f7', baseX + 15, baseY + 1, 10, 2);
        px('#e9d5ff', baseX + 22, baseY + 3, 3, 3);
      }
      break;
    }

    case 'aurora_valkyrie': {
      // Aurora valkyrie: winged helm, rose-teal armor, holy lance
      drawHeroBody({
        coat: '#831843',
        coatLight: '#db2777',
        armor: '#f8fafc',
        armorLight: '#5eead4',
        hair: '#fde68a',
        hairLight: '#fffbeb',
        skin: '#f6d2b8',
        cape: '#f472b6',
        capeLight: '#5eead4',
        eye: '#0d9488',
      });
      // Winged helm
      px(DARK_EDGE, baseX + 4, baseY - 1, 12, 3);
      px('#e2e8f0', baseX + 5, baseY, 10, 2);
      px('#ffffff', baseX + 1, baseY - 3, 4, 2);
      px('#ffffff', baseX + 15, baseY - 3, 4, 2);
      if (pose === 'attack') {
        px('#5eead4', baseX + 16, baseY + 12, 28, 2);
        px('#ffffff', baseX + 18, baseY + 12, 24, 1);
        px('#f472b6', baseX + 40, baseY + 10, 4, 6);
      } else {
        px('#e2e8f0', baseX + 16, baseY - 2, 2, 26);
        px('#5eead4', baseX + 15, baseY - 4, 4, 3);
      }
      break;
    }
  }

  // Hit & Stun overlays
  if (pose === 'hit') {
    px('rgba(248, 250, 252, 0.55)', baseX + 3, baseY + 3, 15, 22);
    px('#f87171', baseX + 15, baseY + 6, 5, 2);
    px('#fef08a', baseX + 16, baseY + 11, 6, 2);
  } else if (pose === 'stunned') {
    const offsetA = (f % 4) * 3;
    const offsetB = ((f + 2) % 4) * 3;
    px('#fde047', baseX + 3 + offsetA, baseY - 4, 3, 2);
    px('#38bdf8', baseX + 14 - offsetB, baseY - 3, 3, 2);
  }
}
