'use client';

import { useState } from 'react';
import { VocabKeyword, VocabAnswerResult, Submission, getStudentColors } from '@/lib/local-store';
import { useDraftMark } from '@/hooks/useDraftMark';
import { gradeContext, passageParts } from '@/lib/writing-grade';
import { BookOpen, CheckCircle2, XCircle, Lightbulb, Send, Eye, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { isComposing } from '@/lib/text-input';
import { Progress } from '@/components/ui/progress';
import { formatDurationCompact, getScoreVerdict } from '@/lib/copy';
import { MascotBadge } from '@/components/ui/MascotBadge';

interface Props {
  assignmentId?: string;
  studentName?: string;
  isPracticeOnly?: boolean;
  passage: string;
  keywords: VocabKeyword[];
  onSubmit: (answers: { word: string; studentAnswer: string }[], overriddenWords?: string[]) => void;
  isSubmitting?: boolean;
  result?: VocabAnswerResult[];
  score?: number;
  durationMs?: number;
  allSubmissions?: Submission[];
  hideStudentAnswer?: boolean;
}

export function VocabContextExercise({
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
  allSubmissions,
  hideStudentAnswer,
}: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>(
    Object.fromEntries(keywords.map((k) => [k.word, '']))
  );
  const [localStep, setStep] = useState<'filling' | 'reviewing'>('filling');
  const [overrides, setOverrides] = useState<Set<string>>(new Set());

  // Finished only once a result exists: when sending fails, the answers and the button stay.
  const isSubmitted = Boolean(result);
  const step = isSubmitted ? 'finished' : localStep;
  const markDraftIfNeeded = useDraftMark({ assignmentId, studentName, disabled: isPracticeOnly || isSubmitted });
  const parts = passageParts(passage, keywords);

  const getResult = (word: string) =>
    result?.find((r) => r.word.toLowerCase() === word.toLowerCase());

  const getPreview = (word: string) => preview.vocabAnswers.find((a) => a.word === word);

  const handleCheck = () => setStep('reviewing');

  const handleOverride = (word: string) => {
    setOverrides((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
  };

  const handleSubmit = () => {
    if (isSubmitting) return;
    onSubmit(
      keywords.map((k) => ({ word: k.word, studentAnswer: answers[k.word] || '' })),
      Array.from(overrides)
    );
  };

  const filledCount = Object.values(answers).filter((v) => v.trim()).length;
  const preview = gradeContext(keywords, answers, overrides);
  const previewCorrectCount = preview.vocabAnswers.filter((a) => a.isCorrect).length;

  const correctCount = isSubmitted ? (result?.filter((r) => r.isCorrect).length ?? 0) : previewCorrectCount;
  const displayScore = isSubmitted ? score : preview.score;
  const verdict = displayScore !== undefined ? getScoreVerdict(displayScore) : null;

  return (
    <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start">
      <Card variant="muted" className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <BookOpen className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          Khôi phục trang sách
        </h2>
        <ol className="grid gap-2.5 text-sm text-secondary-foreground sm:grid-cols-3 lg:grid-cols-1">
          <li aria-current={step === 'filling' ? 'step' : undefined} className="flex items-start gap-2.5 rounded-md border border-border bg-rail p-2.5 max-sm:hidden max-sm:aria-[current=step]:flex aria-[current=step]:border-primary aria-[current=step]:bg-primary/10">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-primary font-mono font-bold text-primary-foreground">1</span>
            <span className="leading-relaxed">
              Đọc đoạn văn và điền <strong className="text-foreground">nghĩa tiếng Việt</strong> cho các từ được đánh dấu.
            </span>
          </li>
          <li aria-current={step === 'reviewing' ? 'step' : undefined} className="flex items-start gap-2.5 rounded-md border border-border bg-rail p-2.5 max-sm:hidden max-sm:aria-[current=step]:flex aria-[current=step]:border-primary aria-[current=step]:bg-primary/10">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-warning/40 bg-warning/20 font-mono font-bold text-warning">2</span>
            <span className="leading-relaxed">
              Chọn <strong className="text-foreground">Kiểm tra đáp án</strong> và nhấn{' '}
              <strong className="text-foreground">Chấm đúng</strong> nếu câu trả lời của bạn sát nghĩa.
            </span>
          </li>
          <li aria-current={isSubmitted ? 'step' : undefined} className="flex items-start gap-2.5 rounded-md border border-border bg-rail p-2.5 max-sm:hidden max-sm:aria-[current=step]:flex aria-[current=step]:border-primary aria-[current=step]:bg-primary/10">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-success/40 bg-success/20 font-mono font-bold text-success">3</span>
            <span className="leading-relaxed">
              Nhấn <strong className="text-foreground">Hoàn tất &amp; Nộp bài</strong> để ghi nhận điểm chính thức.
            </span>
          </li>
        </ol>
      </Card>

      <Card padding="none" className="min-w-0 overflow-hidden">
        <div className="space-y-2 border-b border-border bg-surface-elevated/65 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">Văn bản cần khôi phục</h3>
            {step === 'filling' && (
              <span className="text-xs tabular-nums text-secondary-foreground">{filledCount}/{keywords.length} từ đã điền</span>
            )}
            {isSubmitted && (
              <span className="text-xs tabular-nums text-secondary-foreground">
                {correctCount}/{keywords.length} từ đúng{durationMs ? ` · Làm trong ${formatDurationCompact(durationMs)}` : ''}
              </span>
            )}
          </div>
          {step === 'filling' && keywords.length > 0 && (
            <Progress value={filledCount} max={keywords.length} aria-valuenow={filledCount} aria-label="Số từ đã điền" />
          )}
        </div>
        <p className="break-words px-4 py-4 text-base leading-9 text-foreground sm:px-5">
          {parts.map((part, i) => {
            const matchKeyword = part.keyword;
            if (!matchKeyword) return <span key={i} className="text-secondary-foreground">{part.text}</span>;

            // Answers are kept under the keyword's own spelling: the passage may start a sentence with [Happy].
            const word = matchKeyword.word;
            const wordResult = getResult(word);

            const failedPeers =
              allSubmissions
                ?.filter((sub) => {
                  let answersArray: unknown = sub.vocabAnswers || (sub as unknown as { details?: unknown }).details;
                  if (typeof answersArray === 'string') {
                    try {
                      answersArray = JSON.parse(answersArray);
                    } catch {
                      answersArray = null;
                    }
                  }
                  if (!Array.isArray(answersArray)) return false;
                  const ans = answersArray.find(
                    (a: { word?: string; isCorrect?: boolean }) =>
                      a && a.word && a.word.toLowerCase() === word.toLowerCase()
                  );
                  return ans && !ans.isCorrect;
                })
                .map((sub) => sub.studentName) || [];
            const uniqueFailedPeers = Array.from(new Set(failedPeers));

            const wordIsCorrect = isSubmitted
              ? wordResult?.isCorrect
              : getPreview(word)?.isCorrect;
            const canMarkSelf = !isSubmitted && Boolean(answers[word]?.trim()) && (overrides.has(word) || !wordIsCorrect);

            return (
              <span key={i} id={`ctx-word-${word.toLowerCase()}`} className="mx-1 my-1 inline-flex max-w-full flex-wrap items-center gap-1.5 align-middle">
                <span className="inline-flex max-w-full items-center rounded-sm border border-primary/35 bg-primary/15 px-2.5 py-0.5 text-sm font-semibold leading-snug text-primary">
                  {part.text}
                </span>

                {step === 'filling' ? (
                  <Input
                    type="text"
                    value={answers[word] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.trim()) markDraftIfNeeded();
                      setAnswers((prev) => ({ ...prev, [word]: val }));
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && !isComposing(e) && handleCheck()}
                    placeholder="nghĩa..."
                    aria-label={`Nghĩa của từ ${word}`}
                    className="inline-block h-11 w-32 max-w-full border-dashed px-2.5 text-sm sm:w-36"
                    autoComplete="off"
                  />
                ) : hideStudentAnswer ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-xs font-medium border bg-success/15 text-success border-success/30">
                    <CheckCircle2 className="h-3 w-3" />
                    <strong>{matchKeyword.answer}</strong>
                  </span>
                ) : (
                  <span
                    className={`inline-flex flex-wrap items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-xs font-medium border ${
                      wordIsCorrect
                        ? 'bg-success/15 text-success border-success/30'
                        : 'bg-destructive/15 text-destructive border-destructive/30'
                    }`}
                  >
                    {wordIsCorrect ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                    ) : (
                      <XCircle className="h-3 w-3 shrink-0" />
                    )}

                    <span>{isSubmitted ? wordResult?.studentAnswer || '(trống)' : answers[word] || '(trống)'}</span>

                    {!wordIsCorrect && (
                      <span className="text-muted-foreground">
                        → <strong className="text-success">{[isSubmitted ? wordResult?.correctAnswer : matchKeyword.answer, ...(matchKeyword.accept ?? [])].join(' / ')}</strong>
                      </span>
                    )}
                    {canMarkSelf && (
                      <Button
                        size="sm"
                        variant={overrides.has(word) ? 'success' : 'secondary'}
                        aria-pressed={overrides.has(word)}
                        onClick={() => handleOverride(word)}
                        className="ml-1 min-h-11 px-3 text-xs"
                      >
                        <Check className="h-3 w-3" />
                        {overrides.has(word) ? 'Đã tự nhận đúng' : 'Chấm đúng'}
                      </Button>
                    )}
                  </span>
                )}

                {uniqueFailedPeers.length > 0 && (
                  <span className="inline-flex gap-1 items-center ml-0.5">
                    {uniqueFailedPeers.map((peer) => {
                      const colors = getStudentColors(peer);
                      return (
                        <span
                          key={peer}
                          title={`${peer} đã làm sai từ này`}
                          className={`w-7 h-7 rounded-full border border-destructive flex items-center justify-center text-xs font-bold ${colors.bg} ${colors.text}`}
                        >
                          <MascotBadge name={peer} size={22} />
                        </span>
                      );
                    })}
                  </span>
                )}
              </span>
            );
          })}
        </p>
      </Card>

      {/* Score */}
      {!isSubmitted && step === 'reviewing' && displayScore !== undefined && verdict && (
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
              </div>
              <p className="text-sm text-secondary-foreground">
                {correctCount}/{keywords.length} từ đúng
              </p>
            </div>

            <div className="text-3xl font-bold font-mono tabular-nums text-foreground">
              {displayScore}
              <span className="text-base font-normal text-muted-foreground">/100</span>
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      {step === 'filling' && (
        <div className="space-y-3 lg:col-span-2">
          {filledCount < keywords.length && <p className="text-xs text-muted-foreground">Bạn có thể kiểm tra ngay cả khi chưa điền hết.</p>}
          <Button onClick={handleCheck} size="lg" className="w-full">
            <Eye className="h-4 w-4" />
            Kiểm tra đáp án
          </Button>
        </div>
      )}

      {step === 'reviewing' && (
        <div className="space-y-3 lg:col-span-2">
          <Card className="border-warning/40 bg-warning/5" padding="sm">
            <div className="flex items-start gap-3">
              <Lightbulb className="h-4 w-4 text-warning shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-foreground">Tự chấm lại</p>
                <p className="text-secondary-foreground leading-relaxed">
                  Máy có thể chưa biết hết từ đồng nghĩa. Nếu nghĩa bạn viết đúng hoặc sát nghĩa, nhấn{' '}
                  <strong className="text-foreground">Chấm đúng</strong> bên cạnh từ đó trước khi nộp. Từ bỏ trống không tự chấm được.
                </p>
              </div>
            </div>
          </Card>

          <Button onClick={handleSubmit} disabled={isSubmitting} loading={isSubmitting} size="lg" className="w-full">
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Đang cập nhật...' : 'Hoàn tất & Nộp bài'}
          </Button>
        </div>
      )}
    </section>
  );
}
