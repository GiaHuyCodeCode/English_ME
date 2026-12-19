'use client';

import { useEffect, useState } from 'react';
import type { Assignment } from '@/lib/types';
import { canCreateRoom, DEFAULT_HINTS, HINT_OPTIONS, toggleHint } from '@/lib/pvp/room-form';
import { PVP_THEMES, RACING_THEMES } from '@/lib/pvp/themes';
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
  // A race has its own stages; switching mode resets the pick to the first one that mode offers.
  const pickMode = (m: 'DUEL' | 'AUDITION' | 'RACING') => {
    setMode(m);
    setThemeId(m === 'RACING' ? RACING_THEMES[0].id : PVP_THEMES[0].id);
  };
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

  const seg = (on: boolean) => `min-h-[44px] flex-1 rounded-md border px-3 text-sm font-bold ${on ? 'tower-cta' : 'opacity-70'}`;
  const row = 'flex min-h-[44px] items-center gap-3 rounded-md px-1 md:min-h-[40px]';
  const box = 'h-5 w-5 shrink-0 accent-[#c2185b]';
  const title = 'mb-2 text-sm font-bold';

  return (
    <div role="dialog" aria-modal="true" aria-label="Tạo phòng" className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-6">
      <div className="tower-paper flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-xl md:max-w-4xl sm:rounded-xl">
        <h2 className="shrink-0 border-b border-black/10 px-5 py-4 text-lg font-bold">Tạo phòng</h2>

        <div className="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto px-5 py-4 md:grid-cols-2 md:gap-x-8">
          <div className="grid content-start gap-5">
            <section>
              <h3 className={title}>Chế độ</h3>
              <div className="flex gap-2" role="group" aria-label="Chế độ">
                {([['DUEL', 'Đấu 1v1'], ['AUDITION', 'Audition'], ['RACING', 'Đua xe']] as const).map(([m, label]) => (
                  <button key={m} type="button" aria-pressed={mode === m} onClick={() => pickMode(m)} className={seg(mode === m)}>{label}</button>
                ))}
              </div>
              {(mode === 'AUDITION' || mode === 'RACING') && (
                <label className="mt-3 grid gap-1 text-sm font-bold">
                  Bài hát
                  <select value={songId} onChange={(e) => setSongId(e.target.value)} className="min-h-[44px] rounded-md border bg-white/90 px-2 font-normal text-black">
                    {tracks.map((t) => <option key={t.id} value={t.id}>{t.title} · {t.bpm} bpm</option>)}
                  </select>
                </label>
              )}
            </section>

            <section>
              <h3 className={title}>Từ vựng</h3>
              <label className={`${row} font-bold`}>
                <input type="checkbox" className={box} checked={all} onChange={(e) => setAll(e.target.checked)} /> Tất cả (toàn bộ kho từ vựng)
              </label>
              <fieldset disabled={all} className="mt-1 disabled:opacity-50">
                <legend className="mb-1 text-xs opacity-75">Hoặc chọn bài học, từ được lấy ngẫu nhiên trong các bài đã chọn</legend>
                <div className="grid max-h-56 gap-0.5 overflow-y-auto rounded-md border border-black/10 p-1">
                  {lessons.length === 0 && <p className="p-2 text-sm">Em chưa có bài từ vựng nào.</p>}
                  {lessons.map((a) => (
                    <label key={a.id} className={row}>
                      <input type="checkbox" className={box} checked={ids.includes(a.id)} onChange={() => toggle(a.id)} /> {a.title}
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="mt-2 text-xs opacity-75">Các bài đã chọn cần có ít nhất 5 từ dùng được.</p>
            </section>
          </div>

          <div className="grid content-start gap-5">
            <section>
              <h3 className={title}>Gợi ý trong trận</h3>
              <div className="grid">
                {HINT_OPTIONS.map((o) => (
                  <label key={o.kind} className={row}>
                    <input type="checkbox" className={box} checked={hints.includes(o.kind)} onChange={() => setHints((cur) => toggleHint(cur, o.kind))} /> {o.label}
                  </label>
                ))}
                {hints.length === 0 && <p className="text-xs text-red-700">Chọn ít nhất một loại gợi ý.</p>}
                <label className={`${row} mt-1 border-t border-black/10 pt-1 font-bold`}>
                  <input type="checkbox" className={box} checked={choices} onChange={(e) => setChoices(e.target.checked)} /> Chọn đáp án thay vì gõ từ
                </label>
              </div>
            </section>

            <section>
              <h3 className={title}>Hiển thị</h3>
              <div className="flex gap-2" role="group" aria-label="Hiển thị">
                {(['PUBLIC', 'PRIVATE'] as const).map((v) => (
                  <button key={v} type="button" aria-pressed={visibility === v} onClick={() => setVisibility(v)} className={seg(visibility === v)}>
                    {v === 'PUBLIC' ? 'Công khai' : 'Riêng tư (chỉ mã phòng)'}
                  </button>
                ))}
              </div>
            </section>

            {mode === 'RACING' ? (
              <section>
                <h3 className={title}>Ải</h3>
                <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3" role="group" aria-label="Ải">
                  {RACING_THEMES.map((t) => (
                    <button key={t.id} type="button" aria-pressed={themeId === t.id} onClick={() => setThemeId(t.id)}
                      className={`flex min-h-[44px] items-center gap-3 rounded-md border-2 p-1.5 text-left sm:block ${themeId === t.id ? 'border-[#c2185b] bg-black/5' : 'border-black/10'}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={t.thumb} alt="" width={320} height={150} className="aspect-[320/150] w-28 shrink-0 rounded object-cover sm:w-full" />
                      <span className="block min-w-0 sm:mt-1.5">
                        <span className="block text-sm font-bold">{t.label}</span>
                        <span className="block text-xs opacity-75">{t.blurb}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ) : (
            <section>
              <h3 className={title}>Sàn đấu</h3>
              <div className="flex gap-2" role="group" aria-label="Sàn đấu">
                {PVP_THEMES.map((t) => (
                  <button key={t.id} type="button" aria-pressed={themeId === t.id} onClick={() => setThemeId(t.id)}
                    style={{ background: t.css }}
                    className={`min-h-[56px] flex-1 rounded-md border-2 text-xs font-bold text-white ${themeId === t.id ? 'border-white ring-2 ring-[#c2185b]' : 'border-transparent opacity-70'}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </section>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-2 border-t border-black/10 px-5 py-3 md:justify-end">
          <button type="button" onClick={onClose} className="min-h-[44px] flex-1 rounded-md border text-sm font-bold md:w-32 md:flex-none">Huỷ</button>
          <button type="button" disabled={!ok || busy} onClick={() => onCreate(buildRequest())}
            className="tower-cta min-h-[44px] flex-1 rounded-md border text-sm font-bold disabled:opacity-50 md:w-44 md:flex-none">
            {busy ? 'Đang tạo…' : 'Tạo phòng'}
          </button>
        </div>
      </div>
    </div>
  );
}
