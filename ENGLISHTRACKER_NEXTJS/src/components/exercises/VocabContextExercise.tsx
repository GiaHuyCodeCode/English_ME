'use client';

import { useState, useEffect, useRef } from 'react';
import { VocabKeyword, VocabAnswerResult, isFuzzyMatch, Submission, getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { CheckCircle2, XCircle, Lightbulb, Send, Eye, Check, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatDurationCompact, getScoreVerdict } from '@/lib/copy';

interface Props {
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
    <div className="space-y-5">
      {/* Guide Steps */}
      <Card variant="muted" padding="sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Lightbulb className="h-4 w-4 text-warning shrink-0" />
            <span>Hướng dẫn 3 bước làm bài &amp; tự chấm sát nghĩa</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-secondary-foreground">
            <div className="flex items-start gap-2.5 p-2.5 rounded-md bg-rail border border-border">
              <span className="w-5 h-5 rounded-sm bg-primary text-primary-foreground font-mono font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <span className="leading-relaxed">
                Đọc đoạn văn và điền <strong className="text-foreground">nghĩa tiếng Việt</strong> cho các từ được đánh dấu.
              </span>
            </div>
            <div className="flex items-start gap-2.5 p-2.5 rounded-md bg-rail border border-border">
              <span className="w-5 h-5 rounded-sm bg-warning/20 text-warning border border-warning/40 font-mono font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <span className="leading-relaxed">
                Chọn <strong className="text-foreground">Kiểm tra đáp án</strong> và nhấn{' '}
                <strong className="text-foreground">Chấm đúng</strong> nếu câu trả lời của bạn sát nghĩa.
              </span>
            </div>
            <div className="flex items-start gap-2.5 p-2.5 rounded-md bg-rail border border-border">
              <span className="w-5 h-5 rounded-sm bg-success/20 text-success border border-success/40 font-mono font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <span className="leading-relaxed">
                Nhấn <strong className="text-foreground">Hoàn tất &amp; Nộp bài</strong> để ghi nhận điểm chính thức.
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Passage */}
      <Card padding="lg">
        <p className="leading-10 text-sm text-foreground">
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
              <span key={i} id={`ctx-word-${word.toLowerCase()}`} className="inline-flex flex-wrap items-center gap-1.5 mx-1 my-1">
                <span className="inline-flex items-center bg-primary/15 border border-primary/35 text-primary font-semibold px-2.5 py-0.5 rounded-sm text-xs">
                  {word}
                </span>

                {step === 'filling' ? (
                  <Input
                    type="text"
                    value={answers[word] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [word]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
                    placeholder="nghĩa..."
                    aria-label={`Nghĩa của từ ${word}`}
                    className="w-28 sm:w-32 h-8 px-2.5 text-xs inline-block"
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
                          {getStudentAvatar(peer)}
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
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              Đã điền: {filledCount}/{keywords.length} từ
            </span>
            {filledCount < keywords.length && <span>Bạn có thể kiểm tra ngay cả khi chưa điền hết</span>}
          </div>
          <Button onClick={handleCheck} size="lg" className="w-full">
            <Eye className="h-4 w-4" />
            Kiểm tra đáp án
          </Button>
        </div>
      )}

      {step === 'reviewing' && (
        <div className="space-y-3">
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
    </div>
  );
}
