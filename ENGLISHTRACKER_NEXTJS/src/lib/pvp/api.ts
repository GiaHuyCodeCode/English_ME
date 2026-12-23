import { bffFetch } from '../api-client';
import type { QueueReply } from './queue';
import type { PvpRoomData } from './protocol';

export type RoomView = PvpRoomData;

export interface RoomSummary {
  code: string;
  hostName: string;
  hostAvatar: string | null;
  hostHeroId: string | null;
  source: { all: boolean; assignmentIds: string[] };
  themeId: string;
  mode?: 'DUEL' | 'AUDITION' | 'RACING';
  players?: number;
  capacity?: number;
  createdAt: string;
}

export interface CreateRoomRequest {
  visibility: 'PUBLIC' | 'PRIVATE';
  assignmentIds: string[];
  all: boolean;
  themeId: string | null;
  hints?: string[];
  choices?: boolean;
  mode?: 'DUEL' | 'AUDITION' | 'RACING';
  songId?: string;
  bpm?: number;
  durationSec?: number;
  /** Sent when the song is left to chance: the server draws from these again for every new game in the room. */
  songPool?: { id: string; bpm: number; durationSec: number }[];
  pace?: 'FAST' | 'NORMAL' | 'SLOW';
  /** Own seconds per word; replaces what the pace gives. */
  wordSeconds?: number;
  /** How many words an Audition or Race asks; left out for every word of the chosen lessons ("all in"). */
  questionCount?: number;
}

const json = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });

export const pvpApi = {
  createRoom: (req: CreateRoomRequest) => bffFetch<RoomView>('/api/pvp/rooms', json(req)),
  joinRoom: (code: string) => bffFetch<RoomView>('/api/pvp/rooms/join', json({ code })),
  listRooms: () => bffFetch<RoomSummary[]>('/api/pvp/rooms'),
  async currentRoom(): Promise<RoomView | null> {
    const room = await bffFetch<Partial<RoomView>>('/api/pvp/rooms/current');
    // The backend answers 204 (no body) when there is no room; bffFetch turns that into {}.
    return room && room.code ? (room as RoomView) : null;
  },
  /** The host changes the waiting room; the code and the players stay. */
  updateRoom: (req: CreateRoomRequest) => bffFetch<RoomView>('/api/pvp/rooms/current', { ...json(req), method: 'PUT' }),
  /** From the ranking back to the waiting room. */
  returnToRoom: () => bffFetch<RoomView>('/api/pvp/rooms/current/return', json({})),
  async leaveRoom(): Promise<void> {
    await bffFetch('/api/pvp/rooms/current', { method: 'DELETE' });
  },
  joinQueue: () => bffFetch<QueueReply>('/api/pvp/queue', { method: 'POST', body: '{}' }),
  queueStatus: () => bffFetch<QueueReply>('/api/pvp/queue'),
  async leaveQueue(): Promise<void> {
    await bffFetch('/api/pvp/queue', { method: 'DELETE' });
  },
  ticket: () => bffFetch<{ ticket: string }>('/api/pvp/ticket', { method: 'POST', body: '{}' }),
};
