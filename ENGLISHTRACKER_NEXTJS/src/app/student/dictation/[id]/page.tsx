'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import {
  Volume2,
  CheckCircle2,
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
import { clearAssignmentDraft, clearDraftText, markAssignmentDraft, readAnswerDraft, saveAnswerDraft } from '@/lib/draft-store';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { cn, generateUUID } from '@/lib/utils';
import { createSubmitKey } from '@/lib/submit-key';
import { shouldEnableAutoSubmit } from '@/lib/auto-submit';
import { useAutoSubmitCountdown } from '@/hooks/useAutoSubmitCountdown';
import { AutoSubmitCountdownBanner } from '@/components/ui/AutoSubmitCountdownBanner';
import { PostSubmitLeaderboardPanel } from '@/components/ui/PostSubmitLeaderboardPanel';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { PracticeNotice } from '@/components/ui/PracticeNotice';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { alignDictation, buildDictationHint, describeErrors } from '@/lib/dictation-scoring';
import { canPlayWhole, parseSentences } from '@/lib/lesson-audio';
import { readLessonInfo } from '@/lib/lesson-json';
import type { LessonInfo } from '@/lib/types';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { YoutubeEmbed } from '@/components/exercises/YoutubeEmbed';
import { ComprehensionStage } from '@/components/exercises/ComprehensionStage';
import { gradeComprehension, lessonPlays, usableQuestions } from '@/lib/listening-questions';
import { ReviewSplit } from '@/components/review/ReviewSplit';
import { RetryMistakesLink } from '@/components/review/RetryMistakesLink';
import { LessonWords } from '@/components/review/LessonWords';
import { SceneDictation } from '@/components/town/SceneDictation';
import { DictationSentenceReview } from '@/components/exercises/DictationSentenceReview';
import { AudioBlockedNotice, DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { GameStageShell } from '@/components/game/GameStageShell';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { BffRequestError } from '@/lib/api-client';
import { buildHeroGateRedirect } from '@/lib/hero-gate';
import { TowerAudioMeter } from '@/components/exercises/TowerAudioMeter';
import { playAttackSfx, playDamageSfx } from '@/lib/game-sfx';
import { Skeleton } from '@/components/ui/skeleton';
import { LANGUAGE } from '@/lib/language';
import { isComposing } from '@/lib/text-input';

/** The first check of a sentence decides its score; later tries only finish the sentence. */
type FirstTry = { text: string; accuracy: number; errors: string[] };

/** Unfinished work kept over a reload: sentences were already marked, so starting over would be a free retake. */
type DictationDraft = {
  firstTries: (FirstTry | null)[];
  attempts: number[];
  replays: (number | null)[];
  completed: number[];
  index: number;
  comprehension: Record<number, string> | null;
  elapsedMs: number;
};

const draftContent = (sentences: DictationSentence[], questions: unknown) => [sentences.map((s) => [s.id, s.text]), questions ?? null];

function averageScore(firstTries: (FirstTry | undefined)[], count: number): number {
  if (!count) return 0;
  return Math.round(firstTries.reduce((sum, t) => sum + (t?.accuracy ?? 0), 0) / count);
}

function ResultScreen({
  info,
  sentences,
  results,
  comprehension,
  submissions,
  leaderboard,
  currentStudentName,
  onOpenLeaderboard,
  retry,
}: {
  info: LessonInfo;
  sentences: DictationSentence[];
  results: DictationResult[];
  comprehension?: { correct: number; total: number } | null;
  submissions: Submission[];
  leaderboard?: AssignmentLeaderboardResponse | null;
  currentStudentName?: string;
  onOpenLeaderboard?: () => void;
  retry?: React.ReactNode;
}) {
  const perfect = sentences.filter((s) => (results.find((r) => String(r.sentenceId) === String(s.id))?.accuracy ?? 0) >= 100).length;

  return (
    <ReviewSplit
      aside={
        <RaceTrackLeaderboard
          compact
          submissions={submissions}
          leaderboard={leaderboard}
          currentStudentName={currentStudentName}
          action={onOpenLeaderboard && (
            <Button variant="secondary" onClick={onOpenLeaderboard} className="min-h-[44px]">Xem hạng cả lớp</Button>
          )}
        />
      }
    >
      <div>
        <h2 className="text-xl font-bold tabular-nums text-foreground">Đúng ngay {perfect}/{sentences.length} câu</h2>
        <p className="mt-1 text-sm tabular-nums text-secondary-foreground">
          Điểm tính theo lần gõ đầu tiên của từng câu.
          {comprehension && ` Nghe hiểu đúng ${comprehension.correct}/${comprehension.total} câu.`}
        </p>
      </div>
      {retry}
      <DictationSentenceReview sentences={sentences} results={results} hideMeaning={Boolean(info.scene)} />
      <LessonWords info={info} />
    </ReviewSplit>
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
  const isPractice = useSearchParams().get('practice') === 'true';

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
  const [submitKey] = useState(() => createSubmitKey(generateUUID));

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
        const draft = !isPractice && name
          ? readAnswerDraft<DictationDraft>(assignmentId, name, draftContent(parsed, a.questions))
          : null;
        if (draft) {
          setFirstTries(draft.firstTries.map((t) => t ?? undefined));
          setAttemptsByIdx(draft.attempts);
          setReplaysByIdx(draft.replays.map((n) => n ?? 0));
          setCompletedIdx(new Set(draft.completed));
          setCurrentIdx(draft.index);
          setCompAnswers(draft.comprehension);
          startTimeRef.current = Date.now() - draft.elapsedMs;
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [assignmentId, isPractice]);

  useEffect(() => {
    if (isPractice || showDone || !studentName || !assignment || !sentences.length) return;
    if (!firstTries.some(Boolean) && !compAnswers) return;
    saveAnswerDraft(assignmentId, studentName, draftContent(sentences, assignment.questions), {
      firstTries: firstTries.map((t) => t ?? null),
      attempts: attemptsByIdx,
      replays: replaysByIdx,
      completed: Array.from(completedIdx),
      index: currentIdx,
      comprehension: compAnswers,
      elapsedMs: Date.now() - startTimeRef.current,
    } satisfies DictationDraft);
  }, [assignmentId, assignment, isPractice, showDone, studentName, sentences, firstTries, attemptsByIdx, replaysByIdx, completedIdx, currentIdx, compAnswers]);

  const info = useMemo(() => readLessonInfo(assignment?.passage), [assignment]);
  const scene = info.scene;
  // Lessons with comprehension questions start with a whole-passage listen; it needs the lesson's own audio file.
  const questions = useMemo(() => usableQuestions(assignment?.questions), [assignment]);
  const needsComp = questions.length > 0 && compAnswers === null && !showDone && canPlayWhole(sentences);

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
    if (isPractice) {
      setShowDone(true);
      return;
    }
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
        idempotencyKey: submitKey.keyFor([results, compAnswers]),
      });
      submitKey.reset();
      // Before the mounted check: work that was handed in must not come back, even if the page was left meanwhile.
      if (studentName) clearDraftText(assignmentId, studentName);
      if (!isMounted.current) return;
      if (studentName) clearAssignmentDraft(assignmentId, studentName);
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
  }, [assignmentId, compAnswers, isPractice, isSubmitting, questions, results, router, sentences.length, studentName, submitKey]);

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

        // In a scene the line stays up, with its stressed words and phonetics, until the learner goes on.
        if (!scene && newCompleted.size < sentences.length) setCurrentIdx(nextUndone(currentIdx, newCompleted));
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

  const nextUndone = (from: number, done: Set<number>) => {
    let next = from + 1;
    while (next < sentences.length && done.has(next)) next++;
    if (next >= sentences.length) {
      next = 0;
      while (next < sentences.length && done.has(next)) next++;
    }
    return next;
  };

  const type = (value: string) => {
    if (feedback === 'correct') return;
    setInput(value);
    if (feedback === 'wrong') setFeedback(null);
    if (!isPractice && studentName && !showDone && value.trim()) markAssignmentDraft(assignmentId, studentName);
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
    submitKey.reset();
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
  const hasWholeAudio = canPlayWhole(sentences);

  // Only how many missed it: a classmate's mistakes are not for the class to read by name.
  const missedBy = new Set(
    getSubmissions()
      .filter((s) => s.assignmentId === assignmentId && s.studentName !== studentName
        && (s.dictationResults?.find((r) => r.sentenceId === currentSentence?.id)?.accuracy ?? 100) < 100)
      .map((s) => s.studentName),
  ).size;

  const finishControls = (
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
                      {isPractice ? 'Xem kết quả' : 'Hoàn thành & Nộp bài'}
                    </Button>
                  )}
                </div>
  );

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
      isPractice={isPractice}
      resultScore={showDone ? computedTotalScore : null}
      liveProgress={progress}
      errorMessage={submitError}
      onRetry={handleRestart}
      backHref="/"
    >
      <div className="space-y-5">
        {isPractice && !showDone && <PracticeNotice />}
        {!showDone && info.objective && <p className="text-sm text-secondary-foreground">{scene ? '' : 'Mục tiêu: '}{info.objective}</p>}
        {sentences[0]?.videoId && <YoutubeEmbed videoId={sentences[0].videoId} />}
        {!showDone && !needsComp && !scene && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="tabular-nums">
              Câu {currentIdx + 1} / {sentences.length} · Đã xong {completedIdx.size}/{sentences.length}
            </span>
            <span className="flex items-center gap-2">
              <ExerciseTimer isRunning />
              {sentences.length > 0 && (
                <Button variant="outline" size="sm" className="min-h-[44px] lg:hidden" onClick={() => setIsMobileMapOpen(true)}>
                  <Grid className="h-3.5 w-3.5" aria-hidden="true" />
                  Sơ đồ
                </Button>
              )}
            </span>
          </div>
        )}

        {showDone ? (
          <ResultScreen
            info={info}
            sentences={sentences}
            results={results}
            comprehension={compAnswers && gradeComprehension(questions, compAnswers)}
            submissions={getSubmissions().filter((s) => s.assignmentId === assignmentId)}
            leaderboard={leaderboard}
            currentStudentName={studentName}
            onOpenLeaderboard={isPractice ? undefined : () => setShowLeaderboardModal(true)}
            retry={<RetryMistakesLink submission={savedSubmission} assignment={assignment} />}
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Main Bench */}
            {scene && currentSentence ? (
              <div className="lg:col-span-9">
                <SceneDictation
                  scene={scene}
                  sentence={currentSentence}
                  index={currentIdx}
                  total={sentences.length}
                  doneCount={completedIdx.size}
                  input={input}
                  feedback={feedback}
                  hint={hint}
                  completed={completedIdx.has(currentIdx)}
                  speaking={isSpeaking}
                  speed={speed}
                  inputRef={inputRef}
                  placeholder={`Nhập câu ${LANGUAGE.name}...`}
                  onInput={type}
                  onCheck={handleCheck}
                  onRetry={handleRetry}
                  onNext={() => { setInput(''); setCurrentIdx(nextUndone(currentIdx, completedIdx)); }}
                  onReplay={replayCurrent}
                  onPlayAll={hasWholeAudio ? () => playWhole(sentences, speed) : undefined}
                  onSpeed={setSpeed}
                  onMap={() => { inputRef.current?.blur(); setIsMobileMapOpen(true); }}
                  onBack={() => router.push('/')}
                  notice={(audioBlocked || audioSource === 'device' || submitError) && (
                    <div className="shrink-0 text-xs">
                      {submitError && <p role="alert" className="font-semibold text-destructive">{submitError}</p>}
                      {audioBlocked && <AudioBlockedNotice video={Boolean(currentSentence.videoId)} button="nút loa" />}
                      {audioSource === 'device' && <DeviceVoiceNotice />}
                    </div>
                  )}
                  footer={isAllSentencesDone && finishControls}
                />
              </div>
            ) : (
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
                  {audioSource === 'device' && <DeviceVoiceNotice />}
                  {audioBlocked && <AudioBlockedNotice video={Boolean(currentSentence?.videoId)} button="nút loa" />}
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
                  onChange={(e) => type(e.target.value)}
                  disabled={feedback === 'correct' || completedIdx.has(currentIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isComposing(e) && input.trim() && feedback !== 'correct' && !completedIdx.has(currentIdx)) {
                      handleCheck();
                    }
                  }}
                  placeholder={`Nhập câu ${LANGUAGE.name}...`}
                  className={cn(
                    'h-12 text-base',
                    feedback === 'correct' && 'border-success bg-success/8',
                    feedback === 'wrong' && 'border-destructive bg-destructive/8 animate-shake'
                  )}
                />

                {missedBy > 0 && (
                  <p className="text-sm text-secondary-foreground">Câu khó: {missedBy} bạn trong lớp từng gõ sai câu này.</p>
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

              {isAllSentencesDone && finishControls}

              <KeyboardShortcutGuide
                shortcuts={[
                  { key: 'Ctrl', label: 'Nghe lại' },
                  { key: 'Enter', label: 'Kiểm tra' },
                ]}
              />
            </Card>
            )}

            {/* Desktop Sentence Rail */}
            <Card className="hidden lg:block lg:col-span-3 lg:sticky lg:top-6 space-y-4">
              <div className="space-y-2.5">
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
        onRetry={handleRestart}
        refreshKey={savedSubmission?.submittedAt}
      />
    </GameStageShell>
  );
}
