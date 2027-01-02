'use client';

import { Fragment, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SentenceNotes } from '@/components/exercises/SentenceNotes';
import { DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { hasCjk } from '@/lib/cjk';
import { alignDictation, type DictationOp } from '@/lib/dictation-scoring';
import type { DictationResult, DictationSentence } from '@/lib/types';

/** Marks use a symbol as well as a colour: strike-through = typed wrongly, brackets = left out, plus = not in the sentence. */
export function MarkedWord({ op }: { op: DictationOp }) {
  if (op.type === 'correct') return <span>{op.target}</span>;
  if (op.type === 'missing')
    return (
      <span className="font-semibold text-warning">
        <span className="sr-only">Thiếu từ: </span>[{op.target}]
      </span>
    );
  if (op.type === 'extra')
    return (
      <span className="font-semibold text-destructive">
        <span className="sr-only">Thừa từ: </span>+<s>{op.typed}</s>
      </span>
    );
  return (
    <span className="font-semibold">
      <span className="sr-only">Gõ sai: </span>
      <s className="text-destructive">{op.typed}</s>
      <span aria-hidden="true"> → </span>
      <span className="sr-only">, đúng là: </span>
      <span className="text-success">{op.target}</span>
    </span>
  );
}

/** The words of one marked sentence; Chinese and Japanese are not spaced out character by character. */
export function MarkedLine({ ops }: { ops: DictationOp[] }) {
  const word = (op?: DictationOp) => op?.target ?? op?.typed ?? '';
  return (
    <>
      {ops.map((op, i) => (
        <Fragment key={i}>
          {i > 0 && !(hasCjk(word(ops[i - 1])) && hasCjk(word(op))) && ' '}
          <MarkedWord op={op} />
        </Fragment>
      ))}
    </>
  );
}

export function MeaningToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <Button variant="outline" size="sm" className="my-2 min-h-11" aria-pressed={shown} onClick={onToggle}>
      {shown ? 'Ẩn nghĩa' : 'Xem nghĩa'}
    </Button>
  );
}

export function DictationSentenceReview({
  sentences,
  results,
  hideMeaning = false,
}: {
  sentences: DictationSentence[];
  results?: DictationResult[] | null;
  /** Town lessons: the Vietnamese shows only after a tap. */
  hideMeaning?: boolean;
}) {
  const [showMeaning, setShowMeaning] = useState(false);
  const { play, source } = useSentenceAudio();
  const answered = results?.some((r) => r.studentText);

  return (
    <div>
      {(answered || source === 'device') && (
        <div className="space-y-2 border-b border-border pb-3">
          {answered && (
            <p className="text-xs text-muted-foreground">
              Lần gõ đầu tiên của từng câu. <s className="text-destructive">từ gõ sai</s> → <span className="text-success">từ đúng</span> ·{' '}
              <span className="text-warning">[từ thiếu]</span> · <span className="text-destructive">+<s>từ thừa</s></span>
            </p>
          )}
          {source === 'device' && <DeviceVoiceNotice />}
        </div>
      )}
      {hideMeaning && <MeaningToggle shown={showMeaning} onToggle={() => setShowMeaning((v) => !v)} />}
      <ol className="divide-y divide-border">
        {sentences.map((s, i) => {
          const r = results?.find((x) => String(x.sentenceId) === String(s.id));
          // Lessons done before word-by-word scoring kept no typed text, so only the sentence is shown.
          const typed = r?.studentText;
          return (
            <li key={`${s.id}-${i}`} className="flex items-start gap-3 py-3.5 text-left">
              <Button variant="secondary" size="icon" onClick={() => play(s)} aria-label={`Nghe câu ${i + 1}`} className="min-h-11 min-w-11 shrink-0">
                <Volume2 className="h-4 w-4" />
              </Button>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="break-words text-sm font-medium leading-relaxed text-foreground">
                  {typed
                    ? <MarkedLine ops={alignDictation(s.text, typed).ops} />
                    : s.text}
                </p>
                <SentenceNotes sentence={s} noMeaning={hideMeaning && !showMeaning} />
                {typed && Number(r?.replayCount) > 0 && (
                  <p className="text-xs text-muted-foreground">Nghe lại {r?.replayCount} lần</p>
                )}
              </div>
              {typed && <Badge variant={r!.accuracy >= 100 ? 'success' : r!.accuracy >= 50 ? 'warning' : 'danger'}>{r!.accuracy}%</Badge>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
