'use client';

import { Settings } from 'lucide-react';
import type { PvpRoomData } from '@/lib/pvp/protocol';
import { heroName } from './HeroPicker';
import { LobbyHero } from './LobbyHero';

export const AUDITION_SEATS = 6;
export const RACING_SEATS = 4;

export function AuditionLobby({
  room,
  selfId,
  randomHero,
  onPickHero,
  onToggleReady,
  onSettings,
  subtitle,
  seatCount = AUDITION_SEATS,
}: {
  room: PvpRoomData;
  selfId: string | null;
  /** The viewer's hero is drawn again for every game. */
  randomHero: boolean;
  onPickHero: () => void;
  onToggleReady: () => void;
  /** Opens the room's settings; only the host gets the button. */
  onSettings: () => void;
  subtitle: string;
  seatCount?: number;
}) {
  const mine = room.players.find((p) => p.studentId === selfId) ?? null;
  const seats = Array.from({ length: seatCount }, (_, i) => room.players[i] ?? null);
  const enough = room.players.length >= 1;
  const isHost = room.hostId === selfId;
  const count = room.settings?.questionCount;
  return (
    <section className="mx-auto grid w-full gap-3 text-white lg:max-w-3xl">
      <p className="text-center text-sm text-white/85">
        <span className="font-bold">{room.mode === 'RACING' ? 'Đua xe' : 'Audition'}</span> · {subtitle} · {count ? `${count} câu` : 'Tất cả từ'} · {room.players.length}/{seatCount} người
      </p>
      {isHost ? (
        <button type="button" onClick={onSettings} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-white/40 text-sm font-bold">
          <Settings size={18} aria-hidden="true" /> Cài đặt phòng
        </button>
      ) : (
        <p className="text-center text-xs text-white/75">Chủ phòng có thể đổi trò chơi và cài đặt. Khi đổi, mọi người bấm Sẵn sàng lại.</p>
      )}
      <ul className={`grid gap-2 ${seatCount <= 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-3 lg:grid-cols-6'}`}>
        {seats.map((p, i) => (
          <li key={p?.studentId ?? `empty-${i}`} className="flex min-w-0 flex-col items-center gap-1 rounded-md border border-white/20 bg-black/30 p-2 text-center">
            <div className="flex h-[96px] w-full items-end justify-center overflow-hidden">
              {p?.heroId ? <LobbyHero heroId={p.heroId} seat={i} bpm={room.song?.bpm ?? 110} /> : null}
            </div>
            <p className="w-full truncate text-xs font-bold">{p ? p.name : 'Chỗ trống'}</p>
            {p && p.studentId === room.hostId && <p className="text-xs font-bold text-amber-300">Chủ phòng</p>}
            <p className="w-full truncate text-xs text-white/75">{p ? (p.heroId ? heroName(p.heroId) : 'Chưa chọn hero') : ''}</p>
            <p className="text-xs text-white/75">{p ? (p.ready ? 'Sẵn sàng' : 'Chưa sẵn sàng') : ''}</p>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onPickHero} className="min-h-[44px] rounded-md border border-white/40 text-sm font-bold">
        {mine?.heroId ? `Đổi hero${randomHero ? ' (đang ngẫu nhiên)' : ''}` : 'Chọn hero'}
      </button>
      <button type="button" disabled={!mine?.heroId || !enough} onClick={onToggleReady}
        className="tower-cta min-h-[48px] rounded-md border text-base font-bold disabled:opacity-50">
        {mine?.ready ? 'Huỷ sẵn sàng' : 'Sẵn sàng'}
      </button>
      {room.players.length === 1 && <p className="text-center text-xs text-white/75">Bấm Sẵn sàng để chơi một mình, hoặc chia sẻ mã phòng để chờ thêm bạn.</p>}
    </section>
  );
}
