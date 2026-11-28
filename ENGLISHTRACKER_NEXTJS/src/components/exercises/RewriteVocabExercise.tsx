'use client';

import { useState, useEffect, useRef } from 'react';
import { VocabKeyword, RewriteAnswerResult } from '@/lib/local-store';
import { CheckCircle2, XCircle, Lightbulb, Send, PenTool, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/input';
import { formatDurationCompact, getScoreVerdict } from '@/lib/copy';

interface Props {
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
    <div className="space-y-5">
      {/* Instruction */}
      <Card variant="muted" padding="sm">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <p className="text-sm text-secondary-foreground leading-relaxed">
            <span className="font-semibold text-foreground">Hướng dẫn: </span>
            {passage}
          </p>
        </div>
      </Card>

      {/* Required Keywords List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
            <PenTool className="h-4 w-4 text-primary" />
            Từ khóa yêu cầu
          </h3>
          <span className="text-xs font-mono tabular-nums text-muted-foreground">
            {usedCount}/{kwList.length} đã dùng
          </span>
        </div>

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
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${isUsed
                  ? 'bg-success/15 text-success border-success/40'
                  : isMissing
                    ? 'bg-destructive/15 text-destructive border-destructive/40'
                    : 'bg-surface-elevated text-secondary-foreground border-border'
                  }`}
              >
                {isSubmitted &&
                  (hideStudentAnswer || isUsed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-destructive" />
                  ))}
                {!isSubmitted && isUsed && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                {k.word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Text Area / Submission Display */}
      <Card>
        <CardContent>
          {isSubmitted ? (
            hideStudentAnswer ? (
              <p className="text-sm text-muted-foreground">
                Bài tập này đã được đồng bộ hoàn thành.
              </p>
            ) : (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-muted-foreground">Bài làm của bạn</h3>
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                  {result?.studentText}
                </p>
              </div>
            )
          ) : (
            <div className="space-y-2">
              <label htmlFor="rewrite-vocab-input" className="sr-only">
                Nội dung bài viết
              </label>
              <Textarea
                id="rewrite-vocab-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Bắt đầu viết câu hoặc đoạn văn của bạn tại đây..."
                rows={7}
                className="leading-relaxed resize-y"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Score Summary */}
      {isSubmitted && score !== undefined && verdict && (
        <Card
          className={
            verdict.tone === 'success'
              ? 'border-success/40 bg-success/5'
              : verdict.tone === 'warning'
                ? 'border-warning/40 bg-warning/5'
                : verdict.tone === 'danger'
                  ? 'border-destructive/40 bg-destructive/5'
                  : 'border-primary/40 bg-primary/5'
          }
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
          className="w-full"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? 'Đang chấm...' : 'Nộp bài'}
        </Button>
      )}
    </div>
  );
}
