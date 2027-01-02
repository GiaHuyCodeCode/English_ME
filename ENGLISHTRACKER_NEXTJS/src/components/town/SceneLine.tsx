import { Fragment } from 'react';
import { stressedChunks } from '@/lib/sentence-notes';
import type { DictationSentence } from '@/lib/types';

/** A line of a town conversation: its picture, the sentence with the stressed words in capitals, and the phonetics. */
export function SceneLine({ sentence, compact = false }: { sentence: DictationSentence; compact?: boolean }) {
  const words = stressedChunks({ text: sentence.text, stress: sentence.stress }).flat();
  return (
    <span className={compact ? 'block leading-tight' : 'block space-y-1'}>
      {sentence.cue && !compact && <span className="block text-2xl" aria-hidden="true">{sentence.cue}</span>}
      <span lang="en" className={`block break-words font-medium text-foreground ${compact ? 'text-sm' : 'text-lg'}`}>
        {words.length
          ? words.map((w, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                {w.strong ? <strong className="font-bold uppercase">{w.text}</strong> : w.text}
              </Fragment>
            ))
          : sentence.text}
      </span>
      {sentence.phonetic && <span className={`block font-mono text-muted-foreground ${compact ? 'text-[11px]' : 'text-xs'}`}>{sentence.phonetic}</span>}
    </span>
  );
}
