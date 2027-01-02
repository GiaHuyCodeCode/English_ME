'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { AlertCircle, Mic } from 'lucide-react';
import {
  getAssignment,
  submitSentenceShadowing,
  getStudentSubmission,
  fetchAssignmentLeaderboard,
  AssignmentLeaderboardResponse,
  DictationSentence,
  ShadowingResult,
  Submission,
  safeLocalStorageGet,
  safeLocalStorageSet,
  Assignment,
  getCurrentUser,
  hydrateFromBackend,
  seedIfEmpty,
} from '@/lib/local-store';
import { generateUUID } from '@/lib/utils';
import { parseSentences } from '@/lib/lesson-audio';
import { readLessonInfo } from '@/lib/lesson-json';
import type { LessonInfo } from '@/lib/types';
import { clearAssignmentDraft, markAssignmentDraft } from '@/lib/draft-store';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { SentenceShadowingBlock, SentenceShadowingResult } from '@/components/exercises/vocabulary-blocks/SentenceShadowingBlock';
import { PostSubmitLeaderboardPanel } from '@/components/ui/PostSubmitLeaderboardPanel';
import { YoutubeEmbed } from '@/components/exercises/YoutubeEmbed';
import { ReviewSplit } from '@/components/review/ReviewSplit';
import { LessonWords } from '@/components/review/LessonWords';
import { ShadowingReview } from '@/components/review/ShadowingReview';
import { SceneTalkBlock } from '@/components/town/SceneTalkBlock';
import { isYou, sceneOf } from '@/lib/town/scene';
import { startRound } from '@/lib/town/rounds';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { PracticeNotice } from '@/components/ui/PracticeNotice';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { GameStageShell } from '@/components/game/GameStageShell';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { BffRequestError } from '@/lib/api-client';
import { buildHeroGateRedirect } from '@/lib/hero-gate';
import { Skeleton } from '@/components/ui/skeleton';

type Attempt = { results: SentenceShadowingResult[]; durationMs: number; idempotencyKey: string };

function ResultScreen({
  info,
  results,
  sentences,
  bestScore,
  leaderboard,
  currentStudentName,
  onOpenLeaderboard,
}: {
  info: LessonInfo;
  results: SentenceShadowingResult[];
  sentences: DictationSentence[];
  bestScore?: number;
  leaderboard?: AssignmentLeaderboardResponse | null;
  currentStudentName?: string;
  onOpenLeaderboard?: () => void;
}) {
  const overallScore =
    results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.accuracy, 0) / results.length) : 0;
  const masteredCount = results.filter((r) => r.accuracy >= 80).length;

  return (
    <ReviewSplit
      aside={
        <RaceTrackLeaderboard
          compact
          leaderboard={leaderboard}
          currentStudentName={currentStudentName}
          action={onOpenLeaderboard && (
            <Button variant="secondary" onClick={onOpenLeaderboard} className="min-h-[44px]">Xem hạng cả lớp</Button>
          )}
        />
      }
    >
      <div>
        <h2 className="text-xl font-bold tabular-nums text-foreground">Đọc đạt {masteredCount}/{sentences.length} câu</h2>
        <p className="mt-1 text-sm tabular-nums text-secondary-foreground">
          Một câu đạt khi khớp từ 80% trở lên.
          {bestScore !== undefined && bestScore > overallScore && ` Lần này ${overallScore} điểm, điểm cao nhất ${bestScore} vẫn được giữ.`}
        </p>
      </div>
      <ShadowingReview sentences={info.scene ? sentences.filter(isYou) : sentences} hideMeaning={Boolean(info.scene)} resultFor={(s) => results.find((r) => String(r.sentenceId) === String(s.id))} />
      <LessonWords info={info} />
    </ReviewSplit>
  );
}

export default function ShadowingExercisePage() {
  return (
    <HeroGateGuard>
      <ShadowingExercisePageContent />
    </HeroGateGuard>
  );
}

function ShadowingExercisePageContent() {
  const router = useRouter();
  const params = useParams();
  const dictationId = params?.id as string;
  const isPractice = useSearchParams().get('practice') === 'true';

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [sentences, setSentences] = useState<DictationSentence[]>([]);
  const [studentName, setStudentName] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [finalResults, setFinalResults] = useState<SentenceShadowingResult[]>([]);
  const [savedBestScore, setSavedBestScore] = useState<number | undefined>(undefined);
  const [savedSubmission, setSavedSubmission] = useState<Submission | null>(null);
  const [leaderboard, setLeaderboard] = useState<AssignmentLeaderboardResponse | null>(null);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);
  const startTimeRef = useRef(Date.now());
  const [unsaved, setUnsaved] = useState<Attempt | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const previousRef = useRef<SentenceShadowingResult[]>([]);
  const info = useMemo(() => readLessonInfo(assignment?.passage), [assignment]);

  useEffect(() => {
    let active = true;
    seedIfEmpty();
    const session = getCurrentUser();
    const name =
      session?.role === 'student'
        ? session.displayName || session.username
        : safeLocalStorageGet('et_current_student') || '';
    if (name) {
      safeLocalStorageSet('et_current_student', name);
    }
    setStudentName(name);

    const load = async () => {
      let a = getAssignment(dictationId, true);
      if (!a) {
        await hydrateFromBackend(true);
        if (!active) return;
        a = getAssignment(dictationId, true);
      }

      if (!a || (a.type !== 'dictation' && a.type !== 'shadowing') || !isAssignmentVisibleToStudent(a)) {
        setNotFound(true);
        return;
      }
      setAssignment(a);

      setSentences(parseSentences(a.sentences?.length ? a.sentences : a.passage));

      if (name && !isPractice) {
        const prevSub = getStudentSubmission(dictationId, name);
        if (prevSub) {
          setSavedBestScore(prevSub.score);
          setSavedSubmission(prevSub);
          void fetchAssignmentLeaderboard(dictationId).then((res) => { if (active) setLeaderboard(res); }).catch(() => {});
          const rawResults = prevSub.shadowingResults;
          const resultsArray = (
            Array.isArray(rawResults)
              ? rawResults
              : rawResults && typeof rawResults === 'object'
                ? Object.values(rawResults)
                : []
          ) as any[];
          setFinalResults(
            resultsArray.map((r: ShadowingResult & { sentenceId?: string | number }) => ({
              sentenceId: r.word || r.sentenceId || '',
              recognized: r.recognized,
              accuracy: r.accuracy,
              attempts: r.attempts,
              noText: r.noText,
              userAudioUrl: undefined,
            }))
          );
          setShowDone(true);
        }
      }

      startTimeRef.current = Date.now();
    };

    void load();
    return () => {
      active = false;
    };
  }, [dictationId, isPractice]);

  /** False when the learner is sent away to choose a hero first. */
  const save = async (attempt: Attempt): Promise<boolean> => {
    if (!studentName || !assignment || savingRef.current) return true;
    savingRef.current = true;
    setIsSaving(true);
    setSubmitError(null);
    try {
      const saved = await submitSentenceShadowing({
        assignmentId: dictationId,
        assignmentTitle: assignment.type === 'shadowing' ? assignment.title : `Shadowing: ${assignment.title}`,
        studentName,
        ...attempt,
      });
      setUnsaved(null);
      setSavedBestScore(saved.score);
      setSavedSubmission(saved);
      clearAssignmentDraft(dictationId, studentName);
      setShowLeaderboardModal(true);
      void fetchAssignmentLeaderboard(dictationId).then(setLeaderboard).catch(() => {});
    } catch (err: any) {
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        router.replace(buildHeroGateRedirect(window.location.pathname + window.location.search));
        return false;
      }
      setUnsaved(attempt);
      setSubmitError(err?.message || 'Không thể lưu kết quả luyện nói.');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
    return true;
  };

  const handleComplete = async (results: SentenceShadowingResult[]) => {
    if (!isPractice && !(await save({ results, durationMs: Date.now() - startTimeRef.current, idempotencyKey: generateUUID() }))) return;
    setFinalResults(results);
    setShowDone(true);
  };

  const handleRetry = useCallback(() => {
    previousRef.current = finalResults;
    setShowDone(false);
    setFinalResults([]);
    setSubmitError(null);
    setUnsaved(null);
    setShowLeaderboardModal(false);
    setAttemptKey((k) => k + 1);
    startTimeRef.current = Date.now();
  }, [finalResults]);

  if (notFound) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <Card padding="lg">
          <EmptyState
            icon={<Mic className="w-5 h-5" />}
            title="Không tìm thấy ải luyện nói"
            description="Bài học này không tồn tại hoặc đang được giáo viên tạm ẩn."
            action={<Button onClick={() => router.push('/')}>Về sảnh</Button>}
          />
        </Card>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 py-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const computedShadowScore =
    finalResults.length > 0
      ? Math.round(finalResults.reduce((sum, r) => sum + r.accuracy, 0) / finalResults.length)
      : 0;

  return (
    <GameStageShell
      title={assignment.title}
      assignmentType="shadowing"
      studentName={studentName}
      isPractice={isPractice}
      resultScore={showDone ? (unsaved ? computedShadowScore : savedBestScore ?? computedShadowScore) : null}
      onRetry={unsaved ? undefined : handleRetry}
      backHref="/"
    >
      <div className={showDone ? 'space-y-6' : 'max-w-4xl mx-auto space-y-6'}>
        {unsaved && (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-3.5">
            <p className="flex min-w-0 flex-1 basis-56 items-start gap-2 text-sm font-medium text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Chưa lưu được kết quả. {submitError} Bài đọc vẫn còn ở trang này, hãy lưu lại trước khi rời đi.</span>
            </p>
            <Button className="min-h-11" loading={isSaving} onClick={() => void save(unsaved)}>Lưu lại</Button>
          </div>
        )}
        {isPractice && !showDone && <PracticeNotice />}
        {!showDone && info.objective && !info.scene && <p className="text-sm text-secondary-foreground">Mục tiêu: {info.objective}</p>}
        {sentences[0]?.videoId && <YoutubeEmbed videoId={sentences[0].videoId} />}
        {showDone ? (
          <ResultScreen
            info={info}
            results={finalResults}
            sentences={sentences}
            bestScore={savedBestScore}
            leaderboard={leaderboard}
            currentStudentName={studentName}
            onOpenLeaderboard={isPractice ? undefined : () => setShowLeaderboardModal(true)}
          />
        ) : info.scene && sentences.some(isYou) ? (
          <SceneTalkBlock
            key={`talk-${dictationId}-${attemptKey}`}
            assignmentId={dictationId}
            sentences={sentences}
            scene={info.scene}
            objective={info.objective}
            startAt={startRound(previousRef.current)}
            onComplete={handleComplete}
            isPractice={isPractice}
            onDraftInteraction={() => {
              if (!isPractice && studentName && !showDone) {
                markAssignmentDraft(dictationId, studentName);
              }
            }}
          />
        ) : sentences.length > 0 ? (
          <SentenceShadowingBlock
            key={`shadow-${dictationId}-${attemptKey}`}
            sentences={sentences}
            shadowing={info.shadowing}
            onComplete={handleComplete}
            isPractice={isPractice}
            onDraftInteraction={() => {
              if (!isPractice && studentName && !showDone) {
                markAssignmentDraft(dictationId, studentName);
              }
            }}
          />
        ) : (
          <EmptyState
            icon={<Mic className="w-5 h-5" />}
            title="Chưa có câu luyện nói"
            description="Bài tập này hiện chưa có nội dung Shadowing."
          />
        )}
      </div>

      <PostSubmitLeaderboardPanel
        open={showDone && showLeaderboardModal}
        onClose={() => setShowLeaderboardModal(false)}
        assignmentId={dictationId}
        assignmentTitle={assignment.title}
        submission={savedSubmission}
        onRetry={handleRetry}
        refreshKey={savedSubmission?.submittedAt}
      />
    </GameStageShell>
  );
}
