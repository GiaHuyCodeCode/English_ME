'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  VocabCard,
  VocabAnswerResult,
  Submission,
  getVocabGamificationData,
  VocabGamificationStats,
  safeLocalStorageGet,
} from '@/lib/local-store';
import {
  Send,
  BookOpen,
  Layers,
  FileText,
  Headphones,
  LayoutGrid,
  HelpCircle,
  RefreshCw,
  Mic,
  ArrowLeft,
  ListChecks,
} from 'lucide-react';

import { FlashcardBlock } from './vocabulary-blocks/FlashcardBlock';
import { SynonymBlock } from './vocabulary-blocks/SynonymBlock';
import { DictationBlock } from './vocabulary-blocks/DictationBlock';
import { TestBlock } from './vocabulary-blocks/TestBlock';
import { MatchGameBlock } from './vocabulary-blocks/MatchGameBlock';
import { ShadowingBlock } from './vocabulary-blocks/ShadowingBlock';
import { GhostRunnerTrack } from './vocabulary-blocks/GhostRunnerTrack';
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

interface Props {
  vocabCards: VocabCard[];
  onSubmit: (
    answers: { word: string; studentAnswer: string; isCorrect: boolean }[],
    score?: number,
    dictationScore?: number
  ) => void;
  assignmentId?: string;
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
}

export type ActiveMode = 'flashcard' | 'synonym' | 'dictation' | 'test' | 'game_match' | 'shadowing';

const MODE_OPTIONS: { value: ActiveMode; label: string; icon: React.ReactNode }[] = [
  { value: 'flashcard', label: 'Flashcard', icon: <Layers className="h-4 w-4" /> },
  { value: 'synonym', label: 'Đồng nghĩa', icon: <BookOpen className="h-4 w-4" /> },
  { value: 'test', label: 'Trắc nghiệm', icon: <FileText className="h-4 w-4" /> },
  { value: 'dictation', label: 'Nghe chép', icon: <Headphones className="h-4 w-4" /> },
  { value: 'game_match', label: 'Nối từ', icon: <LayoutGrid className="h-4 w-4" /> },
  { value: 'shadowing', label: 'Shadowing', icon: <Mic className="h-4 w-4" /> },
];

export function VocabularyExercise({
  vocabCards,
  onSubmit,
  assignmentId,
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
}: Props) {
  const router = useRouter();
  const [activeMode, setActiveMode] = useState<ActiveMode>(
    isRequirementWorkflow || isRepetitionWorkflow ? 'dictation' : initialMode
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
  const [gamificationStats, setGamificationStats] = useState<VocabGamificationStats | null>(null);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [elapsedTimeMs, setElapsedTimeMs] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const name = safeLocalStorageGet('et_current_student') || 'Học viên';
      setCurrentStudentName(name);
      const stats = getVocabGamificationData(assignmentId, name, vocabCards?.length);
      setGamificationStats(stats);
    }
  }, [assignmentId, vocabCards?.length]);

  const isSubmitted = !!result;

  useEffect(() => {
    if (isSubmitted) return;
    const timer = setInterval(() => {
      setElapsedTimeMs((prev) => prev + 1000);
    }, 1000);
    return () => clearInterval(timer);
  }, [isSubmitted]);

  const [speakMode, setSpeakMode] = useState<'before' | 'after'>('before');
  const [isMobileMapOpen, setIsMobileMapOpen] = useState(false);
  const [autoSubmitCountdown, setAutoSubmitCountdown] = useState<number | null>(null);
  const hasSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!result) {
      setMcAnswers({});
      setTextAnswers({});
      setSynonymAnswers({});
      setGameMatchedIds([]);
      setDictationAttempts({});
      setDictationScore(null);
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
      setProgressStats(null);
    }
  }, [activeMode, isRequirementWorkflow, isRepetitionWorkflow]);

  useEffect(() => {
    if (isRequirementWorkflow || isRepetitionWorkflow) {
      setActiveMode('dictation');
      setDictationScore(null);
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

  useEffect(() => {
    if (isSubmitted || isSubmitting) {
      setAutoSubmitCountdown(null);
      return;
    }

    const shouldAutoSubmit =
      isRequirementWorkflow || isRepetitionWorkflow
        ? false
        : activeMode !== 'flashcard' && isAllAnswered;

    if (shouldAutoSubmit) {
      setAutoSubmitCountdown((prev) => (prev === null ? 10 : prev));
    } else {
      setAutoSubmitCountdown(null);
    }
  }, [isSubmitted, isSubmitting, isRequirementWorkflow, isRepetitionWorkflow, activeMode, isAllAnswered]);

  useEffect(() => {
    if (autoSubmitCountdown === null || autoSubmitCountdown <= 0) return;
    const timer = setTimeout(() => {
      setAutoSubmitCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoSubmitCountdown]);

  const handleSpeak = useCallback((text: string, rate: number = 1.0, audioUrl?: string) => {
    audioManager.speak(text, rate, audioUrl);
  }, []);

  const handleTextAnswerChange = (word: string, val: string) => {
    if (isSubmitted && (activeMode === 'dictation' || activeMode === 'test')) return;
    setTextAnswers((prev) => ({ ...prev, [word]: val }));
  };

  const handleSynonymAnswerChange = (word: string, val: string) => {
    setSynonymAnswers((prev) => ({ ...prev, [word]: val }));
  };

  const handleMcAnswerChange = (wordId: string, val: string) => {
    if (isSubmitted && (activeMode === 'dictation' || activeMode === 'test')) return;
    setMcAnswers((prev) => ({ ...prev, [wordId]: val }));
  };

  const calculateScore = useCallback(() => {
    if (isRequirementWorkflow || isRepetitionWorkflow) {
      if (dictationScore !== null) return dictationScore;
      let correct = 0;
      vocabCards.forEach((c) => {
        if ((textAnswers[c.word] || '').trim().toLowerCase() === c.word.toLowerCase()) correct++;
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
      if ((textAnswers[c.word] || '').trim().toLowerCase() === c.word.toLowerCase()) correct++;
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
  ]);

  const handleSubmitAll = useCallback(
    (
      overrideAnswers?: Record<string, string>,
      overrideScore?: number,
      overrideAttempts?: Record<string, number>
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
          studentAnswer = (currentTextAnswers[c.word] || '').trim();
          const attemptsCount = currentDictationAttempts[c.word] || 1;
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
          studentAnswer = (currentTextAnswers[c.word] || '').trim();
          isCorrect = studentAnswer.toLowerCase() === c.word.toLowerCase();
        }

        return {
          word: c.word,
          studentAnswer: studentAnswer || c.word,
          isCorrect,
          attempts: currentDictationAttempts[c.word] || 1,
        };
      });

      const finalScore =
        currentDictationScore !== null && currentDictationScore !== undefined
          ? currentDictationScore
          : calculateScore();

      setAutoSubmitCountdown(null);
      onSubmit(finalAnswers, finalScore, currentDictationScore ?? undefined);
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
    ]
  );

  useEffect(() => {
    if (autoSubmitCountdown === 0) {
      handleSubmitAll();
      setAutoSubmitCountdown(null);
    }
  }, [autoSubmitCountdown, handleSubmitAll]);

  const handleDictationFinished = (
    finishedScore: number,
    dictationAnswers: Record<string, string>,
    attempts?: Record<string, number>
  ) => {
    setDictationScore(finishedScore);
    setTextAnswers(dictationAnswers);
    if (attempts) setDictationAttempts(attempts);
    handleSubmitAll(dictationAnswers, finishedScore, attempts);
  };

  useEffect(() => {
    if (isSubmitted || activeMode !== 'test') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
          return;
        }
        const totalAnswered = Object.keys(mcAnswers).length;
        if (totalAnswered === vocabCards.length && vocabCards.length > 0) {
          e.preventDefault();
          handleSubmitAll();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mcAnswers, vocabCards.length, activeMode, isSubmitted, handleSubmitAll]);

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
        prefilledAnswers[w] = ansStr;
        if (r.attempts !== undefined) prefilledAttempts[w] = r.attempts;

        const card = vocabCards.find((c) => c.word.toLowerCase() === w.toLowerCase());
        if (card) prefilledMcAnswers[card.id] = ansStr;
      });

      setTextAnswers(prefilledAnswers);
      setMcAnswers(prefilledMcAnswers);
      setDictationAttempts(prefilledAttempts);

      if (initialMode === 'flashcard' && !isRequirementWorkflow && !isRepetitionWorkflow) {
        setActiveMode('test');
      }
    }
  }, [result, vocabCards, initialMode, isRequirementWorkflow, isRepetitionWorkflow, score]);

  const handleShadowingResult = useCallback(
    (word: string, res: { recognized: string; accuracy: number; attempts: number }) => {
      setShadowingResults((prev) => ({ ...prev, [word]: res }));
    },
    []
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

  const isPracticeMode = activeMode === 'flashcard' || activeMode === 'synonym' || activeMode === 'game_match';
  const showScoreBanner = isSubmitted && score !== undefined && !isPracticeMode;
  const verdict = score !== undefined ? getScoreVerdict(score) : null;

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
              className={`min-h-[38px] flex items-center justify-center text-xs font-mono font-semibold rounded-md border transition-colors cursor-pointer ${bgCls}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5 w-full pb-32 lg:pb-8">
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
                    Thời gian: {formatDurationCompact(durationMs)}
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
              {onRetry && (
                <Button variant="secondary" onClick={onRetry}>
                  <RefreshCw className="w-4 h-4" />
                  Làm lại
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Mode Selection Bar */}
      {!hideTabs && !isRequirementWorkflow && !isRepetitionWorkflow && (
        <div
          role="tablist"
          aria-label="Chế độ học từ vựng"
          className="grid grid-cols-3 md:grid-cols-6 bg-rail border border-border p-1 rounded-lg gap-1 w-full max-w-4xl mx-auto"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = activeMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveMode(opt.value);
                  setProgressStats(null);
                  onTabChange?.(opt.value);
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-secondary-foreground hover:text-foreground hover:bg-surface-elevated'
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
      {!isSubmitted && isTrackingAvailable && progressStats && (
        <div className="sticky top-14 z-30 lg:hidden bg-rail border border-border rounded-lg p-3 flex items-center justify-between gap-2.5">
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
              <ExerciseTimer isRunning={!isSubmitted} className="!p-0 !border-0 !bg-transparent text-xs" />
            </div>
            <Progress value={progressPercentage} max={100} />
          </div>

          <Button variant="secondary" size="sm" onClick={() => setIsMobileMapOpen(true)}>
            <ListChecks className="h-3.5 w-3.5" />
            Sơ đồ
          </Button>
        </div>
      )}

      {/* Main Workspace */}
      <div className={`grid grid-cols-1 ${isSubmitted ? '' : 'lg:grid-cols-4'} gap-6 items-start`}>
        {/* Desktop Sidebar */}
        {!isSubmitted && (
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
                  <ExerciseTimer isRunning={!isSubmitted} />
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

                {(isSubmitted || !isRequirementWorkflow) &&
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
                        <>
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
                      <option value="after">Nghe sau khi kiểm tra</option>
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
        <div className={`${isSubmitted ? 'lg:col-span-4' : 'lg:col-span-3'} order-first lg:order-last space-y-4`}>
          {!isSubmitted &&
            activeMode === 'dictation' &&
            gamificationStats &&
            gamificationStats.ghosts.length > 0 && (() => {
              const overallQuestionIdx = Math.max(
                0,
                vocabCards.length -
                  (progressStats?.roundWords?.length || vocabCards.length) +
                  (progressStats?.currentIdx || 0)
              );
              return (
                <GhostRunnerTrack
                  ghosts={gamificationStats.ghosts}
                  totalQuestions={vocabCards.length}
                  currentQuestionIdx={overallQuestionIdx}
                  elapsedTimeMs={elapsedTimeMs}
                  currentStudentName={currentStudentName}
                />
              );
            })()}

          <div className="w-full">
            {isSubmitted ? (
              <DictationBlock
                vocabCards={vocabCards}
                answers={textAnswers}
                attemptsRecord={dictationAttempts}
                onAnswerChange={handleTextAnswerChange}
                handleSpeak={handleSpeak}
                isSubmitted={isSubmitted}
                isRequirementWorkflow={isRequirementWorkflow}
                onFinishDictation={handleDictationFinished}
                onProgressUpdate={handleProgressUpdate}
                allSubmissions={allSubmissions}
                speakMode={speakMode}
                hideStudentAnswer={hideStudentAnswer}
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
                    vocabCards={vocabCards}
                    answers={textAnswers}
                    attemptsRecord={dictationAttempts}
                    onAnswerChange={handleTextAnswerChange}
                    handleSpeak={handleSpeak}
                    isSubmitted={isSubmitted}
                    isRequirementWorkflow={isRequirementWorkflow}
                    onFinishDictation={handleDictationFinished}
                    onProgressUpdate={handleProgressUpdate}
                    allSubmissions={allSubmissions}
                    speakMode={speakMode}
                    hideStudentAnswer={hideStudentAnswer}
                  />
                )}

                {activeMode === 'test' && (
                  <TestBlock
                    vocabCards={vocabCards}
                    answers={mcAnswers}
                    onAnswerChange={handleMcAnswerChange}
                    isSubmitted={isSubmitted}
                    onProgressUpdate={handleProgressUpdate}
                    allSubmissions={allSubmissions}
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

          {!isSubmitted &&
            ((!isRequirementWorkflow && !isRepetitionWorkflow) ||
              ((isRequirementWorkflow || isRepetitionWorkflow) && activeMode === 'dictation') ||
              activeMode === 'test') && (
              <div className="pt-4 border-t border-border space-y-3 max-w-3xl mx-auto w-full hidden lg:block">
                <div className="flex justify-between items-center text-xs text-muted-foreground tabular-nums">
                  <span>
                    {activeMode === 'test'
                      ? `Đã trả lời: ${Object.keys(mcAnswers).length} / ${vocabCards.length}`
                      : activeMode === 'shadowing'
                        ? `Đã nói: ${Object.keys(shadowingResults).length} / ${vocabCards.length}`
                        : `Đã điền: ${vocabCards.filter((c) => (textAnswers[c.word] || '').trim()).length} / ${vocabCards.length}`}
                  </span>
                  <span className={calculateScore() >= 80 ? 'text-success font-semibold' : 'text-foreground'}>
                    {isRequirementWorkflow
                      ? `Dự kiến: ${calculateScore()}% (Nghe: ${dictationScore ?? 0}đ)`
                      : `Dự kiến: ${calculateScore()}%`}
                  </span>
                </div>
                {isAllAnswered && !((isRequirementWorkflow || isRepetitionWorkflow) && activeMode === 'dictation') && (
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
                      : autoSubmitCountdown !== null
                        ? `Hoàn thành & Lưu điểm (tự nộp sau ${autoSubmitCountdown}s)`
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

            {(isSubmitted || !isRequirementWorkflow) &&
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
                  <option value="after">Nghe sau khi kiểm tra</option>
                  <option value="before">Nghe trước khi gõ</option>
                </Select>
              </div>
            )}
          </div>
        </Dialog>
      )}

      {/* Sticky Mobile Submit Bar */}
      {!isSubmitted &&
        ((!isRequirementWorkflow && !isRepetitionWorkflow) ||
          (isRequirementWorkflow && activeMode === 'test')) && (
          <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-rail border-t border-border px-4 py-3">
            <div className="flex items-center justify-between text-xs tabular-nums mb-2">
              <span className="text-muted-foreground">
                {activeMode === 'test'
                  ? `${Object.keys(mcAnswers).length}/${vocabCards.length} câu`
                  : `${vocabCards.filter((c) => (textAnswers[c.word] || '').trim()).length}/${vocabCards.length} từ`}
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
                className="w-full"
              >
                <Send className="h-4 w-4" />
                {isSubmitting
                  ? 'Đang chấm...'
                  : autoSubmitCountdown !== null
                    ? `Nộp bài (${autoSubmitCountdown}s)`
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
