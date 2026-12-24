'use client';

import { useState, useEffect, useCallback, useMemo, useRef, useId } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import {
  VocabCard,
  VocabAnswerResult,
  Submission,
  getVocabGamificationData,
  VocabGamificationStats,
  getCurrentUser,
  safeLocalStorageGet,
} from '@/lib/local-store';
import { markAssignmentDraft } from '@/lib/draft-store';
import {
  Send,
  BookOpen,
  Layers,
  FileText,
  Headphones,
  Keyboard,
  LayoutGrid,
  HelpCircle,
  RefreshCw,
  Mic,
  ArrowLeft,
  ListChecks,
  Loader2,
} from 'lucide-react';

import { FlashcardBlock } from './vocabulary-blocks/FlashcardBlock';
import { SynonymBlock } from './vocabulary-blocks/SynonymBlock';
import { MatchGameBlock } from './vocabulary-blocks/MatchGameBlock';
import { VocabularyRacePreview } from './vocabulary-blocks/VocabularyRacePreview';
import { GhostRaceResults, GhostRunnerTrack } from './vocabulary-blocks/GhostRunnerTrack';
import { formatRaceDuration, ghostProgress } from './vocabulary-blocks/race-progress';
import { getRaceRank } from './vocabulary-blocks/opponent-display';
import type { VocabularySceneGhostOpponent } from './vocabulary-blocks/VocabularyScene';
import { shouldEnableAutoSubmit } from '@/lib/auto-submit';
import { useAutoSubmitCountdown } from '@/hooks/useAutoSubmitCountdown';
import { AutoSubmitCountdownBanner } from '@/components/ui/AutoSubmitCountdownBanner';
import {
  createBattleClock,
  getEffectiveElapsedMs,
  holdBattleClock,
  releaseBattleClock,
  STAGE_CLEAR_PAUSE_MS,
  type BattlePauseState,
  type ClockHold,
} from './vocabulary-blocks/combat-engine';
import { VocabLeaderboardModal } from './vocabulary-blocks/VocabLeaderboardModal';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { audioManager } from '@/lib/audio';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { formatDurationCompact, getScoreVerdict } from '@/lib/copy';
import { getVocabularyRacePreview, startVocabularySession, type VocabularyRacePreview as RacePreview, type VocabularyReviewSession, type VocabularySessionAnswer } from '@/lib/vocab-review';
import { resolveMasteryWordsForSession } from '@/lib/gacha/battle-heroes';
import { peekMastery } from '@/lib/gacha/mastery-buffer';

// Heavy game modes (canvas VFX, dictation, shadowing) load only when the student opens that mode.
const blockLoading = () => <div className="min-h-[240px] animate-pulse rounded-xl bg-muted/40" aria-busy="true" />;
const DictationBlock = dynamic(() => import('./vocabulary-blocks/DictationBlock').then(m => m.DictationBlock), { ssr: false, loading: blockLoading });
const TestBlock = dynamic(() => import('./vocabulary-blocks/TestBlock').then(m => m.TestBlock), { ssr: false, loading: blockLoading });
const ShadowingBlock = dynamic(() => import('./vocabulary-blocks/ShadowingBlock').then(m => m.ShadowingBlock), { ssr: false, loading: blockLoading });
const VocabularyScene = dynamic(() => import('./vocabulary-blocks/VocabularyScene'), { ssr: false });

export interface VocabularySubmissionSession {
  id: string;
  answers: VocabularySessionAnswer[];
  milestonesMs?: number[];
  wordIdsByHero?: Record<string, string[]>;
}

interface Props {
  vocabCards: VocabCard[];
  onSubmit: (
    answers: { word: string; studentAnswer: string; isCorrect: boolean }[],
    score?: number,
    dictationScore?: number,
    session?: VocabularySubmissionSession
  ) => void;
  assignmentId?: string;
  reviewSession?: VocabularyReviewSession;
  enableAssignedSession?: boolean;
  enableAssignedRace?: boolean;
  isSubmitting?: boolean;
  result?: VocabAnswerResult[];
  score?: number;
  durationMs?: number;
  initialMode?: 'flashcard' | 'synonym' | 'dictation' | 'test' | 'game_match';
  isRequirementWorkflow?: boolean;
  isRepetitionWorkflow?: boolean;
  hideTabs?: boolean;
  hideStudentAnswer?: boolean;
  allSubmissions?: Submission[];
  isPracticeOnly?: boolean;
  onRetry?: () => void;
  onTabChange?: (mode: string) => void;
  /** Coins paid for this run: inside the battle result when there is one, above the exercise otherwise. */
  coinSummary?: React.ReactNode;
}

export type ActiveMode = 'flashcard' | 'synonym' | 'dictation' | 'test' | 'game_match' | 'shadowing';

const normalizeWord = (word: string) => word.trim().toLowerCase();

interface RematchCarry {
  assignmentId?: string;
  deckVersion: string;
  mode: ActiveMode;
  opponents: VocabularyReviewSession['opponents'];
  run?: { milestonesMs: number[]; durationMs: number; correctWords: number };
  pending: boolean;
  at: number;
}
// In-memory only: survives the parent remounting this component on retry, never persisted.
let rematchCarry: RematchCarry | null = null;
const REMATCH_PENDING_MS = 15_000;
const REMATCH_RUN_MS = 30 * 60_000;

const MODE_OPTIONS: { value: ActiveMode; label: string; room: string; icon: React.ReactNode }[] = [
  { value: 'flashcard', label: 'Flashcard', room: 'Kệ thẻ từ', icon: <Layers className="h-4 w-4" /> },
  { value: 'synonym', label: 'Đồng nghĩa', room: 'Tra cứu đồng nghĩa', icon: <BookOpen className="h-4 w-4" /> },
  { value: 'test', label: 'Trắc nghiệm', room: 'Bàn chọn từ', icon: <FileText className="h-4 w-4" /> },
  { value: 'dictation', label: 'Gõ từ', room: 'Bàn gõ từ', icon: <Keyboard className="h-4 w-4" /> },
  { value: 'game_match', label: 'Nối từ', room: 'Bàn ghép từ và nghĩa', icon: <LayoutGrid className="h-4 w-4" /> },
  { value: 'shadowing', label: 'Shadowing', room: 'Buồng vọng âm từ vựng', icon: <Mic className="h-4 w-4" /> },
];

export function VocabularyExercise({
  vocabCards,
  onSubmit,
  assignmentId,
  reviewSession,
  enableAssignedSession = false,
  enableAssignedRace = false,
  isSubmitting,
  result,
  score,
  durationMs,
  initialMode = 'flashcard',
  isRequirementWorkflow = false,
  isRepetitionWorkflow = false,
  hideTabs = false,
  hideStudentAnswer = false,
  allSubmissions,
  isPracticeOnly = false,
  onRetry,
  onTabChange,
  coinSummary,
}: Props) {
  const router = useRouter();
  const exercisePanelId = useId();
  const [carried] = useState(() => {
    const carry = rematchCarry;
    if (!carry || carry.assignmentId !== assignmentId || Date.now() - carry.at > REMATCH_RUN_MS) return null;
    return { ...carry, pending: carry.pending && Date.now() - carry.at < REMATCH_PENDING_MS };
  });
  const [rematchPending, setRematchPending] = useState(Boolean(carried?.pending && assignmentId && enableAssignedSession));
  const [activeMode, setActiveMode] = useState<ActiveMode>(
    rematchPending && carried ? carried.mode : isRequirementWorkflow || isRepetitionWorkflow ? 'dictation' : initialMode
  );

  const [dictationScore, setDictationScore] = useState<number | null>(null);
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [synonymAnswers, setSynonymAnswers] = useState<Record<string, string>>({});
  const [mcAnswers, setMcAnswers] = useState<Record<string, string>>({});
  const [gameMatchedIds, setGameMatchedIds] = useState<string[]>([]);
  const [dictationAttempts, setDictationAttempts] = useState<Record<string, number>>({});
  const [shadowingResults, setShadowingResults] = useState<
    Record<string, { recognized: string; accuracy: number; attempts: number }>
  >({});

  const [progressStats, setProgressStats] = useState<{
    completed: number;
    incorrect: number;
    pending: number;
    statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'>;
    currentIdx: number;
    roundWords: VocabCard[];
    onJumpToQuestion?: (idx: number) => void;
  } | null>(null);

  const [currentStudentName, setCurrentStudentName] = useState<string>('Học viên');
  const resolvedStudentRef = useRef<string | null>(null);
  const draftMarkedRef = useRef(false);
  const [gamificationStats, setGamificationStats] = useState<VocabGamificationStats | null>(null);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [elapsedTimeMs, setElapsedTimeMs] = useState(0);
  const [isStageClearPaused, setIsStageClearPaused] = useState(false);
  const battleClockRef = useRef<BattlePauseState>(createBattleClock(typeof performance !== 'undefined' ? performance.now() : 0));
  const stageClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const battleContainerRef = useRef<HTMLDivElement>(null);
  const [assignedSession, setAssignedSession] = useState<VocabularyReviewSession | null>(null);
  const assignedSessionLocked = useRef(false);
  const session = reviewSession ?? assignedSession;
  const [racePreview, setRacePreview] = useState<RacePreview | null>(null);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [raceLoading, setRaceLoading] = useState(false);
  const [raceError, setRaceError] = useState('');
  const [skipAssignedRace, setSkipAssignedRace] = useState(false);
  const [reviewWrong, setReviewWrong] = useState(false);
  const raceStart = useRef<number | null>(null);
  const milestones = useRef<number[]>([]);
  const isBattleMode = activeMode === 'dictation' || activeMode === 'test';
  const waitForAssignedRace = Boolean(enableAssignedRace && enableAssignedSession && assignmentId && !session && !skipAssignedRace && !rematchPending && isBattleMode);
  const ordered = Boolean(session?.deckVersion);
  const exerciseCards = useMemo(() => ordered && assignedSession
    ? assignedSession.cards.map((card) => vocabCards.find((item) => normalizeWord(item.word) === normalizeWord(card.word)) ?? card)
    : vocabCards, [ordered, assignedSession, vocabCards]);

  // The race clock counts thinking and typing only: it is held from the right answer until the next word shows, and
  // through stage-clear and cut-away moments, so the battle mode a student picks never changes their race time.
  const clockHoldsRef = useRef<ReadonlySet<ClockHold>>(new Set());
  const holdClock = useCallback((reason: ClockHold) => {
    const next = holdBattleClock(battleClockRef.current, clockHoldsRef.current, reason, performance.now());
    battleClockRef.current = next.state;
    clockHoldsRef.current = next.holds;
  }, []);
  const releaseClock = useCallback((reason: ClockHold) => {
    const next = releaseBattleClock(battleClockRef.current, clockHoldsRef.current, reason, performance.now());
    battleClockRef.current = next.state;
    clockHoldsRef.current = next.holds;
  }, []);

  const pauseBattleFor = useCallback((durationMs: number = STAGE_CLEAR_PAUSE_MS) => {
    holdClock('stageClear');
    setIsStageClearPaused(true);
    if (stageClearTimerRef.current) clearTimeout(stageClearTimerRef.current);
    stageClearTimerRef.current = setTimeout(() => {
      stageClearTimerRef.current = null;
      releaseClock('stageClear');
      setIsStageClearPaused(false);
    }, durationMs);
  }, [holdClock, releaseClock]);

  useEffect(() => () => {
    if (stageClearTimerRef.current) clearTimeout(stageClearTimerRef.current);
  }, []);

  const finishWord = useCallback(() => {
    if (!session?.id || raceStart.current === null || milestones.current.length >= session.cards.length) return;
    const effectiveMs = Math.round(getEffectiveElapsedMs(battleClockRef.current, performance.now()));
    milestones.current.push(Math.max(1, effectiveMs, (milestones.current.at(-1) ?? 0) + 1));
    // Until the next word shows, the time is the exchange's, not the student's. The last word has no next one.
    // (Trắc nghiệm is not part of the battle modes and keeps its clock as it was.)
    if (activeMode === 'dictation' && milestones.current.length < session.cards.length) holdClock('answer');
  }, [session, holdClock, activeMode]);
  const useCardIds = Boolean(reviewSession) || enableAssignedSession;
  const cardAnswerKey = useCallback((card: VocabCard) => useCardIds ? card.id : card.word, [useCardIds]);
  const freezeAssignedSession = () => { assignedSessionLocked.current = true; };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = getCurrentUser();
      const rawName = user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student');
      const name = rawName || 'Học viên';
      resolvedStudentRef.current = rawName || null;
      setCurrentStudentName(name);
      const stats = getVocabGamificationData(assignmentId, name, vocabCards?.length);
      setGamificationStats(stats);
    }
  }, [assignmentId, vocabCards?.length]);

  const isSubmitted = !!result;
  const isAuditionDictation = activeMode === 'dictation' && !isSubmitted;

  useEffect(() => {
    if (isSubmitted || !enableAssignedSession || !assignmentId || (activeMode !== 'dictation' && activeMode !== 'test')) return;
    const request = new AbortController();
    if (waitForAssignedRace) {
      setRaceError('');
      void getVocabularyRacePreview(activeMode, undefined, request.signal, assignmentId).then((preview) => {
        if (request.signal.aborted) return;
        setRacePreview(preview);
        if (!preview.deckVersion) setSkipAssignedRace(true);
      }).catch(() => {
        if (!request.signal.aborted) setRaceError('Chưa tải được thông tin cuộc đua.');
      });
      return () => request.abort();
    }
    if (assignedSession) return;
    // Instant rematch: the UI is already on Boss 1; the race clock starts when this session arrives.
    const rematch = rematchPending && carried ? carried : null;
    void startVocabularySession(activeMode, assignmentId, request.signal, rematch ? { deckVersion: rematch.deckVersion } : undefined).then((next) => {
      if (request.signal.aborted || !next.id) return;
      const localWords = new Set(vocabCards.map((card) => normalizeWord(card.word)));
      if (next.cards.length > 0 && next.cards.every((card) => localWords.has(normalizeWord(card.word)))) {
        const resolved = rematch && next.deckVersion === rematch.deckVersion ? { ...next, opponents: rematch.opponents } : next;
        setAssignedSession(assignedSessionLocked.current && resolved.deckVersion ? { ...resolved, deckVersion: null } : resolved);
      }
      setRematchPending(false);
    }).catch(() => { if (!request.signal.aborted) setRematchPending(false); });
    return () => request.abort();
  }, [activeMode, assignmentId, assignedSession, carried, enableAssignedSession, isSubmitted, previewRevision, rematchPending, vocabCards, waitForAssignedRace]);

  useEffect(() => {
    if (rematchCarry?.pending) rematchCarry = { ...rematchCarry, pending: false };
  }, []);

  const startAssignedRace = async () => {
    if (!racePreview?.deckVersion || !assignmentId || raceLoading) return;
    setRaceError('');
    setRaceLoading(true);
    try {
      const next = await startVocabularySession(racePreview.mode, assignmentId, undefined, { deckVersion: racePreview.deckVersion });
      if (!next.id || next.cards.length !== vocabCards.length || !next.cards.every((card) => vocabCards.some((item) => normalizeWord(item.word) === normalizeWord(card.word)))) {
        throw new Error('Invalid assignment snapshot');
      }
      setAssignedSession(next);
    } catch {
      setRaceError('Chưa bắt đầu được cuộc đua. Thử lại hoặc chọn tiếp tục làm bài.');
      try {
        const updated = await getVocabularyRacePreview(racePreview.mode, undefined, undefined, assignmentId);
        setRacePreview(updated);
        if (!updated.deckVersion) setSkipAssignedRace(true);
      } catch {}
    } finally {
      setRaceLoading(false);
    }
  };

  useEffect(() => {
    if (!session?.id) return;
    if (stageClearTimerRef.current) {
      clearTimeout(stageClearTimerRef.current);
      stageClearTimerRef.current = null;
    }
    const startedAt = performance.now();
    raceStart.current = startedAt;
    battleClockRef.current = createBattleClock(startedAt);
    clockHoldsRef.current = new Set();
    setIsStageClearPaused(false);
    milestones.current = [];
    setElapsedTimeMs(0);
    if (!session.deckVersion || isSubmitted) return;
    const timer = setInterval(() => {
      if (battleClockRef.current.pausedAtMs !== null) return;
      if (milestones.current.length < session.cards.length) {
        setElapsedTimeMs(Math.round(getEffectiveElapsedMs(battleClockRef.current, performance.now())));
      }
    }, 250);
    return () => {
      clearInterval(timer);
      if (stageClearTimerRef.current) {
        clearTimeout(stageClearTimerRef.current);
        stageClearTimerRef.current = null;
      }
    };
  // A submitted result preserves the battle's final checkpoint.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  useEffect(() => {
    if (!isBattleMode || isSubmitted) return;
    const el = battleContainerRef.current;
    if (!el) return;
    let prevVal = '';
    const updateViewportHeight = () => {
      const target = battleContainerRef.current;
      if (!target) return;
      const vvh = window.visualViewport?.height ?? window.innerHeight;
      const top = target.getBoundingClientRect().top ?? 52;
      const maxH = Math.max(240, Math.floor(vvh - top - 6));
      const nextVal = `${maxH}px`;
      if (prevVal !== nextVal) {
        prevVal = nextVal;
        target.style.setProperty('--battle-max-h', nextVal);
      }
    };
    updateViewportHeight();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateViewportHeight);
    vv?.addEventListener('scroll', updateViewportHeight);
    window.addEventListener('resize', updateViewportHeight);
    window.addEventListener('focusin', updateViewportHeight);
    window.addEventListener('focusout', updateViewportHeight);
    const observer = typeof ResizeObserver !== 'undefined' && el.parentElement
      ? new ResizeObserver(updateViewportHeight)
      : null;
    if (observer && el.parentElement) observer.observe(el.parentElement);
    return () => {
      vv?.removeEventListener('resize', updateViewportHeight);
      vv?.removeEventListener('scroll', updateViewportHeight);
      window.removeEventListener('resize', updateViewportHeight);
      window.removeEventListener('focusin', updateViewportHeight);
      window.removeEventListener('focusout', updateViewportHeight);
      observer?.disconnect();
    };
  }, [isBattleMode, isSubmitted, waitForAssignedRace, rematchPending, session]);

  const [speakMode, setSpeakMode] = useState<'before' | 'after'>('after');
  const [isMobileMapOpen, setIsMobileMapOpen] = useState(false);
  const [dictationFinishedState, setDictationFinishedState] = useState<{
    isFinished: boolean;
    score?: number;
    answers?: Record<string, string>;
    attempts?: Record<string, number>;
    attemptHistory?: Record<string, string[]>;
  }>({ isFinished: false });
  const hasSubmittedRef = useRef<boolean>(false);
  const wasSubmittingRef = useRef<boolean>(false);

  useEffect(() => {
    if (isSubmitting) {
      wasSubmittingRef.current = true;
    } else if (wasSubmittingRef.current) {
      wasSubmittingRef.current = false;
      if (!result) {
        hasSubmittedRef.current = false;
      }
    }
  }, [isSubmitting, result]);

  useEffect(() => {
    if (!result) {
      setMcAnswers({});
      setTextAnswers({});
      setSynonymAnswers({});
      setGameMatchedIds([]);
      setDictationAttempts({});
      setDictationScore(null);
      setDictationFinishedState({ isFinished: false });
      setProgressStats(null);
      setShadowingResults({});
      hasSubmittedRef.current = false;
      if (isRequirementWorkflow || isRepetitionWorkflow) setActiveMode('dictation');
    }
  }, [result, isRequirementWorkflow, isRepetitionWorkflow]);

  useEffect(() => {
    if (!isRequirementWorkflow && !isRepetitionWorkflow) {
      setMcAnswers({});
      setTextAnswers({});
      setSynonymAnswers({});
      setGameMatchedIds([]);
      setDictationAttempts({});
      setDictationScore(null);
      setDictationFinishedState({ isFinished: false });
      setProgressStats(null);
    }
  }, [activeMode, isRequirementWorkflow, isRepetitionWorkflow]);

  useEffect(() => {
    if (isRequirementWorkflow || isRepetitionWorkflow) {
      setActiveMode('dictation');
      setDictationScore(null);
      setDictationFinishedState({ isFinished: false });
      setProgressStats(null);
    }
  }, [isRequirementWorkflow, isRepetitionWorkflow]);

  const getAnsweredCount = useCallback(() => {
    if (activeMode === 'test') return Object.keys(mcAnswers).length;
    if (activeMode === 'dictation')
      return Object.keys(textAnswers).filter((k) => typeof textAnswers[k] === 'string' && textAnswers[k].trim()).length;
    if (activeMode === 'shadowing') return Object.keys(shadowingResults).length;
    if (activeMode === 'synonym')
      return Object.keys(synonymAnswers).filter((k) => typeof synonymAnswers[k] === 'string' && synonymAnswers[k].trim()).length;
    if (activeMode === 'game_match') return gameMatchedIds.length / 2;
    return vocabCards.length;
  }, [activeMode, mcAnswers, textAnswers, shadowingResults, synonymAnswers, gameMatchedIds.length, vocabCards.length]);

  const answeredCount = getAnsweredCount();
  const isAllAnswered = vocabCards.length > 0 && answeredCount === vocabCards.length;
  const isPracticeMode = activeMode === 'flashcard' || activeMode === 'synonym' || activeMode === 'game_match';

  const handleSpeak = useCallback((text: string, rate: number = 1.0, audioUrl?: string, onEnd?: () => void) => {
    audioManager.speak(text, rate, audioUrl, undefined, undefined, undefined, onEnd);
  }, []);

  const markDraftIfNeeded = useCallback(() => {
    if (draftMarkedRef.current || isPracticeOnly || reviewSession || isSubmitted || !assignmentId) return;
    const resolved = resolvedStudentRef.current;
    if (resolved) {
      draftMarkedRef.current = true;
      markAssignmentDraft(assignmentId, resolved);
    }
  }, [assignmentId, isPracticeOnly, isSubmitted, reviewSession]);

  const handleTextAnswerChange = (word: string, val: string) => {
    if (isSubmitted && (activeMode === 'dictation' || activeMode === 'test')) return;
    freezeAssignedSession();
    if (val.trim()) markDraftIfNeeded();
    setTextAnswers((prev) => ({ ...prev, [word]: val }));
  };

  const handleSynonymAnswerChange = (word: string, val: string) => {
    if (val.trim()) markDraftIfNeeded();
    setSynonymAnswers((prev) => ({ ...prev, [word]: val }));
  };

  const handleMcAnswerChange = (wordId: string, val: string) => {
    if (isSubmitted && (activeMode === 'dictation' || activeMode === 'test')) return;
    freezeAssignedSession();
    markDraftIfNeeded();
    setMcAnswers((prev) => ({ ...prev, [wordId]: val }));
  };

  const calculateScore = useCallback(() => {
    if (isRequirementWorkflow || isRepetitionWorkflow) {
      if (dictationScore !== null) return dictationScore;
      let correct = 0;
      vocabCards.forEach((c) => {
        if ((textAnswers[cardAnswerKey(c)] || '').trim().toLowerCase() === c.word.toLowerCase()) correct++;
      });
      return vocabCards.length > 0 ? Math.round((correct / vocabCards.length) * 100) : 0;
    }

    if (activeMode === 'test') {
      let correct = 0;
      vocabCards.forEach((c) => {
        if (mcAnswers[c.id] === c.word) correct++;
      });
      return Math.round((correct / vocabCards.length) * 100);
    }
    if (activeMode === 'game_match') {
      return Math.round((gameMatchedIds.length / (vocabCards.length * 2)) * 100);
    }
    if (activeMode === 'flashcard') return 100;

    if (activeMode === 'shadowing') {
      if (vocabCards.length === 0) return 0;
      const total = vocabCards.reduce((sum, c) => sum + (shadowingResults[c.word]?.accuracy ?? 0), 0);
      return Math.round(total / vocabCards.length);
    }

    let correct = 0;
    vocabCards.forEach((c) => {
      if ((textAnswers[cardAnswerKey(c)] || '').trim().toLowerCase() === c.word.toLowerCase()) correct++;
    });
    return Math.round((correct / vocabCards.length) * 100);
  }, [
    isRequirementWorkflow,
    isRepetitionWorkflow,
    vocabCards,
    mcAnswers,
    dictationScore,
    activeMode,
    gameMatchedIds.length,
    textAnswers,
    shadowingResults,
    cardAnswerKey,
  ]);

  const handleSubmitAll = useCallback(
    (
      overrideAnswers?: Record<string, string>,
      overrideScore?: number,
      overrideAttempts?: Record<string, number>,
      attemptHistory?: Record<string, string[]>
    ) => {
      if (hasSubmittedRef.current || isSubmitting) return;
      hasSubmittedRef.current = true;

      const isEvent =
        overrideAnswers &&
        typeof overrideAnswers === 'object' &&
        ('nativeEvent' in (overrideAnswers as Record<string, unknown>) ||
          'target' in (overrideAnswers as Record<string, unknown>));
      const currentTextAnswers = overrideAnswers && !isEvent ? overrideAnswers : textAnswers;
      const currentDictationAttempts = overrideAttempts || dictationAttempts;
      const currentDictationScore = overrideScore !== undefined ? overrideScore : dictationScore;

      const finalAnswers = vocabCards.map((c) => {
        let studentAnswer = '';
        let isCorrect = false;

        if (activeMode === 'test') {
          studentAnswer = mcAnswers[c.id] || '';
          isCorrect = studentAnswer.toLowerCase() === c.word.toLowerCase();
        } else if (isRequirementWorkflow || isRepetitionWorkflow || activeMode === 'dictation') {
          studentAnswer = (currentTextAnswers[cardAnswerKey(c)] || '').trim();
          const attemptsCount = currentDictationAttempts[cardAnswerKey(c)] || 1;
          isCorrect = attemptsCount <= 1;
        } else if (activeMode === 'game_match') {
          const isMatched = gameMatchedIds.includes(`w_${c.id}`);
          studentAnswer = isMatched ? 'Matched' : 'Unmatched';
          isCorrect = isMatched;
        } else if (activeMode === 'flashcard') {
          studentAnswer = 'Viewed';
          isCorrect = true;
        } else if (activeMode === 'synonym') {
          studentAnswer = (synonymAnswers[c.word] || '').trim();
          isCorrect = studentAnswer.toLowerCase() === c.word.toLowerCase();
        } else if (activeMode === 'shadowing') {
          const sr = shadowingResults[c.word];
          studentAnswer = sr?.recognized || '';
          isCorrect = (sr?.accuracy ?? 0) >= 80;
        } else {
          studentAnswer = (currentTextAnswers[cardAnswerKey(c)] || '').trim();
          isCorrect = studentAnswer.toLowerCase() === c.word.toLowerCase();
        }

        return {
          word: c.word,
          studentAnswer: studentAnswer || c.word,
          isCorrect,
          attempts: currentDictationAttempts[cardAnswerKey(c)] || 1,
        };
      });

      const finalScore =
        currentDictationScore !== null && currentDictationScore !== undefined
          ? currentDictationScore
          : calculateScore();

      const sessionAnswers = session?.id ? session.cards.map((card) => {
        const localCard = reviewSession ? card : vocabCards.find((item) => normalizeWord(item.word) === normalizeWord(card.word));
        const localId = localCard?.id ?? card.id;
        return {
          cardId: card.id,
          attempts: activeMode === 'test' ? [mcAnswers[localId]] : attemptHistory?.[localId] ?? [],
        };
      }) : undefined;
      const wordIdsByHero = resolveMasteryWordsForSession(peekMastery(), vocabCards, session?.cards);
      onSubmit(finalAnswers, finalScore, currentDictationScore ?? undefined, session?.id && sessionAnswers
        ? { id: session.id, answers: sessionAnswers, milestonesMs: milestones.current.length === session.cards.length ? [...milestones.current] : undefined, wordIdsByHero }
        : undefined);
    },
    [
      vocabCards,
      isRequirementWorkflow,
      isRepetitionWorkflow,
      activeMode,
      mcAnswers,
      gameMatchedIds,
      synonymAnswers,
      textAnswers,
      shadowingResults,
      dictationAttempts,
      calculateScore,
      onSubmit,
      dictationScore,
      isSubmitting,
      cardAnswerKey,
      session,
      reviewSession,
    ]
  );

  // The answers are on their way to the server: block the screen with a loading state (the report only shows once
  // the save finished) and warn before the tab closes, so leaving the page can no longer drop the submission.
  const isSavingResult = Boolean(isSubmitting) && !isSubmitted;
  useEffect(() => {
    if (!isSavingResult) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isSavingResult]);

  const autoSubmitEnabled = shouldEnableAutoSubmit({
    type: isRepetitionWorkflow ? 'repetition' : 'vocabulary',
    activeMode,
    ordered,
    isPracticeMode,
    isFinished: activeMode === 'dictation' ? dictationFinishedState.isFinished : isAllAnswered,
  });
  const isReadyForAutoSubmit = activeMode === 'dictation' ? dictationFinishedState.isFinished : isAllAnswered;

  const {
    secondsLeft,
    isActive: isAutoSubmitActive,
    cancel: cancelAutoSubmit,
    submitNow: submitAutoNow,
  } = useAutoSubmitCountdown({
    enabled: autoSubmitEnabled,
    isReady: isReadyForAutoSubmit,
    isSubmitting: Boolean(isSubmitting),
    isSubmitted,
    durationSec: 0,
    onAutoSubmit: () => {
      if (activeMode === 'dictation' && dictationFinishedState.isFinished) {
        handleSubmitAll(
          dictationFinishedState.answers,
          dictationFinishedState.score,
          dictationFinishedState.attempts,
          dictationFinishedState.attemptHistory
        );
      } else {
        handleSubmitAll();
      }
    },
  });

  const handleDictationFinishedStateChange = useCallback(
    (payload: {
      isFinished: boolean;
      score?: number;
      answers?: Record<string, string>;
      attempts?: Record<string, number>;
      attemptHistory?: Record<string, string[]>;
    }) => {
      setDictationFinishedState(payload);
    },
    []
  );

  const handleDictationFinished = (
    finishedScore: number,
    dictationAnswers: Record<string, string>,
    attempts: Record<string, number>,
    _firstAnswers: Record<string, string>,
    attemptHistory: Record<string, string[]>
  ) => {
    setDictationScore(finishedScore);
    setTextAnswers(dictationAnswers);
    if (attempts) setDictationAttempts(attempts);
    handleSubmitAll(dictationAnswers, finishedScore, attempts, attemptHistory);
  };

  useEffect(() => {
    if (result) {
      const prefilledAnswers: Record<string, string> = {};
      const prefilledMcAnswers: Record<string, string> = {};
      const prefilledAttempts: Record<string, number> = {};

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let resArray: any[] = [];
      if (Array.isArray(result)) {
        resArray = result;
      } else if (result && typeof result === 'object') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const obj = result as any;
        if (Array.isArray(obj.vocabAnswers)) {
          resArray = obj.vocabAnswers;
        } else if (obj.auto_submit || obj.isTeacherSynced || score === 100) {
          resArray = (vocabCards || []).map((c) => ({
            word: c.word,
            correctAnswer: c.word,
            studentAnswer: c.word,
            attempts: 1,
            isCorrect: true,
          }));
        } else {
          resArray = Object.keys(result)
            .filter(
              (key) =>
                key !== 'auto_submit' &&
                key !== 'isTeacherSynced' &&
                key !== 'note' &&
                key !== 'syncedAt' &&
                key !== 'vocabAnswers' &&
                key !== 'quizAnswers'
            )
            .map((key) => ({
              word: key,
              correctAnswer: key,
              studentAnswer: typeof obj[key] === 'string' ? obj[key] : String(obj[key] || ''),
              attempts: 1,
              isCorrect:
                typeof obj[key] === 'string'
                  ? obj[key].trim().toLowerCase() === key.toLowerCase()
                  : false,
            }));
        }
      }

      resArray.forEach((r) => {
        const w = r?.word || r?.correctAnswer;
        if (!w) return;
        const ansStr = typeof r.studentAnswer === 'string' ? r.studentAnswer : String(r.studentAnswer || w);
        const exactCard = r.cardId && vocabCards.find((c) => c.id === r.cardId);
        const matchingCards = exactCard ? [exactCard] : vocabCards.filter((c) => normalizeWord(c.word) === normalizeWord(w));
        matchingCards.forEach((card) => {
          const key = cardAnswerKey(card);
          prefilledAnswers[key] = r.corrected ? card.word : ansStr;
          if (r.attempts !== undefined) prefilledAttempts[key] = r.attempts;
          prefilledMcAnswers[card.id] = ansStr;
        });
      });

      setTextAnswers(prefilledAnswers);
      setMcAnswers(prefilledMcAnswers);
      setDictationAttempts(prefilledAttempts);

      if (initialMode === 'flashcard' && !isRequirementWorkflow && !isRepetitionWorkflow) {
        setActiveMode('test');
      }
    }
  }, [result, vocabCards, initialMode, isRequirementWorkflow, isRepetitionWorkflow, score, cardAnswerKey]);

  const handleShadowingResult = useCallback(
    (word: string, res: { recognized: string; accuracy: number; attempts: number }) => {
      markDraftIfNeeded();
      setShadowingResults((prev) => ({ ...prev, [word]: res }));
    },
    [markDraftIfNeeded]
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleProgressUpdate = useCallback((stats: any) => {
    setProgressStats(stats);
  }, []);

  const totalWordsCount = progressStats?.roundWords ? progressStats.roundWords.length : vocabCards.length;
  const isTrackingAvailable = progressStats && totalWordsCount > 0;
  const progressPercentage = isTrackingAvailable
    ? Math.round(((progressStats.completed + progressStats.incorrect) / totalWordsCount) * 100)
    : 0;

  // A battle just finished in this session: its finish card (grade, loot, class stats) stays as the only result view.
  const keepBattleResult = isSubmitted && activeMode === 'dictation' && !ordered && dictationFinishedState.isFinished;
  const showScoreBanner = isSubmitted && score !== undefined && !isPracticeMode && !ordered && !keepBattleResult;
  const coinsInBattleResult = activeMode === 'dictation' && dictationFinishedState.isFinished && (!isSubmitted || !ordered);
  const verdict = score !== undefined ? getScoreVerdict(score) : null;
  const showModeTabs = !hideTabs && !isRequirementWorkflow && !isRepetitionWorkflow;
  const mode = MODE_OPTIONS.find((item) => item.value === activeMode);
  const raceElapsedMs = milestones.current.length === session?.cards.length ? milestones.current.at(-1) ?? elapsedTimeMs : elapsedTimeMs;
  const primaryGhost = ordered && session?.opponents?.[0] ? session.opponents[0] : undefined;
  const ghostOpponent: VocabularySceneGhostOpponent | undefined = useMemo(() => {
    if (!ordered || !session || !primaryGhost) return undefined;
    const total = session.cards.length;
    const gp = ghostProgress(primaryGhost.milestonesMs, raceElapsedMs, total);
    return {
      studentId: primaryGhost.studentId,
      name: primaryGhost.name,
      avatar: primaryGhost.avatar,
      completed: gp.completed,
      total,
      attackSeq: gp.completed,
      isCoach: Boolean(primaryGhost.isCoach || primaryGhost.kind === 'simulated'),
    };
  }, [ordered, session, primaryGhost, raceElapsedMs]);
  const previousRun = carried?.run && session?.deckVersion === carried.deckVersion && carried.run.milestonesMs.length === session.cards.length ? carried.run : undefined;
  const renderGhostTrack = (completedQuestions: number, totalQuestions: number) => ordered && session && (
    <GhostRunnerTrack
      ghosts={session.opponents}
      completedQuestions={completedQuestions}
      totalQuestions={totalQuestions}
      elapsedTimeMs={raceElapsedMs}
      currentStudentName={currentStudentName}
      previousRun={previousRun}
    />
  );
  const wrongCards = ordered && result ? exerciseCards.filter((card) => result.some((answer) =>
    normalizeWord(answer.word) === normalizeWord(card.word) && !answer.isCorrect
  )) : [];
  const resultSeals = result?.map((answer) => answer.isCorrect ? 'broken' as const : activeMode === 'test' ? 'missed' as const : 'restored' as const);
  const canRematch = Boolean(onRetry && ordered && session && result && durationMs !== undefined);
  const wonRace = Boolean(session && result && durationMs !== undefined && getRaceRank(session.opponents, result.filter((answer) => answer.isCorrect).length, session.cards.length, durationMs) === 1);
  const quickRestartSession = useCallback(() => {
    if (!onRetry || !session?.deckVersion || !result) return;
    const own = milestones.current;
    rematchCarry = {
      assignmentId,
      deckVersion: session.deckVersion,
      mode: activeMode,
      opponents: session.opponents,
      run: own.length === session.cards.length ? {
        milestonesMs: [...own],
        durationMs: durationMs ?? own[own.length - 1],
        correctWords: result.filter((answer) => answer.isCorrect).length,
      } : undefined,
      pending: Boolean(assignmentId && enableAssignedSession && !reviewSession),
      at: Date.now(),
    };
    onRetry();
  }, [onRetry, session, result, assignmentId, activeMode, durationMs, enableAssignedSession, reviewSession]);

  useEffect(() => {
    if (!canRematch) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'r' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
      event.preventDefault();
      quickRestartSession();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canRematch, quickRestartSession]);

  const canQuickRetry = Boolean(onRetry && isSubmitted && !ordered && !enableAssignedRace);
  useEffect(() => {
    if (!canQuickRetry) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'r' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
      event.preventDefault();
      onRetry?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canQuickRetry, onRetry]);

  const raceResults = ordered && session && result && score !== undefined && durationMs !== undefined && (
    <div className="space-y-3">
      <VocabularyScene eventKey="result" completed={session.cards.length} total={session.cards.length}
        seals={resultSeals ?? []} opponentMode={ordered ? 'ghost' : 'boss'} ghostOpponent={ghostOpponent} />
      <GhostRaceResults ghosts={session.opponents} currentStudentName={currentStudentName} correctWords={result.filter((answer) => answer.isCorrect).length}
        totalQuestions={session.cards.length} elapsedTimeMs={durationMs}
        seals={resultSeals} words={result.map((answer) => answer.word)}
        ownMilestonesMs={milestones.current.length === session.cards.length ? milestones.current : undefined} />
      <div className="flex flex-wrap gap-2">
      {wonRace && <Button type="button" onClick={() => router.push('/')}><ArrowLeft className="w-4 h-4" />Về sảnh</Button>}
      {canRematch && (
        <Button type="button" variant={wonRace ? 'secondary' : 'primary'} onClick={quickRestartSession}>
          <RefreshCw className="w-4 h-4" />
          Phục thù ngay <kbd className="ml-1 rounded border border-border px-1 text-xs">R</kbd>
        </Button>
      )}
      </div>
      {wrongCards.length > 0 && (
        <Button type="button" variant="outline" aria-expanded={reviewWrong} onClick={() => setReviewWrong((current) => !current)}>
          {reviewWrong ? 'Đóng phần ôn từ sai' : 'Ôn từ sai'}
        </Button>
      )}
      {reviewWrong && <FlashcardBlock vocabCards={wrongCards} handleSpeak={handleSpeak} isSubmitted={false} />}
    </div>
  );

  function selectMode(next: ActiveMode) {
    setActiveMode(next);
    setProgressStats(null);
    onTabChange?.(next);
  }

  const renderQuestionMapButtons = (closeAfter?: () => void) => {
    if (!progressStats) return null;
    return (
      <div className="grid grid-cols-5 gap-2">
        {progressStats.roundWords.map((card, idx) => {
          const status = progressStats.statusMap[card.id] || 'pending';
          const isActive = idx === progressStats.currentIdx;

          let bgCls = 'bg-surface-elevated text-secondary-foreground border-border hover:border-border-strong';
          if (status === 'correct') {
            bgCls = 'bg-success/15 text-success border-success/40';
          } else if (status === 'incorrect') {
            bgCls = 'bg-destructive/15 text-destructive border-destructive/40';
          } else if (status === 'active' || isActive) {
            bgCls = 'bg-primary/15 text-primary border-primary';
          }

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                progressStats.onJumpToQuestion?.(idx);
                closeAfter?.();
              }}
              title={card.word}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`Từ ${idx + 1}${status === 'correct' ? ', đúng' : status === 'incorrect' ? ', sai' : ''}`}
              className={`min-h-11 flex items-center justify-center text-xs font-mono font-semibold rounded-md border transition-colors cursor-pointer ${bgCls}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    );
  };

  if (!isSubmitted && rematchPending && !session) {
    return (
      <div role="status" aria-live="polite" className="space-y-2 rounded-lg border border-border bg-rail p-4 text-sm text-secondary-foreground">
        <p className="font-semibold text-foreground">Đang triệu hồi boss tiếp theo</p>
        <p className="motion-safe:animate-pulse">Đang dựng lại đấu trường, đồng hồ chỉ chạy khi sẵn sàng…</p>
      </div>
    );
  }

  if (!isSubmitted && waitForAssignedRace) {
    return (
      <div className="space-y-3">
        {racePreview?.deckVersion ? (
          <VocabularyRacePreview preview={racePreview} starting={raceLoading} error={raceError} onStart={() => void startAssignedRace()} />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <p role={raceError ? 'alert' : 'status'} className="text-sm text-secondary-foreground">{raceError || 'Đang tải thông tin cuộc đua…'}</p>
            {raceError && <Button type="button" variant="outline" onClick={() => setPreviewRevision((revision) => revision + 1)}>Tải lại</Button>}
          </div>
        )}
        <Button type="button" variant="secondary" disabled={raceLoading} onClick={() => setSkipAssignedRace(true)}>Tiếp tục làm bài</Button>
      </div>
    );
  }

  return (
    <div
      ref={battleContainerRef}
      className={
        isBattleMode && !isSubmitted
          ? 'space-y-1.5 sm:space-y-5 w-full lg:pb-8 [@media(min-width:768px)_and_(max-height:960px)]:pb-0 max-sm:h-[var(--battle-max-h,calc(100dvh-60px))] max-sm:overflow-hidden max-sm:flex max-sm:flex-col'
          : 'space-y-5 w-full pb-32 lg:pb-8'
      }
    >
      {isSavingResult && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-live="assertive"
          aria-label="Đang nộp bài"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-3 bg-background/95 px-6 text-center backdrop-blur-sm"
        >
          <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden="true" />
          <p className="text-lg font-bold text-foreground">Đang nộp bài...</p>
          <p className="max-w-xs text-sm text-secondary-foreground">Vui lòng chờ trong giây lát, đừng thoát khỏi trang. Báo cáo kết quả sẽ hiện ngay sau khi nộp xong.</p>
        </div>
      )}
      {!coinsInBattleResult && coinSummary}

      {/* Result Score */}
      {showScoreBanner && verdict && (
        <Card
          padding="lg"
          className={
            verdict.tone === 'success'
              ? 'border-success/40 bg-success/5'
              : verdict.tone === 'warning'
                ? 'border-warning/40 bg-warning/5'
                : verdict.tone === 'danger'
                  ? 'border-destructive/40 bg-destructive/5'
                  : 'border-primary/40 bg-primary/5'
          }
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    verdict.tone === 'accent'
                      ? 'accent'
                      : verdict.tone === 'danger'
                        ? 'danger'
                        : verdict.tone
                  }
                >
                  {verdict.label}
                </Badge>
                {durationMs ? (
                  <span className="text-xs font-mono text-muted-foreground tabular-nums">
                    Thời gian {ordered ? formatRaceDuration(durationMs) : formatDurationCompact(durationMs)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-secondary-foreground">
                Hoàn thành {isPracticeOnly ? 'luyện tập từ vựng' : 'bài học'} với điểm số {score}/100.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold font-mono tabular-nums text-foreground">
                {score}
                <span className="text-base font-normal text-muted-foreground">/100</span>
              </div>
              {onRetry && (!enableAssignedRace || ordered) && (
                <Button variant="secondary" onClick={ordered ? quickRestartSession : onRetry}>
                  <RefreshCw className="w-4 h-4" />
                  {ordered ? 'Đua lại cùng bộ' : reviewSession ? 'Chọn lượt ôn mới' : 'Làm lại'}
                  {canQuickRetry && <kbd className="ml-1 rounded border border-border px-1 text-xs">R</kbd>}
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}
      {raceResults}

      {/* Mode Selection Bar */}
      {showModeTabs && (
        <div
          role="tablist"
          aria-label="Chế độ học từ vựng"
          className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-1.5 sm:grid-cols-3 xl:grid-cols-6"
          onKeyDown={(event) => {
            const index = MODE_OPTIONS.findIndex((item) => item.value === activeMode);
            const last = MODE_OPTIONS.length - 1;
            const next =
              event.key === 'ArrowRight' ? (index + 1) % MODE_OPTIONS.length
                : event.key === 'ArrowLeft' ? (index + last) % MODE_OPTIONS.length
                  : event.key === 'Home' ? 0
                    : event.key === 'End' ? last
                      : null;
            if (next === null) return;
            event.preventDefault();
            event.stopPropagation();
            selectMode(MODE_OPTIONS[next].value);
            event.currentTarget.querySelectorAll('button')[next]?.focus();
          }}
        >
          {MODE_OPTIONS.map((opt) => {
            const active = activeMode === opt.value;
            return (
              <button
                key={opt.value}
                id={`${exercisePanelId}-${opt.value}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={exercisePanelId}
                tabIndex={active ? 0 : -1}
                onClick={() => selectMode(opt.value)}
                className={`flex min-h-12 items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-center text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'border-[var(--tower-gold)] bg-[var(--tower-gold)] text-[color:var(--tower-ink)]'
                    : 'border-transparent text-[color:var(--tower-muted)] hover:border-[#f1c583]/60 hover:bg-[#262b42] hover:text-[color:var(--tower-text)]'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Sticky Mobile Status Bar */}
      {!isSubmitted && !isAuditionDictation && !ordered && isTrackingAvailable && progressStats && (
        isBattleMode ? (
          <div className="lg:hidden bg-rail border border-border rounded-lg py-1 px-2 flex items-center justify-between gap-2 shrink-0">
            <Button
              variant="secondary"
              size="icon-sm"
              className="min-h-11 min-w-11"
              onClick={() => router.push('/student/assignments')}
              aria-label="Quay lại danh sách bài tập"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            <Button variant="secondary" size="sm" className="min-h-11" onClick={() => setIsMobileMapOpen(true)}>
              <ListChecks className="h-3.5 w-3.5" />
              Sơ đồ
            </Button>
          </div>
        ) : (
          <div className="lg:hidden bg-rail border border-border rounded-lg p-3 flex items-center justify-between gap-2.5 sticky top-2 z-30">
            <Button
              variant="secondary"
              size="icon-sm"
              onClick={() => router.push('/student/assignments')}
              aria-label="Quay lại danh sách bài tập"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="font-semibold text-foreground">
                  {progressStats.completed + progressStats.incorrect}/{totalWordsCount} ({progressPercentage}%)
                </span>
                <ExerciseTimer isRunning={!isSubmitted} isPaused={isStageClearPaused} className="!p-0 !border-0 !bg-transparent text-xs" />
              </div>
              <Progress value={progressPercentage} max={100} aria-label="Tiến độ vòng từ vựng" />
            </div>

            <Button variant="secondary" size="sm" className="min-h-11" onClick={() => setIsMobileMapOpen(true)}>
              <ListChecks className="h-3.5 w-3.5" />
              Sơ đồ
            </Button>
          </div>
        )
      )}

      {/* Main Workspace */}
      <div className={`grid grid-cols-1 ${isSubmitted ? '' : 'lg:grid-cols-4'} gap-6 items-stretch lg:items-start ${isBattleMode && !isSubmitted ? 'max-sm:flex max-sm:flex-col max-sm:flex-1 max-sm:min-h-0 max-sm:gap-1.5' : ''}`}>
        {/* Desktop Sidebar */}
        {!isSubmitted && !isAuditionDictation && (
          <aside className="hidden lg:block lg:col-span-1 space-y-4">
            {isTrackingAvailable ? (
              <Card className="space-y-5 lg:sticky lg:top-6">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Tiến độ</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-foreground">
                      {progressPercentage}%
                    </p>
                  </div>
                  {!ordered && <ExerciseTimer isRunning={!isSubmitted} isPaused={isStageClearPaused} />}
                </div>

                <div className="grid grid-cols-3 gap-2 tabular-nums">
                  <div className="bg-success/10 border border-success/25 rounded-md p-2 text-center">
                    <span className="text-xs text-success block">Xong</span>
                    <span className="text-base font-bold font-mono text-foreground">{progressStats.completed}</span>
                  </div>
                  <div className="bg-destructive/10 border border-destructive/25 rounded-md p-2 text-center">
                    <span className="text-xs text-destructive block">Sai</span>
                    <span className="text-base font-bold font-mono text-foreground">{progressStats.incorrect}</span>
                  </div>
                  <div className="bg-rail border border-border rounded-md p-2 text-center">
                    <span className="text-xs text-muted-foreground block">Còn</span>
                    <span className="text-base font-bold font-mono text-foreground">{progressStats.pending}</span>
                  </div>
                </div>

                {!ordered && (isSubmitted || !isRequirementWorkflow) &&
                  (activeMode === 'dictation' || activeMode === 'test' || activeMode === 'shadowing') && (
                    <div className="space-y-2.5 pt-3 border-t border-border">
                      {isRepetitionWorkflow ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="text-muted-foreground">Tiến độ ôn tập</span>
                            <span className="font-mono font-semibold text-primary">{progressPercentage}%</span>
                          </div>
                          <Progress value={progressPercentage} max={100} tone="success" />
                          <p className="text-xs text-muted-foreground text-center tabular-nums">
                            {progressStats.completed + progressStats.incorrect}/{totalWordsCount} từ
                          </p>
                        </div>
                      ) : (
                        !ordered && <>
                          <p className="text-xs font-medium text-muted-foreground">Sơ đồ câu hỏi</p>
                          {renderQuestionMapButtons()}
                        </>
                      )}
                    </div>
                  )}

                {activeMode === 'dictation' && (
                  <div className="pt-3 border-t border-border space-y-2">
                    <label
                      htmlFor="desktop-speak-mode"
                      className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
                    >
                      <Headphones className="h-3.5 w-3.5" /> Tùy chọn nghe
                    </label>
                    <Select
                      id="desktop-speak-mode"
                      value={speakMode}
                      onChange={(e) => setSpeakMode(e.target.value as 'before' | 'after')}
                      className="h-9 text-xs"
                    >
                      <option value="after">Nghe sau khi gõ</option>
                      <option value="before">Nghe trước khi gõ</option>
                    </Select>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="space-y-4">
                <h4 className="text-xs font-medium text-muted-foreground">Chế độ đang học</h4>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-surface-elevated border border-border rounded-md text-primary">
                    {activeMode === 'flashcard' ? (
                      <Layers className="w-4 h-4" />
                    ) : activeMode === 'synonym' ? (
                      <BookOpen className="w-4 h-4" />
                    ) : activeMode === 'game_match' ? (
                      <LayoutGrid className="w-4 h-4" />
                    ) : activeMode === 'shadowing' ? (
                      <Mic className="w-4 h-4 text-success" />
                    ) : (
                      <HelpCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {MODE_OPTIONS.find((m) => m.value === activeMode)?.label || 'Từ vựng'}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">{totalWordsCount} từ vựng</p>
                  </div>
                </div>
              </Card>
            )}
          </aside>
        )}

        {/* Main Exercise Area */}
          <div
            id={exercisePanelId}
            role={showModeTabs ? 'tabpanel' : undefined}
            aria-labelledby={showModeTabs ? `${exercisePanelId}-${activeMode}` : undefined}
            className={`${isSubmitted || isAuditionDictation ? 'lg:col-span-4' : 'lg:col-span-3'} w-full order-first min-w-0 space-y-4 lg:order-last ${isBattleMode && !isSubmitted ? 'max-sm:flex-1 max-sm:min-h-0 max-sm:overflow-y-auto max-sm:space-y-2' : ''}`}
          >
            {!isSubmitted && mode && !isBattleMode && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-rail p-3">
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-strong bg-surface-elevated text-primary">
                  {mode.icon}
                </span>
                <h2 className="min-w-0 flex-1 text-base font-bold text-foreground">{mode.room}</h2>
                {(isRequirementWorkflow || isRepetitionWorkflow) && (
                  <span className="rounded border border-border bg-surface px-2 py-1 text-xs font-semibold text-secondary-foreground">
                    {isRepetitionWorkflow ? 'Ôn lặp lại' : 'Luyện theo bài giao'}
                  </span>
                )}
              </div>
            )}
          <div className="w-full" onPointerDownCapture={freezeAssignedSession} onKeyDownCapture={freezeAssignedSession}>
            {isSubmitted && activeMode === 'test' && !hideStudentAnswer ? (
              <TestBlock vocabCards={vocabCards} answers={mcAnswers} onAnswerChange={handleMcAnswerChange} isSubmitted />
            ) : isSubmitted && !keepBattleResult ? (
              <DictationBlock
                vocabCards={vocabCards}
                answers={textAnswers}
                attemptsRecord={dictationAttempts}
                useCardIds={useCardIds}
                onAnswerChange={handleTextAnswerChange}
                handleSpeak={handleSpeak}
                isSubmitted={isSubmitted}
                isRequirementWorkflow={isRequirementWorkflow}
                onFinishDictation={handleDictationFinished}
                onProgressUpdate={handleProgressUpdate}
                allSubmissions={allSubmissions}
                speakMode={speakMode}
              />
            ) : (
              <>
                {activeMode === 'flashcard' && (
                  <FlashcardBlock vocabCards={vocabCards} handleSpeak={handleSpeak} isSubmitted={false} />
                )}

                {activeMode === 'synonym' && (
                  <SynonymBlock
                    vocabCards={vocabCards}
                    answers={synonymAnswers}
                    onAnswerChange={handleSynonymAnswerChange}
                    handleSpeak={handleSpeak}
                    isSubmitted={false}
                  />
                )}

                {activeMode === 'dictation' && (
                  <DictationBlock
                    vocabCards={exerciseCards}
                    ordered={ordered}
                    onWordComplete={finishWord}
                    onWordShown={() => releaseClock('answer')}
                    answers={textAnswers}
                    attemptsRecord={dictationAttempts}
                    useCardIds={useCardIds}
                    renderGhostTrack={renderGhostTrack}
                    onAnswerChange={handleTextAnswerChange}
                    handleSpeak={handleSpeak}
                    isSubmitted={isSubmitted}
                    isSubmitting={isSubmitting}
                    isRequirementWorkflow={isRequirementWorkflow}
                    isRepetitionWorkflow={isRepetitionWorkflow}
                    hudStats={progressStats}
                    isTimerPaused={isStageClearPaused}
                    onSpeakModeChange={setSpeakMode}
                    onBackToAssignments={() => router.push('/student/assignments')}
                    onFinishDictation={handleDictationFinished}
                    onFinishedStateChange={handleDictationFinishedStateChange}
                    coinSummary={coinSummary}
                    onProgressUpdate={handleProgressUpdate}
                    allSubmissions={allSubmissions}
                    speakMode={speakMode}
                    onTriggerStageClear={ordered ? undefined : pauseBattleFor}
                    opponentMode={ordered ? 'ghost' : 'boss'}
                    ghostOpponent={ghostOpponent}
                    autoSubmitBanner={
                      <AutoSubmitCountdownBanner
                        secondsLeft={secondsLeft}
                        isActive={isAutoSubmitActive}
                        isSubmitting={isSubmitting}
                        onSubmitNow={submitAutoNow}
                        onCancel={cancelAutoSubmit}
                      />
                    }
                  />
                )}

                {activeMode === 'test' && (
                  <TestBlock
                    vocabCards={exerciseCards}
                    ordered={ordered}
                    onWordComplete={finishWord}
                    answers={mcAnswers}
                    renderGhostTrack={renderGhostTrack}
                    onFinish={handleSubmitAll}
                    onAnswerChange={handleMcAnswerChange}
                    isSubmitted={isSubmitted}
                    onProgressUpdate={handleProgressUpdate}
                    allSubmissions={allSubmissions}
                    onTriggerStageClear={ordered ? undefined : pauseBattleFor}
                    opponentMode={ordered ? 'ghost' : 'boss'}
                    ghostOpponent={ghostOpponent}
                  />
                )}

                {activeMode === 'game_match' && (
                  <MatchGameBlock
                    vocabCards={vocabCards}
                    gameMatchedIds={gameMatchedIds}
                    setGameMatchedIds={setGameMatchedIds}
                    handleSpeak={handleSpeak}
                    isSubmitted={false}
                  />
                )}

                {activeMode === 'shadowing' && (
                  <ShadowingBlock
                    vocabCards={vocabCards}
                    handleSpeak={handleSpeak}
                    isSubmitted={false}
                    onShadowingResult={handleShadowingResult}
                    onProgressUpdate={handleProgressUpdate}
                  />
                )}
              </>
            )}
          </div>

          {ordered && isSubmitting && <p role="status" className="text-sm text-secondary-foreground">Đang lưu lượt đua…</p>}

          {!isSubmitted && !ordered && activeMode !== 'dictation' && (
            <AutoSubmitCountdownBanner
              secondsLeft={secondsLeft}
              isActive={isAutoSubmitActive}
              isSubmitting={isSubmitting}
              onSubmitNow={submitAutoNow}
              onCancel={cancelAutoSubmit}
            />
          )}

          {!isSubmitted && !ordered && activeMode !== 'dictation' &&
            ((!isRequirementWorkflow && !isRepetitionWorkflow) || activeMode === 'test') && (
              <div className="pt-4 border-t border-border space-y-3 max-w-3xl mx-auto w-full hidden lg:block">
                <div className="flex justify-between items-center text-xs text-muted-foreground tabular-nums">
                  <span>
                    {activeMode === 'test'
                      ? `Đã trả lời: ${Object.keys(mcAnswers).length} / ${vocabCards.length}`
                      : activeMode === 'shadowing'
                        ? `Đã nói: ${Object.keys(shadowingResults).length} / ${vocabCards.length}`
                        : `Đã điền: ${vocabCards.filter((c) => (textAnswers[cardAnswerKey(c)] || '').trim()).length} / ${vocabCards.length}`}
                  </span>
                  <span className={calculateScore() >= 80 ? 'text-success font-semibold' : 'text-foreground'}>
                    {isRequirementWorkflow
                      ? `Dự kiến: ${calculateScore()}% (Nghe: ${dictationScore ?? 0}đ)`
                      : `Dự kiến: ${calculateScore()}%`}
                  </span>
                </div>
                {isAllAnswered && (
                  <Button
                    size="lg"
                    onClick={() => handleSubmitAll()}
                    disabled={isSubmitting}
                    loading={isSubmitting}
                    className="w-full"
                  >
                    <Send className="h-4 w-4" />
                    {isSubmitting
                      ? 'Đang chấm...'
                      : isAutoSubmitActive && secondsLeft !== null
                        ? `Hoàn thành & Lưu điểm (tự nộp sau ${secondsLeft}s)`
                        : isPracticeOnly
                          ? 'Hoàn thành luyện tập'
                          : 'Hoàn thành & Lưu điểm'}
                  </Button>
                )}
              </div>
            )}
        </div>
      </div>

      {/* Mobile Question Map Dialog */}
      {!isSubmitted && isTrackingAvailable && progressStats && (
        <Dialog
          open={isMobileMapOpen}
          onClose={() => setIsMobileMapOpen(false)}
          title="Sơ đồ câu hỏi từ vựng"
          description={`Đã hoàn thành ${progressStats.completed + progressStats.incorrect}/${totalWordsCount} (${progressPercentage}%)`}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              <div className="bg-success/10 border border-success/25 rounded-md p-2 text-center">
                <span className="text-xs text-success block">Xong</span>
                <span className="text-base font-bold font-mono text-foreground">{progressStats.completed}</span>
              </div>
              <div className="bg-destructive/10 border border-destructive/25 rounded-md p-2 text-center">
                <span className="text-xs text-destructive block">Sai</span>
                <span className="text-base font-bold font-mono text-foreground">{progressStats.incorrect}</span>
              </div>
              <div className="bg-rail border border-border rounded-md p-2 text-center">
                <span className="text-xs text-muted-foreground block">Còn</span>
                <span className="text-base font-bold font-mono text-foreground">{progressStats.pending}</span>
              </div>
            </div>

            {!ordered && (isSubmitted || !isRequirementWorkflow) &&
              (activeMode === 'dictation' || activeMode === 'test' || activeMode === 'shadowing') && (
                <div className="space-y-2 pt-3 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground">Danh sách câu</p>
                  {renderQuestionMapButtons(() => setIsMobileMapOpen(false))}
                </div>
              )}

            {activeMode === 'dictation' && (
              <div className="pt-3 border-t border-border space-y-2">
                <label
                  htmlFor="mobile-speak-mode"
                  className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
                >
                  <Headphones className="h-3.5 w-3.5" /> Tùy chọn nghe
                </label>
                <Select
                  id="mobile-speak-mode"
                  value={speakMode}
                  onChange={(e) => setSpeakMode(e.target.value as 'before' | 'after')}
                  className="h-9 text-xs"
                >
                  <option value="after">Nghe sau khi gõ</option>
                  <option value="before">Nghe trước khi gõ</option>
                </Select>
              </div>
            )}
          </div>
        </Dialog>
      )}

      {/* Sticky Mobile Submit Bar */}
      {!isSubmitted && !ordered && activeMode !== 'dictation' &&
        ((!isRequirementWorkflow && !isRepetitionWorkflow) ||
          (isRequirementWorkflow && activeMode === 'test')) && (
          <div
            className={
              activeMode === 'test'
                ? 'shrink-0 border-t border-border bg-rail px-3 py-1.5 rounded-md lg:hidden'
                : 'fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-rail border-t border-border px-4 py-3'
            }
          >
            <div className={`flex items-center justify-between text-xs tabular-nums ${isAllAnswered ? (activeMode === 'test' ? 'mb-1.5' : 'mb-2') : ''}`}>
              <span className="text-muted-foreground">
                {activeMode === 'test'
                  ? `${Object.keys(mcAnswers).length}/${vocabCards.length} câu`
                  : `${vocabCards.filter((c) => (textAnswers[cardAnswerKey(c)] || '').trim()).length}/${vocabCards.length} từ`}
              </span>
              <span className={calculateScore() >= 80 ? 'text-success font-semibold' : 'text-muted-foreground'}>
                {isRepetitionWorkflow ? `Nghe: ${calculateScore()}%` : `Dự kiến: ${calculateScore()}%`}
              </span>
            </div>
            {isAllAnswered && (
              <Button
                size="lg"
                onClick={() => handleSubmitAll()}
                disabled={isSubmitting}
                loading={isSubmitting}
                className="w-full min-h-11"
              >
                <Send className="h-4 w-4" />
                {isSubmitting
                  ? 'Đang chấm...'
                  : isAutoSubmitActive && secondsLeft !== null
                    ? `Nộp bài (${secondsLeft}s)`
                    : isPracticeOnly
                      ? 'Hoàn thành'
                      : 'Hoàn thành & Lưu điểm'}
              </Button>
            )}
          </div>
        )}

      {gamificationStats && (
        <VocabLeaderboardModal
          isOpen={isLeaderboardOpen}
          onClose={() => setIsLeaderboardOpen(false)}
          leaderboard={gamificationStats.leaderboard}
          currentStudentName={currentStudentName}
        />
      )}
    </div>
  );
}
