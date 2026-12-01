export type HeroForm = 0 | 1 | 2 | 3;

export type HeroSkillId =
  | 'slash'
  | 'palmStrike'
  | 'cyberThrust'
  | 'gearGatling'
  | 'dragonTail'
  | 'dragonImpact'
  | 'cosmicNova'
  | 'xCrossFinish';

export type BossSkillId =
  | 'vineWhip'
  | 'mossSmash'
  | 'thunderDash'
  | 'voltLance'
  | 'empShock'
  | 'frostBash'
  | 'iceSpike'
  | 'gorgonGlare'
  | 'ruinCleave'
  | 'abyssalGaze'
  | 'voidMeteor';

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
export const MELEE_DURATION_ULTIMATE_MS = 900;

const HERO_SKILL_POOLS: Record<HeroForm, readonly HeroSkillId[]> = {
  0: ['slash', 'palmStrike'],
  1: ['cyberThrust', 'gearGatling', 'slash'],
  2: ['dragonTail', 'dragonImpact', 'cyberThrust'],
  3: ['cosmicNova', 'xCrossFinish', 'dragonImpact'],
};

const HERO_STAGE_CLEAR_SKILLS: Record<HeroForm, HeroSkillId> = {
  0: 'xCrossFinish',
  1: 'gearGatling',
  2: 'dragonImpact',
  3: 'xCrossFinish',
};

const BOSS_SKILL_POOLS: readonly (readonly BossSkillId[])[] = [
  ['vineWhip', 'mossSmash'],
  ['thunderDash', 'voltLance', 'empShock'],
  ['frostBash', 'iceSpike', 'gorgonGlare'],
  ['ruinCleave', 'abyssalGaze', 'voidMeteor'],
];

const RANGED_BOSS_SKILLS: ReadonlySet<BossSkillId> = new Set<BossSkillId>([
  'gorgonGlare',
  'voltLance',
  'abyssalGaze',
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
  if (!Number.isFinite(totalWords) || totalWords < 3 || !Number.isFinite(streak) || streak <= 0) {
    return 0;
  }
  const step = Math.floor(totalWords / 3);
  if (streak >= 3 * step) return 3;
  if (streak >= 2 * step) return 2;
  if (streak >= step) return 1;
  return 0;
}

export function getUnlockedHeroSkills(form: HeroForm): readonly HeroSkillId[] {
  return HERO_SKILL_POOLS[form];
}

export function selectHeroSkill(
  form: HeroForm,
  attackIndex: number,
  opts?: { isStageClear?: boolean; isOverclock?: boolean; isFinalBoss?: boolean },
): HeroSkillId {
  if (opts?.isFinalBoss && opts?.isStageClear) {
    return 'xCrossFinish';
  }
  if (opts?.isStageClear) {
    return HERO_STAGE_CLEAR_SKILLS[form];
  }
  const normalized = normalizeIndex(attackIndex);
  const pool = getUnlockedHeroSkills(form);
  if (opts?.isOverclock && form >= 1 && normalized % 2 === 0) {
    return pool[0];
  }
  return pool[normalized % pool.length];
}

export function selectBossSkill(bossIndex: number, bossAttackIndex: number): BossSkillId {
  const safeBossIdx = Number.isFinite(bossIndex)
    ? Math.max(0, Math.min(BOSS_SKILL_POOLS.length - 1, Math.trunc(bossIndex)))
    : 0;
  const pool = BOSS_SKILL_POOLS[safeBossIdx];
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
