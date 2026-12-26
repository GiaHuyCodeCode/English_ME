'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Lightbulb, RotateCcw, Send } from 'lucide-react';
import { SpeakingTask } from '@/components/exercises/SpeakingTask';
import { SentenceFeedback } from '@/components/exercises/WritingReview';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useDraftMark } from '@/hooks/useDraftMark';
import { readDraftText, saveDraftText } from '@/lib/draft-store';
import { bestAnswer } from '@/lib/sentence-scoring';
import type { QuizQuestion, WritingEssay } from '@/lib/types';
import { cn } from '@/lib/utils';
import { usesAnyForm, wordCount, type WritingAnswer } from '@/lib/writing-grade';
import { partLabel } from '@/lib/writing-marks';
import { LANGUAGE } from '@/lib/language';

type Draft = { index: number; texts: Record<string, string>; seconds: Record<string, number> };

/** Practice keeps its own draft, so it never mixes with the work to hand in. */
export const writingDraftId = (assignmentId: string, isPractice: boolean) => (isPractice ? `${assignmentId}#practice` : assignmentId);

function SentenceTask({ question, first, onFirstTry }: { question: QuizQuestion; first?: string; onFirstTry: (text: string) => void }) {
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<string | null>(first ?? null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const check = () => {
    const text = typed.trim();
    if (!text) return;
    if (first === undefined) onFirstTry(text);
    setChecked(text);
  };
  const best = checked === null ? null : bestAnswer(checked, question.answer, question.accept);
  const firstScore = first === undefined ? 100 : bestAnswer(first, question.answer, question.accept).accuracy;

  return (
    <div className="space-y-4">
      <p className="break-words text-lg font-semibold leading-relaxed text-foreground">{question.question}</p>
      {question.hint && (
        <p className="flex items-center gap-2 text-sm text-secondary-foreground">
          <Lightbulb className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          Gợi ý: <strong className="text-foreground">{question.hint}</strong>
        </p>
      )}
      {best === null ? (
        <>
          <label htmlFor="writing-sentence" className="block text-sm font-medium text-secondary-foreground">Viết câu này bằng {LANGUAGE.name}</label>
          <Textarea
            id="writing-sentence"
            ref={inputRef}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              if (!e.repeat) check();
            }}
            rows={2}
            className="text-base"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <Button onClick={check} disabled={!typed.trim()} size="lg" className="w-full">
            <CheckCircle2 className="h-4 w-4" />
            Kiểm tra
          </Button>
        </>
      ) : (
        <>
          <div role="status" className={cn('space-y-2 rounded-md border p-3.5', best.accuracy === 100 ? 'border-success/30 bg-success/8' : 'border-warning/40 bg-warning/8')}>
            <p className={cn('flex items-center gap-2 text-sm font-semibold', best.accuracy === 100 ? 'text-success' : 'text-warning')}>
              {best.accuracy === 100 ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {best.accuracy === 100 ? 'Đúng rồi' : `Đúng ${best.accuracy}%`}
            </p>
            <SentenceFeedback typed={checked ?? ''} model={best.model} accuracy={best.accuracy} />
            {best.accuracy > firstScore && <p className="text-xs text-muted-foreground">Điểm vẫn tính theo lần viết đầu: {firstScore}%.</p>}
          </div>
          {best.accuracy < 100 && (
            <Button
              variant="secondary"
              className="min-h-11 w-full"
              onClick={() => {
                setTyped('');
                setChecked(null);
                setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Viết lại câu này
            </Button>
          )}
        </>
      )}
    </div>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Counts the time spent. At zero it only says so: the text stays and nothing is sent. */
function Countdown({ minutes, startAt, onTick }: { minutes: number; startAt: number; onTick: (seconds: number) => void }) {
  const [spent, setSpent] = useState(startAt);
  const tick = useRef(onTick);
  tick.current = onTick;
  useEffect(() => {
    const from = Date.now() - startAt * 1000;
    const timer = setInterval(() => {
      const seconds = Math.floor((Date.now() - from) / 1000);
      setSpent(seconds);
      tick.current(seconds);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- startAt only matters when the task opens
  }, []);

  if (!minutes) return null;
  const left = minutes * 60 - spent;
  return (
    <>
      <span role="timer" className={cn('inline-flex items-center gap-1.5 tabular-nums', left <= 0 && 'font-semibold text-warning')}>
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        {left > 0 ? `Còn ${clock(left)}` : `Quá giờ ${clock(-left)}`}
      </span>
      <span role="status" className={left <= 0 ? 'basis-full text-warning' : 'sr-only'}>{left <= 0 ? 'Đã hết giờ. Bạn vẫn có thể viết tiếp và nộp bài.' : ''}</span>
    </>
  );
}

function TaskPrompt({ question, essay }: { question: QuizQuestion; essay: WritingEssay }) {
  return (
    <>
      <div className="space-y-1">
        <p className="text-xs font-semibold text-muted-foreground">{partLabel(essay)}</p>
        <p className="whitespace-pre-line break-words text-base font-medium leading-relaxed text-foreground">{question.question}</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {essay.image && <img src={essay.image} alt="Hình của đề bài" className="max-h-96 max-w-full rounded-md border border-border" />}
    </>
  );
}

function EssayTask({ question, text, seconds, onChange, onTick }: { question: QuizQuestion; text: string; seconds: number; onChange: (text: string) => void; onTick: (seconds: number) => void }) {
  const essay = question.essay!;
  const [showOutline, setShowOutline] = useState(false);
  const count = wordCount(text);
  return (
    <div className="space-y-4">
      <TaskPrompt question={question} essay={essay} />
      {essay.words && (
        <ul aria-label="Từ phải dùng" className="flex flex-wrap gap-2">
          {essay.words.map((word) => {
            const used = usesAnyForm(text, word);
            return (
              <li key={word} className={cn('inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold', used ? 'border-success/40 bg-success/15 text-success' : 'border-border bg-surface-elevated text-secondary-foreground')}>
                {used && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                {word}
                <span className="sr-only">{used ? ', đã dùng' : ', chưa dùng'}</span>
              </li>
            );
          })}
        </ul>
      )}
      {essay.outline && (
        <div>
          <Button variant="secondary" className="min-h-11" aria-expanded={showOutline} onClick={() => setShowOutline((v) => !v)}>
            <Lightbulb className="h-4 w-4" />
            {showOutline ? 'Ẩn gợi ý' : 'Xem gợi ý'}
          </Button>
          {showOutline && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-secondary-foreground">
              {essay.outline.map((line) => <li key={line} className="whitespace-pre-line">{line}</li>)}
            </ul>
          )}
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="writing-essay" className="sr-only">Bài viết của bạn</label>
        <Textarea id="writing-essay" value={text} onChange={(e) => onChange(e.target.value)} rows={essay.part === 'picture' ? 3 : 12} placeholder="Viết bài của bạn ở đây..." className="resize-y text-base leading-relaxed" spellCheck={false} />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-secondary-foreground">
          <span className="tabular-nums">{essay.minWords ? `${count}/${essay.minWords} từ` : `${count} từ`}</span>
          <Countdown minutes={essay.minutes ?? 0} startAt={seconds} onTick={onTick} />
        </div>
      </div>
    </div>
  );
}

/** Writing lessons, one task at a time: sentences are checked at once (the first try counts), essays are written freely, and free speaking is recorded; the teacher marks both. */
export function WritingExercise({ assignmentId, studentName, isPracticeOnly = false, questions, onSubmit, isSubmitting }: {
  assignmentId: string;
  studentName?: string;
  isPracticeOnly?: boolean;
  questions: QuizQuestion[];
  onSubmit: (answers: WritingAnswer[]) => void;
  isSubmitting?: boolean;
}) {
  const draftId = writingDraftId(assignmentId, isPracticeOnly);
  const [draft] = useState<Draft>(() => {
    const saved = readDraftText<Partial<Draft>>(draftId, studentName ?? '');
    return { index: Math.min(Math.max(0, Number(saved?.index) || 0), questions.length - 1), texts: saved?.texts ?? {}, seconds: saved?.seconds ?? {} };
  });
  const [index, setIndex] = useState(draft.index);
  const [texts, setTexts] = useState(draft.texts);
  const [askShort, setAskShort] = useState(false);
  const [busy, setBusy] = useState(false);
  const seconds = useRef(draft.seconds);
  const markDraft = useDraftMark({ assignmentId, studentName, disabled: isPracticeOnly });

  const saveDraft = useCallback(() => {
    // An empty text is still an answer when it was spoken: only its time counts.
    if (questions.some((q) => (q.essay?.speak ? texts[String(q.id)] !== undefined : texts[String(q.id)]?.trim()))) saveDraftText(draftId, studentName ?? '', { index, texts, seconds: seconds.current } satisfies Draft);
  }, [draftId, studentName, index, texts, questions]);
  useEffect(saveDraft, [saveDraft]);

  const question = questions[index];
  const id = String(question.id);
  const text = texts[id];
  const essay = question.essay;
  const answered = essay?.speak ? text !== undefined : Boolean(text?.trim());
  const isLast = index === questions.length - 1;
  const missingWords = essay?.minWords ? essay.minWords - wordCount(text ?? '') : 0;

  const write = (value: string) => {
    markDraft();
    setAskShort(false);
    setTexts((prev) => ({ ...prev, [id]: value }));
  };
  const go = (to: number) => {
    setAskShort(false);
    setIndex(to);
  };
  const next = () => {
    if (isSubmitting || busy || !answered) return;
    if (missingWords > 0 && !askShort) {
      setAskShort(true);
      return;
    }
    if (!isLast) {
      go(index + 1);
      return;
    }
    onSubmit(questions.map((q) => ({ questionId: q.id, studentAnswer: texts[String(q.id)] ?? '', ...(q.essay ? { seconds: seconds.current[String(q.id)] ?? 0 } : {}) })));
  };

  const action = isLast ? 'nộp' : 'sang bài tiếp';
  return (
    <Card padding="lg" className="mx-auto max-w-3xl space-y-5">
      {questions.length > 1 && (
        <div className="space-y-2">
          <p className="text-sm tabular-nums text-secondary-foreground">{essay ? 'Bài' : 'Câu'} {index + 1}/{questions.length}</p>
          <Progress value={index + 1} max={questions.length} aria-valuenow={index + 1} aria-label="Tiến độ làm bài" />
        </div>
      )}

      {essay?.speak ? (
        <div key={id} className="space-y-4">
          <TaskPrompt question={question} essay={essay} />
          <SpeakingTask
            assignmentId={assignmentId}
            questionId={id}
            essay={essay}
            text={text}
            seconds={seconds.current[id] ?? 0}
            onDone={(heard, spent) => {
              seconds.current = { ...seconds.current, [id]: spent };
              write(heard);
            }}
            onBusy={setBusy}
          />
        </div>
      ) : essay ? (
        <EssayTask
          key={id}
          question={question}
          text={text ?? ''}
          seconds={seconds.current[id] ?? 0}
          onChange={write}
          onTick={(spent) => {
            seconds.current = { ...seconds.current, [id]: spent };
            if (spent % 10 === 0) saveDraft();
          }}
        />
      ) : (
        <SentenceTask key={id} question={question} first={text} onFirstTry={write} />
      )}

      {askShort && (
        <p role="alert" className="flex items-start gap-2 text-sm font-medium text-warning">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Bài còn thiếu {missingWords} từ so với yêu cầu. Bạn có thể viết thêm, hoặc bấm lần nữa để vẫn {action}.
        </p>
      )}

      {(index > 0 || essay || text !== undefined) && (
        <div className="flex flex-wrap gap-2">
          {index > 0 && (
            <Button variant="secondary" size="lg" className="min-h-11" disabled={isSubmitting || busy} onClick={() => go(index - 1)}>
              <ArrowLeft className="h-4 w-4" />
              {questions[index - 1].essay ? 'Bài trước' : 'Câu trước'}
            </Button>
          )}
          {(essay || text !== undefined) && (
            <Button size="lg" className="min-h-11 flex-1" disabled={isSubmitting || busy || !answered} loading={isSubmitting} onClick={next}>
              {isLast ? <Send className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              {isSubmitting ? 'Đang nộp...' : askShort ? `Vẫn ${action}` : isLast ? 'Nộp bài' : questions[index + 1].essay ? 'Bài tiếp theo' : 'Câu tiếp theo'}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
