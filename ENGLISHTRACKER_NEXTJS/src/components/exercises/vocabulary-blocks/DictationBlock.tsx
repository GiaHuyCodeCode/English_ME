import { useState, useEffect, useRef, useMemo } from 'react';
import { VocabCard, Submission, getStudentAvatar, getStudentColors, getCalculatedStage } from '@/lib/local-store';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Headphones,
  Flame,
  Lightbulb,
  BookOpen,
  Link2,
} from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { getLocalIPA } from '@/lib/ipa-dictionary';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface DictationBlockProps {
  vocabCards: VocabCard[];
  answers: Record<string, string>;
  attemptsRecord?: Record<string, number>;
  onAnswerChange: (word: string, val: string) => void;
  handleSpeak: (text: string, rate?: number, audioUrl?: string) => void;
  isSubmitted: boolean;
  isRequirementWorkflow?: boolean;
  onFinishDictation?: (score: number, answers: Record<string, string>, attempts?: Record<string, number>) => void;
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
  isRequirementWorkflow = false,
  onFinishDictation,
  onProgressUpdate,
  allSubmissions,
  speakMode = 'after',
  hideStudentAnswer = false,
}: DictationBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [feedback, setFeedback] = useState<Record<string, { isCorrect: boolean; show: boolean }>>({});
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hasSubmittedRef = useRef<boolean>(false);

  const scrollCardIntoView = () => {
    if (!inputRef.current) return;

    const triggerScroll = () => {
      if (!inputRef.current) return;
      const vv = typeof window !== 'undefined' ? window.visualViewport : null;
      const rect = inputRef.current.getBoundingClientRect();
      const vh = vv ? vv.height : window.innerHeight || document.documentElement.clientHeight;
      const cardRect = cardRef.current?.getBoundingClientRect();

      const topBoundary = 75;
      const bottomBoundary = vh - 15;

      if (rect.top >= topBoundary && rect.bottom <= bottomBoundary) {
        return;
      }

      if (cardRect && cardRect.top < topBoundary) {
        cardRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      } else {
        inputRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };

    triggerScroll();
    setTimeout(triggerScroll, 300);
  };

  const [streakCount, setStreakCount] = useState(0);
  const [highestStreak, setHighestStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [floatingXpList, setFloatingXpList] = useState<{ id: number; text: string }[]>([]);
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
  const [showWrongFeedback, setShowWrongFeedback] = useState(false);
  const [wrongTimerActive, setWrongTimerActive] = useState(false);

  const [hasCorrectedLocally, setHasCorrectedLocally] = useState<Record<string, boolean>>({});
  const [isWordWrongFirstTime, setIsWordWrongFirstTime] = useState<Record<string, boolean>>({});
  const [isWordWrongInCurrentRound, setIsWordWrongInCurrentRound] = useState<Record<string, boolean>>({});
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialMount = useRef(true);
  const prevVocabCardsRef = useRef<VocabCard[]>([]);

  const wrongCountInRound = roundWords.filter((w) => !roundCorrectWords[w.word]).length;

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
        myAnswer: (answers[c.word] || '').trim(),
        isCorrect: (answers[c.word] || '').trim().toLowerCase() === c.word.toLowerCase(),
        myErrors: Math.max(0, (attemptsRecord?.[c.word] || 1) - 1),
        classErrors: errorCounts[c.word] ?? 0,
      }))
      .sort((a, b) => b.classErrors - a.classErrors || a.word.localeCompare(b.word));
  }, [isSubmitted, allSubmissions, vocabCards, answers, attemptsRecord]);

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
    setIsFinished(false);
    setShowEndScreen(false);
    setCalculatedScore(0);
    setFeedback({});
    setShowWrongFeedback(false);
    setWrongTimerActive(false);
    setHasCorrectedLocally({});
    setIsWordWrongFirstTime({});
    setIsWordWrongInCurrentRound({});
    hasSubmittedRef.current = false;
    isInitialMount.current = true;
  }, [vocabCards, isSubmitted]);

  useEffect(() => {
    const handleJump = (e: Event) => {
      const customEvent = e as CustomEvent;
      const targetIdx = customEvent.detail?.index;
      if (typeof targetIdx === 'number' && targetIdx >= 0 && targetIdx < vocabCards.length) {
        const targetWord = vocabCards[targetIdx];
        const matchIdx = roundWords.findIndex((w) => w.id === targetWord?.id);
        if (matchIdx !== -1) {
          setCurrentIdx(matchIdx);
        }
      }
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, roundWords]);

  const currentCard = roundWords[currentIdx];

  useEffect(() => {
    if (!onProgressUpdate || roundWords.length === 0) return;

    let completed = 0;
    let incorrect = 0;
    let pending = 0;
    const statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'> = {};

    roundWords.forEach((card) => {
      const word = card.word;
      let isCorrect = false;
      let isWrong = false;

      if (isSubmitted) {
        const studentAns = (answers[word] || '').trim();
        isCorrect = studentAns.toLowerCase() === word.toLowerCase();
        isWrong = !isCorrect;
      } else {
        const hasCompleted = !!(roundCorrectWords[word] || hasCorrectedLocally[word]);
        const hasWrongAttempt = !!isWordWrongFirstTime[word];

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
        if (isSubmitted || (!wrongTimerActive && !isFinished)) {
          if (idx >= 0 && idx < roundWords.length) {
            setCurrentIdx(idx);
          }
        }
      },
    });
  }, [
    vocabCards,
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
    if (!currentCard || isSubmitted || isFinished || wrongTimerActive) return;
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (speakMode === 'before') {
      const timer = setTimeout(() => handleSpeak(currentCard.word, 1.0, currentCard.audioUrl), 300);
      return () => clearTimeout(timer);
    }
  }, [currentIdx, currentCard, isSubmitted, isFinished, handleSpeak, wrongTimerActive, speakMode]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || wrongTimerActive) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [currentIdx, isSubmitted, isFinished, wrongTimerActive, currentCard]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || speakMode !== 'before') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCard, isSubmitted, isFinished, handleSpeak, speakMode]);

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      audioManager.stop();
    };
  }, []);

  const handleFinishAndProceed = () => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const finalAnswers: Record<string, string> = {};
    vocabCards.forEach((c) => {
      finalAnswers[c.word] = c.word;
    });

    onFinishDictation?.(calculatedScore, finalAnswers, attempts);
  };

  useEffect(() => {
    if (!isFinished || isSubmitted || hasSubmittedRef.current) return;
    setCountdown(5);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinishAndProceed();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinished, isSubmitted]);

  const handleSkipWrongDiff = () => {
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    setShowWrongFeedback(false);
    setWrongTimerActive(false);
    setInlineDiff(null);
    if (currentCard) {
      onAnswerChange(currentCard.word, '');
    }
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
        if (cardRef.current) scrollCardIntoView();
      }
    }, 50);
  };

  const handleGoToNext = () => {
    setShowHint(false);
    if (currentIdx < roundWords.length - 1) {
      const nextWord = roundWords[currentIdx + 1]?.word;
      if (nextWord) {
        onAnswerChange(nextWord, '');
      }
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const startNextRound = () => {
    const nextRoundWords = roundWords.filter((w) => !roundCorrectWords[w.word]);

    nextRoundWords.forEach((w) => {
      onAnswerChange(w.word, '');
    });

    setRoundWords(nextRoundWords);
    setCurrentIdx(0);
    setCurrentRound((prev) => prev + 1);
    setRoundCorrectWords({});
    setIsWordWrongInCurrentRound({});
    setFeedback({});
    setShowEndScreen(false);
    setShowWrongFeedback(false);
    setWrongTimerActive(false);
    setInlineDiff(null);
    setHasCorrectedLocally({});
  };

  useEffect(() => {
    if (isSubmitted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (wrongTimerActive || inlineDiff) {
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
  }, [wrongTimerActive, inlineDiff, showEndScreen, wrongCountInRound, isFinished, currentCard, currentIdx, roundWords.length, isSubmitted]);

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
    if (!currentCard || wrongTimerActive) return;

    const word = currentCard.word;
    const studentAnswer = (answers[word] || '').trim();
    const isCorrect = studentAnswer.toLowerCase() === word.toLowerCase();

    setAttempts((prev) => ({
      ...prev,
      [word]: (prev[word] || 0) + 1,
    }));

    const hasBeenWrongInThisRound = isWordWrongInCurrentRound[word];

    if (isCorrect) {
      if (!hasBeenWrongInThisRound) {
        setRoundCorrectWords((prev) => ({ ...prev, [word]: true }));
      } else {
        setRoundCorrectWords((prev) => ({ ...prev, [word]: false }));
      }

      const newStreak = streakCount + 1;
      setStreakCount(newStreak);
      if (newStreak > highestStreak) setHighestStreak(newStreak);

      const xpText =
        newStreak >= 20
          ? `+100 XP · Chuỗi ${newStreak}`
          : newStreak >= 10
            ? `+50 XP · Chuỗi ${newStreak}`
            : newStreak >= 5
              ? `+25 XP · Chuỗi ${newStreak}`
              : `+10 XP`;

      const xpId = Date.now();
      setFloatingXpList((prev) => [...prev, { id: xpId, text: xpText }]);
      setTimeout(() => {
        setFloatingXpList((prev) => prev.filter((x) => x.id !== xpId));
      }, 1200);

      if (newStreak >= 2) audioManager.playCombo();
      else audioManager.playSuccess();

      setHasCorrectedLocally((prev) => ({ ...prev, [word]: true }));
      setFeedback((prev) => ({
        ...prev,
        [word]: { isCorrect: true, show: true },
      }));

      const correctTokens = word.split('').map((char) => ({ studentChar: char, targetChar: char, isMatch: true }));
      setInlineDiff({ phase: 'yellow-correction', tokens: correctTokens });

      handleSpeak(word, 1.0, currentCard.audioUrl);

      const speakDuration = Math.max(1200, word.length * 170);

      setTimeout(() => {
        setInlineDiff(null);
        onAnswerChange(word, '');
        if (currentIdx === roundWords.length - 1) {
          setShowEndScreen(true);
        } else {
          handleGoToNext();
        }
      }, speakDuration);
    } else {
      setStreakCount(0);
      audioManager.playError();
      setShake(true);
      setTimeout(() => setShake(false), 300);

      const currentAttempts = attempts[word] || 0;
      const maxLen = Math.max(studentAnswer.length, word.length);
      const tokens: { studentChar: string; targetChar: string; isMatch: boolean }[] = [];

      for (let i = 0; i < maxLen; i++) {
        const sChar = studentAnswer[i] || '';
        const tChar = word[i] || '';
        const isMatch = sChar.length > 0 && tChar.length > 0 && sChar.toLowerCase() === tChar.toLowerCase();
        tokens.push({ studentChar: sChar, targetChar: tChar, isMatch });
      }

      setInlineDiff({ phase: 'red-strikethrough', tokens });
      setIsWordWrongInCurrentRound((prev) => ({ ...prev, [word]: true }));
      setIsWordWrongFirstTime((prev) => ({ ...prev, [word]: true }));
      setRoundCorrectWords((prev) => ({ ...prev, [word]: false }));
      setWrongTimerActive(true);

      setTimeout(() => {
        setInlineDiff((prev) => (prev ? { ...prev, phase: 'yellow-correction' } : null));
      }, 600);

      const delayDuration = currentAttempts <= 1 ? 2500 : 3500;
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => {
        handleSkipWrongDiff();
      }, delayDuration);
    }
  };

  useEffect(() => {
    if (!isSubmitted && showEndScreen && wrongCountInRound === 0 && !isFinished) {
      const N = vocabCards.length;
      let totalAttempts = 0;
      vocabCards.forEach((c) => {
        totalAttempts += attempts[c.word] || 1;
      });
      if (totalAttempts < N) totalAttempts = N;

      const nextScore = Math.max(0, Math.round((N / totalAttempts) * 100));
      setCalculatedScore(nextScore);
      setIsFinished(true);
    }
  }, [isSubmitted, showEndScreen, wrongCountInRound, isFinished, vocabCards, attempts]);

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
            const studentAns = (answers[card.word] || '').trim();
            const totalAttempts = attemptsRecord?.[card.word] || 1;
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
      totalAttempts += attempts[c.word] || 1;
    });
    return (
      <Card padding="lg" className="border-success/40 bg-success/5 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 bg-success/15 text-success rounded-full flex items-center justify-center mx-auto border border-success/30">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-foreground">Hoàn thành phần nghe chép</h3>
          <p className="text-sm text-secondary-foreground">
            Bạn đã gõ chính xác toàn bộ {N} từ vựng.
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

        <Button variant="success" size="lg" onClick={handleFinishAndProceed} className="w-full h-auto py-3 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-semibold">
            Hoàn thành &amp; Lưu điểm <CheckCircle2 className="w-4 h-4" />
          </span>
          <span className="text-xs opacity-80 font-normal">
            Nhấn Enter hoặc tự động nộp sau {countdown} giây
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
            .filter((w) => !roundCorrectWords[w.word])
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

  const currentFeedback = feedback[currentCard.word];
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
    <div className={`space-y-5 max-w-4xl mx-auto w-full ${shake ? 'animate-shake' : ''}`}>
      {/* Exercise Workspace Card */}
      <div
        ref={cardRef}
        className={`rounded-lg bg-surface border p-4 sm:p-6 md:p-8 flex flex-col justify-between items-center text-center space-y-5 relative ${shake
          ? 'border-destructive/50'
          : currentFeedback?.isCorrect
            ? 'border-success/40'
            : 'border-border'
          }`}
      >
        {floatingXpList.map((item) => (
          <div
            key={item.id}
            className="absolute top-3 right-4 z-30 px-2.5 py-1 bg-warning text-warning-foreground font-mono font-bold text-xs rounded-sm border border-warning"
          >
            {item.text}
          </div>
        ))}

        {/* Header Badges: SRS Stage, Streak Combo, Timer & Hint Button */}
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
            {!isSubmitted && <ExerciseTimer isRunning={!isSubmitted && !isFinished} />}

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
        <div className="w-full max-w-2xl flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-4">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              if (!wrongTimerActive) {
                handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
              }
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              if (!wrongTimerActive) {
                handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
              }
            }}
            onClick={(e) => e.preventDefault()}
            disabled={wrongTimerActive}
            aria-label="Phát âm từ vựng"
            className={`shrink-0 w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-colors border cursor-pointer disabled:opacity-45 ${streakTier.speaker}`}
          >
            <Volume2 className="h-6 w-6 sm:h-9 sm:w-9" />
          </button>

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

        {/* Input & Inline Diff */}
        <div className="w-full max-w-xl space-y-3">
          <form
            className="w-full"
            onSubmit={(e) => {
              e.preventDefault();
              if (wrongTimerActive || inlineDiff) {
                handleSkipWrongDiff();
                return;
              }
              const fb = feedback[currentCard.word];
              if (fb?.show && !fb.isCorrect) {
                setFeedback((prev) => ({
                  ...prev,
                  [currentCard.word]: { isCorrect: false, show: false },
                }));
                onAnswerChange(currentCard.word, '');
              } else {
                handleCheckSpelling();
              }
            }}
          >
            <div className="relative w-full">
              <Input
                ref={inputRef}
                type="text"
                value={answers[currentCard.word] || ''}
                onFocus={scrollCardIntoView}
                onChange={(e) => {
                  if (inlineDiff) {
                    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
                    setInlineDiff(null);
                    setWrongTimerActive(false);
                    onAnswerChange(currentCard.word, e.target.value);
                  } else {
                    onAnswerChange(currentCard.word, e.target.value);
                    if (feedback[currentCard.word]) {
                      setFeedback((prev) => ({
                        ...prev,
                        [currentCard.word]: { ...prev[currentCard.word], show: false },
                      }));
                    }
                  }
                }}
                disabled={isSubmitted}
                enterKeyHint="done"
                placeholder="Nghe và gõ từ vựng (Enter để nộp)..."
                aria-label="Nhập từ vựng tiếng Anh"
                className={`text-center font-semibold tracking-wide text-base sm:text-lg h-12 sm:h-14 scroll-m-24 ${currentFeedback?.isCorrect
                  ? 'border-success text-success'
                  : (answers[currentCard.word] || '').length > 0
                    ? streakTier.ringActive
                    : ''
                  }`}
              />

              {inlineDiff && (
                <div
                  onClick={handleSkipWrongDiff}
                  className={`absolute inset-0 z-20 w-full text-center font-mono font-bold tracking-wider text-base sm:text-lg h-12 sm:h-14 flex items-center justify-center rounded-md px-4 select-none gap-0.5 cursor-pointer border ${inlineDiff.tokens.every((t) => t.isMatch)
                    ? 'bg-surface border-success text-success'
                    : 'bg-surface border-border-strong'
                    }`}
                >
                  {inlineDiff.tokens.map((token, idx) => {
                    if (token.isMatch) {
                      return (
                        <span key={idx} className="text-success font-bold">
                          {token.targetChar}
                        </span>
                      );
                    }
                    if (inlineDiff.phase === 'red-strikethrough') {
                      return (
                        <span
                          key={idx}
                          className="text-destructive line-through bg-destructive/15 px-1 rounded-sm"
                        >
                          {token.studentChar || '_'}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={idx}
                        className="text-warning underline decoration-warning underline-offset-4 bg-warning/15 px-1 rounded-sm"
                      >
                        {token.targetChar}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </form>

          {!isSubmitted && !isRequirementWorkflow && currentFeedback?.show && !currentFeedback.isCorrect && (
            <div className="p-3 rounded-md border flex items-center justify-center gap-2 text-sm font-medium bg-destructive/10 border-destructive/30 text-destructive">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>Gợi ý:</span>
              {renderTieredHint(currentCard.word, answers[currentCard.word] || '', attempts[currentCard.word] || 1)}
            </div>
          )}

          {!isSubmitted && isRequirementWorkflow && showWrongFeedback && (
            <div className="p-3.5 rounded-md border bg-destructive/10 border-destructive/30 text-destructive text-sm font-medium flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>Chưa chính xác. Gợi ý đáp án:</span>
              </div>
              <div>
                {renderTieredHint(currentCard.word, answers[currentCard.word] || '', attempts[currentCard.word] || 1)}
              </div>
            </div>
          )}

          {!isSubmitted && isRequirementWorkflow && !showWrongFeedback && currentFeedback?.show && !currentFeedback.isCorrect && (
            <div className="p-3.5 rounded-md border bg-destructive/10 border-destructive/30 text-destructive text-sm font-medium flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>Vẫn chưa chính xác. Gợi ý:</span>
              </div>
              <div>
                {renderTieredHint(currentCard.word, answers[currentCard.word] || '', attempts[currentCard.word] || 1)}
              </div>
            </div>
          )}

          {isSubmitted && (
            <div className="w-full space-y-3 pt-3 border-t border-border text-xs">
              <div className="flex flex-wrap gap-2 justify-center">
                <Badge variant={Math.max(0, (attemptsRecord?.[currentCard.word] || 1) - 1) === 0 ? 'success' : 'danger'}>
                  {Math.max(0, (attemptsRecord?.[currentCard.word] || 1) - 1) === 0
                    ? 'Đúng ngay lần đầu'
                    : `Sai ${Math.max(0, (attemptsRecord?.[currentCard.word] || 1) - 1)} lần`}
                </Badge>
                <Badge variant="accent">Đáp án: {currentCard.word}</Badge>
              </div>
              <div className="bg-rail rounded-md p-3 border border-border space-y-1.5 text-left max-w-md mx-auto text-secondary-foreground">
                {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                  <div className="flex items-start gap-1.5">
                    <Link2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">Đồng nghĩa:</strong>{' '}
                      {Array.isArray(currentCard.synonyms) ? currentCard.synonyms.join(', ') : currentCard.synonyms}
                    </span>
                  </div>
                )}
                <div className="flex items-start gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-foreground">Nghĩa:</strong> {currentCard.meaning}
                  </span>
                </div>
                {currentCard.example && (
                  <div className="flex items-start gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    <span className="italic">&quot;{currentCard.example}&quot;</span>
                  </div>
                )}
              </div>
            </div>
          )}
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

      {(!isRequirementWorkflow || isSubmitted) && (
        <div className="flex justify-between items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              setCurrentIdx((prev) => Math.max(0, prev - 1));
              setFeedback({});
            }}
            disabled={currentIdx === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            Từ trước
          </Button>
          <Button
            onClick={() => {
              if (!currentCard) return;
              if (!feedback[currentCard.word]?.show && !hasCorrectedLocally[currentCard.word]) {
                handleCheckSpelling();
                return;
              }
              if (currentIdx === roundWords.length - 1) {
                setShowEndScreen(true);
              } else {
                setCurrentIdx((prev) => Math.min(roundWords.length - 1, prev + 1));
                setFeedback({});
              }
            }}
            disabled={currentIdx === roundWords.length - 1 && feedback[currentCard?.word]?.show && currentFeedback?.isCorrect}
          >
            {currentIdx === roundWords.length - 1 && feedback[currentCard?.word]?.show ? 'Hoàn thành' : 'Từ tiếp theo'}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
