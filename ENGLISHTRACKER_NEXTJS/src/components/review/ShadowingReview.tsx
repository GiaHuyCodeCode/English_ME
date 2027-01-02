'use client';

import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SentenceNotes } from '@/components/exercises/SentenceNotes';
import { MeaningToggle } from '@/components/exercises/DictationSentenceReview';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import type { DictationSentence } from '@/lib/types';

export interface SpokenSentence {
  accuracy: number;
  recognized?: string;
  userAudioUrl?: string;
  noText?: boolean;
}

/** Every sentence of a speaking lesson: the model voice, what the student said, and the match. */
export function ShadowingReview({ sentences, resultFor, hideMeaning = false }: { sentences: DictationSentence[]; resultFor: (s: DictationSentence) => SpokenSentence | undefined; hideMeaning?: boolean }) {
  const [showMeaning, setShowMeaning] = useState(false);
  const { play } = useSentenceAudio();
  return (
    <div>
    {hideMeaning && <MeaningToggle shown={showMeaning} onToggle={() => setShowMeaning((v) => !v)} />}
    <ol className="border-b border-border">
      {sentences.map((s, i) => {
        const r = resultFor(s);
        const acc = r?.accuracy ?? 0;
        return (
          <li key={s.id || i} className="flex items-start gap-3 border-t border-border py-3">
            <Button variant="secondary" size="icon" className="h-11 w-11 shrink-0 md:h-11 md:w-11" onClick={() => play(s)} aria-label={`Nghe mẫu câu ${i + 1}`}>
              <Volume2 size={18} aria-hidden="true" />
            </Button>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="break-words text-base font-medium leading-relaxed text-foreground">{s.text}</p>
              <SentenceNotes sentence={s} noMeaning={hideMeaning && !showMeaning} />
              {r?.noText && <p className="text-xs font-semibold text-success">Đã nói được khi không nhìn chữ</p>}
              {r?.recognized && <p className="break-words text-sm text-secondary-foreground">Bạn đọc: &ldquo;{r.recognized}&rdquo;</p>}
              {r?.userAudioUrl && <audio controls src={r.userAudioUrl} aria-label={`Bản ghi của bạn, câu ${i + 1}`} className="mt-1.5 h-10 w-full max-w-[280px]" />}
            </div>
            <Badge variant={!r ? 'neutral' : acc >= 80 ? 'success' : acc >= 50 ? 'warning' : 'danger'}>{r ? `${acc}%` : 'Chưa đọc'}</Badge>
          </li>
        );
      })}
    </ol>
    </div>
  );
}
