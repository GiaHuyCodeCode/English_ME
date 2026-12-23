'use client';

import { PVP_THEMES, RACING_THEMES } from '@/lib/pvp/themes';
import type { RoomSummary } from '@/lib/pvp/api';

export function RoomList({
  rooms,
  loading,
  onJoin,
}: {
  rooms: RoomSummary[];
  loading: boolean;
  onJoin: (code: string) => void;
}) {
  if (loading && rooms.length === 0) return <p role="status" className="text-sm opacity-80">Đang tìm phòng…</p>;
  if (rooms.length === 0) return <p role="status" className="rounded-[9px] border border-dashed border-[#4b526c] px-4 py-6 text-center text-sm text-[#b9bdd2]">Chưa có phòng nào đang chờ. Tạo một phòng rồi gửi mã cho bạn cùng lớp.</p>;
  return (
    <ul className="grid gap-2">
      {rooms.map((r) => (
        <li key={r.code} className="flex items-center justify-between gap-3 rounded-[9px] border border-[#333951] bg-[#171c30] p-3">
          <div className="min-w-0">
            <p className="truncate font-bold">{r.hostName}</p>
            <p className="text-xs text-[#b9bdd2]">
              {r.mode === 'AUDITION' ? `Audition ${r.players ?? 1}/${r.capacity ?? 6}` : r.mode === 'RACING' ? `Đua xe ${r.players ?? 1}/${r.capacity ?? 4}` : r.source.all ? 'Toàn bộ kho từ' : `${r.source.assignmentIds.length} bài học`} ·{' '}
              {[...PVP_THEMES, ...RACING_THEMES].find((t) => t.id === r.themeId)?.label ?? r.themeId} · <span className="font-mono">{r.code}</span>
            </p>
          </div>
          <button type="button" onClick={() => onJoin(r.code)} className="tower-cta min-h-[44px] shrink-0 rounded-md border px-4 text-sm font-bold">
            Vào
          </button>
        </li>
      ))}
    </ul>
  );
}
