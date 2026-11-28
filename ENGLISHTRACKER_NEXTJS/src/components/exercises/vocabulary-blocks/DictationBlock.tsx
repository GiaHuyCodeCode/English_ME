import { useState, useEffect, useRef, useMemo } from 'react';
import { VocabCard, Submission, getStudentAvatar, getStudentColors, getCalculatedStage } from '@/lib/local-store';
import { Volume2, ChevronLeft, ChevronRight, CheckCircle2, XCircle, ArrowRight, RotateCcw, TrendingDown, Headphones, Flame, Sparkles, Lightbulb, Zap } from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { getLocalIPA } from '@/lib/ipa-dictionary';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';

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
  hideStudentAnswer = false
}: DictationBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [feedback, setFeedback] = useState<Record<string, { isCorrect: boolean; show: boolean }>>({});
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hasSubmittedRef = useRef<boolean>(false);

  // Helper: Safe viewport scroll into view optimized for iOS Safari visualViewport & iPhone 12 Pro Max virtual keyboard
  const scrollCardIntoView = () => {
    if (!inputRef.current) return;

    const triggerScroll = () => {
      if (!inputRef.current) return;
      const vv = typeof window !== 'undefined' ? window.visualViewport : null;
      const rect = inputRef.current.getBoundingClientRect();
      const vh = vv ? vv.height : (window.innerHeight || document.documentElement.clientHeight);
      const cardRect = cardRef.current?.getBoundingClientRect();

      // Safe boundaries considering sticky header (~75px offset on mobile iOS)
      const topBoundary = 75;
      const bottomBoundary = vh - 15;

      // 1. If input is ALREADY safely visible within visual viewport, DO NOT scroll to prevent layout jump
      if (rect.top >= topBoundary && rect.bottom <= bottomBoundary) {
        return;
      }

      // 2. If card header is pushed above top boundary (pushed off-screen), scroll card into view from start
      if (cardRect && cardRect.top < topBoundary) {
        cardRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      } else {
        // 3. Otherwise, use gentle 'nearest' alignment for input without forcing aggressive centering
        inputRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };

    triggerScroll();
    setTimeout(triggerScroll, 300);
  };

  // Gamification & Streak States
  const [streakCount, setStreakCount] = useState(0);
  const [highestStreak, setHighestStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [floatingXpList, setFloatingXpList] = useState<{ id: number; text: string }[]>([]);
  const [inlineDiff, setInlineDiff] = useState<{
    phase: 'red-strikethrough' | 'yellow-correction';
    tokens: { studentChar: string; targetChar: string; isMatch: boolean }[];
  } | null>(null);

  const streakTheme = useMemo(() => {
    if (streakCount >= 20) {
      return {
        speaker: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-black shadow-lg shadow-amber-500/40 border-amber-300',
        speakerGlow: 'bg-amber-400/30',
        button: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/40 border-amber-300',
        ringActive: 'glow-streak-godlike border-2 border-amber-300 ring-8 ring-amber-400/50 bg-amber-400/20 shadow-[0_0_48px_rgba(251,191,36,0.85)]',
        textColor: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 bg-clip-text text-transparent font-black drop-shadow-[0_0_20px_rgba(251,191,36,0.9)]',
        inputText: 'text-amber-500 dark:text-yellow-300',
        // Gradient border for input wrapper
        inputBorderGradient: 'linear-gradient(135deg, #f59e0b, #fde68a, #f59e0b, #fbbf24)',
        inputColor: 'rgb(251 191 36)',
        inputBorderClass: 'streak-input-godlike',
      };
    }
    if (streakCount >= 15) {
      return {
        speaker: 'bg-gradient-to-r from-fuchsia-600 to-rose-500 text-white shadow-lg shadow-fuchsia-500/30 border-fuchsia-400',
        speakerGlow: 'bg-fuchsia-500/30',
        button: 'bg-gradient-to-r from-fuchsia-600 to-rose-500 text-white font-bold shadow-md shadow-fuchsia-500/30 border-fuchsia-400',
        ringActive: 'glow-streak-rose border-2 border-fuchsia-500 ring-4 ring-fuchsia-500/50 bg-fuchsia-500/15 shadow-[0_0_38px_rgba(217,70,239,0.75)]',
        textColor: 'text-fuchsia-600 dark:text-fuchsia-300 font-black drop-shadow-[0_0_15px_rgba(217,70,239,0.8)]',
        inputText: 'text-fuchsia-600 dark:text-fuchsia-300',
        inputBorderGradient: 'linear-gradient(135deg, #d946ef, #f43f5e, #d946ef)',
        inputColor: 'rgb(217 70 239)',
        inputBorderClass: 'streak-input-rose',
      };
    }
    if (streakCount >= 10) {
      return {
        speaker: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/30 border-amber-400',
        speakerGlow: 'bg-amber-500/30',
        button: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold shadow-md shadow-amber-500/30 border-amber-400',
        ringActive: 'glow-streak-gold border-2 border-yellow-400 ring-4 ring-yellow-400/50 bg-yellow-400/15 shadow-[0_0_32px_rgba(250,204,21,0.65)]',
        textColor: 'text-yellow-600 dark:text-yellow-300 font-black drop-shadow-[0_0_12px_rgba(250,204,21,0.7)]',
        inputText: 'text-yellow-600 dark:text-yellow-300',
        inputBorderGradient: 'linear-gradient(135deg, #f59e0b, #fb923c, #eab308)',
        inputColor: 'rgb(234 179 8)',
        inputBorderClass: 'streak-input-gold',
      };
    }
    if (streakCount >= 5) {
      return {
        speaker: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/20 border-rose-400',
        speakerGlow: 'bg-rose-500/20',
        button: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold shadow-md shadow-rose-500/20 border-rose-400',
        ringActive: 'glow-streak-fire border-2 border-rose-500 ring-4 ring-rose-500/40 bg-rose-500/10 shadow-[0_0_25px_rgba(244,63,94,0.55)]',
        textColor: 'text-rose-600 dark:text-rose-400 font-extrabold drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]',
        inputText: 'text-rose-600 dark:text-rose-400',
        inputBorderGradient: 'linear-gradient(135deg, #f43f5e, #fb923c, #f43f5e)',
        inputColor: 'rgb(244 63 94)',
        inputBorderClass: 'streak-input-fire',
      };
    }
    if (streakCount >= 3) {
      return {
        speaker: 'bg-amber-500/20 border-amber-500/40 text-amber-600 dark:text-amber-400',
        speakerGlow: 'bg-amber-500/20',
        button: 'bg-amber-500 text-black font-bold border-amber-400 shadow-md shadow-amber-500/20',
        ringActive: 'border-2 border-amber-500 ring-4 ring-amber-500/30 bg-amber-500/10 shadow-[0_0_18px_rgba(245,158,11,0.45)]',
        textColor: 'text-amber-600 dark:text-amber-400 font-extrabold',
        inputText: 'text-amber-600 dark:text-amber-400',
        inputBorderGradient: 'linear-gradient(135deg, #f59e0b, #fbbf24, #f59e0b)',
        inputColor: 'rgb(245 158 11)',
        inputBorderClass: 'streak-input-amber',
      };
    }
    return {
      speaker: 'bg-[#0071e3]/10 border-[#0071e3]/20 text-[#0071e3]',
      speakerGlow: 'bg-[#0071e3]/20',
      button: 'bg-[#0071e3] text-white font-bold border-transparent shadow-md shadow-[#0071e3]/20',
      ringActive: 'border-2 border-[#0071e3] ring-4 ring-[#0071e3]/30 bg-[#0071e3]/5 shadow-[0_0_15px_rgba(0,113,227,0.3)]',
      textColor: 'text-[#0071e3] dark:text-sky-400 font-bold',
      inputText: 'text-foreground',
      inputBorderGradient: null,
      inputColor: null,
      inputBorderClass: '',
    };
  }, [streakCount]);

  // States cho chế độ bắt buộc ôn tập/làm bài sửa lỗi nhiều vòng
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
  const [isSpeakerActive, setIsSpeakerActive] = useState(false);
  const wrongTimerRef = useRef<any>(null);

  const wrongCountInRound = roundWords.filter(w => !roundCorrectWords[w.word]).length;

  // Thống kê số học sinh sai theo từng từ (dùng cho trang xem kết quả)
  const dictationRepeatStats = useMemo(() => {
    if (!isSubmitted) return [];

    // Đếm số học sinh sai từng từ từ allSubmissions
    const errorCounts: Record<string, number> = {};
    vocabCards.forEach(c => errorCounts[c.word] = 0);

    const subsToScan = allSubmissions && allSubmissions.length > 0 ? allSubmissions : [];
    subsToScan.forEach(sub => {
      if (sub.assignmentType !== 'vocabulary') return;
      let answersArray: any[] = [];
      if (Array.isArray(sub.vocabAnswers)) {
        answersArray = sub.vocabAnswers;
      } else if (sub.vocabAnswers && typeof sub.vocabAnswers === 'object') {
        const obj = sub.vocabAnswers as any;
        if (Array.isArray(obj.vocabAnswers)) {
          answersArray = obj.vocabAnswers;
        } else {
          answersArray = Object.keys(obj)
            .filter(k => k !== 'auto_submit' && k !== 'isTeacherSynced' && k !== 'note' && k !== 'syncedAt')
            .map(k => ({
              word: k, correctAnswer: k,
              isCorrect: typeof obj[k] === 'string' ? obj[k].trim().toLowerCase() === k.toLowerCase() : Boolean(obj[k])
            }));
        }
      } else if (Array.isArray((sub as any).details)) {
        answersArray = (sub as any).details;
      }
      answersArray.forEach((ans: any) => {
        const w = ans.word || ans.correctAnswer;
        if (w && !ans.isCorrect && errorCounts[w] !== undefined) errorCounts[w]++;
      });
    });

    // Build final list: include all words, sort by error count desc, then alpha
    return vocabCards
      .map(c => ({
        word: c.word,
        meaning: c.meaning,
        myAnswer: (answers[c.word] || '').trim(),
        isCorrect: (answers[c.word] || '').trim().toLowerCase() === c.word.toLowerCase(),
        myErrors: Math.max(0, (attemptsRecord?.[c.word] || 1) - 1),
        classErrors: errorCounts[c.word] ?? 0,
      }))
      .sort((a, b) => b.classErrors - a.classErrors || a.word.localeCompare(b.word));
  }, [isSubmitted, allSubmissions, vocabCards, answers, attemptsRecord]);

  const classErrorStats = dictationRepeatStats; // keep backward compat alias
  const prevVocabCardsRef = useRef<VocabCard[]>([]);

  // Đồng bộ và RANDOM danh sách từ khi mount/change
  useEffect(() => {
    if (vocabCards.length === 0) return;

    // So sánh shallow/ID để tránh reset tiến trình khi component cha re-render và tạo mới reference mảng vocabCards
    const isSameCards =
      prevVocabCardsRef.current.length === vocabCards.length &&
      prevVocabCardsRef.current.every((c, i) => c.id === vocabCards[i].id);

    if (isSameCards) {
      return;
    }

    prevVocabCardsRef.current = vocabCards;

    // Xáo trộn ngẫu nhiên danh sách từ vựng (không xáo trộn nếu là xem lại bài đã nộp)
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

  // Listen to top status bar jump event
  useEffect(() => {
    const handleJump = (e: Event) => {
      const customEvent = e as CustomEvent;
      const targetIdx = customEvent.detail?.index;
      if (typeof targetIdx === 'number' && targetIdx >= 0 && targetIdx < vocabCards.length) {
        const targetWord = vocabCards[targetIdx];
        const matchIdx = roundWords.findIndex(w => w.id === targetWord?.id);
        if (matchIdx !== -1) {
          setCurrentIdx(matchIdx);
        }
      }
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, roundWords]);

  const currentCard = roundWords[currentIdx];

  // Báo cáo tiến trình lên cha (VocabularyExercise) để vẽ sidebar tracking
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
      }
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
    currentIdx
  ]);

  const isInitialMount = useRef(true);
  
  // Tự động phát âm khi chuyển từ
  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || wrongTimerActive) return;
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return; // Không tự động phát âm khi mới vào bài tập
    }
    if (speakMode === 'before') {
      const timer = setTimeout(() => handleSpeak(currentCard.word, 1.0, currentCard.audioUrl), 300);
      return () => clearTimeout(timer);
    }
  }, [currentIdx, currentCard, isSubmitted, isFinished, handleSpeak, wrongTimerActive, speakMode]);

  // Focus ô nhập liệu an toàn (dùng preventScroll để Safari không bị nảy/văng trang khi mở bàn phím)
  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished || wrongTimerActive) return;
    const timer = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [currentIdx, isSubmitted, isFinished, wrongTimerActive, currentCard]);

  // Hotkey Ctrl to play audio manually (only available in 'before' mode)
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

  // Dọn dẹp timer & audio khi unmount
  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      audioManager.stop();
    };
  }, []);

  // Đếm ngược 5 giây ở màn hình hoàn thành
  useEffect(() => {
    if (!isFinished || isSubmitted || hasSubmittedRef.current) return;
    setCountdown(5);
    const interval = setInterval(() => {
      setCountdown(prev => {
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
        if (cardRef.current) {
          scrollCardIntoView();
        }
      }
    }, 50);
  };

  // Window listener cho phím Enter chuyển tiếp / bỏ qua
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

  // Helper to render progressive tiered hint for dictation (word matching length, first letter hint, reveal on 6+ attempts)
  const renderTieredHint = (word: string, currentStudentAns: string, attemptCount: number) => {
    if (!word) return null;
    if (attemptCount >= 6) {
      return (
        <span className="font-extrabold text-2xl tracking-wider text-red-600 dark:text-red-400">
          {word}
        </span>
      );
    }

    const targetWords = word.split(' ').filter(Boolean);
    const studentWords = (currentStudentAns || '').trim().split(' ').filter(Boolean);

    let firstWrongFound = false;

    return (
      <span className="inline-flex flex-wrap items-center gap-2 font-mono tracking-widest text-xl font-extrabold select-none">
        {targetWords.map((tWord, wIdx) => {
          const sWord = studentWords[wIdx] || '';
          const cleanTarget = tWord.toLowerCase().replace(/[^a-z0-9]/g, '');
          const cleanStudent = sWord.toLowerCase().replace(/[^a-z0-9]/g, '');

          const isFullMatch = cleanStudent.length > 0 && cleanTarget.length > 0 && cleanStudent === cleanTarget;
          const isFirstLetterMatch = cleanStudent.length > 0 && cleanTarget.length > 0 && cleanStudent[0] === cleanTarget[0];

          if (isFullMatch && !firstWrongFound) {
            return (
              <span key={wIdx} className="text-emerald-600 dark:text-emerald-400 font-extrabold">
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
                        <span key={cIdx} className="text-amber-500 dark:text-amber-400 font-extrabold underline decoration-amber-500 underline-offset-4 bg-amber-500/15 px-1 rounded">
                          {char}
                        </span>
                      );
                    }
                    return (
                      <span key={cIdx} className="text-slate-400 dark:text-slate-500 opacity-60">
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
            <span key={wIdx} className="text-slate-400 dark:text-slate-500 opacity-60">
              {tWord.split('').map(char => (/[a-zA-Z0-9]/.test(char) ? '*' : char)).join('')}
            </span>
          );
        })}
      </span>
    );
  };

  const handleCheckSpelling = () => {
    if (!currentCard) return;
    if (wrongTimerActive) return;

    const word = currentCard.word;
    const studentAnswer = (answers[word] || '').trim();
    const isCorrect = studentAnswer.toLowerCase() === word.toLowerCase();

    // Tăng số lần thử cho từ này
    setAttempts(prev => ({
      ...prev,
      [word]: (prev[word] || 0) + 1
    }));

    const hasBeenWrongInThisRound = isWordWrongInCurrentRound[word];

    if (isCorrect) {
      if (!hasBeenWrongInThisRound) {
        // Đúng ngay lần đầu tiên trong Round hiện tại -> Hoàn thành từ này trong round này
        setRoundCorrectWords(prev => ({ ...prev, [word]: true }));
      } else {
        // Đã từng sai trong round này -> Dù đã sửa đúng tại chỗ nhưng vẫn phải vào Round tiếp theo
        setRoundCorrectWords(prev => ({ ...prev, [word]: false }));
      }
      
      const newStreak = streakCount + 1;
      setStreakCount(newStreak);
      if (newStreak > highestStreak) setHighestStreak(newStreak);

      // Trigger floating XP popup based on milestones (5, 10, 15, 20)
      const xpText = newStreak >= 20
        ? `+100 XP GODLIKE STREAK! 👑`
        : newStreak >= 15
          ? `+75 XP UNSTOPPABLE STREAK! 🌟`
          : newStreak >= 10
            ? `+50 XP SUPER CHARGED! ⚡`
            : newStreak >= 5
              ? `+25 XP STREAK x5! 🔥`
              : `+10 XP ✨`;

      const xpId = Date.now();
      setFloatingXpList(prev => [...prev, { id: xpId, text: xpText }]);
      setTimeout(() => {
        setFloatingXpList(prev => prev.filter(x => x.id !== xpId));
      }, 1400);

      if (newStreak >= 2) {
        audioManager.playCombo();
      } else {
        audioManager.playSuccess();
      }

      setHasCorrectedLocally(prev => ({ ...prev, [word]: true }));
      setFeedback(prev => ({
        ...prev,
        [word]: { isCorrect: true, show: true }
      }));

      // Display official target word in clean green
      const correctTokens = word.split('').map(char => ({ studentChar: char, targetChar: char, isMatch: true }));
      setInlineDiff({ phase: 'yellow-correction', tokens: correctTokens });

      handleSpeak(word, 1.0, currentCard.audioUrl);
      
      // Calculate speech duration based on word length so long words complete fully before moving next
      const speakDuration = Math.max(1200, word.length * 170);

      // Sau khi đọc xong từ:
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
      setTimeout(() => setShake(false), 400);

      const currentAttempts = (attempts[word] || 0);

      // Compute character-by-character tokens
      const cleanStudent = studentAnswer;
      const cleanTarget = word;
      const maxLen = Math.max(cleanStudent.length, cleanTarget.length);
      const tokens: { studentChar: string; targetChar: string; isMatch: boolean }[] = [];

      for (let i = 0; i < maxLen; i++) {
        const sChar = cleanStudent[i] || '';
        const tChar = cleanTarget[i] || '';
        const isMatch = sChar.length > 0 && tChar.length > 0 && sChar.toLowerCase() === tChar.toLowerCase();
        tokens.push({ studentChar: sChar, targetChar: tChar, isMatch });
      }

      // Phase 1: Red strikethrough for wrong characters
      setInlineDiff({ phase: 'red-strikethrough', tokens });
      setIsWordWrongInCurrentRound(prev => ({ ...prev, [word]: true }));
      setIsWordWrongFirstTime(prev => ({ ...prev, [word]: true }));
      setRoundCorrectWords(prev => ({ ...prev, [word]: false }));
      setWrongTimerActive(true);

      // Phase 2: Transition to yellow correction at 600ms
      setTimeout(() => {
        setInlineDiff(prev => (prev ? { ...prev, phase: 'yellow-correction' } : null));
      }, 600);

      // Timer duration: 2500ms for 1st attempt, 3500ms for 2nd+ attempt
      const delayDuration = currentAttempts <= 1 ? 2500 : 3500;

      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => {
        handleSkipWrongDiff();
      }, delayDuration);
    }
  };

  const handleGoToNext = () => {
    setShowHint(false);
    if (currentIdx < roundWords.length - 1) {
      const nextWord = roundWords[currentIdx + 1]?.word;
      if (nextWord) {
        onAnswerChange(nextWord, '');
      }
      setCurrentIdx(prev => prev + 1);
    }
  };

  const startNextRound = () => {
    const nextRoundWords = roundWords.filter(w => !roundCorrectWords[w.word]);
    
    nextRoundWords.forEach(w => {
      onAnswerChange(w.word, '');
    });

    setRoundWords(nextRoundWords);
    setCurrentIdx(0);
    setCurrentRound(prev => prev + 1);
    setRoundCorrectWords({});
    setIsWordWrongInCurrentRound({});
    setFeedback({});
    setShowEndScreen(false);
    setShowWrongFeedback(false);
    setWrongTimerActive(false);
    setInlineDiff(null);
    setHasCorrectedLocally({});
  };

  const handleFinishAndProceed = () => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    // Build final answers map where every word has its completed answer
    const finalAnswers: Record<string, string> = {};
    vocabCards.forEach(c => {
      finalAnswers[c.word] = c.word;
    });

    onFinishDictation?.(calculatedScore, finalAnswers, attempts);
  };

  useEffect(() => {
    if (!isSubmitted && showEndScreen && wrongCountInRound === 0 && !isFinished) {
      const N = vocabCards.length;
      let totalAttempts = 0;
      vocabCards.forEach(c => {
        totalAttempts += attempts[c.word] || 1;
      });
      if (totalAttempts < N) totalAttempts = N;

      const score = Math.max(0, Math.round((N / totalAttempts) * 100));
      setCalculatedScore(score);
      setIsFinished(true);
    }
  }, [isSubmitted, showEndScreen, wrongCountInRound, isFinished, vocabCards, attempts]);

  // === REVIEW MODE: Hiển thị toàn bộ đoạn Script + Phát âm ===
  if (isSubmitted) {
    return (
      <div className="space-y-4 w-full slide-up">
        <h3 className="text-base font-bold font-heading mb-3 text-foreground flex items-center gap-2">
          <Headphones className="w-4 h-4 text-sky-600 dark:text-sky-400" /> Luyện Tập Nghe Chép
        </h3>
        <div className="grid gap-4">
          {vocabCards.map((card) => {
            const studentAns = (answers[card.word] || '').trim();
            const totalAttempts = attemptsRecord?.[card.word] || 1;
            const hasSpelledCorrectly = studentAns.toLowerCase() === card.word.toLowerCase();
            const isFirstTimeCorrect = hasSpelledCorrectly && totalAttempts <= 1;
            const wrongCount = Math.max(0, totalAttempts - 1);
            return (
              <div key={card.id} className={`rounded-2xl p-4 md:p-5 border flex flex-col md:flex-row gap-4 items-start md:items-center transition-all
                bg-white dark:bg-secondary/30
                ${hasSpelledCorrectly
                  ? 'border-emerald-200 dark:border-emerald-500/20'
                  : 'border-red-200 dark:border-red-500/20'
                }
              `}>
                {/* Play Button */}
                <button
                  onClick={() => handleSpeak(card.word, 1.0, card.audioUrl)}
                  className="shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#0071e3]/10 border border-[#0071e3]/20 hover:bg-[#0071e3] hover:text-white text-[#0071e3] flex items-center justify-center transition-all shadow-sm hover-lift"
                >
                  <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-1.5 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                    <span className="font-extrabold text-lg md:text-xl text-foreground">{card.word}</span>
                    {card.meaning && (
                      <span className="text-sm md:text-base text-muted-foreground italic truncate">— {card.meaning}</span>
                    )}
                  </div>

                  {/* Correct / Incorrect badge */}
                  <div className="flex items-center gap-2">
                    {hasSpelledCorrectly ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-200 dark:border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" /> Chính xác
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-xs font-bold border border-red-200 dark:border-red-500/20">
                        <XCircle className="w-3 h-3" /> Chưa hoàn thành
                      </span>
                    )}
                  </div>

                  {/* Số lần sai + Chú thích */}
                  {!hideStudentAnswer && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {isFirstTimeCorrect ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-500/20">
                          ✨ Chính xác ngay lần đầu
                        </span>
                      ) : hasSpelledCorrectly ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-500/20">
                          ✨ Đã sửa đúng (sau {wrongCount} lần thử)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 font-bold border border-red-200 dark:border-red-500/20">
                          🔥 Sai {wrongCount} lần
                        </span>
                      )}
                      {!hasSpelledCorrectly && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-400 font-bold border border-sky-200 dark:border-sky-500/20">
                          → <span className="font-extrabold">{card.word}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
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
    vocabCards.forEach(c => {
      totalAttempts += attempts[c.word] || 1;
    });
    return (
      <div className="glass-strong rounded-3xl border border-emerald-500/30 p-8 text-center max-w-xl mx-auto space-y-6 slide-up glow-success">
        <div className="w-16 h-16 bg-emerald-500/10 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
          <CheckCircle2 className="w-8 h-8" strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl md:text-2xl font-bold font-heading">Hoàn Thành Phần Nghe Chép!</h3>
          <p className="text-sm text-muted-foreground">Bạn đã viết chính xác toàn bộ {N} từ vựng.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 bg-black/5 dark:bg-white/5 p-5 rounded-2xl border border-white/5">
          <div>
            <span className="text-xs text-muted-foreground uppercase font-bold block">Điểm Nghe Chép</span>
            <span className="text-2xl md:text-3xl font-extrabold text-primary">{calculatedScore}đ</span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase font-bold block">Tổng số lần thử</span>
            <span className="text-2xl md:text-3xl font-extrabold text-foreground">{totalAttempts} lần</span>
          </div>
        </div>

        <button 
          onClick={handleFinishAndProceed}
          className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-2xl transition-all flex flex-col items-center justify-center gap-1 hover-lift"
        >
          <span className="flex items-center gap-2">Hoàn Thành Nghe Chép <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} /></span>
          <span className="text-xs text-white/70 font-normal">Nhấn Enter hoặc tự động hoàn thành sau {countdown} giây...</span>
        </button>
      </div>
    );
  }

  // Round Ended (Needs correction round)
  if (!isSubmitted && showEndScreen && wrongCountInRound > 0) {
    return (
      <div className="glass-strong rounded-3xl border border-amber-500/30 p-8 text-center max-w-xl mx-auto space-y-6 slide-up">
        <div className="w-16 h-16 bg-amber-500/10 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto border border-amber-500/20 animate-bounce">
          <RotateCcw className="w-8 h-8" strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl md:text-2xl font-bold font-heading">Kết thúc Vòng {currentRound}!</h3>
          <p className="text-sm text-muted-foreground">
            Bạn đã đi qua toàn bộ từ trong vòng này. Có <span className="text-amber-600 dark:text-amber-400 font-bold">{wrongCountInRound} từ</span> chưa chính xác.
          </p>
        </div>

        <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10 text-left text-xs max-h-48 overflow-y-auto space-y-1">
          <span className="text-muted-foreground font-bold block mb-1 uppercase text-[10px]">Danh sách từ cần sửa:</span>
          {roundWords.filter(w => !roundCorrectWords[w.word]).map(w => (
            <div key={w.id} className="flex justify-between items-center py-1 border-b border-white/5">
              <span className="font-semibold text-foreground">{w.word}</span>
              <span className="text-muted-foreground italic text-[11px]">{w.meaning}</span>
            </div>
          ))}
        </div>

        <button 
          onClick={startNextRound}
          className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-2xl transition-all flex items-center justify-center gap-2 hover-lift shadow-lg"
        >
          Bắt đầu Vòng {currentRound + 1} <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </div>
    );
  }

  const currentFeedback = feedback[currentCard.word];

  const failedPeers = allSubmissions?.filter(sub => {
    if (sub.assignmentType !== 'vocabulary') return false;
    let answersArray: any[] = [];
    if (Array.isArray(sub.vocabAnswers)) {
      answersArray = sub.vocabAnswers;
    } else if (sub.vocabAnswers && typeof sub.vocabAnswers === 'object') {
      const obj = sub.vocabAnswers as any;
      if (Array.isArray(obj.vocabAnswers)) {
        answersArray = obj.vocabAnswers;
      } else {
        answersArray = Object.keys(obj)
          .filter(k => k !== 'auto_submit' && k !== 'isTeacherSynced' && k !== 'note' && k !== 'syncedAt')
          .map(k => ({
            word: k, correctAnswer: k,
            isCorrect: typeof obj[k] === 'string' ? obj[k].trim().toLowerCase() === k.toLowerCase() : Boolean(obj[k])
          }));
      }
    } else if (Array.isArray((sub as any).details)) {
      answersArray = (sub as any).details;
    }
    if (answersArray.length === 0) return false;
    const ans = answersArray.find((a: any) => (a.word || a.correctAnswer) === currentCard.word);
    return ans && !ans.isCorrect;
  }).map(sub => sub.studentName) || [];
  const uniqueFailedPeers = Array.from(new Set(failedPeers));

  return (
    <div className={`space-y-6 max-w-4xl xl:max-w-5xl mx-auto w-full slide-up ${shake ? 'animate-shake' : ''} px-1 md:px-0`}>
      {/* Class Statistics Board */}
      {isSubmitted && classErrorStats.length > 0 && (
        <div className="rounded-3xl p-6 border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/5 mb-8 slide-up shadow-sm dark:shadow-none">
          <h3 className="text-lg font-bold font-heading text-red-700 dark:text-red-400 mb-4 flex items-center gap-2">
            <XCircle className="w-5 h-5" strokeWidth={1.5} /> Bảng thống kê các từ sai nhiều nhất (Cả lớp)
          </h3>
          <div className="flex flex-wrap gap-3">
            {classErrorStats.map((stat) => (
              <div key={stat.word} className="px-4 py-2 rounded-xl bg-white dark:bg-background/50 border border-red-200 dark:border-red-500/10 flex items-center gap-3 hover:border-red-400 dark:hover:border-red-500/30 transition-colors group cursor-default shadow-xs dark:shadow-none">
                <span className="text-sm font-bold text-foreground group-hover:text-red-600 dark:text-red-400 transition-colors">{stat.word}</span>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-red-500/10 dark:bg-red-500/10 text-red-600 dark:text-red-400 font-bold tracking-widest">{stat.classErrors} lỗi</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Exercise Workspace Card (Compact Sizing for Mobile & Safari Keyboard) */}
      <div ref={cardRef} className={`rounded-3xl border p-3.5 sm:p-5 md:p-8 flex flex-col justify-between items-center text-center space-y-2.5 sm:space-y-4 md:space-y-5 transition-all duration-300 relative min-h-[220px] sm:min-h-[320px] md:min-h-[420px]
        bg-white dark:bg-secondary/30
        shadow-md dark:shadow-none
        ${shake 
          ? 'animate-shake border-red-300 dark:border-red-500/50' 
          : currentFeedback?.isCorrect 
            ? 'border-emerald-300 dark:border-emerald-500/30 shadow-emerald-50 dark:shadow-none' 
            : streakCount >= 20
              ? 'glow-streak-godlike'
              : streakCount >= 15
                ? 'glow-streak-rose'
                : streakCount >= 10
                  ? 'glow-streak-gold'
                  : streakCount >= 5
                    ? 'glow-streak-fire'
                    : 'border-slate-200 dark:border-white/5'
        }`}>

        {/* Floating XP Animations */}
        {floatingXpList.map(item => (
          <div key={item.id} className="absolute -top-3 right-4 sm:right-8 z-30 animate-float-xp px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-black text-xs rounded-full shadow-lg border border-amber-300">
            {item.text}
          </div>
        ))}

        {/* Header Badges: SRS Stage Pill & Exercise Timer & Hint Button */}
        <div className="flex items-center justify-between w-full mb-0.5 sm:mb-1 gap-2 flex-wrap sm:flex-nowrap min-h-[32px]">
          <div className="flex items-center gap-2 shrink-0">
            {(() => {
              const stage = getCalculatedStage(currentCard.createdAt);
              const stageLabels: Record<number, { label: string; icon: string; cls: string }> = {
                1: { label: 'Stage 1', icon: '🌱', cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
                2: { label: 'Stage 2', icon: '🌿', cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20' },
                3: { label: 'Stage 3', icon: '🍃', cls: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20' },
                4: { label: 'Stage 4', icon: '🌳', cls: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20' },
                5: { label: 'Stage 5', icon: '⭐', cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' },
                6: { label: 'Master', icon: '👑', cls: 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white font-bold' },
              };
              const info = stageLabels[stage] || stageLabels[1];
              return (
                <span className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border font-bold shrink-0 ${info.cls}`}>
                  <span>{info.icon}</span> {info.label}
                </span>
              );
            })()}

            {/* Streak Combo Animated Pill */}
            {streakCount >= 2 && (
              <span className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border font-black score-pop ${
                streakCount >= 20
                  ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-black border-amber-300 shadow-lg shadow-amber-500/40 animate-pulse'
                  : streakCount >= 15
                    ? 'bg-gradient-to-r from-fuchsia-600 to-rose-500 text-white border-fuchsia-400 shadow-md shadow-fuchsia-500/30 animate-pulse'
                    : streakCount >= 10
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-400 shadow-md shadow-amber-500/20'
                      : streakCount >= 5
                        ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white border-rose-400 shadow-md shadow-rose-500/20'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
              }`}>
                <Flame className="w-3.5 h-3.5 fill-current animate-bounce text-orange-400" />
                {streakCount >= 20
                  ? `👑 x${streakCount} GODLIKE STREAK!`
                  : streakCount >= 15
                    ? `🌟 x${streakCount} UNSTOPPABLE!`
                    : streakCount >= 10
                      ? `⚡ x${streakCount} SUPER CHARGED!`
                      : streakCount >= 5
                        ? `🔥 x${streakCount} ON FIRE!`
                        : `🔥 x${streakCount} COMBO`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {!isSubmitted && (
              <ExerciseTimer isRunning={!isSubmitted && !isFinished} className="!py-0.5 !px-2.5 sm:!py-1 sm:!px-3 !bg-black/5 dark:!bg-white/5 border border-border/40 text-[11px]" />
            )}

            {!isSubmitted && (
              <button
                type="button"
                onClick={() => setShowHint(prev => !prev)}
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold hover:bg-amber-500/20 transition-all"
              >
                <Lightbulb className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Gợi ý
              </button>
            )}
          </div>
        </div>

        {/* Responsive Middle Section: Horizontal Inline on Mobile (<sm), Centered Column on Desktop (>=sm) */}
        <div className="w-full max-w-2xl md:max-w-3xl flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2.5 sm:gap-4 my-0.5 sm:my-2">
          {/* Play Audio Button (Acoustic Halo Glow Hero Button) */}
          <div className="relative flex-shrink-0">
            <div className={`absolute -inset-2 rounded-full blur-2xl opacity-60 pulse-dot ${streakTheme.speakerGlow}`}></div>
            <button 
              onMouseDown={(e) => {
                e.preventDefault();
                if (!wrongTimerActive) {
                  setIsSpeakerActive(true);
                  setTimeout(() => setIsSpeakerActive(false), 150);
                  handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
                }
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                if (!wrongTimerActive) {
                  setIsSpeakerActive(true);
                  setTimeout(() => setIsSpeakerActive(false), 150);
                  handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
                }
              }}
              onClick={(e) => {
                e.preventDefault();
              }}
              disabled={wrongTimerActive}
              aria-label="Phát âm từ vựng"
              className={`relative w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_0_40px_rgba(59,130,246,0.3)] dark:shadow-[0_0_50px_rgba(59,130,246,0.4)] hover:scale-105 active:scale-95 border ${streakTheme.speaker} hover-lift`}
            >
              <Volume2 className="h-7 w-7 sm:h-10 sm:w-10 md:h-12 md:w-12" strokeWidth={1.5} />
            </button>
          </div>

          {/* High-End Hero Card: Integrated Synonyms & Gradient Typography Meaning */}
          <div className="flex-1 w-full max-w-xl md:max-w-2xl space-y-2 text-left sm:text-center">
            {showHint && !isSubmitted && (
              <div className="w-full p-2 sm:p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs text-center slide-up mb-1">
                <span className="font-bold">💡 Gợi ý ngữ âm: </span>
                <span className="font-mono text-sm">{currentCard.phonetic || getLocalIPA(currentCard.word) || currentCard.word.replace(/[aeiou]/gi, '_')}</span>
              </div>
            )}

            {/* Integrated Hero Card Box */}
            <div className="w-full rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/5 backdrop-blur-md shadow-md overflow-hidden transition-all hover:border-slate-300 dark:hover:border-white/20">
              {/* Top Section: Synonyms & Inline Peer Avatars */}
              {((currentCard.synonyms && currentCard.synonyms.length > 0) || uniqueFailedPeers.length > 0) && (
                <div className="w-full px-4 py-2 sm:px-6 sm:py-2.5 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 dark:from-blue-500/15 dark:to-purple-500/15 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between sm:justify-center gap-2">
                  {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="text-[9px] uppercase font-extrabold text-slate-400 dark:text-muted-foreground tracking-widest">Từ Đồng Nghĩa:</span>
                      <div className="flex items-center flex-wrap gap-1">
                        {currentCard.synonyms.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-white/90 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-200 text-[10px] sm:text-xs font-bold shadow-2xs">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Inline Peer Error Avatars */}
                  {uniqueFailedPeers.length > 0 && (
                    <div className="flex items-center -space-x-1.5 py-0.5 ml-auto sm:ml-0" title={`Học viên đã làm sai từ này: ${uniqueFailedPeers.join(', ')}`}>
                      {uniqueFailedPeers.map(peer => {
                        const colors = getStudentColors(peer);
                        return (
                          <div 
                            key={peer} 
                            title={`${peer} đã làm sai từ này`} 
                            className={`relative w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-red-500 flex items-center justify-center text-[10px] sm:text-xs font-bold shadow-sm transition-transform hover:scale-110 hover:z-20 ${colors.bg} ${colors.text}`}
                          >
                            {getStudentAvatar(peer)}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Section: Gradient Typography Vietnamese Meaning */}
              <div className="w-full px-4 py-3 sm:px-6 sm:py-4 text-center">
                <p className="text-[9px] sm:text-[10px] uppercase font-extrabold text-slate-400 dark:text-muted-foreground tracking-widest text-center mb-1">Nghĩa tiếng Việt</p>
                <p className="text-lg sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 dark:from-white dark:via-slate-100 dark:to-slate-300 bg-clip-text text-transparent leading-tight sm:leading-relaxed">
                  {currentCard.meaning}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Input Area: In-place Inline Character Diff Feedback & Active Streak Typing */}
        <div className="w-full max-w-xl md:max-w-2xl pt-3 sm:pt-4 mt-1 sm:mt-2 space-y-2 sm:space-y-4">
          <form className="w-full" onSubmit={(e) => {
            e.preventDefault();
            if (wrongTimerActive || inlineDiff) {
              handleSkipWrongDiff();
              return;
            }
            const currentFeedback = feedback[currentCard.word];
            if (currentFeedback?.show && !currentFeedback.isCorrect) {
              setFeedback(prev => ({
                ...prev,
                [currentCard.word]: { isCorrect: false, show: false }
              }));
              onAnswerChange(currentCard.word, '');
            } else {
              handleCheckSpelling();
            }
          }}>
            {/* Streak Gradient Border Wrapper (Full Width) */}
            <div className={`relative w-full ${
              !isSubmitted && streakTheme.inputBorderClass && !currentFeedback?.isCorrect
                ? `streak-input-wrapper ${streakTheme.inputBorderClass}`
                : ''
            }`}>
              <input
                ref={inputRef}
                type="text"
                value={answers[currentCard.word] || ''}
                onFocus={scrollCardIntoView}
                onChange={e => {
                  if (inlineDiff) {
                    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
                    setInlineDiff(null);
                    setWrongTimerActive(false);
                    onAnswerChange(currentCard.word, e.target.value);
                  } else {
                    onAnswerChange(currentCard.word, e.target.value);
                    if (feedback[currentCard.word]) {
                      setFeedback(prev => ({
                        ...prev,
                        [currentCard.word]: { ...prev[currentCard.word], show: false }
                      }));
                    }
                  }
                }}
                disabled={isSubmitted}
                enterKeyHint="done"
                placeholder="Nghe và gõ từ vựng (Nhấn Done để nộp)..."
                style={{
                  color: isSubmitted
                    ? undefined
                    : currentFeedback?.isCorrect
                      ? undefined
                      : streakTheme.inputColor ?? undefined,
                  caretColor: streakTheme.inputColor ?? undefined,
                }}
                className={`input-field w-full text-center font-bold tracking-wider text-base sm:text-lg md:text-xl h-11 sm:h-14 md:h-16 transition-all rounded-xl md:rounded-2xl scroll-m-24 ${
                  isSubmitted
                    ? (answers[currentCard.word] || '').trim().toLowerCase() === currentCard.word.toLowerCase()
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/5'
                      : 'border-red-400 dark:border-red-500 ring-2 ring-red-500/30 bg-red-50 dark:bg-red-500/5'
                    : currentFeedback?.isCorrect 
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/5' 
                      : (answers[currentCard.word] || '').length > 0
                        ? streakTheme.ringActive
                        : 'border-slate-200 dark:border-white/10 focus:border-[#0071e3]/60 dark:focus:border-[#0071e3]/50'}`}
              />

              {inlineDiff && (
                <div 
                  onClick={handleSkipWrongDiff}
                  className={`absolute inset-0 z-20 w-full text-center font-bold tracking-wider text-base md:text-lg h-11 sm:h-14 md:h-16 flex items-center justify-center rounded-xl md:rounded-2xl px-4 slide-up select-none gap-0.5 transition-all duration-300 cursor-pointer pointer-events-auto ${
                    inlineDiff.tokens.every(t => t.isMatch)
                      ? 'bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.3)] text-emerald-600 dark:text-emerald-400 font-extrabold'
                      : 'bg-white/95 dark:bg-slate-900/95 border-2 border-slate-300 dark:border-white/20'
                  }`}
                >
                  {inlineDiff.tokens.map((token, idx) => {
                    // 1. Ký tự gõ đúng: LUÔN hiển thị chữ cái chuẩn màu xanh Emerald sắc nét
                    if (token.isMatch) {
                      return (
                        <span key={idx} className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                          {token.targetChar}
                        </span>
                      );
                    }

                    // 2. Ký tự gõ sai - Phase 1 (red-strikethrough): Gạch ngang đỏ chữ học sinh đã nhập sai
                    if (inlineDiff.phase === 'red-strikethrough') {
                      return (
                        <span key={idx} className="text-red-600 dark:text-red-400 line-through bg-red-500/20 px-1 py-0.5 rounded font-extrabold transition-all duration-300">
                          {token.studentChar || '_'}
                        </span>
                      );
                    }

                    // 3. Ký tự gõ sai - Phase 2 (yellow-correction): Hiển thị TOÀN BỘ TỪ ĐÚNG với chữ sai màu vàng gạch chân
                    return (
                      <span key={idx} className="text-amber-600 dark:text-amber-400 font-extrabold underline decoration-amber-500 underline-offset-4 bg-amber-500/15 px-1 py-0.5 rounded transition-all duration-300">
                        {token.targetChar}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </form>

          {/* Free Mode Feedback (Wrong Answer Only) */}
          {!isSubmitted && !isRequirementWorkflow && currentFeedback?.show && !currentFeedback.isCorrect && (
            <div className="p-3.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold slide-up bg-red-500/10 dark:bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400 glow-error">
              <XCircle className="h-5 w-5" strokeWidth={1.5} /> Sai rồi. Gợi ý: {renderTieredHint(currentCard.word, answers[currentCard.word] || '', attempts[currentCard.word] || 1)}
            </div>
          )}

          {/* Submitted/Review Mode Feedback */}
          {isSubmitted && (
            <div className="w-full space-y-4 pt-4 border-t border-white/5">
              <div className="flex flex-wrap gap-4 text-sm justify-center">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
                  Math.max(0, (attemptsRecord?.[currentCard.word] || 1) - 1) === 0
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-red-500/10 dark:bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
                }`}>
                  {Math.max(0, (attemptsRecord?.[currentCard.word] || 1) - 1) === 0 ? (
                    <><span className="font-bold">✨ Chính xác ngay lần đầu</span></>
                  ) : (
                    <><span className="font-bold">🔥 Sai {Math.max(0, (attemptsRecord?.[currentCard.word] || 1) - 1)} lần</span></>
                  )}
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Đáp án đúng:</span> 
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">{currentCard.word}</span>
                </div>
              </div>
              <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4 border border-white/5 space-y-2 text-xs text-left max-w-md mx-auto text-muted-foreground animate-fade-in">
                {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                  <div>
                    <span className="font-semibold text-foreground">🔗 Đồng nghĩa: </span>
                    {Array.isArray(currentCard.synonyms) ? currentCard.synonyms.join(', ') : currentCard.synonyms}
                  </div>
                )}
                <div>
                  <span className="font-semibold text-foreground">💡 Nghĩa của từ: </span>
                  {currentCard.meaning}
                </div>
                {currentCard.example && (
                  <div>
                    <span className="font-semibold text-foreground">📝 Ví dụ: </span>
                    <span className="italic">&quot;{currentCard.example}&quot;</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Required Mode: Wrong feedback */}
          {!isSubmitted && isRequirementWorkflow && showWrongFeedback && (
            <div className="p-3.5 rounded-xl border bg-red-500/10 dark:bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400 glow-error text-sm font-bold slide-up flex flex-col items-center gap-1.5 animate-pulse">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5" strokeWidth={1.5} /> Chưa chính xác! Gợi ý đáp án:
              </div>
              <div className="text-2xl font-extrabold tracking-widest uppercase text-red-700 dark:text-red-400 mt-1">
                {renderTieredHint(currentCard.word, answers[currentCard.word] || '', attempts[currentCard.word] || 1)}
              </div>
              <div className="w-full bg-black/10 dark:bg-white/10 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-red-500 h-full animate-countdown"></div>
              </div>
            </div>
          )}

          {/* Required Mode: Repeat prompt for errors */}
          {!isSubmitted && isRequirementWorkflow && !showWrongFeedback && currentFeedback?.show && !currentFeedback.isCorrect && (
            <div className="p-3.5 rounded-xl border bg-red-500/10 dark:bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400 glow-error text-sm font-bold slide-up flex flex-col items-center gap-1">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5" strokeWidth={1.5} /> Vẫn chưa chính xác! Gợi ý đáp án:
              </div>
              <div className="text-lg font-extrabold tracking-widest uppercase text-red-700 dark:text-red-400 mt-1">
                {renderTieredHint(currentCard.word, answers[currentCard.word] || '', attempts[currentCard.word] || 1)}
              </div>
            </div>
          )}


        </div>
      </div>

      {/* Keyboard Shortcut Guide */}
      {!isSubmitted && (
        <div className="flex justify-center pt-1">
          <KeyboardShortcutGuide shortcuts={[
            { key: 'Ctrl', label: 'Nghe phát âm' },
            { key: 'Enter', label: 'Nộp / Qua từ' },
          ]} />
        </div>
      )}

      {/* Free Mode Navigation Controls */}
      {(!isRequirementWorkflow || isSubmitted) && (
        <div className="flex justify-between items-center gap-4">
          <button 
            onClick={() => { setCurrentIdx(prev => Math.max(0, prev - 1)); setFeedback({}); }} 
            disabled={currentIdx === 0} 
            className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 transition-all flex items-center gap-2 text-sm font-semibold hover-lift text-slate-700 dark:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2} /> Từ trước
          </button>
          <button 
            onClick={() => {
              if (!currentCard) return;
              if (!feedback[currentCard.word]?.show && !hasCorrectedLocally[currentCard.word]) {
                handleCheckSpelling();
                return;
              }
              if (currentIdx === roundWords.length - 1) {
                setShowEndScreen(true);
              } else {
                setCurrentIdx(prev => Math.min(roundWords.length - 1, prev + 1)); 
                setFeedback({});
              }
            }} 
            disabled={currentIdx === roundWords.length - 1 && feedback[currentCard?.word]?.show && currentFeedback?.isCorrect} 
            className="px-5 py-3 rounded-xl bg-[#0071e3]/10 border border-[#0071e3]/20 text-sky-600 dark:text-sky-400 hover:bg-[#0071e3] hover:text-white disabled:opacity-30 transition-all flex items-center gap-2 text-sm font-semibold hover-lift"
          >
            {currentIdx === roundWords.length - 1 && feedback[currentCard?.word]?.show ? 'Hoàn thành' : 'Từ tiếp theo'} <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
