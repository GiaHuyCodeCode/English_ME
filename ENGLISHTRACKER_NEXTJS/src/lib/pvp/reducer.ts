import type {
  AuditionOutcome, AuditionStanding, PvpHint, RaceCornerResult, PvpMatchEnd, PvpQuestionResult, PvpRoomData, ServerMessage,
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

export interface AuditionView {
  rounds: number;
  windowMs: number;
  leadInMs: number;
  songStartedAt: number;
  scores: Record<string, number>;
  combos: Record<string, number>;
  /** Newest first; only the last few are kept. */
  feed: Array<AuditionOutcome & { seq: number }>;
  /** Heroes whose latest try on the open word was wrong; they sulk instead of dancing. */
  wrong: Record<string, true>;
  lastRound: { questionId: string; answer: string; results: AuditionOutcome[] } | null;
  ranking: AuditionStanding[] | null;
}

export interface RaceView {
  corners: number;
  cruiseMs: number;
  windowMs: number;
  trackLength: number;
  mystery: number[];
  /** Where each racer is (or is heading to) on the track. */
  positions: Record<string, number>;
  corner: number;
  cruiseStartedAt: number;
  /** When the race began: the one clock the song plays from, never reset by a cruise. */
  startedAt: number;
  /** When the open word appeared, null between corners. */
  windowOpenedAt: number | null;
  wrong: Record<string, true>;
  badges: Record<string, { judgment: 'PERFECT' | 'GOOD'; seq: number; elapsedMs: number; corner: number }>;
  items: Record<string, { item: NonNullable<RaceCornerResult['item']>; seq: number }>;
  lastCorner: { corner: number; questionId: string; answer: string; results: RaceCornerResult[] } | null;
  ranking: AuditionStanding[] | null;
}

const FEED_LENGTH = 5;

export interface PvpViewState {
  phase: PvpPhase;
  connection: PvpConnection;
  connectionNote: string;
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
  audition: AuditionView | null;
  race: RaceView | null;
  error: { code: string; message: string } | null;
}

export type PvpAction =
  | { type: 'server'; msg: ServerMessage; now: number }
  | { type: 'connection'; status: PvpConnection; detail?: string }
  | { type: 'reset' };

export const initialPvpState: PvpViewState = {
  phase: 'idle',
  connection: 'connecting',
  connectionNote: '',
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
  audition: null,
  race: null,
  error: null,
};

export function pvpReducer(state: PvpViewState, action: PvpAction): PvpViewState {
  if (action.type === 'reset') return initialPvpState;
  if (action.type === 'connection') return { ...state, connection: action.status, connectionNote: action.detail ?? '' };

  const { msg, now } = action;
  switch (msg.type) {
    case 'room': {
      const sticky = state.phase === 'question' || state.phase === 'countdown' || state.phase === 'ended';
      const shared = msg.data.mode === 'AUDITION' || msg.data.mode === 'RACING';
      const lobby = msg.data.status === 'LOBBY' || (shared && msg.data.status === 'WAITING');
      // A song or race that finished while this phone was away: leave the stage even if the closing message was missed.
      const phase = shared && msg.data.status === 'FINISHED' ? 'ended' : sticky ? state.phase : lobby ? 'lobby' : 'between';
      return { ...state, room: msg.data, phase };
    }
    case 'countdown':
      return { ...state, phase: 'countdown', countdownEndsAt: now + msg.data.startsInMs };
    case 'question_start': {
      // The server re-sends the open word to a player who reconnected: the same word must not restart its clock.
      const again = state.question?.questionId === msg.data.questionId;
      return {
        ...state,
        audition: state.audition && !again ? { ...state.audition, wrong: {} } : state.audition,
        race: state.race ? { ...state.race, wrong: again ? state.race.wrong : {}, windowOpenedAt: again ? (state.race.windowOpenedAt ?? now) : now } : null,
        phase: 'question',
        countdownEndsAt: null,
        question: again && state.question ? { ...state.question, choices: msg.data.choices ?? state.question.choices } : {
          questionId: msg.data.questionId,
          index: msg.data.index,
          timeoutMs: msg.data.timeoutMs,
          startedAt: now,
          hints: [],
          choices: msg.data.choices ?? [],
        },
      };
    }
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
    case 'race_start':
      return {
        ...state,
        race: {
          corners: msg.data.corners, cruiseMs: msg.data.cruiseMs, windowMs: msg.data.windowMs,
          trackLength: msg.data.trackLength, mystery: msg.data.mysteryCorners, positions: {}, corner: -1,
          cruiseStartedAt: now, startedAt: now, windowOpenedAt: null, wrong: {}, badges: {}, items: {}, lastCorner: null, ranking: null,
        },
      };
    case 'race_cruise': {
      const race = state.race;
      if (!race) return state;
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : 'between',
        race: { ...race, positions: msg.data.positions, corner: msg.data.corner, cruiseStartedAt: now, cruiseMs: msg.data.cruiseMs },
      };
    }
    case 'race_judgment': {
      const race = state.race;
      if (!race) return state;
      const d = msg.data;
      const seq = (race.badges[d.playerId]?.seq ?? 0) + 1;
      return {
        ...state,
        race: {
          ...race,
          wrong: Object.fromEntries(Object.entries(race.wrong).filter(([k]) => k !== d.playerId)) as Record<string, true>,
          badges: { ...race.badges, [d.playerId]: { judgment: d.judgment, seq, elapsedMs: d.elapsedMs, corner: race.corner } },
        },
      };
    }
    case 'race_wrong': {
      const race = state.race;
      if (!race || state.question?.questionId !== msg.data.questionId) return state;
      return { ...state, race: { ...race, wrong: { ...race.wrong, [msg.data.playerId]: true } } };
    }
    case 'race_corner': {
      const race = state.race;
      if (!race) return state;
      const positions = { ...race.positions };
      const items = { ...race.items };
      for (const r of msg.data.results) {
        positions[r.playerId] = r.position;
        if (r.item) items[r.playerId] = { item: r.item, seq: (items[r.playerId]?.seq ?? 0) + 1 };
      }
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : 'between',
        question: null,
        race: { ...race, positions, items, wrong: {}, windowOpenedAt: null, lastCorner: msg.data },
      };
    }
    case 'race_end': {
      const race = state.race;
      return { ...state, phase: 'ended', question: null, race: race ? { ...race, ranking: msg.data.ranking } : null };
    }
    case 'audition_start':
      return {
        ...state,
        audition: {
          rounds: msg.data.rounds, windowMs: msg.data.windowMs, leadInMs: msg.data.leadInMs, songStartedAt: now,
          scores: {}, combos: {}, feed: [], wrong: {}, lastRound: null, ranking: null,
        },
      };
    case 'audition_judgment': {
      const a = state.audition;
      if (!a) return state;
      const d = msg.data;
      const seq = (a.feed[0]?.seq ?? 0) + 1;
      return {
        ...state,
        audition: {
          ...a,
          // A Miss sends the hero into the same head-shaking sulk as a wrong word; any other result ends it.
          wrong: d.judgment === 'MISS'
            ? { ...a.wrong, [d.playerId]: true as const }
            : Object.fromEntries(Object.entries(a.wrong).filter(([k]) => k !== d.playerId)) as Record<string, true>,
          scores: { ...a.scores, [d.playerId]: d.total },
          combos: { ...a.combos, [d.playerId]: d.combo },
          feed: [{ ...d, seq }, ...a.feed].slice(0, FEED_LENGTH),
        },
      };
    }
    case 'audition_wrong': {
      const a = state.audition;
      if (!a || state.question?.questionId !== msg.data.questionId) return state;
      return { ...state, audition: { ...a, wrong: { ...a.wrong, [msg.data.playerId]: true } } };
    }
    case 'audition_round': {
      const a = state.audition;
      if (!a) return state;
      const scores = { ...a.scores };
      const combos = { ...a.combos };
      for (const r of msg.data.results) { scores[r.playerId] = r.total; combos[r.playerId] = r.combo; }
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : 'between',
        question: null,
        audition: { ...a, scores, combos, wrong: {}, lastRound: msg.data },
      };
    }
    case 'audition_end': {
      const a = state.audition;
      return {
        ...state,
        phase: 'ended',
        question: null,
        audition: a
          ? { ...a, ranking: msg.data.ranking }
          : { rounds: 0, windowMs: 0, leadInMs: 0, songStartedAt: now, scores: {}, combos: {}, feed: [], wrong: {}, lastRound: null, ranking: msg.data.ranking },
      };
    }
    case 'error':
      return { ...state, error: msg.data };
    default:
      return state;
  }
}
