import { setExchangePlaying } from '@/lib/hero-3d/prebake';
import { useCrispSprites } from './useCrispSprites';
import { useEffect, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from 'react';
import {
  isBlinkFrame,
  LIVING_PERIOD_MS,
  resolveHeroLivingState,
  shouldRunLivingLoop,
  toLivingPhaseSlot,
} from './hero-living-rhythm';
import { audioManager } from '@/lib/audio';
import { ghostAttackIsUltimate, ghostAttackShouldFire } from './race-progress';
import { HeroCombatCharacter } from '@/components/pixel/PixelCharacter';
import { drawHeroCombatSprite } from '@/lib/pixel-sprites';
import BattleVfxCanvas, { type BattleVfxHandle, type UltiOverlayKind } from './BattleVfxCanvas';
import { resolveDomainHud } from './domain-stage';
import { CinematicCutaway } from './CinematicCutaway';
import EvolutionFx from './EvolutionFx';
import { EVOLUTION_MS, evolutionStage, type EvoStage, type EvoTier } from './hero-evolution';
import type { CutawayArt } from './cutaway-art';
import type { CinematicScript } from './cinematic-director';
import { BOSS_ULTIMATES, BOSS_ULTIMATES_P2 } from './boss-attack-vfx';
import { BOSS_MOVE_DATA, BOSS_ULTI_DATA } from './boss-identity/index';
import { battleAccent, shouldCelebrateOvertake, damageFontPx, hitDamage } from './battle-presentation';
import { BOSS_FALL_MS, drawArenaWear, drawBattleBackdrop, drawBattleBoss, paintBossHurtFlash, type BossDamage } from './boss-art';
import { HIDDEN_BOSS_PREFIX, RHYTHM_SPEEDUP } from './battle-extras';
import {
  bossStageSizes,
  currentBossIndex,
  getBossStageByOrder,
  type BossArchetypeId,
} from './boss-stages';
import {
  BOSS_ATTACK_KEYBOARD_MS,
  BOSS_ATTACK_MS,
  BOSS_ULTIMATE_KEYBOARD_MS,
  BOSS_ULTIMATE_MS,
  bossUltimateFor,
  BOSS_ULTIMATE_HITS,
  bossAttackHits,
  buildComboScript,
  buildComboTimeline,
  computeCombatSnapshot,
  LAUNCH_MOVES,
  computeHeroForm,
  getWarriorDef,
  heroExchangeTiming,
  ultiReleaseMs,
  ultiProgressAt,
  comboSpanMs,
  type HeroExchangeTiming,
  ULTI_CHARGE,
  ULTI_POSE,
  ultiPoseShare,
  DEFAULT_PACING,
  type ExchangePacing,
  HERO_SKILL_MOTION,
  isRangedBossSkill,
  MELEE_DURATION_ULTIMATE_MS,
  selectBossSkill,
  STAGE_CLEAR_PAUSE_MS,
  HERO_TRANSFORM_MS,
  heroTransformMsFor,
  WARRIOR_ROSTER,
  type BossActorPose,
  type BossSkillId,
  type BossUltimateId,
  type ComboScript,
  type CombatActorPose,
  type HeroForm,
  type HeroSkillId,
  type HeroSkillSpec,
  type WarriorArchetypeId,
  getWarriorKit,
} from './combat-engine';
import { elementOf } from './pixel-fx-catalog';
import { heroRamp } from './pixel-fx-layer';
import { MARK_CANVAS, MARKS_MAX, NO_MARKS, drawMarks, markGlyph, marksAt, markInk, marksMoving, type MarkState } from './battle-marks';
import { DEFEAT_FALL_MS, playBossDefeat } from './boss-defeat';
import { HEAVY_IMPACT_HEROES } from './hero-identity/stagings';
import { HERO_IDENTITY, schoolOf } from './hero-identity/index';
import { formatOpponentName } from './opponent-display';
import { HERO_PALETTE, heroPaletteFor } from './hero-palettes';
import PerfProbe from './PerfProbe';
import { perfSignals } from './perf-stats';
import { killed } from './perf-flags';
import { drawHdBoss, prewarmHdBoss, stopHdBossWarm } from './boss-hd';
import { getBattleTuning } from './battle-tuning';
import {
  drawHero3DFaceToCanvas,
  drawHero3DLivingFrame,
  drawHero3DToCanvas,
  warmHero3DLivingFrames,
  warmHero3DUltiFrames,
  warmHero3DFace,
  warmBoss3DFrames,
  warmHero3DGatherFrames,
  warmHero3DHurtFrames,
  warmDuelFrames,
  warmHero3DCheerFrames,
} from '@/lib/hero-3d/registry';
import { bossFrameAt, bossSpans, type BossSpans } from '@/lib/hero-3d/boss-poses-3d';
import { gatherFrameAt, isGatherStreak, SPIN_MS } from '@/lib/hero-3d/hero-gather-3d';
import { HERO_BRACED, HERO_STANDING, hurtFrameInAir, hurtFrameOnFloor, hurtHomeward, hurtTouchesDown, kneelFrame, type HurtFrame } from '@/lib/hero-3d/hero-hurt-3d';
import { createFrameGuard } from './frame-guard';
import { reportFrameVerdict } from './battle-mode';
import { useDuelLoop, placeFx } from './useDuelLoop';
import { PRELUDE_FREEZE_MS, PRELUDE_MS, preludeAt, preludeOf, type DuelMoment, type PreludeKind } from './duel-director';
import { DUEL_FX, type DuelFxKind } from './duel-fx';
import { useDuelSetting } from './duel-setting';
import { duelFrame, type DuelFrame } from '@/lib/hero-3d/duel-3d';
import { CHEER_FULL_MS, CHEER_SHORT_MS, cheerFrameAt } from '@/lib/hero-3d/hero-cheer-3d';
import { hurtStyleOf } from '@/lib/hero-3d/hero-hurt-3d';
import { WARRIOR_WEAPON } from '@/lib/warrior-weapons';
import { ultiEffectSpans, ultiEffectsFloor } from './ulti-tail';
import type { PixelFxTuning } from './pixel-fx-layer';
import { cameraAllowed, classicBattle } from './battle-flags';
import { SHAKE, cameraTransform, easeCamera, newCamera, shakeCamera, shotFor, type ShotKind } from './battle-camera';
import { RAGE_MAX, type BonusTag, type BossLine } from './battle-flavor';
import styles from './VocabularyScene.module.css';
import { lockPageScroll } from '@/lib/keyboard-scroll-lock';

export type VocabularyScenePhase = 'idle' | 'listening' | 'typing' | 'first-correct' | 'wrong' | 'corrected' | 'review';
export type VocabularySeal = 'pending' | 'broken' | 'restored' | 'missed';

export interface VocabularySceneGhostOpponent {
  studentId: string;
  name: string;
  avatar?: string;
  completed: number;
  total: number;
  attackSeq: number;
  isCoach?: boolean;
  /** Live PvP: the opponent's chosen hero, used instead of the seeded pick. */
  warriorId?: WarriorArchetypeId;
  /** Live PvP: play the attack on every new sequence number, whatever the race progress says. */
  forceAttackFx?: boolean;
}

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const BOSS_3D_HERO: Record<BossArchetypeId, WarriorArchetypeId> = {
  spectral_lich: 'solo_monarch', magma_demon: 'flame_pillar', crimson_juggernaut: 'titan_heir',
  shadow_monarch: 'solo_monarch', curse_king: 'infinity_sorcerer',
  six_eyed_swordsman: 'soul_swordsman', ant_emperor: 'solo_iron', storm_dragon: 'storm_avenger',
};

/** Each decision moment has a colour of its own, on the screen's edge, in the sparks and in the cue line. */
const MOMENT_COLOR: Record<DuelMoment, string> = { parry: '#5ab9fc', counter: '#7ee0a1', break: '#ff9b73', notch1: '#f1c583', notch2: '#f1c583' };
const MOMENT_CUE: Partial<Record<DuelMoment, string>> = { counter: 'Boss đang choáng: gõ đúng để phản công', break: 'Lõi boss lộ ra: gõ đúng để phá chiêu', notch2: 'Ghìm chặt boss: còn 2 từ là tuyệt kỹ' };
const PRELUDE_LOOK: Record<PreludeKind, { color: string; fx: DuelFxKind; fxAt: number }> = {
  parry: { color: MOMENT_COLOR.parry, fx: 'ring', fxAt: 0 },
  counter: { color: MOMENT_COLOR.counter, fx: 'arc', fxAt: 0.68 },
  break: { color: MOMENT_COLOR.break, fx: 'shards', fxAt: 0.42 },
  rise: { color: '#fca5a5', fx: 'rise', fxAt: 0.3 },
};
/** An ordinary combo in three opens on the boss's guard. */
const BOSS_BLOCK_MS = 170;

function pickGhostWarriorId(seed: string, avoid?: WarriorArchetypeId): WarriorArchetypeId {
  const pool = WARRIOR_ROSTER.filter((w) => w.id !== avoid);
  return pool[hashSeed(seed) % pool.length].id;
}

/** Boss counter-attacks keep the snappy pre-combo timing. */
/** After landing a blow the boss keeps laughing at the hero for a moment. */
const BOSS_GLOAT_MS = 1700;

/** How long the boss flashes when a blow lands. */
const HURT_FLASH_MS = 70;

/** The replay on the result screen plays this many times slower. */
const SLOW_MOTION = 2.4;
const ARENA_WEAR_MAX = 4;

/** A classmate's ghost uses the hero rig, which has no flex/laugh/fall poses. */
function ghostPose(pose: BossActorPose): CombatActorPose {
  if (pose === 'flex') return 'windup';
  if (pose === 'laugh') return 'idle';
  if (pose === 'fall') return 'hit';
  return pose;
}

function resolveCombo(params: {
  heroSkillSpec?: HeroSkillSpec;
  heroSkill?: HeroSkillId;
  heroForm: HeroForm;
  warriorId?: WarriorArchetypeId;
  isStageClear: boolean;
}): ComboScript {
  return params.heroSkillSpec?.combo ?? buildComboScript({
    form: params.heroForm,
    skillId: params.heroSkill ?? 'slash',
    warriorId: params.warriorId,
    isStageClear: params.isStageClear,
  });
}

/** Share of an ultimate exchange spent gathering power before the dash, and holding the turned-away pose after. */
// (ULTI_CHARGE, ULTI_POSE and ultiPoseShare live in combat-engine: the word hold needs them too.)
// The turned-away pose lasts until the defeated boss has fully shattered (see MELEE_DURATION_ULTIMATE_MS).
const ULTI_FREEZE_MS = 70;
const ULTI_IMPACT_SLOW_MS = 160;
const ULTI_IMPACT_SLOW_RATE = 0.45;
/** After an ultimate the next word waits this long: the scene's settle (one frame on) and the arena's wear land first, so the heaviest re-render does not share a frame with them. */
const ULTI_HANDOVER_MS = 100;
/** After an exchange that wears the arena, the wear is painted this long after it ends: clear of the settle, the hand-over and the warrior reveal. */
const WEAR_DELAY_MS = 450;
/** A streak milestone's new warrior is revealed this long after the ultimate ends, clear of the settle frame. */
const PROMOTE_AFTER_MS = 80;

// The painted stage of each boss (its three backdrop layers flattened), made once and reused.
const stageBases = new Map<string, HTMLCanvasElement>();
function stageBase(stageId: BossArchetypeId): HTMLCanvasElement {
  let base = stageBases.get(stageId);
  if (base) return base;
  base = document.createElement('canvas');
  base.width = 480;
  base.height = 78;
  const ctx = base.getContext('2d');
  const layer = document.createElement('canvas');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (const depth of [0, 1, 2] as const) {
      drawBattleBackdrop(layer, stageId, depth);
      ctx.drawImage(layer, 0, 0);
    }
  }
  stageBases.set(stageId, base);
  return base;
}
// Inline transforms written by the frame loop, per element. A transform is only written when it changes: the loop
// used to write the arena's (and the fighters') every frame even when nothing moved, and each write is a style
// change that WebKit re-resolves and commits to the compositor.
const lastTransform = new WeakMap<HTMLElement, string>();
/** Which of the five power-up styles a boss uses for this charge (stable for the charge, different between charges). */
function chargeStyleOf(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % 5;
}
function setTransform(el: HTMLElement, value: string) {
  if (lastTransform.get(el) === value) return;
  lastTransform.set(el, value);
  el.style.transform = value;
}
let scratch: HTMLCanvasElement | null = null;
const stageScratch = () => (scratch ??= document.createElement('canvas'));
let cutInStill: HTMLCanvasElement | null = null;
const cutInStillCanvas = (scale = 1) => {
  const width = 64 * scale;
  const height = 48 * scale;
  if (!cutInStill) {
    cutInStill = document.createElement('canvas');
  }
  if (cutInStill.width !== width || cutInStill.height !== height) {
    cutInStill.width = width;
    cutInStill.height = height;
  }
  return cutInStill;
};
/** Hold on the finishing blow of a heavy (non-ultimate) exchange. */
const HEAVY_FREEZE_MS = 55;
/** The heaviest ultimates hold their last blow longer (inside the hit-stop credit of ulti-tail). */
const TITAN_FREEZE_MS = 110;
/** How far a blow throws the boss back, px, and how long it takes to settle. */
const RECOIL_PX = { hit: 3, finisher: 5, ulti: 8 } as const;
const RECOIL_MS = 180;
/** Music and room go quiet this long before the last blow of the heaviest ultimates. */
const HUSH_MS = 130;
/** One-beat white outline on the chibi while the ultimate's last hit freezes the frame. */

/** Wind and sparks rising around the chibi while it gathers power (64x48 sprite space, centred on the body: heroRootX). */
function drawUltiGather(ctx: CanvasRenderingContext2D, k: number, ms: number, colors: readonly string[]) {
  ctx.save();
  const root = 22;
  for (let i = 0; i < 7; i++) {
    const x = root - 9 + i * 3 + (i % 2);
    const y = 46 - ((ms * 0.09 + i * 13) % 40);
    ctx.globalAlpha = k * (0.45 + (i % 2) * 0.45);
    ctx.fillStyle = i % 2 ? colors[2] : colors[0];
    ctx.fillRect(x, y, 1, 4 + (i % 3) * 2);
  }
  ctx.globalAlpha = k * 0.7;
  ctx.fillStyle = colors[0];
  ctx.fillRect(Math.round(root - 11 * k), 45, Math.round(22 * k), 1);
  ctx.restore();
}

/** Energy drawn in from the floor behind a gathering hero (256x192 sprite canvas), in the hero's own colour. */
function drawStreakGather(ctx: CanvasRenderingContext2D, ms: number, k: number, color: string) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-over';
  const x = 128, floor = 170;
  for (let i = 0; i < 14; i++) {
    // Each mote rises from the rim of the circle and closes in on the chest.
    const t = (ms / 1100 + i * 0.381) % 1;
    const side = (i % 2 ? 1 : -1) * (44 + ((i * 17) % 40));
    ctx.globalAlpha = k * Math.min(1, Math.sin(t * Math.PI) * 1.4);
    ctx.fillStyle = i % 4 === 0 ? '#ffffff' : color;
    ctx.fillRect(Math.round(x + side * (1 - t * 0.55)), Math.round(floor - t * 110), 4, 8 + (i % 3) * 5);
  }
  ctx.strokeStyle = color;
  for (const phase of [0, 0.5]) {
    const t = (ms / 1400 + phase) % 1;
    ctx.globalAlpha = k * t * 0.8;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, floor, 66 * (1 - t) + 14, 11 * (1 - t) + 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Longer, heavier combos (launches, air raves, iaido dashes) get proportionally more screen time. */
/** A timing with every part lengthened by `k` (slow motion); `totalMs` is the exchange's real length. */
function scaledTiming(t: HeroExchangeTiming, k: number, totalMs: number): HeroExchangeTiming {
  return t.segmentsMs ? { ...t, totalMs, segmentsMs: t.segmentsMs.map((ms) => ms * k) as unknown as HeroExchangeTiming['segmentsMs'] } : { ...t, totalMs };
}
function heroAttackDurationMs(combo: ComboScript, keyboardOpen: boolean, isUlti: boolean, warriorId: string | null | undefined, pacing: ExchangePacing, turnAway: boolean, isStageClear: boolean, staggerMs: number, speed = 1): number {
  return heroAttackTiming(combo, keyboardOpen, isUlti, warriorId, pacing, turnAway, isStageClear, staggerMs, speed).totalMs;
}
function heroAttackTiming(combo: ComboScript, keyboardOpen: boolean, isUlti: boolean, warriorId: string | null | undefined, pacing: ExchangePacing, turnAway: boolean, isStageClear: boolean, staggerMs: number, speed = 1): HeroExchangeTiming {
  return heroExchangeTiming({ combo, keyboardOpen, isUlti, warriorId, pacing, turnAway, isStageClear, speed, effectsFloor: ultiEffectsFloor(warriorId, staggerMs), effectSpans: ultiEffectSpans(warriorId, staggerMs) });
}

export default function VocabularyScene({
  phase = 'idle',
  eventKey,
  completed,
  total,
  keyboardOpen: keyboardOpenProp = false,
  seals,
  combo = false,
  streak = 0,
  heroForm: heroFormProp,
  awakened = false,
  warriorId: warriorIdProp,
  overlay,
  heroSkill,
  heroSkillSpec,
  bossSkill,
  bossOrder,
  stageCount = 3,
  isStageClear = false,
  stageClearDurationMs = STAGE_CLEAR_PAUSE_MS,
  studentName,
  opponentMode = 'boss',
  ghostOpponent,
  track,
  children,
  bossLine,
  hearts,
  maxHearts = 5,
  knockedDown = false,
  rage = 0,
  parryCharge,
  bonusTags,
  heavyHit = false,
  auraColor,
  rageUltimate = false,
  dodgeKey,
  slowMotion = false,
  highlightCaption,
  shadowBossId,
  onHeroExchangeEnd,
  skipKey,
  pacing = DEFAULT_PACING,
  ultiTurnAway = true,
  fxTuning,
  ultiCutaway,
  onCutawayReveal,
  battleMode = 'normal',
  keysTyped = 0,
  weakPoint = false,
}: {
  phase?: VocabularyScenePhase;
  eventKey: string;
  completed: number;
  total: number;
  keyboardOpen?: boolean;
  seals: VocabularySeal[];
  combo?: boolean;
  streak?: number;
  heroForm?: HeroForm;
  /** Streak 20: the hero awakens, its ★4 form ablaze (banner once, aura while it lasts). */
  awakened?: boolean;
  warriorId?: WarriorArchetypeId;
  /** Drawn over the arena (the Hero chủ lực choice). */
  overlay?: ReactNode;
  heroSkill?: HeroSkillId;
  heroSkillSpec?: HeroSkillSpec;
  bossSkill?: BossSkillId;
  bossOrder?: readonly BossArchetypeId[];
  stageCount?: 1 | 3;
  isStageClear?: boolean;
  stageClearDurationMs?: number;
  studentName?: string | null;
  opponentMode?: 'boss' | 'ghost';
  ghostOpponent?: VocabularySceneGhostOpponent;
  track?: ReactNode;
  children?: ReactNode;
  /** What the boss says during this exchange (taunt, frustration, last words). Boss mode only. */
  bossLine?: BossLine | null;
  /** Hero hearts (omit to hide the hearts HUD). */
  hearts?: number;
  maxHearts?: number;
  knockedDown?: boolean;
  /** Boss rage meter, 0..RAGE_MAX-1; the next miss at RAGE_MAX-1 fires the boss's ultimate. */
  rage?: number;
  /** The boss is charging a big hit that a fast correct answer parries. */
  parryCharge?: { key: string; windowMs: number; line?: BossLine } | null;
  bonusTags?: readonly BonusTag[];
  /** Freeze the frame for an instant when the finishing blow lands (long words, crits, parries). */
  heavyHit?: boolean;
  rageUltimate?: boolean;
  /** Cosmetic aura (loot) glowing behind the hero. */
  auraColor?: string;
  /** Changes on a perfect dodge (right first letter while the boss charges). */
  dodgeKey?: string;
  /** What the boss says as it steps in, when it remembers the player. */
  introLine?: { key: string; line: BossLine } | null;
  /** Result-screen replay: the exchange plays in slow motion. */
  slowMotion?: boolean;
  /** Submit feedback is disabled for automatic boss attacks and result replays. */
  highlightCaption?: string;
  /** Hidden boss unlocked: this boss, fought last, appears as its shadow form. */
  shadowBossId?: BossArchetypeId | null;
  /**
   * The hero's exchange is over on screen: back at its spot, and (after a farewell ultimate) the new
   * warrior revealed. Lets the next word come in at once instead of after a fixed wait.
   */
  onHeroExchangeEnd?: () => void;
  /** Changes when the player presses Enter to skip the hero's running exchange: it jumps to its end at once. */
  skipKey?: number;
  /** The battle mode's pacing: how long combos and ultimates play, and whether an ultimate waits for the boss to get up. */
  pacing?: ExchangePacing;
  /** This word's ultimate ends with the hero turned away (the lesson's last word, or a mode that always turns). */
  ultiTurnAway?: boolean;
  /** The battle mode's effect budget and staggering for ultimates. */
  fxTuning?: PixelFxTuning;
  /** Cinematic only: a cut-away that plays before an ultimate's fight. The fight starts when it reveals it. */
  ultiCutaway?: { script: CinematicScript; art: CutawayArt } | null;
  /** The cut-away has uncovered the fight (it ended or was skipped): the Enter that skipped it is spent. */
  onCutawayReveal?: () => void;
  /** The mode really playing: 'simple' halts Hero Living Rhythm, 'cinematic' moves the camera. */
  battleMode?: 'simple' | 'normal' | 'cinematic';
  /** Letters in the answer box. Only that the number changed is used: it never tells right from wrong. */
  keysTyped?: number;
  /** This word is the boss's weak point: its core lies open while the answer is typed. */
  weakPoint?: boolean;
}) {
  const [driving, setDriving] = useState(false);
  const drivingRef = useRef(false);
  drivingRef.current = driving;
  const [victoryGroove, setVictoryGroove] = useState(false);
  /** Length of the weapon play, pose and laugh after a beaten boss, ms; 0: only the short bounce. */
  const [cheerMs, setCheerMs] = useState(0);
  const victoryGrooveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The frame guard's verdict on the last exchange, reported once the scene is at rest. */
  const pendingVerdictRef = useRef<'ok' | 'demote' | null>(null);
  // The keyboard state the scene lays itself out for. It follows the page except while an exchange plays: on a phone
  // the keyboard showing or hiding mid-fight (a tap outside the input to watch the ultimate, iOS resizing its
  // viewport) used to re-run the whole exchange: every effect on screen cleared, the clock re-timed to the other
  // layout's duration (the fight jumped), the arena resized under fighters and effects whose positions had been
  // measured for the old size, and both effect canvases reallocated. The change now lands once the exchange is over.
  const [keyboardOpen, setLatchedKeyboard] = useState(keyboardOpenProp);
  useEffect(() => {
    if (!driving) setLatchedKeyboard(keyboardOpenProp);
  }, [keyboardOpenProp, driving]);
  const keyboardOpenRef = useRef(keyboardOpen);
  keyboardOpenRef.current = keyboardOpen;
  const onHeroExchangeEndRef = useRef(onHeroExchangeEnd);
  onHeroExchangeEndRef.current = onHeroExchangeEnd;
  // Read by the running exchange each frame, so a skip needs no re-render of the battle effect.
  const skipKeyRef = useRef(skipKey);
  skipKeyRef.current = skipKey;
  const ultiCutawayRef = useRef(ultiCutaway);
  ultiCutawayRef.current = ultiCutaway;
  const onCutawayRevealRef = useRef(onCutawayReveal);
  onCutawayRevealRef.current = onCutawayReveal;
  // Set by the running exchange: uncovers the fight when the cut-away's closing flash peaks.
  const revealRef = useRef<(() => void) | null>(null);
  const [cutawayRun, setCutawayRun] = useState<{ script: CinematicScript; art: CutawayArt } | null>(null);
  const exchangeEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Frame times of the running exchange: a device that cannot keep up lets cinematic fall back to normal.
  const frameGuardRef = useRef(createFrameGuard());
  const sceneRef = useRef<HTMLElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  /** Everything the camera moves (stage, fighters, effects); the HUD is outside it. */
  const worldRef = useRef<HTMLDivElement>(null);
  const camRef = useRef(newCamera());
  /** What the running exchange wants the camera to show. */
  const camFightRef = useRef<{ kind: ShotKind; heroX: number; bossX: number; hits: number }>({ kind: 'rest', heroX: 0.22, bossX: 0.78, hits: 0 });
  /** Positions are measured in the arena's own space: the camera steps aside for the reading. */
  const cameraStill = useRef(<T,>(read: () => T): T => {
    const world = worldRef.current;
    const was = world?.style.transform ?? '';
    if (!world || !was || was === 'none') return read();
    world.style.transform = 'none';
    try {
      return read();
    } finally {
      world.style.transform = was;
    }
  }).current;
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const heroGroundRef = useRef<HTMLSpanElement | null>(null);
  const bossContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLCanvasElement>(null);
  const bossRef = useRef<HTMLCanvasElement>(null);
  const boss3dDrawKeyRef = useRef('');
  useCrispSprites(arenaRef, { isKeyboardOpen: keyboardOpen, drivingRef });
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const vfxRef = useRef<BattleVfxHandle>(null);
  const domainRef = useRef<HTMLCanvasElement>(null);
  const duelFxRef = useRef<HTMLCanvasElement>(null);
  const damageRef = useRef<HTMLDivElement>(null);
  const ultiFxRef = useRef<HTMLDivElement>(null);
  const [transformFx, setTransformFx] = useState<{ id: number; name: string; title: string; color: string; form: HeroForm; evo?: { stage: EvoStage; tier: EvoTier } } | null>(null);
  /** Exchange (event key + phase) that already played to the end: never replay it on a later re-render. */
  const finishedExchangeRef = useRef('');
  const exchangeStartRef = useRef({ key: '', at: 0 });
  /** What the duel hands to the running exchange. */
  const duelFromRef = useRef<{ from: { heroDx: number; bossDx: number; contactX: number; contactY: number; lungeDx: number } | null; prelude: PreludeKind | null; cued: boolean; passed: boolean; blocks: boolean }>({ from: null, prelude: null, cued: false, passed: false, blocks: false });
  const transformTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warriorSwapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const arenaSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const [, setArenaSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const previousStage = useRef<number | null>(null);

  const [step, setStep] = useState(0);
  const [heroPose, setHeroPose] = useState<CombatActorPose>('idle');
  const [bossPose, setBossPose] = useState<BossActorPose>('idle');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [stageFx, setStageFx] = useState<{ id: number; cleared: boolean } | null>(null);
  const [ghostPressure, setGhostPressure] = useState<{ seq: number; skill: BossSkillId } | null>(null);
  const prevGhostAttackSeqRef = useRef<number>(ghostOpponent?.attackSeq ?? 0);
  const ghostPressureTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fxId = useRef(0);
  const fxTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastClearedFxKeyRef = useRef<string>('');
  const lastClearedStageRef = useRef<number | null>(null);
  const clearedRef = useRef<boolean[]>([]);

  const lastHeroPoseRef = useRef<CombatActorPose>('idle');
  const lastBossPoseRef = useRef<BossActorPose>('idle');
  /** When the boss entered its current pose: the 2D acting (laugh, power-up, knockdown) is timed from it. */
  const bossPoseSinceRef = useRef(0);
  /** The 3D boss's body clock: when the last blow landed and which one, and how long its own moves are given. */
  const bossReelRef = useRef<{ at: number; index: number; struck: boolean; spans?: BossSpans }>({ at: -Infinity, index: 0, struck: false });
  /**
   * The hero's own body clock while it is hurt: the last blow, when it came down (null: not down), on its back or not,
   * and how far (px) from its spot it lies. It outlives the exchange, so getting up never holds the next word back.
   */
  const heroHurtRef = useRef(HERO_STANDING);
  /** The hero is still on the floor after the exchange: its canvas belongs to the get-up loop. */
  const [heroHurting, setHeroHurting] = useState(false);
  const heroPoseShownRef = useRef<CombatActorPose>('idle');
  const bossPoseShownRef = useRef<BossActorPose>('idle');
  /** Pose the boss keeps acting out after an exchange ends (laughing at the hero, getting back up). */
  const bossAfterRef = useRef<{ pose: BossActorPose; until: number } | null>(null);
  const lastStepRef = useRef<number>(0);

  const isGhostMode = opponentMode === 'ghost' && Boolean(ghostOpponent);
  const displayOpponentName = ghostOpponent ? formatOpponentName(ghostOpponent.name) : '';
  const ghostTotal = Math.max(1, ghostOpponent?.total ?? (total || seals.length || 1));
  const ghostCompleted = Math.min(ghostTotal, Math.max(0, ghostOpponent?.completed ?? 0));
  const ghostRemaining = Math.max(0, ghostTotal - ghostCompleted);
  // A fresh salt per mounted scene: each match dresses the hero (when no lineup was passed, e.g. the
  // result screen) and the ghost opponent in a different warrior, stable for the rest of the match.
  const [matchSalt] = useState(() => Math.floor(Math.random() * 1e9));
  const warriorId = warriorIdProp ?? pickGhostWarriorId(`hero:${matchSalt}`);
  const ghostWarriorId = ghostOpponent?.warriorId ?? pickGhostWarriorId(`${ghostOpponent?.studentId || ghostOpponent?.name || ''}:${matchSalt}`, warriorId);
  const ghostForm = computeHeroForm(ghostCompleted, ghostTotal);

  const sizes = bossStageSizes(seals.length, stageCount);
  const handled = Math.min(Math.max(0, completed), seals.length);
  const rawStageIndex = currentBossIndex(handled, sizes);
  const [settledStageIndex, setSettledStageIndex] = useState(rawStageIndex);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdKeyRef = useRef<string>('');

  const isGhostPressureActive = isGhostMode && Boolean(ghostPressure) && !['first-correct', 'corrected', 'wrong'].includes(phase);
  const effectivePhase: VocabularyScenePhase = isGhostPressureActive ? 'wrong' : phase;
  const effectiveBossSkill = bossSkill ?? (isGhostPressureActive ? ghostPressure?.skill : undefined);
  const effectiveEventKey = eventKey + (isGhostPressureActive && ghostPressure ? ':ghost-' + ghostPressure.seq : '');

  const canHoldStageClear = !isGhostMode && isStageClear && ['first-correct', 'corrected'].includes(effectivePhase) && rawStageIndex > settledStageIndex;
  const stageIndex = canHoldStageClear ? settledStageIndex : rawStageIndex;
  const stage = getBossStageByOrder(bossOrder, stageIndex);
  const start = sizes.slice(0, stageIndex).reduce((sum, size) => sum + size, 0);
  const currentSeals = seals.slice(start, start + (sizes[stageIndex] ?? 0));
  const hp = canHoldStageClear ? 0 : currentSeals.filter((seal) => seal === 'pending' || seal === 'missed').length;
  const cleared = sizes.map((size, index) => {
    const from = sizes.slice(0, index).reduce((sum, item) => sum + item, 0);
    return seals.slice(from, from + size).every((seal) => seal === 'broken' || seal === 'restored');
  });
  const perfect = seals.length > 0 && seals.every((seal) => seal === 'broken');
  const finished = seals.length > 0 && handled === seals.length;
  const opened = finished && cleared.every(Boolean);

  const heroForm: HeroForm = heroFormProp ?? computeHeroForm(streak, total);

  // The warrior actually on stage. On a streak milestone the props already name the next warrior, but the
  // outgoing one stays on stage to fire its farewell ultimate; it is swapped only once that exchange ends.
  const [shown, setShown] = useState<{ form: HeroForm; warriorId?: WarriorArchetypeId }>({ form: heroForm, warriorId });
  const prevShownRef = useRef(shown);
  // Highlight replay: the hero who threw the recorded blow is shown, not whoever is on stage at the finish.
  const replay = String(eventKey).startsWith('highlight') && Boolean(heroSkillSpec?.warriorId);
  const promoting = !replay && Boolean(heroSkillSpec?.promotion)
    && heroForm >= shown.form && (warriorId !== shown.warriorId || heroForm > shown.form)
    && ['first-correct', 'corrected'].includes(effectivePhase);
  const actorForm: HeroForm = replay ? heroSkillSpec!.paletteTier : promoting ? shown.form : heroForm;
  const actorWarriorId = replay ? heroSkillSpec!.warriorId : promoting ? shown.warriorId : warriorId;
  // The evolved form on stage right now: tints the hero's lingering aura and renames its ultimate.
  const evoNow = evolutionStage(shown.warriorId, shown.form);
  const warriorColor = heroPaletteFor(shown.warriorId, shown.form)?.[1] ?? getWarriorDef(shown.warriorId).primaryColor;
  const displayWarriorId = replay ? actorWarriorId : shown.warriorId;
  const displayForm = replay ? actorForm : shown.form;
  const displaySchool = schoolOf(displayWarriorId);

  // Brief 2.5s nameplate showing only the hero's name whenever a hero enters or changes form.
  const [heroNameplate, setHeroNameplate] = useState<{ key: string; name: string } | null>(null);
  useEffect(() => {
    if (!displayWarriorId) return;
    const key = `${displayWarriorId}:${displayForm}`;
    setHeroNameplate({ key, name: getWarriorDef(displayWarriorId).name });
    const id = window.setTimeout(() => {
      setHeroNameplate((cur) => (cur?.key === key ? null : cur));
    }, 2500);
    return () => window.clearTimeout(id);
  }, [displayWarriorId, displayForm]);

  // Warm the front-facing cut-in portraits (open + shut eyes) for the hero on stage.
  useEffect(() => {}, [actorWarriorId, actorForm]);
  useEffect(() => {
    if (promoting) return;
    if (shown.form !== heroForm || shown.warriorId !== warriorId) setShown({ form: heroForm, warriorId });
  }, [promoting, heroForm, warriorId, shown]);

  const combatPhase = ['first-correct', 'corrected', 'wrong'].includes(effectivePhase);
  const currentExchangeKey = effectiveEventKey + '|' + effectivePhase;
  const [settledExchangeKey, setSettledExchangeKey] = useState<string | null>(null);
  const ultiWarrior = getWarriorDef(heroSkillSpec?.warriorId ?? actorWarriorId);
  // The hero's ultimate opens its domain (replacing bossHud) and closes it cleanly when the exchange settles.
  const { ultiDef, domainHud: baseDomainHud } = resolveDomainHud({
    combatPhase,
    isWrongPhase: effectivePhase === 'wrong',
    isUlti: Boolean(heroSkillSpec?.isUlti),
    isGhostMode: Boolean(isGhostMode),
    hasTransformFx: Boolean(transformFx),
    exchangeKey: currentExchangeKey,
    settledExchangeKey,
    hasIdentity: Boolean(HERO_IDENTITY[ultiWarrior.id]),
    warrior: ultiWarrior,
    palette: heroPaletteFor(ultiWarrior.id, actorForm),
  });
  // An evolved hero's ultimate carries the name of the form it is cast in.
  const evoUlti = evolutionStage(ultiWarrior.id, actorForm)?.ulti;
  const domainHud = baseDomainHud && evoUlti ? { ...baseDomainHud, title: evoUlti } : baseDomainHud;
  const laughing = effectivePhase === 'wrong' && Boolean(bossLine?.laugh);
  const charging = !isGhostMode && Boolean(parryCharge) && !combatPhase;
  const accent = battleAccent(!isGhostMode && isStageClear, promoting, bonusTags, effectivePhase === 'corrected');
  const lowHearts = hearts === 1 && !knockedDown && !finished;
  const hpRatio = currentSeals.length > 0 ? hp / currentSeals.length : 1;
  const bossHpState = isGhostMode || hp === 0 ? undefined : hp === 1 && currentSeals.length > 1 ? 'critical' : hpRatio <= 0.5 ? 'cracked' : undefined;
  const bossDamage: BossDamage = bossHpState === 'critical' ? 2 : bossHpState === 'cracked' ? 1 : 0;
  const bossUltimate = effectivePhase === 'wrong' && (isGhostMode ? Boolean(ghostPressure && ghostAttackIsUltimate(ghostPressure.seq)) : Boolean(rageUltimate));
  // Second phase: half the armor is gone, the boss burns with rage (aura, eyes, harder music, heavier moves).
  const phaseTwo = !isGhostMode && !finished && bossDamage >= 1;
  // ?classic=1 keeps the old art; read after mount so the server and the first client render agree.
  const [classic, setClassic] = useState(false);
  // In its second phase the boss fires the stronger form of its ultimate.
  const ultInfoOf = (id: BossUltimateId) => classic ? (phaseTwo ? BOSS_ULTIMATES_P2 : BOSS_ULTIMATES)[id] : BOSS_ULTI_DATA[id][phaseTwo ? 1 : 0];
  const bossUltInfo = bossUltimate && !isGhostMode ? ultInfoOf(bossUltimateFor(stage.id)) : null;
  // The name of the boss's ordinary move, so each of its five reads as its own attack.
  const bossMoveInfo = !classic && !isGhostMode && effectivePhase === 'wrong' && !bossUltimate && effectiveBossSkill ? BOSS_MOVE_DATA[effectiveBossSkill] : null;
  // Warning: one more miss fires the boss's ultimate.
  const rageReady = !isGhostMode && !finished && rage >= RAGE_MAX - 1;
  // The boss's last armor plate: the arena darkens and the music slows for the final word.
  const finalBlow = !isGhostMode && !finished && hp === 1 && currentSeals.length > 1;
  // Hero ultimate gauge: fills over the 5 right answers that lead to the next transformation.
  const ultiCharge = (streak % 5) / 5;
  // One cast title at a time, top-centre between the fighters: transformation, hero ultimate or boss ultimate.
  const castTitle = transformFx && !transformFx.evo ? { key: 'tf' + transformFx.id, name: transformFx.name, color: transformFx.color }
    : ultiDef ? { key: 'hu' + effectiveEventKey, name: evoUlti ?? ultiDef.title, color: heroPaletteFor(ultiDef.id, actorForm)?.[2] ?? ultiDef.glowColor }
    : bossUltInfo ? { key: 'bu' + effectiveEventKey, name: bossUltInfo.name, color: bossUltInfo.colors[1] }
    : null;
  const shadowBoss = !isGhostMode && Boolean(shadowBossId) && shadowBossId === stage.id && stageIndex === sizes.length - 1;
  const bossName = shadowBoss ? HIDDEN_BOSS_PREFIX + stage.name : stage.name;
  const rhythmFlow = (effectivePhase === 'first-correct' || effectivePhase === 'corrected') && Boolean(bonusTags?.includes('rhythm'));

  const clearAnimMs = canHoldStageClear
    ? heroAttackDurationMs(
      resolveCombo({ heroSkillSpec, heroSkill, heroForm: actorForm, warriorId: actorWarriorId, isStageClear: true }),
      keyboardOpen,
      true,
      heroSkillSpec?.warriorId ?? actorWarriorId,
      pacing,
      ultiTurnAway,
      true,
      fxTuning?.staggerMaxMs ?? 0,
    )
    : MELEE_DURATION_ULTIMATE_MS;

  useEffect(() => {
    if (canHoldStageClear) {
      if (holdKeyRef.current !== effectiveEventKey) {
        holdKeyRef.current = effectiveEventKey;
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
        holdTimerRef.current = setTimeout(() => {
          holdTimerRef.current = null;
          setSettledStageIndex(rawStageIndex);
        }, clearAnimMs + Math.max(stageClearDurationMs, STAGE_CLEAR_PAUSE_MS));
      }
      return;
    }
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdKeyRef.current = '';
    if (settledStageIndex !== rawStageIndex) {
      setSettledStageIndex(rawStageIndex);
    }
  }, [canHoldStageClear, effectiveEventKey, rawStageIndex, settledStageIndex, stageClearDurationMs, clearAnimMs]);

  useEffect(() => () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
  }, []);

  useEffect(() => {
    const el = arenaRef.current;
    if (!el) return;
    const updateSize = (w: number, h: number) => {
      const nextW = Math.round(w);
      const nextH = Math.round(h);
      if (arenaSizeRef.current.width !== nextW || arenaSizeRef.current.height !== nextH) {
        arenaSizeRef.current = { width: nextW, height: nextH };
        setArenaSize({ width: nextW, height: nextH });
      }
    };
    updateSize(el.clientWidth, el.clientHeight);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keyboard open: expose the height of the area left above the keyboard so the arena keeps its full size
  // whenever it fits (CSS only shrinks it on screens too short to show both the arena and the input).
  // iOS sends these on every frame of a scroll or a keyboard animation. Each write used to land even when nothing
  // had changed, and moved the pinned cockpit with `top` (a layout and repaint of the whole scene, canvases
  // included): a busy main thread (an ultimate) made it lag and jump. Now only changes are written, the cockpit
  // moves with a transform (--vv-top), and the arena's own height (--vv-arena-h) never changes mid-exchange.
  useEffect(() => {
    const scene = sceneRef.current;
    const viewport = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!scene) return;
    if (!keyboardOpen || !viewport) {
      scene.style.removeProperty('--vv-h');
      scene.style.removeProperty('--vv-top');
      scene.style.removeProperty('--vv-arena-h');
      return;
    }
    const write = (name: string, value: string) => {
      if (scene.style.getPropertyValue(name) !== value) scene.style.setProperty(name, value);
    };
    const update = () => {
      const height = Math.round(viewport.height) + 'px';
      write('--vv-h', height);
      write('--vv-top', Math.round(viewport.offsetTop) + 'px');
      if (!drivingRef.current) write('--vv-arena-h', height);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
    // `driving`: the arena height catches up once the exchange is over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyboardOpen, driving]);

  // Pinned cockpit (same screens as the fixed layout in the stylesheet): nothing behind it may scroll into view.
  useEffect(() => {
    if (!keyboardOpen || !window.matchMedia('(max-width: 640px), (orientation: landscape) and (max-height: 520px)').matches) return;
    return lockPageScroll(document, () => sceneRef.current?.querySelector(`.${styles.controls}`) ?? null);
  }, [keyboardOpen]);

  useEffect(() => {
    if (!isGhostMode || !ghostOpponent) {
      prevGhostAttackSeqRef.current = ghostOpponent?.attackSeq ?? 0;
      setGhostPressure(null);
      return;
    }
    const seq = ghostOpponent.attackSeq;
    if (ghostAttackShouldFire({ seq, prevSeq: prevGhostAttackSeqRef.current, ghostCompleted, handled, finished, force: Boolean(ghostOpponent.forceAttackFx) })) {
      prevGhostAttackSeqRef.current = seq;
      const ultimate = ghostAttackIsUltimate(seq);
      const skill = selectBossSkill('spectral_lich', seq);
      setGhostPressure({ seq, skill });
      audioManager.playBossMove(ultimate ? bossUltimateFor('spectral_lich') : skill, ultimate);
      if (ghostPressureTimer.current) clearTimeout(ghostPressureTimer.current);
      ghostPressureTimer.current = setTimeout(() => {
        ghostPressureTimer.current = null;
        setGhostPressure(null);
      }, ultimate ? 1400 : 700);
    }
  }, [isGhostMode, ghostOpponent, ghostCompleted, handled, finished]);

  useEffect(() => () => {
    if (ghostPressureTimer.current) clearTimeout(ghostPressureTimer.current);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // Streak milestone reached: the new warrior is only revealed now (a "???" flash first), never earlier.
  useEffect(() => {
    const prev = prevShownRef.current;
    prevShownRef.current = shown;
    // Same hero, higher form (Hero chủ lực): a power-up reveal. Same hero, same form: nothing to show.
    if (shown.form < prev.form || (shown.warriorId === prev.warriorId && shown.form === prev.form) || !shown.warriorId) return;
    const def = getWarriorDef(shown.warriorId);
    // A hero with an evolution arc gets its own scene for this star; the rest keep the generic burst.
    const evoStage = shown.warriorId === prev.warriorId ? evolutionStage(shown.warriorId, shown.form) : undefined;
    audioManager.playTransform();
    setTransformFx({
      id: Date.now(), name: def.name, title: def.title, color: HERO_PALETTE[def.id]?.[1] ?? def.primaryColor, form: shown.form,
      evo: evoStage ? { stage: evoStage, tier: shown.form as EvoTier } : undefined,
    });
    if (transformTimer.current) clearTimeout(transformTimer.current);
    transformTimer.current = setTimeout(() => setTransformFx(null), evoStage ? EVOLUTION_MS[shown.form as EvoTier] : HERO_TRANSFORM_MS);
  }, [shown.form, shown.warriorId]);

  // Streak 20: the awakening scene plays once when it starts.
  const wasAwakened = useRef(false);
  useEffect(() => {
    const was = wasAwakened.current;
    wasAwakened.current = awakened;
    if (!awakened || was || !shown.warriorId || shown.form < 4) return;
    const stage = evolutionStage(shown.warriorId, 5);
    if (!stage) return;
    audioManager.playTransform();
    setTransformFx({ id: Date.now(), name: stage.name, title: '', color: stage.c1, form: shown.form, evo: { stage, tier: 5 } });
    if (transformTimer.current) clearTimeout(transformTimer.current);
    transformTimer.current = setTimeout(() => setTransformFx(null), EVOLUTION_MS[5]);
  }, [awakened, shown.form, shown.warriorId]);

  useEffect(() => () => {
    if (exchangeEndTimer.current) clearTimeout(exchangeEndTimer.current);
    if (transformTimer.current) clearTimeout(transformTimer.current);
    if (warriorSwapTimer.current) clearTimeout(warriorSwapTimer.current);
  }, []);

  const [raceLine, setRaceLine] = useState<{ id: number; text: string } | null>(null);
  const raceLeadRef = useRef<{ opponent: string; lead: number } | null>(null);
  const lastOvertakeAt = useRef(-Infinity);
  const raceLineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!isGhostMode || !ghostOpponent) {
      raceLeadRef.current = null;
      lastOvertakeAt.current = -Infinity;
      if (raceLineTimer.current) clearTimeout(raceLineTimer.current);
      setRaceLine(null);
      return;
    }
    const lead = handled / Math.max(1, seals.length) - ghostCompleted / ghostTotal;
    const previous = raceLeadRef.current;
    const sameOpponent = previous?.opponent === ghostOpponent.studentId;
    const now = performance.now();
    if (!sameOpponent) {
      lastOvertakeAt.current = -Infinity;
      if (raceLineTimer.current) clearTimeout(raceLineTimer.current);
      setRaceLine(null);
    }
    raceLeadRef.current = { opponent: ghostOpponent.studentId, lead };
    if (!shouldCelebrateOvertake(sameOpponent ? previous.lead : null, lead, now, lastOvertakeAt.current)) return;
    lastOvertakeAt.current = now;
    setRaceLine({ id: now, text: `Vượt ${displayOpponentName}` });
    audioManager.playBattleCue('overtake');
    if (raceLineTimer.current) clearTimeout(raceLineTimer.current);
    raceLineTimer.current = setTimeout(() => setRaceLine(null), 700);
  }, [isGhostMode, ghostOpponent, handled, seals.length, ghostCompleted, ghostTotal, displayOpponentName]);
  useEffect(() => () => {
    if (raceLineTimer.current) clearTimeout(raceLineTimer.current);
  }, []);

  // Music follows the fight: faster when the boss is on its last armor plate, an extra melody on a hot streak.
  const lowHpMusic = !finished && (lowHearts || (!isGhostMode && bossHpState === 'critical'));
  const hypeMusic = !finished && (streak >= 5 || phaseTwo);
  useEffect(() => {
    audioManager.setMusicMood({ lowHp: lowHpMusic, hype: hypeMusic, final: finalBlow });
  }, [lowHpMusic, hypeMusic, finalBlow]);
  useEffect(() => () => audioManager.setMusicMood({ lowHp: false, hype: false }), []);

  // Phase two gets one visual entrance after the blow that broke half the armor.
  const [phaseFx, setPhaseFx] = useState<string | null>(null);
  const phaseShownRef = useRef('');
  const duelRoarRef = useRef(() => {});
  const phaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const key = stage.id + ':' + stageIndex;
    if (!phaseTwo) { phaseShownRef.current = ''; return; }
    if (driving || phaseShownRef.current === key) return;
    const wait = setTimeout(() => {
      if (drivingRef.current || phaseShownRef.current === key) return;
      phaseShownRef.current = key;
      audioManager.playBossWarning();
      duelRoarRef.current();
      setPhaseFx(key);
      if (phaseTimer.current) clearTimeout(phaseTimer.current);
      phaseTimer.current = setTimeout(() => setPhaseFx(null), 800);
    }, 260);
    return () => clearTimeout(wait);
  }, [phaseTwo, driving, stage.id, stageIndex]);
  useEffect(() => {
    setPhaseFx(null);
    if (phaseTimer.current) clearTimeout(phaseTimer.current);
  }, [effectiveEventKey, stage.id, stageIndex]);
  useEffect(() => () => {
    if (phaseTimer.current) clearTimeout(phaseTimer.current);
  }, []);

  // The arena breaks up as the fight gets heavier (knockdowns, ultimates); a new boss gets a fresh arena.
  const [arenaWear, setArenaWear] = useState(0);
  const wearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    // A wear step still waiting belongs to the boss that just left.
    if (wearTimer.current) clearTimeout(wearTimer.current);
    wearTimer.current = null;
    setArenaWear(0);
  }, [stage.id, stageIndex]);
  useEffect(() => () => {
    if (wearTimer.current) clearTimeout(wearTimer.current);
  }, []);
  // The static stage: three backdrop layers and the battle damage, painted once per change.
  // The three backdrop layers are painted once per boss and kept; a new level of wear only paints the wear over them.
  // Re-painting all three (thousands of fillRects) into a fresh canvas used to land a few frames after every
  // ultimate, while the hero was still turning back: a main-thread stall that Safari showed as a hitch.
  useEffect(() => {
    const ctx = stageRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 480, 78);
    ctx.drawImage(stageBase(stage.id), 0, 0);
    const wear = isGhostMode ? 0 : arenaWear;
    if (wear > 0) {
      const layer = stageScratch();
      drawArenaWear(layer, stage.id, wear, performance.now());
      ctx.drawImage(layer, 0, 0);
    }
  }, [arenaWear, stage.id, isGhostMode]);

  // Perfect dodge: a short slow-motion sidestep.
  const [dodgeFx, setDodgeFx] = useState<string | null>(null);
  useEffect(() => {
    if (!dodgeKey) return;
    setDodgeFx(dodgeKey);
    const timer = setTimeout(() => setDodgeFx((cur) => (cur === dodgeKey ? null : cur)), 950);
    return () => clearTimeout(timer);
  }, [dodgeKey]);

  // The boss canvas is redrawn every frame while an exchange plays (from the tick below) and at ~20 fps in
  // between, so it keeps breathing, laughing, powering up, getting back up and leaking energy from its cracks.
  useEffect(() => setClassic(classicBattle()), []);
  const [camAllowed, setCamAllowed] = useState(false);
  useEffect(() => setCamAllowed(cameraAllowed()), []);
  // The boss's painted look (cracks, rage) is held while an exchange plays: a hit that crosses a damage
  // threshold would otherwise need every pose of the new look painted on the main thread mid-fight. The
  // new look lands once the exchange is over, and the warm-up below then paints it while idle.
  const [bossLook, setBossLook] = useState({ damage: bossDamage, enraged: phaseTwo });
  const lookStageRef = useRef(stage.id);
  useEffect(() => {
    const newBoss = lookStageRef.current !== stage.id;
    lookStageRef.current = stage.id;
    if (driving && !newBoss) return;
    setBossLook((cur) => (cur.damage === bossDamage && cur.enraged === phaseTwo ? cur : { damage: bossDamage, enraged: phaseTwo }));
  }, [driving, stage.id, bossDamage, phaseTwo]);
  /** The boss's body in the duel between two answers, or in the short act before a blow; null: its usual acting. */
  const duelBossRef = useRef<DuelFrame | null>(null);
  const bossDrawRef = useRef({ stageId: stage.id, damage: bossLook.damage, ghost: isGhostMode, enraged: bossLook.enraged, shadow: shadowBoss, classic, charging, reducedMotion });
  bossDrawRef.current = { stageId: stage.id, damage: bossLook.damage, ghost: isGhostMode, enraged: bossLook.enraged, shadow: shadowBoss, classic, charging, reducedMotion };
  // Every pose of the boss on stage is painted while idle, before the fight asks for it. A hit changes
  // the boss's damage mid-exchange; repainting every pose on the main thread then lands on the hero's
  // retreat (a Safari hitch), so the warm-up waits until the exchange has finished playing.
  useEffect(() => {
    if (driving) stopHdBossWarm();
    if (driving || classic || isGhostMode) return;
    if (getBattleTuning().heroArtStyle === 'roblox3d') return warmBoss3DFrames(BOSS_3D_HERO[stage.id], stage.id, bossLook.enraged);
    const id = setTimeout(() => {
      prewarmHdBoss(stage.id, { damage: bossLook.damage, enraged: bossLook.enraged, shadow: shadowBoss });
    }, 400);
    return () => clearTimeout(id);
  }, [driving, classic, isGhostMode, stage.id, bossLook, shadowBoss]);
  useEffect(() => () => {
    if (victoryGrooveTimer.current) clearTimeout(victoryGrooveTimer.current);
  }, []);

  // Pre-bake Hero Living Rhythm frames during browser idle time (max 1 frame/idle slice).
  const livingWarriorSeed = hashSeed(displayWarriorId ?? 'hero');
  useEffect(() => {
    if (driving || classic || isGhostMode || battleMode === 'simple' || getBattleTuning().heroArtStyle !== 'roblox3d' || !displayWarriorId) {
      return;
    }
    return warmHero3DLivingFrames(displayWarriorId, displayForm, undefined, livingWarriorSeed);
  }, [driving, classic, isGhostMode, battleMode, displayWarriorId, displayForm, livingWarriorSeed]);

  // The hero's own flinches, falls and get-ups, painted before the first blow asks for them.
  useEffect(() => {
    if (driving) return;
    return warmHero3DHurtFrames(displayWarriorId, displayForm);
  }, [driving, displayWarriorId, displayForm]);

  // Down after the exchange: get back up, or stay on one knee until a right answer revives the hero.
  // Not while an exchange is about to start: the blow that takes the last heart has not landed yet.
  const heroDown = !driving && (!combatPhase || settledExchangeKey === currentExchangeKey) && (heroHurting || knockedDown);
  useEffect(() => {
    if (!heroDown) return;
    let drawn = '';
    const draw = () => {
      const now = performance.now();
      const hurt = heroHurtRef.current;
      const down = hurt.downAt !== null;
      const frame = down
        ? hurtFrameOnFloor({ ms: now - hurt.downAt!, floored: hurt.floored, beaten: knockedDown, still: reducedMotion })
        : knockedDown ? kneelFrame(reducedMotion ? 0 : now) : null;
      const heroEl = heroContainerRef.current;
      if (!frame) {
        heroHurtRef.current = HERO_STANDING;
        if (heroEl) heroEl.style.transform = 'translate3d(0px, 0px, 0)';
        setHeroHurting(false);
        return;
      }
      if (down && heroEl) heroEl.style.transform = `translate3d(${hurtHomeward(hurt, now, knockedDown).toFixed(2)}px, 0px, 0)`;
      const key = `${frame.act}:${frame.slot}`;
      const ctx = heroCanvasRef.current?.getContext('2d');
      if (key === drawn || !ctx) return;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      if (drawHero3DToCanvas(ctx, { warriorId: displayWarriorId ?? '', form: displayForm, pose: 'idle', hurtFrame: frame })) drawn = key;
    };
    draw();
    const id = setInterval(draw, 40);
    return () => clearInterval(id);
  }, [heroDown, knockedDown, reducedMotion, displayWarriorId, displayForm]);

  const gatherColor = useRef(warriorColor);
  gatherColor.current = warriorColor;
  // One right answer from the ultimate: spin the weapon, then hold a gathering stance until the next word is in.
  const exchangePending = combatPhase && settledExchangeKey !== currentExchangeKey;
  const powering = !driving && !exchangePending && !heroHurting && !knockedDown && !finished && !replay && !victoryGroove && !transformFx
    && battleMode !== 'simple' && isGatherStreak(streak);
  /** The answer that fires that ultimate: its wind-up goes on from the stance. */
  const fromGather = !replay && battleMode !== 'simple' && isGatherStreak(streak - 1);
  useEffect(() => {
    if (driving || battleMode === 'simple' || streak % 5 < 3) return;
    const stops = [warmHero3DGatherFrames(displayWarriorId, displayForm), warmHero3DFace(displayWarriorId, displayForm)];
    return () => stops.forEach((stop) => stop());
  }, [driving, battleMode, streak, displayWarriorId, displayForm]);
  useEffect(() => {
    if (!powering) return;
    const from = performance.now();
    if (!reducedMotion) audioManager.playBattleCue('gather');
    const draw = () => {
      const ms = performance.now() - from;
      const ctx = heroCanvasRef.current?.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      drawHero3DToCanvas(ctx, { warriorId: displayWarriorId ?? '', form: displayForm, pose: 'idle', gatherFrame: gatherFrameAt(ms, reducedMotion) });
      drawStreakGather(ctx, reducedMotion ? 0 : ms, reducedMotion ? 1 : Math.min(1, ms / SPIN_MS), gatherColor.current);
    };
    draw();
    if (reducedMotion) return;
    const id = setInterval(draw, 40);
    return () => clearInterval(id);
  }, [powering, reducedMotion, displayWarriorId, displayForm]);

  // The duel between two answers (see duel-director): the fighters go on fighting while the student listens and types.
  const duelSetting = useDuelSetting();
  const actsReady = duelSetting.playing && !isGhostMode && !classic && !reducedMotion && battleMode !== 'simple'
    && !killed('duel') && getBattleTuning().heroArtStyle === 'roblox3d';
  const duelReady = actsReady && !replay && !slowMotion;
  const duelling = duelReady && !driving && !exchangePending && !heroHurting && !knockedDown && !finished && !victoryGroove && !transformFx;
  const cheering = actsReady && victoryGroove && cheerMs > 0 && !driving && !knockedDown && !transformFx;
  // The short show is painted while the word that beats this boss is being typed, the full one on the result screen
  // before its replay.
  const curtain = finished && opened && !isStageClear;
  const cheerSoon = actsReady && !driving && !victoryGroove && (curtain || (!finished && hp === 1));
  useEffect(() => {
    if (!cheerSoon) return;
    return warmHero3DCheerFrames(displayWarriorId, displayForm, curtain);
  }, [cheerSoon, curtain, displayWarriorId, displayForm]);
  useEffect(() => {
    if (!cheering) return;
    const from = performance.now();
    let drawn = '';
    const draw = () => {
      const frame = cheerFrameAt(performance.now() - from, cheerMs);
      const ctx = heroCanvasRef.current?.getContext('2d');
      if (!frame || !ctx) return;
      const key = `${frame.act}:${frame.slot}`;
      if (key !== drawn && drawHero3DToCanvas(ctx, { warriorId: displayWarriorId ?? '', form: displayForm, pose: 'idle', cheerFrame: frame })) drawn = key;
    };
    draw();
    const id = setInterval(draw, 24);
    return () => clearInterval(id);
  }, [cheering, cheerMs, displayWarriorId, displayForm]);
  const fightStyle = hurtStyleOf((WARRIOR_WEAPON as Record<string, string>)[displayWarriorId ?? '']);
  // The camera zooms, pans and shakes in cinematic only, and only where the duel plays; normal keeps a fixed view.
  const cameraOn = camAllowed && duelReady && battleMode === 'cinematic';
  /** The last word was parried: a right answer to this one is a counter. */
  const [counterArmed, setCounterArmed] = useState(false);
  const answering = !combatPhase && effectivePhase !== 'review' && !finished;
  const moment: DuelMoment | null = !duelReady || !answering ? null
    : charging ? 'parry' : powering ? null : counterArmed ? 'counter' : weakPoint ? 'break'
      : streak % 5 === 2 ? 'notch1' : streak % 5 === 3 ? 'notch2' : null;
  const chargeSinceRef = useRef(0);
  useEffect(() => { if (charging) chargeSinceRef.current = performance.now(); }, [charging, parryCharge?.key]);
  const duelFactsRef = useRef({ listening: false, answering: false, keys: 0, moment: null as DuelMoment | null, windowMs: 1, enraged: false, lastStand: false, streak: 0 });
  duelFactsRef.current = { listening: effectivePhase === 'listening', answering, keys: keysTyped, moment, windowMs: parryCharge?.windowMs ?? 1, enraged: phaseTwo, lastStand: lowHearts, streak };
  const drawBossRef = useRef<(now: number) => void>(() => {});
  const duelHeroKeyRef = useRef('');
  const duel = useDuelLoop({
    active: duelling,
    heroBusy: powering,
    hero: { warriorId: displayWarriorId, form: displayForm },
    boss: { warriorId: BOSS_3D_HERO[stage.id], bossId: stage.id, glowEyes: bossLook.enraged },
    keyboardOpen,
    color: moment ? MOMENT_COLOR[moment] : warriorColor,
    mage: fightStyle === 'mage',
    input: (now) => {
      const f = duelFactsRef.current;
      const spun = now - chargeSinceRef.current - SPIN_MS;
      return {
        listening: f.listening, apart: !f.answering, keys: f.keys, moment: f.moment, enraged: f.enraged, lastStand: f.lastStand, heavy: fightStyle === 'heavy',
        bossDown: lastBossPoseRef.current === 'fall',
        spent: spun / Math.max(1, f.windowMs - SPIN_MS),
      };
    },
    // Charging, it first spins its weapon and gathers like a hero before an ultimate; then it looms where it stands (unless the hero
    // is gathering too: then the two face each other).
    bossBusy: () => bossAfterRef.current !== null || (duelFactsRef.current.moment === 'parry' && (powering || performance.now() - chargeSinceRef.current < SPIN_MS)),
    drawHero: (frame, now) => {
      const notch = duelFactsRef.current.moment === 'notch1' ? 0.4 : duelFactsRef.current.moment === 'notch2' ? 0.75 : 0;
      const key = `${displayWarriorId}:${displayForm}:${frame.act}:${frame.slot}`;
      const ctx = heroCanvasRef.current?.getContext('2d');
      if (!ctx || (!notch && key === duelHeroKeyRef.current)) return;
      if (!drawHero3DToCanvas(ctx, { warriorId: displayWarriorId ?? '', form: displayForm, pose: 'idle', duelFrame: frame })) return;
      // Burning embers change every frame, so the still pose under them is painted again once they are out.
      duelHeroKeyRef.current = notch ? '' : key;
      if (notch) drawStreakGather(ctx, now, notch, gatherColor.current);
    },
    drawBoss: (now) => drawBossRef.current(now),
    bossFrameRef: duelBossRef,
    move: setTransform,
    still: cameraStill,
    // The word being read always comes first.
    cue: (cue) => {
      if (cue === 'slam' && cameraOn) shakeCamera(camRef.current, SHAKE.slam, performance.now());
      // Throwing the other off is seen, not heard: it comes every few seconds while the student types.
      if (cue !== 'key' && cue !== 'shove' && !duelFactsRef.current.listening) audioManager.playBattleCue(cue);
    },
    arenaRef, heroRef: heroContainerRef, bossRef: bossContainerRef, heroCanvasRef, bossCanvasRef: bossRef, fxCanvasRef: duelFxRef,
  });
  duelRoarRef.current = () => { if (duelReady) duel.director.current?.roar(); };
  useEffect(() => { duelHeroKeyRef.current = ''; }, [duelling]);
  useEffect(() => {
    if (!duelling) return;
    const stopHero = powering ? () => {} : warmDuelFrames({ warriorId: displayWarriorId, form: displayForm });
    const stopBoss = warmDuelFrames({ warriorId: BOSS_3D_HERO[stage.id], form: 4, bossId: stage.id, glowEyes: bossLook.enraged });
    return () => { stopHero(); stopBoss(); };
  }, [duelling, powering, displayWarriorId, displayForm, stage.id, bossLook.enraged]);
  // Each moment is announced once, by its own sound, as soon as the word has been read.
  const momentKey = moment && duelling && effectivePhase !== 'listening' ? `${moment}:${eventKey.split(':')[0]}` : '';
  const momentHeardRef = useRef('');
  useEffect(() => {
    if (!momentKey || momentHeardRef.current === momentKey) return;
    momentHeardRef.current = momentKey;
    const kind = momentKey.split(':')[0] as DuelMoment;
    if (kind !== 'parry') audioManager.playBattleCue(kind);
  }, [momentKey]);
  const spentFx = (kind: DuelFxKind, x: number, y: number, color: string) => {
    if (!duelReady) return;
    placeFx({ fxCanvasRef: duelFxRef, move: setTransform }, x, y);
    duel.fx.current?.add(kind, performance.now(), color);
  };

  // The camera has its own loop: it keeps easing and shaking through a hit-stop and after an exchange ends.
  useEffect(() => {
    const world = worldRef.current;
    if (!cameraOn || !world) return;
    const cam = camRef.current;
    let rafId = 0;
    let last = 0;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = last ? now - last : 16;
      last = now;
      const { moment: held, answering: open, keys } = duelFactsRef.current;
      const fight = camFightRef.current;
      const kind: ShotKind = drivingRef.current ? fight.kind
        : held === 'parry' || held === 'counter' || held === 'break' ? held
          : open && keys === 0 ? 'duel' : 'rest';
      easeCamera(cam, shotFor(kind, fight.heroX, fight.bossX, fight.hits), dt);
      const { width, height } = arenaSizeRef.current;
      setTransform(world, cameraTransform(cam, width, height, now));
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      Object.assign(cam, newCamera());
      setTransform(world, 'none');
    };
  }, [cameraOn]);

  // Hero Living Rhythm loop (~13 fps throttled rAF, 0 WebGL realtime in rAF).
  const livingInputsRef = useRef({
    charging: false,
    listening: false,
    lowHearts: false,
    knockedDown: false,
    finalBlow: false,
    flourishActive: false,
    victoryGroove: false,
    streak: 0,
  });
  livingInputsRef.current = {
    charging,
    listening: effectivePhase === 'listening',
    lowHearts,
    knockedDown: heroDown || powering || duelling || cheering,
    finalBlow,
    flourishActive: Boolean(transformFx),
    victoryGroove,
    streak,
  };
  useEffect(() => {
    if (isGhostMode || classic || getBattleTuning().heroArtStyle !== 'roblox3d' || !displayWarriorId) return;
    if (!shouldRunLivingLoop({ driving, reducedMotion, hidden: typeof document !== 'undefined' && document.hidden, battleMode })) {
      return;
    }

    let rafId = 0;
    let lastTickAt = 0;
    let lastDrawKey = '';
    const startedAt = performance.now();
    const STEP_MS = 76; // ~13 fps

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (
        !shouldRunLivingLoop({
          driving: drivingRef.current,
          reducedMotion,
          hidden: document.hidden,
          battleMode,
        })
      ) {
        return;
      }

      if (now - lastTickAt >= STEP_MS) {
        lastTickAt = now;
        const inputs = livingInputsRef.current;
        const mode = resolveHeroLivingState({
          driving: drivingRef.current,
          reducedMotion,
          hidden: document.hidden,
          battleMode,
          victoryGroove: inputs.victoryGroove,
          charging: inputs.charging,
          bossLaughing: lastBossPoseRef.current === 'laugh',
          listening: inputs.listening,
          lowHearts: inputs.lowHearts,
          knockedDown: inputs.knockedDown,
          finalBlow: inputs.finalBlow,
          flourishActive: inputs.flourishActive,
          streak: inputs.streak,
        });
        if (mode !== 'static') {
          const elapsed = now - startedAt;
          const period = LIVING_PERIOD_MS[mode];
          const phaseSlot = toLivingPhaseSlot((elapsed % period) / period);
          const blink = isBlinkFrame(elapsed, livingWarriorSeed);
          const drawKey = `${displayWarriorId}:${displayForm}:${mode}:${phaseSlot}:${blink ? 1 : 0}`;
          if (drawKey !== lastDrawKey) {
            const ctx = heroCanvasRef.current?.getContext('2d');
            if (
              ctx &&
              drawHero3DLivingFrame(ctx, {
                warriorId: displayWarriorId,
                form: displayForm,
                mode,
                phaseSlot,
                blink,
              })
            ) {
              lastDrawKey = drawKey;
            }
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!rafId && shouldRunLivingLoop({ driving: drivingRef.current, reducedMotion, hidden: false, battleMode })) {
        lastTickAt = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [driving, reducedMotion, battleMode, isGhostMode, classic, displayWarriorId, displayForm, livingWarriorSeed]);

  useEffect(() => {
    if (driving || classic || isGhostMode || getBattleTuning().heroArtStyle !== 'roblox3d' || !actorWarriorId) return;
    // Warm this warrior's whole move kit while the arena is idle. Waiting until the answer starts to know the
    // combo is too late: the first WebGL cache misses would land on the dash and hitch the ultimate.
    const moves = Array.from(new Set([...(getWarriorKit(actorWarriorId, actorForm)?.techniques.map(({ move }) => move) ?? []), 'finisher' as const]));
    return warmHero3DUltiFrames(actorWarriorId, actorForm, moves);
  }, [driving, classic, isGhostMode, actorWarriorId, actorForm]);
  // The cleared boss whose sprite has come apart: nothing redraws it until the next boss (or a new exchange).
  const defeatRef = useRef<{ stop: () => void } | null>(null);
  const endDefeat = () => {
    defeatRef.current?.stop();
    defeatRef.current = null;
    boss3dDrawKeyRef.current = '';
  };
  useEffect(() => endDefeat, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isStageClear) endDefeat();
  }, [stage.id, stageIndex, isStageClear]); // eslint-disable-line react-hooks/exhaustive-deps
  const marksRef = useRef<HTMLCanvasElement>(null);
  const marksState = useRef<MarkState>({ ...NO_MARKS, count: marksAt(streak) });
  const marksDrawn = useRef('');
  const markColors = heroRamp(heroPaletteFor(shown.warriorId, shown.form) ?? [warriorColor, warriorColor, '#ffffff'], shown.warriorId);
  const markId = markGlyph(elementOf(getWarriorKit(shown.warriorId)?.finisherFx), schoolOf(shown.warriorId));
  const marksLook = useRef({ id: markId, colors: markColors });
  marksLook.current = { id: markId, colors: markColors };
  /** Repaints the brands on the boss only when something about them changed or is still playing. */
  const paintMarks = (now: number) => {
    const canvas = marksRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const m = marksState.current;
    const { id, colors } = marksLook.current;
    const moving = marksMoving(m, now);
    // On its back the boss hides them (they would float over it); a fresh stamp or the ultimate's chain still plays.
    const down = !moving && ['fall', 'defeated'].includes(lastBossPoseRef.current);
    const gone = down || Boolean(defeatRef.current) || m.count === 0 || (!moving && Boolean(m.burstAt || m.fadeAt));
    const key = moving ? '' : gone ? 'none' : `${id}:${m.count}:${colors?.join()}`;
    if (key && key === marksDrawn.current) return;
    marksDrawn.current = key;
    const full = !gone && !moving && m.count === MARKS_MAX;
    if (full !== (canvas.dataset.full !== undefined)) {
      if (full) canvas.dataset.full = '1';
      else delete canvas.dataset.full;
    }
    if (gone || !colors) ctx.clearRect(0, 0, canvas.width, canvas.height);
    else drawMarks(ctx, id, [colors[0], markInk(colors[2]), colors[4]], m, now, reducedMotion);
  };
  useEffect(() => {
    // At rest the brands simply match the streak (a new match, a resumed one, a skipped exchange); an answer whose
    // exchange has not finished yet is branded by its last blow, not before.
    if (combatPhase && settledExchangeKey !== currentExchangeKey) return;
    marksState.current = { ...NO_MARKS, count: marksAt(streak) };
    paintMarks(performance.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combatPhase, settledExchangeKey, currentExchangeKey, streak, markId, markColors?.join(), stage.id, reducedMotion]);

  // The effects get the boss's real shape while the arena is at rest (reading a canvas back mid-fight would be a hitch).
  // A new boss drops the old one's shape at once; a boss busy in another pose is read when it stands idle again.
  useEffect(() => vfxRef.current?.boss(null, 0, 0, 1), [stage.id, classic]);
  useEffect(() => {
    if (driving || isGhostMode || isStageClear) return;
    let id = 0;
    const read = () => {
      const canvas = bossRef.current;
      const hero = heroCanvasRef.current;
      if (!canvas || !hero || lastBossPoseRef.current !== 'idle') {
        id = window.setTimeout(read, 450);
        return;
      }
      // Mid-duel its body is anywhere: the effects are given the standing one.
      let shape = canvas;
      if (duelBossRef.current) {
        const still = document.createElement('canvas');
        still.width = canvas.width;
        still.height = canvas.height;
        const g = still.getContext('2d');
        if (g && drawHero3DToCanvas(g, { warriorId: BOSS_3D_HERO[stage.id], form: 4, pose: 'idle', frame: 0, bossId: stage.id, glowEyes: bossDrawRef.current.enraged })) shape = still;
      }
      vfxRef.current?.boss(shape, canvas.offsetWidth, canvas.offsetHeight, Math.max(1, Math.round(hero.offsetWidth / 64)));
    };
    id = window.setTimeout(read, 450);
    return () => window.clearTimeout(id);
  }, [driving, isGhostMode, isStageClear, stage.id, classic, keyboardOpen]);

  const drawBossFrame = (now: number) => {
    paintMarks(now);
    if (defeatRef.current) return;
    const cur = bossDrawRef.current;
    if (cur.ghost || killed('boss')) return;
    if (!cur.classic && getBattleTuning().heroArtStyle === 'roblox3d') {
      const canvas = bossRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== 256 || canvas.height !== 192) {
        canvas.width = 256;
        canvas.height = 192;
        boss3dDrawKeyRef.current = '';
      }
      const reel = bossReelRef.current;
      const sinceHitMs = now - reel.at;
      // Charging a parry-able blow, the boss does what a hero one answer from its ultimate does: spins and gathers.
      const duel = duelBossRef.current;
      const gather = !duel && cur.charging && lastBossPoseRef.current === 'flex'
        ? gatherFrameAt(now - bossPoseSinceRef.current, cur.reducedMotion) : null;
      const acting = gather || duel ? null : bossFrameAt({
        pose: lastBossPoseRef.current, poseMs: now - bossPoseSinceRef.current,
        sinceHitMs, hitIndex: reel.index, struck: reel.struck, spans: reel.spans, fallMs: BOSS_FALL_MS,
      });
      const frame = gather || acting || duel || cur.enraged ? 0 : lastStepRef.current % 2;
      // One short flash as the blow lands, then the body itself does the telling.
      const flash = acting?.act === 'hit' && sinceHitMs < HURT_FLASH_MS;
      const drawKey = `${cur.stageId}:${cur.enraged}:${duel ? `duel:${duel.act}:${duel.slot}` : gather ? `gather:${gather.act}:${gather.slot}` : acting ? `${acting.act}:${acting.kind}:${acting.slot}` : `idle:${frame}`}:${flash}`;
      if (boss3dDrawKeyRef.current === drawKey) return;
      if (drawHero3DToCanvas(ctx, {
        warriorId: BOSS_3D_HERO[cur.stageId], form: 4, pose: 'idle',
        frame, bossFrame: acting, gatherFrame: gather, duelFrame: duel, glowEyes: cur.enraged, bossId: cur.stageId,
      })) {
        if (flash) paintBossHurtFlash(ctx, 0, 0.55);
        boss3dDrawKeyRef.current = drawKey;
        return;
      }
    }
    boss3dDrawKeyRef.current = '';
    (cur.classic ? drawBattleBoss : drawHdBoss)(bossRef.current, cur.stageId, lastBossPoseRef.current, lastStepRef.current, {
      poseMs: now - bossPoseSinceRef.current,
      clockMs: now,
      damage: cur.damage,
      enraged: cur.enraged,
      shadow: cur.shadow,
    });
  };

  drawBossRef.current = drawBossFrame;

  useEffect(() => {
    // Only redraw immediately when boss visual inputs change; the 50ms interval animates idle/charge smoothly
    // without jumping on every unrelated keystroke re-render.
    if (!drivingRef.current) drawBossFrame(performance.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.id, classic, bossHpState, isGhostMode, charging, bossPose]);

  useEffect(() => {
    if (isGhostMode || driving) return;
    const id = setInterval(() => {
      const now = performance.now();
      const after = bossAfterRef.current;
      if (after && now >= after.until) {
        bossAfterRef.current = null;
        if (lastBossPoseRef.current === after.pose) {
          lastBossPoseRef.current = 'idle';
          bossPoseSinceRef.current = now;
          setBossPose('idle');
        }
      }
      drawBossFrame(now);
    }, 50);
    return () => clearInterval(id);
    // drawBossFrame only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGhostMode, driving]);

  useEffect(() => {
    if (finished) { audioManager.stopBattleMusic(); return; }
    audioManager.startBattleMusic(stageIndex);
  }, [stageIndex, finished]);

  useEffect(() => () => audioManager.stopBattleMusic(), []);

  clearedRef.current = cleared;

  useEffect(() => {
    if (isGhostMode || !isStageClear || !['first-correct', 'corrected'].includes(effectivePhase)) return;
    if (lastClearedFxKeyRef.current === effectiveEventKey) return;
    lastClearedFxKeyRef.current = effectiveEventKey;
    lastClearedStageRef.current = stageIndex;
    fxId.current += 1;
    setStageFx({ id: fxId.current, cleared: true });
    if (fxTimer.current) clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setStageFx(null), Math.max(900, stageClearDurationMs));
  }, [isGhostMode, isStageClear, effectivePhase, effectiveEventKey, stageClearDurationMs, stageIndex]);

  useEffect(() => {
    if (isGhostMode) return;
    const last = previousStage.current;
    previousStage.current = stageIndex;
    if (last !== null && stageIndex < last) {
      lastClearedStageRef.current = null;
    }
    if (last === null || stageIndex <= last) return;
    const wasCleared = clearedRef.current[last];
    audioManager.playBossWarning();

    if (!finished) {
      lastHeroPoseRef.current = 'idle';
      lastBossPoseRef.current = 'idle';
      lastStepRef.current = 0;
      setHeroPose('idle');
      setBossPose('idle');
      setStep(0);
    }

    const alreadyClearedFx = wasCleared && lastClearedStageRef.current === last;
    if (!isStageClear || alreadyClearedFx) {
      fxId.current += 1;
      setStageFx({ id: fxId.current, cleared: alreadyClearedFx ? false : wasCleared });
      if (fxTimer.current) clearTimeout(fxTimer.current);
      fxTimer.current = setTimeout(() => setStageFx(null), 900);
    }
  }, [isGhostMode, stageIndex, isStageClear, finished]);

  useEffect(() => () => {
    if (fxTimer.current) clearTimeout(fxTimer.current);
  }, []);

  useEffect(() => {
    const heroEl = heroContainerRef.current;
    const bossEl = bossContainerRef.current;
    const arenaEl = arenaRef.current;

    // The shadow and the sigil stay on the floor under a hero in the air, smaller the higher it is.
    const groundHero = (dy: number, height: number) => {
      const el = heroGroundRef.current;
      if (el) setTransform(el, `translate3d(0px, ${(-dy).toFixed(2)}px, 0) scale(${(1 + Math.max(-0.45, dy / height)).toFixed(3)})`);
    };
    const resetTransforms = () => {
      if (heroEl) {
        const hurt = heroHurtRef.current;
        const away = hurt.downAt === null ? 0 : hurtHomeward(hurt, performance.now(), knockedDown);
        setTransform(heroEl, `translate3d(${away.toFixed(2)}px, 0px, 0)`);
        heroEl.style.removeProperty('filter');
        groundHero(0, 1);
      }
      if (bossEl) {
        setTransform(bossEl, 'translate3d(0px, 0px, 0)');
        bossEl.style.removeProperty('opacity');
      }
      if (arenaEl) setTransform(arenaEl, 'translate3d(0px, 0px, 0)');
    };

    // `quiet`: the exchange is playing. The hero and boss canvases are drawn from refs then, so a pose change only
    // updates the refs: a React state change re-rendered the whole scene (and re-ran CSS) in the middle of the
    // backflip, which on a phone froze the hero in the air and then jumped it to its landing spot.
    const setPoseState = (nextHero: CombatActorPose, nextBoss: BossActorPose, nextStep: number, quiet = false) => {
      const hold = quiet && !isGhostMode;
      if (lastHeroPoseRef.current !== nextHero || (!hold && heroPoseShownRef.current !== nextHero)) {
        lastHeroPoseRef.current = nextHero;
        if (!hold) {
          heroPoseShownRef.current = nextHero;
          setHeroPose(nextHero);
        }
      }
      if (lastBossPoseRef.current !== nextBoss || (!hold && bossPoseShownRef.current !== nextBoss)) {
        if (lastBossPoseRef.current !== nextBoss) bossPoseSinceRef.current = performance.now();
        lastBossPoseRef.current = nextBoss;
        if (!hold) {
          bossPoseShownRef.current = nextBoss;
          setBossPose(nextBoss);
        }
      }
      if (lastStepRef.current !== nextStep) {
        lastStepRef.current = nextStep;
        // Only the ghost actor reads `step` from React; the hero and boss canvases are drawn from refs, so a
        // re-render of the whole scene every 90 ms would just steal frames from the combo.
        if (isGhostMode || (nextStep === 0 && !hold)) setStep(nextStep);
      }
    };

    // At rest the boss stays defeated, powers up while it charges a parry-able blow, or finishes the act it
    // was playing when the last exchange ended (laughing at the hero, getting back up).
    const restingPose = (): BossActorPose => {
      if (finished && opened) return 'defeated';
      if (charging) return 'flex';
      const after = bossAfterRef.current;
      return after && performance.now() < after.until ? after.pose : 'idle';
    };

    const isCombatEvent = ['first-correct', 'corrected', 'wrong'].includes(effectivePhase);
    if (!isCombatEvent) {
      const verdict = pendingVerdictRef.current;
      pendingVerdictRef.current = null;
      if (verdict) reportFrameVerdict(verdict);
      exchangeStartRef.current = { key: '', at: 0 };
      bossReelRef.current.spans = undefined;
      revealRef.current = null;
      setCutawayRun(null);
      // Avoid twitching/resetting hero & boss when the user starts typing while the boss is already charging.
      if (charging && !drivingRef.current && lastBossPoseRef.current === 'flex') {
        return;
      }
      resetTransforms();
      vfxRef.current?.clear();
      setPoseState('idle', restingPose(), 0);
      return;
    }

    const effectiveClear = !isGhostMode && Boolean(isStageClear);
    const exchangeKey = effectiveEventKey + '|' + effectivePhase;
    if (finishedExchangeRef.current === exchangeKey) {
      // Re-run after the exchange finished (e.g. the farewell ultimate just swapped the warrior): stay at rest.
      resetTransforms();
      setPoseState('idle', restingPose(), 0);
      return;
    }

    // The melee exchange (dash in, combo, flip back) is core gameplay, so it always plays — even when the OS
    // asks for reduced motion (e.g. Windows "Show animations" off). Reduced motion only removes screen shake.
    const wrong = effectivePhase === 'wrong';
    const ranged = wrong && effectiveBossSkill ? isRangedBossSkill(effectiveBossSkill) : false;
    const script = resolveCombo({ heroSkillSpec, heroSkill, heroForm: actorForm, warriorId: actorWarriorId, isStageClear: effectiveClear });
    const timeline = wrong ? null : buildComboTimeline(script, combo);
    const heroTiming = wrong
      ? null
      : heroAttackTiming(script, keyboardOpen, effectiveClear || promoting, heroSkillSpec?.warriorId ?? actorWarriorId, pacing, ultiTurnAway, effectiveClear, fxTuning?.staggerMaxMs ?? 0, rhythmFlow ? RHYTHM_SPEEDUP : 1);
    const duration = heroTiming
      ? heroTiming.totalMs
      : bossUltimate
        ? keyboardOpen ? BOSS_ULTIMATE_KEYBOARD_MS : BOSS_ULTIMATE_MS
        : keyboardOpen ? BOSS_ATTACK_KEYBOARD_MS : BOSS_ATTACK_MS;
    const slowK = slowMotion ? SLOW_MOTION : 1;
    const playMs = duration * slowK;
    // Heavy blows (finishing a long word, a crit, a parry, an ultimate, a hot streak) knock the boss off its feet.
    const knockdown = !wrong && !effectiveClear && !isGhostMode && (heavyHit || promoting || Boolean(heroSkillSpec?.isUlti) || streak >= 3);
    bossAfterRef.current = null;
    const finisherFrom = timeline ? timeline.hitAt.length - (script.beats[script.beats.length - 1]?.hits ?? 1) : 0;
    const resolvedHeroSkill: HeroSkillId = heroSkill ?? 'slash';
    const resolvedBossSkill: BossSkillId = effectiveBossSkill ?? selectBossSkill(isGhostMode ? 'spectral_lich' : stage.id, 0);
    const heroBaseX = keyboardOpen ? 0.20 : 0.22;
    const bossBaseX = keyboardOpen ? 0.80 : 0.78;
    // A right answer has the hero on its feet at once; struck again while down, it takes the blow from there.
    if (!wrong) {
      heroHurtRef.current = HERO_STANDING;
      setHeroHurting(false);
    }
    resetTransforms();
    const [arenaBox, heroBox, bossBox] = cameraStill(() => [arenaEl, heroCanvasRef.current, bossRef.current ?? bossEl].map((el) => el?.getBoundingClientRect()));
    // A re-run mid-exchange (e.g. the keyboard closing) resumes the combo instead of replaying it from the start.
    const freshExchange = exchangeStartRef.current.key !== exchangeKey;
    // Cleared only on a new exchange: dropping it earlier would restart the shattered title's animation.
    if (freshExchange && arenaEl) delete arenaEl.dataset.ultiPose;
    if (freshExchange) {
      // Straight out of the duel: the fighters start from where it left them, and a moment ends in an act of its own.
      const left = duel.handoff.current;
      duel.handoff.current = null;
      const from = left && performance.now() - left.at < 250 ? left : null;
      const tags = bonusTags ?? [];
      const act = from && !wrong && !heroSkillSpec?.isUlti && !effectiveClear && !finished && !fromGather
        ? preludeOf({ parried: tags.includes('parry'), countering: counterArmed, weakPoint: tags.includes('weakPoint'), revived: tags.includes('revive'), lastStand: lowHearts })
        : null;
      duelFromRef.current = {
        from, prelude: act, cued: false, passed: false,
        // One plain combo in three opens on the boss's guard.
        blocks: Boolean(from) && !wrong && !act && !heroSkillSpec?.isUlti && !effectiveClear && hashSeed(exchangeKey) % 3 === 0 && (timeline?.hitAt.length ?? 0) > 2,
      };
      duel.fx.current?.clear();
      setCounterArmed(!wrong && tags.includes('parry') && !effectiveClear);
      if (act) audioManager.playBattleCue(act);
      exchangeStartRef.current = { key: exchangeKey, at: performance.now() + (act ? PRELUDE_MS[act] : 0) };
      bossReelRef.current = { at: -Infinity, index: 0, struck: false, spans: bossSpans(playMs, bossUltimate, wrong) };
      setSettledExchangeKey((cur) => (cur === exchangeKey ? null : cur));
    }
    const started = exchangeStartRef.current.at;
    let rafId = 0;
    const pendingCutInFrames = new Set<number>();
    const pendingCutInTimers = new Set<number>();
    // A resumed exchange must not replay the hits (sounds, damage numbers, hit-stop) it already played.
    let lastHitSound = freshExchange ? 0 : -1;
    let posedDrawn = false;
    // The last frame painted mid-exchange was not the standing pose (dash / back-flip / hit): it must be replaced once the exchange ends.
    let heroDirty = false;
    // Share of the exchange after the last blow: the full closing pose, or a short tail when the hero does not turn.
    const ultiPose = ultiPoseShare(ultiTurnAway, effectiveClear);
    let disposed = false;
    let accentSoundPlayed = false;
    // How long the combo itself lasts on screen, without an ultimate's wind-up and closing pose.
    const comboMs = !wrong && heroSkillSpec?.isUlti && heroTiming
      ? heroTiming.segmentsMs ? comboSpanMs(heroTiming, 0) * slowK : playMs * (1 - ULTI_CHARGE - ultiPose)
      : playMs;
    // Hit-stop: the frame freezes for an instant when the finishing blow of a heavy exchange lands.
    const ultiMove = !wrong && Boolean(heroSkillSpec?.isUlti);
    // When the last effect of this very ultimate is spent: the boss stands and takes it all until then, and only then falls.
    const ultiForm = heroSkillSpec?.paletteTier;
    const releaseMs = ultiMove && heroTiming
      ? ultiReleaseMs(scaledTiming(heroTiming, slowK, playMs), { combo: script, turnAway: ultiTurnAway, isStageClear: effectiveClear },
        ultiEffectSpans(heroSkillSpec?.warriorId ?? actorWarriorId, 0, ultiForm) ?? (() => []))
      : 0;
    // Cinematic: a fresh ultimate waits behind its cut-away. The fight's clock starts at infinity until it is revealed.
    const cutaway = freshExchange && ultiMove ? ultiCutawayRef.current : null;
    if (cutaway) {
      exchangeStartRef.current.at = Infinity;
      setCutawayRun(cutaway);
    }
    // The keyboard opening or closing mid cut-away (this effect re-runs) no longer cuts it: it covers the arena only,
    // and on a phone the keyboard is open the whole time, so the close-up keeps playing and the fight waits for it.
    const hitStop = !reducedMotion && !wrong && (heavyHit || effectiveClear || ultiMove);
    let freezeUntil = 0;
    let freezeLen = ULTI_FREEZE_MS;
    const titan = ultiMove && HEAVY_IMPACT_HEROES.has(heroSkillSpec?.warriorId ?? '');
    let hushed = false;
    // Every blow throws the boss back a few pixels and lets it settle; the effects keep aiming at its true place.
    let recoilAt = 0;
    let recoilPx = 0;
    const markAfter = marksAt(streak);
    const strikeMarks = (now: number) => {
      const count = marksState.current.count;
      if (wrong) {
        // A parry released too late costs hearts, not the streak: its marks stay.
        if (markAfter === 0 && count > 0 && !marksState.current.fadeAt) marksState.current = { ...marksState.current, fadeAt: now };
      } else if (ultiMove) marksState.current = { ...NO_MARKS, count, burstAt: now };
      else if (markAfter !== count) marksState.current = { ...NO_MARKS, count: markAfter, stampedAt: now };
      paintMarks(now);
    };
    let slowUntil = 0;
    let lastPrelude: { heroX: number; bossX: number } | null = null;
    let prevNow = started;
    // From the ultimate's last blow on, the effects (authored at 30 Hz, and the heaviest frames of the fight) are sent
    // on 30 Hz steps only. The hero and boss keep moving every frame: locking them to 30 Hz too made the hero's run
    // back to its spot step across the arena in visible jumps.
    const VFX_STEP_MS = 1000 / 30 - 5;
    // Lock ultimate VFX (domain, pixel worker, vector particles) to 30 Hz from blow 1 while hero/boss motion stays at full rAF.
    const lockFrom = ultiMove ? 0 : 2;
    let lastVfxAt = 0;
    // Measured once per exchange (the boss does not change size mid-exchange): reading offsetWidth every frame, after
    // that frame's style writes, forced a full style and layout pass in the middle of each tick.
    const bossWidthPx = bossRef.current?.offsetWidth ?? 144;
    // Enter during the hero's exchange: the skip key changes and the next frame is the exchange's last.
    let skipBase = skipKeyRef.current;
    let skipped = false;
    let lastVfxFrame: Parameters<BattleVfxHandle['draw']>[0] | null = null;
    const vfx = vfxRef.current;
    // Resuming keeps the particles and hit count: begin() would respawn every past hit's burst in one frame.
    if (freshExchange) {
      vfx?.begin();
      endDefeat();
    }
    // Spent ultimate overlays (invisible, but each still an arena-sized compositor layer) go at the start of the next
    // exchange, before anything moves: left until the next ultimate they were composited on every frame of every
    // fight in between.
    if (freshExchange && ultiFxRef.current) {
      for (const spent of Array.from(ultiFxRef.current.querySelectorAll('[data-done]'))) spent.remove();
    }
    if (!wrong && accent === 'revive') audioManager.playBattleCue('revive');
    setExchangePlaying(true);
    setDriving(true);

    // One-shot impact effects (flash, shockwave) go straight into the DOM layer and remove themselves.
    const spawnFx = (cls: string, x?: number, y?: number, color?: string) => {
      const layer = damageRef.current;
      if (!layer || reducedMotion || slowMotion) return;
      const el = document.createElement('span');
      el.className = cls;
      if (x !== undefined && y !== undefined) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
      if (color) el.style.setProperty('--fx-color', color);
      el.addEventListener('animationend', () => el.remove());
      layer.appendChild(el);
    };
    // Ultimate overlays (dim, burst, ring, tint) only animate opacity/transform, so they stay on the GPU.
    const ultiFx = (cls: string, x?: number, y?: number, color?: string, ms?: number) => {
      const layer = ultiFxRef.current;
      if (!layer || reducedMotion || slowMotion || killed('fx')) return null;
      const el = document.createElement('span');
      el.className = cls;
      if (x !== undefined && y !== undefined) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
      if (color) el.style.setProperty('--fx-color', color);
      if (ms) el.style.animationDuration = ms + 'ms';
      // Finished overlays stay (invisible, opacity 0) until the next one is added: tearing a full-arena layer down the
      // very frame the dim ends, as the hero turns away, held the whole screen for ~0.3 s on an iPhone.
      if (cls === styles.cutIn) {
        const finish = (event: AnimationEvent) => {
          if (event.target !== el) return;
          el.removeEventListener('animationend', finish);
          el.remove();
        };
        el.addEventListener('animationend', finish);
      } else {
        el.addEventListener('animationend', () => { el.dataset.done = '1'; });
      }
      for (const spent of Array.from(layer.querySelectorAll('[data-done]'))) spent.remove();
      layer.appendChild(el);
      while (layer.childElementCount > 5) layer.firstElementChild?.remove();
      return el;
    };
    const ultColor = wrong
      ? (bossUltimate && !isGhostMode ? ultInfoOf(bossUltimateFor(stage.id)).colors[1] : '#ef4444')
      : heroSkillSpec?.colors?.[0] ?? '#fde047';
    const hitElement = elementOf(getWarriorKit(heroSkillSpec?.warriorId)?.finisherFx);
    // Full-arena ultimate overlays are painted into the effects canvas (see BattleVfxCanvas), not stacked as DOM layers.
    const ultiOverlay = (kind: UltiOverlayKind, ms?: number, x?: number, y?: number) => {
      if (!vfx || reducedMotion || slowMotion || killed('fx')) return;
      vfx.overlay(kind, ultColor, ms, x, y);
    };

    // Anticipation: the arena dims through the wind-up and combo, so the finishing blow bursts out of the dark.
    const castDim = () => ultiOverlay('dim', Math.round(playMs * (1 - ultiPose)));
    // The ultimate's name must still be up when the closing pose shatters it. A fixed 2.8 s had faded it out first on
    // long ultimates (and always behind a cut-away), and the shatter, which starts at full opacity, then brought it
    // back: the name and its flash played a second time over the end of the fight. It now lasts until the pose,
    // with room for the hit-stop and the slow-down after the last blow (the title holds full opacity to 82%).
    // (Hero titles now vanish with the cut-in, so there is nothing to time here; kept as a no-op for the call sites.)
    const armTitle = () => {};
    if (freshExchange && ultiMove && !cutaway) {
      armTitle();
      castDim();
    }
    // Ultimate cut-in (gacha style): a still of the hero's face slides in on the hero's side, between two
    // colour bars, for 0.5 s as the ultimate's name slams in. Only opacity/transform animate.
    const castCutIn = () => {
      // A clean standing frame (the live canvas may be mid-dash), cropped to the whole head (hats and ears start at row 4).
      const roblox3d = getBattleTuning().heroArtStyle === 'roblox3d';
      const sourceScale = roblox3d ? 4 : 1;
      // The portrait is the hero who throws this ultimate, taken from the ultimate itself (the same spec that names the
      // move), never from whatever form the props have already moved on to.
      const cutForm: HeroForm = heroSkillSpec?.isUlti ? heroSkillSpec.paletteTier : actorForm;
      const cutWarrior = heroSkillSpec?.isUlti && heroSkillSpec.warriorId ? heroSkillSpec.warriorId : actorWarriorId;
      const still = cutInStillCanvas(sourceScale);
      const sctx = still.getContext('2d');
      if (!sctx) return;
      sctx.clearRect(0, 0, still.width, still.height);
      drawHeroCombatSprite(sctx, { studentName: studentName || 'Hộ vệ', form: cutForm, pose: 'idle', warriorId: cutWarrior, frame: 0, glowEyes: true });
      const el = ultiFx(styles.cutIn, undefined, undefined, ultColor);
      if (!el) return;
      const face = document.createElement('canvas');
      if (roblox3d) {
        face.width = 128;
        face.height = 96;
        face.dataset.front = '1';
        const g = face.getContext('2d');
        // A real close-up of the 3D face (eyes centred, lit, no body and no effects), not a crop of the full-body frame.
        if (g && !drawHero3DFaceToCanvas(g, { warriorId: cutWarrior, form: cutForm, glow: true })) {
          g.imageSmoothingEnabled = true;
          g.drawImage(still, 12 * sourceScale, 0, 40 * sourceScale, 31 * sourceScale, 0, 0, 128, 96);
        }
      } else {
        face.width = 48;
        face.height = 32;
        face.getContext('2d')?.drawImage(still, 0, 2, 48, 32, 0, 0, 48, 32);
      }
      el.appendChild(face);
    };
    // Two frames after the dim and the first effects start: the cut-in (band, two bars, portrait) is four new layers.
    const afterFrames = (fn: () => void) => {
      let second = 0;
      const first = requestAnimationFrame(() => {
        pendingCutInFrames.delete(first);
        if (disposed) return;
        second = requestAnimationFrame(() => {
          pendingCutInFrames.delete(second);
          if (!disposed) fn();
        });
        pendingCutInFrames.add(second);
      });
      pendingCutInFrames.add(first);
    };
    if (freshExchange && ultiMove && !cutaway) afterFrames(castCutIn);
    if (cutaway || (!freshExchange && exchangeStartRef.current.at === Infinity)) {
      let revealed = false;
      revealRef.current = () => {
        if (revealed) return;
        revealed = true;
        const at = performance.now();
        exchangeStartRef.current.at = at;
        prevNow = at;
        // An Enter that skipped the cut-away must not also skip the fight.
        skipBase = skipKeyRef.current;
        onCutawayRevealRef.current?.();
        armTitle();
        castDim();
        afterFrames(castCutIn);
        // The hero's colour washes the arena as the fight starts (a few frames on, so it does not land with the cut-in's layers).
        afterFrames(() => afterFrames(() => ultiOverlay('tint')));
      };
    }

    const fallApart = () => {
      if (!effectiveClear || reducedMotion || defeatRef.current || !bossRef.current || bossDrawRef.current.ghost) return;
      const [dark, , main, light] = marksLook.current.colors ?? ['#101827', '', '#fbbf24', '#ffffff'];
      defeatRef.current = { stop: playBossDefeat(bossRef.current, hitElement, [dark, main, light]) };
    };

    const tickBody = (now: number) => {
      // Behind the cut-away the fight waits; frames only keep the loop alive.
      if (exchangeStartRef.current.at === Infinity) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (!wrong && !skipped && skipKeyRef.current !== skipBase) {
        // Jump to the end: no hit-stop, and no burst of the skipped hits' sounds and damage numbers.
        skipped = true;
        freezeUntil = 0;
        slowUntil = 0;
        lastHitSound = -1;
        duelFromRef.current.prelude = null;
        exchangeStartRef.current.at = now - playMs;
      }
      const { from: duelFrom, prelude } = duelFromRef.current;
      const fxCtx = duelReady ? duelFxRef.current?.getContext('2d') : null;
      if (prelude && duelFrom && now < exchangeStartRef.current.at) {
        const ms = PRELUDE_MS[prelude] - (exchangeStartRef.current.at - now);
        const look = PRELUDE_LOOK[prelude];
        const act = preludeAt(prelude, ms);
        const { width } = arenaSizeRef.current;
        const front = duelFrom.heroDx, middle = (bossBaseX - heroBaseX) * width + duelFrom.bossDx;
        const heroX = act.past > 0 ? front + (middle - front) * act.past : front + (duelFrom.lungeDx - front) * act.lunge;
        if (heroEl) setTransform(heroEl, `translate3d(${heroX.toFixed(2)}px, 0px, 0)`);
        if (bossEl) setTransform(bossEl, `translate3d(${(duelFrom.bossDx + act.thrown * bossWidthPx).toFixed(2)}px, 0px, 0)`);
        duelBossRef.current = act.boss;
        drawBossFrame(now);
        camFightRef.current = { kind: 'strike', heroX: heroBaseX + heroX / width, bossX: bossBaseX + duelFrom.bossDx / width, hits: 0 };
        const ctx = heroCanvasRef.current?.getContext('2d');
        if (ctx) drawHeroCombatSprite(ctx, { studentName: studentName || 'Hộ vệ', form: actorForm, pose: 'idle', warriorId: actorWarriorId, frame: 0, duelFrame: act.hero, mirror: act.turned });
        heroDirty = true;
        const share = (ms - PRELUDE_FREEZE_MS) / (PRELUDE_MS[prelude] - PRELUDE_FREEZE_MS);
        if (!duelFromRef.current.cued && (look.fxAt === 0 || share >= look.fxAt)) {
          duelFromRef.current.cued = true;
          if (cameraOn) shakeCamera(camRef.current, SHAKE.finisher, now);
          const onBoss = prelude === 'counter' || prelude === 'break';
          spentFx(look.fx, onBoss ? heroBaseX * width + middle : duelFrom.contactX, duelFrom.contactY, look.color);
        }
        if (fxCtx) duel.fx.current?.draw(fxCtx, now);
        prevNow = now;
        rafId = requestAnimationFrame(tick);
        // What follows starts from where this ends.
        lastPrelude = { heroX, bossX: duelFrom.bossDx + act.thrown * bossWidthPx };
        return;
      }
      if (lastPrelude && duelFrom) {
        duelFromRef.current.from = { ...duelFrom, heroDx: lastPrelude.heroX, bossDx: lastPrelude.bossX };
        duelFromRef.current.passed = prelude === 'counter';
        lastPrelude = null;
      }
      duelBossRef.current = null;
      if (fxCtx) duel.fx.current?.draw(fxCtx, now);
      // Hit-stop and the short ultimate impact slow-down are pushed into the stored start, so the exchange clock
      // resumes smoothly instead of jumping ahead while the fighters hold or move in slow motion.
      if (prevNow < freezeUntil) exchangeStartRef.current.at += Math.min(now, freezeUntil) - prevNow;
      const slowFrom = Math.max(prevNow, freezeUntil);
      const slowTo = Math.min(now, slowUntil);
      if (slowTo > slowFrom) exchangeStartRef.current.at += (slowTo - slowFrom) * (1 - ULTI_IMPACT_SLOW_RATE);
      prevNow = now;
      if (now < freezeUntil) {
        paintMarks(now);
        // The fighters hold, but the effects keep flowing: a whole frozen screen read as a hitch.
        if (vfx && lastVfxFrame) vfx.draw({ ...lastVfxFrame, nowMs: now });
        rafId = requestAnimationFrame(tick);
        return;
      }
      const elapsed = now - exchangeStartRef.current.at;
      // An ultimate's wind-up and closing pose keep their own pace; only the blows in between take the mode's stretch.
      const progress = ultiMove && heroTiming
        ? ultiProgressAt(elapsed, scaledTiming(heroTiming, slowK, playMs))
        : Math.min(1, elapsed / playMs);
      // Ultimates open with a wind-up and close on a turned-away pose; the combo plays in between.
      const p = ultiMove ? Math.min(1, Math.max(0, (progress - ULTI_CHARGE) / (1 - ULTI_CHARGE - ultiPose))) : progress;
      const vfxThrottled = !skipped && p >= lockFrom;
      const gathering = ultiMove && progress < ULTI_CHARGE;
      const posing = ultiMove && p >= 1 && progress < 1;
      // An ultimate that floored the boss holds its last frame (hero turned away, the burst still fading) until the boss
      // has lain there and stood back up, drawn every frame, before the next word may start.
      const holdingGetUp = progress >= 1 && !skipped && ultiMove && pacing.bossGetUp && knockdown
        && lastBossPoseRef.current === 'fall' && now < bossPoseSinceRef.current + BOSS_FALL_MS;
      perfSignals.phase = `${posing ? 'posing' : gathering ? 'gather' : 'p'} ${progress.toFixed(2)}`;
      // Rim light while gathering, white outline through the last blow's hit-stop: both are drawn by the effects
      // canvas around the hero sprite (a CSS filter on the hero, toggled mid-ultimate, was a Safari hitch).
      const rimLight = ultiMove && gathering && !reducedMotion ? ultColor : null;
      // Closing pose: the ultimate's name shatters behind the hero's back.
      if (posing && arenaEl && !arenaEl.dataset.ultiPose) arenaEl.dataset.ultiPose = '1';
      const { width, height } = arenaSizeRef.current;
      const snapshot = computeCombatSnapshot({
        progress: p,
        attacker: wrong ? 'boss' : 'hero',
        isStageClear: effectiveClear,
        isRangedBossSkill: ranged,
        bossSkill: resolvedBossSkill,
        keyboardOpen,
        reducedMotion: false,
        heroMotion: HERO_SKILL_MOTION[resolvedHeroSkill],
        counter: combo,
        isUlti: Boolean(heroSkillSpec?.isUlti),
        combo: wrong ? undefined : script,
        // ~54px between hero and boss centers: blades overlap the boss body at any arena width.
        // The hero stops in front of the boss, however wide it is drawn.
        contactGap: width > 0 ? (bossDrawRef.current.classic ? 54 : bossWidthPx * 0.47) / width : 0.11,
        bossUltimate,
        knockdown,
        comboMs,
      });
      // An ultimate's payoff lands after the combo's last blow, on into the closing pose: the boss reels under it to the
      // end. The moment it is spent the boss goes down, and stays down (the snapshot would stand it up at p = 1).
      if (ultiMove && !skipped && progress < 1 && p >= (timeline?.hitAt.at(-1) ?? 1)) {
        if (elapsed < releaseMs) snapshot.bossPose = 'hit';
        else if (effectiveClear) snapshot.bossPose = 'defeated';
        else if (knockdown) snapshot.bossPose = 'fall';
      }

      const reel = bossReelRef.current;
      if (wrong) reel.struck = snapshot.hitIndex > 0;
      else if (snapshot.hitIndex > reel.index) {
        reel.at = now;
        reel.index = snapshot.hitIndex;
      }

      let heroDx = (snapshot.heroX - heroBaseX) * width;
      let heroDy = snapshot.heroYOffset * height;
      let hurtFrame: HurtFrame | null = null;
      let duelHero: DuelFrame | null = null;
      const start = duelFromRef.current;
      // Out of the duel into the exchange: whoever stood in the middle stays there until the exchange catches up.
      const carry = start.from && progress < 1 ? Math.min(1, Math.max(0, 1 - (elapsed - 160) / 220)) : 0;
      if (start.from && carry > 0) {
        if (!wrong && !ultiMove && !start.passed && heroDx < start.from.heroDx) heroDx = Math.max(heroDx, start.from.heroDx * carry);
        else if (!wrong && !ultiMove && !start.passed) start.passed = true;
        else if (wrong || ultiMove || prelude === 'counter') heroDx += (start.from.heroDx - (prelude === 'counter' ? heroDx : 0)) * carry * carry;
      }
      if (wrong) {
        let hurt = heroHurtRef.current;
        const blows = snapshot.hitIndex;
        if (blows > 0 && (hurt.exchange !== exchangeKey || blows > hurt.index)) {
          hurt = { exchange: exchangeKey, at: now, index: blows, downAt: null, floored: bossUltimate, dx: 0 };
        }
        const hits = bossUltimate ? BOSS_ULTIMATE_HITS : bossAttackHits(resolvedBossSkill);
        const c = { sinceHitMs: now - hurt.at, hitIndex: blows - 1, blowsLeft: hits.length - blows, flight: (p - hits[0]) / (1 - hits[0]), floored: hurt.floored };
        if (blows > 0 && hurt.downAt === null && (progress >= 1 || hurtTouchesDown(c))) {
          hurt = { ...hurt, downAt: now, dx: progress >= 1 ? 0 : heroDx };
        }
        heroHurtRef.current = hurt;
        if (hurt.downAt !== null) {
          hurtFrame = hurtFrameOnFloor({ ms: now - hurt.downAt, floored: hurt.floored, beaten: knockedDown, still: reducedMotion });
          // It skids where it came down and walks home as it gets up, instead of sliding forward on its back.
          heroDx = hurtHomeward(hurt, now, knockedDown);
          heroDy = 0;
        } else if (blows > 0) {
          hurtFrame = hurtFrameInAir(c);
        } else if (snapshot.heroPose === 'stunned') {
          // Out of the duel its guard is knocked aside first.
          if (start.from) duelHero = duelFrame('broken', elapsed / 420);
          else hurtFrame = HERO_BRACED;
        }
      }
      const bossDx = (snapshot.bossX - bossBaseX) * width + (start.from ? start.from.bossDx * carry * carry : 0);
      const bossDy = snapshot.bossYOffset * height;
      const landed = posing || (Boolean(timeline) && snapshot.hitIndex >= (timeline?.hitAt.length ?? 0));
      camFightRef.current = {
        kind: wrong ? 'hurt' : progress >= 1 ? 'rest' : ultiMove ? (gathering ? 'gather' : landed ? 'blast' : 'ulti') : landed ? 'rest' : 'combo',
        heroX: snapshot.heroX, bossX: snapshot.bossX, hits: snapshot.hitIndex,
      };

      if (heroEl) {
        let pose = '';
        let dx = heroDx;
        if (gathering) {
          // Crouch while gathering power...
          const k = progress / ULTI_CHARGE;
          pose = ` scale(${(1 + 0.08 * k).toFixed(3)}, ${(1 - 0.12 * k).toFixed(3)})`;
        } else if (ultiMove && progress < ULTI_CHARGE + 0.04) {
          // ...then spring up into the dash.
          const k = 1 - (progress - ULTI_CHARGE) / 0.04;
          pose = ` scale(${(1 - 0.05 * k).toFixed(3)}, ${(1 + 0.1 * k).toFixed(3)})`;
        } else if (posing) {
          // Back to the boss: the sprite itself is drawn mirrored (spriteOpts.mirror), no CSS flip.
        }
        setTransform(heroEl, `translate3d(${dx.toFixed(2)}px, ${heroDy.toFixed(2)}px, 0)${pose}`);
        groundHero(heroDy, height);
      }
      const bossAt = (kick: number) => {
        if (bossEl) setTransform(bossEl, `translate3d(${(bossDx + kick).toFixed(2)}px, ${bossDy.toFixed(2)}px, 0)`);
      };
      bossAt(now < recoilAt + RECOIL_MS ? recoilPx * (1 - Math.max(0, now - recoilAt) / RECOIL_MS) ** 2 : 0);
      if (arenaEl) {
        // The arena itself never moves: that stalled Safari (it re-composites every canvas in it). Screen shake is the
        // camera's (cinematic mode): it moves the world layer inside the arena.
        setTransform(arenaEl, 'translate3d(0px, 0px, 0)');
      }

      // Down on the floor, a cleared boss comes apart, and is gone when the exchange ends.
      if (ultiMove && progress < 1 && elapsed >= releaseMs + DEFEAT_FALL_MS) fallApart();

      const nextStep = progress >= 1 ? 0 : Math.floor(elapsed / 90) % 4;
      if (progress < 1) {
        setPoseState(snapshot.heroPose, snapshot.bossPose, nextStep, true);
        if (start.blocks && reel.index === 1 && now - reel.at < BOSS_BLOCK_MS) duelBossRef.current = duelFrame('block', 0.6);
        drawBossFrame(now);
      }

      // The hero canvas is drawn here every frame so each combo beat animates smoothly.
      const heroCanvas = heroCanvasRef.current;
      const spriteOpts = {
        studentName: studentName || 'Hộ vệ',
        form: actorForm,
        // Flying home the hero turns over; the engine says how far.
        pose: snapshot.heroTravel ?? snapshot.heroPose,
        warriorId: actorWarriorId,
        frame: nextStep,
        move: snapshot.heroBodyMove ?? snapshot.heroMove,
        air: snapshot.heroAir,
        moveT: snapshot.heroPoseT,
        alt: snapshot.heroAlt,
        flip: snapshot.heroFlip,
        time: elapsed,
        glowEyes: ultiMove || snapshot.heroMove === 'finisher',
        // Turned away only when the ultimate ends on the full closing pose.
        mirror: posing && ultiTurnAway,
        hurtFrame,
        duelFrame: duelHero,
        gatherFrame: gathering && fromGather ? gatherFrameAt(SPIN_MS + elapsed) : null,
      };
      const heroCtx = heroCanvas?.getContext('2d');
      // Turned away the hero holds still (only the CSS mirror applies): one repaint on entering the pose, none after,
      // so the final blast does not also pay for a sprite redraw every frame.
      const heroHeld = posing && posedDrawn;
      if (posing) posedDrawn = true;
      if (heroCtx && progress < 1 && !heroHeld && !killed('hero')) {
        drawHeroCombatSprite(heroCtx, spriteOpts);
        heroDirty = true;
        // One short flash as the blow lands, then the body does the telling (same as the boss).
        if (hurtFrame?.act === 'reel' && now - heroHurtRef.current.at < HURT_FLASH_MS) paintBossHurtFlash(heroCtx, 0, 0.55);
        if (gathering && fromGather) drawStreakGather(heroCtx, elapsed, 1, gatherColor.current);
        else if (gathering && heroSkillSpec) drawUltiGather(heroCtx, progress / ULTI_CHARGE, elapsed, heroSkillSpec.colors);
      }
      else if (heroCtx && progress >= 1 && (posedDrawn || heroDirty) && !hurtFrame && !killed('hero')) {
        // Exchange over: turn the held sprite back in the same frame the transforms reset.
        posedDrawn = false;
        heroDirty = false;
        drawHeroCombatSprite(heroCtx, { ...spriteOpts, pose: 'idle', frame: 0, time: 0, move: null, moveT: 0, flip: 0, glowEyes: false, mirror: false });
      }

      if (lastHitSound < 0) lastHitSound = snapshot.hitIndex;
      const hitAdvanced = snapshot.hitIndex > lastHitSound;
      if (hitAdvanced) {
        lastHitSound = snapshot.hitIndex;
        const heavy = wrong ? snapshot.hitIndex === 3 : snapshot.hitIndex > finisherFrom
          || (snapshot.heroMove !== null && (LAUNCH_MOVES.has(snapshot.heroMove) || snapshot.heroMove === 'diveSlam' || snapshot.heroMove === 'heelDrop'));
        audioManager.playComboHit(snapshot.hitIndex - 1, heavy, wrong ? undefined : hitElement);
        // Spawned straight into the DOM so a long combo does not re-render the whole scene per hit.
        const layer = damageRef.current;
        if (!wrong && layer && arenaBox && bossBox) {
          const damage = hitDamage(snapshot.hitIndex, timeline?.hitAt.length ?? 1, streak, Boolean(heroSkillSpec?.isUlti));
          const size = damageFontPx(damage);
          const label = document.createElement('span');
          label.className = styles.damageNumber;
          label.textContent = String(damage);
          const x = bossBox.left - arenaBox.left + bossBox.width / 2 + bossDx + ((snapshot.hitIndex % 3) - 1) * 24;
          const y = bossBox.top - arenaBox.top + bossDy + (snapshot.hitIndex % 2) * 14;
          label.style.left = Math.min(Math.max(x, size * 1.2), arenaBox.width - size * 1.2) + 'px';
          label.style.top = Math.max(4, y) + 'px';
          label.style.fontSize = size + 'px';
          label.style.animationDuration = 500 + size * 8 + 'ms';
          label.addEventListener('animationend', () => label.remove());
          layer.appendChild(label);
          while (layer.childElementCount > 6) layer.firstElementChild?.remove();
        }
        if (!wrong && !accentSoundPlayed && ((accent === 'parry' && prelude !== 'parry') || accent === 'mastered' || (accent === 'finish' && snapshot.hitIndex === timeline?.hitAt.length))) {
          audioManager.playBattleCue(accent);
          accentSoundPlayed = true;
        }
        if (hitStop && !skipped && snapshot.hitIndex === timeline?.hitAt.length) {
          freezeLen = titan ? TITAN_FREEZE_MS : ultiMove ? ULTI_FREEZE_MS : HEAVY_FREEZE_MS;
          freezeUntil = now + freezeLen;
          if (ultiMove) slowUntil = freezeUntil + ULTI_IMPACT_SLOW_MS;
          if (ultiMove && arenaBox && bossBox) {
            // The payload: white/black impact flash, a shockwave ring from the boss, then a lingering element tint.
            const bx = bossBox.left - arenaBox.left + bossBox.width / 2;
            const by = bossBox.top - arenaBox.top + bossBox.height / 2;
            ultiOverlay('burst');
            ultiOverlay('ring', undefined, bx, by);
            ultiOverlay('tint');
          }
        }
        const lastBlow = wrong || snapshot.hitIndex === timeline?.hitAt.length;
        if (lastBlow) strikeMarks(now);
        if (cameraOn && !skipped) {
          const px = wrong ? (bossUltimate ? SHAKE.bossUlti : SHAKE.hurt) : !lastBlow ? SHAKE.hit : ultiMove ? SHAKE.ulti : SHAKE.finisher;
          shakeCamera(camRef.current, px, now);
        }
        if (arenaBox && bossBox && !skipped) {
          const at = { x: bossBox.left - arenaBox.left + bossBox.width * 0.42 + bossDx, y: bossBox.top - arenaBox.top + bossBox.height * 0.55 + bossDy };
          if (start.blocks && snapshot.hitIndex === 1) spentFx('clash', at.x, at.y, warriorColor);
          // On a streak, or typed in rhythm, the style leaves its own mark a beat after the last blow.
          else if (lastBlow && !wrong && !ultiMove && (rhythmFlow || streak >= 3)) spentFx(`echo-${fightStyle}`, at.x, at.y, warriorColor);
        }
        if (!wrong && !reducedMotion && !skipped) {
          recoilPx = lastBlow ? (ultiMove ? RECOIL_PX.ulti : RECOIL_PX.finisher) : RECOIL_PX.hit;
          // Thrown back in the very frame the blow lands; it holds there through the hit-stop, then settles.
          recoilAt = Math.max(now, freezeUntil);
          bossAt(recoilPx);
        }
        if (wrong && bossUltimate && snapshot.hitIndex === BOSS_ULTIMATE_HITS.length && arenaBox && heroBox) {
          // Boss ultimate's last blow: the pixel impact frame comes from the VFX canvas; the screen cracks.
          spawnFx(styles.screenCrack);
        }
      }

      if (vfx && arenaBox) {
        let hero = null;
        if (heroCanvas && heroBox && !wrong) {
          const r = heroBox;
          const sx = r.width / 64;
          const sy = r.height / 48;
          const ox = r.left - arenaBox.left + heroDx;
          const oy = r.top - arenaBox.top + heroDy;
          const rig = {
            hand: [34, 24] as const,
            tip: [46, 18] as const,
            swinging: spriteOpts.pose === 'attack',
            jab: spriteOpts.move === 'rushJab',
            charge: spriteOpts.pose === 'windup',
          };
          hero = {
            rect: { x: ox, y: oy, w: r.width, h: r.height },
            canvas: heroCanvas,
            hand: [ox + rig.hand[0] * sx, oy + rig.hand[1] * sy] as const,
            tip: [ox + rig.tip[0] * sx, oy + rig.tip[1] * sy] as const,
            swinging: rig.swinging && snapshot.heroFlip === 0,
            jab: rig.jab,
            charge: rig.charge,
          };
        }
        const bossCenter = bossBox
          ? ([bossBox.left - arenaBox.left + bossBox.width * 0.45 + bossDx, bossBox.top - arenaBox.top + bossBox.height * 0.55 + bossDy] as const)
          : ([snapshot.bossX * width, height * 0.58] as const);
        lastVfxFrame = {
          // A word typed in rhythm cuts as cleanly as the third answer of a streak.
          heat: rhythmFlow ? Math.max(3, marksAt(streak)) : marksAt(streak),
          comboMs,
          progress: p,
          nowMs: now,
          width,
          height,
          wrong,
          snapshot,
          timeline,
          heroSkill: resolvedHeroSkill,
          heroSkillSpec,
          bossSkill: resolvedBossSkill,
          bossUltimate: bossUltimate ? bossUltimateFor(isGhostMode ? 'spectral_lich' : stage.id) : null,
          bossPhaseTwo: phaseTwo,
          classic: bossDrawRef.current.classic,
          isStageClear: effectiveClear,
          form: actorForm,
          keyboardOpen,
          hero,
          bossCenter,
          accent,
          bossId: stage.id,
          reducedMotion,
          // The frame built as the last blow lands is the one replayed through its hit-stop (see the freeze above).
          heroOutline: ultiMove && hitStop && now < freezeUntil ? '#fff' : rimLight,
        };
        if (!vfxThrottled || hitAdvanced || progress >= 1 || lastVfxAt === 0 || now - lastVfxAt >= VFX_STEP_MS) {
          lastVfxAt = now;
          vfx.draw(lastVfxFrame);
        }
      }

      const lastImpact = timeline?.hitAt[timeline.hitAt.length - 1] ?? 1;
      if (titan && !hushed && !skipped && lastVfxFrame && p < lastImpact && (lastImpact - p) * (lastVfxFrame.comboMs ?? 0) <= HUSH_MS) {
        hushed = true;
        audioManager.hush(HUSH_MS);
      }
      if (holdingGetUp) {
        drawBossFrame(now);
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishedExchangeRef.current = exchangeKey;
        // A skipped exchange jumps in time, so its frames say nothing about the device.
        // Reported once the scene is at rest (see the non-combat branch above): a demotion re-renders the whole lesson
        // with another profile, and doing it here put that on the frame the ultimate ends in.
        pendingVerdictRef.current = skipped ? 'ok' : frameGuardRef.current.endExchange();
        resetTransforms();
        vfx?.clear();
        if (duelReady) duel.fx.current?.clear();
        if (fxCtx) duel.fx.current?.draw(fxCtx, now);
        fallApart();
        // The CSS flip back to idle (driving off) and the re-render for wear / the next word would otherwise all land
        // in this one frame: after a long ultimate that read as a final hitch. State work moves one frame later.
        const wear = !isGhostMode && (knockdown || bossUltimate) && !slowMotion;
        // The wear (a re-render and a repaint of the stage) waits until the settle, the hand-over and any warrior
        // reveal are done, so it never shares their frames.
        if (wear) {
          if (wearTimer.current) clearTimeout(wearTimer.current);
          wearTimer.current = setTimeout(() => {
            wearTimer.current = null;
            setArenaWear((w) => Math.min(ARENA_WEAR_MAX, w + 1));
          }, promoting && !effectiveClear ? PROMOTE_AFTER_MS + heroTransformMsFor(shown.form) + WEAR_DELAY_MS : WEAR_DELAY_MS);
        }
        // The boss keeps acting after the exchange: it gloats over the hero, or picks itself up off the floor.
        if (!isGhostMode && !(finished && opened) && !effectiveClear) {
          if (wrong) {
            bossAfterRef.current = { pose: 'laugh', until: now + BOSS_GLOAT_MS };
          } else if (lastBossPoseRef.current === 'fall') {
            bossAfterRef.current = { pose: 'fall', until: bossPoseSinceRef.current + BOSS_FALL_MS };
          }
        }
        const settle = () => {
          if (disposed) return;
          setPoseState('idle', effectiveClear ? lastBossPoseRef.current : restingPose(), 0);
          setSettledExchangeKey(exchangeKey);
          setHeroHurting(heroHurtRef.current.downAt !== null);
          setExchangePlaying(false);
          setDriving(false);
          // The result screen's replay is over: nothing waits any more, so the hero takes its full bow.
          const bow = actsReady && slowMotion && finished && opened;
          if ((effectiveClear || bow) && !reducedMotion) {
            // Between two bosses it stays inside the pause the lesson makes there anyway.
            const show = !actsReady ? 0 : bow ? CHEER_FULL_MS : CHEER_SHORT_MS;
            setCheerMs(show);
            setVictoryGroove(true);
            if (victoryGrooveTimer.current) clearTimeout(victoryGrooveTimer.current);
            victoryGrooveTimer.current = setTimeout(() => {
              victoryGrooveTimer.current = null;
              setVictoryGroove(false);
            }, show || 420);
          }
        };
        // The hero's mirror flip back (resetTransforms above) is the only work in this frame. Re-rendering the scene,
        // repainting the hero, re-arming the boss's drop-shadow filter and restarting the idle bob all used to land in
        // the same frame and read as a hitch right as the hero turned round: they follow one frame later.
        if (ultiMove) requestAnimationFrame(settle);
        else settle();
        // The next warrior enters only after the outgoing warrior's ultimate.
        if (promoting) {
          // Not at 0 ms: that landed on the settle frame, so the scene re-rendered twice in a row and the reveal (new
          // sprite, burst, sound) started on top of it. It now comes a few frames after the hero is at rest.
          warriorSwapTimer.current = setTimeout(() => setShown({ form: heroForm, warriorId }), effectiveClear ? STAGE_CLEAR_PAUSE_MS : PROMOTE_AFTER_MS);
        }
        if (!wrong) {
          // Hero is back at its spot: hand over to the next word now, or once the new warrior is revealed
          // (and the next boss walks in, after a stage clear).
          const after = (promoting ? heroTransformMsFor(shown.form) + (effectiveClear ? 0 : PROMOTE_AFTER_MS) : 0) + (effectiveClear ? STAGE_CLEAR_PAUSE_MS : 0);
          if (exchangeEndTimer.current) clearTimeout(exchangeEndTimer.current);
          if (after > 0 || ultiMove) exchangeEndTimer.current = setTimeout(() => onHeroExchangeEndRef.current?.(), Math.max(after, ultiMove ? ULTI_HANDOVER_MS : 34));
          else onHeroExchangeEndRef.current?.();
        }
      }
    };

    // ?perf=1 only: how long each tick's own work took, so a stall can be told apart from a slow screen.
    let lastFrameAt = 0;
    const tick = (now: number) => {
      // A gap over a second is a hidden tab, not a slow frame.
      // Frames behind a cut-away are not the fight: they must not get cinematic demoted for its own staging.
      if (lastFrameAt > 0 && now - lastFrameAt < 1000 && exchangeStartRef.current.at !== Infinity) frameGuardRef.current.push(now - lastFrameAt);
      lastFrameAt = now;
      const t0 = perfSignals.onTick ? performance.now() : 0;
      perfSignals.phase = '';
      tickBody(now);
      if (perfSignals.onTick) perfSignals.onTick(performance.now() - t0, perfSignals.phase || 'end');
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      for (const frame of Array.from(pendingCutInFrames)) cancelAnimationFrame(frame);
      pendingCutInFrames.clear();
      for (const timer of Array.from(pendingCutInTimers)) clearTimeout(timer);
      pendingCutInTimers.clear();
      resetTransforms();
      duelBossRef.current = null;
      vfx?.clear();
      setExchangePlaying(false);
      setDriving(false);
    };
  }, [effectivePhase, effectiveEventKey, keyboardOpen, reducedMotion, effectiveBossSkill, isGhostMode, isStageClear, stageClearDurationMs, finished, opened, heroSkill, heroSkillSpec, combo, heroForm, warriorId, studentName, promoting, actorForm, actorWarriorId, heavyHit, bossUltimate, charging, streak, stage.id, rhythmFlow, slowMotion, accent, pacing, ultiTurnAway, fxTuning?.staggerMaxMs, cameraOn]);

  return (
    <section ref={sceneRef} aria-label="Trận đấu từ vựng" className={styles.scene} data-vocab-cockpit data-keyboard-open={keyboardOpen || undefined}
      data-hero-style={getBattleTuning().heroArtStyle}
      style={{ '--hero-color': warriorColor } as CSSProperties}>
      <div
        ref={arenaRef}
        className={styles.arena}
        data-stage={finished ? (opened ? 'open' : 'blocked') : 'battle'}
        data-boss={stage.id}
        data-full-width={!children || undefined}
        data-rage-ult={(effectivePhase === 'wrong' && rageUltimate) || undefined}
        data-ulti-cast={castTitle ? true : undefined}
        data-driving={driving || undefined}
        data-rage-ready={rageReady || undefined}
        data-final={finalBlow || undefined}
        data-phase2={phaseTwo || undefined}
        data-shadow={shadowBoss || undefined}
        data-replay={slowMotion || undefined}
        data-dodge={dodgeFx && !duelReady ? true : undefined}
        data-moment={duelling && moment ? moment : undefined}
        data-low-hearts={lowHearts || undefined}
        data-phase-entry={phaseFx ? true : undefined}
        data-overtake={raceLine ? true : undefined}
      >
        <p className={styles.progress}>
          {isGhostMode ? 'Cổng đấu' : opened ? 'Cổng đã mở' : finished ? 'Boss còn giáp' : stage.area} · {handled}/{seals.length}
        </p>

        {isGhostMode && ghostOpponent ? (
          <div className={styles.ghostHud} aria-label={`${displayOpponentName}: còn ${ghostRemaining} trên ${ghostTotal} từ`}>
            <span className={styles.ghostName}>{displayOpponentName}</span>
            <div className={styles.ghostHpTrack} aria-hidden='true'>
              <span className={styles.ghostHpFill} style={{ width: `${Math.round((ghostRemaining / ghostTotal) * 100)}%` }} />
            </div>
            <small>Còn {ghostRemaining}/{ghostTotal}</small>
          </div>
        ) : domainHud ? (
          <div
            className={styles.domainHud}
            style={{
              '--domain-dark': domainHud.dark,
              '--domain-color': domainHud.color,
              '--domain-accent': domainHud.accent,
            } as CSSProperties}
            aria-label={`Lãnh địa ${domainHud.heroName}: ${domainHud.title}`}
          >
            <strong className={styles.domainTitle}>{domainHud.title}</strong>
            <span className={styles.domainBar} aria-hidden='true' />
          </div>
        ) : (
          <div className={styles.bossHud} data-phase2={phaseTwo || undefined} aria-label={bossName + ': còn ' + hp + ' trên ' + currentSeals.length + ' giáp'}>
            <span>{bossName}{finalBlow && <em className={styles.finalTag}> · FINAL</em>}</span>
            <div className={styles.bossHpTrack} aria-hidden='true'>
              <span
                className={styles.bossHpLag}
                style={{ width: `${currentSeals.length > 0 ? Math.round((hp / currentSeals.length) * 100) : 0}%` }}
              />
              <span
                className={styles.bossHpFill}
                style={{ width: `${currentSeals.length > 0 ? Math.round((hp / currentSeals.length) * 100) : 0}%` }}
              />
            </div>
            <small>HP {hp}/{currentSeals.length}</small>
            {!finished && (
              <div className={styles.rageTrack} data-full={rage >= RAGE_MAX - 1 || undefined} aria-label={'Nộ của boss ' + rage + '/' + RAGE_MAX}>
                {Array.from({ length: RAGE_MAX }, (_, i) => (
                  <span key={i} className={styles.ragePip} data-on={i < rage || undefined} />
                ))}
                {rage >= RAGE_MAX - 1 && <em className={styles.rageLabel}>NỘ!</em>}
              </div>
            )}
          </div>
        )}

        {hearts !== undefined && (
          <div className={styles.heartsHud} data-low={lowHearts || undefined} data-knocked={knockedDown || undefined}
            aria-label={knockedDown ? 'Gục ngã: gõ đúng một từ để hồi sinh' : 'Máu: ' + hearts + ' trên ' + maxHearts}>
            {knockedDown
              ? <span className={styles.knockedLabel}>GỤC!</span>
              : Array.from({ length: maxHearts }, (_, i) => (
                <span key={i} className={styles.heart} data-on={i < hearts || undefined} aria-hidden="true">♥</span>
              ))}
          </div>
        )}

        {!finished && (
          <div className={styles.ultiGauge} data-ready={streak % 5 === 4 || undefined}
            role="meter" aria-label="Năng lượng tuyệt kỹ" aria-valuemin={0} aria-valuemax={5} aria-valuenow={streak % 5}>
            <span style={{ transform: `scaleX(${ultiCharge})` }} />
          </div>
        )}
        {/* What the camera moves. Outside cinematic mode this box is not there for layout (display: contents). */}
        <div ref={worldRef} className={styles.world} data-camera={cameraOn || undefined}>
        <canvas ref={stageRef} width={480} height={78} className={styles.backdrop} aria-hidden="true" />
        {/* A hero's domain during its ultimate: above the backdrop, below the fighters. */}
        <canvas ref={domainRef} className={styles.domain} aria-hidden="true" />
        <span className={styles.momentVeil} aria-hidden="true" />
        <div
          data-phase={effectivePhase}
          data-driving={driving || undefined}
          data-combo={combo || undefined}
          data-foot={cleared[0] || undefined}
          data-body={cleared[1] || undefined}
          data-buster={cleared[2] || undefined}
          data-gold={(finished && perfect) || undefined}
          data-taunt={laughing || undefined}
          className={styles.actors}
          aria-hidden="true"
        >
          <div ref={heroContainerRef} data-battle-hero data-pose={heroPose} data-form={replay ? actorForm : shown.form} data-evo={evoNow ? shown.form : undefined} data-aura={auraColor ? true : undefined} data-knocked={knockedDown || undefined} data-hurt={heroDown || undefined} data-gather={powering || duelling || cheering || undefined} data-ulti={promoting || undefined} data-transforming={transformFx ? true : undefined} data-flow={streak >= 3 ? Math.min(3, Math.floor(streak / 5) + 1) : undefined} className={styles.hero}>
            <HeroCombatCharacter
              studentName={studentName || 'Hộ vệ'}
              form={replay ? actorForm : shown.form}
              pose={heroPose}
              warriorId={replay ? actorWarriorId : shown.warriorId}
              frame={step}
              typing={phase === 'typing'}
              className={styles.heroSprite}
              canvasRef={heroCanvasRef}
              driven={driving || heroHurting || knockedDown || powering || duelling || cheering || (exchangePending && fromGather)}
            />
            {effectivePhase === 'listening' && !driving && !reducedMotion && (
              <span className={styles.listenWave} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
            <span ref={heroGroundRef} className={styles.heroGround} aria-hidden="true">
              {displaySchool && <span className={styles.groundSigil} data-school={displaySchool} />}
            </span>
            {evoNow && <span className={styles.evoAura} data-tier={awakened && shown.form >= 4 ? 5 : shown.form} style={{ '--evo-c1': evoNow.c1, '--evo-c2': evoNow.c2 } as CSSProperties} />}
            {cleared[1] && <span className={styles.energyShield} />}
          </div>
          <div ref={bossContainerRef} data-battle-boss data-pose={bossPose} data-hp={bossHpState} data-roblox3d={!classic && getBattleTuning().heroArtStyle === 'roblox3d' || undefined} data-duel={duelling || undefined} data-charging={charging || undefined} data-charge-style={charging && parryCharge ? chargeStyleOf(parryCharge.key + stage.id) : undefined} data-cleared={!driving && isStageClear && lastClearedStageRef.current === stageIndex && !isGhostMode || undefined} className={styles.monster}>
            {isGhostMode && ghostOpponent ? (
              <div className={styles.ghostActor}>
                <HeroCombatCharacter
                  studentName={displayOpponentName}
                  form={ghostForm}
                  pose={ghostPose(bossPose)}
                  warriorId={ghostWarriorId}
                  frame={step}
                  className={styles.heroSprite}
                />
              </div>
            ) : (
              <>
                {rageReady && <span className={styles.rageGlow} />}
                {charging && parryCharge && (
                  <span className={styles.chargeFx} data-style={chargeStyleOf(parryCharge.key + stage.id)} aria-hidden="true">
                    <i className={styles.chargeFloor} />
                    <i className={styles.chargeRing} />
                    <i className={styles.chargeOrb} />
                  </span>
                )}
                <canvas ref={bossRef} width={classic ? 64 : 96} height={classic ? 48 : 72} className={styles.bossSprite} data-hd={classic ? undefined : true} />
                {duelling && moment === 'break' && <span className={styles.weakCore} />}
                <canvas ref={marksRef} width={MARK_CANVAS.w} height={MARK_CANVAS.h} className={styles.bossMarks} aria-hidden="true" />
              </>
            )}
          </div>
        </div>

        {heroNameplate && (
          <div key={heroNameplate.key} className={styles.heroNameplate} aria-hidden="true">
            {heroNameplate.name}
          </div>
        )}

        {(rageReady || finalBlow) && <span className={styles.dangerAura} data-kind={rageReady ? 'rage' : 'final'} aria-hidden="true" />}
        {stageFx && !stageFx.cleared && <span key={stageFx.id} className={styles.entrancePulse} aria-hidden="true" />}
        {transformFx?.evo && (
          <EvolutionFx key={transformFx.id} stage={transformFx.evo.stage} tier={transformFx.evo.tier} starLabel={'★'.repeat(transformFx.evo.tier)} />
        )}
        {transformFx && !transformFx.evo && (
          <div key={transformFx.id} className={styles.transformFx}
            style={{ '--tf-color': transformFx.color } as CSSProperties} aria-hidden="true">
            <span className={styles.transformBurst} />
          </div>
        )}

        <BattleVfxCanvas ref={vfxRef} warriorId={actorWarriorId} bossId={stage.id} fx={fxTuning} domainCanvas={domainRef} />
        <canvas ref={duelFxRef} width={DUEL_FX.w} height={DUEL_FX.h} className={styles.duelFx} aria-hidden="true" />
        <div ref={damageRef} className={styles.damageLayer} aria-hidden="true" />
        </div>
        {cameraOn && <span className={styles.momentEdge} aria-hidden="true" />}
        <div ref={ultiFxRef} className={styles.ultiFx} aria-hidden="true" />
        {overlay}
        {cutawayRun && (
          <CinematicCutaway script={cutawayRun.script} art={cutawayRun.art} skipKey={skipKey}
            onReveal={() => revealRef.current?.()} onDone={() => setCutawayRun(null)} />
        )}
        {bossMoveInfo && !castTitle && !slowMotion && (
          <span key={'bm' + effectiveEventKey} className={styles.bossMoveName} aria-hidden="true"
            style={{ '--move-color': bossMoveInfo.colors[1] } as CSSProperties}>{bossMoveInfo.name}</span>
        )}
        {/* The evolution banner holds the same spot: the move's name waits for it to leave. */}
        {castTitle && !domainHud && !transformFx?.evo && !(cutawayRun && ultiDef && !transformFx) && (
          <span key={castTitle.key} className={styles.ultiTitle} data-boss={bossUltInfo && !ultiDef && !transformFx ? true : undefined}
            data-hero={ultiDef && !transformFx ? true : undefined}
            aria-hidden="true" style={{ '--ulti-color': castTitle.color } as CSSProperties}>
            {castTitle.name}
          </span>
        )}
        {/* No spoken lines or hints are drawn over the fight: poses, colours and the parry's time bar tell it. Screen readers
            still get the words. */}
        <div className={styles.feedbackRail} role="status" aria-live="polite" aria-atomic="true">
          {charging && parryCharge ? (
            <span key={parryCharge.key} className={styles.chargeCue}>
              <span className="sr-only">Gõ đúng để phản đòn</span>
              <i className={styles.parryTimer} style={{ animationDuration: parryCharge.windowMs + 'ms' }} />
            </span>
          ) : duelling && moment && MOMENT_CUE[moment] ? <span key={moment} className="sr-only">{MOMENT_CUE[moment]}</span>
            : raceLine ? <span key={raceLine.id} className="sr-only">{raceLine.text}</span>
            : slowMotion && highlightCaption ? <span className={styles.momentLabel}>{highlightCaption}</span>
            : null}
        </div>
      </div>
      <PerfProbe exchange={driving} />
      {children && <div className={styles.controls}>{children}</div>}
      {track && <div className={styles.track}>{track}</div>}
    </section>
  );
}
