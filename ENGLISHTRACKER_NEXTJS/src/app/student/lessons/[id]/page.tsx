'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Search,
  Layers,
  Headphones,
  FileText,
  LayoutGrid,
  Mic,
} from 'lucide-react';
import {
  getAssignment,
  Assignment,
  Submission,
  getStudentNames,
  getStudentSubmission,
  getStudentVocabProgress,
  findVocabProgress,
  safeLocalStorageGet,
  hydrateFromBackend,
  seedIfEmpty,
  VocabProgress,
} from '@/lib/local-store';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { audioManager } from '@/lib/audio';
import { VocabCardItem } from '@/components/ui/VocabCardItem';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { HelpButton } from '@/components/onboarding/HelpButton';

const STUDY_MODES = [
  { id: 'flashcard', label: 'Flashcard', desc: 'Lật thẻ ghi nhớ', Icon: Layers },
  { id: 'synonym', label: 'Đồng nghĩa', desc: 'Đoán từ qua gợi ý', Icon: BookOpen },
  { id: 'test', label: 'Kiểm tra', desc: 'Trắc nghiệm nhanh', Icon: FileText },
  { id: 'dictation', label: 'Nghe chép', desc: 'Nghe và gõ lại', Icon: Headphones },
  { id: 'game_match', label: 'Nối từ', desc: 'Ghép cặp từ & nghĩa', Icon: LayoutGrid },
  { id: 'shadowing', label: 'Shadowing', desc: 'Luyện phát âm', Icon: Mic },
];

export default function LessonDetailPage() {
  return (
    <HeroGateGuard>
      <LessonDetailPageContent />
    </HeroGateGuard>
  );
}

function LessonDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [result, setResult] = useState<Submission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progressList, setProgressList] = useState<VocabProgress[]>([]);

  useEffect(() => {
    let active = true;
    seedIfEmpty();
    const load = async () => {
      let a = getAssignment(id, true);
      if (!a) {
        await hydrateFromBackend(true);
        if (!active) return;
        a = getAssignment(id, true);
      }
      if (!a || !isAssignmentVisibleToStudent(a) || (a.type !== 'vocabulary' && a.type !== 'repetition') || !a.vocabCards?.length) {
        setBlockedMessage('Bài học từ vựng chưa sẵn sàng');
        return;
      }
      setAssignment(a);

      const saved = safeLocalStorageGet('et_current_student') || '';
      if (saved) {
        const existing = getStudentSubmission(id, saved);
        if (existing) setResult(existing);
        setProgressList(getStudentVocabProgress(saved));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [id, router]);

  // After a finished practice run: Esc / H goes back to the lobby (R = retry lives in VocabularyExercise).
  useEffect(() => {
    if (!result) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'h') router.push('/');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result, router]);

  if (blockedMessage) {
    return (
      <div className="tower-paper tower-workbench max-w-lg mx-auto my-8">
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title={blockedMessage}
          description="Chọn một bài từ vựng đang hiển thị và có nội dung để tự luyện."
          action={
            <Button onClick={() => router.replace('/student/lessons')}>
              Về thư mục bài học
            </Button>
          }
        />
      </div>
    );
  }

  if (!assignment) return null;

  const vocabCards = assignment.vocabCards || [];
  const filteredCards = vocabCards.filter(
    (c) =>
      c.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.meaning.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSpeak = (text: string) => {
    setSpeakingWord(text);
    const timer = setTimeout(() => setSpeakingWord((prev) => (prev === text ? null : prev)), 2000);
    audioManager.speak(
      text,
      0.85,
      undefined,
      undefined,
      undefined,
      () => setSpeakingWord(text),
      () => {
        clearTimeout(timer);
        setSpeakingWord(null);
      }
    );
  };

  const openMode = (mode: string) => {
    setActiveMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVocabularySubmit = (
    answers: { word: string; studentAnswer: string; isCorrect: boolean; attempts?: number }[],
    customScore?: number
  ) => {
    // Flashcard has no score: finishing it flows straight into the multiple-choice quiz.
    if (activeMode === 'flashcard') {
      setResult(null);
      openMode('test');
      return;
    }
    setIsSubmitting(true);
    try {
      const studentName = safeLocalStorageGet('et_current_student') || getStudentNames()[0] || 'Unknown';
      const score =
        customScore !== undefined
          ? customScore
          : answers.length > 0
            ? Math.round((answers.filter((a) => a.isCorrect).length / answers.length) * 100)
            : 0;

      setResult({
        id: 'mock-' + Date.now(),
        assignmentId: id,
        assignmentTitle: assignment.title,
        studentName,
        assignmentType: assignment.type,
        score,
        vocabAnswers: answers.map((a) => ({ ...a, correctAnswer: a.word })),
        submittedAt: new Date().toISOString(),
        durationMs: 0,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (activeMode) {
    const modeLabel = STUDY_MODES.find((m) => m.id === activeMode)?.label || 'Luyện tập';
    return (
      <div className="space-y-5 pb-10">
        <header className="tower-room-header space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" size="sm" className="tower-back" onClick={() => setActiveMode(null)}>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Chọn cách ôn khác
            </Button>
            <HelpButton defaultTopic="submit" variant="tower" compact enableShortcut={!result} />
          </div>
          <p className="tower-kicker">{modeLabel}</p>
          <h1 className="tower-heading">{assignment.title}</h1>
        </header>

        <div className="tower-paper tower-workbench">
          <VocabularyExercise
            key={activeMode}
            vocabCards={vocabCards}
            assignmentId={id}
            initialMode={activeMode as any}
            isRequirementWorkflow={false}
            hideTabs
            onSubmit={handleVocabularySubmit}
            isSubmitting={isSubmitting}
            result={result?.vocabAnswers}
            score={result?.score}
            durationMs={result?.durationMs}
            isPracticeOnly={true}
            onRetry={() => setResult(null)}
            onTabChange={(mode) => {
              setActiveMode(mode);
              setResult(null);
            }}
          />
        </div>

        {activeMode === 'test' && result && (
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/student/assignments/${id}`} className="tower-stage-action tower-cta inline-flex min-h-11 items-center">
              Làm bài ở Bảng nhiệm vụ
            </Link>
            <span className="text-xs text-muted-foreground">
              Phím tắt: <kbd className="rounded border border-border px-1">R</kbd> làm lại · <kbd className="rounded border border-border px-1">Esc</kbd> về sảnh
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Button variant="outline" size="icon" className="tower-back shrink-0" onClick={() => router.push('/student/lessons')} aria-label="Về thư mục bài học">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <p className="tower-kicker mb-1">Kệ từ vựng</p>
            <h1 className="tower-heading">{assignment.title}</h1>
            <p className="tower-info text-sm mt-1 tabular-nums">
              Tổng cộng {vocabCards.length} từ vựng
            </p>
          </div>
        </div>
        <HelpButton defaultTopic="submit" variant="tower" compact enableShortcut={!result} />
      </header>

      {/* Study Modes */}
      <section className="tower-paper tower-workbench space-y-3">
        <Button className="w-full justify-between" onClick={() => openMode('flashcard')}>
          <span>Học theo lộ trình: Flashcard → Trắc nghiệm</span>
          <Layers className="h-4 w-4" aria-hidden="true" />
        </Button>
        <h2 className="text-base font-semibold text-foreground">Chọn chế độ ôn tập</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {STUDY_MODES.map(({ id: mId, label, desc, Icon }) => (
            <button
              key={mId}
              type="button"
              onClick={() => openMode(mId)}
              className="p-4 rounded-lg bg-surface border border-border hover:border-primary/60 hover:bg-surface-elevated/60 flex flex-col items-start gap-2.5 text-left transition-colors cursor-pointer"
            >
              <div className="h-9 w-9 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-primary">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Word List */}
      <section className="tower-paper tower-workbench space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">Danh sách từ vựng</h2>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Tìm từ hoặc nghĩa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              aria-label="Tìm từ vựng trong bài"
            />
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="Không tìm thấy từ vựng"
            description="Thử tìm với từ khóa khác."
          />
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
      </section>
    </div>
  );
}
