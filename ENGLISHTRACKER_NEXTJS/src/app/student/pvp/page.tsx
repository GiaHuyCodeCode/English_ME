'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Swords } from 'lucide-react';
import { CreateRoomSheet } from '@/components/pvp/CreateRoomSheet';
import { RoomList } from '@/components/pvp/RoomList';
import { BffRequestError } from '@/lib/api-client';
import { getAssignments, hydrateFromBackend } from '@/lib/local-store';
import { pvpApi, type CreateRoomRequest, type RoomSummary } from '@/lib/pvp/api';
import { QUEUE_POLL_MS, queueStep } from '@/lib/pvp/queue';
import { isValidRoomCode, normalizeRoomCode } from '@/lib/pvp/room-form';
import { PVP_ERROR_TEXT } from '@/lib/pvp/themes';
import type { Assignment } from '@/lib/types';

const POLL_MS = 3000;

function messageFor(err: unknown): string {
  if (err instanceof BffRequestError) return (err.code && PVP_ERROR_TEXT[err.code]) || err.message;
  return 'Không kết nối được. Em thử lại nhé.';
}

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
    <div className="mx-auto grid min-h-[calc(100dvh-40px)] w-full max-w-md content-start gap-5 p-4 lg:max-w-5xl lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-x-10 lg:p-8">
      <header className="flex items-center gap-3 lg:col-span-2">
        <Link href="/" aria-label="Về sảnh" className="grid h-11 w-11 place-items-center rounded-md border"><ArrowLeft size={20} /></Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Swords size={22} aria-hidden="true" /> Đấu trường từ vựng</h1>
      </header>

      {error && <p role="alert" className="rounded-md border border-red-400/60 bg-red-500/10 p-3 text-sm lg:col-span-2">{error}</p>}

      <section aria-labelledby="pvp-create" className="lg:col-start-1">
        <h2 id="pvp-create" className="sr-only">Tạo phòng</h2>
        <button type="button" onClick={() => setSheet(true)} className="tower-cta min-h-[48px] w-full rounded-md border text-base font-bold">
          Tạo phòng
        </button>
        {searching ? (
          <div className="mt-2 flex min-h-[48px] items-center justify-between gap-3 rounded-md border px-3" role="status">
            <span className="text-sm font-bold">Đang tìm đối thủ…</span>
            <button type="button" onClick={() => void cancelSearch()} className="min-h-[44px] rounded-md border px-4 text-sm font-bold">Huỷ</button>
          </div>
        ) : (
          <button type="button" onClick={() => void findMatch()} className="mt-2 min-h-[48px] w-full rounded-md border text-base font-bold">
            Ghép ngẫu nhiên
          </button>
        )}
      </section>

      <section aria-labelledby="pvp-code" className="grid gap-2 lg:col-start-1">
        <h2 id="pvp-code" className="font-bold">Nhập mã phòng</h2>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (isValidRoomCode(code)) void join(code); }}>
          <input
            value={code}
            onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
            inputMode="text" autoCapitalize="characters" autoComplete="off" maxLength={4} placeholder="K7QX"
            aria-label="Mã phòng"
            className="min-h-[44px] w-full rounded-md border bg-transparent px-3 text-center font-mono text-lg tracking-widest"
          />
          <button type="submit" disabled={!isValidRoomCode(code)} className="tower-cta min-h-[44px] rounded-md border px-5 font-bold disabled:opacity-50">Vào</button>
        </form>
      </section>

      <section aria-labelledby="pvp-list" className="grid content-start gap-2 lg:col-start-2 lg:row-span-2 lg:row-start-2">
        <h2 id="pvp-list" className="font-bold">Phòng công khai</h2>
        <RoomList rooms={rooms} loading={loading} onJoin={(c) => void join(c)} />
      </section>

      {sheet && <CreateRoomSheet lessons={lessons} busy={busy} onCreate={create} onClose={() => setSheet(false)} />}
    </div>
  );
}
