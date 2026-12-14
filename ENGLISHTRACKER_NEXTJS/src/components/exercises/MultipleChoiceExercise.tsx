'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { QuizQuestion, QuizAnswerResult, Submission, getStudentColors, getCurrentUser, safeLocalStorageGet } from '@/lib/local-store';
import { markAssignmentDraft } from '@/lib/draft-store';
import { CheckCircle2, XCircle, Send, ArrowLeft, Lightbulb, BookOpenCheck, Clock, KeyRound, ListChecks } from 'lucide-react';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog } from '@/components/ui/dialog';
import { formatDurationCompact, getScoreVerdict } from '@/lib/copy';
import { shouldEnableAutoSubmit } from '@/lib/auto-submit';
import { useAutoSubmitCountdown } from '@/hooks/useAutoSubmitCountdown';
import { AutoSubmitCountdownBanner } from '@/components/ui/AutoSubmitCountdownBanner';
import { MascotBadge } from '@/components/ui/MascotBadge';

interface Props {
  assignmentId?: string;
  studentName?: string;
  isPracticeOnly?: boolean;
  questions: QuizQuestion[];
  onSubmit: (answers: { questionId: number; studentAnswer: string }[]) => void;
  isSubmitting?: boolean;
  result?: QuizAnswerResult[];
  score?: number;
  durationMs?: number;
  allowHints?: boolean;
  feedback?: string;
  allSubmissions?: Submission[];
  hideSidebar?: boolean;
  hideStudentAnswer?: boolean;
}

const LABELS = ['A', 'B', 'C', 'D'];

export function MultipleChoiceExercise({
  assignmentId,
  studentName,
  isPracticeOnly = false,
  questions,
  onSubmit,
  isSubmitting,
  result,
  score,
  durationMs,
  feedback,
  allSubmissions,
  allowHints,
  hideSidebar,
  hideStudentAnswer,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [revealedHints, setRevealedHints] = useState<Set<number>>(new Set());
  const [isMobileMapOpen, setIsMobileMapOpen] = useState(false);
  const hasSubmittedRef = useRef<boolean>(false);
  const wasSubmittingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!result) {
      hasSubmittedRef.current = false;
    }
  }, [result]);

  useEffect(() => {
    if (isSubmitting) {
      wasSubmittingRef.current = true;
    } else if (wasSubmittingRef.current) {
      wasSubmittingRef.current = false;
      if (!result) {
        hasSubmittedRef.current = false;
      }
    }
  }, [isSubmitting, result]);

  useEffect(() => {
    if (!allowHints) return;
    setRevealedHints((prev) => {
      const next = new Set(prev);
      let changed = false;
      questions.forEach((q) => {
        if (q.hint && selected[q.id] && !next.has(q.id)) {
          next.add(q.id);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [selected, allowHints, questions]);

  const isSubmitted = !!result;
  const draftMarkedRef = useRef(false);
  const markDraftIfNeeded = useCallback(() => {
    if (draftMarkedRef.current || isPracticeOnly || isSubmitted || !assignmentId) return;
    const user = getCurrentUser();
    const resolved = studentName || (user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student'));
    if (resolved) {
      draftMarkedRef.current = true;
      markAssignmentDraft(assignmentId, resolved);
    }
  }, [assignmentId, isPracticeOnly, isSubmitted, studentName]);
  const answered = Object.keys(selected).length;
  const remaining = questions.length - answered;

  const handleSubmit = useCallback(() => {
    if (hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    onSubmit(questions.map((q) => ({ questionId: q.id, studentAnswer: selected[q.id] || '' })));
  }, [onSubmit, questions, selected, isSubmitting]);

  const autoSubmitEnabled = shouldEnableAutoSubmit({ type: 'multiple_choice' });
  const {
    secondsLeft,
    isActive: isAutoSubmitActive,
    cancel: cancelAutoSubmit,
    submitNow,
  } = useAutoSubmitCountdown({
    enabled: autoSubmitEnabled,
    isReady: remaining === 0 && questions.length > 0,
    isSubmitting: Boolean(isSubmitting),
    isSubmitted,
    durationSec: 0,
    onAutoSubmit: handleSubmit,
  });

  useEffect(() => {
    if (isSubmitted || isSubmitting) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;

      const key = e.key.toUpperCase();
      let optIdx = -1;
      if (['1', 'A'].includes(key)) optIdx = 0;
      else if (['2', 'B'].includes(key)) optIdx = 1;
      else if (['3', 'C'].includes(key)) optIdx = 2;
      else if (['4', 'D'].includes(key)) optIdx = 3;

      if (optIdx >= 0) {
        const targetQ = questions.find((q) => !selected[q.id]) || questions[0];
        if (targetQ && targetQ.options[optIdx]) {
          markDraftIfNeeded();
          setSelected((prev) => ({ ...prev, [targetQ.id]: LABELS[optIdx] }));
        }
      } else if (e.key === 'Enter' && Object.keys(selected).length === questions.length) {
        handleSubmit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitted, isSubmitting, questions, selected, handleSubmit, markDraftIfNeeded]);

  const safeResultArray: QuizAnswerResult[] = Array.isArray(result)
    ? result
    : typeof result === 'string'
      ? (() => {
          try {
            const p = JSON.parse(result);
            return Array.isArray(p) ? p : [];
          } catch {
            return [];
          }
        })()
      : [];

  const getResult = (qid: number) => safeResultArray.find((r) => r && String(r.questionId) === String(qid));
  const completedCount = isSubmitted
    ? questions.filter((question) => String(getResult(question.id)?.studentAnswer ?? '').trim()).length
    : answered;

  const cleanOptionText = (opt: string, label: string) => {
    if (!opt) return '';
    const trimmed = opt.trim();
    const regex = new RegExp(`^${label}\\s*([\\.\\-\\/\\):])\\s*`, 'i');
    return trimmed.replace(regex, '');
  };

  const correctCount = safeResultArray.filter((r) => r && r.isCorrect).length;
  const verdict = score !== undefined ? getScoreVerdict(score) : null;

  const scrollToQuestion = (idx: number, offset = 24) => {
    const el = document.getElementById(`mc-question-${idx}`);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - offset;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'instant' : 'smooth' });
    }
  };

  const submitLabel = isSubmitting
    ? 'Đang chấm...'
    : answered < questions.length
      ? `Nộp bài (${answered}/${questions.length})`
      : isAutoSubmitActive && secondsLeft !== null
        ? `Nộp ngay (${secondsLeft}s)`
        : 'Hoàn thành & Nộp bài';

  const renderQuestionMapGrid = (onSelect?: () => void, offset = 24) => (
    <div className="grid grid-cols-5 gap-2">
      {questions.map((q, idx) => {
        const isAnswered = !!selected[q.id];
        const qResult = getResult(q.id);
        const isCorrect = qResult?.isCorrect;

        let cls = 'bg-surface-elevated text-secondary-foreground border-border hover:border-border-strong';
        if (isSubmitted) {
          cls = isCorrect
            ? 'bg-success/15 text-success border-success/40'
            : 'bg-destructive/15 text-destructive border-destructive/40';
        } else if (isAnswered) {
          cls = 'bg-primary/15 text-primary border-primary/40';
        }

        return (
          <button
            key={q.id}
            type="button"
            aria-label={`Câu ${idx + 1} · ${isSubmitted ? (isCorrect ? 'Đúng' : 'Cần xem lại') : (isAnswered ? 'Đã chọn' : 'Chưa chọn')}`}
            onClick={() => {
              scrollToQuestion(idx, offset);
              onSelect?.();
            }}
            className={`min-h-11 rounded-md text-sm font-mono font-semibold flex items-center justify-center border transition-colors cursor-pointer ${cls}`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Sticky Mobile Status Bar */}
      {!hideSidebar && (
        <div className="sticky top-14 z-30 lg:hidden mb-4 bg-rail border border-border rounded-lg p-3 flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => router.push('/student/assignments')}
            aria-label="Quay lại danh sách bài tập"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex flex-col min-w-0 flex-1 gap-1.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-semibold text-foreground">
                {completedCount}/{questions.length} câu đã chọn
              </span>
              {!isSubmitted && (
                <ExerciseTimer isRunning={true} className="!p-0 !border-0 !bg-transparent text-xs" />
              )}
            </div>
            <Progress value={completedCount} max={Math.max(1, questions.length)} aria-valuenow={completedCount} aria-label="Số câu đã chọn đáp án" />
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsMobileMapOpen(true)}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Sơ đồ
          </Button>
        </div>
      )}

      <div className={hideSidebar ? 'space-y-5' : 'grid grid-cols-1 lg:grid-cols-4 gap-6 items-start'}>
        {/* Left Sidebar (Desktop Only) */}
        {!hideSidebar && (
          <div className="hidden lg:block lg:col-span-1 lg:sticky lg:top-6 z-20 space-y-4 self-start">
            {!isSubmitted && (
              <Card padding="sm" className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Thời gian làm bài</span>
                <ExerciseTimer isRunning={true} />
              </Card>
            )}

            <Card className="space-y-4 max-h-[calc(100vh-160px)] overflow-y-auto">
              <div className="flex items-center justify-between text-xs font-medium text-secondary-foreground tabular-nums">
                <span>Sơ đồ câu hỏi</span>
                <span className="font-mono">
                  {completedCount}/{questions.length}
                </span>
              </div>
              <Progress value={completedCount} max={Math.max(1, questions.length)} aria-valuenow={completedCount} aria-label="Số câu đã chọn đáp án" />
              {renderQuestionMapGrid()}
            </Card>

            {!isSubmitted && (
              <div className="space-y-2">
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || answered === 0}
                  loading={isSubmitting}
                  size="lg"
                  className="w-full"
                >
                  <Send className="h-4 w-4" />
                  {submitLabel}
                </Button>
                {remaining > 0 && (
                  <p className="text-xs text-warning text-center font-medium tabular-nums">
                    Còn {remaining} câu chưa chọn đáp án
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right Content */}
        <div className={hideSidebar ? 'space-y-4' : 'lg:col-span-3 space-y-4 w-full order-first lg:order-last'}>
          <section className="flex items-start gap-3 rounded-lg border border-border bg-surface-elevated px-4 py-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/35 bg-primary/15 text-primary">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">Tủ chìa khóa trắc nghiệm</h2>
              <p className="mt-0.5 text-sm leading-relaxed text-secondary-foreground">
                {isSubmitted ? 'Xem lại đáp án và lời giải của từng câu.' : 'Mỗi đáp án là một chìa khóa. Chọn một chìa để mở lời giải của câu hỏi.'}
              </p>
            </div>
          </section>
          {/* Score Banner */}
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
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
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
                  <p className="text-sm text-secondary-foreground tabular-nums">
                    Trả lời đúng {correctCount}/{safeResultArray.length || questions.length} câu
                  </p>
                </div>

                <div className="text-3xl font-bold font-mono tabular-nums text-foreground">
                  {score}
                  <span className="text-base font-normal text-muted-foreground">/100</span>
                </div>
              </div>

              {feedback && (
                <div className="mt-4 pt-3 border-t border-border text-sm space-y-1">
                  {feedback.split('\n').map((line, i) => (
                    <p key={i} className={i === 0 ? 'font-semibold text-foreground' : 'text-secondary-foreground'}>
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Questions */}
          {questions.map((q, idx) => {
            const qResult = getResult(q.id);
            const hasAnsweredLocal = !!selected[q.id];
            const localIsCorrect = selected[q.id] === q.answer;
            const isCorrect = hideStudentAnswer ? true : isSubmitted ? qResult?.isCorrect : localIsCorrect;
            const showAnswer = isSubmitted || hasAnsweredLocal;

            const failedPeersForQuestion =
              allSubmissions
                ?.filter((sub) => {
                  let answersArray: unknown = sub.quizAnswers || (sub as unknown as { details?: unknown }).details;
                  if (typeof answersArray === 'string') {
                    try {
                      answersArray = JSON.parse(answersArray);
                    } catch {
                      answersArray = null;
                    }
                  }
                  if (!Array.isArray(answersArray)) return false;
                  const ans = answersArray.find(
                    (a: { questionId?: number; isCorrect?: boolean }) =>
                      a && String(a.questionId) === String(q.id)
                  );
                  return ans && !ans.isCorrect;
                })
                .map((sub) => sub.studentName) || [];
            const uniqueFailedPeersForQuestion = Array.from(new Set(failedPeersForQuestion));

            return (
              <Card
                key={q.id}
                id={`mc-question-${idx}`}
                padding="none"
                className={`overflow-hidden ${
                  showAnswer
                    ? isCorrect
                      ? 'border-success/35'
                      : 'border-destructive/35'
                    : ''
                }`}
              >
                <div className="border-b border-border bg-surface-elevated/65 px-4 py-2 text-xs font-semibold text-secondary-foreground md:px-5">
                  Câu {idx + 1} · {showAnswer ? (isCorrect ? 'Đúng' : 'Cần xem lại') : 'Chọn chìa khóa'}
                </div>
                <div className="p-4 md:p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0 space-y-2">
                      {uniqueFailedPeersForQuestion.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {uniqueFailedPeersForQuestion.map((peer) => {
                            const colors = getStudentColors(peer || 'Unknown');
                            return (
                              <span
                                key={peer || 'unknown'}
                                title={`${peer} đã làm sai câu này`}
                                className={`w-6 h-6 rounded-full border border-destructive flex items-center justify-center text-xs font-bold ${colors.bg} ${colors.text}`}
                              >
                                <MascotBadge name={peer || 'Unknown'} size={18} />
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {((showAnswer && q.hint) || (allowHints && q.hint && !showAnswer && revealedHints.has(q.id))) && (
                        <div className="text-xs text-warning bg-warning/10 border border-warning/25 rounded-md px-3 py-2 flex items-start gap-2">
                          <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-foreground">Gợi ý:</strong> {q.hint}
                          </span>
                        </div>
                      )}

                      <h3 className="font-semibold text-base text-foreground leading-relaxed select-text">
                        {q.question}
                      </h3>

                      {showAnswer && q.translation && (
                        <p className="text-xs text-secondary-foreground leading-relaxed">
                          Dịch nghĩa: {q.translation}
                        </p>
                      )}
                    </div>

                    {showAnswer ? (
                      isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive shrink-0" />
                      )
                    ) : (
                      allowHints &&
                      q.hint && (
                        <Button
                          variant={revealedHints.has(q.id) ? 'secondary' : 'ghost'}
                          size="icon-sm"
                          onClick={() =>
                            setRevealedHints((prev) => {
                              const next = new Set(prev);
                              if (next.has(q.id)) next.delete(q.id);
                              else next.add(q.id);
                              return next;
                            })
                          }
                          title={revealedHints.has(q.id) ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                          aria-label={revealedHints.has(q.id) ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                        >
                          <Lightbulb className={`h-4 w-4 ${revealedHints.has(q.id) ? 'text-warning' : ''}`} />
                        </Button>
                      )
                    )}
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const label = LABELS[optIdx];
                      const isChosen = hideStudentAnswer
                        ? false
                        : isSubmitted
                          ? String(qResult?.studentAnswer).trim().toUpperCase() === label
                          : selected[q.id] === label;
                      const isCorrectOpt = showAnswer && q.answer.toUpperCase() === label;

                      let cls =
                        'border border-border bg-rail text-secondary-foreground hover:border-border-strong hover:text-foreground cursor-pointer';
                      if (!showAnswer && isChosen)
                        cls = 'border-2 border-primary bg-primary/15 text-foreground font-semibold cursor-pointer';
                      if (showAnswer && isCorrectOpt)
                        cls = 'border border-success bg-success/15 text-success font-semibold cursor-default';
                      if (showAnswer && isChosen && !isCorrectOpt)
                        cls = 'border border-destructive bg-destructive/10 text-destructive line-through cursor-default';
                      if (showAnswer && !isChosen && !isCorrectOpt)
                        cls = 'border border-border/50 bg-rail/60 text-muted-foreground cursor-default';

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => {
                            if (!showAnswer) {
                              markDraftIfNeeded();
                              setSelected((prev) => ({ ...prev, [q.id]: label }));
                            }
                          }}
                          disabled={showAnswer}
                          aria-pressed={isChosen}
                          className={`allow-dictionary min-h-12 flex items-center gap-3 px-3 py-2.5 rounded-md text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${cls}`}
                        >
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm border border-current bg-surface font-mono text-xs font-bold">
                            {label}
                          </span>
                          <span className="min-w-0 flex-1 break-words leading-snug">{cleanOptionText(opt, label)}</span>
                          {isCorrectOpt && <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {showAnswer && (
                    <div className="p-4 rounded-md bg-rail border border-border space-y-2.5 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center gap-2 text-success font-medium">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Đáp án đúng:</span>
                        <span className="font-semibold text-foreground">
                          {q.answer.toUpperCase()}.{' '}
                          {cleanOptionText(q.options[LABELS.indexOf(q.answer.toUpperCase())] || '', q.answer.toUpperCase())}
                        </span>
                      </div>

                      {q.explanation && (
                        <div className="pt-2 border-t border-border space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                            <BookOpenCheck className="w-3.5 h-3.5 text-primary" />
                            <span>Giải thích chi tiết</span>
                          </div>
                          <div className="text-secondary-foreground leading-relaxed space-y-1">
                            {q.explanation.split('\n').map((line, lIdx) => (
                              <p key={lIdx}>{line}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}

          {!isSubmitted && (
            <AutoSubmitCountdownBanner
              secondsLeft={secondsLeft}
              isActive={isAutoSubmitActive}
              isSubmitting={isSubmitting}
              onSubmitNow={submitNow}
              onCancel={cancelAutoSubmit}
            />
          )}

          {!isSubmitted && (
            <div className="flex justify-center pt-1">
              <KeyboardShortcutGuide
                shortcuts={[
                  { key: '1-4 / A-D', label: 'Chọn đáp án' },
                  { key: 'Enter', label: 'Nộp bài' },
                ]}
              />
            </div>
          )}

          {!isSubmitted && (
            <div className="pt-4 border-t border-border space-y-2 lg:hidden">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || answered === 0}
                loading={isSubmitting}
                size="lg"
                className="w-full"
              >
                <Send className="h-4 w-4" />
                {submitLabel}
              </Button>
              {remaining > 0 && (
                <p className="text-xs text-warning text-center font-medium tabular-nums">
                  Còn {remaining} câu chưa chọn đáp án
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Question Map Dialog */}
      {!hideSidebar && (
        <Dialog
          open={isMobileMapOpen}
          onClose={() => setIsMobileMapOpen(false)}
          title="Sơ đồ câu hỏi"
          description={`Đã chọn đáp án ${completedCount}/${questions.length} câu.`}
          footer={
            !isSubmitted ? (
              <Button
                onClick={() => {
                  handleSubmit();
                  setIsMobileMapOpen(false);
                }}
                disabled={isSubmitting || answered === 0}
                loading={isSubmitting}
                className="w-full"
              >
                <Send className="h-4 w-4" />
                {submitLabel}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setIsMobileMapOpen(false)}>
                Đóng
              </Button>
            )
          }
        >
          <div className="space-y-4">
            {!isSubmitted && (
              <div className="flex items-center justify-between p-3 rounded-md bg-rail border border-border">
                <span className="text-xs text-muted-foreground">Thời gian làm bài</span>
                <ExerciseTimer isRunning={true} />
              </div>
            )}
            {renderQuestionMapGrid(() => setIsMobileMapOpen(false), 80)}
          </div>
        </Dialog>
      )}
    </>
  );
}
