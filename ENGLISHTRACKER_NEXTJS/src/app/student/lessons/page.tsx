'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, RotateCcw, BookOpen, ChevronRight, FileText, Headphones, Layers, ListChecks, NotebookText, MessageCircle, Mic, PencilLine, RefreshCw, ScrollText, Lightbulb } from 'lucide-react';
import { getAssignments, hydrateFromBackend, seedIfEmpty, type Assignment } from '@/lib/local-store';
import type { LessonKind } from '@/lib/types';
import { countAssignmentItems, getPracticeHref, isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { getMistakes } from '@/lib/student-practice';
import { formatDDMMYYYY, parseCustomDate } from '@/lib/utils';
import { lessonKind } from '@/lib/writing-grade';
import { FilePdf } from '@/components/ui/FilePdf';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { LANGUAGE } from '@/lib/language';

const categories = [
  { type: 'vocabulary', title: 'Luyện từ vựng', task: 'Học từ qua thẻ, nghe chép, nối từ và phát âm.', Icon: BookOpen },
  { type: 'repetition', title: 'Ôn tập lặp lại', task: 'Ôn các từ trong bài theo nhiều cách ghi nhớ.', Icon: RefreshCw },
  { type: 'vocab_context', title: 'Từ vựng ngữ cảnh', task: 'Đọc đoạn văn và điền từ đúng vào ngữ cảnh.', Icon: ScrollText },
  { type: 'multiple_choice', title: 'Trắc nghiệm tự luyện', task: 'Luyện trả lời câu hỏi và xem giải thích.', Icon: ListChecks },
  { type: 'grammar_lesson', title: 'Ngữ pháp', task: 'Đọc quy tắc rồi làm bài tập.', Icon: NotebookText },
  { type: 'rewrite_vocab', title: 'Luyện viết', task: `Viết câu, đoạn văn hoặc bài luận bằng ${LANGUAGE.name}.`, Icon: PencilLine },
  { type: 'free_speaking', title: 'Nói tự do', task: 'Trả lời câu hỏi bằng lời của bạn.', Icon: MessageCircle },
  { type: 'dictation', title: 'Nghe chép', task: `Nghe câu ${LANGUAGE.name} rồi gõ lại nội dung.`, Icon: Headphones },
  { type: 'shadowing', title: 'Luyện nói', task: 'Nghe mẫu và luyện phát âm theo.', Icon: Mic },
  { type: 'grammar', title: 'Tài liệu ngữ pháp', task: 'Đọc tài liệu PDF và học phần lý thuyết.', Icon: FilePdf },
] satisfies { type: LessonKind; title: string; task: string; Icon: React.ComponentType<{ className?: string }> }[];

export default function LessonsPage() {
  const router = useRouter();
  const [lessons, setLessons] = useState<Assignment[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [selectedType, setSelectedType] = useState<LessonKind | null>(null);

  useEffect(() => {
    let active = true;
    seedIfEmpty();
    const load = () => {
      if (!active) return;
      setMistakes(getMistakes().length);
      setLessons(getAssignments().filter(isAssignmentVisibleToStudent)
        .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime()));
    };
    load();
    void hydrateFromBackend().then(load, load);
    return () => { active = false; };
  }, []);

  const selectedCategory = categories.find((category) => category.type === selectedType);
  const selectedLessons = lessons.filter((lesson) => lessonKind(lesson) === selectedType);

  const available = categories
    .map((category) => ({ ...category, count: lessons.filter((lesson) => lessonKind(lesson) === category.type).length }))
    .filter((category) => category.count > 0);

  return (
    <div className="space-y-5">
      <header className="tower-room-header flex items-center gap-3">
        <button type="button" onClick={() => selectedType ? setSelectedType(null) : router.push('/')}
          className="tower-back inline-flex shrink-0 cursor-pointer"
          aria-label={selectedType ? 'Về các thể loại luyện tập' : 'Về sảnh'}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="tower-heading">{selectedCategory?.title || 'Thư viện bài học'}</h1>
          <p className="tower-info text-sm">{selectedCategory?.task || 'Tự luyện không giới hạn, không ảnh hưởng điểm chính thức.'}</p>
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-8">
        {selectedType ? (
          selectedLessons.length === 0 ? (
            <EmptyState icon={<FileText className="h-5 w-5" />} title="Chưa có nội dung cho thể loại này"
              description="Khi giáo viên thêm nội dung, bạn có thể luyện tập tại đây."
              action={<Button variant="secondary" onClick={() => setSelectedType(null)}>Xem các thể loại</Button>} />
          ) : (
            <ul className="border-t border-border">
              {selectedLessons.map((lesson) => (
                <li key={lesson.id} className="border-b border-border">
                  <Link href={getPracticeHref(lesson)} className={ROW}>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-base font-semibold">{lesson.title}</span>
                      <span className="block text-sm tabular-nums text-secondary-foreground">
                        {[lesson.type === 'grammar' ? '' : countAssignmentItems(lesson).label, lesson.createdAt && `giao ${formatDDMMYYYY(lesson.createdAt)}`].filter(Boolean).join(', ')}
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            <section aria-labelledby="lessons-review">
              <h2 id="lessons-review" className="text-lg font-bold">Xem lại những gì đã học</h2>
              <ul className="mt-3 grid border-t border-border lg:grid-cols-2 lg:gap-x-10">
                <FolderRow href="/student/library" Icon={Layers} title="Kho từ vựng" task="Tra từ đã học, xem từ nào đến hạn ôn." />
                <FolderRow href="/student/explain" Icon={Lightbulb} title="Giảng lại" task="Tự giải thích một điều vừa học để tìm chỗ còn hổng." />
                <FolderRow href="/student/listening-errors" Icon={AlertCircle} title="Sổ lỗi nghe" task="Bạn hay nghe sai kiểu nào, luyện lại các câu đó." />
                {mistakes > 0 && <FolderRow href="/student/mistakes" Icon={RotateCcw} title="Sổ câu sai" task="Làm lại câu hỏi và câu viết em đã làm sai." count={mistakes} unit="câu" />}
              </ul>
            </section>
            <section aria-labelledby="lessons-practice">
              <h2 id="lessons-practice" className="text-lg font-bold">Tự luyện theo dạng bài</h2>
              {available.length === 0 ? (
                <p className="mt-2 text-sm text-secondary-foreground">Chưa có bài nào. Bài giáo viên thêm sẽ hiện ở đây.</p>
              ) : (
                <ul className="mt-3 grid border-t border-border lg:grid-cols-2 lg:gap-x-10">
                  {available.map(({ type, title, task, Icon, count }) => (
                    <FolderRow key={type} onOpen={() => setSelectedType(type)} Icon={Icon} title={title} task={task} count={count} />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

const ROW = 'flex min-h-[64px] w-full cursor-pointer items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-surface-elevated/70';

function FolderRow({ href, onOpen, Icon, title, task, count, unit = 'bài' }: {
  href?: string;
  onOpen?: () => void;
  Icon: React.ComponentType<{ className?: string }>;
  title: string;
  task: string;
  count?: number;
  unit?: string;
}) {
  const body = (
    <>
      <Icon className="h-5 w-5 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{title}</span>
        <span className="block text-sm text-secondary-foreground">{task}</span>
      </span>
      {count !== undefined && <span className="shrink-0 text-sm tabular-nums text-secondary-foreground">{count} {unit}</span>}
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </>
  );
  return (
    <li className="border-b border-border">
      {href ? <Link href={href} className={ROW}>{body}</Link> : <button type="button" onClick={onOpen} className={ROW}>{body}</button>}
    </li>
  );
}
