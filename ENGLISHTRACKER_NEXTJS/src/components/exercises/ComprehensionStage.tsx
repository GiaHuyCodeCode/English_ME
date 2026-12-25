'use client';

import { useState } from 'react';
import { CheckCircle2, Headphones, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AudioBlockedNotice, DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { gradeComprehension } from '@/lib/listening-questions';
import type { DictationSentence, QuizQuestion } from '@/lib/types';

/** First part of a listening lesson: hear the whole passage (a limited number of times), then answer questions about it. */
export function ComprehensionStage({
  sentences,
  questions,
  plays,
  onFinish,
  onAnswer,
}: {
  sentences: DictationSentence[];
  questions: QuizQuestion[];
  /** 0 = no limit */
  plays: number;
  onFinish?: (answers: Record<number, string>) => void;
  /** One question on its own, outside its lesson: told once whether it was right, and the caller decides what comes next. */
  onAnswer?: (correct: boolean) => void;
}) {
  const { playWhole, stop, isPlaying, source, blocked } = useSentenceAudio();
  const [used, setUsed] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const left = plays === 0 ? Infinity : Math.max(0, plays - used);
  const result = checked ? gradeComprehension(questions, answers) : null;
  const unanswered = questions.filter((q) => !(answers[q.id] ?? '').trim()).length;

  const listen = () => {
    if (isPlaying) return stop();
    if (left <= 0) return;
    playWhole(sentences, 1, () => setUsed((n) => n + 1));
  };

  const check = () => {
    stop();
    setChecked(true);
    const { correct, total } = gradeComprehension(questions, answers);
    onAnswer?.(correct === total);
  };

  return (
    <div className="space-y-4">
      <Card padding="md" className="space-y-3">
        {!onAnswer && <h2 className="text-base font-semibold">Phần 1: Nghe và trả lời</h2>}
        <p className="text-sm text-muted-foreground">
          Nghe cả đoạn rồi trả lời {onAnswer ? 'câu hỏi' : 'các câu hỏi'}. {plays === 0 ? 'Em nghe được bao nhiêu lần cũng được.' : `Em được nghe ${plays} lần.`}
        </p>
        <Button onClick={listen} disabled={!isPlaying && left <= 0} className="min-h-11">
          <Headphones className="h-4 w-4" />
          {isPlaying ? 'Dừng' : left <= 0 ? 'Hết lượt nghe' : plays === 0 ? 'Nghe cả đoạn' : `Nghe cả đoạn (còn ${left} lần)`}
        </Button>
        {source === 'device' && <DeviceVoiceNotice />}
        {blocked && <AudioBlockedNotice video={Boolean(sentences[0]?.videoId)} button="Nghe cả đoạn" note={plays === 0 ? undefined : 'Lần này chưa bị trừ lượt nghe.'} />}
      </Card>

      {questions.map((q, i) => {
        const r = result?.answers[i];
        return (
          <Card key={q.id} padding="md" className="space-y-3">
            <p className="text-sm font-semibold">
              {!onAnswer && `${i + 1}. `}{q.question}
            </p>
            {q.kind === 'gap' ? (
              <Input
                aria-label={`Trả lời câu ${i + 1}`}
                value={answers[q.id] ?? ''}
                disabled={checked}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="max-w-xs"
              />
            ) : (
              <div role="radiogroup" aria-label={`Câu ${i + 1}`} className="space-y-2">
                {q.options.filter((o) => o.trim()).map((opt) => (
                  <label key={opt} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border px-3 text-sm">
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answers[q.id] === opt}
                      disabled={checked}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                      className="h-4 w-4 accent-primary"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            )}
            {r && (
              <p role="status" className={r.isCorrect ? 'flex items-start gap-2 text-sm font-medium text-success' : 'flex items-start gap-2 text-sm font-medium text-destructive'}>
                {r.isCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>
                  {r.isCorrect ? 'Đúng.' : <>Chưa đúng. Đáp án: <span className="text-foreground">{r.correctAnswer}</span>.</>} {r.explanation}
                </span>
              </p>
            )}
          </Card>
        );
      })}

      {result && onAnswer ? null : result ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-semibold">Nghe hiểu: đúng {result.correct}/{result.total} câu</p>
          <Button onClick={() => { stop(); onFinish?.(answers); }} className="min-h-11">Sang phần nghe chép</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={check} disabled={Boolean(onAnswer) && unanswered > 0} className="min-h-11">Kiểm tra đáp án</Button>
          {!onAnswer && unanswered > 0 && <p className="text-xs text-muted-foreground">Còn {unanswered} câu chưa trả lời, câu bỏ trống tính là sai.</p>}
        </div>
      )}
    </div>
  );
}
