import type { AssignmentLeaderboardEntry, Submission } from './types';

/** What it takes to climb one place, or how far ahead the student is. Pure so the wording can be tested. */
export function rankGapMessage(entries: readonly AssignmentLeaderboardEntry[], self: AssignmentLeaderboardEntry | undefined): string | null {
  if (!self || entries.length < 2) return null;
  if (self.rank === 1) {
    const second = entries.find((e) => e.rank === 2);
    if (!second) return null;
    const lead = self.score - second.score;
    return lead > 0 ? `Bạn dẫn đầu, hơn ${second.studentName} ${lead} điểm.` : `Bạn dẫn đầu nhờ nhanh hơn ${second.studentName}.`;
  }
  const above = entries.find((e) => e.rank === self.rank - 1);
  if (!above) return null;
  const diff = above.score - self.score;
  if (diff > 0) return `Còn ${diff} điểm nữa là vượt ${above.studentName}.`;
  const faster = Math.max(1, Math.ceil((self.durationMs - above.durationMs) / 1000));
  return `Bằng điểm với ${above.studentName}. Làm nhanh hơn ${faster} giây là vượt.`;
}

export interface MissedWord {
  word: string;
  /** The right answer, and what the student typed or said when it differed. */
  correct?: string;
  given?: string;
}

export interface WordBreakdown {
  missed: MissedWord[];
  /** Words right on the first try (empty for dictation, which is scored by sentence). */
  firstTry: string[];
  /** Dictation only: sentences with no mistake. */
  cleanSentences: number;
}

const SHADOWING_PASS = 70;

/** Splits a finished lesson into the words to review and the words got right first time. Pure. */
export function summarizeWords(sub: Pick<Submission, 'vocabAnswers' | 'dictationResults' | 'shadowingResults'> | null | undefined): WordBreakdown | null {
  if (!sub) return null;
  const seen = new Set<string>();
  const missed: MissedWord[] = [];
  const firstTry: string[] = [];
  const addMissed = (m: MissedWord) => {
    const key = m.word.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    missed.push(m);
  };

  if (sub.vocabAnswers?.length) {
    for (const a of sub.vocabAnswers) {
      const clean = a.isCorrect && !a.corrected && (a.attempts ?? 1) <= 1;
      if (clean) firstTry.push(a.word);
      else addMissed({ word: a.word, correct: a.correctAnswer, given: a.isCorrect ? undefined : a.studentAnswer });
    }
    return { missed, firstTry, cleanSentences: 0 };
  }
  if (sub.shadowingResults?.length) {
    for (const r of sub.shadowingResults) {
      if (r.accuracy >= SHADOWING_PASS && r.attempts <= 1) firstTry.push(r.word);
      else if (r.accuracy < SHADOWING_PASS) addMissed({ word: r.word, given: r.recognized || undefined });
    }
    return { missed, firstTry, cleanSentences: 0 };
  }
  if (sub.dictationResults?.length) {
    let clean = 0;
    for (const r of sub.dictationResults) {
      if (!r.errors?.length) clean += 1;
      for (const e of r.errors ?? []) addMissed({ word: e });
    }
    return { missed, firstTry, cleanSentences: clean };
  }
  return null;
}
