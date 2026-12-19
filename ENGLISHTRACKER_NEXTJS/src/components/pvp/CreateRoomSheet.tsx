'use client';

import { useEffect, useState } from 'react';
import type { Assignment } from '@/lib/types';
import { canCreateRoom, DEFAULT_HINTS, HINT_OPTIONS, toggleHint } from '@/lib/pvp/room-form';
import { PVP_THEMES } from '@/lib/pvp/themes';
import type { CreateRoomRequest } from '@/lib/pvp/api';
import { useMusicTracks } from '@/lib/audio/useAuditionMusic';

export function CreateRoomSheet({
  lessons,
  busy,
  onCreate,
  onClose,
}: {
  lessons: Assignment[];
  busy: boolean;
  onCreate: (req: CreateRoomRequest) => void;
  onClose: () => void;
}) {
  const [all, setAll] = useState(false);
  const [ids, setIds] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [hints, setHints] = useState<string[]>(DEFAULT_HINTS);
  const [choices, setChoices] = useState(false);
  const tracks = useMusicTracks();
  const [mode, setMode] = useState<'DUEL' | 'AUDITION' | 'RACING'>('DUEL');
  const [songId, setSongId] = useState('demo');
  const [themeId, setThemeId] = useState<string>(PVP_THEMES[0].id);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const ok = canCreateRoom({ all, assignmentIds: ids, hints });
  const toggle = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const buildRequest = (): CreateRoomRequest => {
    const base: CreateRoomRequest = { visibility, assignmentIds: all ? [] : ids, all, themeId, hints, choices };
    const song = tracks.find((t) => t.id === songId);
    if ((mode === 'AUDITION' || mode === 'RACING') && song) return { ...base, mode, songId: song.id, bpm: song.bpm, durationSec: song.durationSec };
    return mode === 'RACING' ? { ...base, mode } : base;
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Tạo phòng" className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center">
      <div className="tower-paper max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-xl p-4 sm:rounded-xl">
        <h2 className="mb-3 text-lg font-bold">Tạo phòng</h2>

        <div className="mb-3 flex gap-2" role="group" aria-label="Chế độ">
          {([['DUEL', 'Đấu 1v1'], ['AUDITION', 'Audition'], ['RACING', 'Đua xe']] as const).map(([m, label]) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
              className={`min-h-[44px] flex-1 rounded-md border text-sm font-bold ${mode === m ? 'tower-cta' : 'opacity-70'}`}>
              {label}
            </button>
          ))}
        </div>
        {(mode === 'AUDITION' || mode === 'RACING') && (
          <label className="mb-3 grid gap-1 text-sm font-bold">
            Bài hát
            <select value={songId} onChange={(e) => setSongId(e.target.value)} className="min-h-[44px] rounded-md border bg-white/90 px-2 font-normal text-black">
              {tracks.map((t) => <option key={t.id} value={t.id}>{t.title} · {t.bpm} bpm</option>)}
            </select>
          </label>
        )}

        <label className="mb-2 flex min-h-[44px] items-center gap-2 font-bold">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Tất cả (toàn bộ kho từ vựng)
        </label>
        <fieldset disabled={all} className="mb-3 grid max-h-48 gap-1 overflow-y-auto disabled:opacity-50">
          <legend className="mb-1 text-sm opacity-80">Hoặc chọn bài học (từ được lấy ngẫu nhiên trong các bài đã chọn)</legend>
          {lessons.length === 0 && <p className="text-sm">Em chưa có bài từ vựng nào.</p>}
          {lessons.map((a) => (
            <label key={a.id} className="flex min-h-[44px] items-center gap-2">
              <input type="checkbox" checked={ids.includes(a.id)} onChange={() => toggle(a.id)} /> {a.title}
            </label>
          ))}
        </fieldset>
        <p className="mb-3 text-xs opacity-75">Các bài đã chọn cần có ít nhất 5 từ dùng được.</p>

        <fieldset className="mb-3 grid gap-1">
          <legend className="mb-1 text-sm font-bold">Gợi ý trong trận</legend>
          {HINT_OPTIONS.map((o) => (
            <label key={o.kind} className="flex min-h-[44px] items-center gap-2">
              <input type="checkbox" checked={hints.includes(o.kind)} onChange={() => setHints((cur) => toggleHint(cur, o.kind))} /> {o.label}
            </label>
          ))}
          {hints.length === 0 && <p className="text-xs text-red-700">Chọn ít nhất một loại gợi ý.</p>}
          <label className="mt-1 flex min-h-[44px] items-center gap-2 font-bold">
            <input type="checkbox" checked={choices} onChange={(e) => setChoices(e.target.checked)} /> Chọn đáp án thay vì gõ từ
          </label>
        </fieldset>

        <div className="mb-3 flex gap-2" role="group" aria-label="Hiển thị">
          {(['PUBLIC', 'PRIVATE'] as const).map((v) => (
            <button key={v} type="button" aria-pressed={visibility === v} onClick={() => setVisibility(v)}
              className={`min-h-[44px] flex-1 rounded-md border text-sm font-bold ${visibility === v ? 'tower-cta' : 'opacity-70'}`}>
              {v === 'PUBLIC' ? 'Công khai' : 'Riêng tư (chỉ mã phòng)'}
            </button>
          ))}
        </div>

        <div className="mb-4 flex gap-2" role="group" aria-label="Sàn đấu">
          {PVP_THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={themeId === t.id} onClick={() => setThemeId(t.id)}
              style={{ background: t.css }}
              className={`min-h-[56px] flex-1 rounded-md border-2 text-xs font-bold text-white ${themeId === t.id ? 'border-white' : 'border-transparent opacity-70'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="min-h-[44px] flex-1 rounded-md border text-sm font-bold">Huỷ</button>
          <button type="button" disabled={!ok || busy} onClick={() => onCreate(buildRequest())}
            className="tower-cta min-h-[44px] flex-1 rounded-md border text-sm font-bold disabled:opacity-50">
            {busy ? 'Đang tạo…' : 'Tạo phòng'}
          </button>
        </div>
      </div>
    </div>
  );
}
