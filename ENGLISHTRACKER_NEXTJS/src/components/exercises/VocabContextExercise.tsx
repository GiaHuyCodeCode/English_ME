'use client';

import { useState, useEffect, useRef } from 'react';
import { VocabKeyword, VocabAnswerResult, isFuzzyMatch, Submission, getStudentColors, getCurrentUser, safeLocalStorageGet } from '@/lib/local-store';
import { markAssignmentDraft } from '@/lib/draft-store';
import { BookOpen, CheckCircle2, XCircle, Lightbulb, Send, Eye, Check, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  const [step, setStep] = useState<'filling' | 'reviewing' | 'finished'>(result ? 'finished' : 'filling');
  const [overrides, setOverrides] = useState<Set<string>>(new Set());

  const isSubmitted = step === 'finished';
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
  const parts = passage.split(/(\[[^\]]+\])/g);

  const getResult = (word: string) =>
    result?.find((r) => r.word.toLowerCase() === word.toLowerCase());

  const handleCheck = () => {
    setStep('reviewing');
  };

  const handleOverride = (word: string) => {
    setOverrides((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
  };

  const hasSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!result) {
      hasSubmittedRef.current = false;
    }
  }, [result]);

  const handleSubmit = () => {
    if (hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    onSubmit(
      keywords.map((k) => ({ word: k.word, studentAnswer: answers[k.word] || '' })),
      Array.from(overrides)
    );
    setStep('finished');
  };

  const filledCount = Object.values(answers).filter((v) => v.trim()).length;
  const previewCorrectCount = keywords.filter(
    (k) => overrides.has(k.word) || isFuzzyMatch(answers[k.word] || '', k.answer)
  ).length;
  const previewScore = keywords.length > 0 ? Math.round((previewCorrectCount / keywords.length) * 100) : 0;

  const correctCount = isSubmitted ? (result?.filter((r) => r.isCorrect).length ?? 0) : previewCorrectCount;
  const displayScore = isSubmitted ? score : previewScore;
  const verdict = displayScore !== undefined ? getScoreVerdict(displayScore) : null;

  return (
    <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start">
      <Card variant="muted" className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <BookOpen className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          Khôi phục trang sách
        </h2>
        <ol className="grid gap-2.5 text-sm text-secondary-foreground sm:grid-cols-3 lg:grid-cols-1">
          <li aria-current={step === 'filling' ? 'step' : undefined} className="flex items-start gap-2.5 rounded-md border border-border bg-rail p-2.5 aria-[current=step]:border-primary aria-[current=step]:bg-primary/10">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-primary font-mono font-bold text-primary-foreground">1</span>
            <span className="leading-relaxed">
              Đọc đoạn văn và điền <strong className="text-foreground">nghĩa tiếng Việt</strong> cho các từ được đánh dấu.
            </span>
          </li>
          <li aria-current={step === 'reviewing' ? 'step' : undefined} className="flex items-start gap-2.5 rounded-md border border-border bg-rail p-2.5 aria-[current=step]:border-primary aria-[current=step]:bg-primary/10">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-warning/40 bg-warning/20 font-mono font-bold text-warning">2</span>
            <span className="leading-relaxed">
              Chọn <strong className="text-foreground">Kiểm tra đáp án</strong> và nhấn{' '}
              <strong className="text-foreground">Chấm đúng</strong> nếu câu trả lời của bạn sát nghĩa.
            </span>
          </li>
          <li aria-current={isSubmitted ? 'step' : undefined} className="flex items-start gap-2.5 rounded-md border border-border bg-rail p-2.5 aria-[current=step]:border-primary aria-[current=step]:bg-primary/10">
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
          </div>
          {step === 'filling' && keywords.length > 0 && (
            <Progress value={filledCount} max={keywords.length} aria-valuenow={filledCount} aria-label="Số từ đã điền" />
          )}
        </div>
        <p className="break-words px-4 py-4 text-base leading-9 text-foreground sm:px-5">
          {parts.map((part, i) => {
            const match = part.match(/^\[(.+)\]$/);
            if (!match) return <span key={i} className="text-secondary-foreground">{part}</span>;

            const word = match[1];
            const wordResult = getResult(word);
            const matchKeyword = keywords.find((k) => k.word.toLowerCase() === word.toLowerCase());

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
              : overrides.has(word) || isFuzzyMatch(answers[word] || '', matchKeyword?.answer || '');

            return (
              <span key={i} id={`ctx-word-${word.toLowerCase()}`} className="mx-1 my-1 inline-flex max-w-full flex-wrap items-center gap-1.5 align-middle">
                <span className="inline-flex max-w-full items-center rounded-sm border border-primary/35 bg-primary/15 px-2.5 py-0.5 text-sm font-semibold leading-snug text-primary">
                  {word}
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
                    onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
                    placeholder="nghĩa..."
                    aria-label={`Nghĩa của từ ${word}`}
                    className="inline-block h-11 w-32 max-w-full border-dashed px-2.5 text-sm sm:w-36"
                    autoComplete="off"
                  />
                ) : hideStudentAnswer ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-xs font-medium border bg-success/15 text-success border-success/30">
                    <CheckCircle2 className="h-3 w-3" />
                    <strong>{matchKeyword?.answer}</strong>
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
                      <span className="text-muted-foreground ml-1 inline-flex items-center gap-1.5 flex-wrap">
                        → <strong className="text-success">{isSubmitted ? wordResult?.correctAnswer : matchKeyword?.answer}</strong>

                        {!isSubmitted && (
                          <Button
                            size="sm"
                            variant={overrides.has(word) ? 'success' : 'secondary'}
                            onClick={() => handleOverride(word)}
                            className="h-7 px-2 text-xs ml-1"
                            title={
                              overrides.has(word)
                                ? 'Nhấn để bỏ tự chấm'
                                : 'Nghĩa tương đương? Nhấn để tự công nhận đáp án đúng'
                            }
                          >
                            <Check className="h-3 w-3" />
                            {overrides.has(word) ? 'Đã tự nhận đúng' : 'Chấm đúng'}
                          </Button>
                        )}
                      </span>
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
      {(step === 'reviewing' || isSubmitted) && displayScore !== undefined && verdict && (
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
                {isSubmitted && durationMs ? (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-mono tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDurationCompact(durationMs)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-secondary-foreground">
                {correctCount}/{keywords.length} từ đúng
                {isSubmitted ? ' — điểm tính theo đối soát tự động và phần tự chấm.' : ''}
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
                <p className="font-semibold text-foreground">Quá trình tự chấm thủ công (Self-grading)</p>
                <p className="text-secondary-foreground leading-relaxed">
                  Hệ thống tự động có thể chưa nhận diện hết từ đồng nghĩa tiếng Việt. Vui lòng rà soát các từ bị đánh dấu sai; nếu nghĩa của bạn{' '}
                  <strong className="text-foreground">đã đúng hoặc sát nghĩa</strong>, nhấn{' '}
                  <strong className="text-foreground">Chấm đúng</strong> ngay bên cạnh trước khi nộp bài.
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
