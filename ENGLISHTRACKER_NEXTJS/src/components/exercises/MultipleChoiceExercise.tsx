'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { QuizQuestion, QuizAnswerResult, Submission, getStudentColors, getCurrentUser, safeLocalStorageGet } from '@/lib/local-store';
import { markAssignmentDraft, readAnswerDraft, saveAnswerDraft } from '@/lib/draft-store';
import { BookOpen, CheckCircle2, ChevronDown, XCircle, Send, Lightbulb, BookOpenCheck, KeyRound, ListChecks, NotebookText, ArrowRight } from 'lucide-react';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog } from '@/components/ui/dialog';
import { formatDurationCompact } from '@/lib/copy';
import { Input, Select, Textarea } from '@/components/ui/input';
import { cleanOptionText, isTyped, markEvidence, optionForKey, optionLetter, orderWords, quizAnswerMatches } from '@/lib/quiz-json';
import { readRules } from '@/lib/grammar-json';
import { GrammarRules } from '@/components/exercises/GrammarRules';
import { OrderWords } from '@/components/exercises/OrderWords';
import { MascotBadge } from '@/components/ui/MascotBadge';
import { LANGUAGE } from '@/lib/language';

/** Above this many options (IELTS matching) the learner picks from a list box instead of a wall of buttons. */
const MAX_BUTTONS = 5;

/** What to do in a question without options. */
const TYPED_TASKS: Record<string, string> = { gap: 'Điền đáp án', fix: 'Viết lại câu cho đúng', order: 'Xếp từ thành câu' };

const CARD_ID = 'mc-question-';

/** Off while typing, and on a card that just got focus because its answer was checked: the next key would answer another question for good. */
export const shortcutsOff = (target: Pick<HTMLElement, 'tagName' | 'id'> | null) =>
  ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '') || Boolean(target?.id?.startsWith(CARD_ID));

/** Focusable only until it loses focus: with a lasting tabindex, a plain click on any card would switch the shortcuts off. */
function focusCard(index: number) {
  const card = document.getElementById(`${CARD_ID}${index}`);
  if (!card) return;
  card.tabIndex = -1;
  card.addEventListener('blur', () => card.removeAttribute('tabindex'), { once: true });
  card.focus({ preventScroll: true });
}

interface Props {
  assignmentId?: string;
  studentName?: string;
  isPracticeOnly?: boolean;
  questions: QuizQuestion[];
  /** The text the questions are about, or the rules of a grammar lesson (see grammar-json.ts). */
  passage?: string;
  onSubmit?: (answers: { questionId: number; studentAnswer: string }[]) => void;
  /** One question on its own, outside its lesson: told once whether it was right, and nothing can be handed in. */
  onAnswer?: (correct: boolean) => void;
  isSubmitting?: boolean;
  result?: QuizAnswerResult[];
  durationMs?: number;
  allowHints?: boolean;
  feedback?: string;
  allSubmissions?: Submission[];
  hideSidebar?: boolean;
  hideStudentAnswer?: boolean;
  /** Told the time already spent when unfinished answers come back after a reload. */
  onRestore?: (elapsedMs: number) => void;
}

type QuizDraft = { selected: Record<number, string>; typed: Record<number, string>; elapsedMs: number };

/** The reading text: beside the questions on a wide screen, a panel that folds away above them on a phone. */
function ReadingPassage({ passage, evidence, className }: { passage: string; evidence: { label: string; text: string }[]; className: string }) {
  const [open, setOpen] = useState(true);
  const paragraphs = useMemo(() => markEvidence(passage, evidence), [passage, evidence]);
  return (
    <Card padding="none" className={`lg:sticky lg:overflow-y-auto ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="quiz-passage"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-2 px-4 py-2 text-left text-sm font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:hidden"
      >
        <span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" aria-hidden="true" /> Bài đọc</span>
        <span className="flex items-center gap-1 text-xs font-medium text-secondary-foreground">
          {open ? 'Thu gọn' : 'Mở ra'}
          <ChevronDown className={`h-4 w-4 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </span>
      </button>
      <div id="quiz-passage" className={`allow-dictionary select-text space-y-3 px-4 pb-4 text-base leading-relaxed text-foreground lg:block lg:p-5 ${open ? '' : 'hidden'}`}>
        <h2 className="hidden text-sm font-semibold lg:block">Bài đọc</h2>
        {paragraphs.map((pieces, i) => (
          <p key={i}>
            {pieces.map((piece, k) =>
              piece.labels.length ? (
                <mark key={k} className="bg-success/15 text-foreground underline decoration-success decoration-2 underline-offset-4">
                  {piece.text}
                  {piece.ends.length > 0 && <span className="ml-1 inline-block text-xs font-semibold text-success">({piece.ends.join(', ')})</span>}
                </mark>
              ) : (
                piece.text
              )
            )}
          </p>
        ))}
      </div>
    </Card>
  );
}

export function MultipleChoiceExercise({
  assignmentId,
  studentName,
  isPracticeOnly = false,
  questions,
  passage: lessonPassage,
  onSubmit,
  onAnswer,
  isSubmitting,
  result,
  durationMs,
  feedback,
  allSubmissions,
  allowHints,
  hideSidebar,
  hideStudentAnswer,
  onRestore,
}: Props) {
  const rules = useMemo(() => readRules(lessonPassage), [lessonPassage]);
  const passage = rules ? undefined : lessonPassage;
  const [started, setStarted] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const rulesOpener = useRef<HTMLButtonElement | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Record<number, string>>({});
  // Answers typed or picked from a list box that are not checked yet; they still count when the learner submits.
  const [typed, setTyped] = useState<Record<number, string>>({});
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

  // Unfinished answers outlive a reload: feedback was already shown, so starting over would be a free retake.
  const draftId = assignmentId && studentName && !isPracticeOnly && !isSubmitted && !onAnswer ? assignmentId : null;
  const draftContent = useMemo(() => [lessonPassage ?? '', questions.map((q) => [q.id, q.question, q.options, q.answer])], [lessonPassage, questions]);
  const openedAt = useRef(Date.now());
  useEffect(() => {
    if (!draftId) return;
    const draft = readAnswerDraft<QuizDraft>(draftId, studentName!, draftContent);
    if (!draft) return;
    setSelected((prev) => ({ ...draft.selected, ...prev }));
    setTyped((prev) => ({ ...draft.typed, ...prev }));
    setStarted(true);
    openedAt.current = Date.now() - draft.elapsedMs;
    onRestore?.(draft.elapsedMs);
    // Once per lesson: `onRestore` and the content array may be new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftId, studentName]);
  useEffect(() => {
    if (!draftId || (!Object.keys(selected).length && !Object.values(typed).some((v) => v.trim()))) return;
    saveAnswerDraft(draftId, studentName!, draftContent, { selected, typed, elapsedMs: Date.now() - openedAt.current } satisfies QuizDraft);
  }, [draftId, studentName, draftContent, selected, typed]);
  /** A grammar lesson opens with its rules; the questions come after them. */
  const readingRules = Boolean(rules) && !started && !isSubmitted && !onAnswer;
  useEffect(() => {
    if (!started) return;
    topRef.current?.scrollIntoView({ block: 'start' });
    topRef.current?.focus({ preventScroll: true });
  }, [started]);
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
  const answerOf = useCallback((q: QuizQuestion) => selected[q.id] || (typed[q.id] ?? '').trim(), [selected, typed]);
  const answered = questions.filter(answerOf).length;
  const remaining = questions.length - answered;

  const answer = useCallback((q: QuizQuestion, value: string) => {
    setSelected((prev) => ({ ...prev, [q.id]: value }));
    onAnswer?.(quizAnswerMatches(q, value));
  }, [onAnswer]);

  const handleSubmit = useCallback(() => {
    if (!onSubmit || hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    onSubmit(questions.map((q) => ({ questionId: q.id, studentAnswer: answerOf(q) })));
  }, [onSubmit, questions, answerOf, isSubmitting]);

  useEffect(() => {
    if (isSubmitted || isSubmitting || readingRules || showRules) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (shortcutsOff(e.target as HTMLElement | null)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (/^[1-9a-z]$/i.test(e.key)) {
        const targetQ = questions.find((q) => !isTyped(q) && !answerOf(q));
        const letter = targetQ && optionForKey(e.key, targetQ.options.length);
        if (letter) {
          markDraftIfNeeded();
          answer(targetQ, letter);
        }
      } else if (e.key === 'Enter' && remaining === 0 && !['BUTTON', 'A'].includes((e.target as HTMLElement)?.tagName)) {
        handleSubmit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitted, isSubmitting, readingRules, showRules, questions, answerOf, remaining, answer, handleSubmit, markDraftIfNeeded]);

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

  const evidence = useMemo(
    () => questions.flatMap((q, i) => (q.evidence && (isSubmitted || selected[q.id]) ? [{ label: onAnswer ? 'Dẫn chứng' : `Câu ${i + 1}`, text: q.evidence }] : [])),
    [questions, selected, isSubmitted, onAnswer]
  );

  const correctCount = safeResultArray.filter((r) => r && r.isCorrect).length;

  const scrollToQuestion = (idx: number, offset = passage ? 96 : 24) => {
    const el = document.getElementById(`${CARD_ID}${idx}`);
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
      : 'Nộp bài';

  const renderQuestionMapGrid = (onSelect?: () => void, offset?: number) => (
    <div className="grid grid-cols-5 gap-2">
      {questions.map((q, idx) => {
        const isAnswered = !!answerOf(q);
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
            aria-label={`Câu ${idx + 1} · ${isSubmitted ? (isCorrect ? 'Đúng' : 'Cần xem lại') : (isAnswered ? 'Đã trả lời' : 'Chưa trả lời')}`}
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

  // With a passage the screen is split in two, so the question map moves behind the "Sơ đồ" button at every width.
  const showRail = !hideSidebar && !passage;
  const mostOptions = Math.max(0, ...questions.map((q) => (isTyped(q) ? 0 : q.options.length)));

  if (rules && readingRules) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Đọc quy tắc trước nhé</h2>
        <GrammarRules rules={rules} />
        <Button size="lg" className="w-full" onClick={() => setStarted(true)}>
          Làm bài tập ({questions.length} câu)
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <p className="text-center text-sm text-secondary-foreground">Bạn có thể xem lại quy tắc khi làm bài.</p>
      </div>
    );
  }

  const closeRules = () => {
    setShowRules(false);
    rulesOpener.current?.focus({ preventScroll: true });
  };
  const rulesButton = rules && (
    <Button variant="secondary" size="sm" className="min-h-11" onClick={(e) => { rulesOpener.current = e.currentTarget; setShowRules(true); }}>
      <NotebookText className="h-4 w-4" aria-hidden="true" />
      Quy tắc
    </Button>
  );

  return (
    <div ref={topRef} tabIndex={started ? -1 : undefined} className="scroll-mt-20 outline-none">
      {rules && (
        <Dialog open={showRules} onClose={closeRules} title="Quy tắc" maxWidthClass="max-w-2xl" footer={<Button autoFocus className="min-h-11" onClick={closeRules}>Đóng</Button>}>
          <GrammarRules rules={rules} />
        </Dialog>
      )}
      {hideSidebar && rules && <div className="mb-4">{rulesButton}</div>}
      {/* Sticky Mobile Status Bar */}
      {!hideSidebar && (
        <div className={`sticky top-14 z-30 mb-4 bg-rail border border-border rounded-lg p-3 flex items-center justify-between gap-3 ${passage ? 'lg:top-2' : 'lg:hidden'}`}>
          <div className="flex flex-col min-w-0 flex-1 gap-1.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-semibold text-foreground">
                {completedCount}/{questions.length} câu đã trả lời
              </span>
              {!isSubmitted && (
                <ExerciseTimer isRunning={true} className="!p-0 !border-0 !bg-transparent text-xs" />
              )}
            </div>
            <Progress value={completedCount} max={Math.max(1, questions.length)} aria-valuenow={completedCount} aria-label="Số câu đã trả lời" />
          </div>

          {rulesButton}
          <Button
            variant="secondary"
            size="sm"
            className="min-h-[44px]"
            onClick={() => setIsMobileMapOpen(true)}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Sơ đồ
          </Button>
        </div>
      )}

      <div className={showRail ? 'grid grid-cols-1 lg:grid-cols-4 gap-6 items-start' : passage ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : 'space-y-5'}>
        {passage && (
          <ReadingPassage
            passage={passage}
            evidence={evidence}
            className={hideSidebar ? 'lg:top-6 lg:max-h-[calc(100dvh-3rem)]' : 'lg:top-24 lg:max-h-[calc(100dvh-7rem)]'}
          />
        )}
        {/* Left Sidebar (Desktop Only) */}
        {showRail && (
          <div className="hidden lg:block lg:col-span-1 lg:sticky lg:top-6 z-20 space-y-4 self-start">
            {rulesButton}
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
              <Progress value={completedCount} max={Math.max(1, questions.length)} aria-valuenow={completedCount} aria-label="Số câu đã trả lời" />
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
                    Còn {remaining} câu chưa trả lời
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right Content */}
        <div className={showRail ? 'lg:col-span-3 space-y-4 w-full order-first lg:order-last' : 'min-w-0 space-y-4'}>
          {(isSubmitted || !(passage || rules)) && !onAnswer && (
            <section className={`items-start gap-3 rounded-lg border border-border bg-surface-elevated px-4 py-3 ${isSubmitted ? 'flex' : 'hidden sm:flex'}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/35 bg-primary/15 text-primary">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold tabular-nums text-foreground">
                  {isSubmitted ? `Đúng ${correctCount}/${safeResultArray.length || questions.length} câu` : 'Tủ chìa khóa trắc nghiệm'}
                </h2>
                <p className="mt-0.5 text-sm leading-relaxed text-secondary-foreground">
                  {isSubmitted ? `${durationMs ? `Làm trong ${formatDurationCompact(durationMs)}. ` : ''}Xem lại đáp án và lời giải của từng câu.` : 'Mỗi đáp án là một chìa khóa. Chọn một chìa để mở lời giải của câu hỏi.'}
                </p>
              </div>
            </section>
          )}
          {isSubmitted && feedback && (
            <div className="space-y-1 rounded-lg border border-border bg-rail px-4 py-3 text-sm">
              {feedback.split('\n').map((line, i) => (
                <p key={i} className={i === 0 ? 'font-semibold text-foreground' : 'text-secondary-foreground'}>
                  {line}
                </p>
              ))}
            </div>
          )}

          {/* Questions */}
          {questions.map((q, idx) => {
            const qResult = getResult(q.id);
            const hasAnsweredLocal = !!selected[q.id];
            const typedIn = isTyped(q);
            const listBox = !typedIn && q.options.length > MAX_BUTTONS;
            const optionText = (letter: string) => (/^[A-Z]$/.test(letter) ? `${letter}. ${cleanOptionText(q.options[letter.charCodeAt(0) - 65], letter)}` : letter);
            const given = String((isSubmitted ? qResult?.studentAnswer : selected[q.id]) ?? '').trim();
            const answerLetter = (q.answer ?? '').trim().toUpperCase();
            const answerIdx = /^[A-Z]$/.test(answerLetter) ? answerLetter.charCodeAt(0) - 65 : -1;
            const localIsCorrect = quizAnswerMatches(q, selected[q.id] ?? '');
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
                id={`${CARD_ID}${idx}`}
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
                  {!onAnswer && `Câu ${idx + 1} · `}{showAnswer ? (isCorrect ? 'Đúng' : 'Cần xem lại') : typedIn ? TYPED_TASKS[q.kind!] : 'Chọn chìa khóa'}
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

                  {/* Answer */}
                  {(typedIn || listBox) && !showAnswer && (
                    <form
                      className={q.kind === 'fix' || q.kind === 'order' ? 'flex flex-col gap-3' : 'flex gap-2'}
                      onSubmit={(e) => {
                        e.preventDefault();
                        const value = (typed[q.id] ?? '').trim();
                        if (!value) return;
                        // The field is about to disappear; without this, focus falls to the page.
                        focusCard(idx);
                        answer(q, value);
                      }}
                    >
                      {listBox ? (
                        <Select
                          value={typed[q.id] ?? ''}
                          onChange={(e) => {
                            markDraftIfNeeded();
                            setTyped((prev) => ({ ...prev, [q.id]: e.target.value }));
                          }}
                          aria-label={`Trả lời câu ${idx + 1}`}
                          className="min-w-0 text-base md:h-11"
                        >
                          <option value="">Chọn đáp án</option>
                          {q.options.map((_, i) => (
                            <option key={i} value={optionLetter(i)}>{optionText(optionLetter(i))}</option>
                          ))}
                        </Select>
                      ) : q.kind === 'order' ? (
                        <OrderWords
                          words={orderWords(q)}
                          label={`Câu ${idx + 1}: xếp từ thành câu`}
                          onChange={(sentence) => {
                            markDraftIfNeeded();
                            setTyped((prev) => ({ ...prev, [q.id]: sentence }));
                          }}
                        />
                      ) : q.kind === 'fix' ? (
                        <Textarea
                          lang={LANGUAGE.htmlLang}
                          rows={2}
                          value={typed[q.id] ?? ''}
                          onChange={(e) => {
                            markDraftIfNeeded();
                            setTyped((prev) => ({ ...prev, [q.id]: e.target.value }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                            e.preventDefault();
                            if (!e.repeat) e.currentTarget.form?.requestSubmit();
                          }}
                          aria-label={`Viết lại câu ${idx + 1} cho đúng`}
                          placeholder="Gõ lại cả câu cho đúng"
                          autoComplete="off"
                          autoCorrect="off"
                          spellCheck={false}
                          className="text-base"
                        />
                      ) : (
                        <Input
                          value={typed[q.id] ?? ''}
                          onChange={(e) => {
                            markDraftIfNeeded();
                            setTyped((prev) => ({ ...prev, [q.id]: e.target.value }));
                          }}
                          aria-label={`Trả lời câu ${idx + 1}`}
                          placeholder="Gõ đáp án"
                          autoComplete="off"
                          autoCapitalize="off"
                          autoCorrect="off"
                          spellCheck={false}
                          className="min-w-0 text-base md:h-11"
                        />
                      )}
                      <Button type="submit" variant="secondary" disabled={!(typed[q.id] ?? '').trim()} className="min-h-11 shrink-0">
                        Kiểm tra
                      </Button>
                    </form>
                  )}
                  {(typedIn || listBox) && showAnswer && !hideStudentAnswer && (
                    <p className="text-sm text-secondary-foreground">
                      {rules ? 'Bạn' : 'Em'} trả lời: <span className="break-words font-semibold text-foreground">{!given ? '(bỏ trống)' : typedIn ? given : optionText(given.toUpperCase())}</span>
                    </p>
                  )}
                  {!typedIn && !listBox && (
                    <div className={`grid grid-cols-1 gap-2.5 sm:grid-cols-2 ${passage ? 'lg:grid-cols-1' : ''}`}>
                      {q.options.map((opt, optIdx) => {
                        const label = optionLetter(optIdx);
                        const isChosen = hideStudentAnswer
                          ? false
                          : isSubmitted
                            ? String(qResult?.studentAnswer).trim().toUpperCase() === label
                            : selected[q.id] === label;
                        const isCorrectOpt = showAnswer && optIdx === answerIdx;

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
                                answer(q, label);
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
                  )}

                  {/* Explanation */}
                  {showAnswer && (
                    <div className="p-4 rounded-md bg-rail border border-border space-y-2.5 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center gap-2 text-success font-medium">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Đáp án đúng:</span>
                        <span className="font-semibold text-foreground">
                          {typedIn ? [q.answer, ...(q.accept ?? [])].join(' / ') : optionText(answerLetter)}
                        </span>
                      </div>

                      {/* On a phone the marked passage is off screen. */}
                      {passage && q.evidence && <p className="text-secondary-foreground lg:hidden">Dẫn chứng: “{q.evidence}”</p>}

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

          {!isSubmitted && onSubmit && (
            <div className="flex justify-center pt-1">
              <KeyboardShortcutGuide
                shortcuts={[
                  ...(mostOptions > 1 ? [{ key: `1-${Math.min(mostOptions, 9)} / A-${optionLetter(mostOptions - 1)}`, label: 'Chọn đáp án' }] : []),
                  { key: 'Enter', label: 'Nộp bài' },
                ]}
              />
            </div>
          )}

          {!isSubmitted && onSubmit && (
            <div className={`pt-4 border-t border-border space-y-2 ${passage ? '' : 'lg:hidden'}`}>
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
                  Còn {remaining} câu chưa trả lời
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
          description={`Đã trả lời ${completedCount}/${questions.length} câu.`}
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
    </div>
  );
}
