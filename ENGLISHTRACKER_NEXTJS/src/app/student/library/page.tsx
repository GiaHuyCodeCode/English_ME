'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, BookOpen } from 'lucide-react';
import {
  getAssignments,
  getVocabularyCards,
  getStudentVocabProgress,
  hydrateFromBackend,
  seedIfEmpty,
  VocabCard,
  VocabProgress,
  findVocabProgress,
  safeLocalStorageGet,
} from '@/lib/local-store';
import { visibleLibraryCards } from '@/lib/vocab-library';
import { audioManager } from '@/lib/audio';
import { WordRow } from '@/components/ui/WordRow';
import { MEMORY_STAGES, isWordDue, reviewMinutes } from '@/lib/memory-stages';
import { PERSONAL_DUE_CAP } from '@/lib/lobby-schedule';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

export default function VocabularyLibraryPage() {
  const router = useRouter();
  const [studentName, setStudentName] = useState<string>('');
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [progressList, setProgressList] = useState<VocabProgress[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<'all' | number>('all');
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);

  useEffect(() => {
    seedIfEmpty();
    const filterVisibleCards = () => visibleLibraryCards(getVocabularyCards(), getAssignments(true));

    const rawSession = safeLocalStorageGet('et_session');
    let session = null;
    try {
      session = rawSession ? JSON.parse(rawSession) : null;
    } catch { }
    if (session?.role === 'student') {
      setStudentName(session.displayName || session.username);
    } else {
      setStudentName(safeLocalStorageGet('et_current_student') || '');
    }
    setCards(filterVisibleCards());
    void hydrateFromBackend().then((ok) => {
      if (ok) setCards(filterVisibleCards());
    });
  }, []);

  useEffect(() => {
    if (!studentName) return;
    setProgressList(getStudentVocabProgress(studentName));
  }, [studentName, cards]);

  const handleSpeak = (text: string) => {
    setSpeakingWord(text);
    const timer = setTimeout(() => {
      setSpeakingWord((prev) => (prev === text ? null : prev));
    }, 2000);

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

  const query = searchQuery.trim().toLowerCase();
  const stageOf = (card: VocabCard) => Math.max(0, Math.min(5, Math.trunc(findVocabProgress(progressList, card)?.stage ?? 0)));
  const filteredCards = cards.filter((card) =>
    (card.word.toLowerCase().includes(query) || card.meaning.toLowerCase().includes(query))
    && (stageFilter === 'all' || stageOf(card) === stageFilter));
  const stageCounts = MEMORY_STAGES.map((_, stage) => cards.filter((card) => stageOf(card) === stage).length);
  const due = progressList.filter((p) => isWordDue(p)).length;
  const dueNow = Math.min(due, PERSONAL_DUE_CAP);

  return (
    <div className="space-y-5">
      <header className="tower-room-header flex items-center gap-3">
        <button type="button" onClick={() => router.push('/student/lessons')} className="tower-back inline-flex shrink-0 cursor-pointer" aria-label="Về thư mục bài học">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="tower-heading">Kho từ vựng</h1>
          <p className="tower-info text-sm tabular-nums">{cards.length} từ, đã thuộc {stageCounts[5]}</p>
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-5">
        {cards.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="Kho từ vựng đang trống"
            description="Hoàn thành một bài từ vựng, các từ trong bài sẽ xuất hiện ở đây."
          />
        ) : (
          <>
            <section aria-label="Ôn từ đến hạn" className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
              <div className="min-w-0">
                <h2 className="text-lg font-bold tabular-nums">{dueNow > 0 ? `Hôm nay ôn ${dueNow} từ, khoảng ${reviewMinutes(dueNow)} phút` : 'Hôm nay không có từ đến hạn'}</h2>
                <p className="mt-0.5 text-sm text-secondary-foreground">
                  {due > dueNow ? `Còn ${due - dueNow} từ nữa để lượt sau.` : dueNow > 0 ? 'Nghe từ rồi gõ lại, từ nào nhớ sẽ lên chặng.' : 'Từ bạn đã học sẽ tự quay lại khi tới ngày ôn.'}
                </p>
              </div>
              {dueNow > 0 && (
                <Button type="button" className="min-h-[44px] max-sm:w-full" onClick={() => router.push('/student/vocabulary')}>Bắt đầu ôn</Button>
              )}
            </section>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" role="group" aria-label="Lọc theo chặng ghi nhớ">
              {MEMORY_STAGES.map((stage, i) => (
                <button
                  key={stage.label}
                  type="button"
                  aria-pressed={stageFilter === i}
                  onClick={() => setStageFilter(stageFilter === i ? 'all' : i)}
                  className={cn(
                    'min-h-[60px] cursor-pointer rounded-md border px-2.5 py-2 text-left transition-colors',
                    stageFilter === i ? 'border-primary bg-primary/10' : 'border-border hover:border-border-strong',
                  )}
                >
                  <span className="block text-lg font-bold leading-tight tabular-nums">{stageCounts[i]}</span>
                  <span className="block text-xs text-secondary-foreground">{stage.label}</span>
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="text"
                placeholder="Tìm từ hoặc nghĩa tiếng Việt"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 pl-9"
                aria-label="Tìm kiếm từ vựng"
              />
            </div>

            {filteredCards.length === 0 ? (
              <EmptyState
                icon={<Search className="h-5 w-5" />}
                title="Không có từ nào khớp"
                description="Thử từ khóa khác hoặc bỏ lọc chặng."
                action={<Button variant="outline" className="min-h-[44px]" onClick={() => { setSearchQuery(''); setStageFilter('all'); }}>Xem tất cả</Button>}
              />
            ) : (
              <ul className="border-t border-border">
                {filteredCards.map((c) => (
                  <WordRow key={c.id} card={c} progress={findVocabProgress(progressList, c)} speaking={speakingWord === c.word} onSpeak={handleSpeak} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
