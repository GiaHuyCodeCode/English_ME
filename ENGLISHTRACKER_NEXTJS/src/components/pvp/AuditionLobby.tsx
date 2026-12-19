'use client';

import { HeroSprite } from '@/components/gacha/HeroSprite';
import type { PvpRoomData } from '@/lib/pvp/protocol';
import { heroName } from './HeroPicker';

export const AUDITION_SEATS = 6;
export const RACING_SEATS = 4;

export function AuditionLobby({
  room,
  selfId,
  onPickHero,
  onToggleReady,
  subtitle,
  seatCount = AUDITION_SEATS,
}: {
  room: PvpRoomData;
  selfId: string | null;
  onPickHero: () => void;
  onToggleReady: () => void;
  subtitle: string;
  seatCount?: number;
}) {
  const mine = room.players.find((p) => p.studentId === selfId) ?? null;
  const seats = Array.from({ length: seatCount }, (_, i) => room.players[i] ?? null);
  const enough = room.players.length >= 1;
  return (
    <section className="mx-auto grid w-full gap-3 text-white lg:max-w-3xl">
      <p className="text-center text-sm text-white/85">
        {subtitle} · {room.players.length}/{seatCount} người
      </p>
      <ul className={`grid gap-2 ${seatCount <= 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-3 lg:grid-cols-6'}`}>
        {seats.map((p, i) => (
          <li key={p?.studentId ?? `empty-${i}`} className="flex min-w-0 flex-col items-center gap-1 rounded-md border border-white/20 bg-black/30 p-2 text-center">
            <div className="flex h-[84px] w-full items-end justify-center overflow-hidden">
              {p?.heroId ? <HeroSprite heroId={p.heroId} form={1} scale={1.5} label="" /> : null}
            </div>
            <p className="w-full truncate text-xs font-bold">{p ? p.name : 'Chỗ trống'}</p>
            <p className="w-full truncate text-xs text-white/75">{p ? (p.heroId ? heroName(p.heroId) : 'Chưa chọn hero') : ''}</p>
            <p className="text-xs text-white/75">{p ? (p.ready ? 'Sẵn sàng' : 'Chưa sẵn sàng') : ''}</p>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onPickHero} className="min-h-[44px] rounded-md border border-white/40 text-sm font-bold">
        {mine?.heroId ? 'Đổi hero' : 'Chọn hero'}
      </button>
      <button type="button" disabled={!mine?.heroId || !enough} onClick={onToggleReady}
        className="tower-cta min-h-[48px] rounded-md border text-base font-bold disabled:opacity-50">
        {mine?.ready ? 'Huỷ sẵn sàng' : 'Sẵn sàng'}
      </button>
      {room.players.length === 1 && <p className="text-center text-xs text-white/75">Bấm Sẵn sàng để chơi một mình, hoặc chia sẻ mã phòng để chờ thêm bạn.</p>}
    </section>
  );
}
