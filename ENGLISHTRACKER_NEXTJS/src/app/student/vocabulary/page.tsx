'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Check, Headphones } from 'lucide-react';
import { getCurrentUser, hydrateFromBackend, safeLocalStorageGet, seedIfEmpty } from '@/lib/local-store';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { finishVocabularySession, startVocabularySession, type VocabularyReviewSession, type VocabularySessionAnswer } from '@/lib/vocab-review';
import { BffRequestError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

function StudentVocabularyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignIdParam = searchParams?.get('assignId');
  const savingRef = useRef(false);
  const answersRef = useRef<{ answers: VocabularySessionAnswer[]; milestonesMs?: number[] } | null>(null);
  const [studentName, setStudentName] = useState('');
  const [session, setSession] = useState<VocabularyReviewSession | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof finishVocabularySession>> | null>(null);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [startError, setStartError] = useState(false);
  const [saveError, setSaveError] = useState<'retry' | 'reload' | null>(null);

  useEffect(() => {
    seedIfEmpty();
    const user = getCurrentUser();
    setStudentName(user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student') || '');
    void hydrateFromBackend(true);
  }, []);

  useEffect(() => {
    if (assignIdParam) router.replace(`/student/assignments/${encodeURIComponent(assignIdParam)}`);
  }, [assignIdParam, router]);

  const start = async () => {
    if (starting) return;
    setStarting(true);
    setStartError(false);
    try {
      setSession(await startVocabularySession('dictation'));
      setResult(null);
      setSaveError(null);
      answersRef.current = null;
    } catch {
      setStartError(true);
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
            <p className="tower-kicker mb-1"><span className="tower-kicker-gem" aria-hidden="true" /> Ôn từ đến hạn</p>
            <h1 className="tower-heading">Spaced Repetition · Nghe–Chép</h1>
            <p className="tower-info text-sm mt-1">Nghe và viết lại các từ cần ôn theo lịch ghi nhớ.</p>
          </div>
        </div>
        {studentName && <span className="tower-info text-sm font-medium">{studentName}</span>}
      </header>

      <div className="tower-paper tower-workbench space-y-5">
        {!session?.id && (
          <Button variant="secondary" onClick={() => router.push('/student/library')}>
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Xem kho từ vựng trước khi ôn
          </Button>
        )}
        {session?.id ? (
          <>
            <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium">
              Nghe–Chép · {session.cards.length} từ đến hạn
            </div>
            {saveError && (
              <div role="alert" className="flex flex-wrap items-center gap-3 border border-destructive/30 rounded-lg p-3 text-sm">
                <span>{saveError === 'reload' ? 'Bộ từ đã thay đổi. Tải lại để mở phiên mới.' : 'Chưa lưu được lượt ôn. Câu trả lời vẫn được giữ.'}</span>
                <Button variant="secondary" type="button" onClick={() => saveError === 'reload' ? window.location.reload() : void save()}>
                  {saveError === 'reload' ? 'Tải lại' : 'Gửi lại'}
                </Button>
              </div>
            )}
            <VocabularyExercise
              key={session.id}
              vocabCards={session.cards}
              reviewSession={session}
              initialMode="dictation"
              hideTabs
              isPracticeOnly
              isSubmitting={saving}
              onSubmit={(_, __, ___, review) => void save(review?.answers, review?.milestonesMs)}
              result={result?.answers}
              score={result?.score}
              durationMs={result?.durationMs}
              onRetry={() => setSession(null)}
            />
          </>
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
