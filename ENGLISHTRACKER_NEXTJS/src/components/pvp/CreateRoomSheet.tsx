'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Pause, Play, Plus } from 'lucide-react';
import type { Assignment } from '@/lib/types';
import { canCreateRoom, clampQuestionCount, clampSeconds, QUESTION_COUNT_MIN, DEFAULT_HINTS, HINT_OPTIONS, PACE_OPTIONS, paceSeconds, pickSong, randomSongPool, RANDOM_SONG, RANDOM_THEME, toggleHint, WORD_SECONDS_MAX, WORD_SECONDS_MIN, type RoomPace } from '@/lib/pvp/room-form';
import { PVP_THEMES, RACING_THEMES } from '@/lib/pvp/themes';
import type { CreateRoomRequest } from '@/lib/pvp/api';
import type { PvpRoomData } from '@/lib/pvp/protocol';
import { useMusicTracks } from '@/lib/audio/useAuditionMusic';
import type { MusicTrack } from '@/lib/audio/music-manifest';

/** A radio that looks like a row: the real input sits under the styled surface so keyboard and screen readers work. */
function Choice({ name, checked, onChange, children, hint, className = '' }: {
  name: string; checked: boolean; onChange: () => void; children: ReactNode; hint?: ReactNode; className?: string;
}) {
  return (
    <label className={`relative block cursor-pointer ${className}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex min-h-[48px] items-center gap-3 rounded-lg border border-black/15 bg-white/50 px-3 py-2 peer-checked:border-[#c2185b] peer-checked:bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#c2185b] peer-focus-visible:ring-offset-1">
        <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${checked ? 'border-[#c2185b]' : 'border-black/40'}`}>
          {checked && <span className="h-2.5 w-2.5 rounded-full bg-[#c2185b]" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold leading-tight">{children}</span>
          {hint && <span className="mt-0.5 block text-xs leading-snug opacity-70">{hint}</span>}
        </span>
      </span>
    </label>
  );
}

function Check({ checked, onChange, children, disabled }: { checked: boolean; onChange: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <label className={`relative block ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span className="flex min-h-[44px] items-center gap-3 rounded-lg px-2 peer-focus-visible:ring-2 peer-focus-visible:ring-[#c2185b]">
        <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded border-2 text-[13px] font-bold leading-none text-white ${checked ? 'border-[#c2185b] bg-[#c2185b]' : 'border-black/40 bg-white/60'}`}>
          {checked ? '✓' : ''}
        </span>
        <span className="text-sm">{children}</span>
      </span>
    </label>
  );
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-black/10 p-1">
      {options.map(([v, text]) => (
        <label key={v} className="relative">
          <input type="radio" name={label} checked={value === v} onChange={() => onChange(v)} className="peer sr-only" />
          <span className="grid min-h-[40px] cursor-pointer place-items-center rounded-md px-2 text-center text-sm font-bold peer-checked:bg-white peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-[#c2185b] opacity-70 peer-checked:opacity-100">{text}</span>
        </label>
      ))}
    </div>
  );
}

/** Any list of options longer than three rows scrolls inside its own box; half a row stays in view to show there is more. */
function ScrollList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="mt-2 grid max-h-[10.25rem] auto-rows-max gap-0.5 overflow-y-auto overscroll-contain rounded-lg border border-black/10 p-1">
      {children}
    </div>
  );
}

type Mode = 'DUEL' | 'AUDITION' | 'RACING';
const MODES: readonly (readonly [Mode, string])[] = [['DUEL', 'Đấu 1v1'], ['AUDITION', 'Audition'], ['RACING', 'Đua xe']];
/** Most players a race takes; a fuller Audition room cannot switch to one. */
const RACING_CAPACITY = 4;

const fmtLength = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

/** One song of the list; the round button previews it without choosing it. */
function SongRow({ track, checked, onChange, playing, onPreview }: { track: MusicTrack; checked: boolean; onChange: () => void; playing: boolean; onPreview: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <Choice name="song" checked={checked} onChange={onChange} className="flex-1"
        hint={track.url ? `${track.bpm} bpm · ${fmtLength(track.durationSec)}` : 'Chỉ có nhịp để thử'}>
        {track.title}
      </Choice>
      {track.url && (
        <button type="button" onClick={onPreview} aria-pressed={playing} aria-label={`${playing ? 'Dừng' : 'Nghe thử'} ${track.title}`}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-black/15 bg-white/50 hover:bg-white">
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

export function CreateRoomSheet({
  lessons,
  busy,
  onCreate,
  onClose,
  room,
  error,
}: {
  /** An open waiting room to change; left out when creating a new one. */
  room?: PvpRoomData;
  error?: string | null;
  lessons: Assignment[];
  busy: boolean;
  onCreate: (req: CreateRoomRequest) => void;
  onClose: () => void;
}) {
  const [all, setAll] = useState(room?.source.all ?? true);
  const [ids, setIds] = useState<string[]>(room?.source.assignmentIds ?? []);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'PRIVATE'>(room?.visibility === 'PRIVATE' ? 'PRIVATE' : 'PUBLIC');
  const roomHints = room?.settings ? DEFAULT_HINTS.filter((k) => room.settings?.hints.includes(k)) : DEFAULT_HINTS;
  const [allKinds, setAllKinds] = useState(roomHints.length === DEFAULT_HINTS.length);
  const [picked, setPicked] = useState<string[]>(roomHints);
  const [choices, setChoices] = useState(room?.settings?.choices ?? false);
  const tracks = useMusicTracks();
  const [mode, setMode] = useState<Mode>(room?.mode ?? 'DUEL');
  const [songId, setSongId] = useState(room?.randomSong ? RANDOM_SONG : room?.song?.id ?? RANDOM_SONG);
  const [themeId, setThemeId] = useState<string>(room?.randomTheme ? RANDOM_THEME : room?.themeId ?? RANDOM_THEME);
  const [pace, setPace] = useState<RoomPace>((room?.settings?.pace as RoomPace | undefined) ?? 'NORMAL');
  const [customSeconds, setCustomSeconds] = useState<number | null>(room?.settings?.wordSeconds ?? null);
  const [customCount, setCustomCount] = useState<number | null>(room?.settings?.questionCount ?? null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview = useRef<HTMLAudioElement | null>(null);
  const songList = useRef<HTMLDivElement>(null);
  const stageList = useRef<HTMLDivElement>(null);
  // What is already chosen may sit far down its list: bring it into view when the list appears.
  useEffect(() => {
    for (const list of [songList.current, stageList.current]) {
      const row = list?.querySelector('input:checked')?.closest('label');
      if (list && row) list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    }
  }, [mode, tracks]);

  const stopPreview = () => { preview.current?.pause(); preview.current = null; setPreviewId(null); };
  useEffect(() => () => { preview.current?.pause(); }, []);
  useEffect(() => { if (mode === 'DUEL') stopPreview(); }, [mode]);
  // A race has its own stages; switching mode goes back to the random pick, valid for every mode.
  const changeMode = (m: Mode) => { if (m !== mode) { setMode(m); setThemeId(RANDOM_THEME); } };
  const raceTooSmall = (room?.players.length ?? 0) > RACING_CAPACITY;
  // A waiting room switches between the two group games; a duel is a room of its own.
  const modes = room ? MODES.filter(([m]) => m !== 'DUEL' && !(m === 'RACING' && raceTooSmall)) : MODES;
  const heading = room ? 'Cài đặt phòng' : 'Tạo phòng';
  const togglePreview = (t: MusicTrack) => {
    if (previewId === t.id) { stopPreview(); return; }
    preview.current?.pause();
    const audio = new Audio(t.url);
    audio.addEventListener('ended', () => setPreviewId((cur) => (cur === t.id ? null : cur)));
    void audio.play().catch(() => setPreviewId(null));
    preview.current = audio;
    setPreviewId(t.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const hints = allKinds ? DEFAULT_HINTS : picked;
  const ok = canCreateRoom({ all, assignmentIds: ids, hints });
  const toggle = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  // Words the chosen lessons hold; the server holds the real number and clamps again.
  const totalWords = (all ? lessons : lessons.filter((l) => ids.includes(l.id))).reduce((n, l) => n + (l.vocabCards?.length ?? 0), 0);
  const maxCount = Math.max(QUESTION_COUNT_MIN, totalWords || 500);
  const sharedMode = mode === 'AUDITION' || mode === 'RACING';

  const buildRequest = (): CreateRoomRequest => {
    const base: CreateRoomRequest = { visibility, assignmentIds: all ? [] : ids, all, themeId: themeId === RANDOM_THEME ? null : themeId, hints, choices, pace, ...(sharedMode && customCount !== null ? { questionCount: clampQuestionCount(customCount, maxCount) } : {}), ...(customSeconds !== null ? { wordSeconds: clampSeconds(customSeconds, paceSeconds(mode, pace)) } : {}) };
    const song = pickSong(tracks, songId);
    if ((mode === 'AUDITION' || mode === 'RACING') && song) {
      const songPool = songId === RANDOM_SONG ? randomSongPool(tracks).map(({ id, bpm, durationSec }) => ({ id, bpm, durationSec })) : undefined;
      return { ...base, mode, songId: song.id, bpm: song.bpm, durationSec: song.durationSec, songPool };
    }
    return mode === 'RACING' ? { ...base, mode } : base;
  };

  const title = 'mb-2 text-base font-bold';

  return (
    <div role="dialog" aria-modal="true" aria-label={heading} className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-6">
      <div className="tower-paper flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-xl md:max-w-4xl sm:rounded-xl">
        <h2 className="shrink-0 border-b border-black/10 px-5 py-4 text-lg font-bold">{heading}</h2>

        <div className="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto px-5 py-4 md:grid-cols-2 md:gap-x-8">
          <div className="grid content-start gap-6">
            <section>
              <h3 className={title}>Chế độ</h3>
              <Segmented<Mode> label="Chế độ" value={mode} onChange={changeMode} options={modes} />
              {raceTooSmall && <p className="mt-2 text-xs opacity-75">Đua xe chỉ dành cho tối đa {RACING_CAPACITY} người, phòng đang có {room?.players.length}.</p>}
            </section>

            {(mode === 'AUDITION' || mode === 'RACING') && (
              <section>
                <h3 className={title}>Bài hát</h3>
                <div role="radiogroup" aria-label="Bài hát" className="grid gap-2">
                  <Choice name="song" checked={songId === RANDOM_SONG} onChange={() => setSongId(RANDOM_SONG)} hint="Mỗi lượt chơi một bài do hệ thống chọn">Ngẫu nhiên</Choice>
                  {/* Three songs show at once; any more scroll inside the list. */}
                  <div ref={songList} className="grid max-h-[11.75rem] gap-2 overflow-y-auto overscroll-contain p-0.5 -m-0.5" aria-label="Danh sách bài hát">
                    {tracks.filter((t) => t.url).map((t) => (
                      <SongRow key={t.id} track={t} checked={songId === t.id} onChange={() => setSongId(t.id)}
                        playing={previewId === t.id} onPreview={() => togglePreview(t)} />
                    ))}
                  </div>
                </div>
              </section>
            )}

            <section>
              <h3 className={title}>Từ vựng</h3>
              <div role="radiogroup" aria-label="Nguồn từ vựng" className="grid gap-2">
                <Choice name="vocab" checked={all} onChange={() => setAll(true)} hint="Từ lấy ngẫu nhiên trong toàn bộ kho">Tất cả bài học</Choice>
                <Choice name="vocab" checked={!all} onChange={() => setAll(false)} hint="Từ lấy ngẫu nhiên trong các bài đã chọn">Chọn bài học</Choice>
              </div>
              {!all && (
                <ScrollList label="Danh sách bài học">
                  {lessons.length === 0 && <p className="p-2 text-sm">Em chưa có bài từ vựng nào.</p>}
                  {lessons.map((a) => <Check key={a.id} checked={ids.includes(a.id)} onChange={() => toggle(a.id)}>{a.title}</Check>)}
                </ScrollList>
              )}
              <p className="mt-2 text-xs opacity-75">Các bài đã chọn cần có ít nhất 5 từ dùng được.</p>
            </section>
          </div>

          <div className="grid content-start gap-6">
            <section>
              <h3 className={title}>Thể loại kiểm tra</h3>
              <div role="radiogroup" aria-label="Thể loại kiểm tra" className="grid gap-2">
                <Choice name="kinds" checked={allKinds} onChange={() => setAllKinds(true)} hint={`${mode === 'DUEL' ? 'Mỗi từ hiện dần các gợi ý' : 'Mỗi từ ngẫu nhiên một kiểu'}: ví dụ, đồng nghĩa, nghĩa, phiên âm, âm thanh`}>Tất cả thể loại</Choice>
                <Choice name="kinds" checked={!allKinds} onChange={() => { if (allKinds) setPicked([]); setAllKinds(false); }} hint="Chỉ dùng những loại em tick">Chọn thể loại</Choice>
              </div>
              {!allKinds && (
                <ScrollList label="Danh sách thể loại">
                  {HINT_OPTIONS.map((o) => (
                    <Check key={o.kind} checked={picked.includes(o.kind)} onChange={() => setPicked((cur) => toggleHint(cur, o.kind))}>{o.label}</Check>
                  ))}
                </ScrollList>
              )}
              {hints.length === 0 && <p className="mt-2 text-xs text-red-700">Chọn ít nhất một thể loại.</p>}
              <div className="mt-2 border-t border-black/10 pt-1">
                <Check checked={choices} onChange={() => setChoices((c) => !c)}>Chọn đáp án thay vì gõ từ</Check>
              </div>
            </section>

            <section>
              <h3 className={title}>Thời gian cho mỗi từ</h3>
              <Segmented<RoomPace> label="Thời gian cho mỗi từ" value={pace} onChange={(p) => { setPace(p); setCustomSeconds(null); }} options={PACE_OPTIONS} />
              <p className="mt-2 text-xs opacity-75">
                {customSeconds === null
                  ? `${mode === 'AUDITION' ? 'Khoảng ' : 'Tối đa '}${paceSeconds(mode, pace)} giây mỗi từ${mode === 'AUDITION' ? ', làm tròn theo nhịp bài hát' : ''}.`
                  : `Tự chọn ${customSeconds} giây mỗi từ${mode === 'AUDITION' ? ', làm tròn theo nhịp bài hát' : ''}.`}
              </p>
              <div className="mt-1 border-t border-black/10 pt-1">
                <Check checked={customSeconds !== null} onChange={() => setCustomSeconds((c) => (c === null ? paceSeconds(mode, pace) : null))}>Tự chọn số giây</Check>
                {customSeconds !== null && (
                  <div className="mt-2 flex items-center gap-2" role="group" aria-label="Số giây cho mỗi từ">
                    <button type="button" aria-label="Giảm 1 giây" disabled={customSeconds <= WORD_SECONDS_MIN} onClick={() => setCustomSeconds((c) => clampSeconds((c ?? 0) - 1, 9))}
                      className="grid h-11 w-11 place-items-center rounded-lg border border-black/15 bg-white/50 hover:bg-white disabled:opacity-40"><Minus size={18} aria-hidden /></button>
                    <label className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-black/15 bg-white/70 px-2 py-2 text-lg font-bold">
                      <input type="number" inputMode="numeric" min={WORD_SECONDS_MIN} max={WORD_SECONDS_MAX} value={customSeconds}
                        onChange={(e) => setCustomSeconds(e.target.value === '' ? 0 : Math.min(999, Math.round(Number(e.target.value)) || 0))}
                        onBlur={() => setCustomSeconds((c) => clampSeconds(c ?? 0, paceSeconds(mode, pace)))}
                        className="w-14 bg-transparent text-center tabular-nums outline-none" aria-label="Số giây" />
                      <span className="text-sm font-semibold opacity-70">giây</span>
                    </label>
                    <button type="button" aria-label="Tăng 1 giây" disabled={customSeconds >= WORD_SECONDS_MAX} onClick={() => setCustomSeconds((c) => clampSeconds((c ?? 0) + 1, 9))}
                      className="grid h-11 w-11 place-items-center rounded-lg border border-black/15 bg-white/50 hover:bg-white disabled:opacity-40"><Plus size={18} aria-hidden /></button>
                  </div>
                )}
              </div>
            </section>

            {sharedMode && (
              <section>
                <h3 className={title}>Số câu hỏi</h3>
                <div role="radiogroup" aria-label="Số câu hỏi" className="grid gap-2">
                  <Choice name="count" checked={customCount === null} onChange={() => setCustomCount(null)}
                    hint={totalWords > 0 ? `Tất cả ${totalWords} từ của bài đã chọn` : 'Mọi từ của bài đã chọn'}>All in</Choice>
                  <Choice name="count" checked={customCount !== null} onChange={() => setCustomCount((c) => c ?? Math.min(maxCount, 16))}
                    hint={`Tự nhập, từ ${QUESTION_COUNT_MIN} đến ${totalWords > 0 ? totalWords : 'tổng số từ'}`}>Optional</Choice>
                </div>
                {customCount !== null && (
                  <div className="mt-2 flex items-center gap-2" role="group" aria-label="Số câu hỏi">
                    <button type="button" aria-label="Giảm 1 câu" disabled={customCount <= QUESTION_COUNT_MIN} onClick={() => setCustomCount((c) => clampQuestionCount((c ?? 0) - 1, maxCount))}
                      className="grid h-11 w-11 place-items-center rounded-lg border border-black/15 bg-white/50 hover:bg-white disabled:opacity-40"><Minus size={18} aria-hidden /></button>
                    <label className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-black/15 bg-white/70 px-2 py-2 text-lg font-bold">
                      <input type="number" inputMode="numeric" min={QUESTION_COUNT_MIN} max={maxCount} value={customCount}
                        onChange={(e) => setCustomCount(e.target.value === '' ? 0 : Math.min(9999, Math.round(Number(e.target.value)) || 0))}
                        onBlur={() => setCustomCount((c) => clampQuestionCount(c ?? 0, maxCount))}
                        className="w-16 bg-transparent text-center tabular-nums outline-none" aria-label="Số câu hỏi" />
                      <span className="text-sm font-semibold opacity-70">câu</span>
                    </label>
                    <button type="button" aria-label="Tăng 1 câu" disabled={customCount >= maxCount} onClick={() => setCustomCount((c) => clampQuestionCount((c ?? 0) + 1, maxCount))}
                      className="grid h-11 w-11 place-items-center rounded-lg border border-black/15 bg-white/50 hover:bg-white disabled:opacity-40"><Plus size={18} aria-hidden /></button>
                  </div>
                )}
              </section>
            )}

            <section>
              <h3 className={title}>Hiển thị</h3>
              <Segmented<'PUBLIC' | 'PRIVATE'> label="Hiển thị" value={visibility} onChange={setVisibility} options={[['PUBLIC', 'Công khai'], ['PRIVATE', 'Riêng tư (chỉ mã phòng)']] as const} />
            </section>

            {mode === 'RACING' ? (
              <section>
                <h3 className={title}>Ải</h3>
                <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3" role="group" aria-label="Ải">
                  <button type="button" aria-pressed={themeId === RANDOM_THEME} onClick={() => setThemeId(RANDOM_THEME)}
                    className={`grid min-h-[44px] place-items-center rounded-md border-2 p-1.5 text-sm font-bold sm:col-span-3 md:col-span-1 lg:col-span-3 ${themeId === RANDOM_THEME ? 'border-[#c2185b] bg-black/5' : 'border-black/10'}`}>
                    Ngẫu nhiên
                  </button>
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
              <div ref={stageList} role="radiogroup" aria-label="Sàn đấu" className="-m-1 grid max-h-[6.5rem] grid-cols-2 gap-2 overflow-y-auto overscroll-contain p-1">
                <label className="relative">
                  <input type="radio" name="theme" checked={themeId === RANDOM_THEME} onChange={() => setThemeId(RANDOM_THEME)} className="peer sr-only" />
                  <span className={`grid min-h-[56px] cursor-pointer place-items-center rounded-lg border-2 bg-[#2a2740] px-1 text-center text-xs font-bold text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#c2185b] ${themeId === RANDOM_THEME ? 'border-white outline outline-2 outline-[#c2185b]' : 'border-transparent opacity-70'}`}>
                    Ngẫu nhiên
                  </span>
                </label>
                {PVP_THEMES.map((t) => (
                  <label key={t.id} className="relative">
                    <input type="radio" name="theme" checked={themeId === t.id} onChange={() => setThemeId(t.id)} className="peer sr-only" />
                    <span style={{ background: t.css }}
                      className={`grid min-h-[56px] cursor-pointer place-items-center rounded-lg border-2 px-1 text-center text-xs font-bold text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#c2185b] ${themeId === t.id ? 'border-white outline outline-2 outline-[#c2185b]' : 'border-transparent opacity-70'}`}>
                      {t.label}
                    </span>
                  </label>
                ))}
              </div>
            </section>
            )}
          </div>
        </div>

        {error && <p role="alert" className="shrink-0 border-t border-black/10 px-5 pt-3 text-sm text-red-700">{error}</p>}
        <div className="flex shrink-0 gap-2 border-t border-black/10 px-5 py-3 md:justify-end">
          <button type="button" onClick={onClose} className="min-h-[44px] flex-1 rounded-md border text-sm font-bold md:w-32 md:flex-none">Huỷ</button>
          <button type="button" disabled={!ok || busy} onClick={() => onCreate(buildRequest())}
            className="tower-cta min-h-[44px] flex-1 rounded-md border text-sm font-bold disabled:opacity-50 md:w-44 md:flex-none">
            {room ? (busy ? 'Đang lưu…' : 'Lưu cài đặt') : busy ? 'Đang tạo…' : 'Tạo phòng'}
          </button>
        </div>
      </div>
    </div>
  );
}
