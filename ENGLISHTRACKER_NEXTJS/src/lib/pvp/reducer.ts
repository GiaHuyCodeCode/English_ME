import type {
  PvpHint, PvpMatchEnd, PvpQuestionResult, PvpRoomData, ServerMessage,
} from './protocol';

export type PvpPhase = 'idle' | 'lobby' | 'countdown' | 'question' | 'between' | 'ended';
export type PvpConnection = 'connecting' | 'open' | 'reconnecting' | 'closed';

export interface PvpQuestionView {
  questionId: string;
  index: number;
  timeoutMs: number;
  startedAt: number;
  hints: PvpHint[];
  choices: string[];
}

export interface PvpViewState {
  phase: PvpPhase;
  connection: PvpConnection;
  room: PvpRoomData | null;
  countdownEndsAt: number | null;
  question: PvpQuestionView | null;
  lockUntil: number;
  hp: Record<string, number>;
  streak: Record<string, number>;
  wins: Record<string, number>;
  resultSeq: number;
  lastResult: (PvpQuestionResult & { seq: number; at: number }) | null;
  ended: PvpMatchEnd | null;
  error: { code: string; message: string } | null;
}

export type PvpAction =
  | { type: 'server'; msg: ServerMessage; now: number }
  | { type: 'connection'; status: PvpConnection }
  | { type: 'reset' };

export const initialPvpState: PvpViewState = {
  phase: 'idle',
  connection: 'connecting',
  room: null,
  countdownEndsAt: null,
  question: null,
  lockUntil: 0,
  hp: {},
  streak: {},
  wins: {},
  resultSeq: 0,
  lastResult: null,
  ended: null,
  error: null,
};

export function pvpReducer(state: PvpViewState, action: PvpAction): PvpViewState {
  if (action.type === 'reset') return initialPvpState;
  if (action.type === 'connection') return { ...state, connection: action.status };

  const { msg, now } = action;
  switch (msg.type) {
    case 'room': {
      const sticky = state.phase === 'question' || state.phase === 'countdown' || state.phase === 'ended';
      const phase = sticky ? state.phase : msg.data.status === 'LOBBY' ? 'lobby' : 'between';
      return { ...state, room: msg.data, phase };
    }
    case 'countdown':
      return { ...state, phase: 'countdown', countdownEndsAt: now + msg.data.startsInMs };
    case 'question_start':
      return {
        ...state,
        phase: 'question',
        countdownEndsAt: null,
        question: {
          questionId: msg.data.questionId,
          index: msg.data.index,
          timeoutMs: msg.data.timeoutMs,
          startedAt: now,
          hints: [],
          choices: msg.data.choices ?? [],
        },
      };
    case 'hint': {
      const q = state.question;
      if (!q || q.questionId !== msg.data.questionId) return state;
      if (q.hints.some((h) => h.tier === msg.data.tier)) return state;
      const hints = [...q.hints, msg.data].sort((a, b) => a.tier - b.tier);
      return { ...state, question: { ...q, hints } };
    }
    case 'answer_rejected':
      return { ...state, lockUntil: now + msg.data.lockMs };
    case 'question_result': {
      const r = msg.data;
      const wins = { ...state.wins };
      if (r.winnerId) wins[r.winnerId] = (wins[r.winnerId] ?? 0) + 1;
      const seq = state.resultSeq + 1;
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : 'between',
        question: null,
        hp: r.hp,
        streak: r.streak,
        wins,
        resultSeq: seq,
        lastResult: { ...r, seq, at: now },
      };
    }
    case 'state':
      return { ...state, hp: msg.data.hp, streak: msg.data.streak };
    case 'match_end':
      return { ...state, phase: 'ended', question: null, ended: msg.data };
    case 'error':
      return { ...state, error: msg.data };
    default:
      return state;
  }
}
