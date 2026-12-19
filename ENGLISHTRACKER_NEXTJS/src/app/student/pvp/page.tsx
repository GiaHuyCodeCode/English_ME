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
    <div className="mx-auto grid min-h-[calc(100dvh-40px)] w-full max-w-md content-start gap-5 p-4">
      <header className="flex items-center gap-3">
        <Link href="/" aria-label="Về sảnh" className="grid h-11 w-11 place-items-center rounded-md border"><ArrowLeft size={20} /></Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Swords size={22} aria-hidden="true" /> Đấu trường từ vựng</h1>
      </header>

      {error && <p role="alert" className="rounded-md border border-red-400/60 bg-red-500/10 p-3 text-sm">{error}</p>}

      <section aria-labelledby="pvp-create">
        <h2 id="pvp-create" className="sr-only">Tạo phòng</h2>
        <button type="button" onClick={() => setSheet(true)} className="tower-cta min-h-[48px] w-full rounded-md border text-base font-bold">
          Tạo phòng
        </button>
      </section>

      <section aria-labelledby="pvp-code" className="grid gap-2">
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

      <section aria-labelledby="pvp-list" className="grid gap-2">
        <h2 id="pvp-list" className="font-bold">Phòng công khai</h2>
        <RoomList rooms={rooms} loading={loading} onJoin={(c) => void join(c)} />
      </section>

      {sheet && <CreateRoomSheet lessons={lessons} busy={busy} onCreate={create} onClose={() => setSheet(false)} />}
    </div>
  );
}
