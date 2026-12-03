'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Calendar,
  FolderOpen,
  ListChecks,
  Headphones,
  Mic,
  RefreshCw,
} from 'lucide-react';
import { getAssignments, hydrateFromBackend, seedIfEmpty, Assignment } from '@/lib/local-store';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { formatDDMMYYYY, parseCustomDate, getAssignmentTypeLabel, getAssignmentBadgeStyle, cn } from '@/lib/utils';
import { FilePdf } from '@/components/ui/FilePdf';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';

export default function LessonsPage() {
  const router = useRouter();
  const [lessons, setLessons] = useState<Assignment[]>([]);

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

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="tower-back inline-flex shrink-0 cursor-pointer"
          aria-label="Về sảnh"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Về sảnh</span>
        </button>
        <PixelCharacter studentName="Học viên" direction="down" scale={1.5} />
        <div className="min-w-0">
          <p className="tower-kicker mb-1">
            <span className="tower-kicker-gem" aria-hidden="true" /> Đảo Tự Luyện
          </p>
          <h1 className="tower-heading">Thư mục bài học & tài liệu</h1>
          <p className="tower-info text-sm mt-1">
            Tất cả tài liệu ngữ pháp PDF, bài từ vựng, trắc nghiệm và nghe nói để tự ôn tập bất kỳ lúc nào.
          </p>
        </div>
      </header>

      <div className="tower-paper tower-workbench">
      {lessons.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-5 w-5" />}
          title="Chưa có bài học hoặc tài liệu"
          description="Khi giáo viên đăng bài tập hoặc tài liệu ngữ pháp, danh sách sẽ hiển thị tại đây."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lessons.map((lesson) => {
            const isPdfGrammar = lesson.type === 'grammar' || Boolean(lesson.pdfUrl);
            const isQuiz = lesson.type === 'multiple_choice';
            const isDictation = lesson.type === 'dictation';
            const isShadowing = lesson.type === 'shadowing';
            const isContext = lesson.type === 'vocab_context';
            const isRepetition = lesson.type === 'repetition';
            const isVocab = lesson.type === 'vocabulary' || (lesson.vocabCards?.length || 0) > 0;

            const subtitleText = isPdfGrammar
              ? lesson.linkedAssignmentId
                ? 'Lý thuyết PDF · Có bài trắc nghiệm'
                : 'Tài liệu lý thuyết PDF'
              : isQuiz
                ? `${lesson.questions?.length || 0} câu trắc nghiệm`
                : isDictation
                  ? `${lesson.sentences?.length || 0} câu nghe chép`
                  : isShadowing
                    ? `${lesson.sentences?.length || 0} câu luyện nói`
                    : isContext
                      ? `${lesson.keywords?.length || 0} từ khóa ngữ cảnh`
                      : isRepetition
                        ? `${lesson.vocabCards?.length || 0} từ ôn tập`
                        : `${lesson.vocabCards?.length || 0} từ vựng`;

            const targetHref = isShadowing
              ? `/student/shadowing/${lesson.id}?practice=true`
              : isDictation
                ? `/student/dictation/${lesson.id}?practice=true`
                : (isVocab || (isRepetition && (lesson.vocabCards?.length || 0) > 0)) && !isPdfGrammar
                  ? `/student/lessons/${lesson.id}`
                  : `/student/assignments/${lesson.id}?practice=true`;

            const Icon = isPdfGrammar
              ? FilePdf
              : isQuiz
                ? ListChecks
                : isDictation
                  ? Headphones
                  : isShadowing
                    ? Mic
                    : isRepetition
                      ? RefreshCw
                      : BookOpen;

            return (
              <Card key={lesson.id} variant="interactive" className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="h-9 w-9 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-primary shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-sm border text-xs font-medium shrink-0',
                        getAssignmentBadgeStyle(lesson.type)
                      )}
                    >
                      {getAssignmentTypeLabel(lesson.type)}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-foreground leading-snug">{lesson.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1 tabular-nums">{subtitleText}</p>
                    {lesson.createdAt && (
                      <p className="text-xs text-muted-foreground font-mono mt-1.5 inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {formatDDMMYYYY(lesson.createdAt)}
                      </p>
                    )}
                  </div>

                  {isVocab && lesson.vocabCards && lesson.vocabCards.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.vocabCards.slice(0, 4).map((card, i) => (
                        <Badge key={i} variant="neutral">
                          {card.word}
                        </Badge>
                      ))}
                      {lesson.vocabCards.length > 4 && (
                        <Badge variant="neutral">+{lesson.vocabCards.length - 4}</Badge>
                      )}
                    </div>
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-between"
                  onClick={() => router.push(targetHref)}
                >
                  <span>
                    {isPdfGrammar
                      ? 'Mở tài liệu PDF'
                      : isQuiz
                        ? 'Làm trắc nghiệm tự do'
                        : 'Mở bài học'}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Card>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
