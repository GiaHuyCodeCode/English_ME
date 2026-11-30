import { bffFetch } from './api-client';
import type { VocabAnswerResult, VocabCard } from './types';

export type VocabularyReviewMode = 'dictation' | 'test';

export interface VocabularySessionAnswer {
  cardId: string;
  attempts: string[];
}

export interface VocabularyReviewSession {
  id: string | null;
  mode: VocabularyReviewMode;
  cards: VocabCard[];
  opponents: { studentId: string; name: string; avatar: string; score: number; durationMs: number }[];
}

export function startVocabularySession(mode: VocabularyReviewMode, assignmentId?: string, signal?: AbortSignal) {
  return bffFetch<VocabularyReviewSession>('/api/vocab-progress/sessions', {
    method: 'POST',
    body: JSON.stringify({ mode, assignmentId }),
    signal,
  });
}

export function finishVocabularySession(id: string, answers: VocabularySessionAnswer[]) {
  return bffFetch<{ id: string; mode: VocabularyReviewMode; score: number; durationMs: number; answers: VocabAnswerResult[] }>(
    `/api/vocab-progress/sessions/${encodeURIComponent(id)}`,
    { method: 'POST', body: JSON.stringify({ answers }) },
  );
}
