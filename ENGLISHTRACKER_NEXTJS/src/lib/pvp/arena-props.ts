import type {
  VocabularyScenePhase,
  VocabularySceneGhostOpponent,
} from '@/components/exercises/vocabulary-blocks/VocabularyScene';
import { WARRIOR_ROSTER, type WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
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

/** The server only length-checks hero ids, so anything an opponent sends is verified before the scene sees it. */
function knownWarrior(id: string | null | undefined): WarriorArchetypeId | undefined {
  return WARRIOR_ROSTER.find((w) => w.id === id)?.id;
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
      warriorId: knownWarrior(opp.heroId),
      forceAttackFx: true,
    },
    selfWarriorId: knownWarrior(self.heroId),
    ultimate: last?.ulti ? (last.winnerId === selfId ? 'self' : 'opponent') : null,
  };
}

/** How long the arena stays on screen after the match ends, so the last blow (and an ultimate close-up) is seen. */
export function resultHoldMs(last: { winnerId: string | null; ulti: boolean } | null): number {
  if (!last || !last.winnerId) return 0;
  return last.ulti ? 4500 : 1500;
}
