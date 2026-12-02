import { useEffect, useRef, useState, type ReactNode } from 'react';
import { audioManager } from '@/lib/audio';
import { HeroCombatCharacter } from '@/components/pixel/PixelCharacter';
import BattleVfxCanvas from './BattleVfxCanvas';
import { drawBattleBackdrop, drawBattleBoss } from './boss-art';
import {
  bossStageSizes,
  currentBossIndex,
  getBossStageByOrder,
  type BossArchetypeId,
} from './boss-stages';
import {
  computeCombatSnapshot,
  computeHeroForm,
  getWarriorDef,
  isRangedBossSkill,
  MELEE_DURATION_KEYBOARD_MS,
  MELEE_DURATION_NORMAL_MS,
  MELEE_DURATION_ULTIMATE_MS,
  selectBossSkill,
  STAGE_CLEAR_PAUSE_MS,
  WARRIOR_ROSTER,
  type BossSkillId,
  type CombatActorPose,
  type HeroForm,
  type HeroSkillId,
  type HeroSkillSpec,
  type WarriorArchetypeId,
} from './combat-engine';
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

function pickGhostWarriorId(seed: string): WarriorArchetypeId {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return WARRIOR_ROSTER[hash % WARRIOR_ROSTER.length].id;
}

const sealLabels: Record<VocabularySeal, string> = {
  pending: 'Còn nguyên', broken: 'Đã phá', restored: 'Đã khôi phục', missed: 'Chưa phá',
};

export default function VocabularyScene({
  phase = 'idle',
  eventKey,
  completed,
  total,
  keyboardOpen = false,
  seals,
  combo = false,
  rankDamaged = false,
  streak = 0,
  heroForm: heroFormProp,
  warriorId,
  chargeDurationMs = 10000,
  onChargeComplete,
  heroSkill,
  heroSkillSpec,
  bossSkill,
  bossOrder,
  stageCount = 3,
  isStageClear = false,
  paused = false,
  stageClearDurationMs = STAGE_CLEAR_PAUSE_MS,
  studentName,
  opponentMode = 'boss',
  ghostOpponent,
  track,
  children,
}: {
  phase?: VocabularyScenePhase;
  eventKey: string;
  completed: number;
  total: number;
  keyboardOpen?: boolean;
  seals: VocabularySeal[];
  combo?: boolean;
  rankDamaged?: boolean;
  streak?: number;
  heroForm?: HeroForm;
  warriorId?: WarriorArchetypeId;
  chargeDurationMs?: number;
  onChargeComplete?: () => void;
  heroSkill?: HeroSkillId;
  heroSkillSpec?: HeroSkillSpec;
  bossSkill?: BossSkillId;
  bossOrder?: readonly BossArchetypeId[];
  stageCount?: 1 | 3;
  isStageClear?: boolean;
  paused?: boolean;
  stageClearDurationMs?: number;
  studentName?: string | null;
  opponentMode?: 'boss' | 'ghost';
  ghostOpponent?: VocabularySceneGhostOpponent;
  track?: ReactNode;
  children?: ReactNode;
}) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const bossContainerRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLCanvasElement>(null);
  const middleRef = useRef<HTMLCanvasElement>(null);
  const nearRef = useRef<HTMLCanvasElement>(null);
  const bossRef = useRef<HTMLCanvasElement>(null);

  const arenaSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const [arenaSize, setArenaSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const previousStage = useRef<number | null>(null);
  const prevFormRef = useRef<number>(0);
  const charge = useRef<{
    key: string;
    start: number;
    pausedAt: number | null;
    totalPausedMs: number;
    fired: boolean;
  } | null>(null);
  const chargeCallback = useRef(onChargeComplete);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [banner, setBanner] = useState<{ text: string; kind: 'armor' | 'transform' | 'downgrade' } | null>(null);
  const [step, setStep] = useState(0);
  const [heroPose, setHeroPose] = useState<CombatActorPose>('idle');
  const [bossPose, setBossPose] = useState<CombatActorPose>('idle');
  const [chargeProgress, setChargeProgress] = useState(0);
  const [chargeBurst, setChargeBurst] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [stageFx, setStageFx] = useState<{ id: number; cleared: boolean } | null>(null);
  const [ghostPressure, setGhostPressure] = useState<{ seq: number; skill: BossSkillId } | null>(null);
  const prevGhostAttackSeqRef = useRef<number>(ghostOpponent?.attackSeq ?? 0);
  const ghostPressureTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fxId = useRef(0);
  const fxTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastClearedFxKeyRef = useRef<string>('');
  const lastClearedStageRef = useRef<number | null>(null);
  const clearedRef = useRef<boolean[]>([]);

  const lastHeroPoseRef = useRef<CombatActorPose>('idle');
  const lastBossPoseRef = useRef<CombatActorPose>('idle');
  const lastStepRef = useRef<number>(0);

  const isGhostMode = opponentMode === 'ghost' && Boolean(ghostOpponent);
  const ghostTotal = Math.max(1, ghostOpponent?.total ?? (total || seals.length || 1));
  const ghostCompleted = Math.min(ghostTotal, Math.max(0, ghostOpponent?.completed ?? 0));
  const ghostRemaining = Math.max(0, ghostTotal - ghostCompleted);
  const ghostWarriorId = ghostOpponent
    ? pickGhostWarriorId(ghostOpponent.studentId || ghostOpponent.name)
    : WARRIOR_ROSTER[0].id;
  const ghostForm = computeHeroForm(ghostCompleted, ghostTotal);

  const sizes = bossStageSizes(seals.length, stageCount);
  const handled = Math.min(Math.max(0, completed), seals.length);
  const rawStageIndex = currentBossIndex(handled, sizes);
  const [settledStageIndex, setSettledStageIndex] = useState(rawStageIndex);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdKeyRef = useRef<string>('');

  const isGhostPressureActive = isGhostMode && Boolean(ghostPressure) && !['first-correct', 'corrected', 'wrong'].includes(phase);
  const effectivePhase: VocabularyScenePhase = chargeBurst || isGhostPressureActive ? 'wrong' : phase;
  const effectiveBossSkill = bossSkill ?? (isGhostPressureActive ? ghostPressure?.skill : undefined);
  const effectiveEventKey = eventKey + (chargeBurst ? ':burst' : isGhostPressureActive && ghostPressure ? ':ghost-' + ghostPressure.seq : '');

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
  const armorLevel = cleared.slice(0, sizes.length).filter(Boolean).length;
  const perfect = seals.length > 0 && seals.every((seal) => seal === 'broken');
  const rankCracked = rankDamaged || seals.some((seal) => seal === 'restored' || seal === 'missed');
  const finished = seals.length > 0 && handled === seals.length;
  const opened = finished && cleared.every(Boolean);

  const heroForm: HeroForm = heroFormProp ?? computeHeroForm(streak, total);
  const warrior = warriorId ? getWarriorDef(warriorId) : null;
  const hitCount = heroSkillSpec?.hitCount ?? (heroForm + 2);
  const hitText =
    phase === 'first-correct'
      ? streak >= 3
        ? `x${streak} · ${hitCount}-HIT`
        : `${hitCount}-HIT!`
      : phase === 'corrected'
        ? `CRIT · ${hitCount}-HIT!`
        : '';

  useEffect(() => {
    if (canHoldStageClear) {
      if (holdKeyRef.current !== effectiveEventKey) {
        holdKeyRef.current = effectiveEventKey;
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
        holdTimerRef.current = setTimeout(() => {
          holdTimerRef.current = null;
          setSettledStageIndex(rawStageIndex);
        }, Math.max(900, stageClearDurationMs));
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
  }, [canHoldStageClear, effectiveEventKey, rawStageIndex, settledStageIndex, stageClearDurationMs]);

  useEffect(() => () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
  }, []);

  useEffect(() => { chargeCallback.current = onChargeComplete; }, [onChargeComplete]);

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

  useEffect(() => {
    if (burstTimer.current) clearTimeout(burstTimer.current);
    setChargeBurst(false);
  }, [eventKey]);

  useEffect(() => {
    charge.current = null;
    setChargeProgress(0);
  }, [eventKey]);

  useEffect(() => {
    const current = charge.current;
    if (!current) return;
    const now = performance.now();
    if (paused) {
      if (current.pausedAt === null) current.pausedAt = now;
    } else if (current.pausedAt !== null) {
      current.totalPausedMs += Math.max(0, now - current.pausedAt);
      current.pausedAt = null;
    }
  }, [paused]);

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
    if (isGhostMode || phase === 'listening') {
      charge.current = null;
      setChargeProgress(0);
      return;
    }
    if (finished || !['idle', 'typing', 'review'].includes(phase)) return;
    if (paused) return;

    const now = performance.now();
    if (charge.current?.key !== eventKey) {
      charge.current = { key: eventKey, start: now, pausedAt: null, totalPausedMs: 0, fired: false };
      setChargeProgress(0);
    } else if (charge.current.pausedAt !== null) {
      charge.current.totalPausedMs += Math.max(0, now - charge.current.pausedAt);
      charge.current.pausedAt = null;
    }

    const tick = () => {
      const cur = charge.current;
      if (!cur || cur.key !== eventKey || cur.pausedAt !== null) return;
      const elapsed = Math.max(0, performance.now() - cur.start - cur.totalPausedMs);
      const progress = Math.min(1, elapsed / chargeDurationMs);
      setChargeProgress(progress);
      if (progress === 1 && !cur.fired) {
        cur.fired = true;
        setChargeBurst(true);
        chargeCallback.current?.();
        burstTimer.current = setTimeout(() => setChargeBurst(false), 580);
      }
    };
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [eventKey, phase, chargeDurationMs, finished, paused]);

  useEffect(() => () => { if (burstTimer.current) clearTimeout(burstTimer.current); }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    drawBattleBackdrop(farRef.current, stage.id, 0);
    drawBattleBackdrop(middleRef.current, stage.id, 1);
    drawBattleBackdrop(nearRef.current, stage.id, 2);
  }, [stage.id]);

  useEffect(() => {
    if (isGhostMode) return;
    drawBattleBoss(bossRef.current, stage.id, bossPose, step);
  }, [isGhostMode, stage.id, bossPose, step]);

  useEffect(() => {
    if (finished) { audioManager.stopBattleMusic(); return; }
    audioManager.startBattleMusic(stageIndex);
  }, [stageIndex, finished]);

  useEffect(() => () => audioManager.stopBattleMusic(), []);

  // Form transformation & downgrade notifications
  useEffect(() => {
    const prev = prevFormRef.current;
    prevFormRef.current = heroForm;
    if (heroForm > prev && heroForm >= 1 && heroForm <= 3) {
      audioManager.playTransform();
      setBanner({
        text: warrior ? `BIẾN THÂN CẤP ${heroForm} · ${warrior.name.toUpperCase()}` : `BIẾN THÂN CẤP ${heroForm}`,
        kind: 'transform',
      });
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
      bannerTimer.current = setTimeout(() => setBanner(null), 950);
    } else if (heroForm < prev) {
      setBanner({
        text: `GIẢM CẤP F${heroForm}${warrior ? ` · ${warrior.name}` : ''}`,
        kind: 'downgrade',
      });
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
      bannerTimer.current = setTimeout(() => setBanner(null), 700);
    }
  }, [heroForm, warrior]);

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
    const prevStageDef = getBossStageByOrder(bossOrder, last);
    const wasCleared = clearedRef.current[last];
    audioManager.playBossWarning();
    setBanner({
      text: wasCleared ? 'GIÁP MỚI: ' + prevStageDef.armor : prevStageDef.name + ' rút lui',
      kind: 'armor',
    });
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), 800);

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
  }, [stageIndex, bossOrder, isStageClear, finished]);

  useEffect(() => () => {
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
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

    const setPoseState = (nextHero: CombatActorPose, nextBoss: CombatActorPose, nextStep: number) => {
      if (lastHeroPoseRef.current !== nextHero) {
        lastHeroPoseRef.current = nextHero;
        setHeroPose(nextHero);
      }
      if (lastBossPoseRef.current !== nextBoss) {
        lastBossPoseRef.current = nextBoss;
        setBossPose(nextBoss);
      }
      if (lastStepRef.current !== nextStep) {
        lastStepRef.current = nextStep;
        setStep(nextStep);
      }
    };

    const isCombatEvent = ['first-correct', 'corrected', 'wrong'].includes(effectivePhase);
    if (!isCombatEvent) {
      resetTransforms();
      const restingBossPose: CombatActorPose = finished && opened ? 'defeated' : 'idle';
      setPoseState('idle', restingBossPose, 0);
      return;
    }

    const effectiveClear = !isGhostMode && Boolean(isStageClear);

    if (reducedMotion) {
      resetTransforms();
      const wrong = effectivePhase === 'wrong';
      const ranged = wrong && effectiveBossSkill ? isRangedBossSkill(effectiveBossSkill) : false;
      const staticBossPose: CombatActorPose = !wrong && (effectiveClear || (finished && opened))
        ? 'defeated'
        : wrong
          ? 'attack'
          : 'hit';
      const staticHeroPose: CombatActorPose = wrong ? (ranged ? 'stunned' : 'hit') : 'attack';
      setPoseState(staticHeroPose, staticBossPose, 1);
      const clearStatic = setTimeout(() => {
        setPoseState('idle', finished && opened ? 'defeated' : 'idle', 0);
      }, effectiveClear ? stageClearDurationMs : 360);
      return () => clearTimeout(clearStatic);
    }

    const wrong = effectivePhase === 'wrong';
    const ranged = wrong && effectiveBossSkill ? isRangedBossSkill(effectiveBossSkill) : false;
    const duration = effectiveClear
      ? MELEE_DURATION_ULTIMATE_MS
      : keyboardOpen
        ? MELEE_DURATION_KEYBOARD_MS
        : MELEE_DURATION_NORMAL_MS;
    const heroBaseX = keyboardOpen ? 0.20 : 0.22;
    const bossBaseX = keyboardOpen ? 0.80 : 0.78;
    const started = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - started;
      const progress = Math.min(1, elapsed / duration);
      const snapshot = computeCombatSnapshot({
        progress,
        attacker: wrong ? 'boss' : 'hero',
        isStageClear: effectiveClear,
        isRangedBossSkill: ranged,
        keyboardOpen,
        reducedMotion: false,
      });

      const { width, height } = arenaSizeRef.current;
      const heroDx = (snapshot.heroX - heroBaseX) * width;
      const heroDy = snapshot.heroYOffset * height;
      const bossDx = (snapshot.bossX - bossBaseX) * width;
      const bossDy = snapshot.bossYOffset * height;

      if (heroEl) heroEl.style.transform = `translate3d(${heroDx.toFixed(2)}px, ${heroDy.toFixed(2)}px, 0)`;
      if (bossEl) bossEl.style.transform = `translate3d(${bossDx.toFixed(2)}px, ${bossDy.toFixed(2)}px, 0)`;
      if (arenaEl) {
        arenaEl.style.transform = snapshot.shakePx !== 0
          ? `translate3d(${snapshot.shakePx.toFixed(2)}px, 0px, 0)`
          : 'translate3d(0px, 0px, 0)';
      }

      const nextStep = progress >= 1 ? 0 : Math.floor(elapsed / 90) % 4;
      setPoseState(snapshot.heroPose, snapshot.bossPose, nextStep);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        resetTransforms();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      resetTransforms();
    };
  }, [effectivePhase, effectiveEventKey, keyboardOpen, reducedMotion, effectiveBossSkill, isGhostMode, isStageClear, stageClearDurationMs, finished, opened]);

  return (
    <section aria-label="Trận đấu từ vựng" className={styles.scene} data-vocab-cockpit data-keyboard-open={keyboardOpen || undefined}>
      <div
        ref={arenaRef}
        className={styles.arena}
        data-stage={finished ? (opened ? 'open' : 'blocked') : 'battle'}
        data-charge-burst={chargeBurst || undefined}
        data-boss={stage.id}
        data-full-width={!children || undefined}
        data-focus={streak >= 4 || stageIndex === sizes.length - 1 || undefined}
      >
        <canvas ref={farRef} width={480} height={78} className={styles.backdrop + ' ' + styles.far} aria-hidden="true" />
        <canvas ref={middleRef} width={480} height={78} className={styles.backdrop + ' ' + styles.middle} aria-hidden="true" />
        <canvas ref={nearRef} width={480} height={78} className={styles.backdrop + ' ' + styles.near} aria-hidden="true" />

        <div className={styles.heroHud} aria-label={`Giáp Hộ vệ: ${armorLevel} trên ${sizes.length} chặng, Biến thân cấp ${heroForm}`}>
          <div className={styles.heroTitleRow}>
            <span>{warrior ? warrior.name.toUpperCase() : 'HỘ VỆ'}</span>
            <span className={styles.formBadge} data-form={heroForm} title={`Cấp biến thân ${heroForm}/3`}>
              F{heroForm}
            </span>
          </div>
          <span className={styles.armorMarks}>{sizes.map((_, index) => <i key={index} data-active={armorLevel > index || undefined} />)}</span>
        </div>

        <p className={styles.progress}>
          {isGhostMode ? 'PvP Ghost' : opened ? 'Cổng đã mở' : finished ? 'Boss còn giáp' : stage.area} · {handled}/{seals.length}
        </p>

        {isGhostMode && ghostOpponent ? (
          <div className={styles.ghostHud} aria-label={`${ghostOpponent.name}: còn ${ghostRemaining} trên ${ghostTotal} từ`}>
            <span className={styles.ghostName}>{ghostOpponent.name}</span>
            {ghostOpponent.isCoach && <span className={styles.ghostTag}>Mốc mô phỏng</span>}
            <div className={styles.ghostHpTrack} aria-hidden='true'>
              <span className={styles.ghostHpFill} style={{ width: `${Math.round((ghostRemaining / ghostTotal) * 100)}%` }} />
            </div>
            <small>Còn {ghostRemaining}/{ghostTotal}</small>
          </div>
        ) : (
          <div className={styles.bossHud} aria-label={stage.name + ': còn ' + hp + ' trên ' + currentSeals.length + ' giáp'}>
            <span>{stage.name}</span>
            <ol>{currentSeals.map((seal, index) => <li key={index} data-seal={seal} title={sealLabels[seal]} />)}</ol>
            <small>HP {hp}/{currentSeals.length}</small>
          </div>
        )}

        {!finished && !isGhostMode && (
          <div
            className={styles.chargeBar}
            role="progressbar"
            aria-label="Boss đang gồng chiêu"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(chargeProgress * 100)}
          >
            <span
              className={styles.chargeFill}
              data-full={chargeProgress === 1 || undefined}
              style={{ width: Math.round(chargeProgress * 100) + '%' }}
            />
          </div>
        )}

        <div
          data-phase={effectivePhase}
          data-combo={combo || undefined}
          data-foot={cleared[0] || undefined}
          data-body={cleared[1] || undefined}
          data-buster={cleared[2] || undefined}
          data-gold={(finished && perfect) || undefined}
          className={styles.actors}
          aria-hidden="true"
        >
          <div ref={heroContainerRef} data-battle-hero className={styles.hero}>
            <HeroCombatCharacter
              studentName={studentName || 'Hộ vệ'}
              form={heroForm}
              pose={heroPose}
              warriorId={warriorId}
              frame={step}
              typing={phase === 'typing'}
              className={styles.heroSprite}
            />
            {cleared[0] && <span className={styles.afterimage} />}
            {cleared[1] && <span className={styles.energyShield} />}
          </div>
          <div ref={bossContainerRef} data-battle-boss className={styles.monster}>
            {isGhostMode && ghostOpponent ? (
              <div className={styles.ghostActor}>
                <HeroCombatCharacter
                  studentName={ghostOpponent.name}
                  form={ghostForm}
                  pose={bossPose}
                  warriorId={ghostWarriorId}
                  frame={step}
                  className={`${styles.heroSprite} ${styles.ghostSprite}`}
                />
                <span className={styles.ghostAura} aria-hidden='true' />
              </div>
            ) : (
              <canvas ref={bossRef} width={64} height={48} className={styles.bossSprite} />
            )}
          </div>
        </div>

        {hitText && !reducedMotion && (
          <p key={eventKey + phase} className={styles.hitText} data-kind={phase} aria-hidden="true">{hitText}</p>
        )}

        {stageFx && !reducedMotion && (
          <div key={stageFx.id} className={styles.stageFx} aria-hidden="true">
            {stageFx.cleared && <span className={styles.defeatBurst} />}
            {stageFx.cleared && <p className={styles.stageClear}>STAGE CLEAR</p>}
            {!keyboardOpen && !stageFx.cleared && (
              <p className={styles.warning}>WARNING</p>
            )}
          </div>
        )}

        <BattleVfxCanvas
          phase={effectivePhase}
          eventKey={effectiveEventKey}
          combo={combo}
          keyboardOpen={keyboardOpen}
          reducedMotion={reducedMotion}
          arenaSize={arenaSize}
          heroSkill={heroSkill}
          heroSkillSpec={heroSkillSpec}
          bossSkill={effectiveBossSkill}
          isStageClear={isGhostMode ? false : isStageClear}
        />

        <p
          className={styles.rank}
          data-cracked={rankCracked || undefined}
          aria-label={rankCracked ? 'Hạng A, đã mất hạng S' : 'Hạng S, chưa mắc lỗi'}
        >
          {rankCracked ? 'A-RANK' : 'S-RANK'}
        </p>

        {banner && (
          <p className={styles.banner} data-kind={banner.kind} role="status">{banner.text}</p>
        )}

        {!isGhostMode && <ol className={styles.stageMarks} aria-label='Tiến độ boss'>
          {sizes.map((size, index) => {
            const end = sizes.slice(0, index + 1).reduce((sum, item) => sum + item, 0);
            const status = cleared[index] ? 'defeated' : handled >= end ? 'escaped' : index === stageIndex ? 'current' : 'pending';
            const bossMeta = getBossStageByOrder(bossOrder, index);
            return (
              <li
                key={index}
                data-status={status}
                title={bossMeta.name + ': ' + (status === 'defeated' ? 'Đã hạ' : status === 'escaped' ? 'Rút lui' : status === 'current' ? 'Đang đấu' : 'Chưa gặp')}
              >
                {index + 1}
              </li>
            );
          })}
        </ol>}

        <ul className={styles.seals} aria-label="Ấn đá">
          {seals.map((seal, index) => (
            <li
              key={index}
              data-seal={seal}
              title={'Ấn ' + (index + 1) + ' · ' + sealLabels[seal]}
              aria-label={'Ấn ' + (index + 1) + ' · ' + sealLabels[seal]}
            />
          ))}
        </ul>
      </div>
      {children && <div className={styles.controls}>{children}</div>}
      {track && <div className={styles.track}>{track}</div>}
    </section>
  );
}
