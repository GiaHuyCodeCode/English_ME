'use client';

import { CoinsEarned } from '@/components/gacha/CoinsEarned';
import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, Headphones, ShieldOff } from 'lucide-react';
import { getCurrentUser, hydrateFromBackend, safeLocalStorageGet, seedIfEmpty } from '@/lib/local-store';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { VocabularyRacePreview } from '@/components/exercises/vocabulary-blocks/VocabularyRacePreview';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { HelpButton } from '@/components/onboarding/HelpButton';
import { buildHeroGateRedirect, ENABLE_RACE } from '@/lib/hero-gate';
import { finishVocabularySession, getVocabularyRacePreview, startVocabularySession, type VocabularyRacePreview as RacePreview, type VocabularyReviewMode, type VocabularyReviewSession, type VocabularySessionAnswer } from '@/lib/vocab-review';
import { reviewBacklogNote } from '@/lib/copy';
import { BffRequestError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

function StudentVocabularyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignIdParam = searchParams?.get('assignId');
  const raceRequested = searchParams?.get('race') === '1';
  const raceEnabled = Boolean(ENABLE_RACE);
  const showRaceUi = raceRequested && raceEnabled;
  const raceDisabledNotice = raceRequested && !raceEnabled;
  const opponentId = searchParams?.get('opponentId') || undefined;
  const savingRef = useRef(false);
  const startingRef = useRef(false);
  const answersRef = useRef<{ answers: VocabularySessionAnswer[]; milestonesMs?: number[] } | null>(null);
  const [studentName, setStudentName] = useState('');
  const [session, setSession] = useState<VocabularyReviewSession | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof finishVocabularySession>> | null>(null);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [startError, setStartError] = useState(false);
  const [saveError, setSaveError] = useState<'retry' | 'reload' | null>(null);
  // Arena has a single mode, same as Vocabulary Exercise (listen & type).
  const raceMode: VocabularyReviewMode = 'dictation';
  const [racePreview, setRacePreview] = useState<RacePreview | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [previewRevision, setPreviewRevision] = useState(0);

  useEffect(() => {
    seedIfEmpty();
    const user = getCurrentUser();
    setStudentName(user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student') || '');
    void hydrateFromBackend(true);
  }, []);

  useEffect(() => {
    if (assignIdParam) router.replace(`/student/assignments/${encodeURIComponent(assignIdParam)}`);
  }, [assignIdParam, router]);

  useEffect(() => {
    if (!showRaceUi || session?.id) return;
    const controller = new AbortController();
    setRacePreview(null);
    setPreviewError(false);
    getVocabularyRacePreview(raceMode, opponentId, controller.signal)
      .then((preview) => { if (!controller.signal.aborted) setRacePreview(preview); })
      .catch(() => { if (!controller.signal.aborted) setPreviewError(true); });
    return () => controller.abort();
  }, [showRaceUi, raceMode, opponentId, previewRevision, session?.id]);

  const start = async () => {
    const race = showRaceUi ? racePreview : null;
    if (startingRef.current || (showRaceUi && !race?.deckVersion)) return;
    startingRef.current = true;
    setStarting(true);
    setStartError(false);
    try {
      setSession(await startVocabularySession(showRaceUi ? raceMode : 'dictation', undefined, undefined,
        race?.deckVersion ? { ranked: true, opponentId, deckVersion: race.deckVersion } : undefined));
      setResult(null);
      setSaveError(null);
      answersRef.current = null;
    } catch (error) {
      if (error instanceof BffRequestError && error.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/student/vocabulary';
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      setStartError(true);
      if (showRaceUi) setPreviewRevision((revision) => revision + 1);
    } finally {
      startingRef.current = false;
      setStarting(false);
    }
  };

  // Both ways in (the library strip and the lobby mission) already say "start", so there is no second start button here.
  const wantsReview = !assignIdParam && !raceRequested && !session && !startError;
  useEffect(() => {
    if (wantsReview) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsReview]);

  const save = async (answers?: VocabularySessionAnswer[], milestonesMs?: number[]) => {
    if (!session?.id || savingRef.current) return;
    if (!answersRef.current && answers) answersRef.current = { answers, milestonesMs };
    if (!answersRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError(null);
    try {
      setResult(await finishVocabularySession(session.id, answersRef.current.answers, answersRef.current.milestonesMs));
      void hydrateFromBackend(true);
    } catch (error) {
      if (error instanceof BffRequestError && error.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/student/vocabulary';
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      setSaveError(error instanceof BffRequestError && [404, 409].includes(error.status) ? 'reload' : 'retry');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex items-center gap-3">
        <button type="button" className="tower-back inline-flex shrink-0 cursor-pointer"
          onClick={() => router.push('/')} aria-label="Về sảnh">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="tower-heading">{showRaceUi ? 'Đấu từ vựng' : 'Ôn từ đến hạn'}</h1>
          <p className="tower-info text-sm tabular-nums">
            {showRaceUi
              ? 'Thi đấu trên bộ từ được công bố và so tài cùng đối thủ.'
              : session?.id ? [`${session.cards.length} từ, nghe rồi gõ lại.`, reviewBacklogNote(session.remaining)].filter(Boolean).join(' ') : 'Nghe rồi gõ lại các từ tới ngày ôn.'}
          </p>
        </div>
        <HelpButton defaultTopic="srs" variant="tower" compact enableShortcut={!result} />
      </header>

      <div className="tower-paper tower-workbench space-y-5">
        {raceDisabledNotice ? (
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-rail text-foreground">
                <ShieldOff className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-foreground">Đấu trường tốc độ tạm tắt</h2>
                <p className="text-sm text-secondary-foreground">
                  Trong lúc chờ, bạn có thể ôn các từ đến hạn để nhớ lâu và tích MP nâng cấp Tướng.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button type="button" onClick={() => router.push('/student/vocabulary')} className="min-h-[44px]">
                <Headphones className="h-4 w-4" aria-hidden="true" />
                Ôn từ đến hạn
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push('/')} className="min-h-[44px]">
                Về sảnh
              </Button>
            </div>
          </Card>
        ) : (
          <>
            {session?.id ? (
              <>
                {session.ranked && <p className="text-sm font-medium">{racePreview?.title || 'Đấu từ vựng'} · {session.cards.length} từ</p>}
                {saveError && (
                  <div role="alert" className="flex flex-wrap items-center gap-3 border border-destructive/30 rounded-lg p-3 text-sm">
                    <span>{saveError === 'reload' ? 'Bộ từ đã thay đổi. Tải lại để mở phiên mới.' : 'Chưa lưu được kết quả. Câu trả lời vẫn được giữ.'}</span>
                    <Button variant="secondary" type="button" onClick={() => saveError === 'reload' ? window.location.reload() : void save()}>
                      {saveError === 'reload' ? 'Tải lại' : 'Gửi lại'}
                    </Button>
                  </div>
                )}
                {result && Boolean(session.remaining) && (
                  <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-sm">
                    <span>{reviewBacklogNote(session.remaining)}</span>
                    <Button type="button" onClick={() => setSession(null)}>Ôn đợt tiếp</Button>
                  </div>
                )}
                <VocabularyExercise
                  key={session.id}
                  vocabCards={session.cards}
                  reviewSession={session}
                  initialMode={session.mode}
                  isPracticeOnly={!session.ranked}
                  isSubmitting={saving}
                  onSubmit={(_, __, ___, review) => void save(review?.answers, review?.milestonesMs)}
                  result={result?.answers}
                  score={result?.score}
                  durationMs={result?.durationMs}
                  onRetry={() => setSession(null)}
                  coinSummary={result && <CoinsEarned reward={result.reward} answers={result.answers} />}
                />
              </>
            ) : showRaceUi ? (
              <div className="space-y-4">
                {racePreview?.deckVersion ? (
                  <VocabularyRacePreview preview={racePreview} starting={starting}
                    error={startError ? 'Chưa bắt đầu được trận đấu. Hãy thử lại.' : undefined}
                    onStart={() => void start()} />
                ) : previewError ? (
                  <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
                    Chưa tải được bộ từ đấu.
                    <Button type="button" variant="secondary" onClick={() => setPreviewRevision((revision) => revision + 1)}>Tải lại</Button>
                  </div>
                ) : (
                  <p role="status">{racePreview ? 'Chưa có bộ từ được công bố để đấu.' : 'Đang tải đấu trường…'}</p>
                )}
              </div>
            ) : session ? (
              <EmptyState icon={<Check className="h-5 w-5 text-success" />}
                title="Đã ôn xong từ đến hạn hôm nay"
                description="Từ bạn đã học sẽ quay lại khi tới ngày ôn tiếp theo."
                action={<Button type="button" onClick={() => router.push('/student/library')}>Về kho từ vựng</Button>} />
            ) : startError ? (
              <EmptyState icon={<ShieldOff className="h-5 w-5" />}
                title="Chưa tải được từ đến hạn"
                description="Kiểm tra mạng rồi thử lại."
                action={<Button type="button" loading={starting} disabled={starting} onClick={() => void start()}>Thử lại</Button>} />
            ) : (
              <p role="status" className="py-8 text-center text-sm text-secondary-foreground">Đang lấy từ đến hạn…</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function StudentVocabularyPage() {
  return (
    <HeroGateGuard>
      <Suspense fallback={null}>
        <StudentVocabularyPageContent />
      </Suspense>
    </HeroGateGuard>
  );
}
