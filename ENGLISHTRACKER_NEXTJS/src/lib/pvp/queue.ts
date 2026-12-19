import type { RoomView } from './api';

export type QueueReply = { status: 'MATCHED'; room: RoomView } | { status: 'WAITING' } | { status: 'IDLE' };

/** What the matchmaking screen does with a server reply: go to the room, keep polling, or fall back to the lobby. */
export function queueStep(reply: QueueReply | null | undefined): 'enter' | 'wait' | 'stop' {
  if (!reply) return 'wait';
  if (reply.status === 'MATCHED' && reply.room?.code) return 'enter';
  return reply.status === 'WAITING' ? 'wait' : 'stop';
}

export const QUEUE_POLL_MS = 2000;
