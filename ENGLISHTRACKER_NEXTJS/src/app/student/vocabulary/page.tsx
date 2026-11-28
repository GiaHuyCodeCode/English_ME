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
  submitVocabularyAssignment,
  getSubmissionsByStudent,
  findVocabProgress,
  seedIfEmpty,
  syncAllFromCloud,
  safeLocalStorageGet,
  parseBoolean,
} from '@/lib/local-store';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { audioManager } from '@/lib/audio';
import { toLocalDateString, parseCustomDate } from '@/lib/utils';
import { VocabCardItem, LIBRARY_STAGE_CONFIG } from '@/components/ui/VocabCardItem';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs } from '@/components/ui/tabs';
import { Input, Select } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';

function StudentVocabularyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignIdParam = searchParams?.get('assignId');
  const isSrsParam = searchParams?.get('srs') === 'true';
  const startTimeRef = useRef<number>(Date.now());
  const isSubmittingSrsRef = useRef(false);

  const [studentName, setStudentName] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'review' | 'library' | 'lessons'>('review');
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [progressList, setProgressList] = useState<VocabProgress[]>([]);
  const [lessons, setLessons] = useState<Assignment[]>([]);
  const [reviewQueue, setReviewQueue] = useState<VocabCard[]>([]);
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
    const rawSession = safeLocalStorageGet('et_session');
    let session = null;
    try {
      session = rawSession ? JSON.parse(rawSession) : null;
    } catch { }
    setStudentName(
      session?.role === 'student' ? session.username : safeLocalStorageGet('et_current_student') || ''
    );
    loadData();

    fetch('/api/assignments')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((cloudData) => syncAllFromCloud(cloudData))
      .catch(() => { })
      .finally(() => loadData());
  }, [loadData]);

  useEffect(() => {
    if (!studentName) return;
    setProgressList(getStudentVocabProgress(studentName));
  }, [studentName, cards]);

  useEffect(() => {
    if (!studentName) return;
    if (assignIdParam && isSrsParam) {
      const isCompleted = getSubmissionsByStudent(studentName).some((s) => s.assignmentId === assignIdParam);
      if (isCompleted) {
        setReviewQueue([]);
        return;
      }
      const specificAssign = getAssignments().find((a) => a.id === assignIdParam);
      if (specificAssign?.vocabCards) {
        setReviewQueue(specificAssign.vocabCards);
        startTimeRef.current = Date.now();
        return;
      }
    }

    if (cards.length === 0) return;
    const now = new Date();
    const queue = cards.filter((card) => {
      const prog = findVocabProgress(progressList, card);
      return !prog || new Date(prog.nextReviewDate) <= now;
    });
    setReviewQueue([...queue].sort(() => Math.random() - 0.5));
    startTimeRef.current = Date.now();
  }, [progressList, cards, studentName, assignIdParam, isSrsParam]);

  const handleFinishSrsReview = async (
    answers: { word: string; studentAnswer: string; isCorrect: boolean; attempts?: number }[],
    score?: number,
    dictationScore?: number
  ) => {
    if (isSubmittingSrsRef.current) return;
    isSubmittingSrsRef.current = true;
    const todayStr = toLocalDateString(new Date());

    if (answers.length > 0) {
      const correctCount = answers.filter((a) => a.isCorrect).length;
      const finalScore = score !== undefined ? score : Math.round((correctCount / answers.length) * 100);

      if (assignIdParam) {
        await submitVocabularyAssignment({
          assignmentId: assignIdParam,
          studentName,
          score: finalScore,
          dictationScore,
          answers,
          durationMs: Date.now() - startTimeRef.current,
        });
      } else {
        const dailyReviewId = `daily-review-${todayStr}`;
        const todayReviewAssign = getAssignments().find((a) => a.id === dailyReviewId);
        const dueAssignment =
          todayReviewAssign ||
          getAssignments().find(
            (a) => a.type === 'repetition' && (a.vocabCards || []).some((c) => answers.some((va) => va.word === c.word))
          ) ||
          getAssignments().find(
            (a) =>
              (a.type === 'vocabulary' || a.type === 'repetition') &&
              (a.vocabCards || []).some((c) => answers.some((va) => va.word === c.word))
          );

        if (dueAssignment) {
          await submitVocabularyAssignment({
            assignmentId: dueAssignment.id,
            studentName,
            score: finalScore,
            dictationScore,
            answers,
            durationMs: Date.now() - startTimeRef.current,
          });
        }
      }
    }

    setReviewQueue([]);
    setProgressList(getStudentVocabProgress(studentName));
    isSubmittingSrsRef.current = false;
    router.push('/');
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
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => router.push('/')} aria-label="Quay lại bản đồ 2D">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Ôn tập Spaced Repetition</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Ôn các từ vựng đến hạn theo lộ trình 5 mốc ghi nhớ.
            </p>
          </div>
        </div>
        {studentName && <Badge variant="accent">{studentName}</Badge>}
      </header>

      <Tabs
        ariaLabel="Chế độ xem từ vựng"
        value={activeTab}
        onChange={(v) => setActiveTab(v as 'review' | 'library' | 'lessons')}
        items={[
          { id: 'review', label: 'Ôn hôm nay', count: reviewQueue.length, icon: <Calendar className="h-4 w-4" /> },
          { id: 'library', label: 'Kho từ vựng', count: cards.length, icon: <Layers className="h-4 w-4" /> },
          { id: 'lessons', label: 'Thư mục bài', count: lessons.length, icon: <BookOpen className="h-4 w-4" /> },
        ]}
      />

      {activeTab === 'review' && (
        <div>
          {reviewQueue.length === 0 ? (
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
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-surface border border-border">
                <span className="text-sm font-medium text-foreground">
                  Phiên ôn tập ({reviewQueue.length} từ)
                </span>
                <ExerciseTimer isRunning />
              </div>
              <VocabularyExercise
                vocabCards={reviewQueue}
                assignmentId={assignIdParam || 'vocabulary-srs-review'}
                isRequirementWorkflow={true}
                isRepetitionWorkflow={false}
                onSubmit={handleFinishSrsReview}
              />
            </div>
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
  );
}

export default function StudentVocabularyPage() {
  return (
    <Suspense fallback={null}>
      <StudentVocabularyPageContent />
    </Suspense>
  );
}
