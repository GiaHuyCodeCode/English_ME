'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, BookOpen, Calendar } from 'lucide-react';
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
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { audioManager } from '@/lib/audio';
import { VocabCardItem, LIBRARY_STAGE_CONFIG } from '@/components/ui/VocabCardItem';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { cn, parseCustomDate, toLocalDateString } from '@/lib/utils';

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
    const filterVisibleCards = () => {
      const todayStr = toLocalDateString(new Date());
      const allAssigns = getAssignments(true);
      const visibleKeys = new Set<string>();
      const hiddenKeys = new Set<string>();
      allAssigns.forEach((a) => {
        const targetSet = isAssignmentVisibleToStudent(a) ? visibleKeys : hiddenKeys;
        (a.vocabCards || []).forEach((c) => {
          if (c.id) targetSet.add(c.id);
          if (c.word) targetSet.add(c.word.trim().toLowerCase());
        });
      });
      return getVocabularyCards().filter((card) => {
        if (card.createdAt && toLocalDateString(parseCustomDate(card.createdAt)) > todayStr) {
          return false;
        }
        const wordKey = card.word?.trim().toLowerCase();
        const inHidden = hiddenKeys.has(card.id) || (wordKey ? hiddenKeys.has(wordKey) : false);
        const inVisible = visibleKeys.has(card.id) || (wordKey ? visibleKeys.has(wordKey) : false);
        return !inHidden || inVisible;
      });
    };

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

  const filteredCards = cards.filter((card) => {
    const matchesSearch =
      card.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.meaning.toLowerCase().includes(searchQuery.toLowerCase());
    const progress = findVocabProgress(progressList, card);
    const cardStage = progress ? progress.stage : 0;
    if (stageFilter === 'all') return matchesSearch;
    return matchesSearch && cardStage === stageFilter;
  });

  const stageCounts = Array.from({ length: 6 }, (_, i) => {
    return cards.filter((c) => {
      const prog = findVocabProgress(progressList, c);
      return (prog ? prog.stage : 0) === i;
    }).length;
  });

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={() => router.push('/student/lessons')}
            className="tower-back inline-flex shrink-0 cursor-pointer"
            aria-label="Về thư mục bài học"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Về thư mục</span>
          </button>
          <div className="min-w-0">
            <p className="tower-kicker mb-1">
              <span className="tower-kicker-gem" aria-hidden="true" /> Thư Viện Phép
            </p>
            <h1 className="tower-heading">Kho từ vựng</h1>
            <p className="tower-info text-sm mt-1">
              Tổng cộng <span className="font-mono">{cards.length}</span> từ vựng theo lịch Spaced Repetition.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {studentName && <span className="tower-info text-sm font-medium">{studentName}</span>}
          <Button type="button" onClick={() => router.push('/student/vocabulary')}>
            <Calendar className="size-4" aria-hidden="true" /> Ôn từ đến hạn
          </Button>
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-5">

      {/* Stage Distribution */}
      {cards.length > 0 && (
        <Card padding="md" className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground">Phân bổ theo cấp độ ghi nhớ</p>
          <div className="flex h-2.5 rounded-full overflow-hidden gap-0.5 bg-rail">
            {LIBRARY_STAGE_CONFIG.map((s, i) => {
              const pct = cards.length > 0 ? (stageCounts[i] / cards.length) * 100 : 0;
              if (pct === 0) return null;
              return (
                <div
                  key={i}
                  className={cn(s.bar, 'h-full')}
                  style={{ width: `${pct}%` }}
                  title={`${s.label}: ${stageCounts[i]} từ`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            {LIBRARY_STAGE_CONFIG.map((s, i) => {
              const active = stageFilter === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setStageFilter(active ? 'all' : i)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs transition-colors cursor-pointer',
                    active
                      ? 'border-primary bg-primary/10 text-foreground'
                      : 'border-border bg-rail text-secondary-foreground hover:text-foreground'
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full', s.bar)} />
                  <span>{s.label}</span>
                  <span className="font-mono tabular-nums text-muted-foreground">{stageCounts[i]}</span>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Search & Stage Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Tìm từ vựng hoặc nghĩa tiếng Việt..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            aria-label="Tìm kiếm từ vựng"
          />
        </div>
        <Select
          aria-label="Lọc theo cấp độ"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="sm:w-64"
        >
          <option value="all">Tất cả Stage ({cards.length} từ)</option>
          {LIBRARY_STAGE_CONFIG.map((s, i) => (
            <option key={i} value={i}>
              {s.label} ({s.interval}) — {stageCounts[i]} từ
            </option>
          ))}
        </Select>
      </div>

      {/* Cards Grid */}
      {cards.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="Thư viện từ vựng đang trống"
          description="Hãy hoàn thành một bài học từ vựng để hệ thống bắt đầu ghi nhận các thẻ từ."
        />
      ) : filteredCards.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="Không tìm thấy từ vựng phù hợp"
          description="Thử từ khóa khác hoặc đặt lại bộ lọc Stage."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStageFilter('all');
              }}
            >
              Xóa bộ lọc
            </Button>
          }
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
      </div>
    </div>
  );
}
