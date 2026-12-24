'use client';

import { useState } from 'react';
import { VocabKeyword, RewriteAnswerResult } from '@/lib/local-store';
import { useDraftMark } from '@/hooks/useDraftMark';
import { gradeKeywords } from '@/lib/writing-grade';
import { CheckCircle2, XCircle, Send, PenTool } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { formatDurationCompact } from '@/lib/copy';

interface Props {
  assignmentId?: string;
  studentName?: string;
  isPracticeOnly?: boolean;
  passage: string;
  keywords: VocabKeyword[];
  onSubmit: (studentText: string) => void;
  isSubmitting?: boolean;
  result?: RewriteAnswerResult;
  durationMs?: number;
  hideStudentAnswer?: boolean;
}

export function RewriteVocabExercise({
  assignmentId,
  studentName,
  isPracticeOnly = false,
  passage,
  keywords,
  onSubmit,
  isSubmitting,
  result,
  durationMs,
  hideStudentAnswer,
}: Props) {
  const [text, setText] = useState('');
  const isSubmitted = !!result || hideStudentAnswer;
  const markDraftIfNeeded = useDraftMark({ assignmentId, studentName, disabled: isPracticeOnly || isSubmitted });

  // The button stays usable after a failed send, so the text can be sent again.
  const handleSubmit = () => {
    if (text.trim() && !isSubmitting) onSubmit(text);
  };

  const kwList = Array.isArray(keywords) ? keywords : [];
  const usedKeywords = gradeKeywords(kwList, text).rewriteAnswers.foundKeywords;
  const usedCount = isSubmitted
    ? hideStudentAnswer
      ? kwList.length
      : (result?.foundKeywords || []).length
    : usedKeywords.length;

  return (
    <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start">
      <Card variant="muted" className="lg:col-span-2">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/35 bg-primary/15 text-primary">
            <PenTool className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 space-y-1">
            <h2 className="text-base font-semibold text-foreground">Bàn biên tập</h2>
            <p className="break-words text-sm leading-relaxed text-secondary-foreground">{passage}</p>
          </div>
        </div>
      </Card>

      {/* Required Keywords List */}
      <Card className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Thẻ từ khóa
          </h3>
          <span className="text-xs font-mono tabular-nums text-muted-foreground">
            {usedCount}/{kwList.length} đã dùng
          </span>
        </div>
        {kwList.length > 0 && (
          <Progress value={usedCount} max={kwList.length} aria-valuenow={usedCount} aria-label="Số từ khóa đã dùng" />
        )}

        <div className="flex flex-wrap gap-2">
          {kwList.map((k, i) => {
            const isUsed = hideStudentAnswer
              ? true
              : isSubmitted
                ? Array.isArray(result?.foundKeywords) && result.foundKeywords.includes(k.word)
                : usedKeywords.includes(k.word.trim());

            const isMissing = hideStudentAnswer
              ? false
              : isSubmitted && Array.isArray(result?.missingKeywords) && result.missingKeywords.includes(k.word);

            return (
              <span
                key={i}
                id={`rw-keyword-${k.word.toLowerCase()}`}
                className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors ${isUsed
                  ? 'bg-success/15 text-success border-success/40'
                  : isMissing
                    ? 'bg-destructive/15 text-destructive border-destructive/40'
                    : 'bg-surface-elevated text-secondary-foreground border-border'
                  }`}
              >
                {isSubmitted &&
                  (hideStudentAnswer || isUsed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-destructive" aria-hidden="true" />
                  ))}
                {!isSubmitted && isUsed && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />}
                <span className="min-w-0 break-words">
                  {k.word}
                  {/* The same words may be the questions of a context lesson, so their meanings wait. */}
                  {isSubmitted && k.answer && <span className="font-normal text-muted-foreground"> · {[k.answer, ...(k.accept ?? [])].join(' / ')}</span>}
                </span>
                <span className="sr-only"> · {isUsed ? 'Đã dùng' : 'Chưa dùng'}</span>
              </span>
            );
          })}
        </div>
      </Card>

      {/* Text Area / Submission Display */}
      <Card padding="none" className="min-w-0 overflow-hidden">
        <div className="border-b border-border bg-surface-elevated/65 px-4 py-3 sm:px-5">
          {isSubmitted ? (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">Bài làm của bạn</h3>
              {durationMs ? <span className="text-xs tabular-nums text-secondary-foreground">Làm trong {formatDurationCompact(durationMs)}</span> : null}
            </div>
          ) : (
            <label htmlFor="rewrite-vocab-input" className="text-sm font-semibold text-foreground">Bản thảo</label>
          )}
        </div>
        <CardContent className="p-4 sm:p-5">
          {isSubmitted ? (
            hideStudentAnswer ? (
              <p className="text-sm text-muted-foreground">
                Bài tập này đã được đồng bộ hoàn thành.
              </p>
            ) : (
              <p className="whitespace-pre-wrap break-words text-base leading-relaxed text-foreground">
                {result?.studentText}
              </p>
            )
          ) : (
            <div className="space-y-2">
              <Textarea
                id="rewrite-vocab-input"
                value={text}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.trim()) markDraftIfNeeded();
                  setText(val);
                }}
                placeholder="Bắt đầu viết câu hoặc đoạn văn của bạn tại đây..."
                rows={7}
                className="resize-y text-base leading-relaxed"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      {!isSubmitted && (
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !text.trim()}
          loading={isSubmitting}
          size="lg"
          className="w-full lg:col-span-2 lg:ml-auto lg:w-auto"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? 'Đang chấm...' : 'Nộp bài'}
        </Button>
      )}
    </section>
  );
}
