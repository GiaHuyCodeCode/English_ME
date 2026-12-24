'use client';

import { useState } from 'react';
import { FormError } from '@/components/forms/FormError';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/input';
import { formatDurationCompact } from '@/lib/copy';
import { markWriting } from '@/lib/local-store';
import type { Assignment, QuizAnswerResult, Submission, WritingEssay } from '@/lib/types';
import { isSpeakingLesson } from '@/lib/writing-grade';
import { ieltsCriteria, isEssayAnswer, markMax, meanBand, partLabel, savedMarks, type WritingMark } from '@/lib/writing-marks';

type Typed = Record<string, string>;
type Row = { key: string; label: string; max: number; step: number; optional?: boolean };

const rowsOf = (essay?: WritingEssay): Row[] =>
  essay?.exam === 'IELTS'
    ? ieltsCriteria(essay).map((c) => ({ key: c.key, label: c.label, max: 9, step: 0.5, optional: c.optional }))
    : [{ key: 'score', label: 'Điểm', max: markMax(essay), step: 1 }];

/** null when nothing is typed yet; undefined when a value is missing or outside its scale. */
function readMark(rows: Row[], typed: Typed): Record<string, number> | null | undefined {
  if (rows.every((r) => !typed[r.key]?.trim())) return null;
  const mark: Record<string, number> = {};
  for (const r of rows) {
    if (r.optional && !typed[r.key]?.trim()) continue;
    const value = Number((typed[r.key] ?? '').replace(',', '.') || NaN);
    if (!(value >= 0 && value <= r.max && value % r.step === 0)) return undefined;
    mark[r.key] = value;
  }
  return mark;
}

export function WritingMarkDialog({ submission, assignment, onClose, onSaved }: { submission: Submission; assignment?: Assignment; onClose: () => void; onSaved: () => void }) {
  const essays = (submission.quizAnswers ?? []).filter((a) => isEssayAnswer(a) && a.studentAnswer);
  const essayOf = (a: QuizAnswerResult) => assignment?.questions?.find((q) => String(q.id) === String(a.questionId))?.essay;
  const spoken = Boolean(assignment && isSpeakingLesson(assignment));
  const [typed, setTyped] = useState<Record<string, Typed>>(() => {
    const marks = savedMarks(submission.details);
    return Object.fromEntries(essays.map((a) => [a.questionId, Object.fromEntries(Object.entries(marks[String(a.questionId)] ?? {}).map(([k, v]) => [k, String(v)]))]));
  });
  const [feedback, setFeedback] = useState(submission.feedback ?? '');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const marks: Record<string, WritingMark & { studentAnswer: string }> = {};
    for (let i = 0; i < essays.length; i++) {
      const a = essays[i];
      const rows = rowsOf(essayOf(a));
      const mark = readMark(rows, typed[a.questionId] ?? {});
      if (mark === undefined) return setError(`Bài ${i + 1}: điểm phải từ 0 đến ${rows[0].max}${rows[0].step === 0.5 ? `, mỗi bậc 0.5, ${spoken ? 'chỉ Pronunciation được để trống' : 'đủ 4 tiêu chí'}` : ' và là số nguyên'}.`);
      // The text goes along, so a new text sent while this dialog was open is not marked unread.
      if (mark) marks[String(a.questionId)] = { ...mark, studentAnswer: a.studentAnswer };
    }
    if (!Object.keys(marks).length) return setError(`Hãy nhập điểm cho ít nhất một ${spoken ? 'bài nói' : 'bài viết'}.`);
    setError('');
    setIsSaving(true);
    try {
      await markWriting(submission.id, marks, feedback);
      onSaved();
    } catch (e) {
      setError((e as Error)?.message || 'Không lưu được điểm. Vui lòng thử lại.');
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={spoken ? 'Chấm bài nói' : 'Chấm bài viết'}
      description={`${submission.studentName} · ${submission.assignmentTitle}`}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" className="min-h-11" onClick={onClose}>Đóng</Button>
          <Button className="min-h-11" loading={isSaving} onClick={() => void save()}>Lưu điểm</Button>
        </>
      }
    >
      <div className="space-y-6">
        {spoken && <p className="text-sm text-secondary-foreground">Không có bản ghi âm. Thầy/cô chỉ thấy chữ máy nghe được, có thể sai vài từ, nên Pronunciation (nếu có) được để trống.</p>}
        {essays.map((a, i) => {
          const essay = essayOf(a);
          const rows = rowsOf(essay);
          const values = typed[a.questionId] ?? {};
          const mark = readMark(rows, values);
          return (
            <section key={String(a.questionId)} className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">{i + 1}. {partLabel(essay)}</h3>
              <p className="whitespace-pre-line break-words text-sm text-secondary-foreground">{a.question}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {essay?.image && <img src={essay.image} alt="Hình của đề bài" className="max-h-64 max-w-full rounded-md border border-border" />}
              <p className="whitespace-pre-wrap break-words rounded-md border border-border bg-rail p-3 text-sm leading-relaxed text-foreground">{a.studentAnswer}</p>
              <p className="text-xs tabular-nums text-muted-foreground">
                {[`${a.wordCount}${essay?.minWords ? `/${essay.minWords}` : ''} từ`, a.seconds ? `${essay?.speak ? 'nói' : 'viết trong'} ${formatDurationCompact(a.seconds * 1000)}` : ''].filter(Boolean).join(' · ')}
              </p>
              {assignment && !essay && <p className="text-sm text-muted-foreground">Đề này không còn trong bài học nên không chấm được.</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                {(!assignment || essay) && rows.map((r) => (
                  <Field key={r.key} label={`${r.label} (0–${r.max}${r.optional ? ', có thể bỏ trống' : ''})`} htmlFor={`mark-${a.questionId}-${r.key}`}>
                    <Input
                      id={`mark-${a.questionId}-${r.key}`}
                      inputMode="decimal"
                      value={values[r.key] ?? ''}
                      onChange={(e) => setTyped((prev) => ({ ...prev, [a.questionId]: { ...prev[a.questionId], [r.key]: e.target.value } }))}
                      className="h-11"
                    />
                  </Field>
                ))}
              </div>
              {essay?.exam === 'IELTS' && mark && (
                <p className="text-sm font-semibold text-foreground">Overall: {meanBand(essay, mark).toFixed(1)}</p>
              )}
            </section>
          );
        })}
        <Field label="Nhận xét" htmlFor="writing-feedback">
          <Textarea id="writing-feedback" rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
        </Field>
        <FormError message={error} />
      </div>
    </Dialog>
  );
}
