import { battleHighlight, inputStreakTier } from './battle-presentation';
import { SIMPLE_ADVANCE_MS, exchangeHoldFor, useBattleMode } from './battle-mode';
import { BOSS_FALL_MS } from './boss-art';
import { cinematicFor } from './cinematic-scripts';
import { prepareCutawayArt, type CutawayArt } from './cutaway-art';
import { scriptMs, type CinematicScript } from './cinematic-director';
import { markBossIntro, shouldPlayBossIntro } from './boss-intro-seen';
import { BattleModeNotice, BattleModeSwitch } from './BattleModeSwitch';
import { BattleGuideButton } from './BattleGuideButton';
import { PARRY_CHOICE_MS, buildMeaningChoice, setCueSettings, startsBlind, useCueSettings, type CueMode, type MeaningChoice, CUE_MODE_LABEL } from './cue-rules';
import { senseFor, veilNow, type BossSense } from './boss-senses';
import { SimpleFrame } from './SimpleFrame';
import { useState, useEffect, useRef, useMemo, useCallback, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type CSSProperties, type ReactNode, type TouchEvent as ReactTouchEvent } from 'react';
import { VocabCard, Submission, getStudentColors, getCalculatedStage, getClassRaid } from '@/lib/local-store';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Flame,
  Eye,
} from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { getLocalIPA } from '@/lib/ipa-dictionary';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { WordIpa } from '@/components/ui/WordIpa';
import { Input, Select } from '@/components/ui/input';
import VocabularyScene, {
  type VocabularySceneGhostOpponent,
  type VocabularyScenePhase,
} from './VocabularyScene';
import { spellingDiff } from './spelling-diff';
import { BOSS_ARCHETYPES, bossStageSizes, currentBossIndex, DEFAULT_BOSS_ORDER, rollRevengeBoss, rollRound1BossOrder, type BossArchetypeId } from './boss-stages';
import {
  advanceHeroTransform,
  isWarriorMilestone,
  buildHeroSkillSpec,
  buildPromotionUltiSpec,
  heroSequenceDurationMs,
  INITIAL_HERO_TRANSFORM_STATE,
  isBossClearedAtStep,
  rollMatchWarriors,
  selectBossSkill,
  selectHeroSkill,
  STAGE_CLEAR_PAUSE_MS,
  bossUltimateFor,
  type BossSkillId,
  type HeroSkillId,
  type HeroSkillSpec,
  type HeroTransformState,
  type MatchWarriors,
} from './combat-engine';
import { exchangeEnterAction } from './exchange-skip';
import { drawMatchWarriors, rerollFreshWarrior } from '@/lib/warrior-deck';
import styles from './DictationBlock.module.css';
import {
  AURA_ITEMS,
  bonusMultiplier,
  computeBattleGrade,
  earnBattleTitles,
  getAura,
  GRADE_VERDICT,
  HERO_MAX_HEARTS,
  heartsAfterHit,
  isParryTurn,
  loadLootState,
  parryWindowMs,
  echoOf,
  hashSeed,
  pickBossLine,
  pickClassTrapWords,
  pickWeakPointWords,
  rageAfterCorrect,
  rageAfterWrong,
  RARITY_LABEL,
  REVIVE_HEARTS,
  rollLoot,
  saveLootState,
  type AuraItem,
  type BattleGrade,
  type BattleStats,
  type BattleTitle,
  type BonusTag,
  type BossLine,
  type LootState,
} from './battle-flavor';
import {
  RHYTHM_SPEEDUP,
  awardBattleCards,
  PITY_BATTLES,
  emptyMemory,
  hiddenBossUnlocked,
  loadMemory,
  pickGreeting,
  recordClean,
  recordEncounter,
  recordMiss,
  recordWin,
  saveMemory,
  typingRhythm,
  type BattleMemory,
} from './battle-extras';
import { speechWaitMs, watchSpeechEnd } from './speech-wait';
import { MascotBadge } from '@/components/ui/MascotBadge';

const WRONG_MIN_READ_MS = 1500;

/** The per-word answers of a vocabulary submission, whatever shape it was stored in. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function submissionAnswers(sub: Submission): any[] {
  if (sub.assignmentType !== 'vocabulary') return [];
  if (Array.isArray(sub.vocabAnswers)) return sub.vocabAnswers;
  if (sub.vocabAnswers && typeof sub.vocabAnswers === 'object') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const obj = sub.vocabAnswers as any;
    if (Array.isArray(obj.vocabAnswers)) return obj.vocabAnswers;
    return Object.keys(obj)
      .filter((k) => k !== 'auto_submit' && k !== 'isTeacherSynced' && k !== 'note' && k !== 'syncedAt')
      .map((k) => ({
        word: k,
        correctAnswer: k,
        isCorrect: typeof obj[k] === 'string' ? obj[k].trim().toLowerCase() === k.toLowerCase() : Boolean(obj[k]),
      }));
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (Array.isArray((sub as any).details)) return (sub as any).details;
  return [];
}

const EMPTY_STATS = (): BattleStats => ({
  totalWords: 0,
  firstCorrect: 0,
  maxStreak: 0,
  replays: 0,
  hintsUsed: 0,
  knockdowns: 0,
  totalWrong: 0,
  parries: 0,
  weakPointHits: 0,
  trapBreaks: 0,
  blindHits: 0,
  fastestMs: null,
});

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Not supported (iOS Safari): nothing to do.
  }
}

interface DictationBlockProps {
  vocabCards: VocabCard[];
  answers: Record<string, string>;
  attemptsRecord?: Record<string, number>;
  onAnswerChange: (word: string, val: string) => void;
  handleSpeak: (text: string, rate?: number, audioUrl?: string, onEnd?: () => void) => void;
  isSubmitted: boolean;
  isRequirementWorkflow?: boolean;
  onFinishDictation?: (
    score: number, answers: Record<string, string>, attempts: Record<string, number>,
    firstAnswers: Record<string, string>, attemptHistory: Record<string, string[]>
  ) => void;
  useCardIds?: boolean;
  ordered?: boolean;
  onWordComplete?: () => void;
  /** A new word is on screen: the race clock starts counting again. */
  onWordShown?: () => void;
  renderGhostTrack?: (completed: number, total: number) => ReactNode;
  renderGhostResults?: ReactNode;
  hideStudentAnswer?: boolean;
  onProgressUpdate?: (stats: {
    completed: number;
    incorrect: number;
    pending: number;
    statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'>;
    currentIdx: number;
    roundWords: VocabCard[];
    onJumpToQuestion?: (idx: number) => void;
  }) => void;
  allSubmissions?: Submission[];
  speakMode?: 'before' | 'after';
  onTriggerStageClear?: (durationMs?: number) => void;
  opponentMode?: 'boss' | 'ghost';
  ghostOpponent?: VocabularySceneGhostOpponent;
  isSubmitting?: boolean;
  autoSubmitBanner?: ReactNode;
  onFinishedStateChange?: (payload: {
    isFinished: boolean;
    score?: number;
    answers?: Record<string, string>;
    attempts?: Record<string, number>;
    attemptHistory?: Record<string, string[]>;
  }) => void;
}

export function DictationBlock({
  vocabCards,
  answers,
  attemptsRecord,
  onAnswerChange,
  handleSpeak,
  isSubmitted,
  onFinishDictation,
  useCardIds = false,
  ordered = false,
  onWordComplete,
  onWordShown,
  renderGhostTrack,
  renderGhostResults,
  onProgressUpdate,
  allSubmissions,
  speakMode = 'after',
  hideStudentAnswer = false,
  onTriggerStageClear,
  opponentMode = 'boss',
  ghostOpponent,
  isSubmitting = false,
  autoSubmitBanner,
  onFinishedStateChange,
}: DictationBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const answerKey = useCallback((card: VocabCard) => useCardIds ? card.id : card.word, [useCardIds]);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const { mode: battleMode, setMode: setBattleMode, profile, notice: battleNotice, dismissNotice } = useBattleMode();
  const [sceneEvent, setSceneEvent] = useState<{
    phase: VocabularyScenePhase;
    wordEvent: string;
    heroSkill?: HeroSkillId;
    heroSkillSpec?: HeroSkillSpec;
    bossSkill?: BossSkillId;
    isStageClear?: boolean;
    /** The ultimate ends on the hero turning its back (the lesson's last word, or a mode that always does). */
    turnAway?: boolean;
    bossLine?: BossLine;
    bonusTags?: BonusTag[];
    heavyHit?: boolean;
    rageUltimate?: boolean;
    /** A charged boss hit released because the parry window ran out (not a wrong answer). */
    release?: boolean;
    at?: number;
  }>();
  // Hero hearts / knock-down, boss rage, parry window: flavor only, the score never depends on them.
  const [hearts, setHearts] = useState(HERO_MAX_HEARTS);
  const heartsRef = useRef(HERO_MAX_HEARTS);
  const [knockedDown, setKnockedDown] = useState(false);
  const knockedDownRef = useRef(false);
  const [rage, setRage] = useState(0);
  const rageRef = useRef(0);
  const [parry, setParry] = useState<{ wordEvent: string; deadline: number; windowMs: number; line: BossLine; choice?: MeaningChoice } | null>(null);
  const parryRef = useRef<typeof parry>(null);
  const parryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const turnRef = useRef(0);
  const lastTurnEvent = useRef('');
  const statsRef = useRef<BattleStats>(EMPTY_STATS());
  const wordShownAt = useRef(0);
  const bestExchange = useRef<{ score: number; heroSkill: HeroSkillId; heroSkillSpec: HeroSkillSpec; caption: string } | null>(null);
  // Typing rhythm (keystroke times of the current word), perfect dodge.
  const keyTimes = useRef<{ event: string; times: number[] }>({ event: '', times: [] });
  const [dodge, setDodge] = useState<{ wordEvent: string; at: number } | null>(null);
  // What the bosses remember about this player (this device only), boss cards and the hidden boss.
  const memoryRef = useRef<BattleMemory>(emptyMemory());
  const [hiddenBoss, setHiddenBoss] = useState(false);
  const [ultiCutaway, setUltiCutaway] = useState<{ wordEvent: string; script: CinematicScript; art: CutawayArt } | null>(null);
  const [bossIntro, setBossIntro] = useState<{ bossId: BossArchetypeId; script: CinematicScript; art: CutawayArt } | null>(null);
  const endBossIntro = useCallback(() => {
    setBossIntro(null);
  }, []);
  const [greeting, setGreeting] = useState<{ key: string; line: BossLine } | null>(null);
  const greetedRef = useRef('');
  const greetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loot, setLoot] = useState<LootState>({ owned: [], equipped: null, titles: [] });
  const [battleResult, setBattleResult] = useState<{
    grade: BattleGrade;
    points: number;
    titles: (BattleTitle & { isNew: boolean })[];
    drop: AuraItem;
    dropIsNew: boolean;
    cardsAdded: BossArchetypeId[];
    cardsOwned: BossArchetypeId[];
    /** The new card came from the pity timer, not from the grade. */
    cardByPity: boolean;
    /** Winning battles counted toward the next pity card (0 right after one). */
    pityCount: number;
    hiddenUnlocked: boolean;
  } | null>(null);
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    setLoot(loadLootState());
    memoryRef.current = loadMemory();
    setHiddenBoss(hiddenBossUnlocked(memoryRef.current));
    return () => {
      if (greetTimer.current) clearTimeout(greetTimer.current);
    };
  }, []);

  const rememberMemory = (next: BattleMemory) => {
    memoryRef.current = next;
    saveMemory(next);
  };

  const setHeroHearts = (next: number) => {
    heartsRef.current = next;
    setHearts(next);
  };
  const setHeroKnocked = (next: boolean) => {
    knockedDownRef.current = next;
    setKnockedDown(next);
  };
  const setBossRage = (next: number) => {
    rageRef.current = next;
    setRage(next);
  };
  const clearParry = () => {
    if (parryTimer.current) clearTimeout(parryTimer.current);
    parryTimer.current = null;
    parryRef.current = null;
    setParry(null);
  };
  /** The boss's blow lands on the hero: lose hearts, maybe get knocked down. Returns true on a knock-down. */
  const heroTakesHit = (ultimate: boolean) => {
    if (knockedDownRef.current) return false;
    const next = heartsAfterHit(heartsRef.current, ultimate);
    setHeroHearts(next);
    vibrate(ultimate ? [80, 50, 140] : 70);
    if (next === 0) {
      setHeroKnocked(true);
      statsRef.current.knockdowns += 1;
      return true;
    }
    return false;
  };
  const [transformState, setTransformState] = useState<HeroTransformState>(INITIAL_HERO_TRANSFORM_STATE);
  const [matchWarriors, setMatchWarriors] = useState<
    MatchWarriors
  >(() => rollMatchWarriors());
  // Dropping a streak level (wrong answer) also brings a new warrior, not the one that form had before.
  const shownFormRef = useRef(transformState.form);
  useEffect(() => {
    const prev = shownFormRef.current;
    shownFormRef.current = transformState.form;
    if (transformState.form < prev) {
      setMatchWarriors((m) => rerollFreshWarrior(m, transformState.form, m[prev]));
    }
  }, [transformState.form]);
  const [round1BossOrder, setRound1BossOrder] = useState<BossArchetypeId[]>(() => rollRound1BossOrder());
  const [revengeBossId, setRevengeBossId] = useState<BossArchetypeId>(() => rollRevengeBoss());
  const [roundBattleCompleted, setRoundBattleCompleted] = useState<Set<string>>(() => new Set());
  const [listening, setListening] = useState<string>();
  const attemptHistory = useRef<Record<string, string[]>>(Object.create(null));
  const completedWords = useRef(new Set<string>());
  const playback = useRef(0);
  const cancelSpeechWatch = useRef<(() => void) | null>(null);
  const playWordDelayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const correctionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageClearFinishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checking = useRef(false);
  const stageClearLock = useRef(false);
  const heroAttackSeqRef = useRef(0);
  const recentHeroSkillsRef = useRef<HeroSkillId[]>([]);
  const bossAttackSeqRef = useRef(0);
  /** Wrong answers in a row: from the third one the boss's voice turns menacing. */
  const wrongRunRef = useRef(0);
  const advance = useRef<() => void>(null);
  // performance.now() at which the hero's current combo/ultimate finishes on screen; the next word waits for it.
  const exchangeEndsAt = useRef(0);
  // Switching to simple while a right answer's exchange is still playing: the scene goes away, so nothing will
  // report the exchange as over. The word moves on after the short simple hold instead.
  useEffect(() => {
    if (profile.arena || !advance.current) return;
    exchangeEndsAt.current = performance.now() + SIMPLE_ADVANCE_MS;
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(() => advance.current?.(), SIMPLE_ADVANCE_MS);
  }, [profile.arena]);
  // Enter skips the hero's exchange once per answer; the scene then hands over as usual.
  const [skipKey, setSkipKey] = useState(0);
  const exchangeSkipped = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const hasSubmittedRef = useRef<boolean>(false);
  const wasSubmittingRef = useRef<boolean>(false);

  useEffect(() => {
    if (isSubmitting) {
      wasSubmittingRef.current = true;
    } else if (wasSubmittingRef.current) {
      wasSubmittingRef.current = false;
      if (!isSubmitted) {
        hasSubmittedRef.current = false;
      }
    }
  }, [isSubmitting, isSubmitted]);

  const updateKeyboardOpen = useCallback(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    // iOS can shrink innerHeight together with the keyboard; the layout viewport (clientHeight) does not.
    const layoutHeight = Math.max(window.innerHeight, document.documentElement.clientHeight);
    setKeyboardOpen(Math.abs(viewport.scale - 1) < 0.05 && layoutHeight - viewport.height > 120 && document.activeElement === inputRef.current);
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', updateKeyboardOpen);
    return () => viewport?.removeEventListener('resize', updateKeyboardOpen);
  }, [updateKeyboardOpen]);

  const [streakCount, setStreakCount] = useState(0);
  const [inlineDiff, setInlineDiff] = useState<{
    phase: 'red-strikethrough' | 'yellow-correction';
    tokens: { studentChar: string; targetChar: string; isMatch: boolean }[];
  } | null>(null);

  const streakStyle = inputStreakTier(streakCount);

  const streakTier = useMemo(() => {
    if (streakCount >= 10) {
      return {
        speaker: 'bg-warning text-warning-foreground border-warning hover:bg-warning/90',
        ringActive: 'border-warning focus-visible:ring-warning',
        badgeVariant: 'warning' as const,
      };
    }
    if (streakCount >= 5) {
      return {
        speaker: 'bg-success text-success-foreground border-success hover:bg-success/90',
        ringActive: 'border-success focus-visible:ring-success',
        badgeVariant: 'success' as const,
      };
    }
    if (streakCount >= 3) {
      return {
        speaker: 'bg-[var(--tower-cobalt,#1b4fa7)] text-[#fcf8f0] border-[var(--tower-cobalt,#1b4fa7)] hover:opacity-90',
        ringActive: 'border-primary focus-visible:ring-primary',
        badgeVariant: 'accent' as const,
      };
    }
    return {
      speaker: 'bg-primary text-primary-foreground border-primary hover:bg-primary/90',
      ringActive: 'border-primary focus-visible:ring-primary',
      badgeVariant: 'accent' as const,
    };
  }, [streakCount]);

  const [currentRound, setCurrentRound] = useState(1);
  const [roundWords, setRoundWords] = useState<VocabCard[]>([]);
  const [roundCorrectWords, setRoundCorrectWords] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [calculatedScore, setCalculatedScore] = useState(0);
  const [wrongTimerActive, setWrongTimerActive] = useState(false);
  const [wrongLocked, setWrongLocked] = useState(false);
  const [wrongDurationMs, setWrongDurationMs] = useState(4500);
  const wrongShownAt = useRef(0);
  const wrongLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Keyboard open (wider touch screens; phones pin the cockpit with CSS instead): pin the top of the battle cockpit (boss HUD + HP bar) to the top of the area left
   * above the keyboard, so the whole fight stays in view. The input is never pushed under the keyboard: if both
   * cannot fit, the input wins and only then does the arena top scroll away.
   */
  const alignCockpit = useCallback(() => {
    const viewport = window.visualViewport;
    const input = inputRef.current;
    const cockpit = controlsRef.current?.closest('[data-vocab-cockpit]');
    if (!viewport || !input || !cockpit || document.activeElement !== input) return;
    if (window.matchMedia('(max-width: 640px)').matches) return;
    const margin = 4;
    const visibleTop = viewport.offsetTop;
    const visibleBottom = visibleTop + viewport.height;
    let delta = cockpit.getBoundingClientRect().top - visibleTop - margin;
    const inputBottom = input.getBoundingClientRect().bottom - delta;
    if (inputBottom > visibleBottom - margin) delta += inputBottom - (visibleBottom - margin);
    if (Math.abs(delta) > 2) window.scrollBy({ top: delta, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const [showHint, setShowHint] = useState(false);
  // Cue rules: which words start audio-only, what the boss does to the senses, the parry's recognition choice.
  const cueSettings = useCueSettings();
  const [revealedEvent, setRevealedEvent] = useState('');
  const [veilClearedEvent, setVeilClearedEvent] = useState('');
  const revealedRef = useRef('');
  const hintedEvent = useRef('');
  const heardEvent = useRef('');
  const parryPassedEvent = useRef('');
  const senseRef = useRef<BossSense | null>(null);
  const blindStartRef = useRef({ event: '', blind: false });

  useEffect(() => {
    if (!keyboardOpen) return;
    // iOS keeps animating its own "scroll the input into view" for a while after the keyboard appears,
    // so re-pin a few times until it settles.
    let frame = requestAnimationFrame(alignCockpit);
    const timers = [120, 320, 650].map((ms) => setTimeout(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(alignCockpit);
    }, ms));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, [keyboardOpen, alignCockpit]);

  // The keyboard is already settled here: one check after layout, so a new word does not make Safari jump.
  useEffect(() => {
    if (!keyboardOpen) return;
    const frame = requestAnimationFrame(alignCockpit);
    return () => cancelAnimationFrame(frame);
  }, [wrongTimerActive, showHint, currentIdx, alignCockpit]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Props for a button that must not close the on-screen keyboard (Nghe lại, Gợi ý). On iOS a tap on a button
   * blurs the input and the keyboard drops; cancelling the touch's default keeps the focus where it is, and the
   * action runs straight from the touch instead of from the (now suppressed) click.
   */
  const tapStart = useRef<{ x: number; y: number } | null>(null);
  const toggleHint = () => {
    if (senseRef.current?.noHint) return;
    if (!showHint) {
      statsRef.current.hintsUsed += 1;
      hintedEvent.current = blindStartRef.current.event;
    }
    setShowHint(!showHint);
  };
  const keepKeyboardTap = (action: () => void) => ({
    onTouchStart: (event: ReactTouchEvent<HTMLButtonElement>) => {
      const touch = event.touches[0];
      tapStart.current = touch && document.activeElement === inputRef.current ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd: (event: ReactTouchEvent<HTMLButtonElement>) => {
      const start = tapStart.current;
      tapStart.current = null;
      const touch = event.changedTouches[0];
      if (!start || !touch || event.currentTarget.disabled || document.activeElement !== inputRef.current) return;
      if (Math.abs(touch.clientX - start.x) > 10 || Math.abs(touch.clientY - start.y) > 10) return;
      event.preventDefault();
      action();
    },
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (document.activeElement === inputRef.current) event.preventDefault();
    },
    onMouseDown: (event: ReactMouseEvent<HTMLButtonElement>) => {
      if (document.activeElement === inputRef.current) event.preventDefault();
    },
    onClick: action,
  });

  const [hasCorrectedLocally, setHasCorrectedLocally] = useState<Record<string, boolean>>({});
  const [isWordWrongFirstTime, setIsWordWrongFirstTime] = useState<Record<string, boolean>>({});
  const [isWordWrongInCurrentRound, setIsWordWrongInCurrentRound] = useState<Record<string, boolean>>({});
  const [showEndScreen, setShowEndScreen] = useState(false);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialMount = useRef(true);
  const prevVocabCardsRef = useRef<VocabCard[]>([]);

  const wrongCountInRound = roundWords.filter((w) => !roundCorrectWords[answerKey(w)]).length;

  const dictationRepeatStats = useMemo(() => {
    if (!isSubmitted) return [];

    const errorCounts: Record<string, number> = {};
    vocabCards.forEach((c) => {
      errorCounts[c.word] = 0;
    });

    const subsToScan = allSubmissions && allSubmissions.length > 0 ? allSubmissions : [];
    subsToScan.forEach((sub) => {
      if (sub.assignmentType !== 'vocabulary') return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let answersArray: any[] = [];
      if (Array.isArray(sub.vocabAnswers)) {
        answersArray = sub.vocabAnswers;
      } else if (sub.vocabAnswers && typeof sub.vocabAnswers === 'object') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const obj = sub.vocabAnswers as any;
        if (Array.isArray(obj.vocabAnswers)) {
          answersArray = obj.vocabAnswers;
        } else {
          answersArray = Object.keys(obj)
            .filter((k) => k !== 'auto_submit' && k !== 'isTeacherSynced' && k !== 'note' && k !== 'syncedAt')
            .map((k) => ({
              word: k,
              correctAnswer: k,
              isCorrect:
                typeof obj[k] === 'string'
                  ? obj[k].trim().toLowerCase() === k.toLowerCase()
                  : Boolean(obj[k]),
            }));
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } else if (Array.isArray((sub as any).details)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        answersArray = (sub as any).details;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      answersArray.forEach((ans: any) => {
        const w = ans.word || ans.correctAnswer;
        if (w && !ans.isCorrect && errorCounts[w] !== undefined) errorCounts[w]++;
      });
    });

    return vocabCards
      .map((c) => ({
        word: c.word,
        meaning: c.meaning,
        myAnswer: (answers[answerKey(c)] || '').trim(),
        isCorrect: (answers[answerKey(c)] || '').trim().toLowerCase() === c.word.toLowerCase(),
        myErrors: Math.max(0, (attemptsRecord?.[answerKey(c)] || 1) - 1),
        classErrors: errorCounts[c.word] ?? 0,
      }))
      .sort((a, b) => b.classErrors - a.classErrors || a.word.localeCompare(b.word));
  }, [isSubmitted, allSubmissions, vocabCards, answers, attemptsRecord, answerKey]);

  const classErrorStats = dictationRepeatStats;

  // The class's hard words of the last 7 days (from the bootstrap, no extra request).
  const classRaid = getClassRaid();
  const serverHardWords = useMemo(
    () => new Set((classRaid?.hardWords ?? []).map((item) => item.word.trim().toLowerCase())),
    [classRaid],
  );

  /** Words the class keeps getting wrong: beating them first try is a "trap break" bonus. */
  const classTrapWords = useMemo(() => {
    if (isSubmitted) return new Set<string>();
    if (!allSubmissions?.length) return new Set(serverHardWords);
    const words = new Set(vocabCards.map((card) => card.word));
    const counts: Record<string, number> = {};
    allSubmissions.forEach((sub) => {
      submissionAnswers(sub).forEach((ans) => {
        const w = ans?.word || ans?.correctAnswer;
        if (w && words.has(w) && !ans.isCorrect) counts[w] = (counts[w] ?? 0) + 1;
      });
    });
    return new Set(Array.from(pickClassTrapWords(counts)).concat(Array.from(serverHardWords)));
  }, [isSubmitted, allSubmissions, vocabCards, serverHardWords]);


  useEffect(() => {
    if (vocabCards.length === 0) return;

    const isSameCards =
      prevVocabCardsRef.current.length === vocabCards.length &&
      prevVocabCardsRef.current.every((c, i) => c.id === vocabCards[i].id);

    if (isSameCards) return;

    prevVocabCardsRef.current = vocabCards;

    const shuffled = isSubmitted || ordered ? [...vocabCards] : [...vocabCards].sort(() => Math.random() - 0.5);
    setRoundWords(shuffled);
    setCurrentIdx(0);
    setCurrentRound(1);
    setRoundCorrectWords({});
    setAttempts({});
    attemptHistory.current = Object.create(null);
    completedWords.current.clear();
    checking.current = false;
    if (stageClearFinishTimer.current) {
      clearTimeout(stageClearFinishTimer.current);
      stageClearFinishTimer.current = null;
    }
    stageClearLock.current = false;
    heroAttackSeqRef.current = 0;
    recentHeroSkillsRef.current = [];
    bossAttackSeqRef.current = 0;
    setInlineDiff(null);
    setSceneEvent(undefined);
    setTransformState(INITIAL_HERO_TRANSFORM_STATE);
    setStreakCount(0);
    setMatchWarriors(drawMatchWarriors());
    setRound1BossOrder(rollRound1BossOrder());
    setRevengeBossId(rollRevengeBoss());
    setRoundBattleCompleted(new Set());
    setIsFinished(false);
    onFinishedStateChange?.({ isFinished: false });
    setShowEndScreen(false);
    setCalculatedScore(0);
    setWrongTimerActive(false);
    setWrongLocked(false);
    setHasCorrectedLocally({});
    setIsWordWrongFirstTime({});
    setIsWordWrongInCurrentRound({});
    hasSubmittedRef.current = false;
    isInitialMount.current = true;
    setHeroHearts(HERO_MAX_HEARTS);
    setHeroKnocked(false);
    setBossRage(0);
    clearParry();
    turnRef.current = 0;
    lastTurnEvent.current = '';
    statsRef.current = EMPTY_STATS();
    bestExchange.current = null;
    setBattleResult(null);
    setHighlight(0);
    setDodge(null);
    greetedRef.current = '';
    setGreeting(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vocabCards, isSubmitted, ordered]);

  useEffect(() => {
    const handleJump = (e: Event) => {
      if (ordered || checking.current || showEndScreen || isFinished) return;
      const customEvent = e as CustomEvent;
      const targetIdx = customEvent.detail?.index;
      if (typeof targetIdx === 'number' && targetIdx >= 0 && targetIdx < vocabCards.length) {
        const targetWord = vocabCards[targetIdx];
        const matchIdx = roundWords.findIndex((w) => w.id === targetWord?.id);
        if (matchIdx !== -1 && (isSubmitted || !hasCorrectedLocally[answerKey(roundWords[matchIdx])])) {
          setCurrentIdx(matchIdx);
        }
      }
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, roundWords, showEndScreen, isFinished, isSubmitted, hasCorrectedLocally, answerKey]);

  const currentCard = roundWords[currentIdx];
  const currentKey = currentCard ? answerKey(currentCard) : '';
  const wordEvent = [currentRound, currentCard?.id, currentIdx].join(':');
  const totalWords = new Set(vocabCards.map(({ word }) => word.trim().toLowerCase())).size;

  /** Battle cards (one per distinct word), their boss-stage sizes and the boss currently in front of the hero. */
  const battleLayout = () => {
    const sourceCards = roundWords.length > 0 ? roundWords : vocabCards;
    const cards = Array.from(new Map(sourceCards.map((card) => [card.word.trim().toLowerCase(), card])).values());
    const stageCount: 1 | 3 = currentRound === 1 ? 3 : 1;
    const order = currentRound === 1 ? round1BossOrder : [revengeBossId];
    const sizes = bossStageSizes(cards.length, stageCount);
    const bossIndex = currentBossIndex(roundBattleCompleted.size, sizes);
    const bossId = order[bossIndex] ?? order[0];
    return { cards, stageCount, order, sizes, bossIndex, bossId };
  };

  // A boss stepping in greets the player it remembers: a word they keep missing, an old defeat, a rematch.
  const greetLayout = !currentCard || isSubmitted || opponentMode === 'ghost' ? null : battleLayout();
  const greetBossId = greetLayout?.bossId ?? '';
  // What this boss does to the senses (off in races and when the player switched the rules off).
  const sense = cueSettings.senseRules && profile.arena && opponentMode !== 'ghost' && !isSubmitted && currentCard
    ? senseFor(battleLayout().bossId)
    : null;
  senseRef.current = sense;
  const canListen = speakMode === 'before' && Boolean(currentCard)
    && (Boolean(currentCard?.audioUrl) || (typeof window !== 'undefined' && 'speechSynthesis' in window));
  const blindStart = opponentMode !== 'ghost' && Boolean(currentCard) && startsBlind(cueSettings.mode, memoryRef.current, currentCard?.word ?? '', canListen);
  blindStartRef.current = { event: wordEvent, blind: blindStart };
  useEffect(() => {
    if (!sense || (sense.veil !== 'hide' && sense.veil !== 'blur')) return;
    const timer = setTimeout(() => setVeilClearedEvent(wordEvent), sense.veilMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordEvent, sense?.id]);
  const greetBossIndex = greetLayout?.bossIndex ?? -1;
  // Retire an intro as soon as its boss leaves the stage or the player starts typing.
  useEffect(() => {
    if (bossIntro && (!profile.bossIntro || keyboardOpen || bossIntro.bossId !== greetBossId || greetBossIndex > 0)) endBossIntro();
  }, [bossIntro, profile.bossIntro, keyboardOpen, greetBossId, greetBossIndex, endBossIntro]);
  const phaseTwoCutaway = useMemo(() => {
    if (!profile.stagingExtras || !greetBossId || greetBossIndex > 0) return null;
    const reduced = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const script = cinematicFor(profile, 'phaseTwo', { bossId: greetBossId, keyboardOpen, reducedMotion: reduced });
    return script ? { bossId: greetBossId as BossArchetypeId, script, art: prepareCutawayArt(script, { warriorId: null, form: 0, studentName: 'Hộ vệ' }) } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.stagingExtras, greetBossId, greetBossIndex, keyboardOpen]);
  useEffect(() => {
    if (!greetBossId || isFinished || showEndScreen) return;
    const key = currentRound + ':' + greetBossId;
    if (greetedRef.current === key) return;
    greetedRef.current = key;
    const memory = memoryRef.current;
    const bossId = greetBossId as BossArchetypeId;
    const pick = pickGreeting(memory, bossId, battleLayout().cards.map((card) => card.word));
    rememberMemory(recordEncounter(memory, bossId));
    if (profile.bossIntro && greetBossIndex === 0 && !(sceneEvent?.wordEvent === wordEvent && sceneEvent.isStageClear)) {
      const today = new Date().toLocaleDateString('sv-SE');
      const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const script = shouldPlayBossIntro(bossId, today)
        ? cinematicFor(profile, 'bossIntro', { bossId, keyboardOpen, reducedMotion: Boolean(reduced) })
        : null;
      if (script) {
        markBossIntro(bossId, today);
        const form = transformState.form;
        setBossIntro({ bossId, script, art: prepareCutawayArt(script, { warriorId: matchWarriors[form], form, studentName: 'Hộ vệ' }) });
      }
    }
    if (!pick) return;
    setGreeting({ key, line: pickBossLine(pick.kind, bossId, key, pick.word) });
    if (greetTimer.current) clearTimeout(greetTimer.current);
    greetTimer.current = setTimeout(() => setGreeting((g) => (g?.key === key ? null : g)), 4200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [greetBossId, greetBossIndex, currentRound, isFinished, showEndScreen, sceneEvent?.wordEvent, sceneEvent?.isStageClear, wordEvent]);

  /** The charged blow lands: the parry window ran out or the wrong meaning was picked (hearts only, never the score). */
  const releaseCharge = (event: string, bossId: BossArchetypeId) => {
    const bossSkill = selectBossSkill(bossId, bossAttackSeqRef.current);
    bossAttackSeqRef.current += 1;
    heroTakesHit(false);
    audioManager.playBossMove(bossSkill);
    audioManager.playBossLaugh(0.4);
    setSceneEvent({
      wordEvent: event,
      phase: 'wrong',
      bossSkill,
      release: true,
      at: performance.now(),
      bossLine: pickBossLine('chargeRelease', bossId, event),
    });
  };

  /** Tap one of the parry's three meanings: the right one blocks the blow, a wrong one lets it through. */
  const pickParryChoice = (index: number) => {
    const current = parryRef.current;
    if (!current?.choice || current.wordEvent !== wordEvent || checking.current) return;
    const { bossId } = battleLayout();
    clearParry();
    if (index === current.choice.correct) {
      parryPassedEvent.current = wordEvent;
      setGreeting({ key: wordEvent + ':parry', line: pickBossLine('parried', bossId, wordEvent) });
      if (greetTimer.current) clearTimeout(greetTimer.current);
      greetTimer.current = setTimeout(() => setGreeting((g) => (g?.key === wordEvent + ':parry' ? null : g)), 2400);
    } else {
      releaseCharge(wordEvent, bossId);
    }
  };

  // Each new word is a "turn": every few turns the boss charges a big hit that a fast correct answer parries.
  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    if (lastTurnEvent.current === wordEvent) return;
    lastTurnEvent.current = wordEvent;
    wordShownAt.current = performance.now();
    onWordShown?.();
    clearParry();
    const turn = turnRef.current;
    turnRef.current += 1;
    if (opponentMode === 'ghost' || !isParryTurn(turn) || hasCorrectedLocally[answerKey(currentCard)]) return;
    const { bossId } = battleLayout();
    // A choice of three meanings when the lesson has enough distinct ones: recognising the word is the parry.
    const choice = buildMeaningChoice(currentCard, vocabCards);
    const windowMs = choice ? PARRY_CHOICE_MS : parryWindowMs(currentCard.word, speakMode === 'before');
    const next = { wordEvent, deadline: performance.now() + windowMs, windowMs, line: pickBossLine('parryCharge', bossId, wordEvent), choice: choice ?? undefined };
    parryRef.current = next;
    setParry(next);
    if (choice) {
      // Meaning choices on screen reveal the meaning, so this word cannot count as a blind hit.
      revealedRef.current = wordEvent;
      setRevealedEvent(wordEvent);
    }
    const event = wordEvent;
    parryTimer.current = setTimeout(() => {
      parryTimer.current = null;
      if (parryRef.current?.wordEvent !== event || checking.current) return;
      clearParry();
      releaseCharge(event, bossId);
    }, windowMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordEvent, currentCard, isSubmitted, isFinished, showEndScreen, opponentMode, speakMode]);

  useEffect(() => () => {
    if (parryTimer.current) clearTimeout(parryTimer.current);
  }, []);

  /** Manual replay of the word (button or Ctrl): counted for the end-of-battle grade. */
  const replayWord = () => {
    if (!currentCard || checking.current) return;
    if (senseRef.current?.noReplay && heardEvent.current === wordEvent) return;
    statsRef.current.replays += 1;
    playWord(currentCard, wordEvent);
  };

  const playWord = useCallback((card: VocabCard, event: string, onEnd?: () => void) => {
    const request = ++playback.current;
    heardEvent.current = event;
    cancelSpeechWatch.current?.();
    setListening(event);
    const finish = () => {
      if (request !== playback.current) return;
      playback.current++;
      cancelSpeechWatch.current?.();
      setListening(undefined);
      onEnd?.();
    };
    // Some browsers never send a speech end or error event.
    const rate = ((attemptHistory.current[answerKey(card)]?.length ?? 0) >= 3 ? 0.85 : 1) * (senseRef.current?.rate ?? 1);
    cancelSpeechWatch.current = watchSpeechEnd(card.word, rate, () => Boolean(window.speechSynthesis?.speaking), finish);
    handleSpeak(card.word, rate, card.audioUrl, finish);
  }, [answerKey, handleSpeak]);

  useEffect(() => {
    setListening(undefined);
    return () => {
      playback.current++;
      cancelSpeechWatch.current?.();
      if (playWordDelayTimer.current) clearTimeout(playWordDelayTimer.current);
      if (correctionTimer.current) clearTimeout(correctionTimer.current);
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      if (wrongLockTimer.current) clearTimeout(wrongLockTimer.current);
      checking.current = false;
      advance.current = null;
      audioManager.stop();
    };
  }, [wordEvent, isSubmitted]);

  useEffect(() => () => {
    if (stageClearFinishTimer.current) clearTimeout(stageClearFinishTimer.current);
  }, []);

  useEffect(() => {
    if (!onProgressUpdate || roundWords.length === 0) return;

    let completed = 0;
    let incorrect = 0;
    let pending = 0;
    const statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'> = {};

    roundWords.forEach((card) => {
      const word = card.word;
      const key = answerKey(card);
      let isCorrect = false;
      let isWrong = false;

      if (isSubmitted) {
        const studentAns = (answers[key] || '').trim();
        isCorrect = studentAns.toLowerCase() === word.toLowerCase();
        isWrong = !isCorrect;
      } else {
        const hasCompleted = !!(roundCorrectWords[key] || hasCorrectedLocally[key]);
        const hasWrongAttempt = !!isWordWrongFirstTime[key];

        if (hasCompleted) {
          isCorrect = true;
          isWrong = false;
        } else if (hasWrongAttempt) {
          isCorrect = false;
          isWrong = true;
        }
      }

      let status: 'correct' | 'incorrect' | 'pending' | 'active' = 'pending';
      const isActive = currentCard && card.id === currentCard.id;

      if (isWrong) {
        status = 'incorrect';
        incorrect++;
      } else if (isCorrect) {
        status = 'correct';
        completed++;
      } else if (isActive) {
        status = 'active';
      } else {
        pending++;
      }

      statusMap[card.id] = status;
    });

    onProgressUpdate({
      completed,
      incorrect,
      pending,
      statusMap,
      currentIdx,
      roundWords,
      onJumpToQuestion: (idx: number) => {
        if (isSubmitted || (!checking.current && !wrongTimerActive && !isFinished && !showEndScreen)) {
          if (roundWords[idx] && (isSubmitted || !hasCorrectedLocally[answerKey(roundWords[idx])])) {
            setCurrentIdx(idx);
          }
        }
      },
    });
  }, [
    vocabCards,
    answerKey,
    showEndScreen,
    roundWords,
    currentCard,
    roundCorrectWords,
    hasCorrectedLocally,
    isWordWrongFirstTime,
    wrongTimerActive,
    isFinished,
    isSubmitted,
    answers,
    onProgressUpdate,
    currentIdx,
  ]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (speakMode === 'before') {
      const timer = setTimeout(() => {
        if (!checking.current) playWord(currentCard, wordEvent);
      }, currentRound > 1 && currentIdx === 0 ? 550 : 300);
      return () => clearTimeout(timer);
    }
  }, [currentIdx, currentRound, currentCard, isSubmitted, isFinished, playWord, speakMode, wordEvent, showEndScreen]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || wrongTimerActive || showEndScreen) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [currentIdx, isSubmitted, isFinished, wrongTimerActive, currentCard, showEndScreen]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' && !e.repeat && !checking.current) {
        replayWord();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCard, isSubmitted, isFinished, playWord, wordEvent, showEndScreen]);

  const handleFinishAndProceed = (finalAttempts = attempts, finalScore = calculatedScore) => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const finalAnswers: Record<string, string> = {};
    vocabCards.forEach((c) => {
      finalAnswers[answerKey(c)] = c.word;
    });

    const history = Object.fromEntries(Object.entries(attemptHistory.current).map(([key, values]) => [key, [...values]]));
    const firstAnswers = Object.fromEntries(Object.entries(history).map(([key, values]) => [key, values[0]]));
    onFinishDictation?.(finalScore, finalAnswers, finalAttempts, firstAnswers, history);
  };

  const handleSkipWrongDiff = (force = false, nextAnswer = '') => {
    if (!currentCard || !checking.current) return;
    // Keep the correct word on screen long enough to actually be read.
    if (force !== true && performance.now() - wrongShownAt.current < WRONG_MIN_READ_MS) return;
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    if (wrongLockTimer.current) clearTimeout(wrongLockTimer.current);
    if (correctionTimer.current) clearTimeout(correctionTimer.current);
    checking.current = false;
    setWrongTimerActive(false);
    setWrongLocked(false);
    setInlineDiff(null);
    setSceneEvent(undefined);
    onAnswerChange(currentKey, nextAnswer);
    inputRef.current?.focus({ preventScroll: true });
  };

  const startNextRound = () => {
    const nextRoundWords = roundWords.filter((w) => !roundCorrectWords[answerKey(w)]);

    nextRoundWords.forEach((w) => {
      onAnswerChange(answerKey(w), '');
    });

    setRoundWords(nextRoundWords);
    setCurrentIdx(0);
    setCurrentRound((prev) => prev + 1);
    setRoundBattleCompleted(new Set());
    setRevengeBossId(rollRevengeBoss(round1BossOrder[round1BossOrder.length - 1]));
    setSceneEvent({ phase: 'review', wordEvent: [currentRound + 1, nextRoundWords[0]?.id, 0].join(':') });
    setRoundCorrectWords({});
    setIsWordWrongInCurrentRound({});
    setShowEndScreen(false);
    setWrongTimerActive(false);
    setInlineDiff(null);
    setHasCorrectedLocally({});
  };

  useEffect(() => {
    if (isSubmitted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented && !(e.target instanceof HTMLButtonElement)) {
        if (wrongTimerActive) {
          e.preventDefault();
          handleSkipWrongDiff();
          return;
        }
        // A correct answer's battle is playing (or done): Enter skips it, then moves on. Works with the input unfocused.
        if (advance.current) {
          e.preventDefault();
          requestAdvance();
          return;
        }
        if (showEndScreen && wrongCountInRound > 0) {
          e.preventDefault();
          startNextRound();
          return;
        }
        if (isFinished && !ordered) {
          e.preventDefault();
          handleFinishAndProceed();
          return;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrongTimerActive, showEndScreen, wrongCountInRound, isFinished, currentCard, currentIdx, roundWords.length, isSubmitted, ordered]);

  const renderTieredHint = (word: string, currentStudentAns: string, attemptCount: number) => {
    if (!word) return null;
    if (attemptCount >= 6) {
      return <span className="font-mono font-bold text-xl tracking-wider text-destructive">{word}</span>;
    }

    const targetWords = word.split(' ').filter(Boolean);
    const studentWords = (currentStudentAns || '').trim().split(' ').filter(Boolean);
    let firstWrongFound = false;

    return (
      <span className="inline-flex flex-wrap items-center gap-2 font-mono tracking-widest text-lg font-bold select-none">
        {targetWords.map((tWord, wIdx) => {
          const sWord = studentWords[wIdx] || '';
          const cleanTarget = tWord.toLowerCase().replace(/[^a-z0-9]/g, '');
          const cleanStudent = sWord.toLowerCase().replace(/[^a-z0-9]/g, '');
          const isFullMatch = cleanStudent.length > 0 && cleanTarget.length > 0 && cleanStudent === cleanTarget;

          if (isFullMatch && !firstWrongFound) {
            return (
              <span key={wIdx} className="text-success font-bold">
                {tWord}
              </span>
            );
          }

          if (!firstWrongFound) {
            firstWrongFound = true;
            let firstLetterShown = false;
            return (
              <span key={wIdx} className="inline-flex items-center">
                {tWord.split('').map((char, cIdx) => {
                  if (/[a-zA-Z0-9]/.test(char)) {
                    if (!firstLetterShown) {
                      firstLetterShown = true;
                      return (
                        <span
                          key={cIdx}
                          className="text-warning font-bold underline decoration-warning underline-offset-4 bg-warning/15 px-1 rounded-sm"
                        >
                          {char}
                        </span>
                      );
                    }
                    return (
                      <span key={cIdx} className="text-muted-foreground">
                        *
                      </span>
                    );
                  }
                  return <span key={cIdx}>{char}</span>;
                })}
              </span>
            );
          }

          return (
            <span key={wIdx} className="text-muted-foreground">
              {tWord
                .split('')
                .map((char) => (/[a-zA-Z0-9]/.test(char) ? '*' : char))
                .join('')}
            </span>
          );
        })}
      </span>
    );
  };

  /**
   * Manual "next" (Enter). While the hero's exchange plays, Enter skips the rest of it: the scene jumps to its end
   * and hands over through onHeroExchangeEnd (after the warrior reveal / stage-clear pause, if any), so the
   * next word comes exactly once. Afterwards Enter moves on at once.
   */
  const requestAdvance = () => {
    if (!advance.current) return;
    const action = exchangeEnterAction(performance.now(), exchangeEndsAt.current, exchangeSkipped.current);
    if (action === 'wait' && profile.arena) return;
    if (action === 'skip' && profile.arena) {
      exchangeSkipped.current = true;
      setSkipKey((k) => k + 1);
      return;
    }
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advance.current();
  };

  const handleCheckSpelling = () => {
    if (!currentCard || checking.current || stageClearLock.current || hasCorrectedLocally[currentKey]) return;
    const word = currentCard.word;
    const studentAnswer = (answers[currentKey] || '').trim();
    if (!studentAnswer) return;

    checking.current = true;
    const history = attemptHistory.current[currentKey] ??= [];
    history.push(studentAnswer);
    setAttempts((previous) => ({ ...previous, [currentKey]: history.length }));

    const sourceCards = roundWords.length > 0 ? roundWords : vocabCards;
    const battleCards = Array.from(
      new Map(sourceCards.map((card) => [card.word.trim().toLowerCase(), card])).values()
    );
    const battleStageCount: 1 | 3 = currentRound === 1 ? 3 : 1;
    const activeBossOrder = currentRound === 1 ? round1BossOrder : [revengeBossId];
    const sizes = bossStageSizes(battleCards.length, battleStageCount);
    const completedBefore = roundBattleCompleted.size;
    const bossIdx = currentBossIndex(completedBefore, sizes);
    const activeBossId = activeBossOrder[bossIdx] ?? activeBossOrder[0];

    if (studentAnswer.toLowerCase() === word.toLowerCase()) {
      wrongRunRef.current = 0;
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: !isWordWrongInCurrentRound[currentKey] }));
      // The round's last word: nothing comes after it, so the warrior on stage stays (no swap, no reveal);
      // a streak milestone still fires the ultimate.
      const lastWordOfRound = !roundWords.some((card) => answerKey(card) !== currentKey && !Object.hasOwn(hasCorrectedLocally, answerKey(card)))
        || (ordered && completedWords.current.size + (completedWords.current.has(word.trim().toLowerCase()) ? 0 : 1) >= totalWords);
      const advancedTransform = advanceHeroTransform(transformState, true, Math.max(1, battleCards.length));
      const milestoneUlti = isWarriorMilestone(advancedTransform.streak);
      const nextTransform = lastWordOfRound ? { ...advancedTransform, form: transformState.form } : advancedTransform;
      // The next warrior is only decided the moment the streak milestone is hit.
      const switchingWarrior = milestoneUlti && !lastWordOfRound;
      const formWarriors = switchingWarrior
        ? rerollFreshWarrior(matchWarriors, nextTransform.form)
        : matchWarriors;
      if (formWarriors !== matchWarriors) setMatchWarriors(formWarriors);
      setTransformState(nextTransform);
      const newStreak = streakCount + 1;
      setStreakCount(newStreak);
      audioManager.setStreak(newStreak);
      setHasCorrectedLocally((previous) => ({ ...previous, [currentKey]: true }));

      const normalized = word.trim().toLowerCase();
      const alreadyCompletedInSession = completedWords.current.has(normalized);
      const alreadyCompletedInBattle = roundBattleCompleted.has(normalized);
      const stageStart = sizes.slice(0, bossIdx).reduce((sum, item) => sum + item, 0);
      const stageEnd = stageStart + (sizes[bossIdx] ?? 0);
      const currentBossSealsAfter = battleCards.slice(stageStart, stageEnd).map((card) => {
        const cardNorm = card.word.trim().toLowerCase();
        if (cardNorm === normalized) {
          return history.length === 1 && !isWordWrongInCurrentRound[answerKey(card)] ? ('broken' as const) : ('restored' as const);
        }
        if (roundBattleCompleted.has(cardNorm)) {
          return attempts[answerKey(card)] === 1 && !isWordWrongInCurrentRound[answerKey(card)] ? ('broken' as const) : ('restored' as const);
        }
        return 'pending' as const;
      });
      const stageClearedNow = !alreadyCompletedInBattle && isBossClearedAtStep(completedBefore, sizes, currentBossSealsAfter);
      const isFinalBoss = bossIdx === sizes.length - 1;
      const newForm = nextTransform.form;
      // Reaching a streak milestone: the outgoing warrior fires its ultimate before the new one takes over.
      const promoted = switchingWarrior;
      const promotionSpec = promoted || milestoneUlti
        ? buildPromotionUltiSpec({
          fromForm: transformState.form,
          fromWarriorId: matchWarriors[transformState.form],
          streak: newStreak,
          isFinalBoss,
        })
        : null;
      const heroSkill = promotionSpec ? promotionSpec.id : selectHeroSkill(newForm, heroAttackSeqRef.current, {
        isStageClear: stageClearedNow,
        isOverclock: false,
        isFinalBoss,
        recent: recentHeroSkillsRef.current,
      });
      if (!promotionSpec) recentHeroSkillsRef.current = [...recentHeroSkillsRef.current, heroSkill].slice(-2);
      const heroSkillSpec = promotionSpec ?? buildHeroSkillSpec({
        form: newForm,
        skillId: heroSkill,
        streak: newStreak,
        warriorId: formWarriors[newForm],
        isStageClear: stageClearedNow,
      });
      heroAttackSeqRef.current += 1;

      // Bonus hits, boss reaction, hearts and rage (flavor only: the score is computed from attempts alone).
      const now = performance.now();
      const firstTry = history.length === 1;
      const activeParry = parryRef.current;
      const parried = opponentMode !== 'ghost' && firstTry && (parryPassedEvent.current === wordEvent || (activeParry?.wordEvent === wordEvent && !activeParry.choice && now <= activeParry.deadline));
      clearParry();
      const stats = statsRef.current;
      const bonusTags: BonusTag[] = [];
      if (knockedDownRef.current) {
        bonusTags.push('revive');
        setHeroKnocked(false);
        setHeroHearts(REVIVE_HEARTS);
      }
      if (parried) {
        bonusTags.push('parry');
        stats.parries += 1;
      }
      if (firstTry && opponentMode !== 'ghost' && pickWeakPointWords(battleCards.map((card) => card.word), sizes).has(normalized)) {
        bonusTags.push('weakPoint');
        stats.weakPointHits += 1;
      }
      const blindWord = blindStartRef.current.event === wordEvent && blindStartRef.current.blind
        && revealedRef.current !== wordEvent && hintedEvent.current !== wordEvent;
      if (firstTry && opponentMode !== 'ghost') {
        if (blindWord) {
          bonusTags.push('blind');
          stats.blindHits = (stats.blindHits ?? 0) + 1;
        }
        rememberMemory(recordClean(memoryRef.current, normalized));
      }
      if (firstTry && classTrapWords.has(normalized)) {
        bonusTags.push('trapBreak');
        stats.trapBreaks += 1;
      }
      if (firstTry && keyTimes.current.event === wordEvent && typingRhythm(keyTimes.current.times)) bonusTags.push('rhythm');
      // Keep the word on screen until the whole exchange has played: every beat of a normal combo, the
      // stage-clear ultimate, or the farewell ultimate. Mirrors the scene's timing (ultimate timing for
      // promotions and boss stage clears; ghost races have no stage-clear ultimate).
      // Cinematic: a milestone or stage-clear ultimate plays its cut-away first, and the word stays up through it.
      const reducedMotion = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      const ultiScript = (promotionSpec || (stageClearedNow && opponentMode !== 'ghost')) && heroSkillSpec.isUlti
        ? cinematicFor(profile, 'ulti', { warriorId: heroSkillSpec.warriorId, keyboardOpen, reducedMotion })
        : null;
      setUltiCutaway(ultiScript
        ? { wordEvent, script: ultiScript, art: prepareCutawayArt(ultiScript, { warriorId: heroSkillSpec.warriorId, form: transformState.form, studentName: 'Hộ vệ' }) }
        : null);
      // The hero turns its back after an ultimate only on the last word when the mode asks for that (Cinematic): the
      // pose is a big share of an ultimate and added up over a lesson.
      const finalWord = completedWords.current.size + (alreadyCompletedInSession ? 0 : 1) >= totalWords;
      const turnAway = !profile.pacing.turnAwayOnlyLast || finalWord;
      const exchangeHoldMs = exchangeHoldFor(profile, {
        turnAway,
        cutawayMs: ultiScript ? scriptMs(ultiScript) : 0,
        combo: heroSkillSpec.combo,
        keyboardOpen,
        isUlti: Boolean(promotionSpec) || (stageClearedNow && opponentMode !== 'ghost'),
        isStageClear: stageClearedNow && opponentMode !== 'ghost',
        isPromoting: promoted,
        speed: bonusTags.includes('rhythm') ? RHYTHM_SPEEDUP : 1,
        warriorId: heroSkillSpec.warriorId,
        // A farewell ultimate floors the boss (a ghost has no knockdown): the word waits for it to stand up again.
        bossGetUpMs: opponentMode !== 'ghost' ? BOSS_FALL_MS : 0,
      });
      if (parried) {
        setDodge({ wordEvent, at: now });
        audioManager.playDodge();
        vibrate(25);
        bonusTags.push('dodge');
      }
      if (stageClearedNow && opponentMode !== 'ghost') rememberMemory(recordWin(memoryRef.current, activeBossId));
      if (firstTry && wordShownAt.current > 0) {
        const took = now - wordShownAt.current;
        stats.fastestMs = stats.fastestMs === null ? took : Math.min(stats.fastestMs, took);
      }
      stats.maxStreak = Math.max(stats.maxStreak, newStreak);
      setBossRage(rageAfterCorrect(rageRef.current));
      const heavyHit = parried || bonusTags.includes('dodge') || bonusTags.includes('weakPoint') || normalized.length >= 10;
      // The boss reacts to the blow: last words when beaten, else shock at a parry, a streak, a heavy hit or an ultimate.
      const bossLine = opponentMode === 'ghost'
        ? undefined
        : stageClearedNow
          ? pickBossLine('lastWords', activeBossId, wordEvent)
          : parried
            ? pickBossLine('parried', activeBossId, wordEvent)
            : newStreak >= 3 && newStreak % 2 === 1
              ? pickBossLine('frustrated', activeBossId, wordEvent)
              : heavyHit || heroSkillSpec.isUlti
                ? pickBossLine('hurt', activeBossId, wordEvent)
                : undefined;
      const showScore = heroSkillSpec.hitCount + (promotionSpec ? 20 : 0) + (stageClearedNow ? 10 : 0) + bonusMultiplier(bonusTags) * 3;
      if (!bestExchange.current || showScore > bestExchange.current.score) {
        bestExchange.current = { score: showScore, heroSkill, heroSkillSpec, caption: battleHighlight(stageClearedNow && opponentMode !== 'ghost', promoted, bonusTags, history.length > 1) };
      }

      if (!alreadyCompletedInSession) onWordComplete?.();
      completedWords.current.add(normalized);
      setRoundBattleCompleted((prev) => {
        const next = new Set(prev);
        next.add(normalized);
        return next;
      });

      setSceneEvent({
        wordEvent,
        phase: history.length === 1 ? 'first-correct' : 'corrected',
        heroSkill,
        heroSkillSpec,
        isStageClear: stageClearedNow,
        turnAway,
        bossLine,
        bonusTags,
        heavyHit,
      });
      if (profile.arena) audioManager.playHeroSkill(heroSkill);
      if (stageClearedNow && opponentMode !== 'ghost') {
        if (profile.arena) audioManager.playStageClear();
        if (profile.stageClearPause) onTriggerStageClear?.(STAGE_CLEAR_PAUSE_MS);
      }

      if (ordered && completedWords.current.size === totalWords) {
        const finalAttempts = { ...attempts, [currentKey]: history.length };
        const firstCorrect = Object.values(finalAttempts).filter((count) => count === 1).length;
        const finalScore = Math.round(firstCorrect * 100 / totalWords);
        setCalculatedScore(finalScore);
        stageClearLock.current = true;
        if (!stageClearedNow && opponentMode !== 'ghost' && profile.stageClearPause) {
          onTriggerStageClear?.(STAGE_CLEAR_PAUSE_MS);
        }
        if (stageClearFinishTimer.current) clearTimeout(stageClearFinishTimer.current);
        stageClearFinishTimer.current = setTimeout(() => {
          stageClearFinishTimer.current = null;
          setKeyboardOpen(false);
          setIsFinished(true);
          handleFinishAndProceed(finalAttempts, finalScore);
          // Cinematic: room for the hit-stop and impact slow-down, which the estimate leaves out, so the last ultimate ends whole.
        }, exchangeHoldMs + (profile.waitForScene ? 600 : 0));
        return;
      }

      advance.current = () => {
        if (!advance.current) return;
        advance.current = null;
        checking.current = false;
        setShowHint(false);
        const unfinished = (card: VocabCard) => !Object.hasOwn(hasCorrectedLocally, answerKey(card));
        const next = roundWords.findIndex((card, idx) => idx > currentIdx && unfinished(card));
        const earlier = next === -1 ? roundWords.findIndex((card, idx) => idx < currentIdx && unfinished(card)) : -1;
        if (next !== -1 || earlier !== -1) {
          setCurrentIdx(next !== -1 ? next : earlier);
        } else {
          setKeyboardOpen(false);
          setShowEndScreen(true);
        }
      };
      const startedAt = performance.now();
      exchangeEndsAt.current = startedAt + (profile.arena ? Math.max(850, exchangeHoldMs) : exchangeHoldMs);
      exchangeSkipped.current = false;
      if (playWordDelayTimer.current) clearTimeout(playWordDelayTimer.current);
      // Simple moves on after 0.6 s and cancels the speech, so its feedback sound cannot wait for the word to end.
      if (!profile.arena) { if (streakCount >= 1) audioManager.playCombo(); else audioManager.playSuccess(); }
      playWordDelayTimer.current = setTimeout(() => {
        playWord(currentCard, wordEvent, () => {
          if (!profile.arena) {
            // Simple: the word has been heard in full; move on once the short hold is over too.
            if (!advance.current) return;
            if (advanceTimer.current) clearTimeout(advanceTimer.current);
            advanceTimer.current = setTimeout(() => advance.current?.(), Math.max(0, exchangeEndsAt.current - performance.now()));
            return;
          }
          if (!advance.current) return;
          if (streakCount >= 1) audioManager.playCombo();
          else audioManager.playSuccess();
        });
      }, 180);
      // The scene moves on the moment the hero is back in place (onHeroExchangeEnd); this is only the
      // safety net for when it cannot tell us (e.g. a hidden tab stops its animation frames).
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      // Without a scene nothing reports the exchange as over: the word moves on when its short hold ends.
      // Simple waits for the word to finish being spoken (the playWord callback above); this is only its safety net.
      const speechCapMs = Math.max(3000, speechWaitMs(word, 1) * 2) + 400;
      // Cinematic sets no deadline: while the page is in view the word waits for the scene however long the ultimate
      // takes (Enter still skips), and the net only moves on for a hidden tab or a scene that never reports back.
      const netMs = profile.arena ? exchangeEndsAt.current - startedAt + 1200 : 180 + speechCapMs;
      const netGiveUpAt = startedAt + netMs + 20000;
      const net = () => {
        if (!advance.current) return;
        const visible = typeof document === 'undefined' || document.visibilityState === 'visible';
        if (profile.waitForScene && visible && performance.now() < netGiveUpAt) {
          advanceTimer.current = setTimeout(net, 1000);
          return;
        }
        advance.current();
      };
      advanceTimer.current = setTimeout(net, netMs);
    } else {
      // Second phase (half the boss's armor broken): it only uses its two heavier moves.
      const stageFrom = sizes.slice(0, bossIdx).reduce((sum, item) => sum + item, 0);
      const stageSize = sizes[bossIdx] ?? 0;
      const doneInStage = battleCards.slice(stageFrom, stageFrom + stageSize)
        .filter((card) => roundBattleCompleted.has(card.word.trim().toLowerCase())).length;
      const phaseTwo = opponentMode !== 'ghost' && stageSize > 1 && doneInStage * 2 >= stageSize;
      const seq = bossAttackSeqRef.current;
      const bossSkill = selectBossSkill(activeBossId, phaseTwo ? 4 - (seq % 3) : seq);
      bossAttackSeqRef.current += 1;
      clearParry();
      const missedBefore = memoryRef.current.misses[word.trim().toLowerCase()] ?? 0;
      if (opponentMode !== 'ghost') rememberMemory(recordMiss(memoryRef.current, word));
      const rageStep = opponentMode === 'ghost' ? { rage: 0, ultimate: false } : rageAfterWrong(rageRef.current);
      setBossRage(rageStep.rage);
      heroTakesHit(rageStep.ultimate);
      statsRef.current.totalWrong += 1;
      const repeated = history.length >= 2 || Boolean(isWordWrongFirstTime[currentKey]);
      wrongRunRef.current += 1;
      // Ultimate first, then menace on a losing run, then memory, else quote the typo back or plain taunt.
      const lineKind = rageStep.ultimate ? 'rageUlt'
        : wrongRunRef.current >= 3 ? 'pressure'
        : missedBefore >= 2 && history.length === 1 ? 'greetWeakness'
        : repeated ? 'repeat'
        : hashSeed(wordEvent) % 2 ? 'echo' : 'taunt';
      const bossLine = opponentMode === 'ghost'
        ? undefined
        : pickBossLine(lineKind, activeBossId, wordEvent + ':' + history.length, lineKind === 'echo' ? echoOf(studentAnswer) : word);
      if (rageStep.ultimate && profile.arena) audioManager.playBossWarning();

      setTransformState((prev) => advanceHeroTransform(prev, false, Math.max(1, battleCards.length)));
      setStreakCount(0);
      audioManager.resetPitch();
      if (profile.arena) {
        if (rageStep.ultimate) {
          const ultimate = bossUltimateFor(activeBossId);
          audioManager.playBossMove(ultimate, true);
        } else {
          audioManager.playBossMove(bossSkill);
        }
        if (opponentMode !== 'ghost') audioManager.playBossLaugh();
      }
      if (listening !== wordEvent) audioManager.playError();
      setSceneEvent({ wordEvent, phase: 'wrong', bossSkill, isStageClear: false, bossLine, rageUltimate: rageStep.ultimate });
      setInlineDiff({ phase: 'red-strikethrough', tokens: spellingDiff(studentAnswer, word) });
      setIsWordWrongInCurrentRound((previous) => ({ ...previous, [currentKey]: true }));
      setIsWordWrongFirstTime((previous) => ({ ...previous, [currentKey]: true }));
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: false }));
      setWrongTimerActive(true);

      const duration = Math.min(9000, (history.length <= 2 ? 4500 : 6000) + word.length * 90);
      wrongShownAt.current = performance.now();
      setWrongDurationMs(duration);
      setWrongLocked(true);
      wrongLockTimer.current = setTimeout(() => {
        setWrongLocked(false);
        inputRef.current?.select();
      }, WRONG_MIN_READ_MS);
      correctionTimer.current = setTimeout(() => {
        setInlineDiff((previous) => previous ? { ...previous, phase: 'yellow-correction' } : null);
      }, 600);
      wrongTimerRef.current = setTimeout(() => handleSkipWrongDiff(true), duration);
    }
  };

  useEffect(() => {
    if (!isSubmitted && showEndScreen && wrongCountInRound === 0 && !isFinished) {
      const N = vocabCards.length;
      let totalAttempts = 0;
      vocabCards.forEach((c) => {
        totalAttempts += attempts[answerKey(c)] || 1;
      });
      if (totalAttempts < N) totalAttempts = N;

      const nextScore = Math.max(0, Math.round((N / totalAttempts) * 100));
      setCalculatedScore(nextScore);
      setIsFinished(true);
      const finalAnswers: Record<string, string> = {};
      vocabCards.forEach((c) => {
        finalAnswers[answerKey(c)] = c.word;
      });
      const history = Object.fromEntries(
        Object.entries(attemptHistory.current).map(([key, values]) => [key, [...values]])
      );
      onFinishedStateChange?.({
        isFinished: true,
        score: nextScore,
        answers: finalAnswers,
        attempts,
        attemptHistory: history,
      });
    }
  }, [isSubmitted, showEndScreen, wrongCountInRound, isFinished, vocabCards, attempts, answerKey, onFinishedStateChange]);

  // Battle won: grade it, award titles and roll the loot chest once (stored on this device only).
  useEffect(() => {
    if (!isFinished || isSubmitted || battleResult) return;
    const N = vocabCards.length;
    const firstCorrect = vocabCards.filter((card) => (attempts[answerKey(card)] || 1) <= 1).length;
    const stats: BattleStats = { ...statsRef.current, totalWords: N, firstCorrect };
    const { grade, points } = computeBattleGrade(stats);
    const titles = earnBattleTitles(stats);
    const saved = loadLootState();
    const drop = rollLoot(grade, Math.random());
    const dropIsNew = !saved.owned.includes(drop.id);
    const next: LootState = {
      owned: dropIsNew ? [...saved.owned, drop.id] : saved.owned,
      equipped: saved.equipped ?? drop.id,
      titles: Array.from(new Set([...saved.titles, ...titles.map((title) => title.id)])),
    };
    saveLootState(next);
    setLoot(next);
    const order = currentRound === 1 ? round1BossOrder : [revengeBossId];
    const hadHidden = hiddenBossUnlocked(memoryRef.current);
    const { memory: withCards, added, byPity } = awardBattleCards(memoryRef.current, grade, order);
    rememberMemory(withCards);
    setBattleResult({
      grade,
      points,
      titles: titles.map((title) => ({ ...title, isNew: !saved.titles.includes(title.id) })),
      drop,
      dropIsNew,
      cardsAdded: added,
      cardsOwned: withCards.cards,
      cardByPity: byPity,
      pityCount: withCards.pity,
      hiddenUnlocked: !hadHidden && hiddenBossUnlocked(withCards),
    });
  }, [isFinished, isSubmitted, battleResult, vocabCards, attempts, answerKey, currentRound, round1BossOrder, revengeBossId]);

  // Then replay the best moment of the fight once on the result screen.
  useEffect(() => {
    if (!battleResult || !bestExchange.current) return;
    const timer = setTimeout(() => setHighlight((n) => (n === 0 ? 1 : n)), 900);
    return () => clearTimeout(timer);
  }, [battleResult]);

  useEffect(() => {
    if (highlight > 0 && bestExchange.current) audioManager.playComboHit(0, true);
  }, [highlight]);

  const equipAura = (id: string | null) => {
    const next = { ...loot, equipped: id };
    saveLootState(next);
    setLoot(next);
  };
  const auraColor = getAura(loot.equipped)?.color;

  // Review mode (submitted); a battle just finished in this session keeps its finish card below.
  if (isSubmitted && !isFinished) {
    return (
      <div className="space-y-4 w-full">
        {classErrorStats.length > 0 && (
          <Card className="border-destructive/30 bg-destructive/5 space-y-3">
            <h3 className="text-sm font-semibold text-destructive flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              Thống kê từ sai nhiều trong lớp
            </h3>
            <div className="flex flex-wrap gap-2">
              {classErrorStats.map((stat) => (
                <div
                  key={stat.word}
                  className="px-3 py-1.5 rounded-md bg-rail border border-border flex items-center gap-2 text-xs"
                >
                  <span className="font-semibold text-foreground">{stat.word}</span>
                  <Badge variant="danger">{stat.classErrors} lỗi</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}


      </div>
    );
  }

  if (!currentCard && !isFinished) return null;

  const activeBossOrder = currentRound === 1 ? round1BossOrder : [revengeBossId];
  const battleStageCount: 1 | 3 = currentRound === 1 ? 3 : 1;
  const sourceCards = roundWords.length > 0 ? roundWords : vocabCards;
  const battleCards = Array.from(
    new Map(sourceCards.map((card) => [card.word.trim().toLowerCase(), card])).values()
  );
  const seals = battleCards.map((card) => {
    const key = answerKey(card);
    const norm = card.word.trim().toLowerCase();
    if (roundBattleCompleted.has(norm)) {
      return attempts[key] === 1 && !isWordWrongInCurrentRound[key] ? 'broken' as const : 'restored' as const;
    }
    return 'pending' as const;
  });

  // Finished Screen (also after saving: one view for result, loot and class stats)
  if (isFinished) {
    const N = vocabCards.length;
    let totalAttempts = 0;
    vocabCards.forEach((c) => {
      totalAttempts += attempts[answerKey(c)] || 1;
    });
    const reviewCards = vocabCards.filter((card) => (attempts[answerKey(card)] || 0) > 1);
    const best = bestExchange.current;
    const gradeColor: Record<BattleGrade, string> = {
      S: 'text-warning border-warning/60 bg-warning/10',
      A: 'text-success border-success/60 bg-success/10',
      B: 'text-primary border-primary/50 bg-primary/10',
      C: 'text-muted-foreground border-border bg-rail',
    };
    const finishBody = (
      <>
      <Card padding="lg" className="w-full min-w-0 border-success/40 bg-success/5 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 bg-success/15 text-success rounded-full flex items-center justify-center mx-auto border border-success/30">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-foreground">Hoàn thành phần nghe chép</h3>
          <p className="text-sm text-secondary-foreground">
            Đúng ngay {N - reviewCards.length}/{N} từ vựng.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-rail p-4 rounded-md border border-border tabular-nums">
          <div>
            <span className="text-xs text-muted-foreground block">Điểm nghe chép</span>
            <span className="text-2xl font-bold font-mono text-primary">{calculatedScore}đ</span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground block">Tổng số lần gõ</span>
            <span className="text-2xl font-bold font-mono text-foreground">{totalAttempts}</span>
          </div>
        </div>

        {battleResult && (
          <div className="space-y-3 rounded-md border border-border bg-rail p-3 text-left">
            <div className="flex items-center gap-3">
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-md border-2 font-mono text-4xl font-black ${gradeColor[battleResult.grade]}`}
                aria-label={'Hạng ' + battleResult.grade}>
                {battleResult.grade}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-foreground">Hạng trận đấu · {battleResult.points}/100</p>
                <p className="text-xs text-secondary-foreground">{GRADE_VERDICT[battleResult.grade]}</p>
              </div>
            </div>


            {battleResult.titles.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground">Danh hiệu đạt được</p>
                <div className="flex flex-wrap gap-1.5">
                  {battleResult.titles.map((title) => (
                    <span key={title.id} title={title.why} className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-semibold text-foreground">
                      {title.name}
                      {title.isNew && <span className="text-[10px] font-black text-warning">MỚI</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 rounded-md border border-border bg-[hsl(var(--surface))] p-2 text-xs">
              <p className="font-semibold text-foreground">
                Bộ thẻ boss {battleResult.cardsOwned.length}/{DEFAULT_BOSS_ORDER.length}
                {battleResult.cardsAdded.length > 0
                  ? <span className="ml-1 font-black text-warning">+{battleResult.cardsAdded.length} thẻ mới</span>
                  : <span className="ml-1 font-normal text-muted-foreground">· hạng S nhận thẻ mọi boss trong trận, hạng A nhận thẻ boss cuối</span>}
              </p>
              <div className="flex flex-wrap gap-1" role="list" aria-label="Bộ thẻ boss">
                {DEFAULT_BOSS_ORDER.map((id) => {
                  const owned = battleResult.cardsOwned.includes(id);
                  const isNew = battleResult.cardsAdded.includes(id);
                  return (
                    <span key={id} role="listitem" className={styles.bossCard} data-owned={owned || undefined} data-new={isNew || undefined}
                      style={{ '--card-color': BOSS_ARCHETYPES[id].color } as CSSProperties}
                      title={owned ? BOSS_ARCHETYPES[id].name : 'Chưa có thẻ'}>
                      {owned ? BOSS_ARCHETYPES[id].name.split('·')[0].trim() : '?'}
                    </span>
                  );
                })}
              </div>
              {battleResult.cardByPity && (
                <p className="font-black text-warning">Phần thưởng kiên trì: sau {PITY_BATTLES} trận hạng B trở lên chưa có thẻ mới, boss cuối tặng bạn thẻ này.</p>
              )}
              {!battleResult.cardByPity && battleResult.cardsAdded.length === 0 && battleResult.pityCount > 0 && (
                <p className="text-muted-foreground">Kiên trì {battleResult.pityCount}/{PITY_BATTLES}: thắng hạng B trở lên thêm {PITY_BATTLES - battleResult.pityCount} trận nữa là chắc chắn có thẻ mới.</p>
              )}
              {battleResult.hiddenUnlocked && (
                <p className="font-black text-destructive">Đủ 8 thẻ! Boss ẩn đã thức tỉnh: từ trận sau, boss cuối hiện về dạng Ảo Ảnh Hắc Ám.</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-[hsl(var(--surface))] p-2">
              <span className="h-6 w-6 shrink-0 rounded-full" style={{ background: `radial-gradient(circle, #fff 0 15%, ${battleResult.drop.color} 40%, transparent 72%)` }} aria-hidden="true" />
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold text-foreground">
                  Rương rơi ra: {battleResult.drop.name}
                  {battleResult.dropIsNew && <span className="ml-1 font-black text-warning">MỚI</span>}
                </p>
                <p className="text-muted-foreground">
                  {RARITY_LABEL[battleResult.drop.rarity]} · Bộ sưu tập {loot.owned.length}/{AURA_ITEMS.length} hào quang
                </p>
              </div>
              <Button size="sm" variant={loot.equipped === battleResult.drop.id ? 'secondary' : 'outline'}
                disabled={loot.equipped === battleResult.drop.id}
                onClick={() => equipAura(battleResult.drop.id)}>
                {loot.equipped === battleResult.drop.id ? 'Đang dùng' : 'Trang bị'}
              </Button>
            </div>


            {classRaid?.hardBossDay && classRaid.hardWords.length > 0 && (
              <div className="space-y-1 rounded-md border border-primary/30 bg-primary/5 p-2 text-xs">
                <p className="font-semibold text-foreground">Boss từ khó cuối tuần: cả lớp hay sai những từ này</p>
                <ul className="flex flex-wrap gap-1.5">
                  {classRaid.hardWords.map((item) => (
                    <li key={item.word} className="rounded-full border border-border bg-[hsl(var(--surface))] px-2 py-0.5"
                      title={`${item.wrongStudents} bạn từng gõ sai`}>
                      <strong>{item.word}</strong>{item.meaning ? ` · ${item.meaning}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {best && profile.arena && (
              <Button variant="outline" size="sm" className="w-full" onClick={() => setHighlight((n) => n + 1)}>
                Xem lại khoảnh khắc đẹp nhất trận
              </Button>
            )}
          </div>
        )}

        {reviewCards.length > 0 && (
          <div className="rounded-md border border-border bg-rail p-3 text-left text-sm">
            <p className="font-semibold">Từ cần ôn lại</p>
            <ul className="mt-1 space-y-1">
              {reviewCards.map((card) => <li key={card.id}>{card.word} · {card.meaning}</li>)}
            </ul>
          </div>
        )}
        {classErrorStats.length > 0 && (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-left text-xs">
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-destructive"><XCircle className="h-3.5 w-3.5" />Từ cả lớp hay sai</p>
            <div className="flex flex-wrap gap-1.5">
              {classErrorStats.map((stat) => (
                <span key={stat.word} className="rounded-full border border-border bg-rail px-2 py-0.5">
                  <strong className="text-foreground">{stat.word}</strong> · {stat.classErrors} lỗi
                </span>
              ))}
            </div>
          </div>
        )}
        {renderGhostResults}
        {!ordered && !isSubmitted && autoSubmitBanner}
        {!ordered && !isSubmitted && <Button variant="success" size="lg" disabled={isSubmitting} onClick={() => handleFinishAndProceed()} className="w-full h-auto py-3 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-semibold">
            Hoàn thành &amp; Lưu điểm <CheckCircle2 className="w-4 h-4" />
          </span>
        </Button>}
      </Card>
      </>
    );
    if (!profile.arena) {
      return (
        <SimpleFrame completed={battleCards.length} total={battleCards.length} track={renderGhostTrack?.(totalWords, totalWords)}>
          {finishBody}
        </SimpleFrame>
      );
    }
    return (
      <VocabularyScene
        eventKey={highlight > 0 && best ? 'highlight-' + highlight : 'finish'}
        phase={highlight > 0 && best ? 'first-correct' : ordered ? sceneEvent?.phase : 'idle'}
        heroSkill={highlight > 0 && best ? best.heroSkill : undefined}
        heroSkillSpec={highlight > 0 && best ? best.heroSkillSpec : undefined}
        heavyHit={highlight > 0}
        slowMotion={highlight > 0 && Boolean(best)}
        highlightCaption={best?.caption}
        auraColor={auraColor}
        completed={battleCards.length}
        total={battleCards.length}
        seals={seals}
        heroForm={transformState.form}
        warriorId={matchWarriors[transformState.form]}
        bossOrder={activeBossOrder}
        stageCount={battleStageCount}
        opponentMode={opponentMode}
        ghostOpponent={ghostOpponent}
        track={renderGhostTrack?.(totalWords, totalWords)}
      >
        {finishBody}
      </VocabularyScene>
    );
  }

  // Round Ended (Needs correction round)
  if (!isSubmitted && showEndScreen && wrongCountInRound > 0) {
    return (
      <Card padding="lg" className="border-warning/40 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 bg-warning/15 text-warning rounded-full flex items-center justify-center mx-auto border border-warning/30">
          <RotateCcw className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-foreground">Kết thúc vòng {currentRound}</h3>
          <p className="text-sm text-secondary-foreground">
            Còn <strong className="text-warning">{wrongCountInRound} từ</strong> cần gõ lại ở vòng tiếp theo.
          </p>
        </div>

        <div className="bg-rail p-3.5 rounded-md border border-border text-left text-xs max-h-48 overflow-y-auto space-y-1.5">
          <span className="text-muted-foreground font-semibold block mb-1">Danh sách từ cần ôn lại</span>
          {roundWords
            .filter((w) => !roundCorrectWords[answerKey(w)])
            .map((w) => (
              <div key={w.id} className="flex justify-between items-center py-1 border-b border-border last:border-0">
                <span className="font-semibold text-foreground">{w.word}</span>
                <span className="text-muted-foreground">{w.meaning}</span>
              </div>
            ))}
        </div>

        <Button onClick={startNextRound} size="lg" className="w-full">
          Bắt đầu vòng {currentRound + 1}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Card>
    );
  }

  const activeResult = sceneEvent?.wordEvent === wordEvent ? sceneEvent.phase : undefined;
  const isPlaying = listening === wordEvent;
  const currentNorm = currentCard.word.trim().toLowerCase();
  const isWeakPoint = opponentMode !== 'ghost'
    && pickWeakPointWords(battleCards.map((card) => card.word), bossStageSizes(battleCards.length, battleStageCount)).has(currentNorm);
  const isClassTrap = classTrapWords.has(currentNorm);
  const phase = activeResult === 'first-correct' || activeResult === 'corrected' || activeResult === 'wrong'
    ? activeResult
    : isPlaying ? 'listening' : activeResult ?? 'idle';
  const correctFeedback = phase === 'first-correct' || phase === 'corrected' || !!hasCorrectedLocally[currentKey];
  const stage = getCalculatedStage(currentCard.createdAt);
  const stageVariantMap: Record<number, 'success' | 'accent' | 'warning' | 'neutral'> = {
    1: 'neutral',
    2: 'accent',
    3: 'accent',
    4: 'warning',
    5: 'success',
    6: 'success',
  };

  const failedPeers =
    allSubmissions
      ?.filter((sub) => {
        if (sub.assignmentType !== 'vocabulary') return false;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let answersArray: any[] = [];
        if (Array.isArray(sub.vocabAnswers)) {
          answersArray = sub.vocabAnswers;
        } else if (sub.vocabAnswers && typeof sub.vocabAnswers === 'object') {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const obj = sub.vocabAnswers as any;
          if (Array.isArray(obj.vocabAnswers)) {
            answersArray = obj.vocabAnswers;
          } else {
            answersArray = Object.keys(obj)
              .filter((k) => k !== 'auto_submit' && k !== 'isTeacherSynced' && k !== 'note' && k !== 'syncedAt')
              .map((k) => ({
                word: k,
                correctAnswer: k,
                isCorrect:
                  typeof obj[k] === 'string'
                    ? obj[k].trim().toLowerCase() === k.toLowerCase()
                    : Boolean(obj[k]),
              }));
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } else if (Array.isArray((sub as any).details)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          answersArray = (sub as any).details;
        }
        if (answersArray.length === 0) return false;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ans = answersArray.find((a: any) => (a.word || a.correctAnswer) === currentCard.word);
        return ans && !ans.isCorrect;
      })
      .map((sub) => sub.studentName) || [];
  const uniqueFailedPeers = Array.from(new Set(failedPeers));

  const revealMeaning = () => {
    revealedRef.current = wordEvent;
    setRevealedEvent(wordEvent);
  };
  const feedbackOpen = wrongTimerActive || correctFeedback || isSubmitted;
  const choicePending = Boolean(parry?.choice && parry.wordEvent === wordEvent) && !feedbackOpen;
  const veil = feedbackOpen ? 'none' : veilNow(sense, veilClearedEvent === wordEvent ? Infinity : 0, isPlaying);
  const blindHidden = blindStart && revealedEvent !== wordEvent && !feedbackOpen;
  const meaningHidden = blindHidden || veil === 'hide' || choicePending;
  const replayLocked = Boolean(sense?.noReplay) && heardEvent.current === wordEvent && !isPlaying;

  const exerciseBody = (
    <>
      <div className="w-full min-w-0 space-y-1.5 sm:space-y-2">
        {/* Header badges and hint button */}
        <div className={`vocab-context flex items-center justify-between w-full gap-2 flex-wrap ${wrongTimerActive ? 'max-sm:hidden' : ''}`}>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={stageVariantMap[stage] || 'neutral'}>
              {stage >= 6 ? 'Master' : `Stage ${stage}`}
            </Badge>

            {streakCount >= 2 && (
              <Badge variant={streakTier.badgeVariant}>
                <Flame className="w-3.5 h-3.5" />
                Chuỗi x{streakCount}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {!isSubmitted && opponentMode !== 'ghost' && (
              <>
                <Select
                  aria-label="Chế độ gợi ý"
                  title={CUE_MODE_LABEL[cueSettings.mode]}
                  value={cueSettings.mode}
                  onChange={(event) => setCueSettings({ mode: event.target.value as CueMode })}
                  className="h-9 w-auto max-w-[11rem] text-xs"
                >
                  {(Object.keys(CUE_MODE_LABEL) as CueMode[]).map((mode) => (
                    <option key={mode} value={mode}>{CUE_MODE_LABEL[mode]}</option>
                  ))}
                </Select>
                {profile.arena && (
                  <label className="flex items-center gap-1 text-xs text-muted-foreground" title="Mỗi boss làm nhiễu một giác quan: giọng nhanh, nghĩa nhòe, không nghe lại…">
                    <input
                      type="checkbox"
                      checked={cueSettings.senseRules}
                      onChange={(event) => setCueSettings({ senseRules: event.target.checked })}
                    />
                    Luật boss
                  </label>
                )}
              </>
            )}
            {!isSubmitted && (
              <Button
                variant={showHint ? 'secondary' : 'outline'}
                size="sm"
                className="min-h-11 max-sm:hidden"
                disabled={Boolean(sense?.noHint)}
                aria-pressed={showHint}
                {...keepKeyboardTap(toggleHint)}
              >
                <Lightbulb className="w-3.5 h-3.5 text-warning" />
                Gợi ý
              </Button>
            )}
          </div>
        </div>

        {/* Middle Section */}
        <div className="flex w-full min-w-0 flex-col items-stretch gap-3 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(14rem,1fr)] lg:items-start lg:gap-5">
          <div ref={controlsRef} className="w-full min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  Nghĩa tiếng Việt
                  {isWeakPoint && profile.arena && <span className="rounded-sm border border-destructive/50 bg-destructive/10 px-1 text-[10px] font-bold text-destructive">ĐIỂM YẾU BOSS ×3</span>}
                  {isClassTrap && (
                    <span className="rounded-sm border border-primary/50 bg-primary/10 px-1 text-[10px] font-bold text-primary">
                      {classRaid?.hardBossDay && serverHardWords.has(currentNorm) ? 'BOSS TỪ KHÓ CUỐI TUẦN' : 'BẪY CỦA LỚP'}
                    </span>
                  )}
                </span>
                {sense && (
                  <span className="mb-0.5 block text-[11px] font-semibold text-warning">Luật boss · {sense.name}: {sense.hint}</span>
                )}
                {choicePending && parry?.choice ? (
                  <div role="group" aria-label="Chặn đòn: chọn nghĩa đúng" className="grid gap-1.5 pt-0.5">
                    <p className="text-sm font-bold text-destructive">Boss gồng đòn! Chọn nghĩa đúng của từ vừa nghe để chặn:</p>
                    {parry.choice.options.map((text, index) => (
                      <button
                        key={index}
                        type="button"
                        {...keepKeyboardTap(() => pickParryChoice(index))}
                        className="min-h-11 rounded-md border border-destructive/50 bg-destructive/10 px-3 text-left text-base font-semibold text-foreground transition-colors hover:bg-destructive/20"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                ) : meaningHidden ? (
                  blindHidden ? (
                    <button
                      type="button"
                      {...keepKeyboardTap(revealMeaning)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border bg-[hsl(var(--surface))] px-3 text-sm font-semibold text-foreground"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" /> Nghe và gõ · xem nghĩa
                    </button>
                  ) : (
                    <span className="block text-base text-muted-foreground">Nghĩa đang bị che…</span>
                  )
                ) : (
                  <strong className={`block break-words text-xl leading-snug text-foreground sm:text-2xl ${veil === 'blur' ? 'select-none blur-sm' : ''} transition-[filter] duration-300`}>{currentCard.meaning}</strong>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {/* Phones: the hint sits next to "Nghe lại" so it stays reachable while the keyboard is open. */}
                {!isSubmitted && (
                  <button
                    type="button"
                    aria-pressed={showHint}
                    aria-label="Gợi ý"
                    disabled={Boolean(sense?.noHint)}
                    {...keepKeyboardTap(toggleHint)}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border px-2.5 text-sm font-semibold transition-colors sm:hidden ${showHint ? 'border-warning bg-warning/15 text-foreground' : 'border-border bg-[hsl(var(--surface))] text-foreground'}`}
                  >
                    <Lightbulb className="h-4 w-4 text-warning" />
                  </button>
                )}
                <button
                  type="button"
                  {...keepKeyboardTap(replayWord)}
                  disabled={wrongTimerActive || correctFeedback || replayLocked}
                  title={replayLocked ? 'Khiên của boss: chỉ nghe được một lần' : undefined}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold transition-colors disabled:opacity-45 ${streakTier.speaker}`}
                >
                  <Volume2 className="h-5 w-5" />
                  <span aria-live="polite">{isPlaying ? 'Đang phát' : 'Nghe lại'}</span>
                </button>
              </div>
            </div>

            <div className="w-full min-w-0 space-y-2.5">
              <form className="flex w-full min-w-0 flex-nowrap items-stretch gap-1.5 sm:gap-2" onSubmit={(event) => {
                event.preventDefault();
                if (wrongTimerActive) handleSkipWrongDiff();
                else if (correctFeedback) requestAdvance();
                else handleCheckSpelling();
              }}>
                <div className={styles.frame} data-streak={streakStyle || undefined}
                  data-state={wrongTimerActive ? 'wrong' : correctFeedback ? 'correct' : undefined}>
                  <Input
                    ref={inputRef}
                    className="min-w-0 flex-1 text-lg sm:text-xl"
                    value={answers[currentKey] || ''}
                    readOnly={wrongLocked}
                    onChange={(event) => {
                      if (correctFeedback) return;
                      if (wrongTimerActive) {
                        handleSkipWrongDiff(false, event.target.value);
                        return;
                      }
                      const value = event.target.value;
                      const typedAt = performance.now();
                      if (keyTimes.current.event !== wordEvent || value.length <= 1) keyTimes.current = { event: wordEvent, times: [] };
                      if (value.length > (answers[currentKey] || '').length) keyTimes.current.times.push(typedAt);
                      // Let a released charge attack finish playing before typing resets the scene.
                      setSceneEvent((prev) => prev?.release && prev.wordEvent === wordEvent && performance.now() - (prev.at ?? 0) < 1000
                        ? prev
                        : { wordEvent, phase: 'typing' });
                      onAnswerChange(currentKey, event.target.value);
                    }}
                    onFocus={updateKeyboardOpen}
                    onBlur={() => setKeyboardOpen(false)}
                    maxLength={Math.max(300, currentCard.word.length)}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    placeholder="Gõ từ hoặc cụm từ"
                    aria-label="Nhập từ vựng tiếng Anh"
                    aria-invalid={wrongTimerActive || undefined}
                    aria-describedby={wrongTimerActive ? 'vocab-spelling-correction' : undefined}
                  />
                </div>
                <Button
                  type="submit"
                  className="min-h-[2.75rem] sm:min-h-[3.25rem] px-3.5 sm:px-5 text-sm sm:text-base shrink-0 whitespace-nowrap"
                  onPointerDown={(event) => {
                    if (document.activeElement === inputRef.current) event.preventDefault();
                  }}
                  disabled={wrongTimerActive ? wrongLocked : !correctFeedback && !(answers[currentKey] || '').trim()}
                >
                  {correctFeedback ? 'Tiếp' : wrongTimerActive ? (wrongLocked ? 'Đọc kỹ đáp án…' : 'Xoá & gõ lại') : 'Kiểm tra'}
                </Button>
              </form>

              <div aria-live="polite" aria-atomic="true" className="min-h-5 text-sm font-semibold">
                {correctFeedback && <p className="text-success">{phase === 'first-correct' ? 'Đúng ngay lần đầu' : 'Đã sửa đúng'} <WordIpa word={currentCard.word} phonetic={currentCard.phonetic} /></p>}
                {phase === 'review' && <p>Vòng ôn lại · {roundWords.length} từ</p>}
              </div>

              {/* Lives with the input (not in the side column) so it still shows while the phone keyboard is open. */}
              {showHint && !isSubmitted && !wrongTimerActive && (
                <div className="w-full rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1.5 text-center text-xs text-secondary-foreground">
                  <span className="mr-1 font-semibold text-warning">Gợi ý ngữ âm:</span>
                  <span className="font-mono text-sm text-foreground">
                    {currentCard.phonetic || getLocalIPA(currentCard.word) || currentCard.word.replace(/[aeiou]/gi, '_')}
                  </span>
                </div>
              )}

              {wrongTimerActive && inlineDiff && (
                <div id="vocab-spelling-correction" role="alert" key={'wrong-' + (attempts[currentKey] || 0)} className={styles.wrongPanel}>
                  <span className={styles.wrongLabel}>CHƯA CHÍNH XÁC · ĐÁP ÁN ĐÚNG</span>
                  <strong className={styles.answerWord}>{currentCard.word}</strong>
                  <div className={`${styles.diffRow} ${keyboardOpen ? 'max-h-20 overflow-y-auto' : ''}`}>
                    {inlineDiff.tokens.map((token, idx) => {
                      if (token.isMatch) return <span className="text-success" key={idx}>{token.targetChar}</span>;
                      if (inlineDiff.phase === 'red-strikethrough') {
                        return (
                          <span key={idx} className="rounded-sm bg-destructive/15 px-1 text-destructive line-through"
                            aria-label={token.studentChar ? undefined : 'Thiếu ký tự'}>
                            {token.studentChar || '_'}
                          </span>
                        );
                      }
                      return (
                        <span key={idx} className="rounded-sm bg-warning/15 px-1 text-warning underline underline-offset-4"
                          aria-label={token.targetChar ? undefined : 'Ký tự thừa'}>
                          {token.targetChar || '−'}
                        </span>
                      );
                    })}
                  </div>
                  <p className={styles.wrongNote}>
                    {wrongLocked ? 'Đọc kỹ đáp án…' : 'Gõ để nhập lại từ đầu, hoặc nhấn Enter để xoá.'}
                  </p>
                  {(showHint || (attempts[currentKey] || 0) >= 3) && (
                    <div className="rounded-md border border-warning/40 bg-[hsl(var(--surface))] p-2 text-sm text-foreground">
                      {renderTieredHint(currentCard.word, answers[currentKey] || '', attempts[currentKey] || 1)}
                    </div>
                  )}
                  <span className={styles.countdown} style={{ animationDuration: wrongDurationMs + 'ms' }} aria-hidden="true" />
                </div>
              )}

              {(attempts[currentKey] || 0) >= 3 && !wrongTimerActive && <p className="text-xs text-warning motion-safe:animate-pulse">
                Trợ lực: nghe chậm hơn và xem ký tự cần sửa.
              </p>}
            </div>
          </div>

          <div className={`vocab-context w-full space-y-2.5 text-left ${wrongTimerActive ? 'max-sm:hidden' : ''}`}>
            {((currentCard.synonyms && currentCard.synonyms.length > 0) || uniqueFailedPeers.length > 0) && (
            <div className="w-full rounded-md border border-border bg-rail overflow-hidden">
              {((currentCard.synonyms && currentCard.synonyms.length > 0) || uniqueFailedPeers.length > 0) && (
                <div className="w-full px-3.5 py-2 bg-surface-elevated/60 border-b border-border flex items-center justify-between sm:justify-center gap-2 flex-wrap">
                  {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="text-xs text-muted-foreground">Đồng nghĩa:</span>
                      {currentCard.synonyms.map((s, i) => (
                        <Badge key={i} variant="neutral">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {uniqueFailedPeers.length > 0 && (
                    <div
                      className="flex items-center -space-x-1.5 ml-auto sm:ml-0"
                      title={`Học viên từng làm sai: ${uniqueFailedPeers.join(', ')}`}
                    >
                      {uniqueFailedPeers.map((peer) => {
                        const colors = getStudentColors(peer);
                        return (
                          <span
                            key={peer}
                            title={`${peer} đã làm sai từ này`}
                            className={`w-6 h-6 rounded-full border border-destructive flex items-center justify-center text-xs font-bold ${colors.bg} ${colors.text}`}
                          >
                            <MascotBadge name={peer} size={18} />
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

            </div>
            )}
          </div>
        </div>

      </div>
    </>
  );

  return (
    <div className={`mx-auto w-full max-w-5xl space-y-2 sm:space-y-3 ${keyboardOpen ? 'sm:pb-[45vh]' : ''}`}>
      <div className="flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-2">
          <BattleModeSwitch mode={battleMode} onChange={setBattleMode} />
          <BattleGuideButton />
        </div>
        {battleNotice && <BattleModeNotice notice={battleNotice} onSimple={() => setBattleMode('simple')} onDismiss={dismissNotice} />}
      </div>
      {profile.arena ? (
      <VocabularyScene
        eventKey={[wordEvent, attempts[currentKey] || 0].join(':')}
        phase={phase}
        completed={roundBattleCompleted.size}
        total={battleCards.length}
        seals={seals}
        combo={streakCount >= 3 && phase === 'first-correct'}
        streak={streakCount}
        heroForm={transformState.form}
        warriorId={matchWarriors[transformState.form]}
        heroSkill={sceneEvent?.wordEvent === wordEvent ? sceneEvent.heroSkill : undefined}
        heroSkillSpec={sceneEvent?.wordEvent === wordEvent ? sceneEvent.heroSkillSpec : undefined}
        bossSkill={sceneEvent?.wordEvent === wordEvent ? sceneEvent.bossSkill : undefined}
        bossOrder={activeBossOrder}
        stageCount={battleStageCount}
        isStageClear={sceneEvent?.wordEvent === wordEvent ? Boolean(sceneEvent.isStageClear) : false}
        opponentMode={opponentMode}
        ghostOpponent={ghostOpponent}
        keyboardOpen={keyboardOpen}
        track={renderGhostTrack?.(completedWords.current.size, totalWords)}
        bossLine={sceneEvent?.wordEvent === wordEvent ? sceneEvent.bossLine : undefined}
        bonusTags={sceneEvent?.wordEvent === wordEvent ? sceneEvent.bonusTags : undefined}
        heavyHit={sceneEvent?.wordEvent === wordEvent && Boolean(sceneEvent.heavyHit)}
        rageUltimate={sceneEvent?.wordEvent === wordEvent && Boolean(sceneEvent.rageUltimate)}
        hearts={hearts}
        knockedDown={knockedDown}
        rage={rage}
        parryCharge={parry && parry.wordEvent === wordEvent ? { key: parry.wordEvent, windowMs: parry.windowMs, line: parry.line, cue: parry.choice ? 'Chọn nghĩa đúng để chặn đòn' : undefined } : null}
        auraColor={auraColor}
        dodgeKey={dodge && dodge.wordEvent === wordEvent ? wordEvent + ':' + Math.round(dodge.at) : undefined}
        introLine={greeting}
        shadowBossId={hiddenBoss && currentRound === 1 ? round1BossOrder[round1BossOrder.length - 1] : null}
        onHeroExchangeEnd={() => advance.current?.()}
        skipKey={skipKey}
        pacing={profile.pacing}
        ultiTurnAway={sceneEvent?.wordEvent === wordEvent ? sceneEvent.turnAway !== false : true}
        fxTuning={profile.fx}
        bossIntro={bossIntro && bossIntro.bossId === greetBossId && greetBossIndex === 0
          && !(sceneEvent?.wordEvent === wordEvent && sceneEvent.isStageClear) ? bossIntro : null}
        phaseTwoCutaway={phaseTwoCutaway}
        ultiCutaway={ultiCutaway && ultiCutaway.wordEvent === wordEvent ? ultiCutaway : null}
        onCutawayReveal={() => { exchangeSkipped.current = false; }}
        onBossIntroDone={endBossIntro}
      >
        {exerciseBody}
      </VocabularyScene>
      ) : (
        <SimpleFrame completed={roundBattleCompleted.size} total={battleCards.length} track={renderGhostTrack?.(completedWords.current.size, totalWords)}>
          {exerciseBody}
        </SimpleFrame>
      )}

      {!isSubmitted && (
        <div className="hidden sm:flex justify-center">
          <KeyboardShortcutGuide
            shortcuts={[
              { key: 'Ctrl', label: 'Nghe phát âm' },
              { key: 'Enter', label: 'Nộp / Bỏ qua trận / Qua từ' },
            ]}
          />
        </div>
      )}

    </div>
  );
}
