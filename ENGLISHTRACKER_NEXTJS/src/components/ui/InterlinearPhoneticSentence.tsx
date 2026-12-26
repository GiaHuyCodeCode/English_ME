'use client';

import React from 'react';
import { usePhonetic } from '@/lib/usePhonetic';
import { markPieces, type SpokenWord } from '@/lib/speaking-score';
import { cn } from '@/lib/utils';
import { IS_ENGLISH, LANGUAGE } from '@/lib/language';

interface InterlinearPhoneticSentenceProps {
  text: string;
  wordDiff?: SpokenWord[];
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
      <div className={cn('flex flex-col items-center gap-1', className)}>
        <p className="text-lg md:text-xl font-semibold text-foreground">{text}</p>
        {IS_ENGLISH && <span className="text-xs text-muted-foreground">Đang tải phiên âm IPA...</span>}
      </div>
    );
  }

  return (
    <div lang={LANGUAGE.htmlLang} className={cn('flex flex-wrap items-end justify-center gap-x-1.5 gap-y-3 py-2', className)}>
      {!IS_ENGLISH && initialPhonetic && <p className="w-full text-center font-mono text-xs text-primary/90">{initialPhonetic}</p>}
      {markPieces(tokens, wordDiff).map((token, idx) => {
        const wordStyle =
          token.ok === true
            ? 'text-success font-semibold'
            : token.ok === false
              ? 'text-destructive line-through decoration-destructive/60 font-semibold'
              : 'text-foreground font-semibold';

        if (!token.isWord) {
          if (token.text === ' ') {
            return <span key={idx} className="w-1.5 inline-block" />;
          }
          return (
            <span key={idx} className={cn('text-lg md:text-xl self-end pb-0.5', wordStyle)}>
              {token.text}
            </span>
          );
        }

        return (
          <div key={idx} className="inline-flex flex-col items-center justify-end text-center">
            <span className="text-xs font-mono text-primary/90 leading-none mb-1 min-h-[14px] select-text">
              {token.ipa || '\u00A0'}
            </span>
            <span className={cn('text-lg md:text-xl leading-tight select-text', wordStyle, wordClassName)}>
              {token.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
