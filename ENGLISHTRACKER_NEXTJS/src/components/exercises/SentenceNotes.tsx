import { Fragment } from 'react';
import { stressedChunks } from '@/lib/sentence-notes';
import type { DictationSentence } from '@/lib/types';

/** What the teacher wrote about one sentence: thought groups with the stressed words bold, pronunciation, meaning, advice. */
export function SentenceNotes({ sentence, noMeaning = false }: { sentence: DictationSentence; noMeaning?: boolean }) {
  const chunks = stressedChunks(sentence);
  const { phonetic, speaker } = sentence;
  // Town lessons keep Vietnamese out of sight until the learner asks for it.
  const translation = noMeaning ? undefined : sentence.translation;
  const tip = noMeaning ? undefined : sentence.tip;
  if (!chunks.length && !phonetic && !translation && !tip) return null;
  return (
    <div className="space-y-1 break-words text-sm text-secondary-foreground">
      {chunks.length > 0 && (
        <p>
          {chunks.map((words, i) => (
            <Fragment key={i}>
              {i > 0 && ' | '}
              {words.map((w, k) => (
                <Fragment key={k}>
                  {k > 0 && ' '}
                  {w.strong ? <strong className="font-bold uppercase text-foreground">{w.text}</strong> : w.text}
                </Fragment>
              ))}
            </Fragment>
          ))}
        </p>
      )}
      {phonetic && <p className="font-mono text-xs">{phonetic}</p>}
      {translation && <p>{speaker ? `${speaker}: ` : ''}{translation}</p>}
      {tip && <p>Mẹo đọc: {tip}</p>}
    </div>
  );
}
