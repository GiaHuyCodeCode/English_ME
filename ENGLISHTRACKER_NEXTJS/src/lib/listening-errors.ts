import { cjkChars, hasCjk } from './cjk';
import { IS_ENGLISH } from './language';
import { alignDictation } from './dictation-scoring';
import type { Assignment, DictationSentence, Submission } from './types';

export type ErrorKind = 'ending' | 'function_word' | 'missing' | 'spelling' | 'confusion' | 'extra';

export type ListeningError = { kind: ErrorKind; target?: string; typed?: string };

export const ERROR_KINDS: ErrorKind[] = ['ending', 'function_word', 'missing', 'spelling', 'confusion', 'extra'];

export const ERROR_LABELS: Record<ErrorKind, { title: string; tip: string }> = {
  ending: { title: 'Đuôi từ', tip: 'Em hay bỏ hoặc thêm đuôi -s, -ed, -ing. Hãy nghe kỹ âm cuối của từng từ.' },
  function_word: { title: 'Từ ngắn (the, a, to, of…)', tip: 'Các từ ngắn thường đọc rất nhẹ. Hãy nghe lại chậm và chú ý chỗ trước danh từ và động từ.' },
  missing: { title: 'Bỏ sót từ', tip: 'Em hay bỏ sót từ. Hãy nghe thành từng cụm ngắn rồi gõ ngay, đừng đợi nghe hết câu.' },
  spelling: { title: 'Sai chính tả', tip: 'Em nghe đúng nhưng viết sai chữ. Hãy chép các từ này vào sổ từ vựng.' },
  confusion: { title: 'Nghe nhầm từ', tip: `Em nghe nhầm sang từ khác${IS_ENGLISH ? ' (như fifteen và fifty)' : ''}. Hãy luyện các cặp từ dễ lẫn.` },
  extra: { title: 'Gõ thừa từ', tip: 'Em gõ thêm từ không có trong câu. Hãy nghe lại và chỉ gõ những gì nghe thấy.' },
};

const FUNCTION_WORDS = new Set(
  ('a an the to of in on at for from with by and or but if so as is are was were be been am do does did has have had will would can could ' +
    'should may might must not no it its he she we they you i me him her us them my your his our their this that these those there here ' +
    "than then too very just also into over under up out off about").split(' '),
);

const clean = (w: string) => (hasCjk(w) ? cjkChars(w).join('') : w.toLowerCase().replace(/[^a-z0-9']/g, ''));

function stem(w: string): string {
  const cut = (x: string, suffix: RegExp, to = '') => (x.length > 3 && suffix.test(x) ? x.replace(suffix, to) : x);
  let out = w.replace(/'s$/, '');
  out = cut(out, /ies$/, 'y');
  if (out === w || out.length === w.length) out = cut(out, /(ing|ed|es|ly|er|s)$/);
  return out;
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function kindOfSubstitution(target: string, typed: string): ErrorKind {
  const t = clean(target);
  const s = clean(typed);
  if (!t || !s || /\s/.test(target.trim()) || /\s/.test(typed.trim())) return 'confusion';
  if (FUNCTION_WORDS.has(t)) return 'function_word';
  if (t !== s && (stem(t) === stem(s) || (Math.min(t.length, s.length) >= 3 && (t.startsWith(s) || s.startsWith(t)) && Math.abs(t.length - s.length) <= 3))) return 'ending';
  if (t.length >= 4 && distance(t, s) <= 2) return 'spelling';
  return 'confusion';
}

/** Every mistake in one typed sentence, each with exactly one kind. */
export function classifyDictationErrors(target: string, typed: string): ListeningError[] {
  return alignDictation(target, typed).ops.flatMap((op): ListeningError[] => {
    if (op.type === 'correct') return [];
    if (op.type === 'extra') return [{ kind: 'extra', typed: op.typed }];
    if (op.type === 'missing') return [{ kind: FUNCTION_WORDS.has(clean(op.target || '')) ? 'function_word' : 'missing', target: op.target }];
    return [{ kind: kindOfSubstitution(op.target || '', op.typed || ''), target: op.target, typed: op.typed }];
  });
}

export type ErrorEvent = ListeningError & {
  assignmentId: string;
  assignmentTitle: string;
  sentenceId: string;
  sentence: DictationSentence;
  at: number;
};

/** Mistakes in saved dictation results. Lessons done before word-by-word scoring kept no typed text and are skipped. */
export function collectListeningErrors(
  submissions: Submission[],
  assignments: Assignment[],
  options: { student?: string; sinceMs?: number } = {},
): ErrorEvent[] {
  const byId = new Map(assignments.map((a) => [a.id, a]));
  const events: ErrorEvent[] = [];
  for (const sub of submissions) {
    if (options.student && sub.studentName !== options.student) continue;
    // submittedAt is the day the lesson was set, so work handed in late would fall outside the period.
    const handedIn = (sub.details as { handedInAt?: string } | null | undefined)?.handedInAt;
    const at = new Date(handedIn || sub.completedAt || sub.submittedAt).getTime() || 0;
    if (options.sinceMs !== undefined && at < options.sinceMs) continue;
    const assignment = byId.get(sub.assignmentId);
    if (!assignment || assignment.type !== 'dictation' || !sub.dictationResults?.length) continue;
    const sentences = lessonSentences(assignment);
    for (const r of sub.dictationResults) {
      if (!r.studentText) continue;
      const sentence = sentences.find((s) => String(s.id) === String(r.sentenceId));
      if (!sentence) continue;
      for (const e of classifyDictationErrors(sentence.text, r.studentText)) {
        events.push({ ...e, assignmentId: assignment.id, assignmentTitle: assignment.title, sentenceId: String(sentence.id), sentence, at });
      }
    }
  }
  return events;
}

/** Older rows hold a list as JSON text. */
export function jsonList<T>(raw: unknown): T[] {
  let value = raw;
  for (let i = 0; i < 2 && typeof value === 'string'; i++) {
    try { value = JSON.parse(value); } catch { return []; }
  }
  return Array.isArray(value) ? value : [];
}

export const lessonSentences = (a: Assignment) => jsonList<DictationSentence>(a.sentences?.length ? a.sentences : a.passage);

export function countByKind(events: ListeningError[]): { kind: ErrorKind; count: number }[] {
  return ERROR_KINDS.map((kind) => ({ kind, count: events.filter((e) => e.kind === kind).length })).sort((a, b) => b.count - a.count);
}

export type WordTrouble = { word: string; count: number; kinds: ErrorKind[]; typed: string[]; events: ErrorEvent[] };

/** Words that are missed again and again, worst first. Extra words are listed under what was typed. */
export function troubleWords(events: ErrorEvent[], limit = 10): WordTrouble[] {
  const map = new Map<string, WordTrouble>();
  for (const e of events) {
    const word = clean(e.target || e.typed || '');
    if (!word) continue;
    const entry = map.get(word) ?? { word, count: 0, kinds: [], typed: [], events: [] };
    entry.count++;
    if (!entry.kinds.includes(e.kind)) entry.kinds.push(e.kind);
    if (e.typed && !entry.typed.includes(e.typed)) entry.typed.push(e.typed);
    entry.events.push(e);
    map.set(word, entry);
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word)).slice(0, limit);
}

// ── Practice: a sentence is "fixed" after it is typed right on two different days ──

export type PracticeLog = Record<string, string[]>;

export const sentenceKey = (assignmentId: string, sentenceId: string | number) => `${assignmentId}:${sentenceId}`;

const VN_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });

/** The calendar day in Vietnam, such as 2026-12-22, whatever the device's time zone. */
export const vnDay = (date = new Date()) => VN_DAY.format(date);

/** `day` comes from vnDay. A wrong answer starts the count again. */
export function recordPractice(log: PracticeLog, key: string, correct: boolean, day: string): PracticeLog {
  if (!correct) {
    const { [key]: _cleared, ...rest } = log;
    return rest;
  }
  const days = log[key] ?? [];
  return days.includes(day) ? log : { ...log, [key]: [...days, day] };
}

export const isFixed = (log: PracticeLog, key: string) => new Set(log[key] ?? []).size >= 2;

export type PracticeSentence = { key: string; assignmentId: string; assignmentTitle: string; sentence: DictationSentence; mistakes: number };

/** Up to `limit` sentences with the most mistakes that are not fixed yet. */
export function pickPracticeSentences(events: ErrorEvent[], log: PracticeLog, limit = 10): PracticeSentence[] {
  const map = new Map<string, PracticeSentence & { at: number }>();
  for (const e of events) {
    const key = sentenceKey(e.assignmentId, e.sentenceId);
    if (isFixed(log, key)) continue;
    const item = map.get(key) ?? { key, assignmentId: e.assignmentId, assignmentTitle: e.assignmentTitle, sentence: e.sentence, mistakes: 0, at: e.at };
    item.mistakes++;
    map.set(key, item);
  }
  return Array.from(map.values())
    .sort((a, b) => b.mistakes - a.mistakes || b.at - a.at)
    .slice(0, limit)
    .map(({ at: _at, ...rest }) => rest);
}
