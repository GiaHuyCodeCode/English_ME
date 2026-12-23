'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { CreateRoomSheet } from '@/components/pvp/CreateRoomSheet';
import { RoomList } from '@/components/pvp/RoomList';
import { VersusStage } from '@/components/pvp/VersusStage';
import { getAssignments, hydrateFromBackend } from '@/lib/local-store';
import { pvpApi, type CreateRoomRequest, type RoomSummary } from '@/lib/pvp/api';
import { QUEUE_POLL_MS, queueStep } from '@/lib/pvp/queue';
import { isValidRoomCode, normalizeRoomCode } from '@/lib/pvp/room-form';
import { messageFor } from '@/lib/pvp/error-text';
import type { Assignment } from '@/lib/types';

const POLL_MS = 3000;

export default function PvpLobbyPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState<Assignment[]>([]);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const enter = useCallback((roomCode: string) => router.push(`/student/pvp/${roomCode}`), [router]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await hydrateFromBackend();
        if (alive) setLessons(getAssignments().filter((a) => a.type === 'vocabulary'));
        const current = await pvpApi.currentRoom();
        if (alive && current) enter(current.code);
      } catch (e) {
        if (alive) setError(messageFor(e));
      }
    })();
    return () => { alive = false; };
  }, [enter]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const list = await pvpApi.listRooms();
        if (alive) setRooms(list);
      } catch { /* keep the previous list */ }
      if (alive) setLoading(false);
    };
    void load();
    const timer = setInterval(load, POLL_MS);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (!searching) return;
    let alive = true;
    const timer = setInterval(async () => {
      try {
        const step = await pvpApi.queueStatus();
        const next = queueStep(step);
        if (!alive || next === 'wait') return;
        if (next === 'enter' && step.status === 'MATCHED') enter(step.room.code);
        else setSearching(false);
      } catch { /* try again on the next tick */ }
    }, QUEUE_POLL_MS);
    return () => { alive = false; clearInterval(timer); };
  }, [searching, enter]);

  const findMatch = async () => {
    setError(null);
    try {
      const reply = await pvpApi.joinQueue();
      if (queueStep(reply) === 'enter' && reply.status === 'MATCHED') enter(reply.room.code);
      else setSearching(true);
    } catch (e) {
      setError(messageFor(e));
    }
  };

  const cancelSearch = async () => {
    setSearching(false);
    try { await pvpApi.leaveQueue(); } catch { /* the server drops stale waiters anyway */ }
  };

  const join = async (target: string) => {
    setError(null);
    try {
      const room = await pvpApi.joinRoom(target);
      enter(room.code);
    } catch (e) {
      setError(messageFor(e));
    }
  };

  const create = async (req: CreateRoomRequest) => {
    setBusy(true);
    setError(null);
    try {
      const room = await pvpApi.createRoom(req);
      enter(room.code);
    } catch (e) {
      setError(messageFor(e));
      setSheet(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-5">
      <header className="flex items-center gap-3">
        <Link href="/" aria-label="Về sảnh" className="tower-back shrink-0"><ArrowLeft size={18} aria-hidden="true" /></Link>
        <h1 className="tower-heading">Đấu trường từ vựng</h1>
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-[9px] border border-[#c9923f] bg-[#2b2233] px-4 py-2.5 text-sm">
          <span>{error}</span>
          <button type="button" className="tower-back shrink-0" onClick={() => setError(null)}>Đã hiểu</button>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
        <section aria-labelledby="pvp-start" className="space-y-4">
          <h2 id="pvp-start" className="sr-only">Vào trận</h2>
          <VersusStage searching={searching} />
          {searching ? (
            <div className="flex min-h-[52px] items-center justify-between gap-3 rounded-[9px] border border-[#4b526c] bg-[#171c30] px-4" role="status">
              <span className="font-bold">Đang tìm đối thủ…</span>
              <button type="button" onClick={() => void cancelSearch()} className="tower-back">Huỷ</button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => void findMatch()} className="tower-back tower-cta !min-h-[52px] !text-base">Ghép ngẫu nhiên</button>
              <button type="button" onClick={() => setSheet(true)} className="tower-back !min-h-[52px] !text-base">Tạo phòng</button>
            </div>
          )}
          <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (isValidRoomCode(code)) void join(code); }}>
            <label htmlFor="pvp-code" className="mr-1 text-sm text-[#b9bdd2]">Có mã phòng?</label>
            <input
              id="pvp-code"
              value={code}
              onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
              inputMode="text" autoCapitalize="characters" autoComplete="off" maxLength={4} placeholder="K7QX"
              className="min-h-[44px] w-28 rounded-[7px] border border-[#4b526c] bg-[#0d1020] px-3 text-center font-mono text-lg tracking-widest placeholder:text-[#7e86a6]"
            />
            <button type="submit" disabled={!isValidRoomCode(code)} className="tower-back disabled:opacity-50">Vào phòng</button>
          </form>
        </section>

        <section aria-labelledby="pvp-list" className="space-y-3">
          <h2 id="pvp-list" className="text-lg font-bold">Phòng đang chờ{rooms.length > 0 && ` (${rooms.length})`}</h2>
          <RoomList rooms={rooms} loading={loading} onJoin={(c) => void join(c)} />
        </section>
      </div>

      {sheet && <CreateRoomSheet lessons={lessons} busy={busy} onCreate={create} onClose={() => setSheet(false)} />}
    </div>
  );
}
