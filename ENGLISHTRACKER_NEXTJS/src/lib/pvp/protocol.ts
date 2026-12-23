export type RoomStatus = 'LOBBY' | 'IN_MATCH' | 'FINISHED';
export type HintKind = 'EXAMPLE_BLANK' | 'SYNONYMS' | 'MEANING' | 'PRONUNCIATION' | 'PHONETIC' | 'AUDIO' | string;

export interface PvpRoomPlayer {
  studentId: string;
  name: string;
  avatar: string | null;
  heroId: string | null;
  ready: boolean;
  connected: boolean;
}

export interface PvpRoomData {
  code: string;
  status: RoomStatus | string;
  hostId: string;
  visibility: 'PUBLIC' | 'PRIVATE' | string;
  themeId: string;
  /** The host left the stage / the song to chance: `themeId` and `song` are what was drawn for the coming game. */
  randomTheme?: boolean;
  randomSong?: boolean;
  mode?: 'DUEL' | 'AUDITION' | 'RACING';
  song?: { id: string; bpm: number; durationSec: number };
  source: { all: boolean; assignmentIds: string[] };
  settings?: { hints: string[]; choices: boolean; pace?: string; wordSeconds?: number; questionCount?: number };
  players: PvpRoomPlayer[];
}

/** The rest of a word's card, sent to a player who has just typed it right. */
export interface AuditionLearn {
  questionId: string;
  word: string;
  phonetic: string | null;
  synonyms: string[];
  example: string | null;
  meaning: string | null;
  audioUrl: string | null;
}

export interface AuditionOutcome {
  playerId: string;
  judgment: 'PERFECT' | 'GOOD' | 'MISS';
  points: number;
  combo: number;
  total: number;
}

export interface AuditionStanding {
  playerId: string;
  name: string;
  score: number;
  place: number;
  perfects: number;
  goods: number;
  misses: number;
}

export interface RaceCornerResult {
  playerId: string;
  judgment: 'PERFECT' | 'GOOD' | 'MISS';
  delta: number;
  combo: number;
  item: 'BOOST' | 'SLOW_LEADER' | 'SHIELD' | null;
  position: number;
}

export interface PvpHint {
  questionId: string;
  tier: number;
  kind: HintKind;
  text: string;
  audioUrl: string | null;
}

export interface PvpQuestionResult {
  questionId: string;
  winnerId: string | null;
  tier: number;
  damage: number;
  ulti: boolean;
  answer: string;
  hp: Record<string, number>;
  streak: Record<string, number>;
}

export interface PvpReward {
  coins: number;
  cappedToday: boolean;
}

export interface PvpMatchEnd {
  winnerId: string | null;
  reason: 'HP' | 'FORFEIT' | 'ABANDONED' | string;
  rewards: Record<string, PvpReward>;
}

export type ServerMessage =
  | { type: 'room'; data: PvpRoomData }
  | { type: 'countdown'; data: { startsInMs: number } }
  | { type: 'question_start'; data: { questionId: string; index: number; timeoutMs: number; choices?: string[] } }
  | { type: 'hint'; data: PvpHint }
  | { type: 'audition_start'; data: { rounds: number; windowMs: number; leadInMs: number; breakAfter?: number; breakMs?: number; outroMs?: number } }
  /** The half-way rest: everyone dances, no word to type. */
  | { type: 'audition_break'; data: { durationMs: number } }
  /** The last word is in; the stage dances on until the standings. */
  | { type: 'audition_outro'; data: { durationMs: number } }
  | { type: 'audition_judgment'; data: AuditionOutcome & { questionId: string } }
  | { type: 'audition_learn'; data: AuditionLearn }
  | { type: 'audition_wrong'; data: { questionId: string; playerId: string } }
  | { type: 'race_start'; data: { corners: number; cruiseMs: number; windowMs: number; trackLength: number; mysteryCorners: number[] } }
  /** One racer sets off for `corner` (corners = the finish line). Every racer runs on a clock of their own. */
  | { type: 'race_cruise'; data: { playerId: string; corner: number; cruiseMs: number; positions: Record<string, number> } }
  /** One racer's word is open (everyone hears it; the word itself goes to its racer in `question_start`). */
  | { type: 'race_window'; data: { playerId: string; corner: number; windowMs: number; elapsedMs: number } }
  | { type: 'race_judgment'; data: { questionId: string; playerId: string; corner?: number; judgment: 'PERFECT' | 'GOOD'; elapsedMs: number } }
  | { type: 'race_wrong'; data: { questionId: string; playerId: string; corner?: number } }
  /** One racer's corner is closed. The word (`questionId`, `answer`) is only filled in for the racer it belongs to. */
  | { type: 'race_corner'; data: { corner: number; playerId: string; questionId: string | null; answer: string | null; results: RaceCornerResult[] } }
  | { type: 'race_end'; data: { ranking: AuditionStanding[] } }
  | { type: 'audition_round'; data: { questionId: string; answer: string; results: AuditionOutcome[] } }
  | { type: 'audition_end'; data: { ranking: AuditionStanding[] } }
  | { type: 'answer_rejected'; data: { questionId: string; playerId: string; reason: 'WRONG' | 'LOCKED' | 'NO_QUESTION' | string; lockMs: number } }
  | { type: 'question_result'; data: PvpQuestionResult }
  | { type: 'state'; data: { hp: Record<string, number>; streak: Record<string, number>; questionIndex: number } }
  | { type: 'match_end'; data: PvpMatchEnd }
  | { type: 'pong'; data: { t: number } }
  | { type: 'error'; data: { code: string; message: string } };

export type ClientMessage =
  | { type: 'ping'; data: { t: number } }
  | { type: 'rtt'; data: { ms: number } }
  | { type: 'hero'; data: { heroId: string } }
  | { type: 'ready'; data: { ready: boolean } }
  | { type: 'answer'; data: { questionId: string; text: string; elapsedMs?: number } }
  | { type: 'leave'; data: Record<string, never> };
