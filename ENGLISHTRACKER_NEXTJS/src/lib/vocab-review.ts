import { peekMastery } from './gacha/mastery-buffer';
import { bffFetch } from './api-client';
import type { VocabAnswerResult, VocabCard } from './types';

export type VocabularyReviewMode = 'dictation' | 'test';

export interface VocabularySessionAnswer {
  cardId: string;
  attempts: string[];
  /** Hint or audio used before the first answer: affects the review schedule only. */
  hinted?: boolean;
}

export interface VocabularyReviewSession {
  id: string | null;
  mode: VocabularyReviewMode;
  cards: VocabCard[];
  opponents: VocabularyRaceOpponent[];
  deckVersion: string | null;
  ranked: boolean;
  /** Words still waiting after this batch of a self-review. */
  remaining?: number;
}

export interface VocabularyRaceOpponent {
  studentId: string;
  name: string;
  avatar: string;
  kind: 'recorded' | 'simulated';
  score: number | null;
  correctWords?: number | null;
  durationMs: number;
  milestonesMs: number[];
  estimated: boolean;
  isCoach?: boolean;
}

export interface VocabularyRacePreview {
  mode: VocabularyReviewMode;
  deckVersion: string | null;
  title: string | null;
  wordCount: number;
  opponents: VocabularyRaceOpponent[];
}

export function getVocabularyRacePreview(
  mode: VocabularyReviewMode, opponentId?: string, signal?: AbortSignal, assignmentId?: string,
) {
  const params = new URLSearchParams({ mode });
  if (opponentId) params.set('opponentId', opponentId);
  if (assignmentId) params.set('assignmentId', assignmentId);
  return bffFetch<VocabularyRacePreview>(`/api/vocab-progress/race-preview?${params}`, { signal });
}

export function getVocabularyRaceSettings(signal?: AbortSignal) {
  return bffFetch<{ publishedAssignmentId: string | null; enabledAssignmentIds: string[] }>(
    '/api/vocab-progress/race-deck', { signal },
  );
}

export function publishVocabularyRaceDeck(assignmentId: string | null) {
  return bffFetch<void>('/api/vocab-progress/race-deck', {
    method: 'PUT',
    body: JSON.stringify({ assignmentId }),
  });
}

export function setVocabularyAssignmentRace(assignmentId: string, enabled: boolean) {
  return bffFetch<void>('/api/vocab-progress/race-deck', {
    method: 'PATCH',
    body: JSON.stringify({ assignmentId, enabled }),
  });
}

export function startVocabularySession(
  mode: VocabularyReviewMode,
  assignmentId?: string,
  signal?: AbortSignal,
  race?: { ranked?: boolean; opponentId?: string; deckVersion?: string },
) {
  return bffFetch<VocabularyReviewSession>('/api/vocab-progress/sessions', {
    method: 'POST',
    body: JSON.stringify({ mode, assignmentId, ...race }),
    signal,
  });
}

/** What the server paid for a finished battle: coins, which practice attempt of the day it was, and whether practice has stopped paying. */
export interface VocabularySessionReward {
  coins: number;
  /** 0 for a paid quest; 1-3 for practice of the same lesson that day; 4+ pays nothing. */
  attemptNo: number;
  capped: boolean;
}

export interface VocabularyStarChange {
  heroId: string;
  starBefore: number;
  starAfter: number;
  mpAfter: number;
}

export function finishVocabularySession(
  id: string,
  answers: VocabularySessionAnswer[],
  milestonesMs?: number[],
  wordIdsByHero?: Record<string, string[]>,
) {
  return bffFetch<{
    id: string;
    mode: VocabularyReviewMode;
    score: number;
    durationMs: number;
    answers: VocabAnswerResult[];
    milestonesMs: number[] | null;
    reward?: VocabularySessionReward | null;
    starChanges?: VocabularyStarChange[];
  }>(
    `/api/vocab-progress/sessions/${encodeURIComponent(id)}`,
    { method: 'POST', body: JSON.stringify({ answers, milestonesMs, wordIdsByHero: wordIdsByHero ?? peekMastery() }) },
  );
}
