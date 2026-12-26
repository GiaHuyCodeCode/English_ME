import { hasCjk } from './cjk';
import type { DictationSentence, LessonInfo } from './types';

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The word and its regular endings, as a regex source: study, studies, studied, studying. */
function inflected(word: string): string {
  const forms = [word, `${word}s`, `${word}es`, `${word}ed`, `${word}ing`];
  if (/e$/i.test(word)) forms.push(`${word}d`, `${word.slice(0, -1)}ing`);
  if (/[^aeiou]y$/i.test(word)) forms.push(`${word.slice(0, -1)}ies`, `${word.slice(0, -1)}ied`);
  if (/[aeiou][^aeiouwxy]$/i.test(word)) forms.push(`${word}${word.slice(-1)}ed`, `${word}${word.slice(-1)}ing`);
  return `(?:${forms.map(escape).join('|')})`;
}

/** The first whole-word match, the exact form before an inflected one. */
function findWord(sentence: string, word: string): { start: number; form: string } | null {
  const words = word.split(/\s+/);
  // Chinese and Japanese have no spaces between words and no endings, so the word is looked up as written.
  if (hasCjk(word)) {
    const found = new RegExp(words.map(escape).join('\\s*'), 'iu').exec(sentence);
    return found && { start: found.index, form: found[0] };
  }
  for (const source of [words.map(escape), words.map(inflected)]) {
    // The character before is matched, not looked behind: older Safari has no lookbehind.
    const match = new RegExp(`(^|[^\\p{L}\\p{N}])(${source.join('\\s+')})(?![\\p{L}\\p{N}])`, 'iu').exec(sentence);
    if (match) return { start: match.index + match[1].length, form: match[2] };
  }
  return null;
}

/**
 * The words of a listening lesson as a vocabulary lesson, ready to paste. `blanks` names the required fields the teacher
 * still has to fill: always `pos`, which a listening lesson does not have.
 */
export function vocabLessonFrom({ title, topic, vocabulary, sentences }: {
  title: string;
  topic?: string;
  vocabulary: NonNullable<LessonInfo['vocabulary']>;
  sentences: DictationSentence[];
}): { json: string; blanks: string[] } {
  const cards = vocabulary.map(({ word, ipa, vi, sentenceId }) => {
    const sentence = sentences.find((s) => sentenceId && String(s.id) === sentenceId)?.text.trim() ?? '';
    const found = findWord(sentence, word.trim());
    return {
      ...(topic ? { topic } : {}),
      word: word.trim(),
      phonetic: ipa ?? '',
      pos: '',
      core_meaning: vi ?? '',
      example: found ? `${sentence.slice(0, found.start)}___${sentence.slice(found.start + found.form.length)}` : sentence,
      answer: found?.form ?? '',
    };
  });
  const required = ['pos', 'phonetic', 'core_meaning', 'example', 'answer'] as const;
  return {
    json: JSON.stringify({ ...(title.trim() ? { title: `Từ vựng: ${title.trim()}` } : {}), cards }, null, 2),
    blanks: required.filter((field) => cards.some((card) => !card[field])),
  };
}
