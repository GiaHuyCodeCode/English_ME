'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, BookOpen, ChevronRight, FileText, Headphones, Layers, ListChecks, Mic, PencilLine, RefreshCw, ScrollText } from 'lucide-react';
import { getAssignments, hydrateFromBackend, seedIfEmpty, type Assignment } from '@/lib/local-store';
import type { AssignmentType } from '@/lib/types';
import { getPracticeHref, isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { parseCustomDate } from '@/lib/utils';
import { FilePdf } from '@/components/ui/FilePdf';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';

const categories = [
  { type: 'vocabulary', title: 'Luyện từ vựng', task: 'Học từ qua thẻ, nghe chép, nối từ và phát âm.', Icon: BookOpen },
  { type: 'repetition', title: 'Ôn tập lặp lại', task: 'Ôn các từ trong bài theo nhiều cách ghi nhớ.', Icon: RefreshCw },
  { type: 'vocab_context', title: 'Từ vựng ngữ cảnh', task: 'Đọc đoạn văn và điền từ đúng vào ngữ cảnh.', Icon: ScrollText },
  { type: 'multiple_choice', title: 'Trắc nghiệm tự luyện', task: 'Luyện trả lời câu hỏi và xem giải thích.', Icon: ListChecks },
  { type: 'rewrite_vocab', title: 'Viết lại câu', task: 'Viết lại câu bằng từ khóa được gợi ý.', Icon: PencilLine },
  { type: 'dictation', title: 'Nghe chép', task: 'Nghe câu tiếng Anh rồi gõ lại nội dung.', Icon: Headphones },
  { type: 'shadowing', title: 'Luyện nói', task: 'Nghe mẫu và luyện phát âm theo.', Icon: Mic },
  { type: 'grammar', title: 'Tài liệu ngữ pháp', task: 'Đọc tài liệu PDF và học phần lý thuyết.', Icon: FilePdf },
] satisfies { type: AssignmentType; title: string; task: string; Icon: React.ComponentType<{ className?: string }> }[];

export default function LessonsPage() {
  const router = useRouter();
  const [lessons, setLessons] = useState<Assignment[]>([]);
  const [selectedType, setSelectedType] = useState<AssignmentType | null>(null);

  useEffect(() => {
    let active = true;
    seedIfEmpty();
    const load = () => {
      if (!active) return;
      setLessons(getAssignments().filter(isAssignmentVisibleToStudent)
        .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime()));
    };
    load();
    void hydrateFromBackend().then(load, load);
    return () => { active = false; };
  }, []);

  const selectedCategory = categories.find((category) => category.type === selectedType);
  const selectedLessons = lessons.filter((lesson) => lesson.type === selectedType);

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button type="button" onClick={() => selectedType ? setSelectedType(null) : router.push('/')}
            className="tower-back inline-flex shrink-0 cursor-pointer"
            aria-label={selectedType ? 'Về các thể loại luyện tập' : 'Về sảnh'}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{selectedType ? 'Các thể loại' : 'Về sảnh'}</span>
          </button>
          <PixelCharacter studentName="Học viên" direction="down" scale={1.5} />
          <div className="min-w-0">
            <p className="tower-kicker mb-1"><span className="tower-kicker-gem" aria-hidden="true" /> Đảo Tự Luyện</p>
            <h1 className="tower-heading">{selectedCategory?.title || 'Thư mục bài học & tài liệu'}</h1>
            <p className="tower-info text-sm mt-1">
              {selectedCategory?.task || 'Chọn thể loại để tự luyện, đọc tài liệu hoặc xem kho từ vựng.'}
            </p>
          </div>
        </div>
      </header>

      <div className="tower-paper tower-workbench">
        {selectedType ? (
          selectedLessons.length === 0 ? (
            <EmptyState icon={<FileText className="h-5 w-5" />} title="Chưa có nội dung cho thể loại này"
              description="Khi giáo viên thêm nội dung, bạn có thể luyện tập tại đây."
              action={<Button variant="secondary" onClick={() => setSelectedType(null)}>Xem các thể loại</Button>} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedLessons.map((lesson) => (
                <Card key={lesson.id} variant="interactive" className="flex cursor-pointer flex-col justify-between gap-4"
                  onClick={() => router.push(getPracticeHref(lesson))}>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">{lesson.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1">{selectedCategory?.task}</p>
                  </div>
                  <Button variant="secondary" size="sm" className="w-full justify-between"
                    onClick={(e) => { e.stopPropagation(); router.push(getPracticeHref(lesson)); }}>
                    <span>{lesson.type === 'grammar' ? 'Đọc tài liệu' : 'Bắt đầu tự luyện'}</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Card>
              ))}
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card variant="interactive" className="flex cursor-pointer flex-col justify-between gap-4" onClick={() => router.push('/student/library')}>
              <div className="space-y-3">
                <Layers className="h-6 w-6 text-primary" aria-hidden="true" />
                <div><h2 className="text-base font-semibold text-foreground">Kho từ vựng</h2>
                  <p className="text-xs text-muted-foreground mt-1">Tra cứu từ đã học và theo dõi mức độ ghi nhớ.</p></div>
              </div>
              <Button variant="secondary" size="sm" className="w-full justify-between" onClick={(e) => { e.stopPropagation(); router.push('/student/library'); }}>
                <span>Xem kho từ</span><ChevronRight className="h-4 w-4" />
              </Button>
            </Card>
            <Card variant="interactive" className="flex cursor-pointer flex-col justify-between gap-4" onClick={() => router.push('/student/listening-errors')}>
              <div className="space-y-3">
                <AlertCircle className="h-6 w-6 text-primary" aria-hidden="true" />
                <div><h2 className="text-base font-semibold text-foreground">Sổ lỗi nghe</h2>
                  <p className="text-xs text-muted-foreground mt-1">Xem mình hay nghe sai kiểu nào và luyện lại các câu đó.</p></div>
              </div>
              <Button variant="secondary" size="sm" className="w-full justify-between" onClick={(e) => { e.stopPropagation(); router.push('/student/listening-errors'); }}>
                <span>Mở sổ lỗi</span><ChevronRight className="h-4 w-4" />
              </Button>
            </Card>
            {categories.map(({ type, title, task, Icon }) => (
              <Card key={type} variant="interactive" className="flex cursor-pointer flex-col justify-between gap-4" onClick={() => setSelectedType(type)}>
                <div className="space-y-3">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <div><h2 className="text-base font-semibold text-foreground">{title}</h2>
                    <p className="text-xs text-muted-foreground mt-1">{task}</p></div>
                </div>
                <Button variant="secondary" size="sm" className="w-full justify-between" onClick={(e) => { e.stopPropagation(); setSelectedType(type); }}>
                  <span>Xem nội dung ({lessons.filter((lesson) => lesson.type === type).length})</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
