'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Mic, RotateCcw } from 'lucide-react';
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
import { clearAssignmentDraft, markAssignmentDraft } from '@/lib/draft-store';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { getScoreVerdict } from '@/lib/copy';
import { SentenceShadowingBlock, SentenceShadowingResult } from '@/components/exercises/vocabulary-blocks/SentenceShadowingBlock';
import { PostSubmitLeaderboardPanel } from '@/components/ui/PostSubmitLeaderboardPanel';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatTile } from '@/components/ui/stat-tile';
import { EmptyState } from '@/components/ui/empty-state';
import { GameStageShell } from '@/components/game/GameStageShell';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { BffRequestError } from '@/lib/api-client';
import { buildHeroGateRedirect } from '@/lib/hero-gate';
import { Skeleton } from '@/components/ui/skeleton';

function ResultScreen({
  results,
  sentences,
  bestScore,
  leaderboard,
  currentStudentName,
  onOpenLeaderboard,
  onRetry,
  onBack,
}: {
  results: SentenceShadowingResult[];
  sentences: DictationSentence[];
  bestScore?: number;
  leaderboard?: AssignmentLeaderboardResponse | null;
  currentStudentName?: string;
  onOpenLeaderboard?: () => void;
  onRetry: () => void;
  onBack: () => void;
}) {
  const overallScore =
    results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.accuracy, 0) / results.length) : 0;
  const displayScore = bestScore !== undefined ? bestScore : overallScore;
  const masteredCount = results.filter((r) => r.accuracy >= 80).length;
  const verdict = getScoreVerdict(displayScore);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <Card padding="lg" className="border-border-strong bg-rail text-center space-y-2.5">
        <h2 className="text-lg font-bold text-foreground">Bản ghi trong Buồng Vọng Âm</h2>
        <p className="text-4xl font-semibold font-mono tabular-nums text-foreground">
          {displayScore}
          <span className="text-lg font-normal text-muted-foreground"> / 100</span>
        </p>
        <div>
          <Badge variant={verdict.tone}>{verdict.label}</Badge>
        </div>
        {bestScore !== undefined && bestScore > overallScore && (
          <p className="text-xs text-muted-foreground">
            Điểm cao nhất đã lưu ({bestScore}đ) vẫn được giữ nguyên.
          </p>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3.5">
        <StatTile label="Đạt chuẩn (≥80%)" value={`${masteredCount}/${sentences.length}`} tone="success" />
        <StatTile label="Tổng số câu" value={sentences.length} />
      </div>

      <Card padding="none">
        <div className="px-5 py-3.5 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Chi tiết từng câu</h2>
        </div>
        <div className="divide-y divide-border max-h-80 overflow-y-auto">
          {sentences.map((s, i) => {
            const r = results.find((res) => String(res.sentenceId) === String(s.id));
            const acc = r?.accuracy ?? 0;
            const variant = acc >= 80 ? 'success' : acc >= 50 ? 'warning' : 'danger';
            return (
              <div key={s.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground">Câu {i + 1}</span>
                  </div>
                  <p className="text-sm text-foreground">{s.text}</p>
                  {r?.recognized && (
                    <p className="text-xs text-muted-foreground">Bạn nói: &ldquo;{r.recognized}&rdquo;</p>
                  )}
                  {r?.userAudioUrl && (
                    <audio controls src={r.userAudioUrl} className="h-8 w-full max-w-[240px] mt-1.5" />
                  )}
                </div>
                <Badge variant={variant}>{acc}%</Badge>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onOpenLeaderboard && (
          <Button variant="secondary" onClick={onOpenLeaderboard} className="min-h-[44px]">
            Xem bảng xếp hạng
          </Button>
        )}
        <Button variant="secondary" onClick={onRetry} className="min-h-[44px]">
          <RotateCcw className="w-4 h-4" />
          Luyện lại
        </Button>
        <Button variant="outline" onClick={onBack} className="min-h-[44px]">
          <ArrowLeft className="w-4 h-4" />
          Về sảnh
        </Button>
      </div>

      <RaceTrackLeaderboard leaderboard={leaderboard} currentStudentName={currentStudentName} />
    </div>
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

      let parsed: unknown = a.sentences || a.passage;
      if (typeof parsed === 'string') {
        try {
          parsed = JSON.parse(parsed);
        } catch {
          parsed = [];
        }
        if (typeof parsed === 'string') {
          try {
            parsed = JSON.parse(parsed);
          } catch {
            parsed = [];
          }
        }
      }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Array.isArray((parsed as any).sentences)) {
        parsed = (parsed as any).sentences;
      }
      if (Array.isArray(parsed) && parsed.length > 0) {
        setSentences(parsed as DictationSentence[]);
      }

      if (name) {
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
  }, [dictationId]);

  const handleComplete = useCallback(
    async (results: SentenceShadowingResult[]) => {
      setSubmitError(null);
      if (studentName && assignment) {
        try {
          const title =
            assignment.type === 'shadowing' ? assignment.title : `Shadowing: ${assignment.title}`;
          const saved = await submitSentenceShadowing({
            assignmentId: dictationId,
            assignmentTitle: title,
            studentName,
            results,
            durationMs: Date.now() - startTimeRef.current,
          });
          setSavedBestScore(saved.score);
          setSavedSubmission(saved);
          const isPractice = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('practice') === 'true';
          if (!isPractice) clearAssignmentDraft(dictationId, studentName);
          setShowLeaderboardModal(true);
          void fetchAssignmentLeaderboard(dictationId).then(setLeaderboard).catch(() => {});
        } catch (err: any) {
          if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
            const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/shadowing/${dictationId}`;
            router.replace(buildHeroGateRedirect(currentPath));
            return;
          }
          setSubmitError(err?.message || 'Không thể lưu kết quả luyện nói.');
        }
      }
      setFinalResults(results);
      setShowDone(true);
    },
    [dictationId, assignment, studentName, router]
  );

  const handleRetry = useCallback(() => {
    setShowDone(false);
    setFinalResults([]);
    setSubmitError(null);
    setShowLeaderboardModal(false);
    setAttemptKey((k) => k + 1);
    startTimeRef.current = Date.now();
  }, []);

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
      resultScore={showDone ? (savedBestScore ?? computedShadowScore) : null}
      errorMessage={submitError}
      onRetry={handleRetry}
      backHref="/"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {showDone ? (
          <ResultScreen
            results={finalResults}
            sentences={sentences}
            bestScore={savedBestScore}
            leaderboard={leaderboard}
            currentStudentName={studentName}
            onOpenLeaderboard={() => setShowLeaderboardModal(true)}
            onRetry={handleRetry}
            onBack={() => router.push('/')}
          />
        ) : sentences.length > 0 ? (
          <SentenceShadowingBlock
            key={`shadow-${dictationId}-${attemptKey}`}
            sentences={sentences}
            onComplete={handleComplete}
            onDraftInteraction={() => {
              const isPractice = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('practice') === 'true';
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
