/**
 * Hero Living Rhythm (Gói B) — pure state machine & procedural idle/groove joint math.
 * Zero DOM / Three.js dependencies so it is 100% deterministic and unit-testable.
 */

export type Vec3 = [number, number, number];

export type HeroLivingMode =
  | 'static'
  | 'victory-groove'
  | 'parry-guard'
  | 'boss-laugh'
  | 'listening'
  | 'low-hearts'
  | 'final-blow'
  | 'flourish'
  | 'streak-hype'
  | 'streak-groove'
  | 'idle-breathe';

export interface HeroLivingLoopFlags {
  driving: boolean;
  reducedMotion: boolean;
  hidden: boolean;
  battleMode: 'simple' | 'normal' | 'cinematic';
}

export interface HeroLivingStateInput extends HeroLivingLoopFlags {
  victoryGroove?: boolean;
  charging?: boolean;
  bossLaughing?: boolean;
  listening?: boolean;
  lowHearts?: boolean;
  knockedDown?: boolean;
  finalBlow?: boolean;
  flourishActive?: boolean;
  streak: number;
}

export interface LivingJoints {
  rootYaw: number;
  hipsY: number;
  spine: Vec3;
  head: Vec3;
  armL: Vec3;
  armR: Vec3;
  legL: Vec3;
  legR: Vec3;
  cape: Vec3;
}

/** Discrete phase slots per loop for pre-baked offscreen caching (0 WebGL in rAF, fits cleanly in MAX_LIVING_FRAMES = 96). */
export const LIVING_PHASE_SLOTS = 6;

/** Loop period (ms) per living mode. */
export const LIVING_PERIOD_MS: Record<HeroLivingMode, number> = {
  static: 1600,
  'victory-groove': 420,
  'parry-guard': 900,
  'boss-laugh': 860,
  listening: 1400,
  'low-hearts': 1300,
  'final-blow': 1000,
  flourish: 820,
  'streak-hype': 960,
  'streak-groove': 1200,
  'idle-breathe': 1800,
};

/**
 * Returns false whenever the living idle loop must stay paused/stopped.
 */
export function shouldRunLivingLoop(flags: HeroLivingLoopFlags): boolean {
  if (flags.driving || flags.reducedMotion || flags.hidden || flags.battleMode === 'simple') {
    return false;
  }
  return true;
}

/**
 * Strict priority resolver:
 * static > victory-groove > parry-guard > boss-laugh > listening > low-hearts > final-blow > flourish > streak-hype > streak-groove > idle-breathe
 */
export function resolveHeroLivingState(input: HeroLivingStateInput): HeroLivingMode {
  if (!shouldRunLivingLoop(input) || input.knockedDown) return 'static';
  if (input.victoryGroove) return 'victory-groove';
  if (input.charging) return 'parry-guard';
  if (input.bossLaughing) return 'boss-laugh';
  if (input.listening) return 'listening';
  if (input.lowHearts) return 'low-hearts';
  if (input.finalBlow) return 'final-blow';
  if (input.flourishActive) return 'flourish';
  if (input.streak >= 10) return 'streak-hype';
  if (input.streak >= 3) return 'streak-groove';
  return 'idle-breathe';
}

/**
 * Deterministic pseudo-random blink frame: blinks for 120ms every 3.2s..5.4s.
 */
export function isBlinkFrame(elapsedMs: number, seed = 0): boolean {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return false;
  const BLINK_DURATION_MS = 120;
  const MIN_INTERVAL = 3200;
  const SPAN = 2200; // 3200..5400ms

  // Deterministic per-cycle interval so blinking feels natural without Math.random().
  const bucket = Math.floor(elapsedMs / 4300);
  const hash = (((bucket * 2654435761) ^ ((seed + 1) * 374761393)) >>> 0) % 1000;
  const period = MIN_INTERVAL + Math.floor((hash / 1000) * SPAN);
  const offset = elapsedMs % period;
  return offset >= period - BLINK_DURATION_MS;
}

/** Maps a continuous [0, 1) phase to a discrete cache slot in [0, slots - 1]. */
export function toLivingPhaseSlot(phase01: number, slots = LIVING_PHASE_SLOTS): number {
  const wrapped = ((phase01 % 1) + 1) % 1;
  return Math.min(slots - 1, Math.floor(wrapped * slots));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Front-facing groove accents (no 360° spin; rootYaw always clamped within +-0.26 rad).
 * Blended gently (25-35%) onto the heroic stance for streak-groove, streak-hype, and flourish.
 */
function frontGrooveAccent(p: number, variant: number): LivingJoints {
  const s1 = Math.sin(p);
  const s2 = Math.sin(p * 2);
  const c1 = Math.cos(p);
  const style = Math.abs(variant) % 3;

  if (style === 1) {
    // Rhythmic shoulder-pop & nod
    return {
      rootYaw: s1 * 0.16,
      hipsY: 0.68 + Math.abs(s2) * 0.04,
      spine: [0.06, s1 * 0.18, s1 * 0.12],
      head: [s2 * 0.14, -s1 * 0.1, s1 * 0.08],
      armL: [-0.35 + s2 * 0.22, 0, -0.38 - s1 * 0.16],
      armR: [-0.35 - s2 * 0.22, 0, 0.38 - s1 * 0.16],
      legL: [s1 * 0.12, 0, -0.06],
      legR: [-s1 * 0.12, 0, 0.06],
      cape: [0.16 + Math.abs(s2) * 0.12, 0, s1 * 0.1],
    };
  }
  if (style === 2) {
    // Hip-hop bounce & sway
    return {
      rootYaw: s1 * 0.2,
      hipsY: 0.665 + Math.abs(s2) * 0.055,
      spine: [0.1 + s2 * 0.06, 0, c1 * 0.14],
      head: [s2 * 0.12, s1 * 0.12, -c1 * 0.08],
      armL: [-0.45 + s1 * 0.25, 0, -0.32],
      armR: [-0.45 - s1 * 0.25, 0, 0.32],
      legL: [Math.max(0, s1) * 0.18, 0, -0.08],
      legR: [Math.max(0, -s1) * 0.18, 0, 0.08],
      cape: [0.2 + Math.abs(s2) * 0.14, 0, c1 * 0.12],
    };
  }
  // Classic Audition groove step
  return {
    rootYaw: s1 * 0.18,
    hipsY: 0.675 + Math.abs(s2) * 0.045,
    spine: [0.04, s1 * 0.14, s1 * 0.15],
    head: [s2 * 0.1, s1 * 0.14, -s1 * 0.1],
    armL: [-0.25 + s1 * 0.3, 0, -0.34 + c1 * 0.12],
    armR: [-0.25 - s1 * 0.3, 0, 0.34 + c1 * 0.12],
    legL: [s1 * 0.15, 0, -0.07],
    legR: [-s1 * 0.15, 0, 0.07],
    cape: [0.15 + Math.abs(s2) * 0.12, 0, s1 * 0.12],
  };
}

/**
 * Computes front-facing 3D skeleton joint angles for the Hero Living Rhythm loop.
 */
export function computeLivingJoints(
  mode: HeroLivingMode,
  phase01: number,
  warriorSeed = 0,
): LivingJoints {
  const wrapped = ((phase01 % 1) + 1) % 1;
  const p = wrapped * Math.PI * 2;
  const s1 = Math.sin(p);
  const s2 = Math.sin(p * 2);

  // Neutral hero base stance
  const base: LivingJoints = {
    rootYaw: 0,
    hipsY: 0.68,
    spine: [0, 0, 0],
    head: [0, 0, 0],
    armL: [0.1, 0, -0.18],
    armR: [0.1, 0, 0.18],
    legL: [0, 0, 0],
    legR: [0, 0, 0],
    cape: [0.08, 0, 0],
  };

  if (mode === 'static') {
    return base;
  }

  if (mode === 'idle-breathe') {
    const breath = s1 * 0.028;
    return {
      rootYaw: s1 * 0.03,
      hipsY: 0.68 + breath,
      spine: [s1 * 0.03, 0, s1 * 0.02],
      head: [-s1 * 0.025, Math.sin(p * 0.5) * 0.04, 0],
      armL: [0.1 + s1 * 0.04, 0, -0.18 - s1 * 0.03],
      armR: [0.1 + s1 * 0.04, 0, 0.18 + s1 * 0.03],
      legL: [0, 0, 0],
      legR: [0, 0, 0],
      cape: [0.1 + Math.abs(s1) * 0.06, 0, s1 * 0.03],
    };
  }

  if (mode === 'listening') {
    // Attentive head tilt + subtle lean-in while audio plays
    return {
      rootYaw: 0.08 + s1 * 0.03,
      hipsY: 0.675 + s1 * 0.018,
      spine: [0.06 + s1 * 0.02, 0.05, 0.04],
      head: [-0.04 + s1 * 0.03, 0.09, -0.14 + s1 * 0.04],
      armL: [-0.15 + s1 * 0.04, 0, -0.22],
      armR: [-0.28 + s1 * 0.05, 0, 0.24],
      legL: [0.04, 0, -0.03],
      legR: [-0.04, 0, 0.03],
      cape: [0.12 + Math.abs(s1) * 0.05, 0, 0.03],
    };
  }

  if (mode === 'victory-groove') {
    // Celebratory micro-groove bounce (~0.4s) right after defeating a Boss
    const hop = Math.abs(s1);
    return {
      rootYaw: s1 * 0.14,
      hipsY: 0.68 + hop * 0.085,
      spine: [-0.06, s1 * 0.12, s1 * 0.09],
      head: [-0.1 + hop * 0.06, -s1 * 0.08, 0],
      armL: [-0.95 - hop * 0.45, 0, -0.45],
      armR: [-1.15 - hop * 0.45, 0, 0.45],
      legL: [hop * 0.18, 0, -0.08],
      legR: [-hop * 0.18, 0, 0.08],
      cape: [0.32 + hop * 0.22, 0, s1 * 0.1],
    };
  }

  if (mode === 'boss-laugh') {
    // Fierce glare + clenched weapon grip when Boss laughs / taunts after a miss
    const tremor = s2 * 0.03;
    return {
      rootYaw: 0.12,
      hipsY: 0.655 + tremor * 0.3,
      spine: [0.14 + tremor, 0.08, 0],
      head: [0.1, -0.06, -0.05],
      armL: [-0.35 + tremor, 0.12, -0.28],
      armR: [-0.72 - tremor, -0.08, 0.28],
      legL: [0.12, 0, -0.05],
      legR: [-0.12, 0, 0.05],
      cape: [0.2 + Math.abs(s1) * 0.08, 0, 0],
    };
  }

  if (mode === 'parry-guard') {
    // Low coiled defensive stance ready to counter
    return {
      rootYaw: 0.18 + s2 * 0.03,
      hipsY: 0.625 + s2 * 0.015,
      spine: [0.16, 0.12, 0],
      head: [-0.12, -0.06, 0],
      armL: [-0.95 + s2 * 0.06, 0.18, -0.25],
      armR: [-1.15 - s2 * 0.06, -0.15, 0.3],
      legL: [0.22, 0, -0.08],
      legR: [-0.22, 0, 0.08],
      cape: [0.28 + Math.abs(s2) * 0.1, 0, s1 * 0.05],
    };
  }

  if (mode === 'low-hearts') {
    // Heavy panting / tired crouch when down to 1 heart
    const pant = s1 * 0.04;
    return {
      rootYaw: s1 * 0.03,
      hipsY: 0.635 + pant,
      spine: [0.22 + s1 * 0.06, 0, s1 * 0.03],
      head: [0.12 - s1 * 0.05, 0, s1 * 0.03],
      armL: [0.25 + s1 * 0.06, 0, -0.28],
      armR: [0.25 + s1 * 0.06, 0, 0.28],
      legL: [0.12, 0, -0.06],
      legR: [-0.12, 0, 0.06],
      cape: [0.14 + Math.abs(s1) * 0.06, 0, 0],
    };
  }

  if (mode === 'final-blow') {
    // High-focus battle-ready poise on the boss's last HP
    return {
      rootYaw: 0.14 + s1 * 0.04,
      hipsY: 0.655 + s2 * 0.025,
      spine: [0.12, 0.08, s1 * 0.03],
      head: [-0.08, -0.04, 0],
      armL: [-0.55 + s2 * 0.08, 0, -0.26],
      armR: [-0.85 - s2 * 0.08, 0.1, 0.26],
      legL: [0.16, 0, -0.06],
      legR: [-0.16, 0, 0.06],
      cape: [0.34 + Math.abs(s2) * 0.14, 0, s1 * 0.08],
    };
  }

  // Blend 25-35% front-facing groove for streak-groove, streak-hype, flourish
  const groove = frontGrooveAccent(p, warriorSeed);
  const blend = mode === 'flourish' ? 0.35 : mode === 'streak-hype' ? 0.32 : 0.25;

  const heroic: LivingJoints = {
    rootYaw: s1 * 0.05,
    hipsY: 0.68 + Math.abs(s2) * (mode === 'streak-groove' ? 0.022 : 0.036),
    spine: [0.04, s1 * 0.06, s1 * 0.04],
    head: [s2 * 0.05, s1 * 0.05, -s1 * 0.03],
    armL: [0.02 + s1 * 0.08, 0, -0.22],
    armR: [mode === 'flourish' ? -0.55 + s2 * 0.18 : 0.02 - s1 * 0.08, 0, 0.22],
    legL: [s1 * 0.06, 0, -0.03],
    legR: [-s1 * 0.06, 0, 0.03],
    cape: [0.16 + Math.abs(s2) * 0.12, 0, s1 * 0.06],
  };

  return {
    rootYaw: Math.max(-0.26, Math.min(0.26, lerp(heroic.rootYaw, groove.rootYaw, blend))),
    hipsY: lerp(heroic.hipsY, groove.hipsY, blend),
    spine: lerpVec3(heroic.spine, groove.spine, blend),
    head: lerpVec3(heroic.head, groove.head, blend),
    armL: lerpVec3(heroic.armL, groove.armL, blend),
    armR: lerpVec3(heroic.armR, groove.armR, blend),
    legL: lerpVec3(heroic.legL, groove.legL, blend),
    legR: lerpVec3(heroic.legR, groove.legR, blend),
    cape: lerpVec3(heroic.cape, groove.cape, blend),
  };
}
