import { alignDictation } from './dictation-scoring';

/** One displayed word; `ok` is null when there is nothing to say, such as a dash on its own. */
export type SpokenWord = { word: string; ok: boolean | null };

const letters = (s: string) => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z0-9\s']/g, '').trim();

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = a[i - 1] === b[j - 1] ? row[j - 1] : 1 + Math.min(row[j], next[j - 1], row[j - 1]);
    row = next;
  }
  return row[b.length];
}

/** Speech recognition misspells, so 80% of the letters is enough. Numbers have to be exact. */
function closeEnough(target: string, heard: string): boolean {
  const a = letters(target);
  const b = letters(heard);
  if (/\d/.test(a + b)) return a === b;
  return 1 - editDistance(a, b) / Math.max(a.length, b.length, 1) >= 0.8;
}

/** Marks every word of the sentence against what was heard. Extra words do not lower the score. */
export function scoreSpeaking(target: string, heard: string): { accuracy: number; words: SpokenWord[] } {
  const words: SpokenWord[] = target.trim().split(/\s+/).filter(Boolean).map((word) => ({ word, ok: null }));
  for (const op of alignDictation(target, heard).ops) {
    if (op.targetIndex === undefined || op.target === undefined) continue;
    const ok = op.type === 'correct' || (op.type === 'substitute' && closeEnough(op.target, op.typed ?? ''));
    const count = op.target.split(' ').length;
    for (let i = op.targetIndex; i < op.targetIndex + count; i++) words[i].ok = ok;
  }
  const said = words.filter((w) => w.ok !== null);
  const hits = said.filter((w) => w.ok).length;
  const accuracy = !said.length ? 0 : hits === said.length ? 100 : Math.min(99, Math.round((hits / said.length) * 100));
  return { accuracy, words };
}

/** Gives each displayed piece the mark of the written word it belongs to. Digits get one too; punctuation does not. */
export function markPieces<T extends { text: string; isWord: boolean }>(tokens: T[], words?: SpokenWord[]): (T & { ok?: boolean })[] {
  if (!words) return tokens;
  let index = -1;
  let inWord = false;
  return tokens.flatMap((token) => {
    const parts = !token.isWord && /\d/.test(token.text) ? token.text.split(/(\s+)/).filter(Boolean) : [token.text];
    return parts.map((text) => {
      let ok: boolean | undefined;
      for (const run of text.match(/\s+|\S+/g) ?? []) {
        if (!run.trim()) { inWord = false; continue; }
        if (!inWord) index++;
        inWord = true;
        if (/[a-z0-9]/i.test(run)) ok = words[index]?.ok ?? undefined;
      }
      return { ...token, text: /^\s+$/.test(text) ? ' ' : text, ok };
    });
  });
}
