import { hasCjk } from './cjk';
import type { VocabCard, VocabCardDetail, VocabFamilyWord } from './types';

/** A word as the typing screen needs it, whichever format it was saved in. */
export interface TypingCard {
  /** Base form, lower case. */
  word: string;
  /** The form that fills the blank. */
  answer: string;
  phonetic: string;
  pos: string;
  meaning: string;
  /** The example around its blank; one part only when it has no blank. */
  sentence: string[];
  synonyms: { word: string; note: string }[];
  word_family: VocabFamilyWord[];
  collocation: string[];
  synonym_contrast: string;
  trap: string;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const texts = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);

/**
 * Turns a pasted card (`core_meaning`, `{word, note}` synonyms…) into the stored shape: the fields every screen reads,
 * the rest under `detail`. Safe to run on a card already stored that way. Mirrors VocabCardFormat.java.
 * Throws when a required field is missing, and on the old format, which new lessons no longer take.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function canonicalVocabCard(raw: any): Omit<VocabCard, 'id'> & { id?: string } {
  const word = text(raw?.word);
  if (!word) throw new Error('Có từ vựng thiếu trường "word".');
  const isNew = !raw.detail;
  if (isNew) {
    if (raw.core_meaning === undefined && text(raw.meaning)) {
      throw new Error(`Từ "${word}" đang ở dạng cũ. Hãy dùng dạng mới theo mẫu ở trên (có "core_meaning", "pos", "answer").`);
    }
    for (const field of ['phonetic', 'pos', 'core_meaning', 'example', 'answer']) {
      if (!text(raw[field])) throw new Error(`Từ "${word}" thiếu trường "${field}".`);
    }
  } else if (!text(raw.meaning)) {
    throw new Error(`Từ "${word}" thiếu trường "meaning".`);
  }

  const synonyms: string[] = [];
  const notes: Record<string, string> = {};
  for (const item of Array.isArray(raw.synonyms) ? raw.synonyms : []) {
    const name = text(typeof item === 'string' ? item : item?.word);
    if (!name) continue;
    synonyms.push(name);
    if (text(item?.note)) notes[name] = text(item.note);
  }

  let detail: VocabCardDetail | undefined = raw.detail ?? undefined;
  if (isNew) {
    detail = {};
    if (Number.isFinite(raw.lesson)) detail.lesson = raw.lesson;
    if (text(raw.topic)) detail.topic = text(raw.topic);
    detail.pos = text(raw.pos);
    if (text(raw.secondary_meaning)) detail.secondary_meaning = text(raw.secondary_meaning);
    detail.answer = text(raw.answer);
    if (texts(raw.collocation).length) detail.collocation = texts(raw.collocation);
    if (Array.isArray(raw.word_family) && raw.word_family.length) detail.word_family = raw.word_family;
    if (Object.keys(notes).length) detail.synonym_notes = notes;
    if (text(raw.synonym_contrast)) detail.synonym_contrast = text(raw.synonym_contrast);
    if (text(raw.trap)) detail.trap = text(raw.trap);
  }

  return {
    ...(raw.id ? { id: raw.id } : {}),
    word,
    phonetic: text(raw.phonetic),
    synonyms,
    meaning: text(isNew ? raw.core_meaning : raw.meaning),
    example: text(raw.example),
    audioUrl: text(raw.audioUrl),
    ...(detail ? { detail } : {}),
  };
}

const POS_IN_MEANING = /\s*\(\s*(phrasal v|phr\.? ?v|noun|verb|adjective|adverb|n|v|adj|adv|prep|conj|pron|phr|phrase)\.?\s*\)\s*/i;

export function toTypingCard(card: Pick<VocabCard, 'word' | 'meaning'> & Partial<VocabCard>): TypingCard {
  const detail = card.detail ?? {};
  const word = card.word.trim().replace(/\s+/g, ' ').toLowerCase();
  const example = text(card.example);
  const found = text(card.meaning).match(POS_IN_MEANING);
  let sentence = [example];
  let answer = detail.answer ?? word;

  const blank = example.match(/_{2,}([a-z]*)/i);
  if (blank) {
    if (!detail.answer) answer = word + blank[1].toLowerCase();
    sentence = [example.slice(0, blank.index), example.slice(blank.index! + blank[0].length)];
  } else {
    // An old sentence with the word written out would give the answer away.
    const literal = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Chinese and Japanese have no spaces between words and no endings, so the word is looked up as written.
    const spelled = example.match(new RegExp(hasCjk(word) ? literal : `\\b${literal}[a-z]*`, 'i'));
    if (spelled) {
      if (!detail.answer) answer = spelled[0];
      sentence = [example.slice(0, spelled.index), example.slice(spelled.index! + spelled[0].length)];
    }
  }

  return {
    word,
    answer,
    phonetic: text(card.phonetic),
    pos: detail.pos ?? found?.[1].toLowerCase() ?? '',
    meaning: (found ? text(card.meaning).replace(POS_IN_MEANING, ' ').trim() : '') || text(card.meaning),
    sentence,
    synonyms: (card.synonyms ?? []).map((item) => ({ word: item.trim().toLowerCase(), note: detail.synonym_notes?.[item] ?? '' })),
    word_family: detail.word_family ?? [],
    collocation: detail.collocation ?? [],
    synonym_contrast: detail.synonym_contrast ?? '',
    trap: detail.trap ?? '',
  };
}

/** The example as [before, answer, after]; all of it in the first part when it has no blank to fill. */
export function filledExample(card: Parameters<typeof toTypingCard>[0]): [string, string, string] {
  const { sentence, answer } = toTypingCard(card);
  return sentence.length > 1 ? [sentence[0], answer, sentence[1]] : [sentence[0], '', ''];
}

/** The example as a question: with its own blank, or with the word blanked out; '' when it would hide nothing. */
export function blankedSentence(card: Pick<VocabCard, 'word'> & Partial<VocabCard>): string {
  const example = text(card.example);
  if (/_{2,}/.test(example)) return example;
  const blanked = example.replace(new RegExp(card.word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '___');
  return blanked === example ? '' : blanked;
}

/** New synonyms for a card. A note stays with its synonym, and follows one renamed in place. */
export function renameSynonyms(card: Pick<VocabCard, 'synonyms' | 'detail'>, names: string[]): Pick<VocabCard, 'synonyms' | 'detail'> {
  if (!card.detail) return { synonyms: names };
  const before = card.synonyms ?? [];
  const notes: Record<string, string> = {};
  names.forEach((name, i) => {
    const source = before.includes(name) ? name : names.includes(before[i]) ? '' : before[i];
    const note = card.detail?.synonym_notes?.[source];
    if (note) notes[name] = note;
  });
  const { synonym_notes: _old, ...detail } = card.detail;
  return { synonyms: names, detail: Object.keys(notes).length ? { ...detail, synonym_notes: notes } : detail };
}

/** What the teacher's JSON box shows for these cards. Empty for the old format, which could not be pasted back. */
export function jsonBoxText(cards: Pick<VocabCard, 'detail'>[]): string {
  return cards.length > 0 && cards.every((card) => card.detail) ? JSON.stringify(cards, null, 2) : '';
}

/** The lessons found in a pasted list, so a teacher can keep one of them. */
export function lessonsOf(cards: Pick<VocabCard, 'detail'>[]) {
  const lessons = new Map<number, { lesson: number; topic: string; count: number }>();
  for (const { detail } of cards) {
    if (detail?.lesson === undefined) continue;
    const entry = lessons.get(detail.lesson) ?? { lesson: detail.lesson, topic: detail.topic ?? '', count: 0 };
    entry.count++;
    lessons.set(detail.lesson, entry);
  }
  return Array.from(lessons.values()).sort((a, b) => a.lesson - b.lesson);
}
