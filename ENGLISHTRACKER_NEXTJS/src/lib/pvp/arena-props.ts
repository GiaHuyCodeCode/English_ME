import type {
  VocabularyScenePhase,
  VocabularySceneGhostOpponent,
} from '@/components/exercises/vocabulary-blocks/VocabularyScene';
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { PvpViewState } from './reducer';

export const FIRST_CORRECT_MS = 1200;
/** Nominal race length so the scene's evolution forms keep progressing as a player wins questions. */
export const ARENA_TOTAL = 20;

export interface ArenaProps {
  phase: VocabularyScenePhase;
  eventKey: string;
  completed: number;
  total: number;
  streak: number;
  ghostOpponent: VocabularySceneGhostOpponent;
  selfWarriorId: WarriorArchetypeId | undefined;
  ultimate: 'self' | 'opponent' | null;
}

export function toArenaProps(view: PvpViewState, selfId: string, now: number): ArenaProps | null {
  const players = view.room?.players ?? [];
  const self = players.find((p) => p.studentId === selfId);
  const opp = players.find((p) => p.studentId !== selfId);
  if (!self || !opp) return null;

  const last = view.lastResult;
  let phase: VocabularyScenePhase = 'idle';
  if (now < view.lockUntil) phase = 'wrong';
  else if (last && last.winnerId === selfId && now - last.at < FIRST_CORRECT_MS) phase = 'first-correct';
  else if (view.question) phase = 'typing';

  const oppWins = view.wins[opp.studentId] ?? 0;
  return {
    phase,
    eventKey: last ? `r${last.seq}` : view.question ? `q${view.question.questionId}` : 'start',
    completed: view.wins[selfId] ?? 0,
    total: ARENA_TOTAL,
    streak: view.streak[selfId] ?? 0,
    ghostOpponent: {
      studentId: opp.studentId,
      name: opp.name,
      avatar: opp.avatar ?? undefined,
      completed: oppWins,
      total: ARENA_TOTAL,
      attackSeq: oppWins,
      warriorId: (opp.heroId ?? undefined) as WarriorArchetypeId | undefined,
      forceAttackFx: true,
    },
    selfWarriorId: (self.heroId ?? undefined) as WarriorArchetypeId | undefined,
    ultimate: last?.ulti ? (last.winnerId === selfId ? 'self' : 'opponent') : null,
  };
}
