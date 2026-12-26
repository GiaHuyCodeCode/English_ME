'use client';

import { CheckCircle2, Clock } from 'lucide-react';
import { AskAi } from '@/components/ai/AskAi';
import { MarkedWord } from '@/components/exercises/DictationSentenceReview';
import { Badge } from '@/components/ui/badge';
import { formatDurationCompact } from '@/lib/copy';
import { askWriting, type AiFeedback } from '@/lib/ai';
import { alignDictation } from '@/lib/dictation-scoring';
import type { QuizAnswerResult, QuizQuestion } from '@/lib/types';
import { isSpeakingLesson } from '@/lib/writing-grade';
import { ieltsCriteria, isEssayAnswer, markText, partLabel, savedMarks, selfCheckList, type WritingMark } from '@/lib/writing-marks';

/** What the learner typed, word by word against the model answer. Marks use symbols as well as colours. */
export function SentenceFeedback({ typed, model, accuracy }: { typed: string; model: string; accuracy: number }) {
  const align = alignDictation(model, typed);
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {accuracy < 100 && (
        <p className="break-words">
          <span className="text-muted-foreground">Bạn viết: </span>
          {!typed ? '(trống)' : align.perfect ? typed : align.ops.map((op, i) => <span key={i}><MarkedWord op={op} /> </span>)}
        </p>
      )}
      {typed && accuracy < 100 && align.perfect && <p className="text-muted-foreground">Các từ đã đúng, chỉ khác cách viết so với câu mẫu.</p>}
      <p className="break-words"><span className="text-muted-foreground">Câu mẫu: </span><strong className="text-foreground">{model}</strong></p>
    </div>
  );
}

function SentenceItem({ answer, index, hideTyped }: { answer: QuizAnswerResult; index: number; hideTyped?: boolean }) {
  const accuracy = answer.accuracy ?? 0;
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words text-sm font-medium text-foreground">{index + 1}. {answer.question}</p>
        {!hideTyped && (
          <Badge variant={accuracy >= 100 ? 'success' : accuracy >= 50 ? 'warning' : 'danger'} className="shrink-0">
            {accuracy >= 100 ? 'Đúng' : `${accuracy}%`}
          </Badge>
        )}
      </div>
      <SentenceFeedback typed={answer.studentAnswer} model={answer.correctAnswer} accuracy={hideTyped ? 100 : accuracy} />
    </>
  );
}

function EssayItem({ answer, index, question, mark, hideTyped, submissionId, saved }: { answer: QuizAnswerResult; index: number; question?: QuizQuestion; mark?: WritingMark; hideTyped?: boolean; submissionId?: string; saved?: AiFeedback }) {
  const essay = question?.essay;
  const spoken = Boolean(essay?.speak);
  const toMark = Boolean(answer.studentAnswer) || !spoken;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{index + 1}. {partLabel(essay)}</p>
        {!hideTyped && (mark
          ? <Badge variant="success"><CheckCircle2 className="h-3 w-3" aria-hidden="true" />Thầy/cô chấm: {markText(mark)}</Badge>
          : toMark && <Badge variant="warning"><Clock className="h-3 w-3" aria-hidden="true" />Chờ thầy/cô chấm</Badge>)}
      </div>
      <p className="whitespace-pre-line break-words text-sm text-secondary-foreground">{answer.question}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {essay?.image && <img src={essay.image} alt="Hình của đề bài" className="max-h-80 max-w-full rounded-md border border-border" />}
      {mark?.overall !== undefined && (
        <dl className="grid gap-1 text-sm sm:grid-cols-2">
          {ieltsCriteria(essay).filter((c) => mark[c.key] !== undefined).map((c) => (
            <div key={c.key} className="flex justify-between gap-3 rounded-sm bg-rail px-3 py-1.5">
              <dt className="text-secondary-foreground">{c.label}</dt>
              <dd className="font-semibold tabular-nums text-foreground">{mark[c.key]?.toFixed(1)}</dd>
            </div>
          ))}
        </dl>
      )}
      {!hideTyped && (
        <>
          {spoken && toMark && <p className="text-xs text-muted-foreground">Chữ máy nghe được, có thể sai vài từ:</p>}
          <p className="whitespace-pre-wrap break-words rounded-md border border-border bg-rail p-3 text-base leading-relaxed text-foreground">{answer.studentAnswer || (spoken ? 'Máy không nghe được chữ nào nên thầy/cô không chấm được bài này.' : '(trống)')}</p>
          <p className="text-xs tabular-nums text-muted-foreground">
            {[`${answer.wordCount} từ`, answer.seconds ? `${spoken ? 'nói' : 'viết trong'} ${formatDurationCompact(answer.seconds * 1000)}` : '', `hoàn thành ${answer.accuracy ?? 0}%`].filter(Boolean).join(' · ')}
          </p>
          {!spoken && submissionId && answer.studentAnswer && (
            <AskAi label="Nhờ AI góp ý bài viết" saved={saved} ask={() => askWriting(submissionId, String(answer.questionId))} />
          )}
          <fieldset className="text-sm">
            <legend className="font-semibold text-foreground">Tự kiểm tra {spoken ? 'bài nói' : 'bài viết'}</legend>
            {selfCheckList(essay).map((item) => (
              <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5 text-secondary-foreground">
                <input type="checkbox" className="h-4 w-4 shrink-0 accent-primary" />
                {item}
              </label>
            ))}
          </fieldset>
        </>
      )}
      {essay?.model && (
        <details className="text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-primary">Xem bài mẫu</summary>
          <p className="whitespace-pre-line break-words leading-relaxed text-foreground">{essay.model}</p>
        </details>
      )}
    </>
  );
}

export function WritingReview({ questions, answers, details, feedback, hideTyped, submissionId }: {
  /** Set for saved work, which an AI can then comment on. */
  submissionId?: string;
  questions: QuizQuestion[];
  answers?: QuizAnswerResult[];
  details?: unknown;
  /** The teacher's comment, when the page does not show it already. */
  feedback?: string;
  /** The teacher ticked this lesson as done, so there is no work of the learner to show. */
  hideTyped?: boolean;
}) {
  const marks = savedMarks(details);
  const ai = (details as { ai?: Record<string, { feedback?: AiFeedback }> } | undefined)?.ai;
  const list = answers ?? [];
  const sentences = list.filter((a) => !isEssayAnswer(a));
  return (
    <section className="space-y-4">
      <div className="space-y-1 text-sm text-secondary-foreground">
        {hideTyped && <p>Thầy/cô đã xác nhận bạn hoàn thành bài này.</p>}
        {!hideTyped && sentences.length > 0 && <p>Đúng ngay {sentences.filter((a) => a.isCorrect).length}/{sentences.length} câu. Điểm tính theo lần viết đầu tiên của từng câu.</p>}
        {!hideTyped && sentences.length < list.length && <p>{isSpeakingLesson({ questions }) ? 'Điểm hoàn thành chỉ tính thời gian nói' : 'Điểm hoàn thành của bài luận chỉ tính độ dài và từ được cho'}, không phải điểm chất lượng.</p>}
      </div>
      {feedback && <p className="whitespace-pre-line rounded-md border border-warning/40 bg-warning/8 p-3 text-sm text-foreground"><strong>Nhận xét của thầy/cô: </strong>{feedback}</p>}
      <ol className="divide-y divide-border">
        {list.map((a, i) => {
          const question = questions.find((q) => String(q.id) === String(a.questionId));
          return (
            <li key={String(a.questionId)} id={`writing-${i}`} className="space-y-3 py-4 first:pt-0">
              {isEssayAnswer(a)
                ? <EssayItem answer={a} index={i} question={question} mark={marks[String(a.questionId)]} hideTyped={hideTyped} submissionId={submissionId} saved={ai?.[String(a.questionId)]?.feedback} />
                : <SentenceItem answer={a} index={i} hideTyped={hideTyped} />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
