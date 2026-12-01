'use client';

import { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BookOpen,
  ArrowLeft,
  Check,
  Calendar,
  Layers,
  Search,
} from 'lucide-react';
import {
  getVocabularyCards,
  getStudentVocabProgress,
  VocabCard,
  VocabProgress,
  getAssignments,
  Assignment,
  findVocabProgress,
  seedIfEmpty,
  hydrateFromBackend,
  getCurrentUser,
  safeLocalStorageGet,
  parseBoolean,
} from '@/lib/local-store';
import { VocabularyRacePreview } from '@/components/exercises/vocabulary-blocks/VocabularyRacePreview';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { finishVocabularySession, getVocabularyRacePreview, startVocabularySession, type VocabularyRacePreview as RacePreview, type VocabularyReviewSession, type VocabularyReviewMode, type VocabularySessionAnswer } from '@/lib/vocab-review';
import { BffRequestError } from '@/lib/api-client';
import { audioManager } from '@/lib/audio';
import { toLocalDateString, parseCustomDate } from '@/lib/utils';
import { VocabCardItem, LIBRARY_STAGE_CONFIG } from '@/components/ui/VocabCardItem';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs } from '@/components/ui/tabs';
import { Input, Select } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';

function StudentVocabularyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignIdParam = searchParams?.get('assignId');
  const raceRequested = searchParams?.get('race') === '1';
  const requestedMode = searchParams?.get('mode') === 'test' ? 'test' : 'dictation';
  const opponentId = searchParams?.get('opponentId') || undefined;
  const isSubmittingSrsRef = useRef(false);

  const [studentName, setStudentName] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'race' | 'review' | 'library' | 'lessons'>(raceRequested ? 'race' : 'review');
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [progressList, setProgressList] = useState<VocabProgress[]>([]);
  const [lessons, setLessons] = useState<Assignment[]>([]);
  const [reviewMode, setReviewMode] = useState<VocabularyReviewMode>('test');
  const [review, setReview] = useState<VocabularyReviewSession | null>(null);
  const [reviewStarting, setReviewStarting] = useState(false);
  const [reviewStartError, setReviewStartError] = useState(false);
  const [reviewResult, setReviewResult] = useState<Awaited<ReturnType<typeof finishVocabularySession>> | null>(null);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewSaveError, setReviewSaveError] = useState<'retry' | 'reload' | null>(null);
  const reviewPayload = useRef<{ answers: VocabularySessionAnswer[]; milestonesMs?: number[] } | null>(null);
  const [raceMode, setRaceMode] = useState<VocabularyReviewMode>(requestedMode);
  const [racePreview, setRacePreview] = useState<RacePreview | null>(null);
  const [racePreviewError, setRacePreviewError] = useState(false);
  const [racePreviewRevision, setRacePreviewRevision] = useState(0);
  const [replayDeckVersion, setReplayDeckVersion] = useState<string | null>(null);
  const [rematching, setRematching] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<number | 'all'>('all');
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);

  const loadData = useCallback(() => {
    const baseCards = getVocabularyCards();
    const assignCards = getAssignments()
      .filter((a) => a.type === 'vocabulary')
      .flatMap((a) => a.vocabCards || []);
    const totalCardsMap = new Map<string, VocabCard>();
    baseCards.forEach((c) => {
      if (c.word) totalCardsMap.set(c.word.trim().toLowerCase(), c);
    });
    assignCards.forEach((c) => {
      if (c.word && !totalCardsMap.has(c.word.trim().toLowerCase())) {
        totalCardsMap.set(c.word.trim().toLowerCase(), c);
      }
    });
    setCards(Array.from(totalCardsMap.values()));

    const now = new Date();
    const todayLocalStr = toLocalDateString(now);
    setLessons(
      getAssignments().filter((a) => {
        if (parseBoolean(a.isHidden)) return false;
        if (!a.createdAt) return true;
        if (toLocalDateString(a.createdAt) <= todayLocalStr) return true;
        return parseCustomDate(a.createdAt) <= now;
      })
    );
  }, []);

  useEffect(() => {
    seedIfEmpty();
    const session = getCurrentUser();
    setStudentName(
      session?.role === 'student' ? session.displayName || session.username : safeLocalStorageGet('et_current_student') || ''
    );
    loadData();

    void hydrateFromBackend(true).then(() => loadData());
  }, [loadData]);

  useEffect(() => {
    if (!studentName) return;
    setProgressList(getStudentVocabProgress(studentName));
  }, [studentName, cards]);

  useEffect(() => {
    if (assignIdParam) router.replace(`/student/assignments/${encodeURIComponent(assignIdParam)}`);
  }, [assignIdParam, router]);

  useEffect(() => {
    if (raceRequested) {
      setActiveTab('race');
      setRaceMode(requestedMode);
      setRacePreview(null);
    }
  }, [opponentId, raceRequested, requestedMode]);

  useEffect(() => {
    if (activeTab !== 'race' || review?.id) return;
    const request = new AbortController();
    setRacePreviewError(false);
    getVocabularyRacePreview(raceMode, opponentId, request.signal)
      .then((preview) => {
        if (!request.signal.aborted) setRacePreview(preview);
      })
      .catch(() => {
        if (!request.signal.aborted) setRacePreviewError(true);
      });
    return () => request.abort();
  }, [activeTab, opponentId, raceMode, racePreviewRevision, review?.id]);

  const startReview = async (race?: RacePreview) => {
    if (reviewStarting) return;
    setReviewStarting(true);
    setReviewStartError(false);
    try {
      const mode = race?.mode ?? reviewMode;
      setReview(await startVocabularySession(mode, undefined, undefined, race?.deckVersion
        ? { ranked: true, opponentId, deckVersion: race.deckVersion }
        : undefined));
      setReviewResult(null);
      setReviewSaveError(null);
      setReplayDeckVersion(null);
      reviewPayload.current = null;
    } catch {
      setReviewStartError(true);
      if (race) setRacePreviewRevision((revision) => revision + 1);
    } finally {
      setReviewStarting(false);
    }
  };

  // Instant ranked rematch: switch the UI now, create the session in the background (same deck, same opponents).
  const quickRematch = async (previous: VocabularyReviewSession) => {
    if (!previous.deckVersion) { setReview(null); return; }
    setRematching(true);
    setReplayDeckVersion(previous.deckVersion);
    setRacePreview(null);
    setReview(null);
    try {
      const next = await startVocabularySession(previous.mode, undefined, undefined, { ranked: true, opponentId, deckVersion: previous.deckVersion });
      if (!next.id || next.deckVersion !== previous.deckVersion) throw new Error('Deck changed');
      setReview({ ...next, opponents: previous.opponents });
      setReviewResult(null);
      setReviewSaveError(null);
      setReplayDeckVersion(null);
      reviewPayload.current = null;
    } catch {
      setRacePreviewRevision((revision) => revision + 1);
    } finally {
      setRematching(false);
    }
  };

  const saveReview = async (answers?: VocabularySessionAnswer[], milestonesMs?: number[]) => {
    if (!review?.id || isSubmittingSrsRef.current) return;
    if (!reviewPayload.current && answers) reviewPayload.current = { answers, milestonesMs };
    if (!reviewPayload.current) return;
    isSubmittingSrsRef.current = true;
    setReviewSaving(true);
    setReviewSaveError(null);
    try {
      setReviewResult(await finishVocabularySession(review.id, reviewPayload.current.answers, reviewPayload.current.milestonesMs));
      void hydrateFromBackend(true).then(() => loadData());
    } catch (error) {
      setReviewSaveError(error instanceof BffRequestError && [404, 409].includes(error.status) ? 'reload' : 'retry');
    } finally {
      setReviewSaving(false);
      isSubmittingSrsRef.current = false;
    }
  };

  const handleSpeak = (text: string) => {
    audioManager.speak(
      text,
      0.9,
      undefined,
      undefined,
      undefined,
      () => setSpeakingWord(text),
      () => setSpeakingWord(null)
    );
  };

  const filteredCards = cards.filter((card) => {
    const matchesSearch =
      card.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.meaning.toLowerCase().includes(searchQuery.toLowerCase());
    const progress = findVocabProgress(progressList, card);
    const cardStage = progress ? progress.stage : 0;
    return stageFilter === 'all' ? matchesSearch : matchesSearch && cardStage === stageFilter;
  });

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            className="tower-back inline-flex shrink-0 cursor-pointer"
            onClick={() => router.push('/')}
            aria-label="Về sảnh"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Về sảnh</span>
          </button>
          <div className="min-w-0">
            <p className="tower-kicker mb-1">
              <span className="tower-kicker-gem" aria-hidden="true" /> Thư viện
            </p>
            <h1 className="tower-heading">Kệ từ vựng</h1>
            <p className="tower-info text-sm mt-1">
              Ôn các từ vựng đến hạn theo lộ trình 5 mốc ghi nhớ.
            </p>
          </div>
        </div>
        {studentName && <span className="tower-info text-sm font-medium">{studentName}</span>}
      </header>

      <div className="tower-paper tower-workbench space-y-5">

      <fieldset className="min-w-0" disabled={reviewStarting || Boolean(review?.id && !reviewResult)}>
      <Tabs
        ariaLabel="Chế độ xem từ vựng"
        value={activeTab}
        onChange={(v) => {
          if (v !== activeTab) {
            setReview(null);
            setReviewStartError(false);
            setReplayDeckVersion(null);
          }
          setActiveTab(v as typeof activeTab);
        }}
        items={[
          { id: 'race', label: 'Đua từ vựng', icon: <BookOpen className="h-4 w-4" /> },
          { id: 'review', label: 'Ôn hôm nay', icon: <Calendar className="h-4 w-4" /> },
          { id: 'library', label: 'Kho từ vựng', count: cards.length, icon: <Layers className="h-4 w-4" /> },
          { id: 'lessons', label: 'Thư mục bài', count: lessons.length, icon: <BookOpen className="h-4 w-4" /> },
        ]}
      />
      </fieldset>

      {!assignIdParam && (
        <div hidden={activeTab !== 'review' && activeTab !== 'race'} className="space-y-4">
          {review?.id ? (
            <>
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
                <span className="text-sm font-medium text-foreground">{review.ranked ? racePreview?.title || 'Đua từ vựng' : 'Phiên ôn tập'} ({review.cards.length} từ)</span>
              </div>
              {reviewSaveError && (
                <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/30 p-3 text-sm">
                  {reviewSaveError === 'reload' ? <>
                    <p>Bộ từ đã thay đổi. Tải lại để mở phiên mới.</p>
                    <Button variant="secondary" type="button" onClick={() => window.location.reload()}>Tải lại bộ từ</Button>
                  </> : <>
                    <p>{review.ranked ? 'Chưa lưu được lượt đua.' : 'Chưa lưu được lượt ôn.'} Câu trả lời vẫn được giữ.</p>
                    <Button variant="secondary" type="button" onClick={() => void saveReview()}>Gửi lại</Button>
                  </>}
                </div>
              )}
              <VocabularyExercise
                key={review.id}
                vocabCards={review.cards}
                reviewSession={review}
                initialMode={review.mode}
                hideTabs
                isSubmitting={reviewSaving}
                onSubmit={(_, __, ___, session) => void saveReview(session?.answers, session?.milestonesMs)}
                result={reviewResult?.answers}
                score={reviewResult?.score}
                durationMs={reviewResult?.durationMs}
                onRetry={() => {
                  if (review.ranked) {
                    void quickRematch(review);
                    return;
                  }
                  setReview(null);
                }}
              />
            </>
          ) : review ? (
            <EmptyState
              icon={<Check className="h-5 w-5 text-success" />}
              title="Bạn đã hoàn thành lượt ôn hôm nay"
              description="Không còn từ vựng nào đến hạn nhắc lại trong hôm nay."
              action={
                <Button variant="secondary" size="sm" onClick={() => setActiveTab('library')}>
                  Xem kho từ vựng
                </Button>
              }
            />
          ) : rematching ? (
            <div role="status" aria-live="polite" className="rounded-lg border border-border bg-rail p-4 text-sm text-secondary-foreground">
              <p className="motion-safe:animate-pulse">Đang dựng lại đấu trường, đồng hồ chỉ chạy khi sẵn sàng…</p>
            </div>
          ) : activeTab === 'race' ? (
            <div className="space-y-3">
              <fieldset disabled={reviewStarting} className="flex flex-wrap gap-x-5 gap-y-2">
                <legend className="text-sm font-semibold text-foreground">Chế độ đua</legend>
                {(['dictation', 'test'] as const).map((mode) => (
                  <label key={mode} className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="radio" name="race-mode" checked={raceMode === mode} onChange={() => {
                      setRacePreview(null);
                      setReviewStartError(false);
                      setReplayDeckVersion(null);
                      setRaceMode(mode);
                    }} />
                    {mode === 'dictation' ? 'Nghe–gõ' : 'Trắc nghiệm'}
                  </label>
                ))}
              </fieldset>
              {replayDeckVersion && racePreview?.deckVersion && replayDeckVersion !== racePreview.deckVersion && (
                <p role="status" className="text-sm text-secondary-foreground">Bộ đua đã có phiên bản mới. Xem bộ từ và đối thủ của lượt tiếp theo bên dưới.</p>
              )}
              {racePreview?.deckVersion ? (
                <VocabularyRacePreview preview={racePreview} starting={reviewStarting}
                  error={reviewStartError ? 'Chưa bắt đầu được cuộc đua. Hãy thử lại.' : undefined}
                  onStart={() => void startReview(racePreview)} />
              ) : racePreviewError ? (
                <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
                  Chưa tải được bộ đua.
                  <Button type="button" variant="secondary" onClick={() => setRacePreviewRevision((revision) => revision + 1)}>Tải lại</Button>
                </div>
              ) : (
                <p role="status" className="text-sm text-secondary-foreground">
                  {racePreview ? 'Chưa có bộ từ được công bố để đua.' : 'Đang tải bộ đua…'}
                </p>
              )}
            </div>
          ) : (
            <Card className="space-y-4">
              <fieldset disabled={reviewStarting} className="flex flex-wrap gap-x-6 gap-y-2">
                <legend className="mb-2 text-sm font-semibold text-foreground">Chế độ ôn tập</legend>
                {[['test', 'Trắc nghiệm'], ['dictation', 'Nghe–gõ']].map(([mode, label]) => (
                  <label key={mode} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="radio" name="review-mode" value={mode} checked={reviewMode === mode}
                      onChange={() => setReviewMode(mode as VocabularyReviewMode)}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
              {reviewStartError && <p role="alert" className="text-sm text-destructive">Chưa tải được từ đến hạn. Hãy thử lại.</p>}
              <Button type="button" loading={reviewStarting} disabled={reviewStarting} onClick={() => void startReview()}>
                {reviewStarting ? 'Đang tải từ đến hạn…' : reviewStartError ? 'Thử lại' : 'Bắt đầu ôn tập'}
              </Button>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder="Tìm từ vựng hoặc nghĩa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="sm:w-56"
            >
              <option value="all">Tất cả Stage</option>
              {LIBRARY_STAGE_CONFIG.map((s, i) => (
                <option key={i} value={i}>
                  {s.label} ({s.interval})
                </option>
              ))}
            </Select>
          </div>

          {filteredCards.length === 0 ? (
            <EmptyState title="Không tìm thấy từ vựng" description="Thử đổi từ khóa hoặc bộ lọc Stage." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredCards.map((c) => (
                <VocabCardItem
                  key={c.id}
                  card={c}
                  progress={findVocabProgress(progressList, c)}
                  speakingWord={speakingWord}
                  onSpeak={handleSpeak}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lessons.length === 0 ? (
            <div className="col-span-full">
              <EmptyState title="Chưa có bài học nào" />
            </div>
          ) : (
            lessons.map((lesson) => (
              <Card key={lesson.id} variant="interactive" className="flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{lesson.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {lesson.vocabCards?.length || 0} từ vựng
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => router.push(`/student/lessons/${lesson.id}`)}
                >
                  Mở bài học
                </Button>
              </Card>
            ))
          )}
        </div>
      )}
      </div>
    </div>
  );
}

export default function StudentVocabularyPage() {
  return (
    <Suspense fallback={null}>
      <StudentVocabularyPageContent />
    </Suspense>
  );
}
