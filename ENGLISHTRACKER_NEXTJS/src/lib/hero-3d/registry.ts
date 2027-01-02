import * as THREE from 'three';
import { toonMat } from './materials';
import { HERO_PALETTE, heroPaletteFor } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { HERO_IDENTITY } from '@/components/exercises/vocabulary-blocks/hero-identity/index';
import type { HeroMove, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { HERO_ARCS } from '../hero-arcs';
export type ChibiCombatPose = 'idle' | 'dash' | 'flip' | 'backdash' | 'land' | 'windup' | 'attack' | 'hit' | 'stunned' | 'defeated';
import { WARRIOR_WEAPON } from '../warrior-weapons';
import { HERO_WEAPON_FORGE } from '../weapon-forge';
import { buildHair3D, type Hair3DStyle } from './accessories/hair';
import {
  buildBackEffect3D,
  buildHeadgear3D,
  hasHatCoverage,
  type BackEffect3DId,
  type Headgear3DId,
} from './accessories/headgear';
import { buildOutfit3D, type Outfit3DId } from './accessories/outfits';
import { applyOutfitKit, buildWeaponEnchant, type WeaponGear } from './accessories/gear-kit';
import { buildWeapon3D, POLEARM_WEAPON_KINDS, type Weapon3DId } from './accessories/weapons';
import { ALL_100_LOOKS } from './base-looks-100';
import { type EvolutionTier } from './canon-overrides';
import { resolveTierOverride } from './tier-gear';
import { applyDuelBody, applyHero3DMoveAndPose, lookAtViewer } from './moves-3d';
import { bossWarmFrames, type BossFrame } from './boss-poses-3d';
import { bodyFrameKey, gatherWarmFrames, type GatherFrame, type Twirl } from './hero-gather-3d';
import { BOSS_DUEL_ACTS, HERO_DUEL_ACTS, duelSlotAt, duelWarmFrames, type DuelFrame } from './duel-3d';
import { goalOf, reachOf, type WeaponLine } from './duel-contact';
import { addReach, isShort, onPicture, reachWeapon, weaponShapeOf, type WeaponShape } from './weapon-ik';
import { cheerWarmFrames, laughOf, type CheerFrame } from './hero-cheer-3d';
import { hurtStill, hurtStyleOf, hurtWarmFrames, type HurtFrame } from './hero-hurt-3d';
import { familyOf } from './combat-keys-3d';
import { SPRITE_CAMERA, spriteCamera } from './framing-3d';
import type { DanceJoints } from './dances-3d';
import { poseHeld, type Held } from './held-items';
import {
  createSharedHero3DSkeleton,
  type EyeStyle,
  type FacialExpression,
  type FaceEmotion,
  type FaceTemper,
  type SchoolEyeAccent,
  type Hero3DSkeleton,
  bindLimbGear,
} from './skeleton';
import {
  isExchangePlaying,
  nearestSlot,
  standIn,
  bakeGlow,
  getBakedFrame,
  getBodyFrame,
  setBodyFrame,
  getLivingFrame,
  PREBAKE_SLOTS,
  bakeSlotFor,
  ultiWarmJobs,
  type WarmJob,
  setBakedFrame,
  setLivingFrame,
  toBakeSlot,
} from './prebake';
import {
  computeLivingJoints,
  LIVING_PHASE_SLOTS,
  type HeroLivingMode,
  type LivingJoints,
} from '@/components/exercises/vocabulary-blocks/hero-living-rhythm';
import { drawHeroPixelFxLayer, drawHeroUltiTimeline, getUltiRimLightColor, resolveHeroSignatureFx } from './ulti-fx-3d';

export { drawHeroPixelFxLayer, drawHeroUltiTimeline, getUltiRimLightColor, resolveHeroSignatureFx };

export function is3DHeroId(id?: string | null): id is WarriorArchetypeId {
  return Boolean(id && id in ALL_100_LOOKS);
}

export function toEvolutionTier(form: number): EvolutionTier {
  if (form <= 1) return 1;
  if (form === 2) return 2;
  if (form === 3) return 3;
  return 4;
}

const DUAL_WEAPON_KINDS = new Set(['twin', 'odm', 'chainsaw']);

function disposeGroup(group: THREE.Object3D) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material?.dispose();
    }
  });
}

export type Boss3DId = 'spectral_lich' | 'magma_demon' | 'crimson_juggernaut' | 'shadow_monarch' | 'curse_king' | 'six_eyed_swordsman' | 'ant_emperor' | 'storm_dragon';

function addBossSignature(rig: Hero3DSkeleton, id: Boss3DId) {
  const head = rig.headgearSocket;
  const chest = rig.chest;
  const box = (size: [number, number, number], color: string, at: [number, number, number], parent = chest) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), toonMat(color));
    mesh.position.set(...at);
    parent.add(mesh);
  };
  const horn = (x: number, y: number, z: number, color: string, tilt: number) => {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 6), toonMat(color));
    mesh.position.set(x, y, z);
    mesh.rotation.z = tilt;
    head.add(mesh);
  };

  if (id === 'spectral_lich') {
    box([0.9, 0.12, 0.84], '#cbd5e1', [0, 0.47, 0.01], head);
    for (const x of [-0.3, -0.1, 0.1, 0.3]) horn(x, 0.62, 0, '#e2e8f0', x < 0 ? -0.45 : 0.45);
    box([0.8, 0.1, 0.42], '#38bdf8', [0, 0.18, 0.03], chest);
  } else if (id === 'magma_demon') {
    box([0.34, 0.25, 0.36], '#7f1d1d', [-0.45, 0.28, 0]);
    box([0.34, 0.25, 0.36], '#7f1d1d', [0.45, 0.28, 0]);
    box([0.1, 0.42, 0.42], '#f97316', [-0.18, 0.04, 0.23]);
    box([0.1, 0.42, 0.42], '#f97316', [0.18, 0.04, 0.23]);
  } else if (id === 'crimson_juggernaut') {
    for (const x of [-0.5, 0.5]) {
      box([0.48, 0.32, 0.46], '#94a3b8', [x, 0.27, 0]);
      box([0.4, 0.08, 0.48], '#ef4444', [x, 0.16, 0.03]);
    }
    box([0.55, 0.48, 0.44], '#64748b', [0, 0.06, 0.22]);
  } else if (id === 'shadow_monarch') {
    for (const x of [-0.5, 0.5]) horn(x, 0.28, -0.05, '#7c3aed', x < 0 ? -0.65 : 0.65);
    box([0.82, 0.09, 0.12], '#a855f7', [0, -0.68, -0.22], rig.capeSocket);
  } else if (id === 'curse_king' || id === 'six_eyed_swordsman') {
    const color = id === 'curse_king' ? '#be123c' : '#d8b4fe';
    const positions: [number, number][] = id === 'six_eyed_swordsman'
      ? [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.08], [0.2, 0.08]]
      : [[-0.18, -0.16], [0.18, -0.16]];
    for (const [x, y] of positions) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.04), toonMat(color));
      eye.position.set(x, y, 0.405);
      head.add(eye);
    }
    if (id === 'curse_king') {
      for (const x of [-0.24, 0.24]) box([0.035, 0.24, 0.025], '#7f1d1d', [x, -0.02, 0.41], head);
    }
  } else if (id === 'ant_emperor') {
    for (const x of [-0.2, 0.2]) {
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.48, 6), toonMat('#84cc16'));
      antenna.position.set(x, 0.58, -0.04);
      antenna.rotation.z = x < 0 ? -0.35 : 0.35;
      head.add(antenna);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.05), toonMat('#84cc16'));
      wing.position.set(x < 0 ? -0.58 : 0.58, 0.04, -0.2);
      wing.rotation.z = x < 0 ? 0.3 : -0.3;
      rig.capeSocket.add(wing);
    }
  } else if (id === 'storm_dragon') {
    for (const x of [-0.38, 0.38]) horn(x, 0.48, -0.04, '#facc15', x < 0 ? -0.65 : 0.65);
    for (const x of [-0.52, 0.52]) box([0.25, 0.16, 0.35], '#38bdf8', [x, 0.18, 0]);
    box([0.55, 0.12, 0.42], '#facc15', [0, -0.24, 0.04]);
  }
}

/** Scales a built weapon to the tier's gear sheet and wraps it in its elemental enchant. Unarmed heroes get the enchant on the fist. */
function finishWeapon(grp: THREE.Group | null, socket: THREE.Group, wg: WeaponGear | undefined, tier: EvolutionTier, auraColor: string) {
  if (grp && wg && (wg.len || wg.wid)) {
    // Keep weapons inside the 64x48 combat frame: big upgrades read through colour, edge and enchant, not sheer size.
    const l = Math.min(wg.len ?? 1, 1.25);
    const w = Math.min(wg.wid ?? 1, 1.3);
    grp.scale.set(w, l, w);
  }
  let y0 = -0.35;
  let y1 = 0.12;
  let across = 0;
  if (grp) {
    const bb = new THREE.Box3().setFromObject(grp);
    if (Number.isFinite(bb.min.y)) { y0 = bb.min.y; y1 = bb.max.y; across = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); }
  }
  const enchant = wg?.enchant
    ? buildWeaponEnchant(wg.enchant, wg.enchantColor ?? auraColor, wg.enchantColor2 ?? '#ffffff', tier, y0, y1)
    : null;
  if (grp) {
    if (enchant) grp.add(enchant);
    socket.add(weaponBone(grp, y1 - y0, across, y1));
  } else if (enchant) socket.add(enchant);
}

/** The longest a held blade is drawn, pommel to tip: a great cleaver longer than this leaves the picture mid-swing. */
const MAX_BLADE = 1.95;
/** The crossguard sits this far beyond the hand's middle, so the fist closes round the hilt and not round the guard. */
const GRIP_SLIDE = 0.05;

/**
 * The bone between the hand and the weapon. A long thin weapon is a blade: it is slid to sit in the fist, kept to a
 * length the picture holds, and marked so that in a fight it shows its flat (see holdWeapons).
 */
function weaponBone(grp: THREE.Group, length: number, across: number, top: number): THREE.Group {
  const bone = new THREE.Group();
  bone.name = 'weaponBone';
  bone.add(grp);
  bone.userData.hooked = grp.userData.hooked === true;
  // Points down from the hilt: swords and their like. Shafts and scythes reach both ways and are held as they are.
  if (length > 0.5 && across < length * 0.55 && top < 0.45) {
    bone.userData.blade = true;
    bone.position.y = -GRIP_SLIDE;
    const scale = Math.min(1, MAX_BLADE / length);
    bone.scale.setScalar(scale);
  }
  return bone;
}

/**
 * Personality-matched default face expressions & eye styles for the 100-hero roster
 * when a tier override does not explicitly specify one.
 */
const CANON_FACE_DEFAULTS: Partial<Record<WarriorArchetypeId, { expr?: FacialExpression; eye?: EyeStyle }>> = {
  // Smirk / Cool / Boss / Anti-hero
  azure_blade: { expr: 'smirk', eye: 'sharp' },
  infinity_sorcerer: { expr: 'smirk', eye: 'sharp' },
  solo_monarch: { expr: 'smirk', eye: 'sharp' },
  solo_iron: { expr: 'fierce', eye: 'sharp' },
  tower_khun: { expr: 'smirk', eye: 'sharp' },
  noble_vampire: { expr: 'smirk', eye: 'sharp' },
  shadow_atomic: { expr: 'smirk', eye: 'sharp' },
  alchemist_flame: { expr: 'smirk', eye: 'sharp' },
  dragon_emperor: { expr: 'fierce', eye: 'sharp' },
  devil_hunter: { expr: 'smirk', eye: 'sharp' },
  sky_scout: { expr: 'fierce', eye: 'sharp' },
  water_breather: { expr: 'normal', eye: 'sharp' },
  three_sword: { expr: 'smirk', eye: 'sharp' },
  thunder_ronin: { expr: 'fierce', eye: 'sharp' },
  murim_reborn: { expr: 'fierce', eye: 'sharp' },
  nano_demon: { expr: 'menace', eye: 'sharp' },
  unordinary_ace: { expr: 'smirk', eye: 'sharp' },
  godspeed_kid: { expr: 'smirk', eye: 'sharp' },
  shadow_summoner: { expr: 'smirk', eye: 'sharp' },
  hunters_chain: { expr: 'fierce', eye: 'sharp' },
  solar_flux: { expr: 'smirk', eye: 'sharp' },
  blast_hero: { expr: 'menace', eye: 'sharp' },
  estate_engineer: { expr: 'smirk', eye: 'sharp' },
  constellation_writer: { expr: 'smirk', eye: 'sharp' },
  reader_omniscient: { expr: 'smirk', eye: 'sharp' },
  spy_thorn: { expr: 'fierce', eye: 'sharp' },
  // Grin / Energetic / Shonen protagonists
  nine_tails: { expr: 'grin', eye: 'standard' },
  sun_saiyan: { expr: 'grin', eye: 'sharp' },
  fire_fairy: { expr: 'grin', eye: 'sharp' },
  chainsaw_heart: { expr: 'grin', eye: 'sharp' },
  levelling_farmer: { expr: 'grin', eye: 'standard' },
  flame_pillar: { expr: 'grin', eye: 'sharp' },
  love_breath: { expr: 'grin', eye: 'standard' },
  mount_hua: { expr: 'grin', eye: 'sharp' },
  tower_rak: { expr: 'grin', eye: 'sharp' },
  boxer_ghost: { expr: 'fierce', eye: 'sharp' },
  barbarian_survivor: { expr: 'grin', eye: 'sharp' },
  blue_exorcist: { expr: 'grin', eye: 'sharp' },
  ki_master: { expr: 'fierce', eye: 'sharp' },
  titan_heir: { expr: 'fierce', eye: 'sharp' },
  soul_swordsman: { expr: 'fierce', eye: 'sharp' },
  // Blank / Deadpan
  esper_child: { expr: 'smirk', eye: 'sharp' },
  mist_breath: { expr: 'blank', eye: 'standard' },
  insect_shifter: { expr: 'normal', eye: 'sharp' },
};

/** Stoic / deadpan / composed heroes who keep restrained brows & subtle smiles. */
const STOIC_HEROES = new Set<WarriorArchetypeId>([
  'caped_puncher', 'mist_breath', 'water_breather', 'sky_scout', 'void_reaper',
  'eternal_elf', 'auto_memory_doll', 'yorha_blade', 'cyborg_eighteen',
  'scarf_sentinel', 'electro_archon', 'purple_mage', 'king_of_knights',
]);

function schoolEyeAccentFor(id: WarriorArchetypeId): SchoolEyeAccent {
  const school = HERO_IDENTITY[id]?.school;
  if (school === 'stage') return 'idol';
  if (school === 'machina') return 'cyber';
  if (school === 'devil' || school === 'exorcist' || school === 'berserker') return 'cursed';
  return 'none';
}

/**
 * Assembles any of the 100 heroes at Evolution Tier 1..4 on the shared 3D skeleton.
 */
export function assembleHero3D(id: WarriorArchetypeId, tier: EvolutionTier = 3): Hero3DSkeleton {
  const look = ALL_100_LOOKS[id] ?? ALL_100_LOOKS.azure_blade;
  const weaponKind = (WARRIOR_WEAPON as Record<string, string>)[id] ?? 'sword';
  const forge = HERO_WEAPON_FORGE[id];
  const pal = heroPaletteFor(id, tier) ?? HERO_PALETTE[id];
  const arcStage = tier >= 2 ? HERO_ARCS[id]?.stars[tier - 2] : undefined;
  const arcLook = arcStage?.look;
  const ov = resolveTierOverride(id, tier);

  const skin = ov?.skin ?? arcLook?.skin ?? look.skin;
  const eyeColor = ov?.eyeColor ?? (tier >= 4 ? (pal?.[2] ?? look.aura) : (arcLook?.eye ?? look.eye));
  const hairStyle = (ov?.hairStyle ?? arcLook?.hairStyle ?? look.hairStyle) as Hair3DStyle;
  const hairColor = ov?.hairColor ?? (tier >= 3 && arcLook?.hair ? arcLook.hair : look.hair);
  const hairHighlight = ov?.hairHighlight ?? arcLook?.hairLight ?? look.hairLight;
  const headgear = (ov?.headgear ?? arcLook?.headgear ?? look.headgear) as Headgear3DId;
  const faceDef = CANON_FACE_DEFAULTS[id];
  const laughKind = laughOf(id);
  const temper: FaceTemper =
    STOIC_HEROES.has(id) || faceDef?.expr === 'blank'
      ? 'stoic'
      : laughKind === 'villain' || laughKind === 'smirk' || faceDef?.expr === 'menace' || faceDef?.expr === 'smirk'
        ? 'cocky'
        : look.feminine || laughKind === 'soft'
          ? 'cute'
          : 'heroic';
  const schoolAccent = schoolEyeAccentFor(id);
  // Never force 'fierce' or 'awakened' when evolving Tier 1 -> 4; preserve character charm & aura.
  const expression: FacialExpression = ov?.expression ?? faceDef?.expr ?? 'normal';
  const eyeStyle: EyeStyle = ov?.eyeStyle ?? faceDef?.eye ?? (tier >= 3 && !look.feminine ? 'sharp' : 'standard');
  const backEffect: BackEffect3DId | undefined =
    ov?.backEffect ?? (tier >= 4 ? 'aura-ring' : undefined);
  const slashColor = ov?.slashColor ?? pal?.[1] ?? forge?.palette?.[2] ?? look.bladeLight ?? look.aura;

  const rig = createSharedHero3DSkeleton({
    skin,
    eyeColor,
    eyeColorL: ov?.eyeColorL,
    eyeColorR: ov?.eyeColorR,
    eyeStyle,
    sleeveColor: ov?.sleeveColor ?? arcLook?.coat ?? look.coat,
    pantsColor: ov?.pantsColor ?? arcLook?.coatDark ?? look.coatDark,
    bootColor: ov?.bootColor ?? arcLook?.boots ?? look.boots,
    scar: (ov?.marks ?? look.marks) === 'eyeScar',
    marks: ov?.marks ?? look.marks,
    expression,
    armScale: ov?.armScale,
    slashColor,
    paletteHot: pal?.[2],
    paletteDark: pal?.[0],
    feminine: look.feminine,
    tier,
    temper,
    schoolAccent,
    auraColor: pal?.[2] ?? look.aura,
  });

  rig.hairSocket.add(
    buildHair3D(hairStyle, hairColor, hairHighlight, { underHat: hasHatCoverage(headgear) })
  );

  if (headgear && headgear !== 'none') {
    rig.headgearSocket.add(buildHeadgear3D(headgear, ov?.gearColor ?? pal?.[2] ?? look.armorLight));
  }
  if (backEffect) {
    rig.backEffectSocket.add(buildBackEffect3D(backEffect, ov?.backColor ?? pal?.[1] ?? look.aura, ov?.backColor2 ?? pal?.[2] ?? '#ffffff'));
  }

  const outfitId: Outfit3DId = ov?.outfit ?? 'dynamic';
  const outfit = buildOutfit3D(outfitId, skin, { look, tier });
  rig.chest.add(outfit.chestDecor);
  const kitCape = ov?.kit ? applyOutfitKit(rig, ov.kit) : false;
  if (outfit.capeDecor && !kitCape) {
    rig.capeSocket.add(outfit.capeDecor);
  }

  const wg = ov?.weapon;
  const fp = wg?.palette ?? forge?.palette;
  const dynWeapon = {
    kind: weaponKind,
    blade: fp?.[1] ?? look.blade,
    edge: fp?.[2] ?? pal?.[1] ?? look.bladeLight,
    core: fp?.[3] ?? pal?.[2] ?? look.bladeCore,
    hilt: fp?.[0] ?? look.hilt,
    guard: wg?.guard ?? pal?.[2] ?? look.guard,
    glowing: wg?.glowing ?? tier >= 3,
    shape: forge
      ? {
          length: wg?.shape?.length ?? forge.length,
          width: wg?.shape?.width ?? forge.width,
          guardStyle: wg?.shape?.guardStyle ?? forge.guardStyle,
          tipStyle: wg?.shape?.tipStyle ?? forge.tipStyle,
          seed: wg?.shape?.seed ?? forge.motifSeed,
        }
      : undefined,
  };
  const finish = (grp: THREE.Group | null, socket: THREE.Group) => finishWeapon(grp, socket, wg, tier, pal?.[1] ?? look.aura);

  if (ov && 'weaponR' in ov) {
    if (ov.weaponR) {
      finish(buildWeapon3D(ov.weaponR, dynWeapon), rig.weaponSocketR);
    }
  } else {
    finish(buildWeapon3D('dynamic', dynWeapon), rig.weaponSocketR);
  }

  if (ov && 'weaponL' in ov) {
    if (ov.weaponL) {
      finish(buildWeapon3D(ov.weaponL, dynWeapon), rig.weaponSocketL);
    }
  } else if ((tier >= 2 || weaponKind === 'twin') && DUAL_WEAPON_KINDS.has(weaponKind)) {
    const dyn2 = look.blade2
      ? { ...dynWeapon, blade: look.blade2[0], edge: look.blade2[1], core: look.blade2[2] }
      : dynWeapon;
    finish(buildWeapon3D('dynamic', wg?.palette ? dynWeapon : dyn2), rig.weaponSocketL);
  }

  return rig;
}

// ---------------------------------------------------------------------------
// Single Shared Offscreen WebGLRenderer + LRU Cache (max 32 skeletons)
// ---------------------------------------------------------------------------
const MAX_CACHED_RIGS = 32;
let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedScene: THREE.Scene | null = null;
let sharedCamera: THREE.PerspectiveCamera | null = null;
let sharedRimLight: THREE.DirectionalLight | null = null;
let webglUnavailable = false;
const rigCache = new Map<string, Hero3DSkeleton>();

function ensureShared3DContext(): boolean {
  if (webglUnavailable || typeof document === 'undefined') return false;
  if (sharedRenderer && sharedScene && sharedCamera) return true;
  try {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(256, 192, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(2.5, 4.5, 4.0);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    rimLight.position.set(-3.0, 2.0, -2.5);
    scene.add(ambient, keyLight, rimLight);

    const camera = spriteCamera();

    sharedRenderer = renderer;
    sharedScene = scene;
    sharedCamera = camera;
    sharedRimLight = rimLight;
    return true;
  } catch {
    webglUnavailable = true;
    return false;
  }
}

export interface DrawHero3DOptions {
  warriorId?: WarriorArchetypeId | string | null;
  form: number;
  pose: ChibiCombatPose;
  frame?: number;
  move?: HeroMove | null;
  moveT?: number;
  time?: number;
  glowEyes?: boolean;
  /** When true, composites the hero's unique pixelfx (back + front) directly onto the 2D canvas. */
  withPixelFx?: boolean;
  /** Enables 60 FPS pre-baked frame caching for combat moves and Ulti sequences (default true). */
  useBake?: boolean;
  bossId?: Boss3DId;
  /** The boss's own act (charge, reel, fall...); left out while it stands idle. */
  bossFrame?: BossFrame | null;
  /** The hero being hit, thrown, landing or getting up; wins over `pose`. */
  hurtFrame?: HurtFrame | null;
  /** The hero gathering power before its ultimate; wins over `pose`. */
  gatherFrame?: GatherFrame | null;
  /** Either fighter in the duel that goes on between answers; wins over `pose`. */
  duelFrame?: DuelFrame | null;
  /** The hero celebrating a win; wins over `pose`. With `useBake: false` the slot may lie between two frames. */
  cheerFrame?: CheerFrame | null;
  /** Audition: joint angles of the standing hero mid-dance. */
  danceJoints?: DanceJoints;
  /** Hero Living Rhythm: idle/groove joint angles. */
  livingJoints?: LivingJoints;
  /** Hero Living Rhythm: closes eyes during blink frames. */
  blink?: boolean;
  /** Optional explicit face emotion override for interactive preview/gallery. */
  emotion?: FaceEmotion;
  /** A talking mouth, 0 shut to 1 open, with the eyes kept open. */
  mouthOpen?: number;
  /** Every other hit of a flurry: punch with the other hand. */
  /** Off the floor for this swing. */
  air?: boolean;
  alt?: boolean;
  /** Dancing and driving heroes are unarmed: the weapon only shows in the waiting room. */
  noWeapon?: boolean;
  /** Racing: the wheel, oars or yoke the seated hero grips, fitted to the hands; `steer` (-1..1) turns the wheel. */
  held?: Held;
  steer?: number;
  /** Render at 512x384 instead of 256x192, for a hero shown large. Not for baked combat frames. */
  hiRes?: boolean;
}

function acquireRig(warriorId: WarriorArchetypeId, tier: EvolutionTier, bossId?: Boss3DId): Hero3DSkeleton {
  const scene = sharedScene!;
  const cacheKey = `${warriorId}:${tier}${bossId ? `:boss:${bossId}` : ''}`;
  let rig = rigCache.get(cacheKey);
  if (rig) {
    rigCache.delete(cacheKey);
    rigCache.set(cacheKey, rig);
  } else {
    if (rigCache.size >= MAX_CACHED_RIGS) {
      const oldestKey = rigCache.keys().next().value;
      if (oldestKey) {
        const oldRig = rigCache.get(oldestKey);
        if (oldRig) {
          scene.remove(oldRig.root);
          disposeGroup(oldRig.root);
        }
        rigCache.delete(oldestKey);
      }
    }
    rig = assembleHero3D(warriorId, tier);
    if (bossId) addBossSignature(rig, bossId);
    bindLimbGear(rig);
    rigCache.set(cacheKey, rig);
  }
  rigCache.forEach((r, key) => {
    if (key === cacheKey) {
      if (!r.root.parent) scene.add(r.root);
      r.root.visible = true;
    } else {
      r.root.visible = false;
    }
  });
  return rig;
}

/** Tests stand in their own camera; the renderer makes one when there is a canvas. */
export function setViewCamera(camera: THREE.PerspectiveCamera): void {
  sharedCamera ??= camera;
}

const bladeTurn = new THREE.Quaternion();
const bladeAxis = new THREE.Vector3(), toViewer = new THREE.Vector3();

/**
 * Rolls a weapon about its own length, whatever the arm is doing: a blade until its flat is towards the viewer (edge-on
 * it is only a line), an axe or a scythe until its head is downwards.
 */
export function showFlat(socket: THREE.Object3D): void {
  if (!sharedCamera) return;
  for (const bone of socket.children) {
    if (!bone.userData.blade && !bone.userData.hooked) continue;
    socket.updateWorldMatrix(true, false);
    socket.getWorldQuaternion(bladeTurn);
    if (bone.userData.hooked) {
      // An axe or a scythe: the head hangs below its shaft; on an upright shaft it points out past the hand's side.
      const side = Math.sign(toViewer.setFromMatrixPosition(socket.matrixWorld).x) || 1;
      bladeAxis.set(0, 1, 0).applyQuaternion(bladeTurn);
      toViewer.set(side * 0.35, -1, 0);
      toViewer.addScaledVector(bladeAxis, -toViewer.dot(bladeAxis)).applyQuaternion(bladeTurn.invert());
      bone.rotation.y = Math.atan2(-toViewer.z, toViewer.x);
      continue;
    }
    bladeAxis.set(0, -1, 0).applyQuaternion(bladeTurn);
    toViewer.setFromMatrixPosition(socket.matrixWorld).negate().add(sharedCamera.position).normalize();
    toViewer.addScaledVector(bladeAxis, -toViewer.dot(bladeAxis)).applyQuaternion(bladeTurn.invert());
    bone.rotation.y = Math.atan2(toViewer.x, toViewer.z);
  }
}

/** A waiting fighter carries the business end at least this high above level. */
const CARRY = (35 * Math.PI) / 180;
/** Duel acts in which nothing is being struck: the weapon is only carried. */
const CARRYING: ReadonlySet<string> = new Set(['guard', 'ready', 'step', 'taunt']);
const tipWay = new THREE.Vector3(), flatWay = new THREE.Vector3(), ahead = new THREE.Vector3();
const lift = new THREE.Quaternion(), was = new THREE.Quaternion(), parentTurn = new THREE.Quaternion();

/**
 * Raises a weapon that would hang towards the floor while it is only being carried (a saw, a wand, an axe, the off-hand
 * blade). `forward` also keeps it on the enemy's side of the hand. Blows are left as drawn.
 */
export function carryUp(rig: Hero3DSkeleton, socket: THREE.Object3D, polearm: boolean, forward: boolean): void {
  if (!socket.visible || socket.children.length === 0) return;
  const shape = weaponShape(socket, polearm);
  if (isShort(shape)) return;
  rig.root.updateMatrixWorld(true);
  socket.getWorldQuaternion(was);
  // An axe or a scythe is carried by its shaft: the head hangs off it and would skew the angle.
  if (socket.children.some((bone) => bone.userData.hooked)) tipWay.set(0, 1, 0);
  else tipWay.copy(shape.tip!).normalize();
  tipWay.applyQuaternion(was);
  flatWay.set(tipWay.x, 0, tipWay.z);
  ahead.set(0, 0, 1).applyQuaternion(rig.root.quaternion);
  const behind = forward && flatWay.dot(ahead) < 0;
  if (Math.asin(THREE.MathUtils.clamp(tipWay.y, -1, 1)) >= CARRY && !behind) return;
  // Facing the viewer, a weapon raised straight ahead would hide behind its own body: out to the hand's side instead.
  if (!forward) flatWay.set(Math.sign(socket.getWorldPosition(flatWay).x) || 1, 0, 0.35);
  else if (behind || flatWay.lengthSq() < 0.01) flatWay.copy(ahead);
  flatWay.setLength(Math.cos(CARRY)).setY(Math.sin(CARRY));
  lift.setFromUnitVectors(tipWay, flatWay);
  socket.parent!.getWorldQuaternion(parentTurn);
  socket.quaternion.copy(parentTurn.invert().multiply(lift.multiply(was)));
  showFlat(socket);
}

/** Sets the weapons in the hands the way this pose holds them. */
function holdWeapons(rig: Hero3DSkeleton, isPolearm: boolean, isIdleFront: boolean): void {
  const restX = isPolearm ? -0.22 : -2.6;
  const restZ = isPolearm ? 0.26 : -0.62;
  for (const [socket, side] of [[rig.weaponSocketR, -1], [rig.weaponSocketL, 1]] as const) {
    // A boss draws its weapon as it leaves the idle stance, so its grip can be part-way.
    const grip = isIdleFront ? 0 : (socket.userData.grip as number | undefined) ?? 1;
    const held = (!isPolearm ? 0 : socket.userData.levelled ? -Math.PI : -1.45) + ((socket.userData.wrist as number | undefined) ?? 0);
    const twirl = socket.userData.twirl as Twirl | undefined;
    // Y first: a propeller turn goes round the forearm whatever the weapon's own pitch.
    socket.rotation.set(restX + (held - restX) * grip + (twirl?.x ?? 0), twirl?.y ?? 0, side * restZ * (1 - grip), 'YXZ');
    socket.scale.setScalar(twirl?.reach ?? 1);
    showFlat(socket);
    // Tossed or circling: moved in the world, whichever way the arm points; back in the hand for every other pose.
    const hand = (socket.userData.hand ??= socket.position.clone()) as THREE.Vector3;
    socket.position.copy(hand);
    if (twirl?.fly) {
      rig.root.updateMatrixWorld(true);
      const [x, y, z] = twirl.fly;
      socket.position.copy(socket.parent!.worldToLocal(socket.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(x, y, z))));
    }
  }
}

/** Turns the arm so the weapon is where the other one will be (see duel-contact). */
function meetWeapon(rig: Hero3DSkeleton, frame: DuelFrame, style: ReturnType<typeof hurtStyleOf>, isPolearm: boolean, bossId?: Boss3DId): void {
  const u = duelSlotAt(frame);
  const reach = reachOf(frame.act, u);
  if (!reach) return;
  const pose = (at: number) => {
    applyDuelBody(rig, style, bossId, frame.act, at);
    holdWeapons(rig, isPolearm, false);
  };
  pose(reach.at);
  const shape = weaponShape(rig.weaponSocketR, isPolearm);
  const turned = reachWeapon(rig, sharedCamera!, shape, goalOf(reach.mark, Boolean(bossId), isShort(shape)));
  if (reach.share !== 1 || reach.at !== u) {
    // On its way to the touch, or away from it: the drawn position, and part of what the touch needed.
    pose(u);
    addReach(rig, turned, reach.share);
  }
  // The trunk has turned under the head.
  lookAtViewer(rig);
}

function render3DDirect(
  ctx: CanvasRenderingContext2D,
  opts: DrawHero3DOptions
): boolean {
  if (!is3DHeroId(opts.warriorId)) return false;
  if (!ensureShared3DContext() || !sharedRenderer || !sharedScene || !sharedCamera) return false;

  const tier = toEvolutionTier(opts.form);
  const rig = acquireRig(opts.warriorId, tier, opts.bossId);

  const isIdleFront = opts.pose === 'idle' && !opts.move && !opts.bossFrame && !opts.hurtFrame && !opts.gatherFrame && !opts.duelFrame && !opts.cheerFrame;
  const isUlti = Boolean(opts.glowEyes || opts.move === 'finisher');
  applyHero3DMoveAndPose(rig, {
    pose: opts.pose,
    frame: opts.frame ?? 0,
    move: opts.move,
    moveT: opts.moveT ?? (opts.pose === 'attack' || opts.pose === 'dash' ? 0.5 : 0),
    time: opts.time ?? 0,
    tier,
    isUlti,
    dance: opts.danceJoints,
    livingJoints: opts.livingJoints,
    blink: opts.blink,
    emotion: opts.emotion,
    mouthOpen: opts.mouthOpen,
    alt: opts.alt,
    air: opts.air,
    hurt: opts.hurtFrame ? { style: hurtStyleOf((WARRIOR_WEAPON as Record<string, string>)[opts.warriorId]), frame: opts.hurtFrame } : undefined,
    gather: opts.gatherFrame ? { style: hurtStyleOf((WARRIOR_WEAPON as Record<string, string>)[opts.warriorId]), frame: opts.gatherFrame } : undefined,
    cheer: opts.cheerFrame ? { style: hurtStyleOf((WARRIOR_WEAPON as Record<string, string>)[opts.warriorId]), laugh: laughOf(opts.warriorId), shaft: POLEARM_WEAPON_KINDS.has((WARRIOR_WEAPON as Record<string, string>)[opts.warriorId]), frame: opts.cheerFrame } : undefined,
    boss: opts.bossId && opts.bossFrame ? { id: opts.bossId, frame: opts.bossFrame } : undefined,
    duel: opts.duelFrame ? { style: hurtStyleOf((WARRIOR_WEAPON as Record<string, string>)[opts.warriorId]), bossId: opts.bossId, frame: opts.duelFrame } : undefined,
  });

  rig.weaponSocketR.visible = !opts.noWeapon;
  rig.weaponSocketL.visible = !opts.noWeapon;
  poseHeld(rig, opts.held, opts.steer ?? 0);
  const wKind = (WARRIOR_WEAPON as Record<string, string>)[opts.warriorId] ?? 'sword';
  const isPolearm = POLEARM_WEAPON_KINDS.has(wKind);
  holdWeapons(rig, isPolearm, isIdleFront);
  const carried = opts.duelFrame && !opts.bossFrame && !opts.hurtFrame && CARRYING.has(opts.duelFrame.act);
  if (isIdleFront || carried) for (const socket of [rig.weaponSocketR, rig.weaponSocketL]) carryUp(rig, socket, isPolearm, Boolean(carried));
  if (opts.duelFrame && !opts.bossFrame && !opts.hurtFrame) meetWeapon(rig, opts.duelFrame, hurtStyleOf(wKind), isPolearm, opts.bossId);

  // The arena's own VFX layer draws the ultimate's effects. Baking them into the sprite canvas left a visible
  // rectangle (the effect's 96x72 frame, scaled to the sprite) behind the hero and the enraged boss.
  const enableFx = Boolean(opts.withPixelFx) && !opts.bossId;
  const fxInfo = enableFx ? resolveHeroSignatureFx(opts.warriorId, tier, opts.move, isUlti) : null;
  const fxProgress = Math.max(0.05, Math.min(0.95, opts.moveT || 0.55));

  if (sharedRimLight) {
    if (isUlti) {
      const rimHex = getUltiRimLightColor(opts.warriorId, tier, fxProgress);
      sharedRimLight.color.set(rimHex ?? '#93c5fd');
      sharedRimLight.intensity = 1.35;
    } else {
      sharedRimLight.color.setHex(0x93c5fd);
      sharedRimLight.intensity = 0.5;
    }
  }

  if (fxInfo?.phases.length) {
    drawHeroUltiTimeline(ctx, fxInfo.phases, fxProgress, 'back', tier * 17);
  }

  // Resizing clears the drawing buffer, so only do it when the size really changes.
  const renderW = opts.hiRes ? 512 : 256;
  if (sharedRenderer.domElement.width !== renderW) sharedRenderer.setSize(renderW, renderW * 0.75, false);
  sharedRenderer.render(sharedScene, sharedCamera);
  const cw = ctx.canvas.width || 128;
  const ch = ctx.canvas.height || 96;
  ctx.drawImage(sharedRenderer.domElement, 0, 0, cw, ch);

  if (fxInfo?.phases.length) {
    drawHeroUltiTimeline(ctx, fxInfo.phases, fxProgress, 'front', tier * 31);
  }
  return true;
}

/** A windup is the first part of the attack's swing, and the rush and the flip look the same whatever move is next. */
function bakeKeyFor(warriorId: string, tier: EvolutionTier, bossId: Boss3DId | undefined, pose: ChibiCombatPose, move: HeroMove | null | undefined, isUlti: boolean, slot: number, alt = false, air = false): string {
  const p = pose === 'windup' && move ? 'attack' : pose;
  const m = p === 'dash' || p === 'flip' || p === 'backdash' || p === 'land' ? undefined : move;
  const hand = alt && m && familyOf(m) === 'flurry' ? ':alt' : '';
  return `${warriorId}:${tier}:${bossId ?? '-'}:${p}:${m ?? '-'}:${isUlti ? 1 : 0}:${slot}${hand}${air && m ? ':air' : ''}`;
}

/** The weapon in each painted duel frame (see duel-contact). */
const weaponLines = new WeakMap<HTMLCanvasElement, WeaponLine>();

const weaponShape = (socket: THREE.Object3D, polearm: boolean): WeaponShape =>
  (socket.userData.shape ??= weaponShapeOf(socket, polearm)) as WeaponShape;

/** Where the rig, as it is posed now, holds its weapon on the picture. */
function weaponLineOf(rig: Hero3DSkeleton, polearm: boolean, mirrored: boolean): WeaponLine {
  rig.root.updateMatrixWorld(true);
  const socket = rig.weaponSocketR;
  const { spot, tip } = weaponShape(socket, polearm);
  const at = (v: THREE.Vector3): [number, number] => {
    const [x, y] = onPicture(socket.localToWorld(v.clone()), sharedCamera!);
    return [mirrored ? 1 - x : x, y];
  };
  return { hand: at(new THREE.Vector3()), tip: at(tip ?? spot), spot: at(spot) };
}

/** The weapon's line in one duel frame; paints the frame if it is not there yet. */
export function duelWeaponLine(opts: Pick<DrawHero3DOptions, 'warriorId' | 'form' | 'bossId' | 'glowEyes'> & { duelFrame: DuelFrame }): WeaponLine | null {
  if (!is3DHeroId(opts.warriorId)) return null;
  const found = bodyFrameCanvas({ ...opts, pose: 'idle' });
  return (found && weaponLines.get(found.canvas)) ?? null;
}

/** One frame of a fighter's own acting (a boss, or a hero being hurt), from the cache or painted now. */
function bodyFrameCanvas(opts: DrawHero3DOptions): { canvas: HTMLCanvasElement; fresh: boolean } | null {
  const { bossId } = opts;
  const who = bossId ?? `${opts.warriorId}:${toEvolutionTier(opts.form)}`;
  const glow = Boolean(bossId && opts.glowEyes);
  const key = bodyFrameKey(who, glow, {
    bossFrame: bossId ? opts.bossFrame : null, hurtFrame: bossId ? null : opts.hurtFrame,
    gatherFrame: opts.gatherFrame, duelFrame: opts.duelFrame, cheerFrame: opts.cheerFrame, idle: opts.frame,
  });
  const baked = getBodyFrame(key);
  if (baked) return { canvas: baked, fresh: false };
  const kind = bossId && opts.bossFrame ? 'bossFrame' : !bossId && opts.hurtFrame ? 'hurtFrame' : opts.gatherFrame ? 'gatherFrame' : opts.cheerFrame ? 'cheerFrame' : opts.duelFrame ? 'duelFrame' : null;
  const at = (lit: boolean) => (slot: number) => getBodyFrame(bodyFrameKey(who, lit, kind ? { [kind]: { ...opts[kind]!, slot } } : { idle: slot }));
  const slot = kind ? opts[kind]!.slot : (opts.frame ?? 0) % 2;
  // A boss that has just lost half its health changes eyes, often one answer before an ultimate, and every pose would
  // have to be painted again: through the exchange the same pose with the old eyes does.
  const near = (isExchangePlaying() && bossId ? at(!glow)(slot) : undefined)
    ?? standIn(() => nearestSlot(slot, 12, at(glow)) ?? (bossId ? nearestSlot(slot, 12, at(!glow)) : undefined));
  if (near) return { canvas: near, fresh: false };
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const octx = canvas.getContext('2d');
  if (!octx) return null;
  if (bossId) {
    // The rigs are built facing right; the boss stands on the right and fights to the left.
    octx.translate(256, 0);
    octx.scale(-1, 1);
  }
  if (!render3DDirect(octx, { ...opts, glowEyes: glow, pose: 'idle', move: undefined, useBake: false })) return null;
  if (opts.duelFrame) weaponLines.set(canvas, weaponLineOf(acquireRig(opts.warriorId as WarriorArchetypeId, toEvolutionTier(opts.form), bossId), POLEARM_WEAPON_KINDS.has((WARRIOR_WEAPON as Record<string, string>)[opts.warriorId as string]), Boolean(bossId)));
  setBodyFrame(key, canvas);
  return { canvas, fresh: true };
}

function drawBodyFrame(ctx: CanvasRenderingContext2D, opts: DrawHero3DOptions): boolean {
  const found = bodyFrameCanvas(opts);
  if (!found) return false;
  ctx.drawImage(found.canvas, 0, 0, ctx.canvas.width || 128, ctx.canvas.height || 96);
  return true;
}

/** Paints a list of acting frames one per idle slice, so the first charge or the first blow never waits for WebGL. */
function warmBodyFrames(jobs: readonly DrawHero3DOptions[], delayMs: number): () => void {
  if (typeof window === 'undefined') return () => {};
  let next = 0;
  let timer = 0;
  const tick = () => {
    // Nothing is painted ahead while the fighters are at it.
    if (isExchangePlaying()) {
      timer = window.setTimeout(tick, 200);
      return;
    }
    while (next < jobs.length) {
      const found = bodyFrameCanvas(jobs[next++]);
      if (!found) return;
      if (found.fresh) break;
    }
    if (next < jobs.length) timer = window.setTimeout(tick, 24);
  };
  timer = window.setTimeout(tick, delayMs);
  return () => window.clearTimeout(timer);
}

export function warmBoss3DFrames(warriorId: WarriorArchetypeId, bossId: Boss3DId, enraged: boolean): () => void {
  const boss = { warriorId, form: 4, pose: 'idle' as const, bossId, glowEyes: enraged };
  return warmBodyFrames([
    // Standing, which every exchange opens on.
    { ...boss, frame: 0 }, { ...boss, frame: 1 },
    ...bossWarmFrames().map((bossFrame) => ({ ...boss, bossFrame })),
    ...gatherWarmFrames().map((gatherFrame) => ({ ...boss, gatherFrame })),
  ], 300);
}

export function warmHero3DHurtFrames(warriorId: WarriorArchetypeId | string | null | undefined, form: number): () => void {
  if (!is3DHeroId(warriorId)) return () => {};
  return warmBodyFrames(hurtWarmFrames().map((hurtFrame) => ({ warriorId, form, pose: 'idle', hurtFrame })), 600);
}

export function warmHero3DGatherFrames(warriorId: WarriorArchetypeId | string | null | undefined, form: number): () => void {
  if (!is3DHeroId(warriorId)) return () => {};
  return warmBodyFrames(gatherWarmFrames().map((gatherFrame) => ({ warriorId, form, pose: 'idle', gatherFrame })), 500);
}

/** Everything one fighter does in the duel, the blade lock and the guard first. */
export function warmDuelFrames(opts: Pick<DrawHero3DOptions, 'warriorId' | 'form' | 'bossId' | 'glowEyes'>): () => void {
  if (!is3DHeroId(opts.warriorId)) return () => {};
  return warmBodyFrames(duelWarmFrames(opts.bossId ? BOSS_DUEL_ACTS : HERO_DUEL_ACTS).map((duelFrame) => ({ ...opts, pose: 'idle' as const, duelFrame })), 120);
}

/** The celebration, painted while the last word of a boss is being typed. */
export function warmHero3DCheerFrames(warriorId: WarriorArchetypeId | string | null | undefined, form: number, full: boolean): () => void {
  if (!is3DHeroId(warriorId)) return () => {};
  return warmBodyFrames(cheerWarmFrames(full).map((cheerFrame) => ({ warriorId, form, pose: 'idle' as const, cheerFrame })), 250);
}

export function drawHero3DToCanvas(
  ctx: CanvasRenderingContext2D,
  opts: DrawHero3DOptions
): boolean {
  if (!is3DHeroId(opts.warriorId)) return false;

  // Sprite canvases are redrawn in place; transparent pixels must erase the previous pose.
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Never cache explicit preview emotions into shared combat/idle sprite slots.
  if (opts.emotion) {
    return render3DDirect(ctx, opts);
  }
  if (opts.cheerFrame) return opts.useBake === false ? render3DDirect(ctx, opts) : drawBodyFrame(ctx, { ...opts, hurtFrame: null, gatherFrame: null, duelFrame: null });
  if (opts.duelFrame && !opts.bossFrame && !opts.hurtFrame) return drawBodyFrame(ctx, { ...opts, gatherFrame: null });
  const hurtFrame = opts.hurtFrame ?? (opts.bossId ? null : hurtStill(opts.pose));
  if (!opts.bossFrame && !hurtFrame && opts.gatherFrame) {
    // The two frames before it, faint: the body hardly moves, so only the turning weapon leaves a trail.
    const { act, slot } = opts.gatherFrame;
    if (act === 'spin') for (const back of [2, 1]) {
      if (slot < back) continue;
      ctx.save();
      ctx.globalAlpha = back === 1 ? 0.4 : 0.2;
      drawBodyFrame(ctx, { ...opts, gatherFrame: { act, slot: slot - back } });
      ctx.restore();
    }
    return drawBodyFrame(ctx, opts);
  }
  if (opts.bossId || hurtFrame) return drawBodyFrame(ctx, { ...opts, hurtFrame });

  // The plain standing pose (asked for at time 0) is one picture too: every exchange ends on it.
  const isStanding = opts.time === 0 && !opts.frame && !opts.livingJoints && !opts.danceJoints && !opts.blink && !opts.emotion && !opts.noWeapon && !opts.held && !opts.withPixelFx && !opts.hiRes;
  const isCombatAnimated = Boolean(opts.move || opts.pose !== 'idle' || opts.glowEyes) || isStanding;
  const useBake = opts.useBake !== false && typeof document !== 'undefined' && isCombatAnimated;

  if (!useBake) {
    return render3DDirect(ctx, opts);
  }

  const tier = toEvolutionTier(opts.form);
  const isUlti = Boolean(opts.glowEyes || opts.move === 'finisher');
  const slot = bakeSlotFor(opts.pose, opts.moveT ?? (opts.pose === 'attack' || opts.pose === 'dash' ? 0.5 : 0), opts.move, opts.air);
  const bakeKey = bakeKeyFor(opts.warriorId as string, tier, opts.bossId, opts.pose, opts.move, isUlti, slot, opts.alt, opts.air);

  const near = (lit: boolean, alt = opts.alt, air = opts.air) => nearestSlot(slot, PREBAKE_SLOTS, (at) => getBakedFrame(bakeKeyFor(opts.warriorId as string, tier, opts.bossId, opts.pose, opts.move, lit, at, alt, air)));
  // The same swing first; then the other light, the other hand, or off the air: any of them beats stopping the fight.
  let baked = getBakedFrame(bakeKey) ?? standIn(() => near(isUlti) ?? near(!isUlti) ?? near(isUlti, false, false) ?? near(!isUlti, false, false));
  if (!baked) {
    const off = document.createElement('canvas');
    off.width = 256;
    off.height = 192;
    const octx = off.getContext('2d');
    if (!octx) return render3DDirect(ctx, opts);
    const snappedT = slot / Math.max(1, PREBAKE_SLOTS - 1);
    // The finisher's glow travels with the move, which the rush and the flip drop from their key.
    const ok = render3DDirect(octx, { ...opts, moveT: snappedT, glowEyes: isUlti, useBake: false });
    if (!ok) return false;
    setBakedFrame(bakeKey, off);
    baked = off;
  }

  const cw = ctx.canvas.width || 128;
  const ch = ctx.canvas.height || 96;
  ctx.drawImage(baked, 0, 0, cw, ch);
  return true;
}


/**
 * A standing hero rendered at the canvas's own resolution (the combat renderer is 256x192 and is shrunk into
 * 64x48 sprites; scaled back up on the reveal stage that reads as a blur). For stills shown large.
 */
export function drawHero3DStill(
  ctx: CanvasRenderingContext2D,
  opts: { warriorId?: WarriorArchetypeId | string | null; form: number; glow?: boolean }
): boolean {
  if (!is3DHeroId(opts.warriorId)) return false;
  if (!ensureShared3DContext() || !sharedRenderer || !sharedScene || !sharedCamera) return false;
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const tier = toEvolutionTier(opts.form);
  const rig = acquireRig(opts.warriorId, tier);
  applyHero3DMoveAndPose(rig, { pose: 'idle', frame: 0, move: null, moveT: 0, time: 0, tier, isUlti: false });
  rig.slashArcMesh.visible = false;
  rig.groundRingMesh.visible = false;
  rig.ultiDomainMesh.visible = false;
  rig.handOrbL.visible = false;
  rig.handOrbR.visible = false;
  const wKind = (WARRIOR_WEAPON as Record<string, string>)[opts.warriorId] ?? 'sword';
  const polearm = POLEARM_WEAPON_KINDS.has(wKind);
  rig.weaponSocketR.rotation.set(polearm ? -0.22 : -2.6, 0, polearm ? -0.26 : 0.62);
  rig.weaponSocketL.rotation.set(polearm ? -0.22 : -2.6, 0, polearm ? 0.26 : -0.62);
  sharedRenderer.setSize(cw, ch, false);
  sharedRenderer.render(sharedScene, sharedCamera);
  ctx.clearRect(0, 0, cw, ch);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sharedRenderer.domElement, 0, 0, cw, ch);
  sharedRenderer.setSize(256, 192, false);
  return true;
}

const faceCache = new Map<string, HTMLCanvasElement>();

/**
 * A front-facing close-up of the hero's face (head and eyes centred, no body, no effects), drawn from the real 3D
 * rig on a transparent 128x96 canvas. `glow` lights the eyes with a bright flare for the ultimate cut-in.
 */
export function drawHero3DFaceToCanvas(
  ctx: CanvasRenderingContext2D,
  opts: { warriorId?: WarriorArchetypeId | string | null; form: number; glow?: boolean }
): boolean {
  if (!is3DHeroId(opts.warriorId)) return false;
  const key = `${opts.warriorId}:${opts.form}:${opts.glow ? 1 : 0}`;
  const cw = ctx.canvas.width || 128;
  const ch = ctx.canvas.height || 96;
  ctx.clearRect(0, 0, cw, ch);
  const cached = faceCache.get(key);
  if (cached) { ctx.drawImage(cached, 0, 0, cw, ch); return true; }
  if (!ensureShared3DContext() || !sharedRenderer || !sharedScene || !sharedCamera) return false;

  const tier = toEvolutionTier(opts.form);
  const rig = acquireRig(opts.warriorId, tier);
  applyHero3DMoveAndPose(rig, { pose: 'idle', frame: 0, move: null, moveT: 0, time: 0, tier, isUlti: false });
  rig.slashArcMesh.visible = false;
  rig.groundRingMesh.visible = false;
  rig.ultiDomainMesh.visible = false;
  rig.handOrbL.visible = false;
  rig.handOrbR.visible = false;
  rig.root.updateMatrixWorld(true);

  const eyeL = rig.head.localToWorld(new THREE.Vector3(-0.19, -0.02, 0.4));
  const eyeR = rig.head.localToWorld(new THREE.Vector3(0.19, -0.02, 0.4));
  const mid = eyeL.clone().add(eyeR).multiplyScalar(0.5);

  // Camera framed on the eyes (the face's centre of attention), not on the whole head, so hats and hair crop
  // naturally and the eyes sit a little above the middle of the picture.
  const cam = sharedCamera;
  const saved = { pos: cam.position.clone(), fov: cam.fov };
  cam.fov = 30;
  cam.updateProjectionMatrix();
  cam.position.set(mid.x, mid.y + 0.05, mid.z + 2.05);
  cam.lookAt(mid.x, mid.y - 0.03, mid.z);
  cam.updateMatrixWorld(true);
  if (sharedRenderer.domElement.width !== 256) sharedRenderer.setSize(256, 192, false);
  sharedRenderer.render(sharedScene, cam);

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const g = out.getContext('2d');
  if (g) {
    g.imageSmoothingEnabled = true;
    g.drawImage(sharedRenderer.domElement, 0, 0, cw, ch);
    if (opts.glow) {
      const pal = heroPaletteFor(opts.warriorId, tier);
      const color = pal?.[2] ?? '#ffffff';
      for (const eye of [eyeL, eyeR]) {
        const p = eye.clone().project(cam);
        const x = (p.x * 0.5 + 0.5) * cw;
        const y = (1 - (p.y * 0.5 + 0.5)) * ch;
        const r = cw * 0.075;
        const grad = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.3, color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = grad;
        g.beginPath();
        g.arc(x, y, r * 2.2, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
  }
  cam.position.copy(saved.pos);
  cam.fov = saved.fov;
  cam.updateProjectionMatrix();
  cam.lookAt(0, SPRITE_CAMERA.lookY, 0);

  faceCache.set(key, out);
  ctx.drawImage(out, 0, 0, cw, ch);
  return true;
}

/** Paints the ultimate cut-in's close-up ahead of time (the scene draws it on a 128x96 canvas). */
export function warmHero3DFace(warriorId: WarriorArchetypeId | string | null | undefined, form: number): () => void {
  if (!is3DHeroId(warriorId) || typeof window === 'undefined') return () => {};
  const timer = window.setTimeout(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) drawHero3DFaceToCanvas(ctx, { warriorId, form, glow: true });
  }, 700);
  return () => window.clearTimeout(timer);
}

/**
 * Warms up pre-baked Ulti frames in browser idle time so the first Ultimate plays at locked 60 FPS.
 */
export function warmHero3DUltiFrames(
  warriorId: WarriorArchetypeId | string | null | undefined,
  form: number,
  move: HeroMove | readonly HeroMove[] = 'finisher'
): () => void {
  if (!is3DHeroId(warriorId) || typeof window === 'undefined') return () => {};
  const tier = toEvolutionTier(form);
  const browser = window as unknown as {
    requestIdleCallback?: (cb: () => void) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  const moves: readonly HeroMove[] = Array.isArray(move) ? Array.from(new Set(move)) : [move as HeroMove];
  let cancelled = false;
  let idleId: number | null = null;
  let timerId: number | null = null;
  // `glow` is the flag the fight draws the frame with: on for the ultimate (its opening idle/dash and every blow of
  // its combo), off for an ordinary combo. Both are baked, ultimate first.
  const bake = ({ pose, move: frameMove, slot, glow, alt, air }: WarmJob) => {
    const key = bakeKeyFor(warriorId, tier, undefined, pose, frameMove, glow, slot, alt, air);
    if (getBakedFrame(key)) return false;
    const off = document.createElement('canvas');
    off.width = 256;
    off.height = 192;
    const octx = off.getContext('2d');
    if (octx && render3DDirect(octx, {
      warriorId, form, pose, move: frameMove, moveT: slot / (PREBAKE_SLOTS - 1), glowEyes: glow, alt, air, useBake: false,
    })) setBakedFrame(key, off);
    return true;
  };
  const jobs = ultiWarmJobs(moves);
  let next = 0;
  const tick = () => {
    idleId = null;
    timerId = null;
    if (cancelled) return;
    if (isExchangePlaying()) {
      timerId = window.setTimeout(tick, 200);
      return;
    }
    // Frames already baked cost nothing: skip them without yielding. Two renders per turn at most.
    let baked = 0;
    while (next < jobs.length && baked < 2) {
      const j = jobs[next++];
      if (bake(j)) baked++;
    }
    if (next < jobs.length) {
      if (browser.requestIdleCallback) idleId = browser.requestIdleCallback(tick);
      else timerId = window.setTimeout(tick, 16);
    }
  };
  if (browser.requestIdleCallback) idleId = browser.requestIdleCallback(tick);
  else timerId = window.setTimeout(tick, 32);
  return () => {
    cancelled = true;
    if (idleId !== null) browser.cancelIdleCallback?.(idleId);
    if (timerId !== null) window.clearTimeout(timerId);
  };
}

function livingFrameKey(
  warriorId: WarriorArchetypeId,
  tier: EvolutionTier,
  mode: HeroLivingMode,
  slot: number,
  blink: boolean,
): string {
  return `living:${warriorId}:${tier}:${mode}:${slot}:${blink ? 1 : 0}`;
}

/**
 * Draws a pre-baked Hero Living Rhythm frame from `livingCache` onto `ctx`.
 * STRICT 0 WebGL realtime in rAF: returns false if the frame has not been warmed yet.
 */
export function drawHero3DLivingFrame(
  ctx: CanvasRenderingContext2D,
  opts: {
    warriorId?: WarriorArchetypeId | string | null;
    form: number;
    mode: HeroLivingMode;
    phaseSlot: number;
    blink: boolean;
  },
): boolean {
  if (!is3DHeroId(opts.warriorId)) return false;
  const tier = toEvolutionTier(opts.form);
  const slot = Math.max(0, Math.min(LIVING_PHASE_SLOTS - 1, Math.floor(opts.phaseSlot)));

  const cached =
    getLivingFrame(livingFrameKey(opts.warriorId, tier, opts.mode, slot, opts.blink)) ??
    (opts.blink ? getLivingFrame(livingFrameKey(opts.warriorId, tier, opts.mode, slot, false)) : undefined) ??
    getLivingFrame(livingFrameKey(opts.warriorId, tier, 'idle-breathe', slot, false));

  if (!cached) return false;
  const cw = ctx.canvas.width || 256;
  const ch = ctx.canvas.height || 192;
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(cached, 0, 0, cw, ch);
  return true;
}

const DEFAULT_LIVING_MODES: readonly HeroLivingMode[] = [
  'idle-breathe',
  'listening',
  'streak-groove',
  'streak-hype',
  'parry-guard',
  'boss-laugh',
  'victory-groove',
  'low-hearts',
  'final-blow',
  'flourish',
];

/**
 * Pre-bakes Hero Living Rhythm frames in browser idle time (max 1 frame per idle slice, 0 WebGL in rAF).
 */
export function warmHero3DLivingFrames(
  warriorId: WarriorArchetypeId | string | null | undefined,
  form: number,
  modes: readonly HeroLivingMode[] = DEFAULT_LIVING_MODES,
  warriorSeed = 0,
): () => void {
  if (!is3DHeroId(warriorId) || typeof window === 'undefined') return () => {};
  const tier = toEvolutionTier(form);
  const browser = window as unknown as {
    requestIdleCallback?: (cb: () => void) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  let cancelled = false;
  let idleId: number | null = null;
  let timerId: number | null = null;

  type LivingJob = { mode: HeroLivingMode; slot: number; blink: boolean };
  const jobs: LivingJob[] = [];
  const uniqueModes = Array.from(new Set(modes));
  for (const mode of uniqueModes) {
    if (mode === 'static') continue;
    for (let slot = 0; slot < LIVING_PHASE_SLOTS; slot++) {
      jobs.push({ mode, slot, blink: false });
    }
    // Warm representative blink frames for the most common resting modes while staying within MAX_LIVING_FRAMES.
    if (mode === 'idle-breathe' || mode === 'listening' || mode === 'streak-groove' || mode === 'streak-hype') {
      jobs.push({ mode, slot: 0, blink: true });
      jobs.push({ mode, slot: 4, blink: true });
    }
  }

  let next = 0;
  const tick = () => {
    idleId = null;
    timerId = null;
    if (cancelled) return;
    if (isExchangePlaying()) {
      timerId = window.setTimeout(tick, 200);
      return;
    }

    // Max 1 WebGL render per idle slice so typing / UI never hitches.
    while (next < jobs.length) {
      const job = jobs[next++];
      const key = livingFrameKey(warriorId, tier, job.mode, job.slot, job.blink);
      if (getLivingFrame(key)) continue;

      const off = document.createElement('canvas');
      off.width = 256;
      off.height = 192;
      const octx = off.getContext('2d');
      if (octx) {
        const phase01 = job.slot / LIVING_PHASE_SLOTS;
        const livingJoints = computeLivingJoints(job.mode, phase01, warriorSeed);
        if (
          render3DDirect(octx, {
            warriorId,
            form,
            pose: 'idle',
            frame: 0,
            move: null,
            moveT: 0,
            useBake: false,
            livingJoints,
            blink: job.blink,
          })
        ) {
          setLivingFrame(key, off);
        }
      }
      break;
    }

    if (next < jobs.length) {
      if (browser.requestIdleCallback) idleId = browser.requestIdleCallback(tick);
      else timerId = window.setTimeout(tick, 24);
    }
  };

  if (browser.requestIdleCallback) idleId = browser.requestIdleCallback(tick);
  else timerId = window.setTimeout(tick, 48);

  return () => {
    cancelled = true;
    if (idleId !== null) browser.cancelIdleCallback?.(idleId);
    if (timerId !== null) window.clearTimeout(timerId);
  };
}
