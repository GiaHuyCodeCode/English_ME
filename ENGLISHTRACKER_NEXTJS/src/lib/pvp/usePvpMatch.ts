'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';
import { pvpApi } from './api';
import { initialPvpState, pvpReducer } from './reducer';
import { createPvpSocket, pvpCandidateBases } from './socket';

export function usePvpMatch(code: string) {
  const [state, dispatch] = useReducer(pvpReducer, initialPvpState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const socketRef = useRef<ReturnType<typeof createPvpSocket> | null>(null);

  useEffect(() => {
    dispatch({ type: 'reset' });
    const socket = createPvpSocket({
      baseUrls: pvpCandidateBases(process.env.NEXT_PUBLIC_PVP_WS_URL, window.location),
      getTicket: async () => (await pvpApi.ticket()).ticket,
      onMessage: (msg) => dispatch({ type: 'server', msg, now: Date.now() }),
      onStatus: (s, detail) =>
        dispatch({ type: 'connection', status: s === 'connecting' && stateRef.current.connection === 'open' ? 'reconnecting' : s, detail }),
    });
    socketRef.current = socket;
    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [code]);

  const setHero = useCallback((heroId: string) => socketRef.current?.send({ type: 'hero', data: { heroId } }), []);
  const setReady = useCallback((ready: boolean) => socketRef.current?.send({ type: 'ready', data: { ready } }), []);

  const answer = useCallback((text: string) => {
    const s = stateRef.current;
    if (!s.question || Date.now() < s.lockUntil) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    socketRef.current?.send({ type: 'answer', data: { questionId: s.question.questionId, text: trimmed, elapsedMs: Math.max(0, Date.now() - s.question.startedAt) } });
  }, []);

  const leave = useCallback(async () => {
    const s = stateRef.current;
    if (s.phase === 'countdown' || s.phase === 'question' || s.phase === 'between') {
      socketRef.current?.send({ type: 'leave', data: {} });
    }
    try {
      await pvpApi.leaveRoom();
    } catch { /* the server already dropped the room */ }
  }, []);

  const returnToRoom = useCallback(async () => {
    const room = await pvpApi.returnToRoom();
    dispatch({ type: 'return', room });
  }, []);

  return { state, setHero, setReady, answer, leave, returnToRoom };
}
