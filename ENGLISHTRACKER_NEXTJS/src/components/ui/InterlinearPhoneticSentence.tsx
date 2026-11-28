'use client';

import React from 'react';
import { usePhonetic, WordPhoneticToken } from '@/lib/usePhonetic';

interface InterlinearPhoneticSentenceProps {
  text: string;
  wordDiff?: { word: string; ok: boolean }[];
  initialPhonetic?: string;
  className?: string;
  wordClassName?: string;
}

export function InterlinearPhoneticSentence({
  text,
  wordDiff,
  initialPhonetic,
  className = '',
  wordClassName = '',
}: InterlinearPhoneticSentenceProps) {
  const { tokens, loading } = usePhonetic(text, initialPhonetic);

  if (loading && tokens.length === 0) {
    return (
      <div className={`flex flex-col items-center gap-1 ${className}`}>
        <p className="text-lg md:text-xl font-semibold text-foreground animate-pulse">
          {text}
        </p>
        <span className="text-xs text-muted-foreground animate-pulse">Đang tải phiên âm IPA...</span>
      </div>
    );
  }

  // If wordDiff is provided (for Shadowing result mode), map each word to its result
  let wordDiffIndex = 0;

  return (
    <div className={`flex flex-wrap items-end justify-center gap-x-1.5 gap-y-3 py-2 ${className}`}>
      {tokens.map((token, idx) => {
        if (!token.isWord) {
          // Render non-word tokens (spaces, commas, periods, etc.)
          if (token.text === ' ') {
            return <span key={idx} className="w-1.5 inline-block" />;
          }
          return (
            <span key={idx} className="text-lg md:text-xl font-bold text-foreground self-end pb-0.5">
              {token.text}
            </span>
          );
        }

        // It's an English word
        const diffInfo = wordDiff ? wordDiff[wordDiffIndex++] : undefined;
        const isOk = diffInfo ? diffInfo.ok : undefined;

        let wordStyle = 'text-foreground';
        if (isOk === true) {
          wordStyle = 'text-emerald-600 dark:text-emerald-400 font-bold';
        } else if (isOk === false) {
          wordStyle = 'text-red-600 dark:text-red-400 line-through decoration-red-400/60 font-bold';
        }

        return (
          <div key={idx} className="inline-flex flex-col items-center justify-end text-center group">
            {/* Top row: IPA Phonetic */}
            <span className="text-[11px] md:text-xs font-mono text-emerald-600 dark:text-emerald-400/90 font-medium leading-none mb-1 min-h-[14px] select-text">
              {token.ipa || '\u00A0'}
            </span>
            {/* Bottom row: English Word */}
            <span className={`text-lg md:text-xl font-bold leading-tight select-text ${wordStyle} ${wordClassName}`}>
              {token.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
