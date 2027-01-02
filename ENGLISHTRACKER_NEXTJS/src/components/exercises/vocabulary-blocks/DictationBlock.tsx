import { battleHighlight } from './battle-presentation';
import { SIMPLE_ADVANCE_MS, exchangeHoldFor, useBattleMode } from './battle-mode';
import { BOSS_FALL_MS } from './boss-art';
import { cinematicFor } from './cinematic-scripts';
import { prepareCutawayArt, type CutawayArt } from './cutaway-art';
import { scriptMs, type CinematicScript } from './cinematic-director';
import { BattleModeNotice } from './BattleModeSwitch';
import { DictationTopHud, type DictationHudStats } from './DictationTopHud';
import { SimpleFrame } from './SimpleFrame';
import { useState, useEffect, useRef, useMemo, useCallback, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type TouchEvent as ReactTouchEvent } from 'react';
import { VocabCard, Submission, getClassRaid, getGhostPaceConfig, getVocabularyCards } from '@/lib/local-store';
import { CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { getLocalIPA } from '@/lib/ipa-dictionary';
import { clampTypingAdvanceMs, holdAfterExchange, normalizeTypingAdvance } from '@/lib/typing-advance';
import { toTypingCard } from '@/lib/vocab-card';
import { START, classifyAnswer, hintSteps, isAsking, markHint, openHint, pressAction, requeue, submitAnswer, type TypingState } from '@/lib/vocab-typing';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import VocabularyScene, {
  type VocabularySceneGhostOpponent,
  type VocabularyScenePhase,
} from './VocabularyScene';
import { TypingDeck } from './TypingDeck';
import { speechWaitMs, watchSpeechEnd } from './speech-wait';
import { bossStageSizes, currentBossIndex, rollRevengeBoss, rollRound1BossOrder, type BossArchetypeId } from './boss-stages';
import {
  advanceHeroTransform,
  isWarriorMilestone,
  buildHeroSkillSpec,
  buildPromotionUltiSpec,
  INITIAL_HERO_TRANSFORM_STATE,
  isBossClearedAtStep,
  selectBossSkill,
  selectHeroSkill,
  STAGE_CLEAR_PAUSE_MS,
  bossUltimateFor,
  type BossSkillId,
  type HeroSkillId,
  type HeroSkillSpec,
  type HeroTransformState,
  type MatchWarriors,
  heroTransformMsFor,
} from './combat-engine';
import { exchangeEnterAction } from './exchange-skip';
import { activeWarrior, drawLineup, permanentStar, rerollLineup, stageAwakened, visualForm } from '@/lib/gacha/battle-heroes';
import { recordMasteryWord, resetMastery } from '@/lib/gacha/mastery-buffer';
import { useBattleHeroes } from '@/lib/gacha/useBattleHeroes';
import { advanceStar, initialStarState } from '@/lib/hero-progress';
import { BattleResult, ClassErrorWords, type BattleOutcome } from './BattleResult';
import {
  bonusMultiplier,
  computeBattleGrade,
  earnBattleTitles,
  getAura,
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
  REVIVE_HEARTS,
  rollLoot,
  saveLootState,
  type BattleStats,
  type BonusTag,
  type BossLine,
  type LootState,
} from './battle-flavor';
import {
  RHYTHM_SPEEDUP,
  addCards,
  cardsEarned,
  emptyMemory,
  hiddenBossUnlocked,
  loadMemory,
  pickGreeting,
  recordEncounter,
  recordMiss,
  recordWin,
  saveMemory,
  typingRhythm,
  type BattleMemory,
} from './battle-extras';

const HINT_KEY = 'ArrowUp';
/** A second Enter right after an answer is a slip of the hand, not a wish to skip the result. */
const RESULT_MIN_MS = 300;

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
  hudStats?: DictationHudStats | null;
  isTimerPaused?: boolean;
  onSpeakModeChange?: (mode: 'before' | 'after') => void;
  onBackToAssignments?: () => void;
  onFinishDictation?: (
    score: number, answers: Record<string, string>, attempts: Record<string, number>,
    firstAnswers: Record<string, string>, attemptHistory: Record<string, string[]>, hinted: Record<string, boolean>
  ) => void;
  useCardIds?: boolean;
  ordered?: boolean;
  onWordComplete?: () => void;
  /** A new word is on screen: the race clock starts counting again. */
  onWordShown?: () => void;
  renderGhostTrack?: (completed: number, total: number) => ReactNode;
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
  onTriggerStageClear?: (durationMs?: number) => void;
  speakMode?: 'before' | 'after';
  opponentMode?: 'boss' | 'ghost';
  ghostOpponent?: VocabularySceneGhostOpponent;
  isSubmitting?: boolean;
  autoSubmitBanner?: ReactNode;
  coinSummary?: ReactNode;
  onFinishedStateChange?: (payload: {
    isFinished: boolean;
    score?: number;
    answers?: Record<string, string>;
    attempts?: Record<string, number>;
    attemptHistory?: Record<string, string[]>;
    hinted?: Record<string, boolean>;
  }) => void;
}

export function DictationBlock({
  vocabCards,
  answers,
  attemptsRecord,
  onAnswerChange,
  handleSpeak,
  isSubmitted,
  isRequirementWorkflow = false,
  hudStats,
  isTimerPaused = false,
  onSpeakModeChange,
  onBackToAssignments,
  onFinishDictation,
  useCardIds = false,
  ordered = false,
  onWordComplete,
  onWordShown,
  renderGhostTrack,
  onProgressUpdate,
  allSubmissions,
  onTriggerStageClear,
  speakMode = 'after',
  opponentMode = 'boss',
  ghostOpponent,
  isSubmitting = false,
  autoSubmitBanner,
  coinSummary,
  onFinishedStateChange,
}: DictationBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const answerKey = useCallback((card: VocabCard) => useCardIds ? card.id : card.word, [useCardIds]);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const { mode: battleMode, effectiveMode, setMode: setBattleMode, profile, notice: battleNotice, dismissNotice } = useBattleMode();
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
  const [parry, setParry] = useState<{ wordEvent: string; deadline: number; windowMs: number; line: BossLine } | null>(null);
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
  const [greeting, setGreeting] = useState<{ key: string; line: BossLine } | null>(null);
  const greetedRef = useRef('');
  const greetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loot, setLoot] = useState<LootState>({ owned: [], equipped: null, titles: [] });
  const [battleResult, setBattleResult] = useState<BattleOutcome | null>(null);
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
  // Heroes come only from the student's chest: Random swaps between owned heroes, Fixed keeps the chosen one.
  const heroSetup = useBattleHeroes();
  const fixedStar = heroSetup.hero === 'FIXED' && heroSetup.fixedHeroId ? permanentStar(heroSetup, heroSetup.fixedHeroId) : 1;
  const [matchWarriors, setMatchWarriors] = useState<
    MatchWarriors
  >(() => drawLineup(heroSetup));
  const [starState, setStarState] = useState(() => initialStarState(fixedStar));
  const displayForm = visualForm(heroSetup, transformState, starState, matchWarriors);
  const awakened = stageAwakened(heroSetup, transformState, starState);
  // Every hero that has left the stage this match, so Random mode brings the others in before one comes back.
  const usedHeroesRef = useRef<string[]>([]);
  // Before the first answer, a late-arriving chest (or a changed play style) re-draws the lineup.
  const ownedChestRef = useRef(!heroSetup.emptyChest);
  useEffect(() => {
    const chestJustArrived = !ownedChestRef.current && !heroSetup.emptyChest;
    ownedChestRef.current = !heroSetup.emptyChest;
    if (completedWords.current.size === 0 || chestJustArrived) {
      setMatchWarriors(drawLineup(heroSetup));
      setStarState(initialStarState(fixedStar));
      usedHeroesRef.current = [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroSetup]);
  // Dropping a streak level (wrong answer) also brings a new warrior, not the one that form had before.
  const shownFormRef = useRef(transformState.form);
  useEffect(() => {
    const prev = shownFormRef.current;
    shownFormRef.current = transformState.form;
    if (transformState.form < prev) {
      usedHeroesRef.current.push(matchWarriors[prev]);
      const used = usedHeroesRef.current as MatchWarriors[number][];
      setMatchWarriors((m) => rerollLineup(heroSetup, m, transformState.form, m[prev], Math.random, used));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transformState.form]);
  const [round1BossOrder, setRound1BossOrder] = useState<BossArchetypeId[]>(() => rollRound1BossOrder());
  const [revengeBossId, setRevengeBossId] = useState<BossArchetypeId>(() => rollRevengeBoss());
  const [roundBattleCompleted, setRoundBattleCompleted] = useState<Set<string>>(() => new Set());
  const [listening, setListening] = useState<string>();
  const playback = useRef(0);
  const cancelSpeechWatch = useRef<(() => void) | null>(null);
  const playWordDelayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptHistory = useRef<Record<string, string[]>>(Object.create(null));
  const hintedCards = useRef<Record<string, boolean>>(Object.create(null));
  const completedWords = useRef(new Set<string>());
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
  /** The hero is back in place (or Simple has nothing left to play) for the current right answer. */
  const exchangeOver = useRef(false);
  const answeredAt = useRef(0);
  const customTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The battle is done: the next word comes after the wait the teacher chose, or when the student presses Enter. */
  const finishExchange = () => {
    if (!advance.current || exchangeOver.current) return;
    exchangeOver.current = true;
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    const pace = getGhostPaceConfig();
    const hold = holdAfterExchange(normalizeTypingAdvance(pace.typingAdvance), exchangeSkipped.current,
      performance.now() - answeredAt.current, clampTypingAdvanceMs(pace.typingAdvanceMs));
    if (hold === null) return;
    if (hold === 0) advance.current();
    else advanceTimer.current = setTimeout(() => advance.current?.(), hold);
  };
  // Switching to simple while a right answer's exchange is still playing: the scene goes away, so nothing will
  // report the exchange as over. The word moves on after the short simple hold instead.
  useEffect(() => {
    if (profile.arena || !advance.current || exchangeOver.current) return;
    exchangeEndsAt.current = performance.now() + SIMPLE_ADVANCE_MS;
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(finishExchange, SIMPLE_ADVANCE_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  const [typing, setTyping] = useState<TypingState>(START);
  const resultShownAt = useRef(0);
  /** Words still to come in this round (indexes of `roundWords`); a missed word is put back in it. */
  const queue = useRef<number[]>([]);
  /** One more each time a word comes on screen, so a word that comes back is a new event for the battle. */
  const [visit, setVisit] = useState(0);

  const [currentRound, setCurrentRound] = useState(1);
  const [roundWords, setRoundWords] = useState<VocabCard[]>([]);
  const [roundCorrectWords, setRoundCorrectWords] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [calculatedScore, setCalculatedScore] = useState(0);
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
    if (window.matchMedia('(max-width: 640px), (orientation: landscape) and (max-height: 520px)').matches) return;
    const margin = 4;
    const visibleTop = viewport.offsetTop;
    const visibleBottom = visibleTop + viewport.height;
    let delta = cockpit.getBoundingClientRect().top - visibleTop - margin;
    const inputBottom = input.getBoundingClientRect().bottom - delta;
    if (inputBottom > visibleBottom - margin) delta += inputBottom - (visibleBottom - margin);
    if (Math.abs(delta) > 2) window.scrollBy({ top: delta, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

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
  }, [typing, currentIdx, alignCockpit]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Props for a button that must not close the on-screen keyboard (Gợi ý, Kiểm tra). On iOS a tap on a button
   * blurs the input and the keyboard drops; cancelling the touch's default keeps the focus where it is, and the
   * action runs straight from the touch instead of from the (now suppressed) click.
   */
  const tapStart = useRef<{ x: number; y: number } | null>(null);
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
    queue.current = shuffled.map((_, idx) => idx).slice(1);
    setTyping(START);
    setVisit(0);
    setCurrentRound(1);
    setRoundCorrectWords({});
    setAttempts({});
    attemptHistory.current = Object.create(null);
    hintedCards.current = Object.create(null);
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
    setSceneEvent(undefined);
    setTransformState(INITIAL_HERO_TRANSFORM_STATE);
    setStreakCount(0);
    setMatchWarriors(drawLineup(heroSetup));
    setStarState(initialStarState(fixedStar));
    usedHeroesRef.current = [];
    resetMastery();
    setRound1BossOrder(rollRound1BossOrder());
    setRevengeBossId(rollRevengeBoss());
    setRoundBattleCompleted(new Set());
    setIsFinished(false);
    onFinishedStateChange?.({ isFinished: false });
    setShowEndScreen(false);
    setCalculatedScore(0);
    setHasCorrectedLocally({});
    setIsWordWrongFirstTime({});
    setIsWordWrongInCurrentRound({});
    hasSubmittedRef.current = false;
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

  /** Puts a word on screen as a fresh question, also one that comes back after a mistake. */
  const showWord = (idx: number) => {
    const key = roundWords[idx] ? answerKey(roundWords[idx]) : '';
    setCurrentIdx(idx);
    setVisit((n) => n + 1);
    setTyping(START);
    onAnswerChange(key, '');
    setIsWordWrongInCurrentRound((previous) => ({ ...previous, [key]: false }));
    setHasCorrectedLocally((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };
  /** The question map: the word left behind comes next. */
  const jumpTo = (idx: number) => {
    if (idx === currentIdx) return;
    queue.current = [currentIdx, ...queue.current.filter((item) => item !== idx && item !== currentIdx)];
    showWord(idx);
  };

  useEffect(() => {
    const handleJump = (e: Event) => {
      if (ordered || checking.current || showEndScreen || isFinished) return;
      const customEvent = e as CustomEvent;
      const targetIdx = customEvent.detail?.index;
      if (typeof targetIdx === 'number' && targetIdx >= 0 && targetIdx < vocabCards.length) {
        const targetWord = vocabCards[targetIdx];
        const matchIdx = roundWords.findIndex((w) => w.id === targetWord?.id);
        if (matchIdx !== -1 && (isSubmitted || !hasCorrectedLocally[answerKey(roundWords[matchIdx])])) {
          jumpTo(matchIdx);
        }
      }
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, roundWords, showEndScreen, isFinished, isSubmitted, hasCorrectedLocally, answerKey, currentIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentCard = roundWords[currentIdx];
  const currentKey = currentCard ? answerKey(currentCard) : '';
  const wordEvent = [currentRound, currentCard?.id, currentIdx, visit].join(':');
  const typingCard = useMemo(() => currentCard
    ? toTypingCard({ ...currentCard, phonetic: currentCard.phonetic || getLocalIPA(currentCard.word) || '' })
    : null, [currentCard]);
  // Every word the student can meet in this app: the ones of this lesson and the ones of the library.
  const knownWords = useMemo(() => [...vocabCards, ...getVocabularyCards()].map((card) => {
    const { word, meaning } = toTypingCard(card);
    return { word, meaning };
  }), [vocabCards]);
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
  useEffect(() => {
    if (!greetBossId || isFinished || showEndScreen) return;
    const key = currentRound + ':' + greetBossId;
    if (greetedRef.current === key) return;
    greetedRef.current = key;
    const memory = memoryRef.current;
    const bossId = greetBossId as BossArchetypeId;
    // No word is named here: it would give away an answer still to come.
    const pick = pickGreeting(memory, bossId, []);
    rememberMemory(recordEncounter(memory, bossId));
    if (!pick) return;
    setGreeting({ key, line: pickBossLine(pick.kind, bossId, key, pick.word) });
    if (greetTimer.current) clearTimeout(greetTimer.current);
    greetTimer.current = setTimeout(() => setGreeting((g) => (g?.key === key ? null : g)), 4200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [greetBossId, currentRound, isFinished, showEndScreen]);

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
    const windowMs = parryWindowMs(currentCard.word, speakMode === 'before');
    const next = { wordEvent, deadline: performance.now() + windowMs, windowMs, line: pickBossLine('parryCharge', bossId, wordEvent) };
    parryRef.current = next;
    setParry(next);
    const event = wordEvent;
    parryTimer.current = setTimeout(() => {
      parryTimer.current = null;
      if (parryRef.current?.wordEvent !== event || checking.current) return;
      clearParry();
      // Too slow: the charged blow lands (hearts only, never the score).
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
    }, windowMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordEvent, currentCard, isSubmitted, isFinished, showEndScreen, opponentMode, speakMode]);

  useEffect(() => () => {
    if (parryTimer.current) clearTimeout(parryTimer.current);
  }, []);

  const playWord = useCallback((card: VocabCard, event: string, onEnd?: () => void) => {
    const request = ++playback.current;
    markHint(hintedCards.current, attemptHistory.current, answerKey(card));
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
    const rate = (attemptHistory.current[answerKey(card)]?.length ?? 0) >= 3 ? 0.85 : 1;
    cancelSpeechWatch.current = watchSpeechEnd(card.word, rate, () => Boolean(window.speechSynthesis?.speaking), finish);
    handleSpeak(card.word, rate, card.audioUrl, finish);
  }, [answerKey, handleSpeak]);

  /** Manual replay of the word (button or Ctrl): counted for the end-of-battle grade. */
  const replayWord = () => {
    // The reading after a right answer also moves the lesson on, so a replay must not cut it off.
    if (!currentCard || (typing.step === 'correct' && listening === wordEvent)) return;
    statsRef.current.replays += 1;
    playWord(currentCard, wordEvent);
  };

  useEffect(() => {
    setListening(undefined);
    return () => {
      playback.current++;
      cancelSpeechWatch.current?.();
      if (playWordDelayTimer.current) clearTimeout(playWordDelayTimer.current);
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      if (customTimer.current) clearTimeout(customTimer.current);
      checking.current = false;
      advance.current = null;
      audioManager.stop();
    };
  }, [wordEvent, isSubmitted]);

  // "Nghe trước khi gõ": every new word is read out as it comes on screen.
  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen || speakMode !== 'before') return;
    const timer = setTimeout(() => {
      if (!checking.current) playWord(currentCard, wordEvent);
    }, currentRound > 1 && currentIdx === 0 ? 550 : 300);
    return () => clearTimeout(timer);
  }, [currentIdx, currentRound, currentCard, isSubmitted, isFinished, playWord, speakMode, wordEvent, showEndScreen]);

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
        if (isSubmitted || (!checking.current && !isFinished && !showEndScreen)) {
          if (roundWords[idx] && (isSubmitted || !hasCorrectedLocally[answerKey(roundWords[idx])])) {
            jumpTo(idx);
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
    isFinished,
    isSubmitted,
    answers,
    onProgressUpdate,
    currentIdx,
  ]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
      // A window too short for the whole page still shows the input (nothing moves when it is already in view).
      inputRef.current?.form?.scrollIntoView({ block: 'nearest' });
    }, 80);
    return () => clearTimeout(timer);
  }, [currentIdx, visit, isSubmitted, isFinished, currentCard, showEndScreen]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' && !e.repeat) replayWord();
      // Up does nothing useful in a one-line input and is never part of a word, so it is free for the hint.
      if (e.key === HINT_KEY && !e.repeat && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey
          && (e.target === inputRef.current || e.target === document.body)) {
        e.preventDefault();
        askHint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCard, isSubmitted, isFinished, playWord, speakMode, wordEvent, showEndScreen, typing, listening]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFinishAndProceed = (finalAttempts = attempts, finalScore = calculatedScore) => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const finalAnswers: Record<string, string> = {};
    vocabCards.forEach((c) => {
      finalAnswers[answerKey(c)] = c.word;
    });

    const history = Object.fromEntries(Object.entries(attemptHistory.current).map(([key, values]) => [key, [...values]]));
    const firstAnswers = Object.fromEntries(Object.entries(history).map(([key, values]) => [key, values[0]]));
    onFinishDictation?.(finalScore, finalAnswers, finalAttempts, firstAnswers, history, { ...hintedCards.current });
  };

  /** Leaves a wrong answer: the same word again, with the answer out of sight. */
  const askAgain = (next: TypingState) => {
    checking.current = false;
    setTyping(next);
    setSceneEvent(undefined);
    onAnswerChange(currentKey, '');
    inputRef.current?.focus({ preventScroll: true });
  };

  function askHint() {
    if (!typingCard) return;
    const next = openHint(typing, hintSteps(typingCard).length);
    if (next === typing) return;
    markHint(hintedCards.current, attemptHistory.current, currentKey);
    if (typing.hint === 0) statsRef.current.hintsUsed += 1;
    if (isAsking(typing)) setTyping(next);
    else askAgain(next);
  }

  /** The action button, and Enter anywhere on the page. */
  const act = () => {
    if (isAsking(typing)) {
      handleCheckSpelling();
      return;
    }
    if (performance.now() - resultShownAt.current < RESULT_MIN_MS) return;
    if (typing.step === 'correct') requestAdvance();
    else askAgain(pressAction(typing));
  };

  const startNextRound = () => {
    // The missed words keep the order they were waiting in.
    const nextRoundWords = queue.current.map((idx) => roundWords[idx]).filter((w) => !roundCorrectWords[answerKey(w)]);
    queue.current = nextRoundWords.map((_, idx) => idx).slice(1);

    nextRoundWords.forEach((w) => {
      onAnswerChange(answerKey(w), '');
    });

    setRoundWords(nextRoundWords);
    setCurrentIdx(0);
    setCurrentRound((prev) => prev + 1);
    setRoundBattleCompleted(new Set());
    setRevengeBossId(rollRevengeBoss(round1BossOrder[round1BossOrder.length - 1]));
    setSceneEvent({ phase: 'review', wordEvent: [currentRound + 1, nextRoundWords[0]?.id, 0, visit + 1].join(':') });
    setVisit(visit + 1);
    setTyping(START);
    setRoundCorrectWords({});
    setIsWordWrongInCurrentRound({});
    setShowEndScreen(false);
    setHasCorrectedLocally({});
  };

  useEffect(() => {
    if (isSubmitted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented && !(e.target instanceof HTMLButtonElement)) {
        // A held key must not run through the result it has just brought up.
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        // A result is on screen: Enter is the action button, also with the input unfocused.
        if (!isAsking(typing) && !showEndScreen && !isFinished) {
          e.preventDefault();
          act();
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
  }, [typing, showEndScreen, wrongCountInRound, isFinished, currentCard, currentIdx, roundWords.length, isSubmitted, ordered]);

  /**
   * Manual "next" (Enter or Tiếp tục) before the next word comes by itself. While the hero's exchange plays, this skips
   * the rest of it: the scene jumps to its end and hands over through onHeroExchangeEnd (after the warrior reveal /
   * stage-clear pause, if any), so the next word comes exactly once. Afterwards it moves on at once.
   */
  const requestAdvance = () => {
    if (!advance.current) return;
    // Once the scene has handed over there is nothing left to skip, whatever the estimate says.
    const action = exchangeOver.current ? 'advance' : exchangeEnterAction(performance.now(), exchangeEndsAt.current, exchangeSkipped.current);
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
    if (!currentCard || !typingCard || !isAsking(typing) || checking.current || stageClearLock.current || hasCorrectedLocally[currentKey]) return;
    const word = currentCard.word;
    const studentAnswer = (answers[currentKey] || '').trim();
    if (!studentAnswer) return;

    checking.current = true;
    const result = classifyAnswer(studentAnswer, typingCard, knownWords);
    const nextTyping = submitAnswer(typing, result);
    setTyping(nextTyping);
    resultShownAt.current = performance.now();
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

    if (result.kind === 'correct') {
      wrongRunRef.current = 0;
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: !isWordWrongInCurrentRound[currentKey] }));
      // The round's last word: nothing comes after it, so the warrior on stage stays (no swap, no reveal);
      // a streak milestone still fires the ultimate.
      const lastWordOfRound = !roundWords.some((card) => answerKey(card) !== currentKey && !roundBattleCompleted.has(card.word.trim().toLowerCase()))
        || (ordered && completedWords.current.size + (completedWords.current.has(word.trim().toLowerCase()) ? 0 : 1) >= totalWords);
      const advancedTransform = advanceHeroTransform(transformState, true, Math.max(1, battleCards.length));
      const milestoneUlti = isWarriorMilestone(advancedTransform.streak);
      const nextTransform = lastWordOfRound ? { ...advancedTransform, form: transformState.form } : advancedTransform;
      // The next warrior is only decided the moment the streak milestone is hit.
      const switchingWarrior = milestoneUlti && !lastWordOfRound;
      if (switchingWarrior) usedHeroesRef.current.push(matchWarriors[transformState.form]);
      const formWarriors = switchingWarrior
        ? rerollLineup(heroSetup, matchWarriors, nextTransform.form, matchWarriors[transformState.form], Math.random, usedHeroesRef.current as MatchWarriors[number][])
        : matchWarriors;
      if (formWarriors !== matchWarriors) setMatchWarriors(formWarriors);
      setTransformState(nextTransform);
      const nextStars = advanceStar(starState, true, fixedStar);
      setStarState(nextStars);
      const masteryKey = currentCard.id || currentCard.word;
      if (masteryKey) recordMasteryWord(matchWarriors[transformState.form], masteryKey);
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
      const newForm = visualForm(heroSetup, nextTransform, nextStars, formWarriors);
      // Reaching a streak milestone: the outgoing warrior fires its ultimate before the new one takes over.
      const promoted = switchingWarrior;
      const promotionSpec = promoted || milestoneUlti
        ? buildPromotionUltiSpec({
          fromForm: displayForm,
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
        warriorId: activeWarrior(formWarriors, nextTransform),
        isStageClear: stageClearedNow,
      });
      heroAttackSeqRef.current += 1;

      // Bonus hits, boss reaction, hearts and rage (flavor only: the score is computed from attempts alone).
      const now = performance.now();
      const firstTry = history.length === 1;
      const activeParry = parryRef.current;
      const parried = opponentMode !== 'ghost' && firstTry && activeParry?.wordEvent === wordEvent && now <= activeParry.deadline;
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
        ? cinematicFor(profile, 'ulti', { warriorId: heroSkillSpec.warriorId, form: heroSkillSpec.paletteTier, keyboardOpen, reducedMotion })
        : null;
      // The cut-in shows the hero who throws the ultimate (the form on stage), not the form it grows into after it.
      setUltiCutaway(ultiScript
        ? { wordEvent, script: ultiScript, art: prepareCutawayArt(ultiScript, { warriorId: heroSkillSpec.warriorId, form: heroSkillSpec.paletteTier, studentName: 'Hộ vệ' }) }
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
        transformMs: heroTransformMsFor(heroSkillSpec.paletteTier),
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
      // The replay on the result screen is the finishing blow of the last boss (so it shows the hero who landed it);
      // before that, the best moment so far.
      if (!bestExchange.current || showScore > bestExchange.current.score || (stageClearedNow && isFinalBoss)) {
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
        // Every boss of the round is down: words still waiting to come back start the next round.
        if (lastWordOfRound || queue.current.length === 0) {
          setKeyboardOpen(false);
          setShowEndScreen(true);
          return;
        }
        showWord(queue.current[0]);
        queue.current = queue.current.slice(1);
      };
      const startedAt = performance.now();
      exchangeEndsAt.current = startedAt + (profile.arena ? Math.max(850, exchangeHoldMs) : exchangeHoldMs);
      exchangeSkipped.current = false;
      exchangeOver.current = false;
      answeredAt.current = startedAt;
      const pace = getGhostPaceConfig();
      const level = normalizeTypingAdvance(pace.typingAdvance);
      if (customTimer.current) clearTimeout(customTimer.current);
      // The teacher's own time can be shorter than the battle: the rest of it is skipped, as with Enter.
      if (level === 'custom') customTimer.current = setTimeout(requestAdvance, clampTypingAdvanceMs(pace.typingAdvanceMs));
      const playFeedback = () => { if (streakCount >= 1) audioManager.playCombo(); else audioManager.playSuccess(); };
      if (playWordDelayTimer.current) clearTimeout(playWordDelayTimer.current);
      if (!profile.arena) playFeedback();
      playWordDelayTimer.current = setTimeout(() => {
        playWord(currentCard, wordEvent, () => {
          if (!advance.current) return;
          if (profile.arena) {
            playFeedback();
            // Fast: the word has been heard, so the rest of the battle is skipped, as with Enter.
            if (level === 'fast') customTimer.current = setTimeout(requestAdvance, 300);
            return;
          }
          if (exchangeOver.current) return;
          // Simple: the word has been heard in full; move on once the short hold is over too.
          if (advanceTimer.current) clearTimeout(advanceTimer.current);
          advanceTimer.current = setTimeout(finishExchange, Math.max(0, exchangeEndsAt.current - performance.now()));
        });
      }, 180);
      // The next word comes by itself when the scene reports its end (onHeroExchangeEnd), or in Simple when the word has
      // been spoken; this is only the safety net for when that report never comes
      // (e.g. a hidden tab stops its animation frames).
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      const speechCapMs = Math.max(3000, speechWaitMs(word, 1) * 2) + 400;
      const netMs = profile.arena ? exchangeEndsAt.current - startedAt + 1200 : 180 + speechCapMs;
      const netGiveUpAt = startedAt + netMs + 20000;
      const net = () => {
        if (!advance.current) return;
        const visible = typeof document === 'undefined' || document.visibilityState === 'visible';
        if (profile.waitForScene && visible && performance.now() < netGiveUpAt) {
          advanceTimer.current = setTimeout(net, 1000);
          return;
        }
        finishExchange();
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
      // While the answer is still hidden the boss may only quote what was typed.
      const hidden = nextTyping.step === 'wrong_hidden';
      // Ultimate first, then menace on a losing run, then memory, else quote the typo back or plain taunt.
      const lineKind = rageStep.ultimate ? 'rageUlt'
        : wrongRunRef.current >= 3 ? 'pressure'
        : missedBefore >= 2 && history.length === 1 && !hidden ? 'greetWeakness'
        : repeated && !hidden ? 'repeat'
        : hashSeed(wordEvent) % 2 ? 'echo' : 'taunt';
      const bossLine = opponentMode === 'ghost'
        ? undefined
        : pickBossLine(lineKind, activeBossId, wordEvent + ':' + history.length, lineKind === 'echo' || hidden ? echoOf(studentAnswer) : word);
      if (rageStep.ultimate && profile.arena) audioManager.playBossWarning();

      setTransformState((prev) => advanceHeroTransform(prev, false, Math.max(1, battleCards.length)));
      setStarState((prev) => advanceStar(prev, false, fixedStar));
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
      // Empty at once, so the next try can be typed straight away.
      onAnswerChange(currentKey, '');
      setSceneEvent({ wordEvent, phase: 'wrong', bossSkill, isStageClear: false, bossLine, rageUltimate: rageStep.ultimate });
      // Back after three other words. A race keeps its fixed deck.
      if (!ordered && !isWordWrongInCurrentRound[currentKey]) queue.current = requeue(queue.current, currentIdx);
      setIsWordWrongInCurrentRound((previous) => ({ ...previous, [currentKey]: true }));
      setIsWordWrongFirstTime((previous) => ({ ...previous, [currentKey]: true }));
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: false }));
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
        hinted: { ...hintedCards.current },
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
    const { memory: withCards, added } = addCards(memoryRef.current, cardsEarned(grade, order));
    rememberMemory(withCards);
    setBattleResult({
      grade,
      points,
      titles: titles.map((title) => ({ ...title, isNew: !saved.titles.includes(title.id) })),
      drop,
      dropIsNew,
      cardsAdded: added,
      cardsOwned: withCards.cards,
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
        <ClassErrorWords stats={classErrorStats} />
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
    let totalAttempts = 0;
    vocabCards.forEach((c) => {
      totalAttempts += attempts[answerKey(c)] || 1;
    });
    const reviewWords = vocabCards
      .map((card) => ({ card, tries: attempts[answerKey(card)] || 1 }))
      .filter((item) => item.tries > 1);
    const best = bestExchange.current;
    const finishBody = (
      <BattleResult
        totalWords={vocabCards.length}
        totalAttempts={totalAttempts}
        dictationScore={calculatedScore}
        reviewWords={reviewWords}
        classErrors={classErrorStats}
        hardWords={classRaid?.hardBossDay ? classRaid.hardWords : undefined}
        outcome={battleResult}
        ownedAuraCount={loot.owned.length}
        equippedAura={loot.equipped}
        onEquip={equipAura}
        onSpeak={(card) => handleSpeak(card.word, 1, card.audioUrl)}
        onReplay={best && profile.arena ? () => setHighlight((n) => n + 1) : undefined}
        coinSummary={coinSummary}
        pendingSave={!ordered && !isSubmitted && (
          <div className="space-y-3">
            {autoSubmitBanner}
            <Button size="lg" loading={isSubmitting} onClick={() => handleFinishAndProceed()} className="w-full sm:w-auto">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Lưu kết quả
            </Button>
          </div>
        )}
      />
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
        heroForm={displayForm}
        awakened={awakened}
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
                <span className="text-foreground">{w.meaning}</span>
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
  const currentNorm = currentCard.word.trim().toLowerCase();
  const isWeakPoint = opponentMode !== 'ghost'
    && pickWeakPointWords(battleCards.map((card) => card.word), bossStageSizes(battleCards.length, battleStageCount)).has(currentNorm);
  const phase = activeResult === 'first-correct' || activeResult === 'corrected' || activeResult === 'wrong'
    ? activeResult
    : listening === wordEvent ? 'listening' : activeResult ?? 'idle';

  const exerciseBody = typingCard && (
    <div ref={controlsRef} className="h-full w-full min-w-0">
      <TypingDeck
        hinted={Boolean(hintedCards.current[currentKey])}
        card={typingCard}
        state={typing}
        value={answers[currentKey] || ''}
        inputRef={inputRef}
        onAction={act}
        onHint={askHint}
        onListen={replayWord}
        keepFocus={keepKeyboardTap}
        onFocus={updateKeyboardOpen}
        onBlur={() => setKeyboardOpen(false)}
        onChange={(value) => {
          if (!isAsking(typing)) {
            // The first letter of a new try takes the result away. Letters still coming from the wrong try do not count.
            if (typing.step === 'correct' || performance.now() - resultShownAt.current < RESULT_MIN_MS) return;
            checking.current = false;
            setTyping(pressAction(typing));
          }
          const typedAt = performance.now();
          if (keyTimes.current.event !== wordEvent || value.length <= 1) keyTimes.current = { event: wordEvent, times: [] };
          if (value.length > (answers[currentKey] || '').length) {
            keyTimes.current.times.push(typedAt);
          }
          // Let a released charge attack finish playing before typing resets the scene;
          // avoid allocating a new state object when already in the same typing phase.
          setSceneEvent((prev) => {
            if (prev?.release && prev.wordEvent === wordEvent && performance.now() - (prev.at ?? 0) < 1000) {
              return prev;
            }
            if (prev?.phase === 'typing' && prev.wordEvent === wordEvent) {
              return prev;
            }
            return { wordEvent, phase: 'typing' };
          });
          onAnswerChange(currentKey, value);
        }}
      />
    </div>
  );

  return (
    <div className={`mx-auto w-full max-w-7xl max-sm:flex max-sm:min-h-full max-sm:flex-col space-y-2 sm:space-y-2.5 [@media(min-width:768px)_and_(max-height:960px)]:space-y-1 ${keyboardOpen ? 'sm:pb-[45vh]' : ''}`}>
      <div className="relative">
        <DictationTopHud
          hudStats={hudStats}
          totalWords={vocabCards.length}
          ordered={ordered}
          isSubmitted={isSubmitted}
          isTimerPaused={isTimerPaused}
          isRequirementWorkflow={isRequirementWorkflow}
          speakMode={speakMode}
          onSpeakModeChange={onSpeakModeChange}
          battleMode={battleMode}
          onBattleModeChange={setBattleMode}
          onBackToAssignments={onBackToAssignments}
        />
        {battleNotice && (
          // Floats over the scene: a notice must not push the input down while the student types.
          <div className="absolute inset-x-0 top-full z-10 mt-3 flex justify-center">
            <BattleModeNotice notice={battleNotice} onSimple={() => setBattleMode('simple')} onDismiss={dismissNotice} />
          </div>
        )}
      </div>
      {profile.arena ? (
      <VocabularyScene
        eventKey={[wordEvent, attempts[currentKey] || 0].join(':')}
        phase={phase}
        battleMode={effectiveMode}
        keysTyped={(answers[currentKey] || '').length}
        weakPoint={isWeakPoint && !hasCorrectedLocally[currentKey]}
        completed={roundBattleCompleted.size}
        total={battleCards.length}
        seals={seals}
        combo={streakCount >= 3 && phase === 'first-correct'}
        streak={streakCount}
        heroForm={displayForm}
        awakened={awakened}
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
        parryCharge={parry && parry.wordEvent === wordEvent ? { key: parry.wordEvent, windowMs: parry.windowMs, line: parry.line } : null}
        auraColor={auraColor}
        dodgeKey={dodge && dodge.wordEvent === wordEvent ? wordEvent + ':' + Math.round(dodge.at) : undefined}
        introLine={greeting}
        shadowBossId={hiddenBoss && currentRound === 1 ? round1BossOrder[round1BossOrder.length - 1] : null}
        onHeroExchangeEnd={finishExchange}
        skipKey={skipKey}
        pacing={profile.pacing}
        ultiTurnAway={sceneEvent?.wordEvent === wordEvent ? sceneEvent.turnAway !== false : true}
        fxTuning={profile.fx}
        ultiCutaway={ultiCutaway && ultiCutaway.wordEvent === wordEvent ? ultiCutaway : null}
        onCutawayReveal={() => { exchangeSkipped.current = false; }}
      >
        {exerciseBody}
      </VocabularyScene>
      ) : (
        <SimpleFrame completed={roundBattleCompleted.size} total={battleCards.length} track={renderGhostTrack?.(completedWords.current.size, totalWords)}>
          {exerciseBody}
        </SimpleFrame>
      )}

    </div>
  );
}
