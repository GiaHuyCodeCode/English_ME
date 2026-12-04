'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Check, Headphones } from 'lucide-react';
import { getCurrentUser, hydrateFromBackend, safeLocalStorageGet, seedIfEmpty } from '@/lib/local-store';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { VocabularyRacePreview } from '@/components/exercises/vocabulary-blocks/VocabularyRacePreview';
import { finishVocabularySession, getVocabularyRacePreview, startVocabularySession, type VocabularyRacePreview as RacePreview, type VocabularyReviewMode, type VocabularyReviewSession, type VocabularySessionAnswer } from '@/lib/vocab-review';
import { BffRequestError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

function StudentVocabularyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignIdParam = searchParams?.get('assignId');
  const raceRequested = searchParams?.get('race') === '1';
  const requestedMode = searchParams?.get('mode') === 'test' ? 'test' : 'dictation';
  const opponentId = searchParams?.get('opponentId') || undefined;
  const savingRef = useRef(false);
  const answersRef = useRef<{ answers: VocabularySessionAnswer[]; milestonesMs?: number[] } | null>(null);
  const [studentName, setStudentName] = useState('');
  const [session, setSession] = useState<VocabularyReviewSession | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof finishVocabularySession>> | null>(null);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [startError, setStartError] = useState(false);
  const [saveError, setSaveError] = useState<'retry' | 'reload' | null>(null);
  const [raceMode, setRaceMode] = useState<VocabularyReviewMode>(requestedMode);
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
    if (!raceRequested || session?.id) return;
    const controller = new AbortController();
    setRacePreview(null);
    setPreviewError(false);
    getVocabularyRacePreview(raceMode, opponentId, controller.signal)
      .then((preview) => { if (!controller.signal.aborted) setRacePreview(preview); })
      .catch(() => { if (!controller.signal.aborted) setPreviewError(true); });
    return () => controller.abort();
  }, [raceRequested, raceMode, opponentId, previewRevision, session?.id]);

  const start = async () => {
    const race = raceRequested ? racePreview : null;
    if (starting || (raceRequested && !race?.deckVersion)) return;
    setStarting(true);
    setStartError(false);
    try {
      setSession(await startVocabularySession(raceRequested ? raceMode : 'dictation', undefined, undefined,
        race?.deckVersion ? { ranked: true, opponentId, deckVersion: race.deckVersion } : undefined));
      setResult(null);
      setSaveError(null);
      answersRef.current = null;
    } catch {
      setStartError(true);
      if (raceRequested) setPreviewRevision((revision) => revision + 1);
    } finally {
      setStarting(false);
    }
  };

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
      setSaveError(error instanceof BffRequestError && [404, 409].includes(error.status) ? 'reload' : 'retry');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <button type="button" className="tower-back inline-flex shrink-0 cursor-pointer"
            onClick={() => router.push('/')} aria-label="Về sảnh">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Về sảnh</span>
          </button>
          <div className="min-w-0">
            <p className="tower-kicker mb-1"><span className="tower-kicker-gem" aria-hidden="true" /> {raceRequested ? 'Đấu trường' : 'Ôn từ đến hạn'}</p>
            <h1 className="tower-heading">{raceRequested ? 'Đấu từ vựng' : 'Spaced Repetition · Nghe–Chép'}</h1>
            <p className="tower-info text-sm mt-1">{raceRequested ? 'Thi đấu trên bộ từ được công bố và so tài cùng đối thủ.' : 'Nghe và viết lại các từ cần ôn theo lịch ghi nhớ.'}</p>
          </div>
        </div>
        {studentName && <span className="tower-info text-sm font-medium">{studentName}</span>}
      </header>

      <div className="tower-paper tower-workbench space-y-5">
        {!raceRequested && !session?.id && (
          <Button variant="secondary" onClick={() => router.push('/student/library')}>
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Xem kho từ vựng trước khi ôn
          </Button>
        )}
        {session?.id ? (
          <>
            <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium">
              {session.ranked ? racePreview?.title || 'Đấu từ vựng' : 'Nghe–Chép'} · {session.cards.length} từ
            </div>
            {saveError && (
              <div role="alert" className="flex flex-wrap items-center gap-3 border border-destructive/30 rounded-lg p-3 text-sm">
                <span>{saveError === 'reload' ? 'Bộ từ đã thay đổi. Tải lại để mở phiên mới.' : 'Chưa lưu được kết quả. Câu trả lời vẫn được giữ.'}</span>
                <Button variant="secondary" type="button" onClick={() => saveError === 'reload' ? window.location.reload() : void save()}>
                  {saveError === 'reload' ? 'Tải lại' : 'Gửi lại'}
                </Button>
              </div>
            )}
            <VocabularyExercise
              key={session.id}
              vocabCards={session.cards}
              reviewSession={session}
              initialMode={session.mode}
              hideTabs
              isPracticeOnly={!session.ranked}
              isSubmitting={saving}
              onSubmit={(_, __, ___, review) => void save(review?.answers, review?.milestonesMs)}
              result={result?.answers}
              score={result?.score}
              durationMs={result?.durationMs}
              onRetry={() => setSession(null)}
            />
          </>
        ) : raceRequested ? (
          <div className="space-y-4">
            <fieldset disabled={starting} className="flex flex-wrap gap-x-5 gap-y-2">
              <legend className="text-sm font-semibold">Chế độ đấu</legend>
              {(['dictation', 'test'] as const).map((mode) => (
                <label key={mode} className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="radio" name="race-mode" checked={raceMode === mode} onChange={() => {
                    setRacePreview(null);
                    setStartError(false);
                    setRaceMode(mode);
                  }} />
                  {mode === 'dictation' ? 'Nghe–gõ' : 'Trắc nghiệm'}
                </label>
              ))}
            </fieldset>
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
            description="Bạn có thể xem lại từ đã học trong kho từ vựng." />
        ) : (
          <Card className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold"><Headphones className="h-4 w-4" /> Nghe–Chép từ đến hạn</div>
            {startError && <p role="alert" className="text-sm text-destructive">Chưa tải được từ đến hạn. Hãy thử lại.</p>}
            <Button type="button" loading={starting} disabled={starting} onClick={() => void start()}>
              {starting ? 'Đang tải từ đến hạn…' : 'Bắt đầu ôn tập'}
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function StudentVocabularyPage() {
  return <Suspense fallback={null}><StudentVocabularyPageContent /></Suspense>;
}
