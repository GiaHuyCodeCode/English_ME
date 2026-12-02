import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
  HERO_SKILL_MOTION,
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
import { formatOpponentName } from './opponent-display';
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

function pickGhostWarriorId(seed: string): WarriorArchetypeId {
  return WARRIOR_ROSTER[hashSeed(seed) % WARRIOR_ROSTER.length].id;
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
  warriorId,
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

  const [step, setStep] = useState(0);
  const [heroPose, setHeroPose] = useState<CombatActorPose>('idle');
  const [bossPose, setBossPose] = useState<CombatActorPose>('idle');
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
  const lastBossPoseRef = useRef<CombatActorPose>('idle');
  const lastStepRef = useRef<number>(0);

  const isGhostMode = opponentMode === 'ghost' && Boolean(ghostOpponent);
  const displayOpponentName = ghostOpponent ? formatOpponentName(ghostOpponent.name) : '';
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
  const hitCount = heroSkillSpec?.hitCount ?? (heroForm + 2);
  const hitText =
    phase === 'first-correct'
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
    const base = 40 + heroForm * 35;
    for (let i = 0; i < Math.min(8, hitCount); i++) {
      const crit = isStageClear || (heroSkillSpec?.isUlti ?? false) || i === hitCount - 1;
      damageHits.push({
        text: String(base + ((seed >>> i) % 60) * (crit ? 3 : 1)),
        dx: ((seed >>> (i * 2)) % 70) - 35,
        delay: 420 + i * 70,
        crit,
      });
    }
  }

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
        heroMotion: heroSkill ? HERO_SKILL_MOTION[heroSkill] : undefined,
        counter: combo,
        isUlti: Boolean(heroSkillSpec?.isUlti),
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
          ? `translate3d(${snapshot.shakePx.toFixed(2)}px, ${(snapshot.shakePx * 0.5).toFixed(2)}px, 0)`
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
  }, [effectivePhase, effectiveEventKey, keyboardOpen, reducedMotion, effectiveBossSkill, isGhostMode, isStageClear, stageClearDurationMs, finished, opened, heroSkill, heroSkillSpec, combo]);

  return (
    <section aria-label="Trận đấu từ vựng" className={styles.scene} data-vocab-cockpit data-keyboard-open={keyboardOpen || undefined}>
      <div
        ref={arenaRef}
        className={styles.arena}
        data-stage={finished ? (opened ? 'open' : 'blocked') : 'battle'}
        data-boss={stage.id}
        data-full-width={!children || undefined}
        data-focus={streak >= 4 || stageIndex === sizes.length - 1 || undefined}
      >
        <canvas ref={farRef} width={480} height={78} className={styles.backdrop + ' ' + styles.far} aria-hidden="true" />
        <canvas ref={middleRef} width={480} height={78} className={styles.backdrop + ' ' + styles.middle} aria-hidden="true" />
        <canvas ref={nearRef} width={480} height={78} className={styles.backdrop + ' ' + styles.near} aria-hidden="true" />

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
          <div className={styles.bossHud} aria-label={stage.name + ': còn ' + hp + ' trên ' + currentSeals.length + ' giáp'}>
            <span>{stage.name}</span>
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
          <div ref={heroContainerRef} data-battle-hero data-pose={heroPose} data-form={heroForm} className={styles.hero}>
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
          <div ref={bossContainerRef} data-battle-boss data-pose={bossPose} className={styles.monster}>
            {isGhostMode && ghostOpponent ? (
              <div className={styles.ghostActor}>
                <HeroCombatCharacter
                  studentName={displayOpponentName}
                  form={ghostForm}
                  pose={bossPose}
                  warriorId={ghostWarriorId}
                  frame={step}
                  className={styles.heroSprite}
                />
              </div>
            ) : (
              <canvas ref={bossRef} width={64} height={48} className={styles.bossSprite} />
            )}
          </div>
        </div>

        {damageHits.length > 0 && !reducedMotion && (
          <div key={'dmg-' + effectiveEventKey + effectivePhase} className={styles.damageLayer} data-target={effectivePhase === 'wrong' ? 'hero' : 'boss'} aria-hidden="true">
            {damageHits.map((hit, i) => (
              <span key={i} className={styles.damage} data-crit={hit.crit || undefined}
                style={{ '--dx': hit.dx + 'px', '--delay': hit.delay + 'ms' } as CSSProperties}>
                {hit.text}
              </span>
            ))}
          </div>
        )}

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
      </div>
      {children && <div className={styles.controls}>{children}</div>}
      {track && <div className={styles.track}>{track}</div>}
    </section>
  );
}
