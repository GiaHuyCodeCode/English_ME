'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { playDefeatSfx, playVictorySfx } from '@/lib/game-sfx';
import type { PvpRoomData, PvpMatchEnd } from '@/lib/pvp/protocol';

export function resultHeadline(ended: PvpMatchEnd, selfId: string): string {
  if (ended.reason === 'ABANDONED') return 'Trận đấu bị huỷ vì không ai trả lời.';
  const won = ended.winnerId === selfId;
  if (ended.reason === 'FORFEIT') return won ? 'Đối thủ đã rời trận. Em thắng!' : 'Em đã rời trận nên tính là thua.';
  return won ? 'Em thắng rồi!' : 'Em thua rồi, thử lại nhé!';
}

export function PvpResult({ ended, selfId, room }: { ended: PvpMatchEnd; selfId: string; room: PvpRoomData | null }) {
  const reward = ended.rewards?.[selfId];
  const won = ended.winnerId === selfId;
  const opponent = room?.players.find((p) => p.studentId !== selfId);

  useEffect(() => {
    if (ended.reason === 'ABANDONED') return;
    if (won) playVictorySfx(); else playDefeatSfx();
  }, [ended.reason, won]);

  return (
    <section className="grid gap-4 rounded-xl bg-black/50 p-6 text-center text-white" aria-live="polite">
      {won && ended.reason !== 'ABANDONED' && <Trophy size={40} aria-hidden="true" className="mx-auto text-amber-300" />}
      <h1 className="text-2xl font-black">{resultHeadline(ended, selfId)}</h1>
      {opponent && <p className="text-sm opacity-80">Đối thủ: {opponent.name}</p>}
      {reward && reward.coins > 0 && <p className="text-lg font-bold">+{reward.coins} xu</p>}
      {reward?.cappedToday && <p className="text-sm opacity-80">Em đã đạt giới hạn thưởng hôm nay, trận này không tính thêm thưởng.</p>}
      <Link href="/student/pvp" className="tower-cta inline-flex min-h-[48px] items-center justify-center rounded-md border px-6 font-bold">
        Về sảnh
      </Link>
    </section>
  );
}
