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

  // Foot shadow stays fixed on the center-bottom anchor
  p('rgba(20, 16, 32, 0.55)', 4, 26, 12, 2);

  const isSide = direction === 'right' || direction === 'left';
  const isUp = direction === 'up';

  // Feet / Legs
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

  // Torso & Coat
  const ty = 15 + bob;
  if (isSide) {
    p(OUTLINE, 5, ty, 9, 8);
    p(profile.coat, 6, ty + 1, 7, 6);
    p(profile.coatLight, 7, ty + 1, 5, 2);
    p(profile.coatShade, 6, ty + 5, 7, 2);
    p(profile.pants, 7, ty + 6, 5, 2);
    // Side arm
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
      // Shirt collar & front opening
      p(profile.shirt, 9, ty + 1, 2, 4);
      p('#f1c583', 9, ty + 2, 1, 1);
    }

    // Arms
    const leftArmY = typing && s % 2 === 1 ? ty + 2 : ty + 3 + (s === 1 ? -1 : 0);
    const rightArmY = typing && s % 2 === 0 ? ty + 2 : ty + 3 + (s === 3 ? -1 : 0);
    p(OUTLINE, 3, leftArmY, 2, 4);
    p(profile.skin, 3, leftArmY + 1, 2, 2);
    p(OUTLINE, 15, rightArmY, 2, 4);
    p(profile.skin, 15, rightArmY + 1, 2, 2);
  }

  // Optional carried parchment/book when delivering/moving
  if (holdingItem && !isUp) {
    const ix = isSide ? 12 : 12;
    const iy = ty + 3;
    p(OUTLINE, ix, iy, 6, 5);
    p('#f8f1e5', ix + 1, iy + 1, 4, 3);
    p('#f1c583', ix + 2, iy + 2, 2, 1);
  }

  // Head (12-14px wide, stepped chibi silhouette)
  const hy = 2 + bob;
  p(OUTLINE, 4, hy, 12, 13);
  p(OUTLINE, 3, hy + 2, 14, 9);
  p(OUTLINE, 2, hy + 4, 16, 5);

  if (isUp) {
    // Back of head covered by hair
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
    // Side face (facing right before left-flip)
    p(profile.hair, 4, hy + 1, 11, 10);
    p(profile.hair, 3, hy + 3, 12, 6);
    p(profile.hairHighlight, 5, hy + 2, 6, 2);
    // Face profile on front side
    p(profile.skin, 9, hy + 5, 6, 7);
    p(profile.skin, 11, hy + 7, 5, 4);
    p(profile.skinShade, 9, hy + 11, 5, 1);
    // Hair bang over forehead
    p(profile.hair, 8, hy + 4, 7, 2);
    p(profile.hairShade, 4, hy + 8, 5, 3);
    if (profile.hairStyle === 'long') {
      p(profile.hair, 4, hy + 10, 5, 5);
    }
    // Single eye
    p(EYE, 12, hy + 8, 2, 2);
    p(BLUSH, 10, hy + 10, 2, 1);
  } else {
    // Front face ('down')
    p(profile.hair, 4, hy + 1, 12, 6);
    p(profile.hair, 3, hy + 3, 14, 5);
    p(profile.hairHighlight, 6, hy + 2, 7, 1);
    // Side hair framing face
    p(profile.hair, 3, hy + 6, 2, 5);
    p(profile.hair, 15, hy + 6, 2, 5);
    if (profile.hairStyle === 'long') {
      p(profile.hair, 3, hy + 10, 2, 4);
      p(profile.hair, 15, hy + 10, 2, 4);
    }
    // Face
    p(profile.skin, 5, hy + 6, 10, 6);
    p(profile.skinShade, 6, hy + 11, 8, 1);
    // Fringe / bangs
    if (profile.hairStyle === 'parted') {
      p(profile.hair, 5, hy + 5, 4, 2);
      p(profile.hair, 11, hy + 5, 4, 2);
    } else {
      p(profile.hair, 5, hy + 5, 10, 2);
      p(profile.hairShade, 6, hy + 6, 3, 1);
    }
    // Eyes & cheeks
    p(EYE, 7, hy + 8, 2, 2);
    p(EYE, 11, hy + 8, 2, 2);
    p(BLUSH, 6, hy + 10, 2, 1);
    p(BLUSH, 12, hy + 10, 2, 1);
  }

  // Recognizable accessories (readable even in grayscale / at 1x)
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

export type HeroCombatForm = 0 | 1 | 2 | 3;
export type HeroCombatPose = 'idle' | 'dash' | 'windup' | 'attack' | 'hit' | 'stunned' | 'defeated';

export interface DrawHeroCombatOptions {
  studentName?: string | null;
  form: HeroCombatForm;
  pose: HeroCombatPose;
  frame?: number;
  typing?: boolean;
}

/**
 * Draws the Hero on a 64x48 combat canvas with transformation Forms 0-3 and combat poses.
 * Preserves the student's chibi identity (hair, coat, accessory) while layering combat gear & FX.
 */
export function drawHeroCombatSprite(
  ctx: CanvasRenderingContext2D,
  options: DrawHeroCombatOptions
): void {
  const { studentName, form, pose, frame = 0, typing = false } = options;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 48);

  const f = Number.isFinite(frame) ? Math.abs(Math.trunc(frame)) : 0;
  const profile = getChibiProfile(studentName);
  const px = (color: string, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  let dx = 0;
  let dy = 0;
  if (pose === 'idle') {
    dy = f % 2 === 1 ? -1 : 0;
  } else if (pose === 'dash') {
    dx = 2;
    dy = -1;
  } else if (pose === 'windup') {
    dx = -2;
    dy = 1;
  } else if (pose === 'attack') {
    dx = 4;
  } else if (pose === 'hit') {
    dx = -3;
    dy = -1;
  } else if (pose === 'stunned') {
    dy = 1;
  } else if (pose === 'defeated') {
    dx = -1;
    dy = 7;
  }

  const baseX = 18 + dx;
  const baseY = 16 + dy;
  const step = pose === 'dash' ? (f % 2 === 0 ? 1 : 3) : pose === 'attack' ? 1 : f % 4;

  // Ground shadow
  px('rgba(18, 12, 30, 0.5)', baseX + 2, 43, pose === 'defeated' ? 18 : 15, 2);

  // Dash afterimage trail behind the hero
  if (pose === 'dash') {
    const trailColor =
      form === 3
        ? 'rgba(192, 132, 252, 0.35)'
        : form === 2
          ? 'rgba(168, 85, 247, 0.35)'
          : form === 1
            ? 'rgba(34, 211, 238, 0.35)'
            : 'rgba(248, 250, 252, 0.25)';
    const trailCore =
      form === 3
        ? 'rgba(248, 250, 252, 0.3)'
        : form === 2
          ? 'rgba(250, 204, 21, 0.25)'
          : form === 1
            ? 'rgba(165, 243, 252, 0.3)'
            : 'rgba(148, 163, 184, 0.22)';
    px(trailColor, baseX - 11, baseY + 5, 9, 17);
    px(trailCore, baseX - 6, baseY + 3, 7, 19);
    px('#f8fafc', baseX - 15, baseY + 9, 5, 1);
    px('#f8fafc', baseX - 13, baseY + 15, 6, 1);
    px('#f8fafc', baseX - 16, baseY + 21, 4, 1);
  }

  // Form 2 & Form 3 back-layer aura / cape before drawing the base chibi
  if (form === 2 && pose !== 'defeated') {
    // Jagged Dragon cloak & purple flame aura
    const flameShift = f % 2;
    px('#2e1065', baseX - 5, baseY + 14, 9, 11);
    px('#4c1d95', baseX - 4, baseY + 15, 7, 9);
    px('#a855f7', baseX - 6, baseY + 16 + flameShift, 2, 5);
    px('#facc15', baseX - 4, baseY + 22, 3, 2);
    px('#a855f7', baseX - 8, baseY + 9 - flameShift, 2, 4);
    px('#c084fc', baseX - 5, baseY + 5 + flameShift, 2, 3);
    px('#facc15', baseX - 3, baseY + 2 - flameShift, 1, 2);
  } else if (form === 3 && pose !== 'defeated') {
    // Cosmic Sovereign spiky aura & floating energy wings
    const pulse = f % 2;
    px('rgba(168, 85, 247, 0.36)', baseX - 7, baseY - 2, 34, 30);
    px('#a855f7', baseX - 8, baseY + 4 + pulse, 4, 12);
    px('#e0e7ff', baseX - 6, baseY + 6 + pulse, 3, 8);
    px('#38bdf8', baseX - 10, baseY + 2 - pulse, 3, 4);
    px('#f8fafc', baseX + 20, baseY + 2 + pulse, 3, 5);
    px('#c084fc', baseX - 4, baseY - 5 - pulse, 2, 3);
    px('#38bdf8', baseX + 14, baseY - 6 + pulse, 2, 3);
  }

  if (pose === 'defeated') {
    // Collapsed defeated pose on ground
    px(OUTLINE, baseX - 2, baseY + 10, 22, 10);
    px(profile.coat, baseX, baseY + 11, 10, 7);
    px(profile.pants, baseX - 1, baseY + 14, 5, 4);
    px(profile.hair, baseX + 9, baseY + 9, 10, 8);
    px(profile.skin, baseX + 11, baseY + 12, 7, 5);
    px('#94a3b8', baseX + 14, baseY + 14, 2, 1);
    return;
  }

  // Draw the student's recognizable 20x28 chibi core facing right
  drawChibiSprite(ctx, baseX, baseY, {
    studentName,
    direction: 'right',
    step,
    typing,
  });

  // Form-specific armor, headgear, drone & weapon layers
  const torsoY = baseY + 15 + (step === 1 || step === 3 ? -1 : 0);
  const headY = baseY + 2 + (step === 1 || step === 3 ? -1 : 0);

  if (form === 0) {
    // Form 0: basic student energy blade on attack / windup
    if (pose === 'windup') {
      px('#38bdf8', baseX + 5, torsoY + 1, 3, 4);
      px('#f8fafc', baseX + 6, torsoY + 2, 1, 2);
    } else if (pose === 'attack') {
      px('#38bdf8', baseX + 16, torsoY - 2, 14, 2);
      px('#f8fafc', baseX + 18, torsoY - 1, 14, 2);
      px('#fbbf24', baseX + 28, torsoY - 4, 4, 8);
      px('#f8fafc', baseX + 30, torsoY - 2, 3, 4);
      px('#38bdf8', baseX + 22, torsoY + 3, 10, 2);
    }
  } else if (form === 1) {
    // Form 1: Cyber Lancer / Gear Brawler
    const droneBob = f % 2 === 0 ? 0 : -1;
    // Floating cyber drone at top-left
    px('#1e293b', baseX - 11, headY - 2 + droneBob, 7, 5);
    px('#cbd5e1', baseX - 10, headY - 1 + droneBob, 5, 3);
    px('#22d3ee', baseX - 8, headY + droneBob, 2, 1);
    px('#38bdf8', baseX - 9, headY + 3 + droneBob, 1, 2);

    // Silver-cyan shoulder pauldron & chest core
    px('#334155', baseX + 5, torsoY, 8, 5);
    px('#e2e8f0', baseX + 6, torsoY + 1, 6, 2);
    px('#22d3ee', baseX + 8, torsoY + 3, 3, 2);

    // Cyan cyber visor across eye line
    px('#0e7490', baseX + 10, headY + 7, 7, 3);
    px('#22d3ee', baseX + 11, headY + 8, 5, 2);
    px('#a5f3fc', baseX + 13, headY + 8, 2, 1);

    // Cyber lance / gear gauntlet
    if (pose === 'attack') {
      // Extended cyan energy lance reaching right
      px('#0e7490', baseX + 14, torsoY + 1, 25, 4);
      px('#22d3ee', baseX + 15, torsoY + 2, 26, 2);
      px('#f8fafc', baseX + 19, torsoY + 2, 23, 1);
      px('#a5f3fc', baseX + 20, torsoY - 1, 2, 8);
      px('#22d3ee', baseX + 26, torsoY, 2, 6);
    } else if (pose === 'windup') {
      px('#94a3b8', baseX + 2, torsoY + 1, 10, 3);
      px('#22d3ee', baseX + 1, torsoY, 4, 5);
    } else {
      // Ready stance lance angled slightly up-right
      px('#94a3b8', baseX + 11, torsoY + 2, 11, 2);
      px('#22d3ee', baseX + 20, torsoY, 6, 3);
      px('#a5f3fc', baseX + 23, torsoY + 1, 3, 1);
    }
  } else if (form === 2) {
    // Form 2: Dragon Warrior (Violet-Gold Dark Dragon armor + horns)
    // Dragon horns on head
    px('#4c1d95', baseX + 6, headY - 2, 3, 4);
    px('#facc15', baseX + 4, headY - 4, 3, 3);
    px('#fde047', baseX + 3, headY - 5, 2, 2);
    px('#4c1d95', baseX + 12, headY - 2, 3, 3);
    px('#facc15', baseX + 13, headY - 4, 2, 3);

    // Dark dragon shoulder & chest armor
    px('#2e1065', baseX + 5, torsoY, 9, 6);
    px('#7e22ce', baseX + 6, torsoY + 1, 7, 3);
    px('#facc15', baseX + 6, torsoY + 1, 2, 2);
    px('#facc15', baseX + 11, torsoY + 3, 2, 2);

    // Glowing gold/violet combat visor highlight
    px('#facc15', baseX + 12, headY + 8, 3, 1);

    if (pose === 'attack') {
      // Dragon Tail / Dragon Impact burst
      px('#4c1d95', baseX + 15, torsoY - 3, 22, 10);
      px('#a855f7', baseX + 17, torsoY - 2, 22, 8);
      px('#facc15', baseX + 21, torsoY, 19, 4);
      px('#fef08a', baseX + 26, torsoY + 1, 15, 2);
      px('#facc15', baseX + 36, torsoY - 4, 4, 12);
    } else if (pose === 'windup') {
      px('#a855f7', baseX + 10, torsoY - 2, 7, 7);
      px('#facc15', baseX + 12, torsoY, 3, 3);
    } else {
      // Dragon gauntlet
      px('#4c1d95', baseX + 12, torsoY + 2, 6, 5);
      px('#facc15', baseX + 15, torsoY + 3, 3, 3);
    }
  } else {
    // Form 3: Awakened Cosmic Sovereign (Silver-white luminous hair/crown + cosmic armor)
    // Luminous silver-white hair overlay & cosmic crown crest
    px('#e0e7ff', baseX + 4, headY + 1, 11, 5);
    px('#f8fafc', baseX + 5, headY, 9, 3);
    px('#c084fc', baseX + 8, headY - 4, 4, 4);
    px('#f8fafc', baseX + 9, headY - 5, 2, 3);
    px('#38bdf8', baseX + 12, headY + 8, 3, 2);

    // White-violet cosmic shoulder armor
    px('#4c1d95', baseX + 4, torsoY - 1, 10, 7);
    px('#f8fafc', baseX + 5, torsoY, 8, 3);
    px('#38bdf8', baseX + 9, torsoY + 3, 3, 2);
    px('#c084fc', baseX + 6, torsoY + 4, 3, 2);

    // Floating cosmic energy orb / sword
    if (pose === 'attack') {
      // X-Cross Cosmic Nova beam & starlight slash
      px('#7e22ce', baseX + 15, torsoY - 5, 24, 14);
      px('#c084fc', baseX + 17, torsoY - 3, 24, 10);
      px('#38bdf8', baseX + 20, torsoY - 1, 22, 6);
      px('#f8fafc', baseX + 22, torsoY + 1, 21, 2);
      // Cross flare
      px('#f8fafc', baseX + 34, torsoY - 7, 2, 18);
      px('#fde047', baseX + 31, torsoY - 4, 8, 2);
      px('#fde047', baseX + 31, torsoY + 6, 8, 2);
    } else if (pose === 'windup') {
      px('#c084fc', baseX + 13, torsoY - 2, 7, 7);
      px('#f8fafc', baseX + 15, torsoY, 3, 3);
    } else {
      const floatY = f % 2 === 0 ? -1 : 0;
      px('#c084fc', baseX + 17, torsoY - 1 + floatY, 5, 5);
      px('#f8fafc', baseX + 18, torsoY + floatY, 3, 3);
    }
  }

  // Impact & Stun overlays
  if (pose === 'hit') {
    px('rgba(248, 250, 252, 0.55)', baseX + 3, baseY + 3, 15, 22);
    px('#f87171', baseX + 15, baseY + 6, 5, 2);
    px('#fef08a', baseX + 16, baseY + 11, 6, 2);
    px('#f87171', baseX + 14, baseY + 17, 5, 2);
  } else if (pose === 'stunned') {
    // Orbiting stun stars above head driven by frame
    const offsetA = (f % 4) * 3;
    const offsetB = ((f + 2) % 4) * 3;
    px('#fde047', baseX + 3 + offsetA, headY - 5, 3, 2);
    px('#f8fafc', baseX + 4 + offsetA, headY - 5, 1, 1);
    px('#38bdf8', baseX + 14 - offsetB, headY - 4, 3, 2);
    px('#f8fafc', baseX + 15 - offsetB, headY - 4, 1, 1);
  }
}
