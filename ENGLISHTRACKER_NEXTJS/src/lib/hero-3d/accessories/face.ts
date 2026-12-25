import * as THREE from 'three';
import { flatMat } from '../materials';

export type FacialExpression =
  | 'normal'
  | 'fierce'
  | 'smirk'
  | 'grin'
  | 'menace'
  | 'blank'
  | 'awakened';

export type FaceEmotion =
  | 'idle'
  | 'focus'
  | 'battle'
  | 'pain'
  | 'dazed'
  | 'joy'
  | 'hype';

export type FaceTemper = 'cute' | 'heroic' | 'cocky' | 'stoic';

export type SchoolEyeAccent = 'none' | 'idol' | 'cyber' | 'cursed';

export type EyeStyle =
  | 'standard'
  | 'sharp'
  | 'slit'
  | 'blank'
  | 'fourEyes'
  | 'sixEyes';

export type FaceMarkId =
  | 'none'
  | 'eyeScar'
  | 'longEyeScar'
  | 'foreheadScar'
  | 'demonSlayerMark'
  | 'whiskers'
  | 'burnScar'
  | 'sukunaMarks'
  | 'kokushiboMarks'
  | 'hisokaMarks'
  | 'stitches'
  | 'fangMarks'
  | 'multiScars'
  | 'noseScar'
  | 'luffyScar'
  | 'tengenPaint'
  | 'sageMarks'
  | 'devilHalfMark'
  | 'stoneCracks'
  | 'freckles'
  | 'curlyBrow';

export interface FaceSpec {
  eyeColor: string;
  eyeColorL?: string;
  eyeColorR?: string;
  expression?: FacialExpression;
  eyeStyle?: EyeStyle;
  marks?: string;
  scar?: boolean;
  feminine?: boolean;
  tier?: 1 | 2 | 3 | 4;
  temper?: FaceTemper;
  schoolAccent?: SchoolEyeAccent;
  auraColor?: string;
}

export interface BrowEntry {
  mesh: THREE.Mesh;
  baseY: number;
  baseRotZ: number;
  isLeft: boolean;
}

export interface FaceRig {
  temper: FaceTemper;
  schoolAccentId: SchoolEyeAccent;
  feminine: boolean;
  brows: BrowEntry[];
  blush: THREE.Group | null;
  schoolAccent: THREE.Group | null;
  starEyes: THREE.Group;
  painEyes: THREE.Group;
  dazedEyes: THREE.Group;
  laughEyes: THREE.Group;
  focusMouth: THREE.Group;
  battleMouth: THREE.Group;
  painMouth: THREE.Group;
  dazedMouth: THREE.Group;
  laughMouth: THREE.Group;
  hypeMouth: THREE.Group;
}

const DARK = '#090b12';

function box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flatMat(color));
  m.position.set(x, y, z);
  if (rz !== 0) m.rotation.z = rz;
  return m;
}

function darkenHex(hex: string, factor = 0.72): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function lightenHex(hex: string, mix = 0.42): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) + (255 - parseInt(clean.slice(0, 2), 16)) * mix)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) + (255 - parseInt(clean.slice(2, 4), 16)) * mix)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) + (255 - parseInt(clean.slice(4, 6), 16)) * mix)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function resolveTemper(expr: FacialExpression, feminine: boolean, explicit?: FaceTemper): FaceTemper {
  if (explicit) return explicit;
  if (expr === 'blank') return 'stoic';
  if (expr === 'smirk' || expr === 'menace') return 'cocky';
  if (feminine) return 'cute';
  return 'heroic';
}

/**
 * Builds a single anime/manhwa eye at (x, y).
 * Tier 1 -> 4 enhances iris depth, catchlights, and luminous rim WITHOUT shrinking eyes,
 * turning sclera black, or forcing angry brows on feminine/waifu heroes.
 */
function buildSingleEye(
  x: number,
  y: number,
  isLeft: boolean,
  eyeColor: string,
  expr: FacialExpression,
  style: EyeStyle,
  feminine: boolean,
  tier: 1 | 2 | 3 | 4,
  auraColor: string,
  brows: BrowEntry[],
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, 0.385);
  if (scale !== 1) g.scale.setScalar(scale);

  // Deadpan dot eye (Saitama ★1-2, blank mode)
  if (style === 'blank' || expr === 'blank') {
    g.add(box(0.11, 0.082, 0.024, '#ffffff', 0, 0, 0));
    g.add(box(0.052, 0.052, 0.028, DARK, 0, -0.004, 0.005));
    const brow = box(0.14, 0.015, 0.024, DARK, 0, 0.092, 0.01);
    brow.name = 'eyebrow';
    brows.push({ mesh: brow, baseY: 0.092, baseRotZ: 0, isLeft });
    g.add(brow);
    return g;
  }

  const isCocky = expr === 'smirk' || expr === 'menace';
  const isSharp = !feminine && (style === 'sharp' || style === 'slit' || style === 'fourEyes' || style === 'sixEyes' || isCocky);

  // Feminine heroes keep lush tall chibi eyes at ALL tiers; male heroes keep sleek handsome proportions.
  const eyeW = feminine ? 0.19 : 0.185;
  const eyeH = feminine ? 0.198 : (isSharp ? 0.168 : 0.188);
  const scleraColor = '#ffffff';

  const sclera = box(eyeW, eyeH, 0.02, scleraColor, 0, 0, 0);
  const irisW = style === 'slit' ? 0.112 : (feminine ? 0.146 : 0.136);
  const irisH = feminine ? 0.164 : (isSharp ? 0.142 : 0.156);
  const iris = box(irisW, irisH, 0.025, eyeColor, 0, -0.006, 0.005);

  g.add(sclera, iris);

  // Tier 2+: deeper two-tone anime iris (upper shade + lower luminous crescent) for richer eyes
  if (tier >= 2) {
    const upperShade = box(irisW, irisH * 0.34, 0.026, darkenHex(eyeColor, 0.65), 0, irisH * 0.31 - 0.006, 0.007);
    const lowerGlow = box(irisW * 0.86, irisH * 0.24, 0.026, lightenHex(eyeColor, tier >= 4 ? 0.52 : 0.36), 0, -irisH * 0.32 - 0.006, 0.007);
    g.add(upperShade, lowerGlow);
  }

  // Tier 4: subtle luminous iris rim framing the eye color with hero aura (no black sclera!)
  if (tier >= 4) {
    const rimCol = lightenHex(auraColor || eyeColor, 0.3);
    g.add(box(irisW + 0.018, 0.014, 0.027, rimCol, 0, -irisH / 2 - 0.004, 0.009));
    g.add(box(irisW * 0.42, 0.012, 0.027, '#ffffff', 0, -irisH * 0.36, 0.011));
  }

  // Pupil: crisp center depth; slit stays sharp for Sukuna/Kokushibo/serpent types
  const pupilW = style === 'slit' ? 0.028 : (feminine ? 0.068 : (isCocky ? 0.056 : 0.062));
  const pupilH = style === 'slit' ? 0.116 : (feminine ? 0.094 : 0.088);
  const pupil = box(pupilW, pupilH, 0.03, DARK, 0, -0.008, 0.01);
  g.add(pupil);

  // Specular catchlights: feminine ALWAYS keeps 2 sparkling catchlights; male keeps crisp primary (+ subtle lower on non-slit)
  if (style !== 'slit') {
    const mainShine = feminine ? (tier >= 3 ? 0.054 : 0.048) : (isCocky ? 0.038 : 0.044);
    g.add(box(mainShine, mainShine, 0.035, '#ffffff', -0.036, 0.038, 0.015));
    if (feminine) {
      g.add(box(0.028, 0.028, 0.035, '#ffffff', 0.036, -0.04, 0.015));
      if (tier >= 3) {
        g.add(box(0.018, 0.018, 0.036, '#fff7ed', 0.032, 0.048, 0.016));
      }
    } else if (!isCocky || tier >= 3) {
      g.add(box(0.022, 0.022, 0.035, '#ffffff', 0.032, -0.038, 0.015));
    }
  } else {
    g.add(box(0.026, 0.026, 0.035, '#ffffff', -0.028, 0.04, 0.015));
  }

  // Eyelids & winged lash: strictly for feminine heroes; male heroes use eyebrows only.
  // Soft gentle curve preserves waifu cuteness across all tiers.
  if (feminine) {
    const lidH = 0.022;
    const lidTilt = 0.055;
    const upperLid = box(0.204, lidH, 0.032, DARK, 0, eyeH / 2 - 0.002, 0.02, isLeft ? -lidTilt : lidTilt);
    upperLid.name = 'eyelid';
    const flick = box(0.052, 0.016, 0.033, DARK, isLeft ? -0.106 : 0.106, eyeH / 2 + 0.009, 0.02, isLeft ? 0.5 : -0.5);
    flick.name = 'eyelidFlick';
    g.add(upperLid, flick);
  }

  // Eyebrows: clean idle resting pose expressing character aura without forcing angry frowns on level-up.
  // Cocky/menace males (Sukuna, Gojo, etc.) keep a cool asymmetric brow tilt even with no mouth at idle.
  let browTilt: number;
  let browY: number;
  if (feminine) {
    browTilt = isCocky
      ? (isLeft ? -0.11 : 0.13)
      : (isLeft ? 0.04 : -0.04);
    browY = isCocky ? 0.168 : 0.176;
  } else if (isCocky) {
    // Signature haughty/confident asymmetry: one brow slightly raised, one sharper
    browTilt = isLeft ? -0.18 : 0.12;
    browY = isLeft ? 0.124 : 0.148;
  } else if (expr === 'grin') {
    browTilt = isLeft ? 0.07 : -0.07;
    browY = 0.156;
  } else {
    browTilt = isLeft ? -0.06 : 0.06;
    browY = 0.146;
  }

  const brow = box(feminine ? 0.168 : 0.186, feminine ? 0.015 : 0.022, 0.028, DARK, 0, browY, 0.014, browTilt);
  brow.name = 'eyebrow';
  brows.push({ mesh: brow, baseY: browY, baseRotZ: browTilt, isLeft });
  g.add(brow);

  return g;
}

/** Subtle rosy cheek blush for feminine chibi heroes (visible by default at Tier 2+, intensified on hype/joy). */
function buildBlush(feminine: boolean, tier: 1 | 2 | 3 | 4): THREE.Group | null {
  if (!feminine) return null;
  const g = new THREE.Group();
  g.name = 'blush';
  g.visible = tier >= 2;
  const col = '#fb7185';
  for (const side of [-1, 1]) {
    const patch = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.036, 0.014),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: tier >= 3 ? 0.55 : 0.42, depthWrite: false })
    );
    patch.position.set(side * 0.255, -0.135, 0.386);
    g.add(patch);
  }
  return g;
}

/** Hidden mouth placeholder kept for skeleton compatibility — ALWAYS hidden at idle. */
function buildIdleMouth(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'mouth';
  g.visible = false;
  return g;
}

/** Event 1: Focus / Determined / Confident mouth. */
function buildFocusMouth(temper: FaceTemper): THREE.Group {
  const g = new THREE.Group();
  g.name = 'focusMouth';
  g.visible = false;
  const z = 0.389;
  if (temper === 'cocky') {
    // Sleek asymmetric smirk
    g.add(box(0.115, 0.016, 0.022, DARK, -0.015, -0.228, z, 0.06));
    g.add(box(0.075, 0.016, 0.022, DARK, 0.068, -0.214, z, 0.34));
  } else if (temper === 'stoic') {
    // Ultra-composed flat line
    g.add(box(0.082, 0.012, 0.02, DARK, 0, -0.224, z));
  } else if (temper === 'cute') {
    // Small determined mouth
    g.add(box(0.088, 0.014, 0.02, DARK, 0, -0.222, z));
  } else {
    // Tight heroic resolve line
    g.add(box(0.13, 0.016, 0.022, DARK, 0, -0.225, z));
    g.add(box(0.032, 0.013, 0.022, DARK, -0.074, -0.231, z, 0.3));
    g.add(box(0.032, 0.013, 0.022, DARK, 0.074, -0.231, z, -0.3));
  }
  return g;
}

/** Event 2: Battle / Ulti roar mouth. */
function buildBattleMouth(temper: FaceTemper): THREE.Group {
  const g = new THREE.Group();
  g.name = 'battleMouth';
  g.visible = false;
  const z = 0.39;
  if (temper === 'cute') {
    // Energetic compact shout (D / o shape, never harsh)
    g.add(box(0.145, 0.095, 0.022, DARK, 0, -0.222, z));
    g.add(box(0.112, 0.064, 0.026, '#9f1239', 0, -0.222, z + 0.002));
    g.add(box(0.078, 0.024, 0.029, '#fda4af', 0, -0.242, z + 0.003));
  } else if (temper === 'stoic') {
    // Restrained, focused battle exhale (tight & dignified)
    g.add(box(0.135, 0.068, 0.022, DARK, 0, -0.224, z));
    g.add(box(0.102, 0.04, 0.026, '#7f1d1d', 0, -0.224, z + 0.002));
    g.add(box(0.096, 0.016, 0.029, '#f8fafc', 0, -0.21, z + 0.004));
  } else if (temper === 'cocky') {
    // Fierce fanged battle roar / grin
    g.add(box(0.24, 0.095, 0.022, '#1f080e', 0, -0.222, z));
    g.add(box(0.195, 0.038, 0.026, '#f8fafc', 0, -0.198, z + 0.003));
    g.add(box(0.028, 0.032, 0.03, '#f8fafc', -0.082, -0.224, z + 0.004));
    g.add(box(0.028, 0.032, 0.03, '#f8fafc', 0.082, -0.224, z + 0.004));
    g.add(box(0.12, 0.024, 0.029, '#ef4444', 0, -0.248, z + 0.003));
  } else {
    // Heroic wide D-roar
    g.add(box(0.22, 0.115, 0.022, DARK, 0, -0.225, z));
    g.add(box(0.184, 0.08, 0.026, '#7f1d1d', 0, -0.225, z + 0.002));
    g.add(box(0.175, 0.028, 0.029, '#f8fafc', 0, -0.198, z + 0.004));
    g.add(box(0.11, 0.028, 0.029, '#f87171', 0, -0.252, z + 0.003));
  }
  return g;
}

/** Event 3: Pain / Hit wince mouth. */
function buildPainMouth(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'painMouth';
  g.visible = false;
  const z = 0.39;
  // Clenched wavy grit-teeth shape readable from afar
  g.add(box(0.17, 0.056, 0.022, DARK, 0, -0.226, z, -0.06));
  g.add(box(0.138, 0.032, 0.026, '#f8fafc', 0, -0.226, z + 0.003, -0.06));
  g.add(box(0.01, 0.032, 0.028, DARK, -0.035, -0.224, z + 0.004));
  g.add(box(0.01, 0.032, 0.028, DARK, 0.035, -0.228, z + 0.004));
  return g;
}

/** Event 4: Dazed / Stunned / Kneel mouth. */
function buildDazedMouth(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'dazedMouth';
  g.visible = false;
  const z = 0.39;
  g.add(box(0.088, 0.066, 0.022, DARK, 0, -0.225, z));
  g.add(box(0.054, 0.038, 0.026, '#7f1d1d', 0, -0.225, z + 0.003));
  return g;
}

const MOUTH_TOP = -0.165;
/** Event 5: Laughing mouth (joy), hanging from its top edge so scaling y drops the jaw cleanly. */
function buildLaughMouth(fangs: boolean, temper: FaceTemper): THREE.Group {
  const g = new THREE.Group();
  g.name = 'laughMouth';
  g.visible = false;
  g.position.set(0, MOUTH_TOP, 0.39);
  const compact = temper === 'cute' || temper === 'stoic';
  const w = temper === 'stoic' ? 0.165 : compact ? 0.21 : 0.27;
  const h = temper === 'stoic' ? 0.095 : compact ? 0.145 : 0.19;
  g.add(box(w, h, 0.022, DARK, 0, -h / 2, 0));
  g.add(box(w - 0.038, h - 0.035, 0.026, compact ? '#9f1239' : '#7f1d1d', 0, -h / 2 + 0.002, 0.002));
  g.add(box(w * 0.52, h * 0.27, 0.03, compact ? '#fda4af' : '#f87171', 0, -h * 0.76, 0.003));
  g.add(box(w - 0.038, h * 0.24, 0.03, '#f8fafc', 0, -h * 0.19, 0.004));
  if (fangs) for (const x of [-0.09, 0.09]) g.add(box(0.03, 0.035, 0.032, '#f8fafc', x, -0.072, 0.004));
  return g;
}

/** Event 6: Hype / Confident / Level-up mouth. */
function buildHypeMouth(temper: FaceTemper): THREE.Group {
  const g = new THREE.Group();
  g.name = 'hypeMouth';
  g.visible = false;
  const z = 0.39;
  if (temper === 'cocky') {
    // Arrogant signature smirk with fang glint
    g.add(box(0.155, 0.022, 0.022, DARK, -0.015, -0.228, z, 0.08));
    g.add(box(0.095, 0.022, 0.022, DARK, 0.082, -0.208, z, 0.36));
    g.add(box(0.03, 0.026, 0.026, '#f8fafc', 0.055, -0.218, z + 0.003));
  } else if (temper === 'stoic') {
    // Subtle, dignified rare smile (Frieren / Levi / 2B)
    g.add(box(0.105, 0.015, 0.022, DARK, -0.008, -0.224, z, 0.04));
    g.add(box(0.045, 0.015, 0.022, DARK, 0.052, -0.216, z, 0.26));
  } else if (temper === 'cute') {
    // Radiant cute chibi D-smile
    g.add(box(0.15, 0.072, 0.022, DARK, 0, -0.22, z));
    g.add(box(0.118, 0.046, 0.026, '#be123c', 0, -0.222, z + 0.002));
    g.add(box(0.082, 0.02, 0.029, '#fda4af', 0, -0.236, z + 0.003));
    g.add(box(0.118, 0.018, 0.029, '#f8fafc', 0, -0.202, z + 0.004));
  } else {
    // Bold shonen grin
    g.add(box(0.24, 0.076, 0.022, DARK, 0, -0.22, z));
    g.add(box(0.198, 0.046, 0.026, '#f8fafc', 0, -0.214, z + 0.003));
    g.add(box(0.01, 0.044, 0.028, DARK, -0.055, -0.214, z + 0.005));
    g.add(box(0.01, 0.044, 0.028, DARK, 0.055, -0.214, z + 0.005));
  }
  return g;
}

/** Eyes squeezed shut with laughter: ^ ^. Hidden until `joy` asks for them. */
function buildLaughEyes(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'laughEyes';
  g.visible = false;
  for (const x of [-0.19, 0.19]) for (const side of [-1, 1]) {
    g.add(box(0.125, 0.032, 0.03, DARK, x + side * 0.047, 0.005, 0.39, side * -0.62));
  }
  return g;
}

/** Eyes squeezed tight in pain: > <. Hidden until `pain` asks for them. */
function buildPainEyes(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'painEyes';
  g.visible = false;
  for (const isLeft of [true, false]) {
    const cx = isLeft ? -0.19 : 0.19;
    const dir = isLeft ? 1 : -1;
    g.add(box(0.135, 0.028, 0.03, DARK, cx, 0.032, 0.39, dir * -0.45));
    g.add(box(0.135, 0.028, 0.03, DARK, cx, -0.032, 0.39, dir * 0.45));
  }
  return g;
}

/** Tired/stunned eyes: - -. Hidden until `dazed` asks for them. */
function buildDazedEyes(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'dazedEyes';
  g.visible = false;
  for (const x of [-0.19, 0.19]) {
    g.add(box(0.155, 0.028, 0.03, DARK, x, 0, 0.39, x < 0 ? -0.12 : 0.12));
    g.add(box(0.052, 0.022, 0.03, DARK, x, 0.068, 0.39, x < 0 ? 0.35 : -0.35));
  }
  return g;
}

/** Sparkle star overlay for `hype` emotion (sits in front of open eyes). */
function buildStarEyes(color: string): THREE.Group {
  const g = new THREE.Group();
  g.name = 'starEyes';
  g.visible = false;
  const col = lightenHex(color || '#fde047', 0.45);
  for (const x of [-0.19, 0.19]) {
    g.add(box(0.072, 0.018, 0.034, col, x, -0.008, 0.418));
    g.add(box(0.018, 0.072, 0.034, col, x, -0.008, 0.418));
    g.add(box(0.028, 0.028, 0.036, '#ffffff', x, -0.008, 0.42));
  }
  return g;
}

/** Lightweight School Eye Accent (only 3 distinct visual-trope schools: stage/idol, machina/cyber, devil/exorcist/berserker). */
function buildSchoolEyeAccent(kind: SchoolEyeAccent): THREE.Group | null {
  if (kind === 'none') return null;
  const g = new THREE.Group();
  g.name = 'schoolAccent';
  g.visible = false;
  if (kind === 'idol') {
    // Stage idols: twin pastel pink & gold sparkle diamonds flanking the eyes on joy/hype
    for (const side of [-1, 1]) {
      g.add(box(0.044, 0.044, 0.016, '#f472b6', side * 0.325, 0.045, 0.422, Math.PI / 4));
      g.add(box(0.028, 0.028, 0.018, '#fef08a', side * 0.305, -0.068, 0.422, Math.PI / 4));
    }
  } else if (kind === 'cyber') {
    // Machina: sleek translucent HUD visor glow across eye line + side telemetry ticks
    const visorMat = new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.36, depthWrite: false });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.085, 0.014), visorMat);
    bar.position.set(0, -0.01, 0.422);
    g.add(bar);
    for (const side of [-1, 1]) {
      g.add(box(0.042, 0.014, 0.016, '#39ff88', side * 0.34, 0.032, 0.425));
      g.add(box(0.028, 0.012, 0.016, '#39ff88', side * 0.33, -0.048, 0.425));
    }
  } else if (kind === 'cursed') {
    // Devil / Exorcist / Berserker: piercing crimson eye glint flare across pupils on battle/focus
    for (const x of [-0.19, 0.19]) {
      g.add(box(0.165, 0.018, 0.016, '#ef4444', x, -0.01, 0.422));
      g.add(box(0.068, 0.026, 0.018, '#fecdd3', x, -0.01, 0.425));
    }
  }
  return g;
}

/**
 * Builds canon facial markings (scars, cursed tattoos, Demon Slayer marks, whiskers, etc.).
 */
function buildMarks(marks: string | undefined, scar: boolean | undefined): THREE.Group {
  const g = new THREE.Group();
  const id = marks ?? (scar ? 'eyeScar' : 'none');
  if (!id || id === 'none') return g;
  const z = 0.389;

  if (id === 'eyeScar') {
    g.add(box(0.13, 0.015, 0.02, '#991b1b', -0.19, -0.16, z));
    g.add(box(0.015, 0.2, 0.02, '#991b1b', -0.19, -0.02, z));
  } else if (id === 'longEyeScar') {
    g.add(box(0.016, 0.34, 0.022, '#991b1b', -0.2, -0.04, z + 0.002, -0.28));
  } else if (id === 'foreheadScar') {
    g.add(box(0.13, 0.11, 0.02, '#9f1239', -0.2, 0.21, z, 0.22));
  } else if (id === 'demonSlayerMark') {
    g.add(box(0.15, 0.13, 0.022, '#dc2626', -0.2, 0.22, z, 0.25));
    g.add(box(0.08, 0.1, 0.024, '#ef4444', -0.25, 0.27, z + 0.002, 0.5));
    g.add(box(0.07, 0.08, 0.024, '#fca5a5', -0.15, 0.18, z + 0.002, -0.2));
  } else if (id === 'whiskers') {
    for (const sx of [-0.3, 0.3]) {
      for (const dy of [-0.14, -0.09, -0.04]) {
        g.add(box(0.1, 0.012, 0.02, '#7c2d12', sx, dy, z));
      }
    }
  } else if (id === 'burnScar') {
    g.add(box(0.24, 0.24, 0.02, '#b91c1c', 0.21, 0.03, z - 0.004));
    g.add(box(0.14, 0.1, 0.02, '#991b1b', 0.25, 0.15, z - 0.003, -0.2));
  } else if (id === 'sukunaMarks') {
    g.add(box(0.24, 0.018, 0.022, DARK, 0, 0.255, z));
    g.add(box(0.02, 0.1, 0.022, DARK, -0.165, 0.235, z, 0.25));
    g.add(box(0.02, 0.1, 0.022, DARK, 0.165, 0.235, z, -0.25));
    g.add(box(0.13, 0.016, 0.022, DARK, 0, 0.01, z));
    for (const side of [-1, 1]) {
      g.add(box(0.018, 0.135, 0.022, DARK, side * 0.305, -0.095, z, side * -0.22));
      g.add(box(0.1, 0.016, 0.022, DARK, side * 0.235, -0.205, z, side * 0.32));
    }
  } else if (id === 'kokushiboMarks') {
    g.add(box(0.16, 0.13, 0.022, '#be123c', -0.19, 0.23, z, 0.3));
    g.add(box(0.09, 0.09, 0.024, '#e11d48', -0.24, 0.28, z + 0.002, 0.6));
    g.add(box(0.14, 0.11, 0.022, '#be123c', 0.2, -0.24, z, -0.35));
  } else if (id === 'hisokaMarks') {
    g.add(box(0.075, 0.075, 0.022, '#ec4899', -0.21, -0.17, z, Math.PI / 4));
    g.add(box(0.075, 0.075, 0.022, '#ec4899', -0.21, -0.17, z));
    g.add(box(0.055, 0.085, 0.022, '#06b6d4', 0.21, -0.17, z));
  } else if (id === 'stitches') {
    for (const dx of [-0.05, 0, 0.05]) {
      g.add(box(0.012, 0.048, 0.022, '#dc2626', -0.2 + dx, -0.15, z));
    }
    g.add(box(0.12, 0.012, 0.022, '#dc2626', -0.2, -0.15, z));
    for (const dx of [0.13, 0.17, 0.21]) {
      g.add(box(0.011, 0.042, 0.022, '#dc2626', dx, -0.22, z, 0.2));
    }
  } else if (id === 'fangMarks') {
    for (const side of [-1, 1]) {
      g.add(box(0.085, 0.06, 0.022, '#dc2626', side * 0.26, -0.13, z, side * 0.25));
      g.add(box(0.045, 0.045, 0.022, '#dc2626', side * 0.27, -0.18, z));
    }
  } else if (id === 'multiScars') {
    g.add(box(0.26, 0.016, 0.022, '#991b1b', 0, 0.02, z, -0.35));
    g.add(box(0.13, 0.015, 0.022, '#991b1b', -0.22, -0.15, z, 0.4));
  } else if (id === 'noseScar') {
    g.add(box(0.18, 0.016, 0.022, '#991b1b', 0, 0.01, z, -0.12));
  } else if (id === 'luffyScar') {
    g.add(box(0.085, 0.013, 0.022, '#7f1d1d', 0.2, -0.15, z, -0.15));
    for (const dx of [0.18, 0.22]) {
      g.add(box(0.011, 0.036, 0.022, '#7f1d1d', dx, -0.15, z));
    }
  } else if (id === 'tengenPaint') {
    g.add(box(0.23, 0.21, 0.018, '#be123c', 0.19, -0.02, z - 0.005));
    g.add(box(0.06, 0.1, 0.022, '#be123c', 0.29, 0.09, z - 0.002, -0.5));
    g.add(box(0.06, 0.1, 0.022, '#be123c', 0.27, -0.14, z - 0.002, 0.5));
  } else if (id === 'sageMarks') {
    for (const side of [-1, 1]) {
      g.add(box(0.23, 0.22, 0.018, '#b91c1c', side * 0.19, -0.02, z - 0.005));
    }
    g.add(box(0.09, 0.09, 0.022, '#dc2626', 0, 0.22, z));
  } else if (id === 'devilHalfMark') {
    g.add(box(0.22, 0.38, 0.018, '#18181b', -0.24, 0.06, z - 0.004));
    g.add(box(0.14, 0.18, 0.02, '#09090b', -0.28, -0.16, z - 0.003, 0.3));
  } else if (id === 'stoneCracks') {
    g.add(box(0.013, 0.17, 0.022, '#1e293b', -0.2, 0.18, z, -0.3));
    g.add(box(0.013, 0.15, 0.022, '#1e293b', 0.22, -0.16, z, 0.35));
  } else if (id === 'freckles') {
    for (const side of [-1, 1]) {
      for (const [dx, dy] of [[-0.04, -0.14], [0.04, -0.14], [-0.02, -0.18], [0.03, -0.18]] as const) {
        g.add(box(0.015, 0.015, 0.02, '#7c2d12', side * 0.22 + dx, dy, z));
      }
    }
  } else if (id === 'curlyBrow') {
    g.add(box(0.06, 0.06, 0.024, DARK, 0.11, 0.12, z + 0.003));
    g.add(box(0.032, 0.032, 0.026, '#f3d1b0', 0.11, 0.12, z + 0.005));
  }

  return g;
}

/**
 * Resets a FaceRig cleanly back to Mouthless Idle before applying any new emotion or pose.
 */
export function resetFaceRig(head: THREE.Object3D, eyesGroup: THREE.Group, tier: 1 | 2 | 3 | 4 = 1): void {
  const face = head.userData.faceRig as FaceRig | undefined;
  eyesGroup.visible = true;
  eyesGroup.scale.y = 1;
  if (!face) return;

  for (const b of face.brows) {
    b.mesh.position.y = b.baseY;
    b.mesh.rotation.z = b.baseRotZ;
  }
  if (face.blush) face.blush.visible = tier >= 2;
  if (face.schoolAccent) face.schoolAccent.visible = false;
  face.starEyes.visible = false;
  face.painEyes.visible = false;
  face.dazedEyes.visible = false;
  face.laughEyes.visible = false;
  face.focusMouth.visible = false;
  face.battleMouth.visible = false;
  face.painMouth.visible = false;
  face.dazedMouth.visible = false;
  face.laughMouth.visible = false;
  face.laughMouth.scale.set(1, 1, 1);
  face.hypeMouth.visible = false;
}

/**
 * Applies one of the 6 core event emotions (or mouthless `idle`) to a hero's face rig in O(1).
 */
export function applyFaceEmotion(
  head: THREE.Object3D,
  eyesGroup: THREE.Group,
  emotion: FaceEmotion,
  opts?: { blink?: boolean; tier?: 1 | 2 | 3 | 4; laughOpen?: number; laughWide?: number; laughHappyEyes?: boolean }
): void {
  const face = head.userData.faceRig as FaceRig | undefined;
  resetFaceRig(head, eyesGroup, opts?.tier ?? 1);
  if (!face) {
    if (opts?.blink && emotion === 'idle') eyesGroup.scale.y = 0.08;
    return;
  }

  if (emotion === 'idle') {
    if (opts?.blink) eyesGroup.scale.y = 0.08;
    return;
  }

  const tiltBrows = (deltaInward: number, deltaY: number) => {
    for (const b of face.brows) {
      b.mesh.position.y = b.baseY + deltaY;
      b.mesh.rotation.z = b.baseRotZ + (b.isLeft ? -deltaInward : deltaInward);
    }
  };

  const isStoic = face.temper === 'stoic';
  const showAccent = (allowed: readonly SchoolEyeAccent[]) => {
    if (face.schoolAccent && allowed.includes(face.schoolAccentId)) {
      face.schoolAccent.visible = true;
    }
  };

  switch (emotion) {
    case 'focus':
      eyesGroup.scale.y = isStoic ? 0.94 : face.feminine ? 0.92 : 0.84;
      tiltBrows(isStoic ? 0.04 : face.feminine ? 0.08 : 0.14, isStoic ? -0.006 : face.feminine ? -0.01 : -0.018);
      showAccent(['cyber', 'cursed']);
      face.focusMouth.visible = true;
      break;
    case 'battle':
      eyesGroup.scale.y = isStoic ? 0.92 : face.feminine ? 0.96 : 0.88;
      tiltBrows(isStoic ? 0.1 : face.feminine ? 0.16 : 0.24, isStoic ? -0.012 : face.feminine ? -0.018 : -0.026);
      showAccent(['cyber', 'cursed']);
      face.battleMouth.visible = true;
      break;
    case 'pain':
      eyesGroup.visible = false;
      face.painEyes.visible = true;
      face.painMouth.visible = true;
      break;
    case 'dazed':
      eyesGroup.visible = false;
      face.dazedEyes.visible = true;
      showAccent(['cyber']);
      face.dazedMouth.visible = true;
      break;
    case 'joy': {
      const open = opts?.laughOpen ?? 0.85;
      const wide = opts?.laughWide ?? 1;
      const happy = opts?.laughHappyEyes ?? true;
      if (happy) {
        eyesGroup.visible = false;
        face.laughEyes.visible = true;
      }
      if (face.blush) face.blush.visible = true;
      showAccent(['idol']);
      if (open > 0.05) {
        face.laughMouth.visible = true;
        face.laughMouth.scale.set(wide, 0.25 + 0.75 * open, 1);
      }
      break;
    }
    case 'hype':
      eyesGroup.scale.y = isStoic ? 1.0 : 1.04;
      tiltBrows(isStoic ? -0.03 : -0.08, isStoic ? 0.01 : 0.022);
      if (!isStoic) face.starEyes.visible = true;
      if (face.blush) face.blush.visible = true;
      showAccent(['idol']);
      face.hypeMouth.visible = true;
      break;
  }
}

/**
 * Builds the complete facial assembly: enhanced Tier 1-4 eyes, blush, 6 event emotions
 * (hidden at idle for Mouthless Idle), and canon marks.
 * Returns `eyesGroup` so idle loops can blink cleanly via `eyesGroup.scale.y`.
 */
export function buildFace3D(head: THREE.Group, spec: FaceSpec): THREE.Group {
  const expr: FacialExpression = spec.expression ?? 'normal';
  const style: EyeStyle = spec.eyeStyle ?? 'standard';
  const feminine = Boolean(spec.feminine);
  const tier: 1 | 2 | 3 | 4 = spec.tier ?? 1;
  const temper: FaceTemper = resolveTemper(expr, feminine, spec.temper);
  const schoolAccentId: SchoolEyeAccent = spec.schoolAccent ?? 'none';
  const auraColor = spec.auraColor ?? spec.eyeColor;
  const colL = spec.eyeColorL ?? spec.eyeColor;
  const colR = spec.eyeColorR ?? spec.eyeColor;

  const brows: BrowEntry[] = [];
  const eyesGroup = new THREE.Group();
  eyesGroup.name = 'eyesGroup';

  if (style === 'sixEyes') {
    eyesGroup.add(buildSingleEye(-0.2, 0.13, true, colL, expr, 'sharp', false, tier, auraColor, brows, 0.72));
    eyesGroup.add(buildSingleEye(0.2, 0.13, false, colR, expr, 'sharp', false, tier, auraColor, brows, 0.72));
    eyesGroup.add(buildSingleEye(-0.19, -0.01, true, colL, expr, 'sharp', false, tier, auraColor, brows, 0.92));
    eyesGroup.add(buildSingleEye(0.19, -0.01, false, colR, expr, 'sharp', false, tier, auraColor, brows, 0.92));
    eyesGroup.add(buildSingleEye(-0.2, -0.15, true, colL, expr, 'slit', false, tier, auraColor, brows, 0.72));
    eyesGroup.add(buildSingleEye(0.2, -0.15, false, colR, expr, 'slit', false, tier, auraColor, brows, 0.72));
  } else {
    eyesGroup.add(buildSingleEye(-0.19, -0.01, true, colL, expr, style, feminine, tier, auraColor, brows));
    eyesGroup.add(buildSingleEye(0.19, -0.01, false, colR, expr, style, feminine, tier, auraColor, brows));

    if (style === 'fourEyes') {
      const subEye = (x: number, isLeft: boolean) => {
        const g = new THREE.Group();
        g.position.set(x, -0.135, 0.387);
        g.rotation.z = isLeft ? -0.18 : 0.18;
        g.add(box(0.125, 0.052, 0.02, '#18181b', 0, 0, 0));
        g.add(box(0.105, 0.036, 0.024, colL, 0, 0, 0.004));
        g.add(box(0.022, 0.034, 0.028, DARK, 0, 0, 0.008));
        return g;
      };
      eyesGroup.add(subEye(-0.2, true), subEye(0.2, false));
    }
  }

  const blush = buildBlush(feminine, tier);
  const schoolAccent = buildSchoolEyeAccent(schoolAccentId);
  const mouth = buildIdleMouth();
  const focusMouth = buildFocusMouth(temper);
  const battleMouth = buildBattleMouth(temper);
  const painMouth = buildPainMouth();
  const dazedMouth = buildDazedMouth();
  const laughMouth = buildLaughMouth(temper === 'cocky' || expr === 'menace', temper);
  const hypeMouth = buildHypeMouth(temper);
  const laughEyes = buildLaughEyes();
  const painEyes = buildPainEyes();
  const dazedEyes = buildDazedEyes();
  const starEyes = buildStarEyes(auraColor);

  head.add(eyesGroup);
  if (blush) head.add(blush);
  if (schoolAccent) head.add(schoolAccent);
  head.add(mouth, focusMouth, battleMouth, painMouth, dazedMouth, laughMouth, hypeMouth);
  head.add(laughEyes, painEyes, dazedEyes, starEyes);
  head.add(buildMarks(spec.marks, spec.scar));

  const faceRig: FaceRig = {
    temper,
    schoolAccentId,
    feminine,
    brows,
    blush,
    schoolAccent,
    starEyes,
    painEyes,
    dazedEyes,
    laughEyes,
    focusMouth,
    battleMouth,
    painMouth,
    dazedMouth,
    laughMouth,
    hypeMouth,
  };
  head.userData.faceRig = faceRig;

  return eyesGroup;
}
