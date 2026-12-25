'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { answerText, collectClassMistakes, reviewQuiz } from '@/lib/class-mistakes';
import type { Assignment, Submission } from '@/lib/types';

const DAYS = 30;
const FOCUS = 'rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** The questions the class gets wrong most, so the teacher knows what to teach again. */
export function ClassMistakes({ assignments, submissions }: { assignments: Assignment[]; submissions: Submission[] }) {
  const mistakes = useMemo(
    () => collectClassMistakes(submissions, assignments, { sinceMs: Date.now() - DAYS * 86_400_000 }),
    [assignments, submissions],
  );
  const quiz = useMemo(() => reviewQuiz(mistakes), [mistakes]);
  const [copy, setCopy] = useState<{ json: string; ok: boolean } | null>(null);

  const copyQuiz = async () => {
    try {
      await navigator.clipboard.writeText(quiz.json);
      setCopy({ json: quiz.json, ok: true });
    } catch {
      setCopy({ json: quiz.json, ok: false });
    }
  };

  return (
    <Card padding="md" className="space-y-4">
      <CardHeader>
        <div>
          <CardTitle>Câu cả lớp hay sai</CardTitle>
          <CardDescription>{DAYS} ngày gần nhất. Các câu có từ 2 học viên làm sai, nhiều người sai nhất ở trên. Bấm vào câu để xem ai sai.</CardDescription>
        </div>
        {mistakes.length > 0 && (
          <Button variant="secondary" className="min-h-11" disabled={quiz.count === 0} onClick={() => void copyQuiz()}>
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy câu sai thành bài ôn
          </Button>
        )}
      </CardHeader>
      {mistakes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Chưa có câu nào từ 2 học viên cùng làm sai. Khi lớp làm bài trắc nghiệm, đọc hiểu, nghe hiểu hoặc viết câu, những câu hay sai sẽ hiện ở đây.
        </p>
      ) : (
        <>
          {quiz.skipped > 0 && (
            <p className="text-xs text-muted-foreground">
              {quiz.skipped} câu không chép được vào bài ôn. Đó là câu viết, câu cần bài đọc, bài nghe hoặc tài liệu đi kèm, hoặc câu chưa đủ lựa chọn.
            </p>
          )}
          <div role="status" className="text-sm">
            {copy?.json === quiz.json && (copy.ok ? (
              <>
                Đã sao chép {quiz.count} câu. Hãy mở trang tạo bài, chọn &quot;Trắc nghiệm&quot; rồi dán vào ô JSON.{' '}
                <Link href="/teacher/assignments/new" className={`inline-flex min-h-11 items-center font-semibold text-primary hover:underline ${FOCUS}`}>Tạo bài tập mới</Link>
              </>
            ) : 'Trình duyệt không cho sao chép. Hãy thử lại.')}
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {mistakes.map(({ key, assignment, question, answered, wrong, common }) => (
              <li key={key}>
                <details className="group">
                  <summary className={`flex min-h-11 cursor-pointer list-none items-start gap-3 py-3 text-sm [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                    <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
                      <p className="text-xs text-muted-foreground">{assignment.title}</p>
                      <p className="whitespace-pre-line font-medium text-foreground">{question.question}</p>
                      <p className="text-secondary-foreground">Đáp án đúng: <span className="text-success">{answerText(assignment, question, question.answer)}</span></p>
                      <p className="text-secondary-foreground">
                        Sai nhiều nhất: <span className="text-destructive">{common.text || 'bỏ trống'}</span> ({common.count} học viên)
                      </p>
                      <p className="font-semibold text-foreground">{wrong.length}/{answered} học viên làm sai</p>
                    </div>
                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                  </summary>
                  <div className="pb-3 text-sm [overflow-wrap:anywhere]">
                    <p className="text-secondary-foreground">Làm sai: {wrong.join(', ')}</p>
                    <Link href={`/teacher/assignments/${assignment.id}/edit`} className={`inline-flex min-h-11 items-center font-semibold text-primary hover:underline ${FOCUS}`}>
                      Mở bài để sửa
                    </Link>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </>
      )}
    </Card>
  );
}
