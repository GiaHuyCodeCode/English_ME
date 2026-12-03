import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { audioManager } from '@/lib/audio';
import { HeroCombatCharacter } from '@/components/pixel/PixelCharacter';
import { drawHeroCombatSprite } from '@/lib/pixel-sprites';
import { getHeroRigPoints } from '@/lib/hero-chibi';
import BattleVfxCanvas, { type BattleVfxHandle } from './BattleVfxCanvas';
import { BOSS_FALL_MS, drawArenaWear, drawBattleBackdrop, drawBattleBoss, type BossDamage } from './boss-art';
import { HIDDEN_BOSS_PREFIX, RHYTHM_SPEEDUP, timeOfDay, type TimeOfDay } from './battle-extras';
import {
  bossStageSizes,
  currentBossIndex,
  getBossStageByOrder,
  type BossArchetypeId,
} from './boss-stages';
import {
  BOSS_ULTIMATE_KEYBOARD_MS,
  BOSS_ULTIMATE_MS,
  bossUltimateFor,
  buildComboScript,
  buildComboTimeline,
  comboWeight,
  computeCombatSnapshot,
  LAUNCH_MOVES,
  computeHeroForm,
  getWarriorDef,
  HERO_SKILL_MOTION,
  isRangedBossSkill,
  MELEE_DURATION_ULTIMATE_MS,
  meleeDurationMs,
  selectBossSkill,
  STAGE_CLEAR_PAUSE_MS,
  WARRIOR_ROSTER,
  type BossActorPose,
  type BossSkillId,
  type ComboScript,
  type CombatActorPose,
  type HeroForm,
  type HeroSkillId,
  type HeroSkillSpec,
  type WarriorArchetypeId,
} from './combat-engine';
import { formatOpponentName } from './opponent-display';
import { BONUS_LABEL, bonusMultiplier, pickBossLine, RAGE_MAX, type BonusTag, type BossLine } from './battle-flavor';
import styles from './VocabularyScene.module.css';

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
}

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickGhostWarriorId(seed: string, avoid?: WarriorArchetypeId): WarriorArchetypeId {
  const pool = WARRIOR_ROSTER.filter((w) => w.id !== avoid);
  return pool[hashSeed(seed) % pool.length].id;
}

/** Boss counter-attacks keep the snappy pre-combo timing. */
const BOSS_ATTACK_MS = 950;
const BOSS_ATTACK_KEYBOARD_MS = 650;
/** After landing a blow the boss keeps laughing at the hero for a moment. */
const BOSS_GLOAT_MS = 1700;

/** Each boss fights in its own weather. */
const BOSS_WEATHER: Record<BossArchetypeId, string> = {
  spectral_lich: 'fog',
  magma_demon: 'embers',
  crimson_juggernaut: 'rain',
  shadow_monarch: 'snow',
  curse_king: 'ash',
  six_eyed_swordsman: 'petals',
  ant_emperor: 'spores',
  storm_dragon: 'storm',
};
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

/** Longer, heavier combos (launches, air raves, iaido dashes) get proportionally more screen time. */
function heroAttackDurationMs(combo: ComboScript, keyboardOpen: boolean, isStageClear: boolean): number {
  return meleeDurationMs({ isUlti: isStageClear, keyboardOpen, beats: Math.round(comboWeight(combo)) });
}

export default function VocabularyScene({
  phase = 'idle',
  eventKey,
  completed,
  total,
  keyboardOpen = false,
  seals,
  combo = false,
  streak = 0,
  heroForm: heroFormProp,
  warriorId: warriorIdProp,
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
  rageUltimate = false,
  auraColor,
  raid,
  finisherGlyph,
  glyphWeight,
  dodgeKey,
  overdrive,
  introLine,
  slowMotion = false,
  shadowBossId,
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
  warriorId?: WarriorArchetypeId;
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
  /** This week's class raid boss (the whole class hits it with every completed word). */
  raid?: { name: string; color: string; maxHp: number; damage: number; myDamage: number; gained: number };
  /** Last letter of the word: the finisher slams it into the boss as a giant glyph. */
  finisherGlyph?: string;
  glyphWeight?: number;
  /** Changes on a perfect dodge (right first letter while the boss charges). */
  dodgeKey?: string;
  /** Hero's Overdrive meter (omit to hide). */
  overdrive?: { meter: number; max: number; armed: boolean } | null;
  /** What the boss says as it steps in, when it remembers the player. */
  introLine?: { key: string; line: BossLine } | null;
  /** Result-screen replay: the exchange plays in slow motion. */
  slowMotion?: boolean;
  /** Hidden boss unlocked: this boss, fought last, appears as its shadow form. */
  shadowBossId?: BossArchetypeId | null;
}) {
  const sceneRef = useRef<HTMLElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const bossContainerRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLCanvasElement>(null);
  const middleRef = useRef<HTMLCanvasElement>(null);
  const nearRef = useRef<HTMLCanvasElement>(null);
  const wearRef = useRef<HTMLCanvasElement>(null);
  const bossRef = useRef<HTMLCanvasElement>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const vfxRef = useRef<BattleVfxHandle>(null);
  const [driving, setDriving] = useState(false);
  const [transformFx, setTransformFx] = useState<{ id: number; name: string; title: string; color: string; form: HeroForm } | null>(null);
  /** Exchange (event key + phase) that already played to the end: never replay it on a later re-render. */
  const finishedExchangeRef = useRef('');
  const transformTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
  const ghostWarriorId = pickGhostWarriorId(`${ghostOpponent?.studentId || ghostOpponent?.name || ''}:${matchSalt}`, warriorId);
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
  const promoting = Boolean(heroSkillSpec?.promotion)
    && heroForm >= shown.form && warriorId !== shown.warriorId
    && ['first-correct', 'corrected'].includes(effectivePhase);
  const actorForm: HeroForm = promoting ? shown.form : heroForm;
  const actorWarriorId = promoting ? shown.warriorId : warriorId;
  const farewellDef = promoting ? getWarriorDef(shown.warriorId) : null;

  useEffect(() => {
    if (promoting) return;
    if (shown.form !== heroForm || shown.warriorId !== warriorId) setShown({ form: heroForm, warriorId });
  }, [promoting, heroForm, warriorId, shown]);

  const hitCount = heroSkillSpec?.hitCount ?? (heroForm + 2);
  // The farewell ultimate has its own banner; the plain N-HIT callout would only clutter the boss.
  const hitText = heroSkillSpec?.promotion
    ? ''
    : phase === 'first-correct'
      ? streak >= 3
        ? `x${streak} · ${hitCount}-HIT`
        : `${hitCount}-HIT!`
      : phase === 'corrected'
        ? `CRIT · ${hitCount}-HIT!`
        : '';

  // Floating damage numbers: one per hit on the boss, a single big red one when the hero is struck.
  const damageHits: { text: string; dx: number; delay: number; crit: boolean }[] = [];
  if (effectivePhase === 'wrong') {
    damageHits.push({ text: 'HP -' + (120 + (hashSeed(effectiveEventKey) % 180)), dx: 0, delay: 430, crit: true });
  } else if (effectivePhase === 'first-correct' || effectivePhase === 'corrected') {
    const seed = hashSeed(effectiveEventKey);
    // A farewell ultimate keeps its numbers stable even after the warrior swap re-renders the scene.
    const farewell = Boolean(heroSkillSpec?.promotion);
    const dmgForm = farewell && heroSkillSpec ? heroSkillSpec.paletteTier : actorForm;
    const base = Math.round((40 + dmgForm * 35 + (farewell ? 60 : 0)) * bonusMultiplier(bonusTags ?? []));
    const clear = !isGhostMode && isStageClear;
    const script = resolveCombo({ heroSkillSpec, heroSkill, heroForm: actorForm, warriorId: actorWarriorId, isStageClear: clear });
    const timeline = buildComboTimeline(script, combo);
    const duration = heroAttackDurationMs(script, keyboardOpen, clear || farewell);
    const finisherFrom = timeline.hitAt.length - (script.beats[script.beats.length - 1]?.hits ?? 1);
    timeline.hitAt.forEach((at, i) => {
      const crit = clear || farewell || i >= finisherFrom;
      const r = (seed >>> (i % 24)) ^ (i * 2654435761);
      damageHits.push({
        text: String(base + (Math.abs(r) % 60) * (crit ? 3 : 1)),
        dx: (Math.abs(r >>> 3) % 70) - 35,
        delay: Math.round(at * duration),
        crit,
      });
    });
  }

  // Only the real boss talks (never a classmate's ghost): combat lines first, else the parry "charging" line.
  const combatPhase = ['first-correct', 'corrected', 'wrong'].includes(effectivePhase);
  // The hero's ultimate (stage-clear finisher, legendary form, farewell ultimate) plays without a boss speech
  // bubble on top: the player is watching the ultimate, not reading.
  const heroUltimate = (effectivePhase === 'first-correct' || effectivePhase === 'corrected')
    && (Boolean(heroSkillSpec?.isUlti) || Boolean(heroSkillSpec?.promotion) || (isStageClear && !isGhostMode));
  const shownLine = isGhostMode || heroUltimate
    ? null
    : combatPhase
      ? bossLine ?? null
      : parryCharge?.line ?? introLine?.line ?? null;
  const shownLineKey = combatPhase
    ? 'line-' + effectiveEventKey + effectivePhase
    : parryCharge ? 'charge-' + parryCharge.key : 'intro-' + (introLine?.key ?? '');
  // On the hero's turn the line waits for the floating N-HIT callout to fade, so the two never overlap.
  const lineDelayMs = !combatPhase ? 0 : effectivePhase === 'wrong' ? 420 : 1000;
  const laughing = effectivePhase === 'wrong' && Boolean(shownLine?.laugh);
  const charging = !isGhostMode && Boolean(parryCharge) && !combatPhase;
  const shownBonus = (effectivePhase === 'first-correct' || effectivePhase === 'corrected') ? bonusTags ?? [] : [];
  const hpRatio = currentSeals.length > 0 ? hp / currentSeals.length : 1;
  const bossHpState = isGhostMode || hp === 0 ? undefined : hp === 1 && currentSeals.length > 1 ? 'critical' : hpRatio <= 0.5 ? 'cracked' : undefined;
  const bossDamage: BossDamage = bossHpState === 'critical' ? 2 : bossHpState === 'cracked' ? 1 : 0;
  const bossUltimate = effectivePhase === 'wrong' && rageUltimate && !isGhostMode;
  // Second phase: half the armor is gone, the boss burns with rage (aura, eyes, harder music, heavier moves).
  const phaseTwo = !isGhostMode && !finished && bossDamage >= 1;
  const shadowBoss = !isGhostMode && Boolean(shadowBossId) && shadowBossId === stage.id && stageIndex === sizes.length - 1;
  const bossName = shadowBoss ? HIDDEN_BOSS_PREFIX + stage.name : stage.name;
  const rhythmFlow = (effectivePhase === 'first-correct' || effectivePhase === 'corrected') && Boolean(bonusTags?.includes('rhythm'));

  const clearAnimMs = canHoldStageClear
    ? heroAttackDurationMs(
      resolveCombo({ heroSkillSpec, heroSkill, heroForm: actorForm, warriorId: actorWarriorId, isStageClear: true }),
      keyboardOpen,
      true,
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
        }, Math.max(900, stageClearDurationMs, clearAnimMs - 150));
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
  useEffect(() => {
    const scene = sceneRef.current;
    const viewport = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!scene) return;
    if (!keyboardOpen || !viewport) {
      scene.style.removeProperty('--vv-h');
      return;
    }
    const update = () => scene.style.setProperty('--vv-h', Math.round(viewport.height) + 'px');
    update();
    viewport.addEventListener('resize', update);
    return () => viewport.removeEventListener('resize', update);
  }, [keyboardOpen]);

  useEffect(() => {
    if (!isGhostMode || !ghostOpponent) {
      prevGhostAttackSeqRef.current = ghostOpponent?.attackSeq ?? 0;
      setGhostPressure(null);
      return;
    }
    const seq = ghostOpponent.attackSeq;
    if (seq > prevGhostAttackSeqRef.current) {
      prevGhostAttackSeqRef.current = seq;
      setGhostPressure({ seq, skill: selectBossSkill('spectral_lich', seq) });
      if (ghostPressureTimer.current) clearTimeout(ghostPressureTimer.current);
      ghostPressureTimer.current = setTimeout(() => {
        ghostPressureTimer.current = null;
        setGhostPressure(null);
      }, 480);
    }
  }, [isGhostMode, ghostOpponent]);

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
    if (shown.form < prev.form || shown.warriorId === prev.warriorId || !shown.warriorId) return;
    const def = getWarriorDef(shown.warriorId);
    audioManager.playTransform();
    setTransformFx({ id: Date.now(), name: def.name, title: def.title, color: def.primaryColor, form: shown.form });
    if (transformTimer.current) clearTimeout(transformTimer.current);
    transformTimer.current = setTimeout(() => setTransformFx(null), 1900);
  }, [shown.form, shown.warriorId]);

  useEffect(() => () => {
    if (transformTimer.current) clearTimeout(transformTimer.current);
  }, []);

  // Ghost race: a neutral system line (never words put in a classmate's mouth) when the lead changes hands.
  const [raceLine, setRaceLine] = useState<{ id: number; text: string; ahead: boolean } | null>(null);
  const raceLeadRef = useRef(0);
  const raceLineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!isGhostMode || !ghostOpponent) return;
    const lead = handled - ghostCompleted;
    const before = raceLeadRef.current;
    raceLeadRef.current = lead;
    let text = '';
    if (lead < 0 && before >= 0) text = `${displayOpponentName} vừa vượt bạn ${-lead} từ!`;
    else if (lead > 0 && before <= 0 && handled > 0) text = `Bạn đã vượt qua ${displayOpponentName}!`;
    else if (lead <= -2 && lead < before) text = `${displayOpponentName} đang dẫn ${-lead} từ, tăng tốc!`;
    if (!text) return;
    setRaceLine({ id: Date.now(), text, ahead: lead > 0 });
    if (raceLineTimer.current) clearTimeout(raceLineTimer.current);
    raceLineTimer.current = setTimeout(() => setRaceLine(null), 2200);
  }, [isGhostMode, ghostOpponent, handled, ghostCompleted, displayOpponentName]);
  useEffect(() => () => {
    if (raceLineTimer.current) clearTimeout(raceLineTimer.current);
  }, []);

  // Music follows the fight: faster when the boss is on its last armor plate, an extra melody on a hot streak.
  const lowHpMusic = !isGhostMode && !finished && bossHpState === 'critical';
  const hypeMusic = !finished && (streak >= 5 || phaseTwo);
  useEffect(() => {
    audioManager.setMusicMood({ lowHp: lowHpMusic, hype: hypeMusic });
  }, [lowHpMusic, hypeMusic]);
  useEffect(() => () => audioManager.setMusicMood({ lowHp: false, hype: false }), []);

  // Phase-two banner: announced once per boss, after the blow that broke half its armor has played out.
  const drivingRef = useRef(false);
  drivingRef.current = driving;
  const [phaseFx, setPhaseFx] = useState<{ id: string; line: BossLine } | null>(null);
  const phaseShownRef = useRef('');
  const phaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const key = stage.id + ':' + stageIndex;
    if (!phaseTwo || driving || phaseShownRef.current === key) return;
    const wait = setTimeout(() => {
      if (drivingRef.current || phaseShownRef.current === key) return;
      phaseShownRef.current = key;
      audioManager.playBossWarning();
      setPhaseFx({ id: key, line: pickBossLine('phaseTwo', stage.id, key) });
      if (phaseTimer.current) clearTimeout(phaseTimer.current);
      phaseTimer.current = setTimeout(() => setPhaseFx(null), 2600);
    }, 260);
    return () => clearTimeout(wait);
  }, [phaseTwo, driving, stage.id, stageIndex]);
  useEffect(() => () => {
    if (phaseTimer.current) clearTimeout(phaseTimer.current);
  }, []);

  // The arena breaks up as the fight gets heavier (knockdowns, ultimates); a new boss gets a fresh arena.
  const [arenaWear, setArenaWear] = useState(0);
  useEffect(() => setArenaWear(0), [stage.id, stageIndex]);
  useEffect(() => {
    drawArenaWear(wearRef.current, stage.id, isGhostMode ? 0 : arenaWear, performance.now());
  }, [arenaWear, stage.id, isGhostMode]);

  // Perfect dodge: a short slow-motion sidestep.
  const [dodgeFx, setDodgeFx] = useState<string | null>(null);
  useEffect(() => {
    if (!dodgeKey) return;
    setDodgeFx(dodgeKey);
    const timer = setTimeout(() => setDodgeFx((cur) => (cur === dodgeKey ? null : cur)), 950);
    return () => clearTimeout(timer);
  }, [dodgeKey]);

  // Lighting follows the player's clock (set after mount so the server render matches).
  const [timeOfDayNow, setTimeOfDayNow] = useState<TimeOfDay>('day');
  useEffect(() => setTimeOfDayNow(timeOfDay(new Date().getHours())), []);

  useEffect(() => {
    drawBattleBackdrop(farRef.current, stage.id, 0);
    drawBattleBackdrop(middleRef.current, stage.id, 1);
    drawBattleBackdrop(nearRef.current, stage.id, 2);
  }, [stage.id]);

  // The boss canvas is redrawn every frame while an exchange plays (from the tick below) and at ~20 fps in
  // between, so it keeps breathing, laughing, powering up, getting back up and leaking energy from its cracks.
  const bossDrawRef = useRef({ stageId: stage.id, damage: bossDamage, ghost: isGhostMode, enraged: phaseTwo, shadow: shadowBoss });
  bossDrawRef.current = { stageId: stage.id, damage: bossDamage, ghost: isGhostMode, enraged: phaseTwo, shadow: shadowBoss };
  const drawBossFrame = (now: number) => {
    const cur = bossDrawRef.current;
    if (cur.ghost) return;
    drawBattleBoss(bossRef.current, cur.stageId, lastBossPoseRef.current, lastStepRef.current, {
      poseMs: now - bossPoseSinceRef.current,
      clockMs: now,
      damage: cur.damage,
      enraged: cur.enraged,
      shadow: cur.shadow,
    });
  };

  useEffect(() => {
    drawBossFrame(performance.now());
  });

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

    const resetTransforms = () => {
      if (heroEl) heroEl.style.transform = 'translate3d(0px, 0px, 0)';
      if (bossEl) bossEl.style.transform = 'translate3d(0px, 0px, 0)';
      if (arenaEl) arenaEl.style.transform = 'translate3d(0px, 0px, 0)';
    };

    const setPoseState = (nextHero: CombatActorPose, nextBoss: BossActorPose, nextStep: number) => {
      if (lastHeroPoseRef.current !== nextHero) {
        lastHeroPoseRef.current = nextHero;
        setHeroPose(nextHero);
      }
      if (lastBossPoseRef.current !== nextBoss) {
        lastBossPoseRef.current = nextBoss;
        bossPoseSinceRef.current = performance.now();
        setBossPose(nextBoss);
      }
      if (lastStepRef.current !== nextStep) {
        lastStepRef.current = nextStep;
        setStep(nextStep);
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
    const duration = wrong
      ? bossUltimate
        ? keyboardOpen ? BOSS_ULTIMATE_KEYBOARD_MS : BOSS_ULTIMATE_MS
        : keyboardOpen ? BOSS_ATTACK_KEYBOARD_MS : BOSS_ATTACK_MS
      : heroAttackDurationMs(script, keyboardOpen, effectiveClear || promoting) * (rhythmFlow ? RHYTHM_SPEEDUP : 1);
    const playMs = duration * (slowMotion ? SLOW_MOTION : 1);
    // Heavy blows (finishing a long word, a crit, a parry, an ultimate, a hot streak) knock the boss off its feet.
    const knockdown = !wrong && !effectiveClear && !isGhostMode && (heavyHit || promoting || Boolean(heroSkillSpec?.isUlti) || streak >= 3);
    bossAfterRef.current = null;
    const finisherFrom = timeline ? timeline.hitAt.length - (script.beats[script.beats.length - 1]?.hits ?? 1) : 0;
    const resolvedHeroSkill: HeroSkillId = heroSkill ?? 'slash';
    const resolvedBossSkill: BossSkillId = effectiveBossSkill ?? 'soulReap';
    const heroBaseX = keyboardOpen ? 0.20 : 0.22;
    const bossBaseX = keyboardOpen ? 0.80 : 0.78;
    const started = performance.now();
    let rafId = 0;
    let lastHitSound = 0;
    // Hit-stop: the frame freezes for an instant when the finishing blow of a heavy exchange lands.
    const hitStop = !wrong && (heavyHit || effectiveClear);
    let frozenMs = 0;
    let freezeUntil = 0;
    let prevNow = started;
    const vfx = vfxRef.current;
    vfx?.begin();
    setDriving(true);

    const tick = (now: number) => {
      if (prevNow < freezeUntil) frozenMs += Math.min(now, freezeUntil) - prevNow;
      prevNow = now;
      if (now < freezeUntil) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const elapsed = now - started - frozenMs;
      const progress = Math.min(1, elapsed / playMs);
      const { width, height } = arenaSizeRef.current;
      const snapshot = computeCombatSnapshot({
        progress,
        attacker: wrong ? 'boss' : 'hero',
        isStageClear: effectiveClear,
        isRangedBossSkill: ranged,
        keyboardOpen,
        reducedMotion: false,
        heroMotion: HERO_SKILL_MOTION[resolvedHeroSkill],
        counter: combo,
        isUlti: Boolean(heroSkillSpec?.isUlti),
        combo: wrong ? undefined : script,
        // ~54px between hero and boss centers: blades overlap the boss body at any arena width.
        contactGap: width > 0 ? 54 / width : 0.11,
        bossUltimate,
        knockdown,
      });

      const heroDx = (snapshot.heroX - heroBaseX) * width;
      const heroDy = snapshot.heroYOffset * height;
      const bossDx = (snapshot.bossX - bossBaseX) * width;
      const bossDy = snapshot.bossYOffset * height;

      if (heroEl) heroEl.style.transform = `translate3d(${heroDx.toFixed(2)}px, ${heroDy.toFixed(2)}px, 0)`;
      if (bossEl) bossEl.style.transform = `translate3d(${bossDx.toFixed(2)}px, ${bossDy.toFixed(2)}px, 0)`;
      if (arenaEl) {
        // Camera punch-in on the finisher and on big launches, on top of the hit shake.
        const bigMove = snapshot.heroMove === 'finisher' || (snapshot.heroMove !== null && LAUNCH_MOVES.has(snapshot.heroMove));
        const zoom = !wrong && !reducedMotion && bigMove && snapshot.hitPulse > 0
          ? 1 + (snapshot.heroMove === 'finisher' ? (effectiveClear ? 0.07 : 0.05) : 0.035) * snapshot.hitPulse
          : 1;
        const sx = reducedMotion ? 0 : snapshot.shakePx;
        arenaEl.style.transformOrigin = '66% 100%';
        arenaEl.style.transform = sx !== 0 || zoom !== 1
          ? `translate3d(${sx.toFixed(2)}px, ${(sx * 0.5).toFixed(2)}px, 0) scale(${zoom.toFixed(3)})`
          : 'translate3d(0px, 0px, 0)';
      }

      const nextStep = progress >= 1 ? 0 : Math.floor(elapsed / 90) % 4;
      if (progress < 1) {
        setPoseState(snapshot.heroPose, snapshot.bossPose, nextStep);
        drawBossFrame(now);
      }

      // The hero canvas is drawn here every frame so each combo beat animates smoothly.
      const heroCanvas = heroCanvasRef.current;
      const spriteOpts = {
        studentName: studentName || 'Hộ vệ',
        form: actorForm,
        pose: snapshot.heroPose,
        warriorId: actorWarriorId,
        frame: nextStep,
        move: snapshot.heroMove,
        moveT: snapshot.heroMoveT,
        flip: snapshot.heroFlip,
        time: elapsed,
      };
      const heroCtx = heroCanvas?.getContext('2d');
      if (heroCtx && progress < 1) drawHeroCombatSprite(heroCtx, spriteOpts);

      if (snapshot.hitIndex > lastHitSound) {
        lastHitSound = snapshot.hitIndex;
        const heavy = wrong ? snapshot.hitIndex === 3 : snapshot.hitIndex > finisherFrom
          || (snapshot.heroMove !== null && (LAUNCH_MOVES.has(snapshot.heroMove) || snapshot.heroMove === 'diveSlam' || snapshot.heroMove === 'heelDrop'));
        audioManager.playComboHit(snapshot.hitIndex - 1, heavy);
        if (hitStop && freezeUntil === 0 && snapshot.hitIndex > finisherFrom) freezeUntil = now + 110;
      }

      if (vfx && arenaEl) {
        const arenaRect = arenaEl.getBoundingClientRect();
        let hero = null;
        if (heroCanvas && !wrong) {
          const r = heroCanvas.getBoundingClientRect();
          const sx = r.width / 64;
          const sy = r.height / 48;
          const ox = r.left - arenaRect.left;
          const oy = r.top - arenaRect.top;
          const rig = getHeroRigPoints(spriteOpts);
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
        const bossBox = (bossRef.current ?? bossEl)?.getBoundingClientRect();
        const bossCenter = bossBox
          ? ([bossBox.left - arenaRect.left + bossBox.width * 0.45, bossBox.top - arenaRect.top + bossBox.height * 0.55] as const)
          : ([snapshot.bossX * width, height * 0.58] as const);
        vfx.draw({
          progress,
          nowMs: now,
          width,
          height,
          wrong,
          snapshot,
          timeline,
          heroSkill: resolvedHeroSkill,
          heroSkillSpec,
          bossSkill: resolvedBossSkill,
          bossUltimate: bossUltimate ? bossUltimateFor(stage.id) : null,
          finisherGlyph: wrong ? undefined : finisherGlyph,
          glyphWeight,
          isStageClear: effectiveClear,
          form: actorForm,
          keyboardOpen,
          hero,
          bossCenter,
        });
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishedExchangeRef.current = exchangeKey;
        resetTransforms();
        vfx?.clear();
        if (!isGhostMode && (knockdown || bossUltimate) && !slowMotion) setArenaWear((w) => Math.min(ARENA_WEAR_MAX, w + 1));
        // The boss keeps acting after the exchange: it gloats over the hero, or picks itself up off the floor.
        if (!isGhostMode && !(finished && opened) && !effectiveClear) {
          if (wrong) {
            bossAfterRef.current = { pose: 'laugh', until: now + BOSS_GLOAT_MS };
          } else if (lastBossPoseRef.current === 'fall') {
            bossAfterRef.current = { pose: 'fall', until: bossPoseSinceRef.current + BOSS_FALL_MS };
          }
        }
        setPoseState('idle', effectiveClear ? lastBossPoseRef.current : restingPose(), 0);
        setDriving(false);
        // Farewell ultimate done: now the next warrior steps in (this triggers the "???" reveal).
        if (promoting) setShown({ form: heroForm, warriorId });
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      resetTransforms();
      vfx?.clear();
      setDriving(false);
    };
  }, [effectivePhase, effectiveEventKey, keyboardOpen, reducedMotion, effectiveBossSkill, isGhostMode, isStageClear, stageClearDurationMs, finished, opened, heroSkill, heroSkillSpec, combo, heroForm, warriorId, studentName, promoting, actorForm, actorWarriorId, heavyHit, bossUltimate, charging, streak, stage.id, rhythmFlow, slowMotion, finisherGlyph, glyphWeight]);

  return (
    <section ref={sceneRef} aria-label="Trận đấu từ vựng" className={styles.scene} data-vocab-cockpit data-keyboard-open={keyboardOpen || undefined}
      style={auraColor ? ({ '--aura': auraColor } as CSSProperties) : undefined}>
      <div
        ref={arenaRef}
        className={styles.arena}
        data-stage={finished ? (opened ? 'open' : 'blocked') : 'battle'}
        data-boss={stage.id}
        data-full-width={!children || undefined}
        data-focus={streak >= 4 || stageIndex === sizes.length - 1 || undefined}
        data-rage-ult={(effectivePhase === 'wrong' && rageUltimate) || undefined}
        data-phase2={phaseTwo || undefined}
        data-shadow={shadowBoss || undefined}
        data-replay={slowMotion || undefined}
        data-dodge={dodgeFx ? true : undefined}
      >
        <canvas ref={farRef} width={480} height={78} className={styles.backdrop + ' ' + styles.far} aria-hidden="true" />
        <canvas ref={middleRef} width={480} height={78} className={styles.backdrop + ' ' + styles.middle} aria-hidden="true" />
        <canvas ref={nearRef} width={480} height={78} className={styles.backdrop + ' ' + styles.near} aria-hidden="true" />
        <canvas ref={wearRef} width={480} height={78} className={styles.backdrop + ' ' + styles.near} aria-hidden="true" />
        {!isGhostMode && <div className={styles.weather} data-weather={BOSS_WEATHER[stage.id]} aria-hidden="true" />}
        <div className={styles.timeTint} data-time={timeOfDayNow} aria-hidden="true" />
        {raid && (
          <div className={styles.crowd} aria-hidden="true"
            data-cheer={(effectivePhase === 'first-correct' || effectivePhase === 'corrected') || undefined}
            data-gasp={effectivePhase === 'wrong' || undefined}>
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} style={{ '--i': i, '--h': (i * 37) % 360 } as CSSProperties} />
            ))}
            {(effectivePhase === 'first-correct' || effectivePhase === 'corrected') && (
              <b key={'throw-' + effectiveEventKey} className={styles.crowdThrow} style={{ '--raid-color': raid.color } as CSSProperties} />
            )}
          </div>
        )}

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
        ) : (
          <div className={styles.bossHud} data-phase2={phaseTwo || undefined} aria-label={bossName + ': còn ' + hp + ' trên ' + currentSeals.length + ' giáp'}>
            <span>{bossName}{phaseTwo && <em className={styles.phaseTag}> · PHA 2</em>}</span>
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
          <div className={styles.heartsHud} data-knocked={knockedDown || undefined}
            aria-label={knockedDown ? 'Gục ngã: gõ đúng một từ để hồi sinh' : 'Máu: ' + hearts + ' trên ' + maxHearts}>
            {knockedDown
              ? <span className={styles.knockedLabel}>GỤC! Gõ đúng để hồi sinh</span>
              : Array.from({ length: maxHearts }, (_, i) => (
                <span key={i} className={styles.heart} data-on={i < hearts || undefined} aria-hidden="true">♥</span>
              ))}
          </div>
        )}

        {overdrive && !finished && (
          <div className={styles.overdriveHud} data-full={overdrive.meter >= overdrive.max || undefined} data-armed={overdrive.armed || undefined}
            aria-label={overdrive.meter >= overdrive.max ? 'Overdrive đầy: bấm nút Overdrive hoặc Shift+Enter' : 'Overdrive ' + overdrive.meter + '/' + overdrive.max}>
            <em>{overdrive.armed ? 'OVERDRIVE · SẴN SÀNG' : overdrive.meter >= overdrive.max ? 'OVERDRIVE · Shift+Enter' : 'OVERDRIVE'}</em>
            <span className={styles.overdriveTrack} aria-hidden="true">
              {Array.from({ length: overdrive.max }, (_, i) => (
                <i key={i} data-on={i < overdrive.meter || undefined} />
              ))}
            </span>
          </div>
        )}

        <div
          data-phase={effectivePhase}
          data-combo={combo || undefined}
          data-foot={cleared[0] || undefined}
          data-body={cleared[1] || undefined}
          data-buster={cleared[2] || undefined}
          data-gold={(finished && perfect) || undefined}
          data-taunt={laughing || undefined}
          className={styles.actors}
          aria-hidden="true"
        >
          <div ref={heroContainerRef} data-battle-hero data-pose={heroPose} data-form={shown.form} data-aura={auraColor ? true : undefined} data-knocked={knockedDown || undefined} data-ulti={promoting || undefined} data-transforming={transformFx ? true : undefined} className={styles.hero}>
            <HeroCombatCharacter
              studentName={studentName || 'Hộ vệ'}
              form={shown.form}
              pose={heroPose}
              warriorId={shown.warriorId}
              frame={step}
              typing={phase === 'typing'}
              className={styles.heroSprite}
              canvasRef={heroCanvasRef}
              driven={driving}
            />
            {cleared[0] && <span className={styles.afterimage} />}
            {cleared[1] && <span className={styles.energyShield} />}
          </div>
          <div ref={bossContainerRef} data-battle-boss data-pose={bossPose} data-hp={bossHpState} data-charging={charging || undefined} className={styles.monster}>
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
                <canvas ref={bossRef} width={64} height={48} className={styles.bossSprite} />
              </>
            )}
          </div>
        </div>

        {damageHits.length > 0 && (
          <div key={'dmg-' + effectiveEventKey + effectivePhase} className={styles.damageLayer} data-target={effectivePhase === 'wrong' ? 'hero' : 'boss'} aria-hidden="true">
            {damageHits.map((hit, i) => (
              <span key={i} className={styles.damage} data-crit={hit.crit || undefined}
                style={{ '--dx': hit.dx + 'px', '--delay': hit.delay + 'ms' } as CSSProperties}>
                {hit.text}
              </span>
            ))}
          </div>
        )}

        {shownLine && (
          <p key={shownLineKey} className={styles.taunt} data-mood={shownLine.mood} role="status"
            style={{ '--line-delay': lineDelayMs + 'ms' } as CSSProperties}>
            {shownLine.laugh && <span className={styles.tauntLaugh}>{shownLine.laugh}</span>}
            {shownLine.line}
          </p>
        )}

        {charging && parryCharge && (
          <div key={'parry-' + parryCharge.key} className={styles.parryBanner} aria-live="polite">
            <span>⚡ BOSS ĐANG GỒNG · gõ đúng nhanh để PHẢN ĐÒN</span>
            <i className={styles.parryTimer} style={{ animationDuration: parryCharge.windowMs + 'ms' }} />
          </div>
        )}

        {shownBonus.length > 0 && (
          <div key={'bonus-' + effectiveEventKey} className={styles.bonusStack} aria-live="polite">
            {shownBonus.map((tag, i) => (
              <span key={tag} className={styles.bonusChip} data-tag={tag} style={{ '--i': i } as CSSProperties}>{BONUS_LABEL[tag]}</span>
            ))}
          </div>
        )}

        {phaseFx && (
          <div key={phaseFx.id} className={styles.phaseBanner} role="status">
            <span className={styles.phaseTitle}>PHA 2 · GIÁP VỠ</span>
            <span className={styles.phaseLine}>{phaseFx.line.laugh && <b>{phaseFx.line.laugh} </b>}{phaseFx.line.line}</span>
          </div>
        )}

        {dodgeFx && (
          <p key={dodgeFx} className={styles.dodgeBanner} role="status">NÉ HOÀN HẢO! · PHẢN CÔNG MỞ</p>
        )}

        {slowMotion && <p className={styles.replayTag} aria-hidden="true">● REPLAY · SLOW-MO</p>}

        {raceLine && (
          <p key={raceLine.id} className={styles.raceLine} data-ahead={raceLine.ahead || undefined} role="status">{raceLine.text}</p>
        )}

        {hitText && (
          <p key={eventKey + phase} className={styles.hitText} data-kind={phase} aria-hidden="true">{hitText}</p>
        )}

        {farewellDef && (
          <div
            key={'ulti-' + effectiveEventKey}
            className={styles.ultiBanner}
            style={{ '--ulti-color': farewellDef.primaryColor, '--ulti-glow': farewellDef.glowColor } as CSSProperties}
            aria-hidden="true"
          >
            <span className={styles.ultiLabel}>TUYỆT KỸ CUỐI</span>
            <span className={styles.ultiName}>{farewellDef.title}</span>
            <small className={styles.ultiWho}>{farewellDef.name}</small>
          </div>
        )}

        {stageFx && (
          <div key={stageFx.id} className={styles.stageFx} aria-hidden="true">
            {stageFx.cleared && <span className={styles.defeatBurst} />}
            {stageFx.cleared && <p className={styles.stageClear}>STAGE CLEAR</p>}
            {!stageFx.cleared && (
              <p className={styles.warning}>WARNING</p>
            )}
          </div>
        )}

        {transformFx && (
          <div
            key={transformFx.id}
            className={styles.transformFx}
            style={{ '--tf-color': transformFx.color } as CSSProperties}
            aria-hidden="true"
          >
            <span className={styles.transformBurst} />
            <p className={styles.transformLabel}>BIẾN HÌNH · DẠNG {transformFx.form}</p>
            <p className={styles.transformName}>
              <span className={styles.transformMystery}>? ? ?</span>
              <span className={styles.transformReveal}>{transformFx.name}</span>
            </p>
            <small className={styles.transformTitle}>{transformFx.title}</small>
          </div>
        )}

        <BattleVfxCanvas ref={vfxRef} />
      </div>
      {raid && (
        <div className={styles.raidStrip} style={{ '--raid-color': raid.color } as CSSProperties}
          aria-label={`Boss lớp ${raid.name}: còn ${Math.max(0, raid.maxHp - raid.damage)} trên ${raid.maxHp} HP. Bạn đã gây ${raid.myDamage} sát thương.`}>
          <span className={styles.raidLabel}>BOSS LỚP · {raid.name}</span>
          <span className={styles.raidTrack} aria-hidden="true">
            <span style={{ width: `${Math.round((Math.max(0, raid.maxHp - raid.damage) / Math.max(1, raid.maxHp)) * 100)}%` }} />
          </span>
          <small className={styles.raidNumbers}>
            {raid.damage >= raid.maxHp ? 'ĐÃ HẠ GỤC!' : `${Math.max(0, raid.maxHp - raid.damage)}/${raid.maxHp}`}
            {raid.gained > 0 && <b key={raid.gained} className={styles.raidGain}>+{raid.gained}</b>}
          </small>
        </div>
      )}
      {children && <div className={styles.controls}>{children}</div>}
      {track && <div className={styles.track}>{track}</div>}
    </section>
  );
}
