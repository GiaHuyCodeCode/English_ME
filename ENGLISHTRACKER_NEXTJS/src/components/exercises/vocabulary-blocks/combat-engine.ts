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
  | 'aurora_valkyrie';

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

/** Form 4 (streak 20) is always one of the 3 legendary warriors. */
const LEGENDARY_WARRIORS: readonly WarriorArchetypeId[] = ['thunder_ronin', 'void_reaper', 'aurora_valkyrie'];

export function getWarriorDef(id?: WarriorArchetypeId | null): WarriorDef {
  if (!id || !(id in WARRIOR_MAP)) return WARRIOR_ROSTER[0];
  return WARRIOR_MAP[id];
}

export function rollMatchWarriors(rng: () => number = Math.random): MatchWarriors {
  const legend = LEGENDARY_WARRIORS[Math.floor(rng() * LEGENDARY_WARRIORS.length) % LEGENDARY_WARRIORS.length];
  const ids = WARRIOR_ROSTER.map((w) => w.id).filter((id) => id !== legend);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return [ids[0], ids[1], ids[2], ids[3], legend];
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
  | 'valkyrieRagnarok';

export interface HeroSkillSpec {
  id: HeroSkillId;
  motion: MotionArchetype;
  ultiId?: UltiId;
  hitCount: number;
  paletteTier: HeroForm;
  isUlti: boolean;
  colors: readonly [string, string, string];
  warriorId?: WarriorArchetypeId;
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
}

export interface BattlePauseState {
  startTimeMs: number;
  pausedAtMs: number | null;
  totalPausedMs: number;
}

export type SealStatus = 'pending' | 'broken' | 'restored' | 'missed';

export const STAGE_CLEAR_PAUSE_MS = 900;
export const OVERCLOCK_WINDOW_MS = 3500;
export const MELEE_DURATION_NORMAL_MS = 900;
export const MELEE_DURATION_KEYBOARD_MS = 600;
export const MELEE_DURATION_ULTIMATE_MS = 2000;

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
}): HeroSkillSpec {
  const { form, skillId, streak, warriorId, isStageClear = false } = params;
  const safeStreak = Number.isFinite(streak) ? Math.max(0, Math.trunc(streak)) : 0;
  const isUlti = Boolean(isStageClear || form === 4);
  const baseHits = [2, 3, 4, 5, 6][form] ?? 2;
  const streakBonus = safeStreak >= 8 ? 2 : safeStreak >= 4 ? 1 : 0;
  const hitCount = Math.min(8, baseHits + streakBonus + (isStageClear ? 2 : 0));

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
  };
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

export function computeCombatSnapshot(params: {
  progress: number;
  attacker: 'hero' | 'boss';
  isStageClear: boolean;
  isRangedBossSkill?: boolean;
  keyboardOpen?: boolean;
  reducedMotion?: boolean;
  /** Hero skill motion; decides jump / slam / buster / ground. */
  heroMotion?: MotionArchetype;
  /** Combo counter: the boss swings first, the hero dodges up and air-dashes in. */
  counter?: boolean;
  /** Ultimate: bigger launch and shake. */
  isUlti?: boolean;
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
    };
  }

  // The keyboard-open arena is only ~72px tall on phones: keep jumps inside it.
  const lift = keyboardOpen ? 0.4 : 1;
  const beat: MeleeBeat = p < 0.28 ? 'approach' : p < 0.48 ? 'strike' : p < 0.66 ? 'hitstop' : 'retreat';
  const impactK = p >= 0.48 ? (p - 0.48) / 0.52 : -1;

  if (attacker === 'hero') {
    const profile = heroMotionProfile(heroMotion);
    const targetX = profile === 'buster' ? heroBaseX : profile === 'slam' ? 0.62 : profile === 'jump' ? 0.58 : 0.60;
    let x = heroBaseX;
    let y = 0;
    let heroPose: CombatActorPose = 'idle';
    let bossX = bossBaseX;
    let bossPose: CombatActorPose = 'idle';

    if (p < 0.28) {
      if (counter) {
        // Boss lunges first; hero back-flips clear, then air-dashes in (Mega Man X dodge).
        const lunge = Math.sin(clamp01(p / 0.2) * Math.PI);
        bossX = bossBaseX - 0.07 * lunge;
        bossPose = p < 0.2 ? 'attack' : 'idle';
        if (p < 0.14) {
          const t = easeOutCubic(p / 0.14);
          x = heroBaseX - 0.05 * t;
          y = -0.26 * t;
          heroPose = 'dash';
        } else {
          const t = easeOutCubic((p - 0.14) / 0.14);
          x = lerp(heroBaseX - 0.05, targetX, t);
          y = -0.26;
          heroPose = profile === 'buster' ? 'windup' : 'dash';
        }
      } else if (profile === 'buster') {
        heroPose = 'windup'; // charging the buster
      } else {
        const t = easeOutCubic(p / 0.28);
        x = lerp(heroBaseX, targetX, t);
        heroPose = 'dash';
        if (profile === 'jump') y = -0.32 * Math.sin((p / 0.48) * Math.PI);
        else if (profile === 'slam') y = -0.42 * t;
        else y = -Math.sin(t * Math.PI) * 0.03;
      }
    } else if (p < 0.66) {
      x = targetX;
      heroPose = 'attack';
      if (profile === 'buster') {
        x = heroBaseX - 0.012 * Math.abs(Math.sin(p * 60)); // recoil per shot
        y = counter ? -0.26 * (1 - clamp01((p - 0.28) / 0.38)) : 0;
      } else if (p < 0.48) {
        const t = (p - 0.28) / 0.2;
        if (counter) y = -0.26 * (1 - t * t); // dive out of the air dash
        else if (profile === 'jump') y = -0.32 * Math.sin((p / 0.48) * Math.PI);
        else if (profile === 'slam') y = -0.42 * (1 - t * t * t);
      }
    } else {
      const t = easeOutCubic((p - 0.66) / 0.34);
      x = lerp(targetX, heroBaseX, t);
      y = profile === 'buster' ? 0 : -0.14 * Math.sin(t * Math.PI); // hop back into place
      heroPose = profile === 'buster' ? 'idle' : 'dash';
    }

    let bossY = 0;
    let shakePx = 0;
    if (impactK >= 0) {
      const big = isStageClear || isUlti || profile === 'slam';
      const kb = knockback(impactK, isStageClear ? 0.09 : big ? 0.07 : 0.045, isStageClear ? 0.3 : big ? 0.2 : 0.08);
      bossX = bossBaseX + kb.dx;
      bossY = kb.dy;
      bossPose = isStageClear ? 'defeated' : impactK < 0.6 ? 'hit' : 'idle';
      if (beat === 'hitstop') shakePx = shake(p, big ? 9 : 5);
    }

    return { beat, heroX: x, bossX, heroYOffset: y * lift, bossYOffset: bossY * lift, heroPose, bossPose, shakePx };
  }

  // Boss attacks: the hero tries to jump clear, is too late, gets blasted and launched.
  const targetX = ranged ? bossBaseX - 0.08 : 0.40;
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
