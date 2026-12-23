'use client';

import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { collectListeningErrors, countByKind, ERROR_LABELS, troubleWords } from '@/lib/listening-errors';
import type { Assignment, Submission } from '@/lib/types';

const DAYS = 30;

/** Class-wide view of where students go wrong when they type what they hear. */
export function ClassListeningErrors({ assignments, submissions }: { assignments: Assignment[]; submissions: Submission[] }) {
  const events = useMemo(
    () => collectListeningErrors(submissions, assignments, { sinceMs: Date.now() - DAYS * 86_400_000 }),
    [assignments, submissions],
  );
  const kinds = countByKind(events).filter((k) => k.count > 0);
  const words = troubleWords(events, 10);

  return (
    <Card padding="md" className="space-y-4">
      <CardHeader><div>
        <CardTitle>Lỗi nghe chép cả lớp</CardTitle>
        <CardDescription>{DAYS} ngày gần nhất. Chỉ tính các bài làm sau khi có chấm từng từ.</CardDescription>
      </div></CardHeader>
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có dữ liệu lỗi nghe chép.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold">Kiểu lỗi</h3>
            <ul className="space-y-1.5 text-sm">
              {kinds.map((k) => (
                <li key={k.kind} className="flex justify-between gap-3">
                  <span>{ERROR_LABELS[k.kind].title}</span>
                  <span className="font-mono">{k.count} ({Math.round((k.count / events.length) * 100)}%)</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">10 từ cả lớp sai nhiều nhất</h3>
            <ol className="space-y-1.5 text-sm">
              {words.map((w) => (
                <li key={w.word} className="flex justify-between gap-3">
                  <span className="font-medium">{w.word}</span>
                  <span className="font-mono">{w.count} lần</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </Card>
  );
}
