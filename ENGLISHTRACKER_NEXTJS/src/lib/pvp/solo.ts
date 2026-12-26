// The referee of a game played with no network: it sends the same messages the PvP server does, so the reducer and the
// stages are the online ones. Numbers and message order follow AuditionEngine/Runner and RacingEngine/Runner (Java).
import type { VocabCard } from '../types';
import type { AuditionStanding, PvpHint, ServerMessage } from './protocol';

export type SoloMode = 'AUDITION' | 'RACING';
export const SOLO_ID = 'solo';

const COUNTDOWN_MS = 3_000;
const MIN_WINDOW_MS = 9_000;
const REVEAL_MS = 2_500;
const LEAD_IN_BEATS = 4;
const WINDOW_BEAT_STEP = 8;
const OUTRO_MS = 5_000;
const MIN_ROUNDS = 3;
const WRONG_LOCK_MS = 1_000;
const PERFECT_PERCENT = 40;
const CRUISE_MS = 4_500;
const DRIFT_MS = 2_400;
const CRASH_MS = 900;
const TRACK_LENGTH = 1_000;
const BASE_CORNERS = 8;
const MIN_CORNERS = 5;
const MAX_CORNERS = 60;
const MAX_BEHIND = 100;
const BOTS = [
  { id: 'bot-1', name: 'Máy Nhanh', heroId: 'spiral_ninja', skill: 0.75 },
  { id: 'bot-2', name: 'Máy Vừa', heroId: 'ki_master', skill: 0.65 },
  { id: 'bot-3', name: 'Máy Chậm', heroId: 'sky_scout', skill: 0.55 },
];

export function answerMatches(input: string, word: string): boolean {
  const normalize = (s: string) =>
    s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^[.,!?;:]+/, '').replace(/[.,!?;:]+$/, '').trim();
  const a = normalize(input);
  return a !== '' && a === normalize(word);
}

/** The example with the word blanked out, or null when the word (or the form the card names) is not in it. */
function blankedExample(card: VocabCard): string | null {
  const form = (card.detail?.answer || card.word).trim();
  const escaped = form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Longer forms (apples, apple's) are blanked too, so no part of the answer stays on screen.
  const pattern = new RegExp(`(?<![\\p{L}])${escaped}[\\p{L}'’]*`, 'giu');
  const example = card.example?.trim() ?? '';
  const blanked = example.replace(pattern, '_____');
  return blanked === example ? null : blanked;
}

export function soloHint(card: VocabCard, questionId: string): PvpHint {
  const hint = (kind: string, text: string, audioUrl: string | null = null): PvpHint => ({ questionId, tier: 0, kind, text, audioUrl });
  if (card.meaning?.trim()) return hint('MEANING', card.meaning.trim());
  const example = blankedExample(card);
  if (example) return hint('EXAMPLE_BLANK', example);
  const synonyms = (card.synonyms ?? []).filter((s) => !answerMatches(s, card.word));
  if (synonyms.length) return hint('SYNONYMS', synonyms.join(', '));
  return hint('AUDIO', card.phonetic?.trim() || 'Nghe rồi gõ lại', `tts:${card.word.trim()}`);
}

export interface SoloOptions {
  mode: SoloMode;
  cards: VocabCard[];
  heroId: string;
  name: string;
  songId: string;
  bpm: number;
  durationSec: number;
  emit: (msg: ServerMessage) => void;
  now: () => number;
  /** Returns the cancel of the timer. */
  schedule: (fn: () => void, ms: number) => () => void;
  rng: () => number;
}

interface Lane {
  id: string;
  name: string;
  skill: number;
  /** Corners already closed. */
  done: number;
  gap: number;
  combo: number;
  perfects: number;
  goods: number;
  misses: number;
  arrivedAt: number;
}

export function createSoloGame(opts: SoloOptions) {
  const { mode, cards, emit, now, rng } = opts;
  const timers = new Set<() => void>();
  const missed = new Map<string, VocabCard>();
  let stopped = false;

  const after = (ms: number, fn: () => void) => {
    const cancel = opts.schedule(() => { timers.delete(cancel); if (!stopped) fn(); }, ms);
    timers.add(cancel);
    return cancel;
  };

  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const rounds = mode === 'RACING'
    ? Math.max(MIN_CORNERS, Math.min(MAX_CORNERS, deck.length))
    : Math.max(MIN_ROUNDS, deck.length);
  const wordAt = (i: number) => deck[i % deck.length];

  /** The viewer's open word. */
  let open: { id: string; card: VocabCard; startedAt: number; windowMs: number; lockedUntil: number; answered: boolean; close: () => void } | null = null;

  const openWord = (index: number, windowMs: number, onClose: () => void) => {
    const card = wordAt(index);
    const id = `q${index}`;
    const word = { id, card, startedAt: now(), windowMs, lockedUntil: 0, answered: false, close: onClose };
    open = word;
    emit({ type: 'question_start', data: { questionId: id, index: index + 1, timeoutMs: windowMs } });
    emit({ type: 'hint', data: soloHint(card, id) });
    return word;
  };

  const learn = (questionId: string, card: VocabCard) => emit({
    type: 'audition_learn',
    data: {
      questionId, word: card.word.trim(), phonetic: card.phonetic ?? null, synonyms: card.synonyms ?? [],
      example: card.example || null, meaning: card.meaning || null, audioUrl: card.audioUrl ?? null,
    },
  });

  const isPerfect = (elapsed: number, windowMs: number) => elapsed * 100 <= windowMs * PERFECT_PERCENT;

  // --- Dance: one word a round for the viewer alone. ---
  const tally = { score: 0, combo: 0, perfects: 0, goods: 0, misses: 0 };
  const beatMs = Math.round(60_000 / opts.bpm);
  const bar = WINDOW_BEAT_STEP * beatMs;
  const slotMs = bar * Math.max(1, Math.ceil(MIN_WINDOW_MS / bar));
  const typingMs = slotMs - REVEAL_MS;

  const finishDance = () => emit({
    type: 'audition_end',
    data: { ranking: [{ playerId: SOLO_ID, name: opts.name, score: tally.score, place: 1, perfects: tally.perfects, goods: tally.goods, misses: tally.misses }] },
  });

  const danceRound = (round: number) => {
    const word = openWord(round, typingMs, () => undefined);
    after(typingMs, () => {
      if (!word.answered) {
        tally.combo = 0;
        tally.misses++;
        missed.set(word.card.id, word.card);
      }
      open = null;
      emit({
        type: 'audition_round',
        data: {
          questionId: word.id, answer: word.card.word,
          results: [word.answered
            ? { playerId: SOLO_ID, judgment: 'GOOD', points: 0, combo: tally.combo, total: tally.score }
            : { playerId: SOLO_ID, judgment: 'MISS', points: 0, combo: 0, total: tally.score }],
        },
      });
      if (round + 1 < rounds) after(slotMs - typingMs, () => danceRound(round + 1));
      else {
        emit({ type: 'audition_outro', data: { durationMs: OUTRO_MS } });
        after(OUTRO_MS, finishDance);
      }
    });
  };

  // --- Race: the viewer and the bots run the same corners, each on a clock of their own. ---
  const scaled = (base: number) => Math.max(1, Math.round((base * BASE_CORNERS) / rounds));
  const segment = Math.floor(TRACK_LENGTH / rounds);
  const lanes: Lane[] = [{ id: SOLO_ID, name: opts.name, skill: 0 }, ...BOTS].map((r) => ({
    id: r.id, name: r.name, skill: r.skill, done: 0, gap: 0, combo: 0, perfects: 0, goods: 0, misses: 0, arrivedAt: Infinity,
  }));

  let raceOver = false;
  const finishRace = () => {
    // Two racers can cross the line on the same tick; the ranking is sent once.
    if (raceOver) return;
    raceOver = true;
    const order = [...lanes].sort((a, b) => a.arrivedAt - b.arrivedAt);
    const ranking: AuditionStanding[] = order.map((l, i) => ({
      playerId: l.id, name: l.name, score: l.gap, place: i + 1, perfects: l.perfects, goods: l.goods, misses: l.misses,
    }));
    emit({ type: 'race_end', data: { ranking } });
  };

  const cruise = (lane: Lane) => {
    const positions = Object.fromEntries(lanes.map((l) => [l.id, segment * Math.min(rounds, l.done + 1) + l.gap]));
    emit({ type: 'race_cruise', data: { playerId: lane.id, corner: lane.done, cruiseMs: CRUISE_MS, positions } });
    if (lane.done >= rounds) {
      lane.arrivedAt = now() + CRUISE_MS;
      after(CRUISE_MS, () => { if (lanes.every((l) => l.arrivedAt <= now())) finishRace(); });
      return;
    }
    after(CRUISE_MS, () => (lane.id === SOLO_ID ? openCorner(lane) : botCorner(lane)));
  };

  const judge = (lane: Lane, corner: number, elapsed: number, windowMs: number, questionId: string) => {
    const judgment = isPerfect(elapsed, windowMs) ? 'PERFECT' : 'GOOD';
    lane.combo++;
    if (judgment === 'PERFECT') lane.perfects++; else lane.goods++;
    emit({ type: 'race_judgment', data: { questionId, playerId: lane.id, corner, judgment, elapsedMs: elapsed } });
    return judgment;
  };

  /** `elapsed` is how long the right word took, or null for a miss. */
  const closeCorner = (lane: Lane, elapsed: number | null, word: { id: string; card: VocabCard } | null) => {
    const corner = lane.done;
    let judgment: 'PERFECT' | 'GOOD' | 'MISS' = 'MISS';
    let delta: number;
    if (elapsed === null) {
      lane.combo = 0;
      lane.misses++;
      delta = -scaled(20);
    } else {
      judgment = isPerfect(elapsed, MIN_WINDOW_MS) ? 'PERFECT' : 'GOOD';
      delta = scaled(24 + Math.round((2 * (MIN_WINDOW_MS - elapsed)) / 1000) + 4 * Math.min(lane.combo - 1, 5));
    }
    lane.gap = Math.max(-MAX_BEHIND, lane.gap + delta);
    lane.done++;
    emit({
      type: 'race_corner',
      data: {
        corner, playerId: lane.id, questionId: word?.id ?? null, answer: word?.card.word ?? null,
        results: [{ playerId: lane.id, judgment, delta, combo: lane.combo, item: null, position: segment * (corner + 1) + lane.gap }],
      },
    });
    after(judgment === 'MISS' ? CRASH_MS : DRIFT_MS, () => cruise(lane));
  };

  const openCorner = (lane: Lane) => {
    const corner = lane.done;
    emit({ type: 'race_window', data: { playerId: lane.id, corner, windowMs: MIN_WINDOW_MS, elapsedMs: 0 } });
    let cancel = () => {};
    const word = openWord(corner, MIN_WINDOW_MS, () => { cancel(); timers.delete(cancel); });
    cancel = after(MIN_WINDOW_MS, () => {
      open = null;
      missed.set(word.card.id, word.card);
      closeCorner(lane, null, word);
    });
  };

  const botCorner = (lane: Lane) => {
    const corner = lane.done;
    emit({ type: 'race_window', data: { playerId: lane.id, corner, windowMs: MIN_WINDOW_MS, elapsedMs: 0 } });
    const right = rng() < lane.skill;
    const took = right ? Math.round(MIN_WINDOW_MS * (0.25 + 0.65 * rng())) : MIN_WINDOW_MS;
    after(took, () => {
      if (right) judge(lane, corner, took, MIN_WINDOW_MS, `${lane.id}-${corner}`);
      closeCorner(lane, right ? took : null, null);
    });
  };

  const room = () => emit({
    type: 'room',
    data: {
      code: `OFFLINE-${Math.floor(rng() * 1e6)}`, status: 'IN_MATCH', hostId: SOLO_ID, visibility: 'PRIVATE',
      themeId: mode === 'RACING' ? ['coast', 'forest', 'snow'][Math.floor(rng() * 3)] : ['dojo', 'rooftop', 'temple'][Math.floor(rng() * 3)],
      mode, song: { id: opts.songId, bpm: opts.bpm, durationSec: opts.durationSec },
      source: { all: false, assignmentIds: [] },
      players: [{ id: SOLO_ID, name: opts.name, heroId: opts.heroId }, ...(mode === 'RACING' ? BOTS : [])].map((p) => ({
        studentId: p.id, name: p.name, avatar: null, heroId: p.heroId, ready: true, connected: true,
      })),
    },
  });

  return {
    start() {
      if (!deck.length) return;
      room();
      emit({ type: 'countdown', data: { startsInMs: COUNTDOWN_MS } });
      after(COUNTDOWN_MS, () => {
        if (mode === 'RACING') {
          emit({ type: 'race_start', data: { corners: rounds, cruiseMs: CRUISE_MS, windowMs: MIN_WINDOW_MS, trackLength: TRACK_LENGTH, mysteryCorners: [] } });
          lanes.forEach(cruise);
        } else {
          const leadInMs = LEAD_IN_BEATS * beatMs;
          emit({ type: 'audition_start', data: { rounds, windowMs: slotMs, leadInMs, outroMs: OUTRO_MS } });
          after(leadInMs, () => danceRound(0));
        }
      });
    },
    answer(text: string) {
      const word = open;
      if (stopped || !word || word.answered) return;
      const elapsed = now() - word.startedAt;
      if (elapsed > word.windowMs || now() < word.lockedUntil) return;
      if (!answerMatches(text, word.card.word)) {
        word.lockedUntil = now() + WRONG_LOCK_MS;
        if (mode === 'RACING') emit({ type: 'race_wrong', data: { questionId: word.id, playerId: SOLO_ID } });
        else emit({ type: 'audition_wrong', data: { questionId: word.id, playerId: SOLO_ID } });
        emit({ type: 'answer_rejected', data: { questionId: word.id, playerId: SOLO_ID, reason: 'WRONG', lockMs: WRONG_LOCK_MS } });
        return;
      }
      word.answered = true;
      missed.delete(word.card.id);
      if (mode === 'RACING') {
        const lane = lanes[0];
        judge(lane, lane.done, elapsed, word.windowMs, word.id);
        learn(word.id, word.card);
        word.close();
        open = null;
        closeCorner(lane, elapsed, word);
        return;
      }
      const judgment = isPerfect(elapsed, word.windowMs) ? 'PERFECT' : 'GOOD';
      tally.combo++;
      const points = (judgment === 'PERFECT' ? 100 : 60) + 10 * Math.min(tally.combo - 1, 5);
      tally.score += points;
      if (judgment === 'PERFECT') tally.perfects++; else tally.goods++;
      emit({ type: 'audition_judgment', data: { questionId: word.id, playerId: SOLO_ID, judgment, points, combo: tally.combo, total: tally.score } });
      learn(word.id, word.card);
    },
    stop() {
      stopped = true;
      open = null;
      timers.forEach((cancel) => cancel());
      timers.clear();
    },
    /** Words the viewer let go by, to practise again. A word got right later is taken off. */
    missed: () => Array.from(missed.values()),
  };
}
