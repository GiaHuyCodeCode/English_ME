'use client';

import { useState, useEffect, useRef } from 'react';
import { VocabKeyword, RewriteAnswerResult, getCurrentUser, safeLocalStorageGet } from '@/lib/local-store';
import { markAssignmentDraft } from '@/lib/draft-store';
import { CheckCircle2, XCircle, Send, PenTool, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { formatDurationCompact, getScoreVerdict } from '@/lib/copy';

interface Props {
  assignmentId?: string;
  studentName?: string;
  isPracticeOnly?: boolean;
  passage: string;
  keywords: VocabKeyword[];
  onSubmit: (studentText: string) => void;
  isSubmitting?: boolean;
  result?: RewriteAnswerResult;
  score?: number;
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
  score,
  durationMs,
  hideStudentAnswer,
}: Props) {
  const [text, setText] = useState('');
  const [usedKeywords, setUsedKeywords] = useState<Set<string>>(new Set());
  const isSubmitted = !!result || hideStudentAnswer;
  const draftMarkedRef = useRef(false);
  const markDraftIfNeeded = () => {
    if (draftMarkedRef.current || isPracticeOnly || isSubmitted || !assignmentId) return;
    const user = getCurrentUser();
    const resolved = studentName || (user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student'));
    if (resolved) {
      draftMarkedRef.current = true;
      markAssignmentDraft(assignmentId, resolved);
    }
  };

  useEffect(() => {
    if (isSubmitted) return;
    const lowerText = text.toLowerCase();
    const used = new Set<string>();
    const kwList = Array.isArray(keywords) ? keywords : [];
    kwList.forEach((k) => {
      if (k && k.word && lowerText.includes(k.word.toLowerCase())) {
        used.add(k.word);
      }
    });
    setUsedKeywords(used);
  }, [text, keywords, isSubmitted]);

  const hasSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!result) {
      hasSubmittedRef.current = false;
    }
  }, [result]);

  const handleSubmit = () => {
    if (!text.trim() || hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    onSubmit(text);
  };

  const kwList = Array.isArray(keywords) ? keywords : [];
  const usedCount = isSubmitted
    ? hideStudentAnswer
      ? kwList.length
      : (result?.foundKeywords || []).length
    : usedKeywords.size;

  const verdict = score !== undefined ? getScoreVerdict(score) : null;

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
                : usedKeywords.has(k.word);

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
                <span className="min-w-0 break-words">{k.word}</span>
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
            <h3 className="text-sm font-semibold text-foreground">Bài làm của bạn</h3>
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

      {/* Score Summary */}
      {isSubmitted && score !== undefined && verdict && (
        <Card
          className={`lg:col-span-2 ${
            verdict.tone === 'success'
              ? 'border-success/40 bg-success/5'
              : verdict.tone === 'warning'
                ? 'border-warning/40 bg-warning/5'
                : verdict.tone === 'danger'
                  ? 'border-destructive/40 bg-destructive/5'
                  : 'border-primary/40 bg-primary/5'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    verdict.tone === 'accent'
                      ? 'accent'
                      : verdict.tone === 'danger'
                        ? 'danger'
                        : verdict.tone
                  }
                >
                  {verdict.label}
                </Badge>
                {durationMs ? (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-mono tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDurationCompact(durationMs)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-secondary-foreground">
                Đã sử dụng {hideStudentAnswer ? kwList.length : result?.foundKeywords?.length || 0}/{kwList.length} từ khóa yêu cầu.
              </p>
            </div>

            <div className="text-3xl font-bold font-mono tabular-nums text-foreground">
              {score}
              <span className="text-base font-normal text-muted-foreground">/100</span>
            </div>
          </div>
        </Card>
      )}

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
