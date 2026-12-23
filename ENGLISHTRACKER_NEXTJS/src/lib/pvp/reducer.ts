import { streakAfterHit, streakAfterMiss } from './hero-level';
import type {
  AuditionLearn, AuditionOutcome, AuditionStanding, PvpHint, RaceCornerResult, PvpMatchEnd, PvpQuestionResult, PvpRoomData, ServerMessage,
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
  /** Words played before the half-way rest (0: no rest), its length, and the length of the closing dance. */
  breakAfter: number;
  breakMs: number;
  outroMs: number;
  /** Until when the rest / the closing dance last, null outside them. */
  breakUntil: number | null;
  outroUntil: number | null;
  /** Rises by one each time fireworks should go off. */
  fireworks: number;
  scores: Record<string, number>;
  combos: Record<string, number>;
  /** Right words in a row per player, counted here: a miss lowers it one form (see hero-level) instead of zeroing it. */
  streaks: Record<string, number>;
  /** Newest first; only the last few are kept. */
  feed: Array<AuditionOutcome & { seq: number }>;
  /** Heroes whose latest try on the open word was wrong; they sulk instead of dancing. */
  wrong: Record<string, true>;
  lastRound: { questionId: string; answer: string; results: AuditionOutcome[] } | null;
  /** What the viewer learnt by typing the open word right: the rest of its card, shown above the locked answer box. */
  learn: AuditionLearn | null;
  ranking: AuditionStanding[] | null;
}

/** Where one racer is in their own run: nobody waits for anybody, so every racer has a clock of their own. */
export interface RacerLane {
  /** The corner the racer is heading to or answering at; equals `corners` once they run for the finish line. */
  corner: number;
  mode: 'cruise' | 'window';
  /** When the cruise began, or when the word opened (client clock). */
  since: number;
  cruiseMs: number;
  windowMs: number;
  /** How long into the window the right word was typed; null while it has not been. */
  answeredAtMs: number | null;
  /** How the racer left the previous corner: it decides where the next cruise starts from. */
  entry: 'start' | 'ok' | 'crash';
  /** When the last miss happened (client clock), 0 when none. */
  crashAt: number;
}

export interface RaceView {
  corners: number;
  cruiseMs: number;
  windowMs: number;
  trackLength: number;
  mystery: number[];
  /** Where each racer is (or is heading to) on the track. */
  positions: Record<string, number>;
  racers: Record<string, RacerLane>;
  /** When the race began: the one clock the song plays from, never reset by a cruise. */
  startedAt: number;
  wrong: Record<string, true>;
  /** Right corners in a row per racer; the hero's form follows it (see hero-level). */
  streaks: Record<string, number>;
  /** Right corners since the racer's last miss. Unlike `streaks`, a miss sends it straight back to 0; stunts follow it. */
  runs: Record<string, number>;
  badges: Record<string, { judgment: 'PERFECT' | 'GOOD'; seq: number; elapsedMs: number; corner: number }>;
  items: Record<string, { item: NonNullable<RaceCornerResult['item']>; seq: number }>;
  /** The newest corner anyone closed with its word shown, i.e. the viewer's own. */
  lastCorner: { corner: number; questionId: string; answer: string; results: RaceCornerResult[] } | null;
  /** The rest of the word card, sent to the viewer once their own answer is right. */
  learn: AuditionLearn | null;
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
  /** The game the ranking on screen belongs to. The room may already be set up for the next one, by a host who went back first. */
  closing: { mode: PvpRoomData['mode']; themeId: string; song: PvpRoomData['song']; heroes: Record<string, string | null> } | null;
  error: { code: string; message: string } | null;
}

export type PvpAction =
  | { type: 'server'; msg: ServerMessage; now: number }
  | { type: 'connection'; status: PvpConnection; detail?: string }
  | { type: 'reset' }
  /** The viewer goes from the ranking back to the waiting room; `room` is what the server answered. */
  | { type: 'return'; room: PvpRoomData };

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
  closing: null,
  error: null,
};

const closingOf = (room: PvpRoomData | null): PvpViewState['closing'] =>
  room && { mode: room.mode, themeId: room.themeId, song: room.song, heroes: Object.fromEntries(room.players.map((p) => [p.studentId, p.heroId])) };

export function pvpReducer(state: PvpViewState, action: PvpAction): PvpViewState {
  if (action.type === 'reset') return initialPvpState;
  if (action.type === 'return') {
    // A broadcast may have brought a newer room than the answer to the request did.
    const reopened = state.room?.status === 'WAITING' || state.room?.status === 'LOBBY';
    const room = reopened && state.room ? state.room : action.room;
    return { ...initialPvpState, connection: state.connection, connectionNote: state.connectionNote, room, phase: 'lobby' };
  }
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
        audition: state.audition && !again ? { ...state.audition, wrong: {}, learn: null } : state.audition,
        race: state.race && !again ? { ...state.race, learn: null } : state.race,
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
          trackLength: msg.data.trackLength, mystery: msg.data.mysteryCorners, positions: {}, racers: {},
          startedAt: now, wrong: {}, streaks: {}, runs: {}, badges: {}, items: {}, lastCorner: null, learn: null, ranking: null,
        },
      };
    case 'race_cruise': {
      const race = state.race;
      if (!race) return state;
      const d = msg.data;
      const prev = race.racers[d.playerId];
      const entry: RacerLane['entry'] = !prev || d.corner === 0 ? 'start' : prev.crashAt > 0 && prev.corner === d.corner - 1 ? 'crash' : 'ok';
      const lane: RacerLane = { corner: d.corner, mode: 'cruise', since: now, cruiseMs: d.cruiseMs, windowMs: race.windowMs, answeredAtMs: null, entry, crashAt: 0 };
      return {
        ...state,
        // Another racer setting off must not pull the viewer out of their own open word.
        phase: state.phase === 'ended' ? 'ended' : state.question ? state.phase : 'between',
        race: { ...race, positions: { ...race.positions, ...d.positions }, racers: { ...race.racers, [d.playerId]: lane } },
      };
    }
    case 'race_window': {
      const race = state.race;
      if (!race) return state;
      const d = msg.data;
      const prev = race.racers[d.playerId];
      const lane: RacerLane = {
        corner: d.corner, mode: 'window', since: now - d.elapsedMs, cruiseMs: prev?.cruiseMs ?? race.cruiseMs, windowMs: d.windowMs,
        answeredAtMs: null, entry: prev?.entry ?? 'start', crashAt: 0,
      };
      return { ...state, race: { ...race, racers: { ...race.racers, [d.playerId]: lane } } };
    }
    case 'race_judgment': {
      const race = state.race;
      if (!race) return state;
      const d = msg.data;
      const seq = (race.badges[d.playerId]?.seq ?? 0) + 1;
      const lane = race.racers[d.playerId];
      const corner = d.corner ?? lane?.corner ?? 0;
      return {
        ...state,
        race: {
          ...race,
          wrong: Object.fromEntries(Object.entries(race.wrong).filter(([k]) => k !== d.playerId)) as Record<string, true>,
          badges: { ...race.badges, [d.playerId]: { judgment: d.judgment, seq, elapsedMs: d.elapsedMs, corner } },
          racers: lane ? { ...race.racers, [d.playerId]: { ...lane, answeredAtMs: d.elapsedMs } } : race.racers,
        },
      };
    }
    case 'race_wrong': {
      const race = state.race;
      if (!race) return state;
      return { ...state, race: { ...race, wrong: { ...race.wrong, [msg.data.playerId]: true } } };
    }
    case 'race_corner': {
      const race = state.race;
      if (!race) return state;
      const positions = { ...race.positions };
      const items = { ...race.items };
      const racers = { ...race.racers };
      const streaks = { ...(race.streaks ?? {}) };
      const runs = { ...(race.runs ?? {}) };
      for (const r of msg.data.results) {
        positions[r.playerId] = r.position;
        streaks[r.playerId] = r.judgment === 'MISS' ? streakAfterMiss(streaks[r.playerId] ?? 0) : streakAfterHit(streaks[r.playerId] ?? 0);
        runs[r.playerId] = r.judgment === 'MISS' ? 0 : (runs[r.playerId] ?? 0) + 1;
        if (r.item) items[r.playerId] = { item: r.item, seq: (items[r.playerId]?.seq ?? 0) + 1 };
        const lane = racers[r.playerId];
        if (lane) racers[r.playerId] = { ...lane, crashAt: r.judgment === 'MISS' ? now : 0 };
      }
      const own = msg.data.questionId !== null && state.question?.questionId === msg.data.questionId;
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : own ? 'between' : state.phase,
        question: own ? null : state.question,
        race: {
          ...race, positions, items, racers, streaks, runs,
          wrong: Object.fromEntries(Object.entries(race.wrong).filter(([k]) => k !== msg.data.playerId)) as Record<string, true>,
          lastCorner: msg.data.answer !== null && msg.data.questionId !== null ? { corner: msg.data.corner, questionId: msg.data.questionId, answer: msg.data.answer, results: msg.data.results } : race.lastCorner,
        },
      };
    }
    case 'race_end': {
      const race = state.race;
      return { ...state, phase: 'ended', question: null, closing: state.closing ?? closingOf(state.room), race: race ? { ...race, ranking: msg.data.ranking } : null };
    }
    case 'audition_start':
      return {
        ...state,
        audition: {
          rounds: msg.data.rounds, windowMs: msg.data.windowMs, leadInMs: msg.data.leadInMs, songStartedAt: now,
          breakAfter: msg.data.breakAfter ?? 0, breakMs: msg.data.breakMs ?? 0, outroMs: msg.data.outroMs ?? 0, breakUntil: null, outroUntil: null, fireworks: 0,
          scores: {}, combos: {}, streaks: {}, feed: [], wrong: {}, lastRound: null, learn: null, ranking: null,
        },
      };
    case 'audition_learn': {
      if (state.race) return { ...state, race: { ...state.race, learn: msg.data } };
      if (!state.audition) return state;
      return { ...state, audition: { ...state.audition, learn: msg.data } };
    }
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
          streaks: { ...a.streaks, [d.playerId]: streakAfterHit(a.streaks?.[d.playerId] ?? 0) },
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
      const streaks = { ...(a.streaks ?? {}) };
      for (const r of msg.data.results) {
        scores[r.playerId] = r.total; combos[r.playerId] = r.combo;
        // Right words were already counted live by their judgment; only the misses arrive here for the first time.
        if (r.judgment === 'MISS') streaks[r.playerId] = streakAfterMiss(streaks[r.playerId] ?? 0);
      }
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : 'between',
        question: null,
        // The heroes who missed the word keep shaking their heads until the next word opens.
        audition: {
          ...a, scores, combos, streaks, lastRound: msg.data,
          wrong: Object.fromEntries(msg.data.results.filter((r) => r.judgment === 'MISS').map((r) => [r.playerId, true])) as Record<string, true>,
        },
      };
    }
    case 'audition_break': {
      const a = state.audition;
      if (!a) return state;
      return { ...state, audition: { ...a, breakUntil: now + msg.data.durationMs, fireworks: a.fireworks + 1 } };
    }
    case 'audition_outro': {
      const a = state.audition;
      if (!a) return state;
      return { ...state, audition: { ...a, outroUntil: now + msg.data.durationMs } };
    }
    case 'audition_end': {
      const a = state.audition;
      return {
        ...state,
        phase: 'ended',
        question: null,
        closing: state.closing ?? closingOf(state.room),
        audition: a
          ? { ...a, ranking: msg.data.ranking }
          : { rounds: 0, windowMs: 0, leadInMs: 0, songStartedAt: now, breakAfter: 0, breakMs: 0, outroMs: 0, breakUntil: null, outroUntil: null, fireworks: 0, scores: {}, combos: {}, streaks: {}, feed: [], wrong: {}, lastRound: null, learn: null, ranking: msg.data.ranking },
      };
    }
    case 'error':
      return { ...state, error: msg.data };
    default:
      return state;
  }
}
