'use client';

import { useEffect, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { playVictorySfx } from '@/lib/game-sfx';
import type { AuditionStanding } from '@/lib/pvp/protocol';
import { RacePodium, type PodiumShow } from './RacePodium';

/** `showScore` is off for a race: it is ranked by who got home first, so points beside the places would only confuse. */
export function AuditionResult({ ranking, selfId, showScore = true, muted, onToggleMute, onLobby, onRoom, returning, error, roomLabel = 'Phòng chờ', lobbyLabel = 'Về sảnh', note, ...show }: PodiumShow & { roomLabel?: string; lobbyLabel?: string; note?: ReactNode; onLobby: () => void; onRoom: () => void; returning: boolean; error?: string | null; ranking: AuditionStanding[]; selfId: string; showScore?: boolean; muted: boolean; onToggleMute?: () => void }) {
  const mine = ranking.find((r) => r.playerId === selfId);
  useEffect(() => { if (mine?.place === 1) playVictorySfx(); }, [mine?.place]);
  return (
    <section className="relative grid gap-4 rounded-xl bg-black/50 p-5 text-white" aria-live="polite">
      {onToggleMute && (
        <button type="button" onClick={onToggleMute} aria-pressed={muted} aria-label={muted ? 'Bật nhạc' : 'Tắt nhạc'} title={muted ? 'Bật nhạc' : 'Tắt nhạc'} className="absolute right-3 top-3 inline-grid h-11 w-11 place-items-center rounded-md border border-white/40">
          {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
        </button>
      )}
      <h1 className="px-12 text-center text-2xl font-black">
        {mine ? (mine.place === 1 ? 'Em đứng nhất!' : `Em về hạng ${mine.place}`) : 'Kết thúc bài hát'}
      </h1>
      <RacePodium ranking={ranking} selfId={selfId} {...show} />
      <ol className="grid gap-2">
        {ranking.map((r) => (
          <li key={r.playerId} className={`grid grid-cols-[28px_1fr_auto] items-center gap-2 rounded-md px-3 py-2 ${r.playerId === selfId ? 'bg-white/20' : 'bg-white/10'}`}>
            <span className="text-lg font-black tabular-nums">{r.place}</span>
            <span className="min-w-0">
              <span className="block truncate font-bold">{r.name}</span>
              <span className="block text-xs opacity-80">Perfect {r.perfects} · Good {r.goods} · Miss {r.misses}</span>
            </span>
            {showScore && <span className="text-lg font-black tabular-nums">{r.score}</span>}
          </li>
        ))}
      </ol>
      {note}
      {error && <p role="alert" className="rounded-md bg-red-500/20 p-2 text-center text-sm">{error}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={onRoom} disabled={returning} className="tower-cta min-h-[48px] rounded-md border px-6 font-bold disabled:opacity-50 sm:order-2">
          {returning ? 'Đang quay lại…' : roomLabel}
        </button>
        <button type="button" onClick={onLobby} disabled={returning} className="min-h-[48px] rounded-md border border-white/40 px-6 font-bold disabled:opacity-50 sm:order-1">
          {lobbyLabel}
        </button>
      </div>
    </section>
  );
}
