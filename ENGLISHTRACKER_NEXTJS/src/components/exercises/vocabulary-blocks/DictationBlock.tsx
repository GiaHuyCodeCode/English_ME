import { useState, useEffect, useRef, useMemo, useCallback, type ReactNode } from 'react';
import { VocabCard, Submission, getStudentAvatar, getStudentColors, getCalculatedStage, getGhostPaceConfig } from '@/lib/local-store';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Headphones,
  Flame,
  Lightbulb,
} from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { getLocalIPA } from '@/lib/ipa-dictionary';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import VocabularyScene, {
  type VocabularySceneGhostOpponent,
  type VocabularyScenePhase,
} from './VocabularyScene';
import { spellingDiff } from './spelling-diff';
import { bossStageSizes, currentBossIndex, rollRevengeBoss, rollRound1BossOrder, type BossArchetypeId } from './boss-stages';
import {
  advanceHeroTransform,
  buildHeroSkillSpec,
  INITIAL_HERO_TRANSFORM_STATE,
  isBossClearedAtStep,
  OVERCLOCK_WINDOW_MS,
  rollMatchWarriors,
  selectBossSkill,
  selectHeroSkill,
  STAGE_CLEAR_PAUSE_MS,
  type BossSkillId,
  type HeroSkillId,
  type HeroSkillSpec,
  type HeroTransformState,
  type WarriorArchetypeId,
} from './combat-engine';
import styles from './DictationBlock.module.css';

const WRONG_MIN_READ_MS = 1500;
const COMBO_LABELS = ['', 'BUSTER ON', 'FULL CHARGE', 'ULTIMATE ARMOR'];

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
  isBattlePaused?: boolean;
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
  renderGhostTrack,
  renderGhostResults,
  onProgressUpdate,
  allSubmissions,
  speakMode = 'after',
  hideStudentAnswer = false,
  onTriggerStageClear,
  isBattlePaused = false,
  opponentMode = 'boss',
  ghostOpponent,
  isSubmitting = false,
  autoSubmitBanner,
  onFinishedStateChange,
}: DictationBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const answerKey = useCallback((card: VocabCard) => useCardIds ? card.id : card.word, [useCardIds]);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [sceneEvent, setSceneEvent] = useState<{
    phase: VocabularyScenePhase;
    wordEvent: string;
    heroSkill?: HeroSkillId;
    heroSkillSpec?: HeroSkillSpec;
    bossSkill?: BossSkillId;
    isStageClear?: boolean;
  }>();
  const [transformState, setTransformState] = useState<HeroTransformState>(INITIAL_HERO_TRANSFORM_STATE);
  const [matchWarriors, setMatchWarriors] = useState<
    readonly [WarriorArchetypeId, WarriorArchetypeId, WarriorArchetypeId, WarriorArchetypeId]
  >(() => rollMatchWarriors());
  const [round1BossOrder, setRound1BossOrder] = useState<BossArchetypeId[]>(() => rollRound1BossOrder());
  const [revengeBossId, setRevengeBossId] = useState<BossArchetypeId>(() => rollRevengeBoss());
  const [roundBattleCompleted, setRoundBattleCompleted] = useState<Set<string>>(() => new Set());
  const [listening, setListening] = useState<string>();
  const attemptHistory = useRef<Record<string, string[]>>(Object.create(null));
  const completedWords = useRef(new Set<string>());
  const rankCracked = useRef(false);
  const playback = useRef(0);
  const playbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playWordDelayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const correctionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageClearFinishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checking = useRef(false);
  const stageClearLock = useRef(false);
  const heroAttackSeqRef = useRef(0);
  const recentHeroSkillsRef = useRef<HeroSkillId[]>([]);
  const bossAttackSeqRef = useRef(0);
  const advance = useRef<() => void>(null);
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
    setKeyboardOpen(viewport.scale === 1 && window.innerHeight - viewport.height > 120 && document.activeElement === inputRef.current);
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', updateKeyboardOpen);
    return () => viewport?.removeEventListener('resize', updateKeyboardOpen);
  }, [updateKeyboardOpen]);

  const [streakCount, setStreakCount] = useState(0);
  const [chargeEnergy, setChargeEnergy] = useState(0);
  const [perfectRemaining, setPerfectRemaining] = useState(OVERCLOCK_WINDOW_MS);
  const perfectStarted = useRef(0);
  const perfectPausedAt = useRef<number | null>(null);
  const perfectTotalPausedMs = useRef(0);
  const pendingOverclockReset = useRef(false);
  const isBattlePausedRef = useRef(isBattlePaused);
  isBattlePausedRef.current = isBattlePaused;
  const [showHint, setShowHint] = useState(false);
  const [inlineDiff, setInlineDiff] = useState<{
    phase: 'red-strikethrough' | 'yellow-correction';
    tokens: { studentChar: string; targetChar: string; isMatch: boolean }[];
  } | null>(null);

  const comboTier = streakCount >= 10 ? 3 : streakCount >= 5 ? 2 : streakCount >= 3 ? 1 : 0;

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

  useEffect(() => {
    const viewport = window.visualViewport;
    const controls = controlsRef.current?.closest('[data-vocab-cockpit]');
    if (!keyboardOpen || !viewport || !controls || !inputRef.current) return;

    const bounds = controls.getBoundingClientRect();
    const top = viewport.offsetTop;
    const bottom = top + viewport.height;
    if (bounds.top < top || bounds.bottom > bottom) {
      const target = bounds.height <= viewport.height ? controls : inputRef.current;
      target.scrollIntoView({ block: 'center' });
    }
  }, [keyboardOpen, wrongTimerActive]);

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
    rankCracked.current = false;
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
    setMatchWarriors(rollMatchWarriors());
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
  const pace = getGhostPaceConfig();
  const chargeDurationMs = Math.round((pace.minSecPerWord + pace.maxSecPerWord) * 500);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    perfectPausedAt.current = null;
    perfectTotalPausedMs.current = 0;
    setPerfectRemaining(OVERCLOCK_WINDOW_MS);
    if (isBattlePausedRef.current) {
      pendingOverclockReset.current = true;
      perfectStarted.current = 0;
      return;
    }
    pendingOverclockReset.current = false;
    perfectStarted.current = performance.now();
  }, [wordEvent, isSubmitted, isFinished, showEndScreen, currentCard]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || showEndScreen) return;
    const now = performance.now();
    if (isBattlePaused) {
      if (perfectStarted.current > 0 && perfectPausedAt.current === null) {
        perfectPausedAt.current = now;
      }
      return;
    }
    if (pendingOverclockReset.current || perfectStarted.current === 0) {
      pendingOverclockReset.current = false;
      perfectStarted.current = now;
      perfectPausedAt.current = null;
      perfectTotalPausedMs.current = 0;
      setPerfectRemaining(OVERCLOCK_WINDOW_MS);
    } else if (perfectPausedAt.current !== null) {
      perfectTotalPausedMs.current += Math.max(0, now - perfectPausedAt.current);
      perfectPausedAt.current = null;
    }
    const timer = setInterval(() => {
      if (isBattlePausedRef.current || perfectStarted.current === 0) return;
      const elapsed = performance.now() - perfectStarted.current - perfectTotalPausedMs.current;
      setPerfectRemaining(Math.max(0, OVERCLOCK_WINDOW_MS - elapsed));
    }, 100);
    return () => clearInterval(timer);
  }, [wordEvent, isSubmitted, isFinished, showEndScreen, currentCard, isBattlePaused]);

  const playWord = useCallback((card: VocabCard, event: string, onEnd?: () => void) => {
    const request = ++playback.current;
    if (playbackTimer.current) clearTimeout(playbackTimer.current);
    setListening(event);
    const finish = () => {
      if (request !== playback.current) return;
      playback.current++;
      if (playbackTimer.current) clearTimeout(playbackTimer.current);
      setListening(undefined);
      if (!checking.current) {
        if (isBattlePausedRef.current) {
          pendingOverclockReset.current = true;
          perfectStarted.current = 0;
          setPerfectRemaining(OVERCLOCK_WINDOW_MS);
        } else {
          pendingOverclockReset.current = false;
          perfectStarted.current = performance.now();
          perfectPausedAt.current = null;
          perfectTotalPausedMs.current = 0;
          setPerfectRemaining(OVERCLOCK_WINDOW_MS);
        }
      }
      onEnd?.();
    };
    // Some browsers never send a speech end or error event.
    playbackTimer.current = setTimeout(finish, Math.max(6000, card.word.length * 170));
    handleSpeak(card.word, (attemptHistory.current[answerKey(card)]?.length ?? 0) >= 3 ? 0.85 : 1, card.audioUrl, finish);
  }, [answerKey, handleSpeak]);

  useEffect(() => {
    setListening(undefined);
    return () => {
      playback.current++;
      if (playbackTimer.current) clearTimeout(playbackTimer.current);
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
        playWord(currentCard, wordEvent);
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

  const handleSkipWrongDiff = (force = false) => {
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
    onAnswerChange(currentKey, '');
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
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: !isWordWrongInCurrentRound[currentKey] }));
      const overclock = perfectRemaining > 0;
      setChargeEnergy((previous) => Math.min(4, previous + (overclock ? 2 : 1)));
      const nextTransform = advanceHeroTransform(transformState, true, Math.max(1, battleCards.length));
      setTransformState(nextTransform);
      const newStreak = nextTransform.streak;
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
      const heroSkill = selectHeroSkill(newForm, heroAttackSeqRef.current, {
        isStageClear: stageClearedNow,
        isOverclock: overclock,
        isFinalBoss,
        recent: recentHeroSkillsRef.current,
      });
      recentHeroSkillsRef.current = [...recentHeroSkillsRef.current, heroSkill].slice(-2);
      const heroSkillSpec = buildHeroSkillSpec({
        form: newForm,
        skillId: heroSkill,
        streak: newStreak,
        warriorId: matchWarriors[newForm],
        isStageClear: stageClearedNow,
      });
      heroAttackSeqRef.current += 1;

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
      });
      audioManager.playHeroSkill(heroSkill);
      if (stageClearedNow && opponentMode !== 'ghost') {
        audioManager.playStageClear();
        onTriggerStageClear?.(STAGE_CLEAR_PAUSE_MS);
      }

      if (ordered && completedWords.current.size === totalWords) {
        const finalAttempts = { ...attempts, [currentKey]: history.length };
        const firstCorrect = Object.values(finalAttempts).filter((count) => count === 1).length;
        const finalScore = Math.round(firstCorrect * 100 / totalWords);
        setCalculatedScore(finalScore);
        setKeyboardOpen(false);
        stageClearLock.current = true;
        if (!stageClearedNow && opponentMode !== 'ghost') {
          onTriggerStageClear?.(STAGE_CLEAR_PAUSE_MS);
        }
        if (stageClearFinishTimer.current) clearTimeout(stageClearFinishTimer.current);
        stageClearFinishTimer.current = setTimeout(() => {
          stageClearFinishTimer.current = null;
          setIsFinished(true);
          handleFinishAndProceed(finalAttempts, finalScore);
        }, STAGE_CLEAR_PAUSE_MS);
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
      if (playWordDelayTimer.current) clearTimeout(playWordDelayTimer.current);
      playWordDelayTimer.current = setTimeout(() => {
        playWord(currentCard, wordEvent, () => {
          if (!advance.current) return;
          if (streakCount >= 1) audioManager.playCombo();
          else audioManager.playSuccess();
          const minWindowMs = stageClearedNow ? STAGE_CLEAR_PAUSE_MS : 850;
          advanceTimer.current = setTimeout(() => advance.current?.(), Math.max(300, minWindowMs - (performance.now() - startedAt)));
        });
      }, 180);
    } else {
      const bossSkill = selectBossSkill(activeBossId, bossAttackSeqRef.current);
      bossAttackSeqRef.current += 1;

      setTransformState((prev) => advanceHeroTransform(prev, false, Math.max(1, battleCards.length)));
      setStreakCount(0);
      audioManager.resetPitch();
      setChargeEnergy(0);
      audioManager.playBossSkill(bossSkill);
      if (listening !== wordEvent) audioManager.playError();
      if (!rankCracked.current) {
        rankCracked.current = true;
        audioManager.playRankCrack();
      }
      setSceneEvent({ wordEvent, phase: 'wrong', bossSkill, isStageClear: false });
      setInlineDiff({ phase: 'red-strikethrough', tokens: spellingDiff(studentAnswer, word) });
      setIsWordWrongInCurrentRound((previous) => ({ ...previous, [currentKey]: true }));
      setIsWordWrongFirstTime((previous) => ({ ...previous, [currentKey]: true }));
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: false }));
      setWrongTimerActive(true);

      const duration = Math.min(9000, (history.length <= 2 ? 4500 : 6000) + word.length * 90);
      wrongShownAt.current = performance.now();
      setWrongDurationMs(duration);
      setWrongLocked(true);
      wrongLockTimer.current = setTimeout(() => setWrongLocked(false), WRONG_MIN_READ_MS);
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

  // Review mode (submitted)
  if (isSubmitted) {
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

        <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
          <Headphones className="w-4 h-4 text-primary" />
          Danh sách từ vựng nghe chép
        </h3>

        <div className="grid gap-3">
          {vocabCards.map((card) => {
            const studentAns = (answers[answerKey(card)] || '').trim();
            const totalAttempts = attemptsRecord?.[answerKey(card)] || 1;
            const hasSpelledCorrectly = studentAns.toLowerCase() === card.word.toLowerCase();
            const isFirstTimeCorrect = hasSpelledCorrectly && totalAttempts <= 1;
            const wrongCount = Math.max(0, totalAttempts - 1);

            return (
              <Card
                key={card.id}
                padding="sm"
                className={`flex flex-col sm:flex-row gap-4 items-start sm:items-center ${hasSpelledCorrectly ? 'border-success/30' : 'border-destructive/30'
                  }`}
              >
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => handleSpeak(card.word, 1.0, card.audioUrl)}
                  aria-label={`Nghe phát âm ${card.word}`}
                  className="shrink-0 w-11 h-11 rounded-full"
                >
                  <Volume2 className="w-5 h-5 text-primary" />
                </Button>

                <div className="flex-1 min-w-0 space-y-2 w-full">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-bold text-base text-foreground">{card.word}</span>
                    {card.meaning && (
                      <span className="text-sm text-secondary-foreground">— {card.meaning}</span>
                    )}
                  </div>

                  {!hideStudentAnswer && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {isFirstTimeCorrect ? (
                        <Badge variant="success">
                          <CheckCircle2 className="w-3 h-3" />
                          Đúng ngay lần đầu
                        </Badge>
                      ) : hasSpelledCorrectly ? (
                        <Badge variant="success">
                          <CheckCircle2 className="w-3 h-3" />
                          Đã sửa đúng (sau {wrongCount} lần thử)
                        </Badge>
                      ) : (
                        <Badge variant="danger">
                          <XCircle className="w-3 h-3" />
                          Sai {wrongCount} lần
                        </Badge>
                      )}
                      {!hasSpelledCorrectly && (
                        <Badge variant="accent">Đáp án: {card.word}</Badge>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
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

  // Finished Screen
  if (!isSubmitted && isFinished) {
    const N = vocabCards.length;
    let totalAttempts = 0;
    vocabCards.forEach((c) => {
      totalAttempts += attempts[answerKey(c)] || 1;
    });
    const reviewCards = vocabCards.filter((card) => (attempts[answerKey(card)] || 0) > 1);
    return (
      <VocabularyScene
        eventKey="finish"
        phase={ordered ? sceneEvent?.phase : 'idle'}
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
      <Card padding="lg" className="border-success/40 bg-success/5 text-center max-w-xl mx-auto space-y-5">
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

        {reviewCards.length > 0 && (
          <div className="rounded-md border border-border bg-rail p-3 text-left text-sm">
            <p className="font-semibold">Từ cần ôn lại</p>
            <ul className="mt-1 space-y-1">
              {reviewCards.map((card) => <li key={card.id}>{card.word} · {card.meaning}</li>)}
            </ul>
          </div>
        )}
        {renderGhostResults}
        {!ordered && autoSubmitBanner}
        {!ordered && <Button variant="success" size="lg" disabled={isSubmitting} onClick={() => handleFinishAndProceed()} className="w-full h-auto py-3 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-semibold">
            Hoàn thành &amp; Lưu điểm <CheckCircle2 className="w-4 h-4" />
          </span>
        </Button>}
      </Card>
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

  return (
    <div className="mx-auto w-full max-w-5xl space-y-2 sm:space-y-3">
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
        rankDamaged={rankCracked.current}
        chargeDurationMs={chargeDurationMs}
        heroSkill={sceneEvent?.wordEvent === wordEvent ? sceneEvent.heroSkill : undefined}
        heroSkillSpec={sceneEvent?.wordEvent === wordEvent ? sceneEvent.heroSkillSpec : undefined}
        bossSkill={sceneEvent?.wordEvent === wordEvent ? sceneEvent.bossSkill : undefined}
        bossOrder={activeBossOrder}
        stageCount={battleStageCount}
        isStageClear={sceneEvent?.wordEvent === wordEvent ? Boolean(sceneEvent.isStageClear) : false}
        paused={isBattlePaused}
        opponentMode={opponentMode}
        ghostOpponent={ghostOpponent}
        onChargeComplete={() => {
          const sizes = bossStageSizes(battleCards.length, battleStageCount);
          const bossIdx = currentBossIndex(roundBattleCompleted.size, sizes);
          const currentBossId = activeBossOrder[bossIdx] ?? activeBossOrder[0];
          const burstSkill = selectBossSkill(currentBossId, bossAttackSeqRef.current);
          bossAttackSeqRef.current += 1;
          setChargeEnergy(0);
          setSceneEvent((prev) => {
            const sameWord = prev?.wordEvent === wordEvent;
            return {
              wordEvent,
              phase: sameWord ? prev.phase : 'idle',
              heroSkill: sameWord ? prev.heroSkill : undefined,
              heroSkillSpec: sameWord ? prev.heroSkillSpec : undefined,
              bossSkill: burstSkill,
              isStageClear: false,
            };
          });
          audioManager.playBossWarning();
          audioManager.playBossSkill(burstSkill);
        }}
        keyboardOpen={keyboardOpen}
        track={renderGhostTrack?.(completedWords.current.size, totalWords)}
      >
      <div className="space-y-1.5 sm:space-y-2">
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
            {!isSubmitted && (
              <Button
                variant={showHint ? 'secondary' : 'outline'}
                size="sm"
                className="min-h-11"
                onClick={() => setShowHint((prev) => !prev)}
              >
                <Lightbulb className="w-3.5 h-3.5 text-warning" />
                Gợi ý
              </Button>
            )}
          </div>
        </div>

        {/* Middle Section */}
        <div className="flex w-full flex-col items-stretch gap-3 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(14rem,1fr)] lg:items-start lg:gap-5">
          <div ref={controlsRef} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-xs text-muted-foreground">Nghĩa tiếng Việt</span>
                <strong className="block break-words text-lg leading-snug text-foreground sm:text-xl">{currentCard.meaning}</strong>
              </div>
              <button
                type="button"
                onPointerDown={(event) => {
                  if (document.activeElement === inputRef.current) event.preventDefault();
                }}
                onClick={() => {
                  if (!checking.current) playWord(currentCard, wordEvent);
                }}
                disabled={wrongTimerActive || correctFeedback}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold transition-colors disabled:opacity-45 ${streakTier.speaker}`}
              >
                <Volume2 className="h-5 w-5" />
                <span aria-live="polite">{isPlaying ? 'Đang phát' : 'Nghe lại'}</span>
              </button>
            </div>

            <div className="w-full space-y-2.5">
              <div className={styles.comboRow} aria-hidden="true">
                {streakCount >= 2 && !wrongTimerActive && (
                  <span key={streakCount} className={styles.comboPop} data-tier={comboTier}>
                    <b>COMBO ×{streakCount}</b>
                    {comboTier > 0 && <span>{COMBO_LABELS[comboTier]}</span>}
                  </span>
                )}
              </div>
              <form className="flex flex-nowrap items-stretch gap-1.5 sm:gap-2" onSubmit={(event) => {
                event.preventDefault();
                if (wrongTimerActive) handleSkipWrongDiff();
                else if (correctFeedback) advance.current?.();
                else handleCheckSpelling();
              }}>
                <div className={styles.frame} data-tier={comboTier || undefined}
                  data-state={wrongTimerActive ? 'wrong' : correctFeedback ? 'correct' : undefined}>
                  <Input
                    ref={inputRef}
                    className="min-w-0 flex-1 text-base"
                    value={answers[currentKey] || ''}
                    readOnly={wrongTimerActive}
                    onChange={(event) => {
                      if (correctFeedback || wrongTimerActive) return;
                      setSceneEvent({ wordEvent, phase: 'typing' });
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

              <div className={`${styles.energy} ${keyboardOpen || wrongTimerActive ? 'max-sm:hidden' : ''}`} aria-label="Cửa sổ Overclock">
                <div className={styles.energyHead} data-expired={perfectRemaining <= 0 || undefined}>
                  <span>{perfectRemaining > 0 ? 'PERFECT WINDOW · OVERCLOCK ×2' : 'PERFECT WINDOW đã hết'}</span>
                  <span>{chargeEnergy}/4 NĂNG LƯỢNG</span>
                </div>
                <div className={styles.energyCells} aria-hidden="true">
                  {[0, 1, 2, 3].map((cell) => <i key={cell} data-on={chargeEnergy > cell || undefined} />)}
                </div>
                <div className={styles.window} role="progressbar"
                  aria-label="Thời gian bạo kích còn lại" aria-valuemin={0} aria-valuemax={3500}
                  aria-valuenow={Math.round(perfectRemaining)}>
                  <span style={{ width: Math.round(perfectRemaining / 35) + '%' }} />
                </div>
              </div>

              <div aria-live="polite" aria-atomic="true" className="min-h-5 text-sm font-semibold">
                {correctFeedback && <p className="text-success">{phase === 'first-correct' ? 'Đúng ngay lần đầu' : 'Đã sửa đúng'}</p>}
                {phase === 'review' && <p>Vòng ôn lại · {roundWords.length} từ</p>}
              </div>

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
                    Ô nhập đã khoá. Đáp án cũ sẽ bị xoá sạch, bạn phải gõ lại từ đầu{wrongLocked ? '' : ' (nhấn Enter để bắt đầu)'}.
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
            {showHint && !isSubmitted && (
              <div className="w-full p-2.5 rounded-md bg-warning/10 border border-warning/30 text-xs text-center text-secondary-foreground">
                <span className="font-semibold text-warning mr-1">Gợi ý ngữ âm:</span>
                <span className="font-mono text-sm text-foreground">
                  {currentCard.phonetic || getLocalIPA(currentCard.word) || currentCard.word.replace(/[aeiou]/gi, '_')}
                </span>
              </div>
            )}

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
                            {getStudentAvatar(peer)}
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
      </VocabularyScene>

      {!isSubmitted && (
        <div className="hidden sm:flex justify-center">
          <KeyboardShortcutGuide
            shortcuts={[
              { key: 'Ctrl', label: 'Nghe phát âm' },
              { key: 'Enter', label: 'Nộp / Qua từ' },
            ]}
          />
        </div>
      )}

    </div>
  );
}
