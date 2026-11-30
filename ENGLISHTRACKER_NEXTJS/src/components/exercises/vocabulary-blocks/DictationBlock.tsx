import { useState, useEffect, useRef, useMemo, useCallback, type ReactNode } from 'react';
import { VocabCard, Submission, getStudentAvatar, getStudentColors, getCalculatedStage } from '@/lib/local-store';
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
import { TowerAudioMeter } from '@/components/exercises/TowerAudioMeter';
import VocabularyScene, { type VocabularyScenePhase } from './VocabularyScene';
import { spellingDiff } from './spelling-diff';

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
  renderGhostTrack,
  renderGhostResults,
  onProgressUpdate,
  allSubmissions,
  speakMode = 'after',
  hideStudentAnswer = false,
}: DictationBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const answerKey = useCallback((card: VocabCard) => useCardIds ? card.id : card.word, [useCardIds]);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [sceneEvent, setSceneEvent] = useState<{ phase: VocabularyScenePhase; wordEvent: string }>();
  const [listening, setListening] = useState<string>();
  const attemptHistory = useRef<Record<string, string[]>>(Object.create(null));
  const completedWords = useRef(new Set<string>());
  const playback = useRef(0);
  const playbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const correctionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checking = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const hasSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const resize = () => {
      setKeyboardOpen(
        viewport.scale === 1 &&
        window.innerHeight - viewport.height > 120 &&
        document.activeElement === inputRef.current
      );
    };
    viewport.addEventListener('resize', resize);
    return () => viewport.removeEventListener('resize', resize);
  }, []);

  const [streakCount, setStreakCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [inlineDiff, setInlineDiff] = useState<{
    phase: 'red-strikethrough' | 'yellow-correction';
    tokens: { studentChar: string; targetChar: string; isMatch: boolean }[];
  } | null>(null);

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

  useEffect(() => {
    const viewport = window.visualViewport;
    const controls = controlsRef.current;
    if (!keyboardOpen || !viewport || !controls) return;

    const bounds = controls.getBoundingClientRect();
    const top = viewport.offsetTop;
    const bottom = top + viewport.height;
    if (bounds.top < top || bounds.bottom > bottom) {
      const target = bounds.height <= viewport.height ? controls : inputRef.current;
      target?.scrollIntoView({ block: 'center' });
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

    const shuffled = isSubmitted ? [...vocabCards] : [...vocabCards].sort(() => Math.random() - 0.5);
    setRoundWords(shuffled);
    setCurrentIdx(0);
    setCurrentRound(1);
    setRoundCorrectWords({});
    setAttempts({});
    attemptHistory.current = Object.create(null);
    completedWords.current.clear();
    checking.current = false;
    setInlineDiff(null);
    setSceneEvent(undefined);
    setIsFinished(false);
    setShowEndScreen(false);
    setCalculatedScore(0);
    setWrongTimerActive(false);
    setHasCorrectedLocally({});
    setIsWordWrongFirstTime({});
    setIsWordWrongInCurrentRound({});
    hasSubmittedRef.current = false;
    isInitialMount.current = true;
  }, [vocabCards, isSubmitted]);

  useEffect(() => {
    const handleJump = (e: Event) => {
      if (checking.current || showEndScreen || isFinished) return;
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

  const playWord = useCallback((card: VocabCard, event: string, onEnd?: () => void) => {
    const request = ++playback.current;
    if (playbackTimer.current) clearTimeout(playbackTimer.current);
    setListening(event);
    const finish = () => {
      if (request !== playback.current) return;
      playback.current++;
      if (playbackTimer.current) clearTimeout(playbackTimer.current);
      setListening(undefined);
      onEnd?.();
    };
    // Some browsers never send a speech end or error event.
    playbackTimer.current = setTimeout(finish, Math.max(6000, card.word.length * 170));
    handleSpeak(card.word, 1, card.audioUrl, finish);
  }, [handleSpeak]);

  useEffect(() => {
    setListening(undefined);
    return () => {
      playback.current++;
      if (playbackTimer.current) clearTimeout(playbackTimer.current);
      if (correctionTimer.current) clearTimeout(correctionTimer.current);
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      checking.current = false;
      audioManager.stop();
    };
  }, [wordEvent, isSubmitted]);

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

  const handleFinishAndProceed = () => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const finalAnswers: Record<string, string> = {};
    vocabCards.forEach((c) => {
      finalAnswers[answerKey(c)] = c.word;
    });

    const history = Object.fromEntries(Object.entries(attemptHistory.current).map(([key, values]) => [key, [...values]]));
    const firstAnswers = Object.fromEntries(Object.entries(history).map(([key, values]) => [key, values[0]]));
    onFinishDictation?.(calculatedScore, finalAnswers, attempts, firstAnswers, history);
  };

  const handleSkipWrongDiff = () => {
    if (!currentCard || !checking.current) return;
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    if (correctionTimer.current) clearTimeout(correctionTimer.current);
    checking.current = false;
    setWrongTimerActive(false);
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
        if (isFinished) {
          e.preventDefault();
          handleFinishAndProceed();
          return;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrongTimerActive, showEndScreen, wrongCountInRound, isFinished, currentCard, currentIdx, roundWords.length, isSubmitted]);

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
    if (!currentCard || checking.current || hasCorrectedLocally[currentKey]) return;
    const word = currentCard.word;
    const studentAnswer = (answers[currentKey] || '').trim();
    if (!studentAnswer) return;

    checking.current = true;
    const history = attemptHistory.current[currentKey] ??= [];
    history.push(studentAnswer);
    setAttempts((previous) => ({ ...previous, [currentKey]: history.length }));

    if (studentAnswer.toLowerCase() === word.toLowerCase()) {
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: !isWordWrongInCurrentRound[currentKey] }));
      setStreakCount(streakCount + 1);
      setHasCorrectedLocally((previous) => ({ ...previous, [currentKey]: true }));
      completedWords.current.add(word.trim().toLowerCase());
      setSceneEvent({ wordEvent, phase: history.length === 1 ? 'first-correct' : 'corrected' });
      const startedAt = performance.now();
      playWord(currentCard, wordEvent, () => {
        if (streakCount >= 1) audioManager.playCombo();
        else audioManager.playSuccess();
        advanceTimer.current = setTimeout(() => {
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
        }, Math.max(300, 850 - (performance.now() - startedAt)));
      });
    } else {
      setStreakCount(0);
      if (listening !== wordEvent) audioManager.playError();
      setSceneEvent({ wordEvent, phase: 'wrong' });
      setInlineDiff({ phase: 'red-strikethrough', tokens: spellingDiff(studentAnswer, word) });
      setIsWordWrongInCurrentRound((previous) => ({ ...previous, [currentKey]: true }));
      setIsWordWrongFirstTime((previous) => ({ ...previous, [currentKey]: true }));
      setRoundCorrectWords((previous) => ({ ...previous, [currentKey]: false }));
      setWrongTimerActive(true);

      correctionTimer.current = setTimeout(() => {
        setInlineDiff((previous) => previous ? { ...previous, phase: 'yellow-correction' } : null);
      }, 550);
      wrongTimerRef.current = setTimeout(handleSkipWrongDiff, history.length <= 2 ? 2500 : 3500);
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
    }
  }, [isSubmitted, showEndScreen, wrongCountInRound, isFinished, vocabCards, attempts, answerKey]);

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

  // Finished Screen
  if (!isSubmitted && isFinished) {
    const N = vocabCards.length;
    let totalAttempts = 0;
    vocabCards.forEach((c) => {
      totalAttempts += attempts[answerKey(c)] || 1;
    });
    const reviewCards = vocabCards.filter((card) => (attempts[answerKey(card)] || 0) > 1);
    return (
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
        <Button variant="success" size="lg" onClick={handleFinishAndProceed} className="w-full h-auto py-3 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-semibold">
            Hoàn thành &amp; Lưu điểm <CheckCircle2 className="w-4 h-4" />
          </span>
        </Button>
      </Card>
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
    <div className="mx-auto w-full max-w-4xl space-y-3">
      <VocabularyScene
        eventKey={[wordEvent, attempts[currentKey] || 0].join(':')}
        phase={phase}
        completed={completedWords.current.size}
        total={totalWords}
        keyboardOpen={keyboardOpen}
      >
        {renderGhostTrack?.(completedWords.current.size, totalWords)}
      </VocabularyScene>
      {/* Exercise Workspace Card */}
      <div
        className="relative flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-3 text-center sm:p-5"
      >
        {/* Header badges and hint button */}
        <div className="flex items-center justify-between w-full gap-2 flex-wrap">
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
                onClick={() => setShowHint((prev) => !prev)}
              >
                <Lightbulb className="w-3.5 h-3.5 text-warning" />
                Gợi ý
              </Button>
            )}
          </div>
        </div>

        {/* Middle Section */}
        <div className="flex w-full max-w-2xl flex-col items-stretch gap-4">
          <div ref={controlsRef} className="space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-3 text-[color:var(--tower-text)] sm:justify-start">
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
              <div className="hidden sm:block"><TowerAudioMeter active={isPlaying} /></div>
            </div>

            <div className="w-full max-w-2xl space-y-2.5">
              <form className="flex flex-wrap gap-2" onSubmit={(event) => {
                event.preventDefault();
                if (wrongTimerActive) handleSkipWrongDiff();
                else handleCheckSpelling();
              }}>
                <Input
                  ref={inputRef}
                  className="h-11 min-w-0 flex-1 text-base font-semibold"
                  value={answers[currentKey] || ''}
                  onChange={(event) => {
                    if (correctFeedback) return;
                    if (wrongTimerActive) handleSkipWrongDiff();
                    setSceneEvent({ wordEvent, phase: 'typing' });
                    onAnswerChange(currentKey, event.target.value);
                  }}
                  onBlur={() => setKeyboardOpen(false)}
                  maxLength={Math.max(300, currentCard.word.length)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  placeholder="Gõ từ hoặc cụm từ"
                  aria-label="Nhập từ vựng tiếng Anh"
                />
                <Button
                  type="submit"
                  className="min-h-11"
                  onPointerDown={(event) => {
                    if (document.activeElement === inputRef.current) event.preventDefault();
                  }}
                  disabled={correctFeedback || (!wrongTimerActive && !(answers[currentKey] || '').trim())}
                >
                  {wrongTimerActive ? 'Gõ lại ngay' : 'Kiểm tra'}
                </Button>
              </form>

              <div aria-live="polite" aria-atomic="true" className="min-h-5 text-sm font-semibold">
                {correctFeedback && <p className="text-success">{phase === 'first-correct' ? 'Đúng ngay lần đầu' : 'Đã sửa đúng'}</p>}
                {wrongTimerActive && <p className="text-destructive">Chưa chính xác. So sánh chính tả rồi thử lại.</p>}
                {phase === 'review' && <p>Vòng ôn lại · {roundWords.length} từ</p>}
              </div>

              {inlineDiff && (
                <div className={`flex flex-wrap justify-center gap-x-0.5 rounded-md border border-border bg-rail p-2 font-mono font-bold [white-space:pre-wrap] ${keyboardOpen ? 'max-h-20 overflow-y-auto' : ''}`}>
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
              )}

              {wrongTimerActive && (showHint || (attempts[currentKey] || 0) >= 3) && (
                <div className="rounded-md border border-warning/30 bg-warning/10 p-2 text-sm">
                  {renderTieredHint(currentCard.word, answers[currentKey] || '', attempts[currentKey] || 1)}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5 text-left sm:text-center">
            {showHint && !isSubmitted && (
              <div className="w-full p-2.5 rounded-md bg-warning/10 border border-warning/30 text-xs text-center text-secondary-foreground">
                <span className="font-semibold text-warning mr-1">Gợi ý ngữ âm:</span>
                <span className="font-mono text-sm text-foreground">
                  {currentCard.phonetic || getLocalIPA(currentCard.word) || currentCard.word.replace(/[aeiou]/gi, '_')}
                </span>
              </div>
            )}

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

              <div className="px-4 py-3.5 text-center">
                <p className="text-xs text-muted-foreground mb-1">Nghĩa tiếng Việt</p>
                <p className="text-lg sm:text-2xl font-bold text-foreground leading-snug">
                  {currentCard.meaning}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {!isSubmitted && (
        <div className="flex justify-center">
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
