'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Select, Textarea, Field } from '@/components/ui/input';
import { DEFAULT_PLAYS, lessonPlays } from '@/lib/listening-questions';
import { fixedKind } from '@/lib/lesson-json';
import { FIXED_OPTIONS } from '@/lib/quiz-json';
import type { QuizQuestion } from '@/lib/types';
import { IS_ENGLISH } from '@/lib/language';
import { splitList } from '@/lib/text-input';

/** Changing the kind clears the answer: the options are no longer the same. */
const changeKind = (q: QuizQuestion, kind: string): Partial<QuizQuestion> => {
  if (kind === 'gap') return { kind, answer: '' };
  const options = FIXED_OPTIONS[kind] ?? (fixedKind(q) || q.options.length < 2 ? ['', '', ''] : q.options);
  return { kind: 'choice', options: [...options], answer: '' };
};

const blank = (id: number, plays: number): QuizQuestion => ({ id, kind: 'choice', question: '', options: ['', '', ''], answer: '', explanation: '', plays });

/** Teacher's list of listening comprehension questions for a dictation lesson. Learners hear the whole passage first, then answer. */
export function ComprehensionEditor({ questions, onChange }: { questions: QuizQuestion[]; onChange: (q: QuizQuestion[]) => void }) {
  const plays = lessonPlays(questions);
  // Kept as typed while editing, so a separator or a half-composed word is not rewritten under the cursor.
  const [draft, setDraft] = useState<{ idx: number; text: string } | null>(null);
  const set = (idx: number, patch: Partial<QuizQuestion>) => onChange(questions.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  const setPlays = (value: number) => onChange(questions.map((q) => ({ ...q, plays: value })));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Câu hỏi nghe hiểu (tùy chọn)</h3>
          <p className="text-xs text-muted-foreground">Học viên nghe cả đoạn rồi trả lời trước khi nghe chép.{IS_ENGLISH ? ' Bài dùng giọng AI thì cần tạo giọng đọc cho cả bài.' : ''}</p>
        </div>
        {questions.length > 0 && (
          <label className="space-y-1 text-xs font-medium">
            Số lần được nghe
            <Select value={String(plays)} onChange={(e) => setPlays(Number(e.target.value))} className="h-9">
              <option value="1">1 lần</option>
              <option value="2">2 lần</option>
              {plays > 2 && <option value={plays}>{plays} lần</option>}
              <option value="0">Không giới hạn</option>
            </Select>
          </label>
        )}
      </div>

      {questions.map((q, idx) => {
        const gap = q.kind === 'gap';
        const fixed = fixedKind(q);
        return (
          <Card key={idx} variant="muted" padding="sm" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="success">Hỏi {idx + 1}</Badge>
              <div className="flex items-center gap-2">
                <Select aria-label={`Dạng câu hỏi ${idx + 1}`} value={fixed ?? q.kind ?? 'choice'} onChange={(e) => set(idx, changeKind(q, e.target.value))} className="min-h-11 text-xs">
                  <option value="choice">Trắc nghiệm</option>
                  <option value="tfng">True / False / Not Given</option>
                  <option value="ynng">Yes / No / Not Given</option>
                  <option value="gap">Điền một từ hoặc số</option>
                </Select>
                <Button variant="ghost" size="icon-sm" aria-label={`Xóa câu hỏi ${idx + 1}`} onClick={() => onChange(questions.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <Field label={gap ? 'Câu có chỗ trống (VD: The ticket costs £____)' : 'Câu hỏi'}>
              <Input value={q.question} onChange={(e) => set(idx, { question: e.target.value })} className="h-9 text-sm" />
            </Field>
            {gap ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Field label="Đáp án đúng">
                  <Input value={q.answer} onChange={(e) => set(idx, { answer: e.target.value })} className="h-9 text-sm" />
                </Field>
                <Field label="Đáp án khác cũng đúng" hint="Cách nhau bằng dấu phẩy, VD: 15, £15">
                  <Input
                    value={draft?.idx === idx ? draft.text : (q.accept ?? []).join(', ')}
                    onChange={(e) => {
                      setDraft({ idx, text: e.target.value });
                      set(idx, { accept: splitList(e.target.value) });
                    }}
                    onBlur={() => setDraft(null)}
                    className="h-9 text-sm"
                  />
                </Field>
              </div>
            ) : fixed ? (
              <div role="radiogroup" aria-label={`Đáp án đúng của câu hỏi ${idx + 1}`} className="flex flex-wrap gap-x-5">
                {q.options.map((opt) => (
                  <label key={opt} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <input type="radio" name={`answer-${idx}`} checked={q.answer === opt} onChange={() => set(idx, { answer: opt })} className="h-4 w-4 accent-primary" />
                    {opt}
                  </label>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`answer-${idx}`}
                      checked={!!opt && q.answer === opt}
                      onChange={() => set(idx, { answer: opt })}
                      aria-label={`Đáp án đúng là lựa chọn ${oi + 1}`}
                      className="h-4 w-4 accent-primary"
                    />
                    <Input
                      value={opt}
                      aria-label={`Lựa chọn ${oi + 1}`}
                      onChange={(e) => set(idx, { options: q.options.map((o, k) => (k === oi ? e.target.value : o)), ...(q.answer === opt ? { answer: e.target.value } : {}) })}
                      className="h-9 text-sm"
                    />
                  </div>
                ))}
                <Button variant="ghost" size="sm" onClick={() => set(idx, { options: [...q.options, ''] })} disabled={q.options.length >= 5}>
                  <Plus className="h-3.5 w-3.5" /> Thêm lựa chọn
                </Button>
                <p className="text-xs text-muted-foreground">Chọn nút tròn ở lựa chọn đúng.</p>
              </div>
            )}
            <Field label="Lời giải (tùy chọn)">
              <Textarea value={q.explanation} onChange={(e) => set(idx, { explanation: e.target.value })} rows={2} />
            </Field>
          </Card>
        );
      })}

      <Button variant="secondary" size="sm" onClick={() => onChange([...questions, blank(Math.max(0, ...questions.map((q) => Number(q.id) || 0)) + 1, questions.length ? plays : DEFAULT_PLAYS)])}>
        <Plus className="h-4 w-4" /> Thêm câu hỏi nghe hiểu
      </Button>
    </div>
  );
}
