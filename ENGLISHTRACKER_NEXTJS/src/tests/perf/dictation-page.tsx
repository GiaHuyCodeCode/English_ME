'use client';
// Preview harness only (not routed in the app): sync.sh copies this to src/app/zz-dictation-preview/page.tsx in a scratch copy.
import { useState } from 'react';
import { DictationBlock } from '@/components/exercises/vocabulary-blocks/DictationBlock';

const WORDS = ['accommodate', 'relieve', 'ambition', 'diligent', 'resilient', 'scarce'];
const CARDS = WORDS.map((word, i) => ({ id: 'c' + i, word, synonyms: [], meaning: 'nghĩa của ' + word, example: `Use ${word} in a sentence.` }));

export default function Page() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  return (
    <div className="tower-learning" data-portal="student" style={{ padding: 8, width: '100%' }}>
      <DictationBlock
        vocabCards={CARDS}
        answers={answers}
        onAnswerChange={(word, value) => setAnswers((a) => ({ ...a, [word]: value }))}
        handleSpeak={(_text, _rate, _url, onEnd) => { onEnd?.(); }}
        isSubmitted={false}
        onFinishDictation={() => {}}
        onProgressUpdate={() => {}}
        onFinishedStateChange={() => {}}
      />
    </div>
  );
}
