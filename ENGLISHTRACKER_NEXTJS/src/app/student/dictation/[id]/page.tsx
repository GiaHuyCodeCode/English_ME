'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Volume2,
  CheckCircle2,
  X,
  Headphones,
  RotateCcw,
  AlertCircle,
  Grid,
  Lightbulb,
} from 'lucide-react';
import {
  getAssignment,
  submitDictation,
  getSubmissions,
  fetchAssignmentLeaderboard,
  getStudentAvatar,
  AssignmentLeaderboardResponse,
  DictationResult,
  DictationSentence,
  Submission,
  Assignment,
  getCurrentUser,
  hydrateFromBackend,
  safeLocalStorageGet,
  safeLocalStorageSet,
  seedIfEmpty,
} from '@/lib/local-store';
import { clearAssignmentDraft, markAssignmentDraft } from '@/lib/draft-store';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { getScoreVerdict } from '@/lib/copy';
import { cn } from '@/lib/utils';
import { shouldEnableAutoSubmit } from '@/lib/auto-submit';
import { useAutoSubmitCountdown } from '@/hooks/useAutoSubmitCountdown';
import { AutoSubmitCountdownBanner } from '@/components/ui/AutoSubmitCountdownBanner';
import { PostSubmitLeaderboardPanel } from '@/components/ui/PostSubmitLeaderboardPanel';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { alignDictation, buildDictationHint, describeErrors } from '@/lib/dictation-scoring';
import { parseSentences, wholeClip } from '@/lib/lesson-audio';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { YoutubeEmbed } from '@/components/exercises/YoutubeEmbed';
import { ComprehensionStage } from '@/components/exercises/ComprehensionStage';
import { lessonPlays, savedComprehension, usableQuestions } from '@/lib/listening-questions';
import { DictationSentenceReview } from '@/components/exercises/DictationSentenceReview';
import { DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { GameStageShell } from '@/components/game/GameStageShell';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { BffRequestError } from '@/lib/api-client';
import { buildHeroGateRedirect } from '@/lib/hero-gate';
import { TowerAudioMeter } from '@/components/exercises/TowerAudioMeter';
import { playAttackSfx, playDamageSfx } from '@/lib/game-sfx';
import { Skeleton } from '@/components/ui/skeleton';

/** The first check of a sentence decides its score; later tries only finish the sentence. */
type FirstTry = { text: string; accuracy: number; errors: string[] };

function averageScore(firstTries: (FirstTry | undefined)[], count: number): number {
  if (!count) return 0;
  return Math.round(firstTries.reduce((sum, t) => sum + (t?.accuracy ?? 0), 0) / count);
}

function ResultScreen({
  sentences,
  results,
  totalScore,
  comprehension,
  submissions,
  leaderboard,
  currentStudentName,
  onOpenLeaderboard,
  onRestart,
  onBack,
}: {
  sentences: DictationSentence[];
  results: DictationResult[];
  totalScore: number;
  comprehension?: { correct: number; total: number } | null;
  submissions: Submission[];
  leaderboard?: AssignmentLeaderboardResponse | null;
  currentStudentName?: string;
  onOpenLeaderboard?: () => void;
  onRestart: () => void;
  onBack: () => void;
}) {
  const verdict = getScoreVerdict(totalScore);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card padding="lg" className="border-border-strong bg-rail text-center space-y-3">
        <h2 className="text-lg font-bold text-foreground">Bản ghi trong Phòng Vọng Âm</h2>
        <p className="text-4xl font-semibold font-mono tabular-nums text-foreground">
          {totalScore}
          <span className="text-lg font-normal text-muted-foreground"> / 100</span>
        </p>
        <div>
          <Badge variant={verdict.tone}>{verdict.label}</Badge>
        </div>
        {comprehension && (
          <p className="text-sm text-muted-foreground">
            Nghe hiểu: <span className="font-semibold text-foreground">{comprehension.correct}/{comprehension.total}</span> câu đúng
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          {onOpenLeaderboard && (
            <Button variant="secondary" size="sm" onClick={onOpenLeaderboard} className="min-h-[44px]">
              Xem bảng xếp hạng
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onRestart} className="min-h-[44px]">
            <RotateCcw className="h-4 w-4" />
            Luyện lại
          </Button>
          <Button size="sm" onClick={onBack} className="min-h-[44px]">
            Về sảnh
          </Button>
        </div>
      </Card>

      <Card padding="none">
        <h2 className="border-b border-border px-5 py-4 text-base font-semibold text-foreground">Từng câu của bạn</h2>
        <DictationSentenceReview sentences={sentences} results={results} />
      </Card>

      <RaceTrackLeaderboard submissions={submissions} leaderboard={leaderboard} currentStudentName={currentStudentName} />
    </div>
  );
}

export default function DictationExercisePage() {
  return (
    <HeroGateGuard>
      <DictationExercisePageContent />
    </HeroGateGuard>
  );
}

function DictationExercisePageContent() {
  const router = useRouter();
  const params = useParams();
  const assignmentId = params?.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('');
  const [sentences, setSentences] = useState<DictationSentence[]>([]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [attemptsByIdx, setAttemptsByIdx] = useState<number[]>([]);
  const [firstTries, setFirstTries] = useState<(FirstTry | undefined)[]>([]);
  const [replaysByIdx, setReplaysByIdx] = useState<number[]>([]);
  const [completedIdx, setCompletedIdx] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<'wrong' | 'correct' | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [compAnswers, setCompAnswers] = useState<Record<number, string> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedSubmission, setSavedSubmission] = useState<Submission | null>(null);
  const [leaderboard, setLeaderboard] = useState<AssignmentLeaderboardResponse | null>(null);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const { play, playWhole, stop: stopAudio, isPlaying: isSpeaking, source: audioSource, blocked: audioBlocked } = useSentenceAudio();
  const [speed, setSpeed] = useState(1.0);
  const [isMobileMapOpen, setIsMobileMapOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  const isMounted = useRef(true);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    seedIfEmpty();
    startTimeRef.current = Date.now();
    const session = getCurrentUser();
    const name =
      session?.role === 'student'
        ? session.displayName || session.username
        : safeLocalStorageGet('et_current_student') || '';
    if (name) safeLocalStorageSet('et_current_student', name);
    setStudentName(name);

    const load = async () => {
      let a = getAssignment(assignmentId, true);
      if (!a) {
        await hydrateFromBackend(true);
        if (!active) return;
        a = getAssignment(assignmentId, true);
      }
      if (!a || a.type !== 'dictation' || !isAssignmentVisibleToStudent(a)) {
        setNotFound(true);
        return;
      }
      setAssignment(a);

      const parsed = parseSentences(a.sentences?.length ? a.sentences : a.passage);
      if (parsed.length > 0) {
        setSentences(parsed);
        setAttemptsByIdx(Array(parsed.length).fill(0));
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [assignmentId]);

  // Lessons with comprehension questions start with a whole-passage listen; it needs the lesson's own audio file.
  const questions = useMemo(() => usableQuestions(assignment?.questions), [assignment]);
  const needsComp = questions.length > 0 && compAnswers === null && !showDone && wholeClip(sentences) !== null;

  const speakCurrent = useCallback(() => {
    if (sentences[currentIdx]) play(sentences[currentIdx], speed);
  }, [sentences, currentIdx, speed, play]);

  const replayCurrent = useCallback(() => {
    // Replays after the first check no longer say anything about the first try.
    if (!firstTries[currentIdx]) {
      setReplaysByIdx((prev) => {
        const next = [...prev];
        next[currentIdx] = (next[currentIdx] || 0) + 1;
        return next;
      });
    }
    speakCurrent();
  }, [currentIdx, firstTries, speakCurrent]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' && !e.repeat && !showDone && !needsComp) replayCurrent();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDone, needsComp, replayCurrent]);

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (sentences.length > 0 && !showDone && !needsComp) {
      timer = setTimeout(() => {
        if (isMounted.current) speakCurrent();
      }, 400);
      if (inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [currentIdx, sentences.length, showDone, needsComp, speakCurrent]);

  const results = useMemo<DictationResult[]>(
    () =>
      sentences.map((s, i) => ({
        sentenceId: typeof s.id === 'number' || !Number.isNaN(Number(s.id)) ? Number(s.id) : String(s.id),
        studentText: firstTries[i]?.text ?? '',
        accuracy: firstTries[i]?.accuracy ?? 0,
        errors: firstTries[i]?.errors ?? [],
        replayCount: replaysByIdx[i] || 0,
      })),
    [sentences, firstTries, replaysByIdx],
  );

  const handleSubmitAll = useCallback(async () => {
    if (hasSubmittedRef.current || isSubmitting || sentences.length === 0) return;
    hasSubmittedRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const sub = await submitDictation({
        assignmentId,
        studentName,
        results,
        durationMs: Date.now() - startTimeRef.current,
        details: { scoringVersion: 2 },
        quizAnswers: compAnswers ? questions.map((q) => ({ questionId: q.id, studentAnswer: compAnswers[q.id] ?? '' })) : undefined,
      });
      if (!isMounted.current) return;
      if (studentName) {
        const isPractice = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('practice') === 'true';
        if (!isPractice) clearAssignmentDraft(assignmentId, studentName);
      }
      setSavedSubmission(sub);
      setShowDone(true);
      setShowLeaderboardModal(true);
      void fetchAssignmentLeaderboard(assignmentId)
        .then((res) => { if (isMounted.current) setLeaderboard(res); })
        .catch(() => {});
    } catch (err: any) {
      hasSubmittedRef.current = false;
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/dictation/${assignmentId}`;
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      if (isMounted.current) {
        setSubmitError(err?.message || 'Không thể lưu kết quả Dictation. Vui lòng thử lại.');
      }
    } finally {
      if (isMounted.current) setIsSubmitting(false);
    }
  }, [assignmentId, compAnswers, isSubmitting, questions, results, router, sentences.length, studentName]);

  const isAllSentencesDone = sentences.length > 0 && completedIdx.size >= sentences.length;
  const {
    secondsLeft,
    isActive: isAutoSubmitActive,
    cancel: cancelAutoSubmit,
    submitNow,
    resetCancel,
  } = useAutoSubmitCountdown({
    enabled: shouldEnableAutoSubmit({ type: 'dictation', isFinished: isAllSentencesDone }),
    isReady: isAllSentencesDone,
    isSubmitting,
    isSubmitted: showDone,
    durationSec: 0,
    onAutoSubmit: () => { void handleSubmitAll(); },
  });

  const handleCheck = () => {
    const sentence = sentences[currentIdx];
    if (!sentence || !input.trim()) return;

    const check = alignDictation(sentence.text, input);
    setFirstTries((prev) => {
      if (prev[currentIdx]) return prev;
      const next = [...prev];
      next[currentIdx] = { text: input.trim(), accuracy: check.accuracy, errors: describeErrors(check.ops) };
      return next;
    });

    if (check.perfect) {
      stopAudio();
      playAttackSfx();
      setFeedback('correct');
      const newCompleted = new Set(completedIdx);
      newCompleted.add(currentIdx);
      setCompletedIdx(newCompleted);

      setTimeout(() => {
        if (!isMounted.current) return;
        setFeedback(null);
        setInput('');

        if (newCompleted.size < sentences.length) {
          let nextIdx = currentIdx + 1;
          while (nextIdx < sentences.length && newCompleted.has(nextIdx)) nextIdx++;
          if (nextIdx >= sentences.length) {
            nextIdx = 0;
            while (nextIdx < sentences.length && newCompleted.has(nextIdx)) nextIdx++;
          }
          setCurrentIdx(nextIdx);
        }
      }, 950);
    } else {
      playDamageSfx();
      setFeedback('wrong');
      setAttemptsByIdx((prev) => {
        const u = [...prev];
        u[currentIdx] = (u[currentIdx] || 0) + 1;
        return u;
      });
    }
  };

  const handleRetry = () => {
    setFeedback(null);
    setInput('');
    speakCurrent();
    setTimeout(() => {
      if (isMounted.current && inputRef.current) inputRef.current.focus({ preventScroll: true });
    }, 80);
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setInput('');
    setAttemptsByIdx(Array(sentences.length).fill(0));
    setFirstTries([]);
    setReplaysByIdx([]);
    setCompletedIdx(new Set());
    setFeedback(null);
    setShowDone(false);
    setCompAnswers(null);
    setSavedSubmission(null);
    setShowLeaderboardModal(false);
    setSubmitError(null);
    hasSubmittedRef.current = false;
    resetCancel();
    startTimeRef.current = Date.now();
  };

  const handleJump = (i: number) => {
    if (showDone) return;
    setCurrentIdx(i);
    setFeedback(null);
    setInput('');
    setIsMobileMapOpen(false);
  };

  const progress = sentences.length > 0 ? Math.round((completedIdx.size / sentences.length) * 100) : 0;
  const currentSentence = sentences[currentIdx];

  const hint =
    feedback === 'wrong' && currentSentence
      ? buildDictationHint(currentSentence.text, input, attemptsByIdx[currentIdx] || 0)
      : null;
  const hasWholeAudio = wholeClip(sentences) !== null;

  const failedPeers = getSubmissions()
    .filter((s) => s.assignmentId === assignmentId)
    .filter((sub) => {
      const r = sub.dictationResults?.find((res) => res.sentenceId === currentSentence?.id);
      return r && r.accuracy < 100;
    })
    .map((sub) => sub.studentName);
  const uniqueFailedPeers = Array.from(new Set(failedPeers));

  if (notFound) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <Card padding="lg">
          <EmptyState
            icon={<Headphones className="h-5 w-5" />}
            title="Không tìm thấy ải nghe chép"
            description="Bài học này không tồn tại hoặc đang được giáo viên tạm ẩn."
            action={<Button onClick={() => router.push('/')}>Về sảnh</Button>}
          />
        </Card>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto py-8">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  const computedTotalScore = averageScore(firstTries, sentences.length);

  return (
    <GameStageShell
      title={assignment.title}
      assignmentType="dictation"
      studentName={studentName}
      resultScore={showDone ? computedTotalScore : null}
      liveProgress={progress}
      errorMessage={submitError}
      onRetry={handleRestart}
      backHref="/"
    >
      <div className="space-y-5">
        {!showDone && sentences[0]?.videoId && <YoutubeEmbed videoId={sentences[0].videoId} />}
        {!showDone && !needsComp && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="tabular-nums">
              Câu {currentIdx + 1} / {sentences.length} · Đã xong {completedIdx.size}/{sentences.length}
            </span>
            <ExerciseTimer isRunning />
          </div>
        )}

        {showDone ? (
          <ResultScreen
            sentences={sentences}
            results={results}
            totalScore={computedTotalScore}
            comprehension={savedComprehension(savedSubmission?.details)}
            submissions={getSubmissions().filter((s) => s.assignmentId === assignmentId)}
            leaderboard={leaderboard}
            currentStudentName={studentName}
            onOpenLeaderboard={() => setShowLeaderboardModal(true)}
            onRestart={handleRestart}
            onBack={() => router.push('/')}
          />
      ) : needsComp ? (
        <ComprehensionStage sentences={sentences} questions={questions} plays={lessonPlays(assignment.questions)} onFinish={setCompAnswers} />
      ) : sentences.length === 0 ? (
        <EmptyState
          icon={<Headphones className="h-5 w-5" />}
          title="Chưa có dữ liệu câu nghe"
          description="Bài tập này hiện chưa có danh sách câu Dictation."
        />
      ) : (
        <>
          {/* Mobile Progress Strip */}
          <div className="lg:hidden flex items-center justify-between gap-3 p-3 rounded-lg bg-surface border border-border">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-muted-foreground">Tiến độ</span>
                <span className="font-mono font-medium text-foreground">
                  {completedIdx.size}/{sentences.length} ({progress}%)
                </span>
              </div>
              <Progress value={progress} />
            </div>
            <Button variant="outline" size="sm" onClick={() => setIsMobileMapOpen(true)}>
              <Grid className="h-3.5 w-3.5" />
              Sơ đồ
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Main Bench */}
            <Card padding="lg" className="lg:col-span-9 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-foreground">Bàn giải mã âm thanh</h2>
                <div className="flex items-center gap-2">
                  <label htmlFor="dictation-speed" className="text-xs text-muted-foreground">
                    Tốc độ phát
                  </label>
                  <select
                    id="dictation-speed"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="min-h-11 px-2 rounded-md bg-surface-elevated border border-border text-sm font-mono text-foreground"
                  >
                    <option value={0.75}>0.75x</option>
                    <option value={1.0}>1.0x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                  </select>
                </div>
              </div>

              {/* Audio Player Control */}
              <div className="grid min-h-32 items-center gap-3 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-4 text-[color:var(--tower-text)] sm:grid-cols-[auto_1fr] sm:gap-5">
                <button
                  type="button"
                  onClick={replayCurrent}
                  disabled={isSpeaking}
                  aria-label="Nghe câu hiện tại"
                  className={cn(
                    'mx-auto flex h-14 w-14 items-center justify-center rounded-md border-2 transition-colors cursor-pointer',
                    isSpeaking
                      ? 'border-[var(--tower-gold)] bg-[var(--tower-gold)] text-[color:var(--tower-ink)]'
                      : 'border-[#836442] bg-[#322b39] text-[color:var(--tower-gold)] hover:border-[var(--tower-gold)]'
                  )}
                >
                  <Volume2 className="h-7 w-7" />
                </button>
                <div className="grid justify-items-center gap-1 text-center sm:justify-items-start sm:text-left">
                  <span className="text-sm font-semibold" role="status">{isSpeaking ? 'Đang phát' : 'Nghe câu mẫu'}</span>
                  <TowerAudioMeter active={isSpeaking} />
                  <div className="flex flex-wrap items-center justify-center gap-x-4 sm:justify-start">
                    <button
                      type="button"
                      onClick={replayCurrent}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-[color:var(--tower-gold)] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Nghe lại
                    </button>
                    {hasWholeAudio && (
                      <button
                        type="button"
                        onClick={() => playWhole(sentences, speed)}
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-[color:var(--tower-gold)] hover:underline cursor-pointer"
                      >
                        <Headphones className="h-3 w-3" />
                        Nghe cả đoạn
                      </button>
                    )}
                  </div>
                  {audioSource === 'device' && <DeviceVoiceNotice />}
                  {audioBlocked && <p role="status" className="text-xs font-medium text-warning">Trình duyệt chưa tự phát video. Bấm nút phát trên video, hoặc bấm Nghe lại.</p>}
                </div>
              </div>

              {/* Input & Peers */}
              <div className="space-y-2.5">
                <label htmlFor="dictation-answer" className="block text-sm font-medium text-secondary-foreground">
                  Gõ lại câu bạn nghe được
                </label>
                <Input
                  id="dictation-answer"
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => {
                    if (feedback !== 'correct') {
                      const val = e.target.value;
                      setInput(val);
                      if (feedback === 'wrong') setFeedback(null);
                      const isPractice = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('practice') === 'true';
                      if (!isPractice && studentName && !showDone && val.trim()) {
                        markAssignmentDraft(assignmentId, studentName);
                      }
                    }
                  }}
                  disabled={feedback === 'correct' || completedIdx.has(currentIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && input.trim() && feedback !== 'correct' && !completedIdx.has(currentIdx)) {
                      handleCheck();
                    }
                  }}
                  placeholder="Nhập câu tiếng Anh..."
                  className={cn(
                    'h-12 text-base',
                    feedback === 'correct' && 'border-success bg-success/8',
                    feedback === 'wrong' && 'border-destructive bg-destructive/8 animate-shake'
                  )}
                />

                {uniqueFailedPeers.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground pt-1">
                    <span>Bạn từng gặp lỗi ở câu này:</span>
                    {uniqueFailedPeers.map((peer) => (
                      <Badge key={peer} variant="danger" title={`${peer} từng làm sai câu này`}>
                        {getStudentAvatar(peer)}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Feedback */}
              {feedback === 'correct' && (
                <div role="status" className="flex items-center gap-2.5 p-3.5 rounded-md bg-success/12 border border-success/30 text-success text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="font-medium">Chính xác. Đang cập nhật tiến độ.</span>
                </div>
              )}

              {feedback === 'wrong' && (
                <div className="space-y-3">
                  <div role="status" className="p-3.5 rounded-md bg-destructive/12 border border-destructive/30 space-y-2">
                    <div className="flex items-center gap-2 text-destructive text-sm font-medium">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Chưa khớp hoàn toàn, hãy nghe lại và kiểm tra từng từ.</span>
                    </div>
                    {hint && (
                      <div className="flex items-start gap-2 text-xs text-warning bg-warning/10 border border-warning/25 rounded-md px-3 py-2">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span className="font-mono tracking-wide">{hint}</span>
                      </div>
                    )}
                  </div>
                  <Button variant="secondary" className="w-full" onClick={handleRetry}>
                    <RotateCcw className="h-4 w-4" />
                    Nghe lại và thử lại
                  </Button>
                </div>
              )}

              {feedback === null && !completedIdx.has(currentIdx) && (
                <Button className="w-full" disabled={!input.trim()} onClick={handleCheck}>
                  <CheckCircle2 className="h-4 w-4" />
                  Kiểm tra
                </Button>
              )}

              {completedIdx.has(currentIdx) && feedback !== 'correct' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 py-2.5 rounded-md bg-success/12 border border-success/30 text-success text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    Đã hoàn thành câu này
                  </div>
                  {currentSentence?.text && (
                    <div className="p-3.5 rounded-md bg-rail border border-border space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Câu chuẩn</p>
                      <p className="text-sm font-medium text-foreground">{currentSentence.text}</p>
                    </div>
                  )}
                  {currentSentence?.translation && (
                    <div className="p-3.5 rounded-md bg-rail border border-border space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Nghĩa tiếng Việt</p>
                      <p className="text-sm text-foreground">{currentSentence.translation}</p>
                    </div>
                  )}
                </div>
              )}

              {isAllSentencesDone && (
                <div className="space-y-3">
                  <AutoSubmitCountdownBanner
                    secondsLeft={secondsLeft}
                    isActive={isAutoSubmitActive}
                    isSubmitting={isSubmitting}
                    onSubmitNow={submitNow}
                    onCancel={cancelAutoSubmit}
                  />
                  {!isAutoSubmitActive && (
                    <Button
                      type="button"
                      size="lg"
                      className="w-full min-h-[44px]"
                      disabled={isSubmitting}
                      loading={isSubmitting}
                      onClick={() => { void handleSubmitAll(); }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Hoàn thành &amp; Nộp bài
                    </Button>
                  )}
                </div>
              )}

              <KeyboardShortcutGuide
                shortcuts={[
                  { key: 'Ctrl', label: 'Nghe lại' },
                  { key: 'Enter', label: 'Kiểm tra' },
                ]}
              />
            </Card>

            {/* Desktop Sentence Rail */}
            <Card className="hidden lg:block lg:col-span-3 lg:sticky lg:top-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">Tiến độ bài</span>
                  <span className="font-mono text-primary tabular-nums">{progress}%</span>
                </div>
                <Progress value={progress} />
                <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                  <span>Đã xong: {completedIdx.size}</span>
                  <span>Còn lại: {sentences.length - completedIdx.size}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-border space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground">Danh sách câu</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {sentences.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleJump(i)}
                      aria-current={i === currentIdx ? 'step' : undefined}
                      aria-label={`Câu ${i + 1}${completedIdx.has(i) ? ', đã hoàn thành' : ''}`}
                      className={cn(
                        'min-h-11 rounded-md text-xs font-mono font-medium border transition-colors cursor-pointer tabular-nums',
                        completedIdx.has(i)
                          ? 'bg-success/15 text-success border-success/35'
                          : i === currentIdx
                            ? 'bg-primary/15 text-primary border-primary'
                            : 'bg-rail text-muted-foreground border-border hover:text-foreground'
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Mobile Sentence Map Dialog */}
          <Dialog
            open={isMobileMapOpen}
            onClose={() => setIsMobileMapOpen(false)}
            title="Sơ đồ câu nghe chép"
            description={`${completedIdx.size}/${sentences.length} câu đã hoàn thành`}
            maxWidthClass="max-w-sm"
          >
            <div className="grid grid-cols-5 gap-2">
              {sentences.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleJump(i)}
                  aria-current={i === currentIdx ? 'step' : undefined}
                  aria-label={`Câu ${i + 1}${completedIdx.has(i) ? ', đã hoàn thành' : ''}`}
                  className={cn(
                    'h-11 rounded-md text-xs font-mono font-medium border transition-colors cursor-pointer tabular-nums',
                    completedIdx.has(i)
                      ? 'bg-success/15 text-success border-success/35'
                      : i === currentIdx
                        ? 'bg-primary/15 text-primary border-primary'
                        : 'bg-rail text-muted-foreground border-border'
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </Dialog>
        </>
      )}
      </div>

      <PostSubmitLeaderboardPanel
        open={showDone && showLeaderboardModal}
        onClose={() => setShowLeaderboardModal(false)}
        assignmentId={assignmentId}
        assignmentTitle={assignment.title}
        submission={savedSubmission}
        onRetry={handleRetry}
        refreshKey={savedSubmission?.submittedAt}
      />
    </GameStageShell>
  );
}
