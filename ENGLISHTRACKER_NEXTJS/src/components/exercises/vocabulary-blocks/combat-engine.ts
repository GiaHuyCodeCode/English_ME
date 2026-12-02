import type { BossArchetypeId } from './boss-stages';

export type HeroForm = 0 | 1 | 2 | 3;

export type WarriorArchetypeId =
  | 'azure_blade'
  | 'crimson_moon'
  | 'flame_brawler'
  | 'steel_vanguard'
  | 'lunar_samurai'
  | 'solar_flux'
  | 'emerald_saber';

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
];

const WARRIOR_MAP: Record<WarriorArchetypeId, WarriorDef> = Object.fromEntries(
  WARRIOR_ROSTER.map((w) => [w.id, w])
) as Record<WarriorArchetypeId, WarriorDef>;

export const DEFAULT_MATCH_WARRIORS: readonly [
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
] = ['steel_vanguard', 'azure_blade', 'flame_brawler', 'crimson_moon'];

export function getWarriorDef(id?: WarriorArchetypeId | null): WarriorDef {
  if (!id || !(id in WARRIOR_MAP)) return WARRIOR_ROSTER[0];
  return WARRIOR_MAP[id];
}

export function rollMatchWarriors(
  rng: () => number = Math.random
): [WarriorArchetypeId, WarriorArchetypeId, WarriorArchetypeId, WarriorArchetypeId] {
  const ids = WARRIOR_ROSTER.map((w) => w.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return [ids[0], ids[1], ids[2], ids[3]];
}

export interface HeroTransformState {
  form: HeroForm;
  streak: number;
  hitsInForm: number;
}

/** Consecutive correct answers per evolution tier: streak 2 -> Form 1, 4 -> Form 2, 6 -> Form 3. */
export const HERO_FORM_STEP = 2;

export const INITIAL_HERO_TRANSFORM_STATE: HeroTransformState = {
  form: 0,
  streak: 0,
  hitsInForm: 0,
};

export function advanceHeroTransform(
  state: HeroTransformState,
  isCorrect: boolean,
  totalWords: number
): HeroTransformState {
  if (!Number.isFinite(totalWords) || totalWords <= 0) {
    return { form: 0, streak: 0, hitsInForm: 0 };
  }

  if (!isCorrect) {
    const nextForm = Math.max(0, state.form - 1) as HeroForm;
    return {
      form: nextForm,
      streak: 0,
      hitsInForm: 0,
    };
  }

  const step = HERO_FORM_STEP;
  const nextStreak = state.streak + 1;

  if (state.form >= 3) {
    return {
      form: 3,
      streak: nextStreak,
      hitsInForm: step,
    };
  }

  const nextHits = state.hitsInForm + 1;
  if (nextHits >= step) {
    return {
      form: (state.form + 1) as HeroForm,
      streak: nextStreak,
      hitsInForm: 0,
    };
  }

  return {
    form: state.form,
    streak: nextStreak,
    hitsInForm: nextHits,
  };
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
  | 'triadSaber';

export type MotionArchetype = 'slash' | 'thrust' | 'barrage' | 'smash' | 'wave';

export type UltiId =
  | 'tideBreaker'
  | 'moonEclipse'
  | 'infernoRush'
  | 'ironTempest'
  | 'lunarDawn'
  | 'elementalConvergence'
  | 'verdantRupture';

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
export const MELEE_DURATION_NORMAL_MS = 560;
export const MELEE_DURATION_KEYBOARD_MS = 380;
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
};

export const WARRIOR_ULTI: Record<WarriorArchetypeId, UltiId> = {
  azure_blade: 'tideBreaker',
  crimson_moon: 'moonEclipse',
  flame_brawler: 'infernoRush',
  steel_vanguard: 'ironTempest',
  lunar_samurai: 'lunarDawn',
  solar_flux: 'elementalConvergence',
  emerald_saber: 'verdantRupture',
};

const HERO_SKILL_POOLS: Record<HeroForm, readonly HeroSkillId[]> = {
  0: ['slash', 'palmStrike', 'octaTempest', 'dualCrescent'],
  1: ['cyberThrust', 'rapidBarrage', 'dualCrescent', 'lunarCrossSlash'],
  2: ['dragonTail', 'dragonImpact', 'blazingFist', 'triadSaber'],
  3: ['cosmicNova', 'crescentWave', 'starFlurry', 'titanSmash', 'xCrossFinish'],
};

const HERO_STAGE_CLEAR_SKILLS: Record<HeroForm, HeroSkillId> = {
  0: 'xCrossFinish',
  1: 'starFlurry',
  2: 'blazingFist',
  3: 'crescentWave',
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
  return Math.min(3, Math.floor(streak / HERO_FORM_STEP)) as HeroForm;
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
    return form === 3 ? 'crescentWave' : 'xCrossFinish';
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
  const isUlti = Boolean(isStageClear || (form === 3 && safeStreak >= 6));
  const baseHits = form === 0 ? 2 : form === 1 ? 3 : form === 2 ? 4 : 5;
  const streakBonus = safeStreak >= 8 ? 2 : safeStreak >= 4 ? 1 : 0;
  const hitCount = Math.min(8, baseHits + streakBonus + (isStageClear ? 2 : 0));

  const warrior = getWarriorDef(warriorId);
  const colors: readonly [string, string, string] = warriorId
    ? [warrior.primaryColor, warrior.secondaryColor, warrior.glowColor]
    : form === 3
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

export function computeCombatSnapshot(params: {
  progress: number;
  attacker: 'hero' | 'boss';
  isStageClear: boolean;
  isRangedBossSkill?: boolean;
  keyboardOpen?: boolean;
  reducedMotion?: boolean;
}): CombatSnapshot {
  const {
    progress,
    attacker,
    isStageClear,
    isRangedBossSkill: ranged = false,
    keyboardOpen = false,
    reducedMotion = false,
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

  const targetX = attacker === 'hero' ? 0.60 : ranged ? 0.70 : 0.40;
  const baseX = attacker === 'hero' ? heroBaseX : bossBaseX;

  let beat: MeleeBeat;
  let attackerX: number;
  let attackerYOffset = 0;
  let attackerPose: CombatActorPose = 'idle';
  let defenderPose: CombatActorPose = 'idle';
  let shakePx = 0;

  if (p < 0.28) {
    beat = 'approach';
    const t = easeOutCubic(p / 0.28);
    attackerX = lerp(baseX, targetX, t);
    attackerPose = attacker === 'boss' && ranged ? 'windup' : 'dash';
    attackerYOffset = attacker === 'boss' && ranged ? 0 : -Math.sin(t * Math.PI) * 0.025;
  } else if (p < 0.48) {
    beat = 'strike';
    attackerX = targetX;
    attackerPose = 'attack';
  } else if (p < 0.66) {
    beat = 'hitstop';
    attackerX = targetX;
    attackerPose = 'attack';
    const t = (p - 0.48) / 0.18;
    const sign = Math.floor(t * 3) % 2 === 0 ? 1 : -1;
    shakePx = sign * (4 + 2 * Math.sin(t * Math.PI));
    if (attacker === 'hero') {
      defenderPose = isStageClear ? 'defeated' : 'hit';
    } else {
      defenderPose = ranged ? 'stunned' : 'hit';
    }
  } else {
    beat = 'retreat';
    const t = easeOutCubic((p - 0.66) / 0.34);
    attackerX = lerp(targetX, baseX, t);
    attackerPose = 'dash';
    if (heroDefeatedEnd) {
      defenderPose = 'defeated';
    }
  }

  return {
    beat,
    heroX: attacker === 'hero' ? attackerX : heroBaseX,
    bossX: attacker === 'boss' ? attackerX : bossBaseX,
    heroYOffset: attacker === 'hero' ? attackerYOffset : 0,
    bossYOffset: attacker === 'boss' ? attackerYOffset : 0,
    heroPose: attacker === 'hero' ? attackerPose : defenderPose,
    bossPose: attacker === 'boss' ? attackerPose : defenderPose,
    shakePx,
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
