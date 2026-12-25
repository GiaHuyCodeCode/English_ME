import type { DictationSentence } from './types';

const plain = (w: string) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');

/** The thought groups of a sentence, word by word, with the stressed words marked. Empty when the teacher gave neither. */
export function stressedChunks(s: Pick<DictationSentence, 'text' | 'chunks' | 'stress'>): { text: string; strong: boolean }[][] {
  const strong = new Set((s.stress ?? []).flatMap((w) => w.split(/\s+/)).map(plain).filter(Boolean));
  const chunks = s.chunks?.length ? s.chunks : strong.size ? [s.text] : [];
  return chunks.map((c) => c.trim().split(/\s+/).map((text) => ({ text, strong: strong.has(plain(text)) })));
}
