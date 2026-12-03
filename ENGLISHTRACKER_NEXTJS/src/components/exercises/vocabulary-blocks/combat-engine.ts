import type { BossArchetypeId } from './boss-stages';

export type HeroForm = 0 | 1 | 2 | 3 | 4;

export type WarriorArchetypeId =
  | 'azure_blade'
  | 'crimson_moon'
  | 'flame_brawler'
  | 'steel_vanguard'
  | 'lunar_samurai'
  | 'solar_flux'
  | 'emerald_saber'
  | 'thunder_ronin'
  | 'void_reaper'
  | 'aurora_valkyrie'
  // Anime-inspired newcomers (original designs that nod to famous shonen archetypes).
  | 'spiral_ninja'
  | 'ki_master'
  | 'water_breather'
  | 'three_sword'
  | 'sky_scout'
  | 'infinity_sorcerer'
  | 'steel_alchemist'
  | 'moon_sailor'
  | 'flame_pillar'
  | 'godspeed_kid'
  | 'storm_avenger'
  | 'caped_puncher'
  | 'frost_flame'
  | 'pegasus_knight';

export interface WarriorDef {
  id: WarriorArchetypeId;
  name: string;
  title: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
}

export const WARRIOR_ROSTER: readonly WarriorDef[] = [
  {
    id: 'azure_blade',
    name: 'Kiếm Sĩ Lam Ngọc',
    title: 'Song Kiếm Tinh Vân',
    primaryColor: '#38bdf8',
    secondaryColor: '#fbbf24',
    accentColor: '#1e3a8a',
    glowColor: '#bae6fd',
  },
  {
    id: 'crimson_moon',
    name: 'Hắc Nguyệt Kiếm Sĩ',
    title: 'Hư Vô Huyết Trảm',
    primaryColor: '#ef4444',
    secondaryColor: '#111827',
    accentColor: '#991b1b',
    glowColor: '#fecaca',
  },
  {
    id: 'flame_brawler',
    name: 'Hỏa Quyền Chiến Binh',
    title: 'Xích Viêm Đại Quyền',
    primaryColor: '#f97316',
    secondaryColor: '#facc15',
    accentColor: '#7c2d12',
    glowColor: '#fef08a',
  },
  {
    id: 'steel_vanguard',
    name: 'Đại Kiếm Thiết Giáp',
    title: 'Bát Liên Trảm Kích',
    primaryColor: '#e2e8f0',
    secondaryColor: '#60a5fa',
    accentColor: '#475569',
    glowColor: '#ffffff',
  },
  {
    id: 'lunar_samurai',
    name: 'Song Đao Bạch Quang',
    title: 'Ánh Trăng Cực Quang',
    primaryColor: '#22d3ee',
    secondaryColor: '#f8fafc',
    accentColor: '#164e63',
    glowColor: '#a5f3fc',
  },
  {
    id: 'solar_flux',
    name: 'Chiến Binh Nguyên Tố',
    title: 'Ngũ Hành Hắc Kim',
    primaryColor: '#f59e0b',
    secondaryColor: '#a855f7',
    accentColor: '#3b0764',
    glowColor: '#fde68a',
  },
  {
    id: 'emerald_saber',
    name: 'Hồng Giáp Quang Kiếm',
    title: 'Lục Quang Đoạn Nhạc',
    primaryColor: '#22c55e',
    secondaryColor: '#f43f5e',
    accentColor: '#14532d',
    glowColor: '#bbf7d0',
  },
  {
    id: 'thunder_ronin',
    name: 'Lôi Thần Lãng Khách',
    title: 'Thiên Lôi Phán Quyết',
    primaryColor: '#facc15',
    secondaryColor: '#6366f1',
    accentColor: '#312e81',
    glowColor: '#fef9c3',
  },
  {
    id: 'void_reaper',
    name: 'Hư Không Tử Thần',
    title: 'Hắc Động Diệt Thế',
    primaryColor: '#a855f7',
    secondaryColor: '#0f0a1e',
    accentColor: '#3b0764',
    glowColor: '#e9d5ff',
  },
  {
    id: 'aurora_valkyrie',
    name: 'Nữ Thần Cực Quang',
    title: 'Thánh Thương Ragnarok',
    primaryColor: '#f472b6',
    secondaryColor: '#5eead4',
    accentColor: '#831843',
    glowColor: '#fdf2f8',
  },
  {
    id: 'spiral_ninja',
    name: 'Nhẫn Giả Phong Xoáy',
    title: 'Ảnh Phân Thân Loạn Vũ',
    primaryColor: '#f97316',
    secondaryColor: '#3b82f6',
    accentColor: '#1e3a8a',
    glowColor: '#fed7aa',
  },
  {
    id: 'ki_master',
    name: 'Võ Thần Khí Công',
    title: 'Thiên Ba Khí Công Pháo',
    primaryColor: '#fbbf24',
    secondaryColor: '#38bdf8',
    accentColor: '#c2410c',
    glowColor: '#fef9c3',
  },
  {
    id: 'water_breather',
    name: 'Thủy Kiếm Hô Hấp',
    title: 'Lưu Thủy Long Vũ',
    primaryColor: '#3b82f6',
    secondaryColor: '#22c55e',
    accentColor: '#14532d',
    glowColor: '#bfdbfe',
  },
  {
    id: 'three_sword',
    name: 'Tam Kiếm Lãng Khách',
    title: 'Cửu Kiếm A Tu La',
    primaryColor: '#4ade80',
    secondaryColor: '#e2e8f0',
    accentColor: '#14532d',
    glowColor: '#dcfce7',
  },
  {
    id: 'sky_scout',
    name: 'Trinh Sát Phi Kiếm',
    title: 'Bão Kiếm Cơ Động',
    primaryColor: '#94a3b8',
    secondaryColor: '#15803d',
    accentColor: '#3f2a1d',
    glowColor: '#f1f5f9',
  },
  {
    id: 'infinity_sorcerer',
    name: 'Chú Thuật Sư Vô Hạn',
    title: 'Lãnh Địa Hư Không',
    primaryColor: '#818cf8',
    secondaryColor: '#ef4444',
    accentColor: '#1e1b4b',
    glowColor: '#e0e7ff',
  },
  {
    id: 'steel_alchemist',
    name: 'Giả Kim Thiết Thủ',
    title: 'Trận Đồ Luyện Thành',
    primaryColor: '#dc2626',
    secondaryColor: '#fbbf24',
    accentColor: '#450a0a',
    glowColor: '#fef3c7',
  },
  {
    id: 'moon_sailor',
    name: 'Thủy Thủ Nguyệt Quang',
    title: 'Nguyệt Quang Thánh Vũ',
    primaryColor: '#ec4899',
    secondaryColor: '#facc15',
    accentColor: '#1d4ed8',
    glowColor: '#fce7f3',
  },
  {
    id: 'flame_pillar',
    name: 'Viêm Trụ Kiếm Sĩ',
    title: 'Luyện Ngục Hỏa Hổ',
    primaryColor: '#f97316',
    secondaryColor: '#fde047',
    accentColor: '#9a3412',
    glowColor: '#ffedd5',
  },
  {
    id: 'godspeed_kid',
    name: 'Thiếu Niên Thần Tốc',
    title: 'Lôi Chưởng Thần Tốc',
    primaryColor: '#60a5fa',
    secondaryColor: '#e0f2fe',
    accentColor: '#1e3a8a',
    glowColor: '#dbeafe',
  },
  {
    id: 'storm_avenger',
    name: 'Ưng Nhãn Phục Thù',
    title: 'Thiên Lôi Kỳ Lân',
    primaryColor: '#6366f1',
    secondaryColor: '#dc2626',
    accentColor: '#1e1b4b',
    glowColor: '#c7d2fe',
  },
  {
    id: 'caped_puncher',
    name: 'Quyền Vương Áo Choàng',
    title: 'Nghiêm Túc Nhất Quyền',
    primaryColor: '#facc15',
    secondaryColor: '#dc2626',
    accentColor: '#78350f',
    glowColor: '#fefce8',
  },
  {
    id: 'frost_flame',
    name: 'Băng Hỏa Song Thể',
    title: 'Băng Hỏa Đại Bạo Phá',
    primaryColor: '#67e8f9',
    secondaryColor: '#ef4444',
    accentColor: '#1e3a8a',
    glowColor: '#ecfeff',
  },
  {
    id: 'pegasus_knight',
    name: 'Thiên Mã Thánh Đấu Sĩ',
    title: 'Thiên Mã Lưu Tinh Quyền',
    primaryColor: '#e2e8f0',
    secondaryColor: '#dc2626',
    accentColor: '#1e3a8a',
    glowColor: '#f8fafc',
  },
];

const WARRIOR_MAP: Record<WarriorArchetypeId, WarriorDef> = Object.fromEntries(
  WARRIOR_ROSTER.map((w) => [w.id, w])
) as Record<WarriorArchetypeId, WarriorDef>;

/** One warrior per form: index = HeroForm (base, streak 5, 10, 15, 20). */
export type MatchWarriors = readonly [
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
];

export const DEFAULT_MATCH_WARRIORS: MatchWarriors = [
  'steel_vanguard', 'azure_blade', 'flame_brawler', 'crimson_moon', 'thunder_ronin',
];

/** Form 4 (streak 20) is always one of the legendary warriors. */
export const LEGENDARY_WARRIORS: readonly WarriorArchetypeId[] = [
  'thunder_ronin', 'void_reaper', 'aurora_valkyrie', 'ki_master', 'infinity_sorcerer', 'caped_puncher',
];

export function getWarriorDef(id?: WarriorArchetypeId | null): WarriorDef {
  if (!id || !(id in WARRIOR_MAP)) return WARRIOR_ROSTER[0];
  return WARRIOR_MAP[id];
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Shuffles, then moves the warriors seen recently to the back so the front of the list is fresh. */
function freshFirst(ids: readonly WarriorArchetypeId[], rng: () => number, recent: readonly WarriorArchetypeId[]): WarriorArchetypeId[] {
  const seen = new Set(recent);
  const mixed = shuffled(ids, rng);
  return [...mixed.filter((id) => !seen.has(id)), ...mixed.filter((id) => seen.has(id))];
}

/**
 * Picks the five warriors of a match. `recent` lists warriors shown in earlier matches (newest first):
 * they are used only after every other warrior, so back-to-back matches cycle through the whole roster.
 */
export function rollMatchWarriors(
  rng: () => number = Math.random,
  recent: readonly WarriorArchetypeId[] = [],
): MatchWarriors {
  const legend = freshFirst(LEGENDARY_WARRIORS, rng, recent)[0];
  // Forms 0-3 only use the regular warriors so the legendary at streak 20 always feels like a step up.
  const ids = freshFirst(WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id)), rng, recent);
  return [ids[0], ids[1], ids[2], ids[3], legend];
}

/**
 * Re-rolls the warrior a form will use, right when the streak reaches it, so the player can never
 * predict who appears next: forms 1-3 draw from the regular warriors, form 4 from the legendaries,
 * never repeating the warrior on screen nor the one this form used last time.
 */
export function rerollWarriorForForm(
  current: MatchWarriors,
  form: HeroForm,
  rng: () => number = Math.random,
): MatchWarriors {
  if (form <= 0) return current;
  const pool = form === 4
    ? LEGENDARY_WARRIORS
    : WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id));
  const banned = new Set<WarriorArchetypeId>([current[form - 1], current[form]]);
  // Also avoid warriors the lower forms already showed this streak.
  for (let i = 0; i < form; i++) banned.add(current[i]);
  let candidates = pool.filter((id) => !banned.has(id));
  if (candidates.length === 0) candidates = pool.filter((id) => id !== current[form - 1]);
  if (candidates.length === 0) return current;
  const pick = candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))];
  const next = [...current] as WarriorArchetypeId[];
  next[form] = pick;
  return next as unknown as MatchWarriors;
}

export interface HeroTransformState {
  form: HeroForm;
  streak: number;
  hitsInForm: number;
}

/** Correct-answer streaks that switch the hero to the next warrior: 5 -> Form 1, 10 -> 2, 15 -> 3, 20 -> 4. */
export const HERO_FORM_MILESTONES = [5, 10, 15, 20] as const;

export const INITIAL_HERO_TRANSFORM_STATE: HeroTransformState = {
  form: 0,
  streak: 0,
  hitsInForm: 0,
};

function formForStreak(streak: number): HeroForm {
  return HERO_FORM_MILESTONES.filter((m) => streak >= m).length as HeroForm;
}

export function advanceHeroTransform(
  state: HeroTransformState,
  isCorrect: boolean,
  totalWords: number
): HeroTransformState {
  if (!Number.isFinite(totalWords) || totalWords <= 0) {
    return { form: 0, streak: 0, hitsInForm: 0 };
  }

  if (!isCorrect) {
    // Drop exactly one warrior; keep the charge at that warrior's milestone so the next one is 5 away.
    const form = Math.max(0, state.form - 1) as HeroForm;
    return { form, streak: form === 0 ? 0 : HERO_FORM_MILESTONES[form - 1], hitsInForm: 0 };
  }

  const streak = state.streak + 1;
  const form = Math.max(state.form, formForStreak(streak)) as HeroForm;
  return { form, streak, hitsInForm: form === state.form ? state.hitsInForm + 1 : 0 };
}

export type HeroSkillId =
  | 'slash'
  | 'palmStrike'
  | 'cyberThrust'
  | 'rapidBarrage'
  | 'dragonTail'
  | 'dragonImpact'
  | 'cosmicNova'
  | 'xCrossFinish'
  | 'dualCrescent'
  | 'starFlurry'
  | 'blazingFist'
  | 'titanSmash'
  | 'crescentWave'
  | 'octaTempest'
  | 'lunarCrossSlash'
  | 'triadSaber'
  | 'gigaBuster'
  | 'thunderRain'
  | 'meteorStorm';

export type MotionArchetype = 'slash' | 'thrust' | 'barrage' | 'smash' | 'wave';

export type UltiId =
  | 'tideBreaker'
  | 'moonEclipse'
  | 'infernoRush'
  | 'ironTempest'
  | 'lunarDawn'
  | 'elementalConvergence'
  | 'verdantRupture'
  | 'stormJudgement'
  | 'voidSingularity'
  | 'valkyrieRagnarok'
  | 'spiralShuriken'
  | 'heavenWave'
  | 'waterDragon'
  | 'asuraNineBlades'
  | 'bladeStorm'
  | 'infiniteVoid'
  | 'transmutationCircle'
  | 'moonHealing'
  | 'purgatoryBlaze'
  | 'divineThunderbolt'
  | 'skyKirin'
  | 'oneSeriousPunch'
  | 'glacialInferno'
  | 'constellationComet';

/** One beat of a melee combo; the chibi rig and VFX both key off the move. */
export type HeroMove =
  | 'slashDown'
  | 'slashUp'
  | 'slashFlat'
  | 'thrust'
  | 'uppercut'
  | 'spinSlash'
  | 'diveSlam'
  | 'roundKick'
  | 'rushJab'
  /** Rising cleave that throws the boss higher than an uppercut; the hero jumps with it. */
  | 'launcher'
  /** Leap + ground slam: an energy pillar erupts under the boss and bounces it into the air. */
  | 'quakeStomp'
  /** Air-only zig-zag flurry around the juggled boss. */
  | 'aerialRave'
  /** Iaido: dash straight through the boss, sheathe, then the delayed cuts burst. */
  | 'phantomDash'
  /** Corkscrew drill charge, many small hits that push the boss back. */
  | 'drillSpin'
  /** Air-only axe kick that spikes the boss into the floor (ground bounce). */
  | 'heelDrop'
  // ---- Exclusive moves: each belongs to exactly one warrior's kit.
  /** spiral_ninja: shadow clones pile onto the boss. */
  | 'cloneRush'
  /** spiral_ninja: grinding wind orb pushed into the boss, then it launches. */
  | 'spiralOrb'
  /** ki_master: two-palm charged energy beam. */
  | 'kiBeam'
  /** water_breather: flowing water-ribbon sword dance. */
  | 'flowingDance'
  /** three_sword: rising three-blade tornado (launch). */
  | 'tripleTornado'
  /** sky_scout: grapple onto the boss and spin around it, blades out. */
  | 'grappleSpin'
  /** infinity_sorcerer: red + blue orbs fuse into a violet sphere. */
  | 'hollowOrb'
  /** steel_alchemist: clap, palms to the floor, stone spears erupt (launch). */
  | 'earthSpikes'
  /** moon_sailor: thrown glowing tiara disc that returns. */
  | 'tiaraDisc'
  /** flame_pillar: rising cut that roars into a flame tiger (launch). */
  | 'flameTiger'
  /** godspeed_kid: lightning blinks around the boss, striking from every side. */
  | 'godspeedBlink'
  /** storm_avenger: lightning-wrapped hand driven through the boss on a dash. */
  | 'chidoriLance'
  /** caped_puncher: one plain, absurdly strong punch (launch). */
  | 'seriousPunch'
  /** frost_flame: ice stamp that raises a glacier under the boss (launch). */
  | 'glacierWall'
  /** pegasus_knight: a rain of meteor punches. */
  | 'meteorFist'
  | 'finisher';

/** Weapon family per warrior: decides which moves the combo can draw. */
export type WeaponKind =
  | 'sword'
  | 'twin'
  | 'cleaver'
  | 'fist'
  | 'greatsword'
  | 'katana'
  | 'buster'
  | 'zsaber'
  | 'nodachi'
  | 'scythe'
  | 'lance'
  | 'kunai'
  | 'ki'
  | 'nichirin'
  | 'triple'
  | 'odm'
  | 'seal'
  | 'automail'
  | 'wand'
  | 'flamekatana'
  | 'claw'
  | 'chokuto'
  | 'glove'
  | 'frostfire'
  | 'starfist';

/** Weapons that fight bare-handed (punches, palms, hand signs). */
export function isHandWeapon(w: WeaponKind): boolean {
  return w === 'fist' || w === 'ki' || w === 'seal' || w === 'claw' || w === 'glove' || w === 'frostfire' || w === 'starfist';
}

export const WARRIOR_WEAPON: Record<WarriorArchetypeId, WeaponKind> = {
  azure_blade: 'twin',
  crimson_moon: 'cleaver',
  flame_brawler: 'fist',
  steel_vanguard: 'greatsword',
  lunar_samurai: 'katana',
  solar_flux: 'buster',
  emerald_saber: 'zsaber',
  thunder_ronin: 'nodachi',
  void_reaper: 'scythe',
  aurora_valkyrie: 'lance',
  spiral_ninja: 'kunai',
  ki_master: 'ki',
  water_breather: 'nichirin',
  three_sword: 'triple',
  sky_scout: 'odm',
  infinity_sorcerer: 'seal',
  steel_alchemist: 'automail',
  moon_sailor: 'wand',
  flame_pillar: 'flamekatana',
  godspeed_kid: 'claw',
  storm_avenger: 'chokuto',
  caped_puncher: 'glove',
  frost_flame: 'frostfire',
  pegasus_knight: 'starfist',
};

export interface ComboBeat {
  move: HeroMove;
  hits: number;
  /** Hero (and the juggled boss) start this beat airborne. */
  air: boolean;
}

export interface ComboScript {
  beats: readonly ComboBeat[];
  totalHits: number;
}

export interface HeroSkillSpec {
  id: HeroSkillId;
  motion: MotionArchetype;
  ultiId?: UltiId;
  hitCount: number;
  paletteTier: HeroForm;
  isUlti: boolean;
  colors: readonly [string, string, string];
  warriorId?: WarriorArchetypeId;
  combo: ComboScript;
  /**
   * Farewell ultimate: the outgoing warrior (form/warrior above) unleashes its ultimate on the answer that
   * reaches a streak milestone; the scene only swaps in the next warrior once this exchange has finished.
   */
  promotion?: boolean;
}

export type BossSkillId =
  | 'soulReap'
  | 'azurePhantomBolt'
  | 'necroticNova'
  | 'magmaClaw'
  | 'infernoManeRoar'
  | 'volcanicEruption'
  | 'shieldRam'
  | 'runeGauntletSmash'
  | 'crimsonOverdrive';

export type CombatActorPose =
  | 'idle'
  | 'dash'
  | 'windup'
  | 'attack'
  | 'hit'
  | 'stunned'
  | 'defeated';

export type MeleeBeat = 'idle' | 'approach' | 'strike' | 'hitstop' | 'retreat';

export interface CombatSnapshot {
  beat: MeleeBeat;
  heroX: number;
  bossX: number;
  heroYOffset: number;
  bossYOffset: number;
  heroPose: CombatActorPose;
  bossPose: CombatActorPose;
  shakePx: number;
  /** Combo beat the hero is performing (null outside the strike window). */
  heroMove: HeroMove | null;
  /** 0..1 inside the current beat, with hit-stop freezes already applied. */
  heroMoveT: number;
  /** Backflip back to the start line after the combo, 0..1 (0 when not flipping). */
  heroFlip: number;
  /** Index of the beat in the combo, -1 outside the strike window. */
  beatIndex: number;
  /** Hits landed so far in this exchange. */
  hitIndex: number;
  /** 1 on the frame a hit lands, decays to 0 during its hit-stop. */
  hitPulse: number;
}

export interface BattlePauseState {
  startTimeMs: number;
  pausedAtMs: number | null;
  totalPausedMs: number;
}

export type SealStatus = 'pending' | 'broken' | 'restored' | 'missed';

export const STAGE_CLEAR_PAUSE_MS = 900;
export const OVERCLOCK_WINDOW_MS = 3500;
export const MELEE_DURATION_NORMAL_MS = 1500;
export const MELEE_DURATION_KEYBOARD_MS = 1100;
export const MELEE_DURATION_ULTIMATE_MS = 2600;

/** Extra time per combo beat above the base 3, so 6-7 beat legendary combos are not rushed. */
export function meleeDurationMs(params: {
  isUlti: boolean;
  keyboardOpen: boolean;
  beats: number;
}): number {
  const extra = Math.max(0, params.beats - 3) * 110;
  if (params.isUlti) return MELEE_DURATION_ULTIMATE_MS + Math.max(0, params.beats - 6) * 120;
  return (params.keyboardOpen ? MELEE_DURATION_KEYBOARD_MS : MELEE_DURATION_NORMAL_MS) + extra;
}

export const HERO_SKILL_MOTION: Record<HeroSkillId, MotionArchetype> = {
  slash: 'slash',
  dualCrescent: 'slash',
  lunarCrossSlash: 'slash',
  xCrossFinish: 'slash',
  triadSaber: 'slash',
  cyberThrust: 'thrust',
  palmStrike: 'thrust',
  dragonTail: 'thrust',
  rapidBarrage: 'barrage',
  octaTempest: 'barrage',
  starFlurry: 'barrage',
  blazingFist: 'smash',
  dragonImpact: 'smash',
  titanSmash: 'smash',
  cosmicNova: 'wave',
  crescentWave: 'wave',
  gigaBuster: 'barrage',
  thunderRain: 'wave',
  meteorStorm: 'smash',
};

export const WARRIOR_ULTI: Record<WarriorArchetypeId, UltiId> = {
  azure_blade: 'tideBreaker',
  crimson_moon: 'moonEclipse',
  flame_brawler: 'infernoRush',
  steel_vanguard: 'ironTempest',
  lunar_samurai: 'lunarDawn',
  solar_flux: 'elementalConvergence',
  emerald_saber: 'verdantRupture',
  thunder_ronin: 'stormJudgement',
  void_reaper: 'voidSingularity',
  aurora_valkyrie: 'valkyrieRagnarok',
  spiral_ninja: 'spiralShuriken',
  ki_master: 'heavenWave',
  water_breather: 'waterDragon',
  three_sword: 'asuraNineBlades',
  sky_scout: 'bladeStorm',
  infinity_sorcerer: 'infiniteVoid',
  steel_alchemist: 'transmutationCircle',
  moon_sailor: 'moonHealing',
  flame_pillar: 'purgatoryBlaze',
  godspeed_kid: 'divineThunderbolt',
  storm_avenger: 'skyKirin',
  caped_puncher: 'oneSeriousPunch',
  frost_flame: 'glacialInferno',
  pegasus_knight: 'constellationComet',
};

const HERO_SKILL_POOLS: Record<HeroForm, readonly HeroSkillId[]> = {
  0: ['slash', 'palmStrike', 'octaTempest', 'dualCrescent'],
  1: ['cyberThrust', 'rapidBarrage', 'dualCrescent', 'lunarCrossSlash'],
  2: ['dragonTail', 'dragonImpact', 'blazingFist', 'triadSaber'],
  3: ['cosmicNova', 'crescentWave', 'starFlurry', 'titanSmash', 'xCrossFinish'],
  4: ['gigaBuster', 'thunderRain', 'meteorStorm', 'cosmicNova', 'crescentWave'],
};

const HERO_STAGE_CLEAR_SKILLS: Record<HeroForm, HeroSkillId> = {
  0: 'xCrossFinish',
  1: 'starFlurry',
  2: 'blazingFist',
  3: 'crescentWave',
  4: 'meteorStorm',
};

const BOSS_SKILL_MAP: Record<BossArchetypeId, readonly BossSkillId[]> = {
  spectral_lich: ['soulReap', 'azurePhantomBolt', 'necroticNova'],
  magma_demon: ['magmaClaw', 'infernoManeRoar', 'volcanicEruption'],
  crimson_juggernaut: ['shieldRam', 'runeGauntletSmash', 'crimsonOverdrive'],
};

const BOSS_SKILL_ORDER: readonly BossArchetypeId[] = [
  'spectral_lich',
  'magma_demon',
  'crimson_juggernaut',
];

const RANGED_BOSS_SKILLS: ReadonlySet<BossSkillId> = new Set<BossSkillId>([
  'azurePhantomBolt',
  'necroticNova',
  'infernoManeRoar',
  'crimsonOverdrive',
]);

function normalizeIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.abs(Math.trunc(index));
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function easeOutCubic(t: number): number {
  const clamped = clamp01(t);
  return 1 - (1 - clamped) ** 3;
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function computeHeroForm(streak: number, totalWords: number): HeroForm {
  if (!Number.isFinite(totalWords) || totalWords <= 0 || !Number.isFinite(streak) || streak <= 0) {
    return 0;
  }
  return formForStreak(streak);
}

export function getUnlockedHeroSkills(form: HeroForm): readonly HeroSkillId[] {
  return HERO_SKILL_POOLS[form];
}

export function selectHeroSkill(
  form: HeroForm,
  attackIndex: number,
  opts?: {
    isStageClear?: boolean;
    isOverclock?: boolean;
    isFinalBoss?: boolean;
    /** Previous non-ulti skills, newest last: the pick avoids repeating the last 2. */
    recent?: readonly HeroSkillId[];
  },
): HeroSkillId {
  if (opts?.isFinalBoss && opts?.isStageClear) {
    return form === 4 ? 'meteorStorm' : form === 3 ? 'crescentWave' : 'xCrossFinish';
  }
  if (opts?.isStageClear) {
    return HERO_STAGE_CLEAR_SKILLS[form];
  }
  const normalized = normalizeIndex(attackIndex);
  const pool = getUnlockedHeroSkills(form);
  const banned = new Set((opts?.recent ?? []).slice(-2));
  const start = opts?.isOverclock && form >= 1 && normalized % 2 === 0 ? 0 : normalized;
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(start + i) % pool.length];
    if (!banned.has(candidate)) return candidate;
  }
  return pool[start % pool.length];
}

export function buildHeroSkillSpec(params: {
  form: HeroForm;
  skillId: HeroSkillId;
  streak: number;
  warriorId?: WarriorArchetypeId;
  isStageClear?: boolean;
  /** Varies the combo route; defaults to a hash of skill + streak. */
  seed?: number;
}): HeroSkillSpec {
  const { form, skillId, streak, warriorId, isStageClear = false } = params;
  const safeStreak = Number.isFinite(streak) ? Math.max(0, Math.trunc(streak)) : 0;
  const isUlti = Boolean(isStageClear || form === 4);
  const combo = buildComboScript({
    form,
    skillId,
    warriorId,
    isStageClear,
    seed: params.seed ?? (hashString(skillId) ^ Math.imul(safeStreak + 1, 2654435761) ^ (form * 7919)),
  });
  const hitCount = combo.totalHits;

  const warrior = getWarriorDef(warriorId);
  const colors: readonly [string, string, string] = warriorId
    ? [warrior.primaryColor, warrior.secondaryColor, warrior.glowColor]
    : form >= 3
      ? ['#ef4444', '#a855f7', '#ffffff']
      : form === 2
        ? ['#f97316', '#facc15', '#fef08a']
        : form === 1
          ? ['#22d3ee', '#3b82f6', '#e0f2fe']
          : ['#38bdf8', '#fbbf24', '#ffffff'];

  return {
    id: skillId,
    motion: HERO_SKILL_MOTION[skillId],
    ultiId: isUlti && warriorId ? WARRIOR_ULTI[warriorId] : undefined,
    hitCount,
    paletteTier: form,
    isUlti,
    colors,
    warriorId,
    combo,
  };
}

/**
 * The answer that reaches a streak milestone: instead of the new warrior's normal attack, the outgoing
 * warrior fires its own ultimate (longest combo of its form + its signature ulti overlay) as a send-off.
 */
export function buildPromotionUltiSpec(params: {
  fromForm: HeroForm;
  fromWarriorId?: WarriorArchetypeId;
  streak: number;
  isFinalBoss?: boolean;
}): HeroSkillSpec {
  const skillId = selectHeroSkill(params.fromForm, 0, { isStageClear: true, isFinalBoss: params.isFinalBoss });
  const spec = buildHeroSkillSpec({
    form: params.fromForm,
    skillId,
    streak: params.streak,
    warriorId: params.fromWarriorId,
    isStageClear: true,
  });
  return {
    ...spec,
    isUlti: true,
    ultiId: params.fromWarriorId ? WARRIOR_ULTI[params.fromWarriorId] : spec.ultiId,
    promotion: true,
  };
}

/** How long the hero's exchange plays on screen (ultimates and farewell ultimates get the long timing). */
export function heroExchangeDurationMs(params: {
  combo: ComboScript;
  keyboardOpen: boolean;
  isUlti: boolean;
}): number {
  return meleeDurationMs({ isUlti: params.isUlti, keyboardOpen: params.keyboardOpen, beats: Math.round(comboWeight(params.combo)) });
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG so the same answer replays the same combo. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Hit-effect families. Every technique pairs a body move with one of these, and the (move, effect) pair is
 * never reused by another warrior, so no two characters ever throw the same attack.
 */
export type TechniqueFx =
  | 'tide'
  | 'bubble'
  | 'gale'
  | 'fang'
  | 'shadow'
  | 'crescent'
  | 'flame'
  | 'stone'
  | 'shock'
  | 'frost'
  | 'prism'
  | 'radiant'
  | 'leaf'
  | 'bolt'
  | 'void'
  | 'feather'
  | 'smoke'
  | 'chakra'
  | 'rune'
  | 'sparkle';

export interface TechniqueDef {
  move: HeroMove;
  /** Callout shown over the boss when the beat lands. */
  name: string;
  fx: TechniqueFx;
}

export interface WarriorKit {
  techniques: readonly TechniqueDef[];
  /** Effect the warrior's own finisher bursts with. */
  finisherFx: TechniqueFx;
}

const T = (move: HeroMove, name: string, fx: TechniqueFx): TechniqueDef => ({ move, name, fx });

/**
 * Each warrior's personal move list: 6 named techniques (always a launcher, a landing move and 2+ air moves so
 * the juggle routes work). Names and (move, effect) pairs are unique across the whole roster.
 */
export const WARRIOR_KITS: Record<WarriorArchetypeId, WarriorKit> = {
  azure_blade: {
    finisherFx: 'tide',
    techniques: [
      T('slashFlat', 'SONG LƯU TRẢM!', 'tide'),
      T('rushJab', 'BỌT NƯỚC LIÊN KÍCH!', 'bubble'),
      T('drillSpin', 'XOÁY LỐC LAM NGỌC!', 'tide'),
      T('launcher', 'THỦY LONG THĂNG!', 'tide'),
      T('aerialRave', 'HẢI TRIỀU LOẠN VŨ!', 'tide'),
      T('diveSlam', 'HẢI KHIẾU GIÁNG!', 'tide'),
    ],
  },
  crimson_moon: {
    finisherFx: 'fang',
    techniques: [
      T('slashDown', 'HUYẾT NGUYỆT TRẢM!', 'fang'),
      T('slashFlat', 'HƯ ẢNH HOÀNH TRẢM!', 'crescent'),
      T('spinSlash', 'HẮC LUÂN TOÀN!', 'shadow'),
      T('roundKick', 'MA ẢNH CƯỚC!', 'shadow'),
      T('uppercut', 'NGUYỆT THỰC THƯỢNG TRẢM!', 'fang'),
      T('heelDrop', 'HẮC THIÊN CƯỚC!', 'shadow'),
    ],
  },
  flame_brawler: {
    finisherFx: 'flame',
    techniques: [
      T('rushJab', 'HỎA QUYỀN LIÊN ĐẢ!', 'flame'),
      T('thrust', 'XÍCH VIÊM TRỰC QUYỀN!', 'flame'),
      T('roundKick', 'VIÊM LONG CƯỚC!', 'flame'),
      T('quakeStomp', 'HỎA SƠN ĐỊA CHẤN!', 'flame'),
      T('aerialRave', 'HỎA ĐIỂU LOẠN VŨ!', 'flame'),
      T('heelDrop', 'THIÊN HỎA CƯỚC!', 'flame'),
    ],
  },
  steel_vanguard: {
    finisherFx: 'stone',
    techniques: [
      T('slashDown', 'THIẾT SƠN TRẢM!', 'stone'),
      T('slashFlat', 'BÁT PHƯƠNG HOÀNH TRẢM!', 'shock'),
      T('thrust', 'THIẾT THƯƠNG ĐỘT!', 'shock'),
      T('spinSlash', 'CƯƠNG PHONG TOÀN!', 'shock'),
      T('quakeStomp', 'THIẾT GIÁP ĐỊA CHẤN!', 'stone'),
      T('diveSlam', 'ĐẠI KIẾM GIÁNG THIÊN!', 'stone'),
    ],
  },
  lunar_samurai: {
    finisherFx: 'crescent',
    techniques: [
      T('phantomDash', 'NGUYỆT ẢNH BẠT ĐAO!', 'crescent'),
      T('slashUp', 'THĂNG NGUYỆT TRẢM!', 'crescent'),
      T('slashFlat', 'BĂNG NGUYỆT HOÀNH!', 'frost'),
      T('launcher', 'BÁN NGUYỆT THĂNG LONG!', 'crescent'),
      T('aerialRave', 'TUYẾT NGUYỆT LOẠN VŨ!', 'frost'),
      T('diveSlam', 'VẪN NGUYỆT GIÁNG!', 'crescent'),
    ],
  },
  solar_flux: {
    finisherFx: 'prism',
    techniques: [
      T('thrust', 'NGŨ SẮC XẠ KÍCH!', 'prism'),
      T('rushJab', 'KIM QUANG LIÊN XẠ!', 'radiant'),
      T('drillSpin', 'LĂNG KÍNH TOÀN!', 'prism'),
      T('launcher', 'THÁI DƯƠNG THĂNG!', 'radiant'),
      T('aerialRave', 'THẤT SẮC KHÔNG VŨ!', 'prism'),
      T('heelDrop', 'NHẬT LUÂN CƯỚC!', 'radiant'),
    ],
  },
  emerald_saber: {
    finisherFx: 'leaf',
    techniques: [
      T('slashDown', 'LỤC QUANG ĐOẠN!', 'leaf'),
      T('slashUp', 'THĂNG DIỆP TRẢM!', 'leaf'),
      T('spinSlash', 'PHONG DIỆP TOÀN!', 'leaf'),
      T('launcher', 'LỤC LONG THĂNG!', 'leaf'),
      T('aerialRave', 'LỤC ẢNH LOẠN VŨ!', 'leaf'),
      T('diveSlam', 'ĐOẠN NHẠC GIÁNG!', 'leaf'),
    ],
  },
  thunder_ronin: {
    finisherFx: 'bolt',
    techniques: [
      T('phantomDash', 'LÔI QUANG BẠT ĐAO!', 'bolt'),
      T('slashFlat', 'THIÊN LÔI HOÀNH!', 'bolt'),
      T('slashDown', 'LÔI ĐÌNH TRẢM!', 'bolt'),
      T('spinSlash', 'LÔI LUÂN TOÀN!', 'bolt'),
      T('uppercut', 'LÔI LONG THƯỢNG!', 'bolt'),
      T('heelDrop', 'LÔI THẦN CƯỚC!', 'bolt'),
    ],
  },
  void_reaper: {
    finisherFx: 'void',
    techniques: [
      T('spinSlash', 'HƯ KHÔNG LUÂN!', 'void'),
      T('slashUp', 'TỬ THẦN THĂNG!', 'void'),
      T('drillSpin', 'HẮC ĐỘNG KHOAN!', 'void'),
      T('launcher', 'MINH PHỦ THĂNG!', 'void'),
      T('aerialRave', 'U LINH LOẠN VŨ!', 'void'),
      T('diveSlam', 'DIỆT THẾ GIÁNG!', 'void'),
    ],
  },
  aurora_valkyrie: {
    finisherFx: 'feather',
    techniques: [
      T('thrust', 'THÁNH THƯƠNG ĐỘT!', 'feather'),
      T('rushJab', 'THIÊN VŨ LIÊN THƯƠNG!', 'feather'),
      T('drillSpin', 'CỰC QUANG KHOAN!', 'feather'),
      T('spinSlash', 'VŨ DỰC TOÀN!', 'feather'),
      T('uppercut', 'THIÊN SỨ THƯỢNG KÍCH!', 'feather'),
      T('heelDrop', 'THẦN PHẠT GIÁNG!', 'feather'),
    ],
  },
  spiral_ninja: {
    finisherFx: 'chakra',
    techniques: [
      T('cloneRush', 'ẢNH PHÂN THÂN LOẠN ĐẢ!', 'smoke'),
      T('rushJab', 'KHỔ VÔ LIÊN KÍCH!', 'smoke'),
      T('slashUp', 'THĂNG PHONG KHỔ VÔ!', 'chakra'),
      T('spiralOrb', 'PHONG XOÁY CẦU!', 'chakra'),
      T('aerialRave', 'NHẪN PHONG LOẠN VŨ!', 'chakra'),
      T('heelDrop', 'TOÀN PHONG CƯỚC!', 'smoke'),
    ],
  },
  ki_master: {
    finisherFx: 'radiant',
    techniques: [
      T('kiBeam', 'KHÍ CÔNG BA!', 'radiant'),
      T('rushJab', 'BÁCH LIỆT QUYỀN!', 'shock'),
      T('roundKick', 'THẦN LONG CƯỚC!', 'shock'),
      T('uppercut', 'KIM CANG THĂNG LONG QUYỀN!', 'radiant'),
      T('aerialRave', 'THIÊN KHÔNG LIÊN ĐẢ!', 'radiant'),
      T('diveSlam', 'THIÊN GIÁNG QUYỀN!', 'shock'),
    ],
  },
  water_breather: {
    finisherFx: 'bubble',
    techniques: [
      T('flowingDance', 'LƯU LƯU VŨ!', 'tide'),
      T('slashFlat', 'THỦY DIỆN TRẢM!', 'bubble'),
      T('slashUp', 'THỦY XA!', 'tide'),
      T('phantomDash', 'TĨNH THỦY NHẤT THIỂM!', 'tide'),
      T('launcher', 'BỘC LƯU THĂNG!', 'bubble'),
      T('diveSlam', 'THÁC ĐỔ GIÁNG!', 'bubble'),
    ],
  },
  three_sword: {
    finisherFx: 'gale',
    techniques: [
      T('slashFlat', 'TAM ĐAO HOÀNH TRẢM!', 'gale'),
      T('thrust', 'TAM ĐAO ĐỘT KÍCH!', 'gale'),
      T('spinSlash', 'PHONG MA TOÀN!', 'gale'),
      T('tripleTornado', 'TAM KIẾM LONG QUYỂN!', 'gale'),
      T('aerialRave', 'LỤC ĐẠO KHÔNG TRẢM!', 'gale'),
      T('diveSlam', 'HỔ GIÁNG TAM ĐAO!', 'gale'),
    ],
  },
  sky_scout: {
    finisherFx: 'smoke',
    techniques: [
      T('grappleSpin', 'PHI CÂU TOÀN TRẢM!', 'feather'),
      T('slashFlat', 'SONG ĐAO PHI TRẢM!', 'feather'),
      T('slashUp', 'PHI DỰC THĂNG TRẢM!', 'feather'),
      T('launcher', 'CƠ ĐỘNG THĂNG KÍCH!', 'feather'),
      T('aerialRave', 'BÃO KIẾM KHÔNG TRUNG!', 'feather'),
      T('diveSlam', 'ĐOẠT MỆNH GIÁNG TRẢM!', 'feather'),
    ],
  },
  infinity_sorcerer: {
    finisherFx: 'rune',
    techniques: [
      T('hollowOrb', 'TỬ CẦU HƯ THỨC!', 'void'),
      T('thrust', 'XÍCH THỨC CHƯỞNG!', 'rune'),
      T('rushJab', 'LAM THỨC LIÊN CHƯỞNG!', 'rune'),
      T('uppercut', 'VÔ HẠN THƯỢNG CHƯỞNG!', 'void'),
      T('aerialRave', 'VÔ HẠN LOẠN VŨ!', 'rune'),
      T('heelDrop', 'HƯ KHÔNG GIÁNG CƯỚC!', 'rune'),
    ],
  },
  steel_alchemist: {
    finisherFx: 'stone',
    techniques: [
      T('earthSpikes', 'LUYỆN THÀNH THẠCH THƯƠNG!', 'stone'),
      T('slashDown', 'THIẾT THỦ TRẢM!', 'rune'),
      T('thrust', 'THIẾT THỦ ĐỘT!', 'stone'),
      T('roundKick', 'THẠCH CƯỚC!', 'stone'),
      T('spinSlash', 'TRẬN ĐỒ TOÀN!', 'rune'),
      T('diveSlam', 'GIẢ KIM GIÁNG!', 'rune'),
    ],
  },
  moon_sailor: {
    finisherFx: 'sparkle',
    techniques: [
      T('tiaraDisc', 'NGUYỆT MIỆN PHI LUÂN!', 'sparkle'),
      T('thrust', 'NGUYỆT TRƯỢNG XẠ!', 'sparkle'),
      T('slashUp', 'TINH QUANG THĂNG!', 'sparkle'),
      T('uppercut', 'ÁI TÂM THĂNG THIÊN!', 'sparkle'),
      T('aerialRave', 'TINH VÂN KHÔNG VŨ!', 'sparkle'),
      T('heelDrop', 'NGUYỆT QUANG GIÁNG CƯỚC!', 'sparkle'),
    ],
  },
  // Flame-breathing swordsman: numbered forms, every cut on fire.
  flame_pillar: {
    finisherFx: 'flame',
    techniques: [
      T('phantomDash', 'NHẤT THỨC: BẤT TRI HỎA!', 'flame'),
      T('slashUp', 'NHỊ THỨC: THĂNG VIÊM THIÊN!', 'flame'),
      T('slashDown', 'TAM THỨC: KHÍ VIÊM VẠN TƯỢNG!', 'flame'),
      T('spinSlash', 'TỨ THỨC: THỊNH VIÊM UYỂN TOÀN!', 'flame'),
      T('flameTiger', 'NGŨ THỨC: VIÊM HỔ!', 'flame'),
      T('diveSlam', 'CỬU THỨC: LUYỆN NGỤC!', 'flame'),
    ],
  },
  // Assassin kid: claw hands and lightning speed.
  godspeed_kid: {
    finisherFx: 'bolt',
    techniques: [
      T('godspeedBlink', 'THẦN TỐC: TẬT PHONG TẤN LÔI!', 'bolt'),
      T('rushJab', 'LÔI CHƯỞNG LIÊN KÍCH!', 'bolt'),
      T('thrust', 'THIẾT TRẢO ĐỘT TÂM!', 'bolt'),
      T('uppercut', 'LÔI QUANG THĂNG TRẢO!', 'shock'),
      T('roundKick', 'LÔI ẢNH CƯỚC!', 'bolt'),
      T('heelDrop', 'THIÊN LÔI GIÁNG CƯỚC!', 'shock'),
    ],
  },
  // Avenger with a straight blade, a red eye and lightning in the palm.
  storm_avenger: {
    finisherFx: 'shadow',
    techniques: [
      T('chidoriLance', 'THIÊN ĐIỂU LÔI THIỂM!', 'bolt'),
      T('slashFlat', 'ẢNH ĐAO HOÀNH TRẢM!', 'shadow'),
      T('slashUp', 'LÔI ĐAO THĂNG!', 'bolt'),
      T('launcher', 'SƯ TỬ LIÊN THĂNG!', 'shadow'),
      T('aerialRave', 'XÍCH NHÃN LOẠN VŨ!', 'shadow'),
      T('heelDrop', 'HẮC VIÊM GIÁNG CƯỚC!', 'void'),
    ],
  },
  // Bald hero in a cape: every move is "normal", which is the joke.
  caped_puncher: {
    finisherFx: 'shock',
    techniques: [
      T('seriousPunch', 'NGHIÊM TÚC NHẤT QUYỀN!', 'shock'),
      T('rushJab', 'LIÊN HOÀN QUYỀN BÌNH THƯỜNG!', 'gale'),
      T('thrust', 'NHẤT QUYỀN BÌNH THƯỜNG!', 'radiant'),
      T('roundKick', 'CƯỚC BÌNH THƯỜNG!', 'gale'),
      T('aerialRave', 'KHÔNG TRUNG LIÊN QUYỀN!', 'shock'),
      T('diveSlam', 'NGHIÊM TÚC GIÁNG QUYỀN!', 'radiant'),
    ],
  },
  // Half-cold half-hot: ice from one hand, fire from the other.
  frost_flame: {
    finisherFx: 'frost',
    techniques: [
      T('glacierWall', 'BĂNG SƠN TRÙNG LẬP!', 'frost'),
      T('thrust', 'HÀN BĂNG CHƯỞNG!', 'frost'),
      T('roundKick', 'BĂNG TINH CƯỚC!', 'frost'),
      T('uppercut', 'XÍCH VIÊM THĂNG CHƯỞNG!', 'flame'),
      T('spinSlash', 'BĂNG HỎA TOÀN VŨ!', 'frost'),
      T('heelDrop', 'BĂNG HÀ GIÁNG CƯỚC!', 'frost'),
    ],
  },
  // Armored star-knight: punches as fast as falling meteors.
  pegasus_knight: {
    finisherFx: 'sparkle',
    techniques: [
      T('meteorFist', 'THIÊN MÃ LƯU TINH QUYỀN!', 'sparkle'),
      T('rushJab', 'THẤT TINH LIÊN QUYỀN!', 'prism'),
      T('drillSpin', 'THIÊN MÃ TUỆ TINH!', 'sparkle'),
      T('uppercut', 'THIÊN MÃ THĂNG TOÀN!', 'gale'),
      T('roundKick', 'THIÊN MÃ DỰC CƯỚC!', 'feather'),
      T('heelDrop', 'THIÊN MÃ GIÁNG CƯỚC!', 'gale'),
    ],
  },
};

/** Generic route used only when no warrior is known (previews, fallbacks). */
const DEFAULT_MOVES: readonly HeroMove[] = ['slashDown', 'slashUp', 'thrust', 'slashFlat', 'launcher', 'aerialRave', 'diveSlam'];

export function getWarriorKit(warriorId?: WarriorArchetypeId | null): WarriorKit | null {
  return warriorId ? WARRIOR_KITS[warriorId] ?? null : null;
}

/** The named technique a warrior performs for a combo beat (null for the finisher or unknown warriors). */
export function getWarriorTechnique(warriorId: WarriorArchetypeId | null | undefined, move: HeroMove): TechniqueDef | null {
  return getWarriorKit(warriorId)?.techniques.find((t) => t.move === move) ?? null;
}

function warriorMovePool(warriorId?: WarriorArchetypeId): readonly HeroMove[] {
  const kit = getWarriorKit(warriorId);
  return kit ? kit.techniques.map((t) => t.move) : DEFAULT_MOVES;
}

const AIR_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>([
  'slashDown', 'slashUp', 'slashFlat', 'spinSlash', 'rushJab', 'thrust', 'aerialRave', 'flowingDance', 'grappleSpin', 'tiaraDisc',
  'godspeedBlink', 'meteorFist',
]);
/** Ground moves that throw the boss into the air. */
export const LAUNCH_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>([
  'uppercut', 'launcher', 'quakeStomp', 'spiralOrb', 'tripleTornado', 'earthSpikes',
  'flameTiger', 'seriousPunch', 'glacierWall',
]);
/** Moves that only exist in one warrior's kit. */
export const EXCLUSIVE_MOVES: readonly HeroMove[] = [
  'cloneRush', 'spiralOrb', 'kiBeam', 'flowingDance', 'tripleTornado', 'grappleSpin', 'hollowOrb', 'earthSpikes', 'tiaraDisc',
  'flameTiger', 'godspeedBlink', 'chidoriLance', 'seriousPunch', 'glacierWall', 'meteorFist',
];
/** Air moves that bring both fighters back down. */
export const LANDING_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>(['diveSlam', 'heelDrop']);
/** Moves that only make sense from the air. */
const AIR_ONLY_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>(['aerialRave', 'diveSlam', 'heelDrop']);

const OPENER_BY_MOTION: Record<MotionArchetype, HeroMove> = {
  slash: 'slashDown',
  thrust: 'thrust',
  barrage: 'rushJab',
  smash: 'uppercut',
  wave: 'spinSlash',
};

function movesHits(move: HeroMove, form: HeroForm): number {
  switch (move) {
    case 'rushJab': return form >= 3 ? 4 : 3;
    case 'aerialRave': return form >= 3 ? 5 : 4;
    case 'drillSpin': return form >= 3 ? 5 : 4;
    case 'phantomDash': return form >= 3 ? 4 : 3;
    case 'cloneRush': return form >= 3 ? 5 : 4;
    case 'kiBeam': return form >= 3 ? 4 : 3;
    case 'flowingDance': return form >= 3 ? 4 : 3;
    case 'grappleSpin': return form >= 3 ? 5 : 4;
    case 'godspeedBlink': return form >= 3 ? 5 : 4;
    case 'meteorFist': return form >= 3 ? 6 : 5;
    case 'chidoriLance': return form >= 3 ? 4 : 3;
    case 'flameTiger':
    case 'glacierWall':
      return 3;
    case 'seriousPunch':
    case 'spiralOrb':
    case 'tripleTornado':
      return 3;
    case 'hollowOrb':
    case 'earthSpikes':
    case 'tiaraDisc':
    case 'spinSlash':
    case 'roundKick':
    case 'launcher':
    case 'quakeStomp':
    case 'heelDrop':
      return 2;
    default:
      return 1;
  }
}

/** Relative time a beat gets inside the strike window. */
export function moveWeight(move: HeroMove): number {
  switch (move) {
    case 'finisher': return 1.8;
    case 'phantomDash': return 1.6;
    case 'aerialRave':
    case 'cloneRush':
    case 'kiBeam':
      return 1.5;
    case 'grappleSpin': return 1.4;
    case 'meteorFist':
    case 'godspeedBlink':
      return 1.45;
    case 'seriousPunch':
    case 'chidoriLance':
      return 1.35;
    case 'flameTiger':
    case 'glacierWall':
      return 1.3;
    case 'spiralOrb':
    case 'hollowOrb':
      return 1.35;
    case 'flowingDance':
    case 'tripleTornado':
    case 'earthSpikes':
      return 1.3;
    case 'tiaraDisc': return 1.2;
    case 'drillSpin': return 1.35;
    case 'quakeStomp': return 1.3;
    case 'rushJab': return 1.2;
    case 'launcher':
    case 'heelDrop':
      return 1.15;
    default:
      return 1;
  }
}

/** Sum of beat weights: drives how long the whole exchange lasts. */
export function comboWeight(combo: ComboScript): number {
  return combo.beats.reduce((sum, b) => sum + moveWeight(b.move), 0);
}

/** Showcase moves (launches, iaido, air rave, drill, heel drop) come up more often than plain cuts. */
const SHOWCASE_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>([
  'launcher', 'quakeStomp', 'aerialRave', 'phantomDash', 'drillSpin', 'heelDrop', ...EXCLUSIVE_MOVES,
]);

function pickWeighted(options: readonly HeroMove[], rng: () => number): HeroMove {
  const weights = options.map((m) => (SHOWCASE_MOVES.has(m) ? 2.4 : 1));
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < options.length; i++) {
    roll -= weights[i];
    if (roll < 0) return options[i];
  }
  return options[options.length - 1];
}

/**
 * Builds the melee route: 4 beats at the base form up to 8 for the legendary form (+1 on stage clear),
 * always closing with a finisher. A launch move (uppercut / launcher / quake stomp) throws the boss up for
 * 1-2 aerial beats, then a dive slam or heel drop (or an aerial finisher) brings both back down.
 * From form 1 on (and on stage clear), every combo launches the boss at least once.
 */
export function buildComboScript(params: {
  form: HeroForm;
  skillId: HeroSkillId;
  warriorId?: WarriorArchetypeId;
  isStageClear?: boolean;
  seed?: number;
}): ComboScript {
  const { form, skillId, warriorId, isStageClear = false } = params;
  const rng = mulberry32(params.seed ?? hashString(skillId));
  const pool = warriorMovePool(warriorId);
  const total = ([4, 5, 6, 7, 8][form] ?? 4) + (isStageClear ? 1 : 0);
  const wantsLaunch = form >= 1 || isStageClear;
  let launched = false;
  // The guaranteed launch lands on a random beat (never the first), leaving room for ground moves before it.
  const launchAt = 1 + Math.floor(rng() * Math.max(1, total - 3));
  // The skill's signature opener is likely, not certain, so combos do not always start the same way.
  const useOpener = rng() < 0.55;
  const opener = OPENER_BY_MOTION[HERO_SKILL_MOTION[skillId] ?? 'slash'];

  const beats: ComboBeat[] = [];
  let air = false;
  let airLeft = 0;
  let prev: HeroMove | null = null;
  for (let i = 0; i < total - 1; i++) {
    const remaining = total - 1 - i; // beats left before the finisher, this one included
    let move: HeroMove;
    if (air && airLeft <= 0) {
      const landings = pool.filter((m) => LANDING_MOVES.has(m) && m !== prev);
      move = landings.length > 0
        ? landings[Math.floor(rng() * landings.length) % landings.length]
        : pool.find((m) => LANDING_MOVES.has(m)) ?? 'diveSlam';
    } else {
      // Guarantee the boss gets thrown at least once from form 1 on.
      const forceLaunch = !air && wantsLaunch && !launched && i >= launchAt && remaining >= 2;
      const options = pool.filter((m) => {
        if (m === prev) return false;
        if (air) return AIR_MOVES.has(m);
        if (AIR_ONLY_MOVES.has(m)) return false; // only from the air
        if (LAUNCH_MOVES.has(m)) return remaining >= 2; // at least one air beat before the finisher
        return !forceLaunch;
      });
      const fallback = pool.find((m) => m !== prev && (air ? AIR_MOVES.has(m) : !AIR_ONLY_MOVES.has(m) && !LAUNCH_MOVES.has(m)))
        ?? (air ? 'slashDown' : 'slashFlat');
      move = i === 0 && useOpener && options.includes(opener)
        ? opener
        : options.length > 0
          ? pickWeighted(options, rng)
          : fallback;
    }

    beats.push({ move, hits: movesHits(move, form), air });
    prev = move;

    if (LAUNCH_MOVES.has(move)) {
      air = true;
      launched = true;
      // Air beats may run straight into an aerial finisher, or end early with a dive slam / heel drop.
      airLeft = Math.min(form >= 2 ? 2 : 1, Math.max(0, remaining - 1));
    } else if (LANDING_MOVES.has(move)) {
      air = false;
      airLeft = 0;
    } else if (air) {
      airLeft -= 1;
    }
  }

  const finisherHits = 2 + (form >= 3 ? 1 : 0) + (isStageClear ? 1 : 0);
  beats.push({ move: 'finisher', hits: finisherHits, air });
  return { beats, totalHits: beats.reduce((sum, b) => sum + b.hits, 0) };
}

export interface ComboTimelineBeat extends ComboBeat {
  start: number;
  end: number;
  /** Progress values (0..1 of the whole exchange) where each hit lands. */
  hitAt: readonly number[];
  /** Hits within the beat, as 0..1 of the beat in visual (frozen) time. */
  localHits: readonly number[];
  freeze: number;
}

export interface ComboTimeline {
  approachEnd: number;
  strikeEnd: number;
  beats: readonly ComboTimelineBeat[];
  hitAt: readonly number[];
}

const HIT_WINDOWS: Partial<Record<HeroMove, readonly [number, number]>> = {
  finisher: [0.5, 0.86],
  launcher: [0.34, 0.52],
  quakeStomp: [0.42, 0.6],
  heelDrop: [0.4, 0.62],
  aerialRave: [0.16, 0.86],
  drillSpin: [0.24, 0.84],
  cloneRush: [0.2, 0.86],
  spiralOrb: [0.4, 0.62],
  kiBeam: [0.42, 0.84],
  flowingDance: [0.22, 0.82],
  tripleTornado: [0.32, 0.6],
  grappleSpin: [0.26, 0.84],
  hollowOrb: [0.56, 0.74],
  earthSpikes: [0.42, 0.58],
  tiaraDisc: [0.36, 0.72],
  flameTiger: [0.34, 0.6],
  godspeedBlink: [0.18, 0.86],
  chidoriLance: [0.4, 0.78],
  seriousPunch: [0.5, 0.62],
  glacierWall: [0.36, 0.6],
  meteorFist: [0.22, 0.84],
  // The cuts burst only after the hero has passed through and sheathed.
  phantomDash: [0.56, 0.84],
};

function localHitTimes(move: HeroMove, hits: number): number[] {
  if (hits <= 1) return [move === 'finisher' ? 0.55 : 0.42];
  const [from, to] = HIT_WINDOWS[move] ?? [0.3, 0.82];
  return Array.from({ length: hits }, (_, i) => from + ((to - from) * i) / (hits - 1));
}

/** Lays the combo out on 0..1 progress; finisher beats get 1.8x the time of a normal beat. */
export function buildComboTimeline(combo: ComboScript, counter = false): ComboTimeline {
  const approachEnd = counter ? 0.2 : 0.14;
  const strikeEnd = 0.84;
  const weights = combo.beats.map((b) => moveWeight(b.move));
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;
  let cursor = approachEnd;
  const hitAt: number[] = [];
  const beats = combo.beats.map((beat, i) => {
    const len = ((strikeEnd - approachEnd) * weights[i]) / weightSum;
    const start = cursor;
    const end = cursor + len;
    cursor = end;
    const localHits = localHitTimes(beat.move, beat.hits);
    const freeze = Math.min(0.5 / Math.max(1, localHits.length), beat.move === 'finisher' ? 0.16 : 0.1);
    const scale = 1 - freeze * localHits.length;
    const beatHitAt = localHits.map((h, k) => start + (h * scale + k * freeze) * len);
    hitAt.push(...beatHitAt);
    return { ...beat, start, end, hitAt: beatHitAt, localHits, freeze };
  });
  return { approachEnd, strikeEnd, beats, hitAt };
}

/** Maps real beat time to visual time with a freeze-frame after every hit (fighting-game hit-stop). */
function hitStopTime(t: number, beat: ComboTimelineBeat): { vt: number; pulse: number; landed: number } {
  const n = beat.localHits.length;
  const fz = beat.freeze;
  const scale = 1 - fz * n;
  let landed = 0;
  for (let k = 0; k < n; k++) {
    const h = beat.localHits[k];
    const realStart = h * scale + k * fz;
    if (t < realStart) {
      return { vt: (k === 0 ? 0 : beat.localHits[k - 1]) + (t - ((k === 0 ? 0 : beat.localHits[k - 1] * scale + k * fz))) / scale, pulse: 0, landed };
    }
    landed = k + 1;
    if (t < realStart + fz) return { vt: h, pulse: 1 - (t - realStart) / fz, landed };
  }
  const last = beat.localHits[n - 1];
  return { vt: Math.min(1, last + (t - (last * scale + n * fz)) / scale), pulse: 0, landed };
}

export function selectBossSkill(
  boss: number | BossArchetypeId,
  bossAttackIndex: number
): BossSkillId {
  let bossId: BossArchetypeId;
  if (typeof boss === 'string') {
    bossId = boss in BOSS_SKILL_MAP ? boss : 'spectral_lich';
  } else {
    const safeBossIdx = Number.isFinite(boss)
      ? Math.max(0, Math.min(BOSS_SKILL_ORDER.length - 1, Math.trunc(boss)))
      : 0;
    bossId = BOSS_SKILL_ORDER[safeBossIdx];
  }
  const pool = BOSS_SKILL_MAP[bossId];
  const normalizedAttack = normalizeIndex(bossAttackIndex);
  return pool[normalizedAttack % pool.length];
}

export function isRangedBossSkill(skill: BossSkillId): boolean {
  return RANGED_BOSS_SKILLS.has(skill);
}

/** How the hero moves for a skill: Mega Man X style jump-slash, slam, buster shot or ground dash. */
export type HeroMotionProfile = 'ground' | 'jump' | 'slam' | 'buster';

export function heroMotionProfile(motion?: MotionArchetype): HeroMotionProfile {
  if (motion === 'slash' || motion === 'wave') return 'jump';
  if (motion === 'smash') return 'slam';
  if (motion === 'barrage') return 'buster';
  return 'ground';
}

/** Defender knockback: shoved fast, launched into the air, lands and slides back. k is 0..1 after impact. */
function knockback(k: number, push: number, lift: number): { dx: number; dy: number } {
  const t = clamp01(k);
  const dx = push * Math.sin(Math.PI * Math.sqrt(t));
  const air = t < 0.6 ? Math.sin((t / 0.6) * Math.PI) : 0.18 * Math.sin(((t - 0.6) / 0.4) * Math.PI);
  return { dx, dy: -lift * air };
}

function shake(p: number, amp: number): number {
  const t = (p - 0.48) / 0.18;
  const sign = Math.floor(t * 4) % 2 === 0 ? 1 : -1;
  return sign * amp * (1 - t * 0.5);
}

const NO_COMBO_FIELDS = { heroMove: null, heroMoveT: 0, heroFlip: 0, beatIndex: -1, hitIndex: 0, hitPulse: 0 } as const;

const DEFAULT_SKILL_FOR_MOTION: Record<MotionArchetype, HeroSkillId> = {
  slash: 'slash',
  thrust: 'cyberThrust',
  barrage: 'rapidBarrage',
  smash: 'titanSmash',
  wave: 'cosmicNova',
};

function seg(t: number, a: number, b: number): number {
  return b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a));
}

function easeInCubic(t: number): number {
  const c = clamp01(t);
  return c * c * c;
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - (-2 * c + 2) ** 2 / 2;
}

const HERO_AIR_Y = -0.28;
const BOSS_AIR_Y = -0.24;

/** Hero offset inside one beat, relative to the contact point. Every beat starts/ends on its air height. */
function heroBeatOffset(
  beat: ComboTimelineBeat,
  vt: number,
  profile: HeroMotionProfile,
  gap = 0.11,
): { dx: number; y: number } {
  const h = beat.localHits[0];
  const h2 = beat.localHits[beat.localHits.length - 1];
  const base = beat.air ? HERO_AIR_Y : 0;
  switch (beat.move) {
    case 'launcher': {
      // Crouch, then rise with the blade, overshooting before settling on the air line.
      const rise = seg(vt, h - 0.1, 1);
      return {
        dx: 0.015 * Math.sin(Math.PI * vt),
        y: HERO_AIR_Y * easeOutCubic(rise) - 0.1 * Math.sin(Math.PI * rise),
      };
    }
    case 'quakeStomp': {
      // Small hop, slam the floor, then leap after the bounced boss.
      if (vt < h) return { dx: 0.02 * seg(vt, 0, h), y: -0.14 * Math.sin(Math.PI * seg(vt, 0, h)) };
      return { dx: 0.02, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2 + 0.05, 1)) };
    }
    case 'aerialRave': {
      // Zig-zag above and below the boss, one pass per hit; starts and ends on the air line.
      const n = Math.max(1, beat.hits);
      return {
        dx: 0.025 * Math.sin(vt * Math.PI * n),
        y: base + 0.07 * Math.sin(vt * Math.PI * 2 * n),
      };
    }
    case 'phantomDash': {
      // Draw stance, flash THROUGH the boss, hold with the back turned, then dash back to contact.
      const through = gap * 2 + 0.05;
      if (vt < 0.22) return { dx: -0.03 * easeOutCubic(vt / 0.22), y: 0 };
      if (vt < 0.32) return { dx: lerp(-0.03, through, easeOutCubic(seg(vt, 0.22, 0.32))), y: 0 };
      if (vt < 0.86) return { dx: through, y: 0 };
      return { dx: lerp(through, 0, easeInOutQuad(seg(vt, 0.86, 1))), y: -0.06 * Math.sin(Math.PI * seg(vt, 0.86, 1)) };
    }
    case 'drillSpin': {
      // Pull back, corkscrew forward shaking with each drill hit, then recoil.
      const push = Math.sin(Math.PI * seg(vt, 0.12, 0.95));
      return { dx: -0.02 * Math.sin(Math.PI * seg(vt, 0, 0.12)) + 0.035 * push + 0.004 * Math.sin(vt * 60) * push, y: base };
    }
    case 'heelDrop': {
      // Flip above the juggled boss, axe-kick it, follow it down to the floor.
      const peak = HERO_AIR_Y - 0.12;
      if (vt < h - 0.1) return { dx: 0.01 * seg(vt, 0, h), y: lerp(base, peak, easeOutCubic(seg(vt, 0, h - 0.1))) };
      if (vt < h) return { dx: 0.015, y: lerp(peak, HERO_AIR_Y + 0.04, easeInCubic(seg(vt, h - 0.1, h))) };
      if (vt < h2) return { dx: 0.015, y: lerp(HERO_AIR_Y + 0.04, 0, easeInCubic(seg(vt, h, h2))) };
      return { dx: 0.015 * (1 - seg(vt, h2, 1)), y: 0 };
    }
    case 'cloneRush':
      // Hero holds the middle while the clones pile in; small jitter on every blow.
      return { dx: 0.01 * Math.sin(vt * Math.PI * beat.hits * 2), y: base - 0.03 * Math.abs(Math.sin(vt * Math.PI * beat.hits)) };
    case 'spiralOrb':
      // Pull back to grow the orb, then grind it into the boss and follow the launch up.
      if (vt < h2) return { dx: -0.03 * Math.sin(Math.PI * seg(vt, 0, h - 0.05)) + 0.03 * seg(vt, h - 0.1, h), y: 0 };
      return { dx: 0.03, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2, 1)) };
    case 'kiBeam': {
      // Hop back to charge, fire from range, close the distance again.
      const away = vt < 0.85 ? easeOutCubic(seg(vt, 0, 0.3)) : 1 - easeInOutQuad(seg(vt, 0.85, 1));
      return { dx: -0.07 * away, y: 0 };
    }
    case 'flowingDance':
      // Water flows: a gentle sine glide in and out of reach.
      return { dx: 0.03 * Math.sin(vt * Math.PI * 2), y: base - 0.05 * Math.sin(vt * Math.PI * 3) * Math.sin(Math.PI * vt) };
    case 'tripleTornado': {
      // Spin in place, then ride the tornado up with the boss.
      const rise = seg(vt, h - 0.05, 1);
      return { dx: 0, y: HERO_AIR_Y * easeOutCubic(rise) - 0.08 * Math.sin(Math.PI * rise) };
    }
    case 'grappleSpin':
      // Hook on, swing in an arc over the boss's head, land back on the contact line.
      return { dx: 0.05 * Math.sin(Math.PI * vt), y: base - 0.14 * Math.sin(Math.PI * vt) };
    case 'hollowOrb':
      // Plant the feet; a small recoil when the sphere fires.
      return { dx: -0.04 * Math.sin(Math.PI * seg(vt, 0, 0.5)) - 0.02 * Math.sin(Math.PI * seg(vt, h, 1)), y: 0 };
    case 'earthSpikes':
      // Clap, slap the floor, then leap after the speared boss.
      if (vt < h2) return { dx: -0.015 * Math.sin(Math.PI * seg(vt, 0, h)), y: 0 };
      return { dx: 0.01, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2 + 0.05, 1)) };
    case 'tiaraDisc':
      // Step back for the throw, then catch the returning disc.
      return { dx: -0.03 * Math.sin(Math.PI * vt), y: base - 0.03 * Math.sin(Math.PI * vt) };
    case 'flameTiger': {
      // Low draw, then ride the rising flame up with the boss.
      const rise = seg(vt, h - 0.08, 1);
      return { dx: 0.02 * Math.sin(Math.PI * vt), y: HERO_AIR_Y * easeOutCubic(rise) - 0.08 * Math.sin(Math.PI * rise) };
    }
    case 'godspeedBlink': {
      // Blinks: snap between front, above and behind the boss, one spot per hit, then settle.
      const n = Math.max(1, beat.hits);
      const k = Math.min(n - 1, Math.floor(vt * n));
      const spots = [[0.02, 0], [0.06, -0.12], [-0.02, -0.06], [0.08, -0.03]] as const;
      const [sx, sy] = spots[k % spots.length];
      const settle = seg(vt, 0.9, 1);
      return { dx: lerp(sx, 0, settle), y: lerp(base + sy, base, settle) };
    }
    case 'chidoriLance':
      // Charge low with the crackling hand, run it through the boss, ease back.
      if (vt < h - 0.04) return { dx: -0.04 * easeOutCubic(seg(vt, 0, h - 0.04)), y: 0 };
      return { dx: lerp(-0.04, 0.05, easeOutCubic(seg(vt, h - 0.04, h + 0.06))) * (1 - seg(vt, 0.85, 1)), y: 0 };
    case 'seriousPunch':
      // Wind back almost lazily, one step in, then hop after the flying boss.
      if (vt < h) return { dx: -0.03 * easeOutCubic(seg(vt, 0, h - 0.05)) + 0.05 * seg(vt, h - 0.05, h), y: 0 };
      return { dx: 0.02, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2 + 0.1, 1)) };
    case 'glacierWall':
      // Stamp the floor, then ride the glacier up.
      if (vt < h2) return { dx: -0.02 * Math.sin(Math.PI * seg(vt, 0, h)), y: 0 };
      return { dx: 0.01, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2, 1)) };
    case 'meteorFist':
      // Planted stance, shaking with the punch rain.
      return { dx: 0.008 * Math.sin(vt * Math.PI * beat.hits * 3), y: base - (beat.air ? 0.02 * Math.sin(vt * Math.PI) : 0) };
    case 'thrust':
      return {
        dx: -0.025 * Math.sin(Math.PI * seg(vt, 0, h - 0.08)) + 0.035 * Math.sin(Math.PI * seg(vt, h - 0.12, 1)),
        y: base,
      };
    case 'rushJab':
      return { dx: 0.012 * Math.sin(vt * Math.PI * beat.hits * 2), y: base - (beat.air ? 0.02 * Math.sin(vt * Math.PI) : 0) };
    case 'slashFlat':
      return { dx: 0.025 * Math.sin(Math.PI * seg(vt, h - 0.15, 1)), y: base };
    case 'slashDown':
      return { dx: 0.01 * Math.sin(Math.PI * vt), y: base - (beat.air ? 0.03 : 0.07) * Math.sin(Math.PI * seg(vt, 0, h + 0.15)) };
    case 'slashUp':
      return { dx: 0, y: base - 0.1 * Math.sin(Math.PI * seg(vt, h - 0.1, 1)) };
    case 'uppercut':
      return { dx: 0.01 * Math.sin(Math.PI * vt), y: HERO_AIR_Y * easeOutCubic(seg(vt, h - 0.08, 1)) };
    case 'spinSlash':
      return { dx: 0, y: base - 0.09 * Math.sin(Math.PI * vt) };
    case 'roundKick':
      return { dx: 0.01 * Math.sin(Math.PI * vt), y: base - 0.05 * Math.sin(Math.PI * vt) };
    case 'diveSlam': {
      const peak = beat.air ? HERO_AIR_Y - 0.05 : HERO_AIR_Y - 0.02;
      if (vt < h - 0.16) return { dx: -0.01 * Math.sin(Math.PI * seg(vt, 0, h)), y: lerp(base, peak, easeOutCubic(seg(vt, 0, h - 0.16))) };
      if (vt < h) return { dx: 0.02 * seg(vt, h - 0.16, h), y: lerp(peak, 0, easeInCubic(seg(vt, h - 0.16, h))) };
      return { dx: 0.02 * (1 - seg(vt, h, 1)), y: 0 };
    }
    case 'finisher': {
      if (profile === 'buster') {
        // Back-step out of the scrum, charge, fire the buster point blank.
        const back = -0.12 * easeOutCubic(seg(vt, 0, h - 0.2));
        return { dx: back + 0.02 * seg(vt, h, h + 0.1), y: lerp(base, 0, easeOutCubic(seg(vt, 0, h - 0.2))) };
      }
      if (profile === 'ground') {
        // Crouch, then a dash-through strike.
        const dx = vt < h ? -0.025 * easeOutCubic(seg(vt, 0, h - 0.1)) : lerp(-0.025, 0.05, easeOutCubic(seg(vt, h, h + 0.15)));
        return { dx, y: vt < h ? lerp(base, 0, seg(vt, 0, h - 0.2)) : 0 };
      }
      // jump / slam: rise above the boss, then cleave straight down onto it.
      const peak = profile === 'slam' ? -0.46 : -0.4;
      if (vt < h - 0.12) return { dx: -0.03 * easeOutCubic(seg(vt, 0, h - 0.12)), y: lerp(base, peak, easeOutCubic(seg(vt, 0, h - 0.12))) };
      if (vt < h) return { dx: lerp(-0.03, 0.03, seg(vt, h - 0.12, h)), y: lerp(peak, 0, easeInCubic(seg(vt, h - 0.12, h))) };
      return { dx: 0.03, y: 0 };
    }
  }
  return { dx: 0, y: base };
}

/** Boss height while being juggled: launched by an uppercut, floats during air beats, slammed by a dive. */
function bossBeatY(beat: ComboTimelineBeat, vt: number): number {
  const h = beat.localHits[0];
  const h2 = beat.localHits[beat.localHits.length - 1];
  if (beat.move === 'uppercut') return vt < h ? 0 : BOSS_AIR_Y * easeOutCubic(seg(vt, h, 1));
  if (LAUNCH_MOVES.has(beat.move)) {
    // Thrown well above the juggle line (big launch), then floats back down onto it.
    const from = beat.move === 'quakeStomp' || beat.move === 'spiralOrb' || beat.move === 'earthSpikes' || beat.move === 'glacierWall' ? h2 : h;
    if (vt < from) return 0;
    const k = seg(vt, from, 1);
    return BOSS_AIR_Y * easeOutCubic(k) - 0.16 * Math.sin(Math.PI * k);
  }
  if (beat.move === 'heelDrop') {
    if (vt < h) return BOSS_AIR_Y - 0.02 * Math.sin(vt * Math.PI * 2);
    if (vt < h2) return BOSS_AIR_Y * (1 - easeInCubic(seg(vt, h, h2)));
    const k = seg(vt, h2, 1);
    return -0.1 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (1 - k); // ground bounce
  }
  if (beat.move === 'aerialRave') {
    // Rattled by every pass.
    return BOSS_AIR_Y - 0.03 * Math.abs(Math.sin(vt * Math.PI * beat.hits));
  }
  if (beat.move === 'diveSlam' || (beat.move === 'finisher' && beat.air)) {
    if (!beat.air) return 0;
    if (vt < h) return BOSS_AIR_Y * (1 - easeInCubic(seg(vt, h - 0.2, h)));
    const k = seg(vt, h, 1);
    return -0.07 * Math.sin(Math.PI * Math.min(1, k * 2)) * (1 - k); // floor bounce
  }
  if (beat.air) return BOSS_AIR_Y - 0.025 * Math.sin(vt * Math.PI * 2);
  return 0;
}

export function computeCombatSnapshot(params: {
  progress: number;
  attacker: 'hero' | 'boss';
  isStageClear: boolean;
  isRangedBossSkill?: boolean;
  keyboardOpen?: boolean;
  reducedMotion?: boolean;
  /** Hero skill motion; decides the finisher: jump cleave / slam / buster / dash-through. */
  heroMotion?: MotionArchetype;
  /** Combo counter: the boss swings first, the hero dodges up and air-dashes in. */
  counter?: boolean;
  /** Ultimate: bigger launch and shake. */
  isUlti?: boolean;
  /** Melee route; defaults to a base-form combo for the hero motion. */
  combo?: ComboScript;
  /** Distance between hero and boss at contact, as a fraction of the arena width. */
  contactGap?: number;
}): CombatSnapshot {
  const {
    progress,
    attacker,
    isStageClear,
    isRangedBossSkill: ranged = false,
    keyboardOpen = false,
    reducedMotion = false,
    heroMotion,
    counter = false,
    isUlti = false,
  } = params;

  const p = clamp01(progress);
  const heroBaseX = keyboardOpen ? 0.20 : 0.22;
  const bossBaseX = keyboardOpen ? 0.80 : 0.78;
  const heroDefeatedEnd = isStageClear && attacker === 'hero';

  if (reducedMotion) {
    let beat: MeleeBeat = 'idle';
    let heroPose: CombatActorPose = 'idle';
    let bossPose: CombatActorPose = heroDefeatedEnd && p === 1 ? 'defeated' : 'idle';

    if (p > 0 && p < 0.28) {
      beat = 'approach';
    } else if (p >= 0.28 && p < 0.66) {
      beat = 'strike';
      if (attacker === 'hero') {
        heroPose = 'attack';
        if (p >= 0.48) {
          bossPose = isStageClear ? 'defeated' : 'hit';
        }
      } else {
        bossPose = 'attack';
        if (p >= 0.48) {
          heroPose = ranged ? 'stunned' : 'hit';
        }
      }
    } else if (p >= 0.66 && p < 1) {
      beat = 'retreat';
      if (heroDefeatedEnd) {
        bossPose = 'defeated';
      }
    }

    return {
      beat,
      heroX: heroBaseX,
      bossX: bossBaseX,
      heroYOffset: 0,
      bossYOffset: 0,
      heroPose,
      bossPose,
      shakePx: 0,
      ...NO_COMBO_FIELDS,
    };
  }

  if (p === 0 || p === 1) {
    return {
      beat: 'idle',
      heroX: heroBaseX,
      bossX: bossBaseX,
      heroYOffset: 0,
      bossYOffset: 0,
      heroPose: 'idle',
      bossPose: p === 1 && heroDefeatedEnd ? 'defeated' : 'idle',
      shakePx: 0,
      ...NO_COMBO_FIELDS,
    };
  }

  // The keyboard-open arena is only ~72px tall on phones: keep jumps inside it.
  const lift = keyboardOpen ? 0.4 : 1;

  if (attacker === 'hero') {
    const script = params.combo ?? buildComboScript({
      form: 0,
      skillId: DEFAULT_SKILL_FOR_MOTION[heroMotion ?? 'slash'],
      isStageClear,
    });
    const tl = buildComboTimeline(script, counter);
    const profile = heroMotionProfile(heroMotion);
    const gap = Math.min(0.22, Math.max(0.07, params.contactGap ?? 0.11));
    const big = isStageClear || isUlti;
    // Every landed hit shoves the boss a little; the hero keeps pressing forward with it.
    const shove = Math.min(0.05, tl.hitAt.reduce((sum, h) => sum + seg(p, h, h + 0.03), 0) * 0.006);
    const hitIndex = tl.hitAt.filter((h) => p >= h).length;

    let heroX = heroBaseX;
    let heroY = 0;
    let heroPose: CombatActorPose = 'idle';
    let bossX = bossBaseX + shove;
    let bossY = 0;
    let bossPose: CombatActorPose = hitIndex > 0 ? 'stunned' : 'idle';
    let shakePx = 0;
    let heroMove: HeroMove | null = null;
    let heroMoveT = 0;
    let heroFlip = 0;
    let beatIndex = -1;
    let hitPulse = 0;
    let beat: MeleeBeat;
    const contactX = bossBaseX + shove - gap;

    if (p < tl.approachEnd) {
      beat = 'approach';
      const a = p / tl.approachEnd;
      heroPose = 'dash';
      if (counter) {
        // Boss lunges first; hero back-flips clear, then air-dashes in (Mega Man X dodge).
        const lunge = Math.sin(clamp01(a / 0.7) * Math.PI);
        bossX = bossBaseX - 0.07 * lunge;
        bossPose = a < 0.7 ? 'attack' : 'idle';
        if (a < 0.5) {
          const t = easeOutCubic(a / 0.5);
          heroX = heroBaseX - 0.05 * t;
          heroY = -0.26 * t;
        } else {
          const t = easeOutCubic((a - 0.5) / 0.5);
          heroX = lerp(heroBaseX - 0.05, contactX, t);
          heroY = -0.26 * (1 - t);
        }
      } else {
        const t = easeInOutQuad(a);
        heroX = lerp(heroBaseX, contactX, t);
        heroY = -0.05 * Math.sin(t * Math.PI);
      }
    } else if (p < tl.strikeEnd) {
      beatIndex = tl.beats.findIndex((b) => p < b.end);
      if (beatIndex < 0) beatIndex = tl.beats.length - 1;
      const cur = tl.beats[beatIndex];
      const stop = hitStopTime((p - cur.start) / (cur.end - cur.start), cur);
      hitPulse = stop.pulse;
      heroMove = cur.move;
      heroMoveT = stop.vt;
      const off = heroBeatOffset(cur, stop.vt, profile, gap);
      heroX = contactX + off.dx;
      heroY = off.y;
      heroPose = stop.vt < cur.localHits[0] - 0.1 ? 'windup' : 'attack';
      bossY = bossBeatY(cur, stop.vt);
      bossX = bossBaseX + shove + hitPulse * (cur.move === 'drillSpin' || cur.move === 'kiBeam' || cur.move === 'meteorFist' ? 0.024 : cur.move === 'seriousPunch' ? 0.04 : 0.014);
      if (hitPulse > 0.1 || bossY < -0.03) bossPose = 'hit';
      const lastHit = cur.localHits[cur.localHits.length - 1];
      if (isStageClear && cur.move === 'finisher' && stop.vt >= lastHit) bossPose = 'defeated';
      beat = hitPulse > 0 ? 'hitstop' : 'strike';
      if (hitPulse > 0) {
        const amp = cur.move === 'finisher' ? (big ? 11 : 8) : cur.move === 'diveSlam' ? 7 : 4;
        shakePx = (Math.floor(hitPulse * 6) % 2 === 0 ? 1 : -1) * amp * (0.4 + hitPulse * 0.6);
      }
    } else {
      beat = 'retreat';
      const k = (p - tl.strikeEnd) / (1 - tl.strikeEnd);
      const last = tl.beats[tl.beats.length - 1];
      const end = heroBeatOffset(last, 1, profile, gap);
      const t = easeOutCubic(k);
      heroX = lerp(contactX + end.dx, heroBaseX, t);
      heroY = lerp(end.y, 0, t) - 0.2 * Math.sin(t * Math.PI);
      heroFlip = clamp01(k * 1.25);
      heroPose = k < 0.85 ? 'dash' : 'idle';
      const kb = knockback(k, isStageClear ? 0.09 : big ? 0.07 : 0.05, isStageClear ? 0.3 : big ? 0.2 : 0.12);
      bossX = bossBaseX + shove * (1 - t) + kb.dx;
      bossY = kb.dy;
      bossPose = isStageClear ? 'defeated' : k < 0.55 ? 'hit' : 'idle';
    }

    return {
      beat,
      heroX: Math.max(0.12, heroX),
      bossX: Math.min(0.885, bossX),
      heroYOffset: Math.min(0, heroY) * lift,
      bossYOffset: Math.min(0, bossY) * lift,
      heroPose,
      bossPose,
      shakePx,
      heroMove,
      heroMoveT,
      heroFlip,
      beatIndex,
      hitIndex,
      hitPulse,
    };
  }

  const beat: MeleeBeat = p < 0.28 ? 'approach' : p < 0.48 ? 'strike' : p < 0.66 ? 'hitstop' : 'retreat';
  const impactK = p >= 0.48 ? (p - 0.48) / 0.52 : -1;
  // Boss attacks: the hero tries to jump clear, is too late, gets blasted and launched.
  const targetX = ranged ? bossBaseX - 0.08 : heroBaseX + Math.min(0.22, Math.max(0.07, params.contactGap ?? 0.11)) + 0.02;
  let bossX = bossBaseX;
  let bossY = 0;
  let bossPose: CombatActorPose = 'idle';
  let heroX = heroBaseX;
  let heroY = 0;
  let heroPose: CombatActorPose = 'idle';

  if (p < 0.28) {
    const t = easeOutCubic(p / 0.28);
    bossX = lerp(bossBaseX, targetX, t);
    bossPose = ranged ? 'windup' : 'dash';
    bossY = ranged ? 0 : -Math.sin(t * Math.PI) * 0.05;
  } else if (p < 0.66) {
    bossX = targetX;
    bossPose = 'attack';
  } else {
    const t = easeOutCubic((p - 0.66) / 0.34);
    bossX = lerp(targetX, bossBaseX, t);
    bossPose = 'dash';
  }

  if (p >= 0.3 && p < 0.48) {
    heroY = -0.1 * Math.sin(((p - 0.3) / 0.18) * Math.PI * 0.5); // late dodge attempt
    heroPose = 'dash';
  }
  if (impactK >= 0) {
    const kb = knockback(impactK, -0.07, 0.24);
    heroX = heroBaseX + kb.dx;
    heroY = kb.dy + (p < 0.56 ? -0.1 * (1 - (p - 0.48) / 0.08) : 0);
    heroPose = impactK < 0.65 ? (ranged ? 'stunned' : 'hit') : 'idle';
  }

  return {
    beat,
    heroX,
    bossX,
    heroYOffset: heroY * lift,
    bossYOffset: bossY * lift,
    heroPose,
    bossPose,
    shakePx: beat === 'hitstop' ? shake(p, 7) : 0,
    ...NO_COMBO_FIELDS,
    hitIndex: impactK >= 0 ? 1 : 0,
  };
}

export function isBossClearedAtStep(
  completedBefore: number,
  bossSizes: readonly number[],
  currentBossSealsAfter: readonly SealStatus[],
): boolean {
  if (
    !Number.isFinite(completedBefore) ||
    completedBefore < 0 ||
    bossSizes.length === 0 ||
    currentBossSealsAfter.length === 0
  ) {
    return false;
  }

  let end = 0;
  let foundStageEnd: number | null = null;
  for (let index = 0; index < bossSizes.length; index++) {
    end += bossSizes[index];
    if (completedBefore < end) {
      foundStageEnd = end;
      break;
    }
  }

  if (foundStageEnd === null || completedBefore + 1 !== foundStageEnd) {
    return false;
  }

  return currentBossSealsAfter.every((seal) => seal === 'broken' || seal === 'restored');
}

export function createBattleClock(startTimeMs: number): BattlePauseState {
  return {
    startTimeMs,
    pausedAtMs: null,
    totalPausedMs: 0,
  };
}

export function pauseBattleClock(state: BattlePauseState, nowMs: number): BattlePauseState {
  if (state.pausedAtMs !== null) {
    return state;
  }
  return {
    ...state,
    pausedAtMs: nowMs,
  };
}

export function resumeBattleClock(state: BattlePauseState, nowMs: number): BattlePauseState {
  if (state.pausedAtMs === null) {
    return state;
  }
  const pausedDuration = Math.max(0, nowMs - state.pausedAtMs);
  return {
    ...state,
    pausedAtMs: null,
    totalPausedMs: state.totalPausedMs + pausedDuration,
  };
}

export function getEffectiveElapsedMs(state: BattlePauseState, nowMs: number): number {
  const effectiveNow = state.pausedAtMs !== null ? state.pausedAtMs : nowMs;
  return Math.max(0, effectiveNow - state.startTimeMs - state.totalPausedMs);
}
