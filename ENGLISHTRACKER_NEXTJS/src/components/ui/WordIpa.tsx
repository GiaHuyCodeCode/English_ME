'use client';

import { usePhonetic } from '@/lib/usePhonetic';

/** IPA of a word or phrase; renders nothing when no transcription is found. */
export function WordIpa({ word, phonetic }: { word: string; phonetic?: string }) {
  const { phonetic: ipa } = usePhonetic(word, phonetic);
  // The hook falls back to the word itself when the dictionary has no entry.
  if (!ipa || ipa === word) return null;
  return <span className="font-mono text-base text-foreground">{ipa}</span>;
}
