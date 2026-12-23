'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Check, Copy, LogOut } from 'lucide-react';
import { HeroPicker, heroName } from '@/components/pvp/HeroPicker';
import { PvpArena } from '@/components/pvp/PvpArena';
import { PvpResult } from '@/components/pvp/PvpResult';
import { CreateRoomSheet } from '@/components/pvp/CreateRoomSheet';
import { AuditionLobby } from '@/components/pvp/AuditionLobby';
import { AuditionResult } from '@/components/pvp/AuditionResult';
import { RaceTrack } from '@/components/pvp/RaceTrack';
import { AuditionStage } from '@/components/pvp/AuditionStage';
import { useAuditionMusic, useMusicTracks } from '@/lib/audio/useAuditionMusic';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { getGachaState, refreshGachaState, subscribeGacha, getPlayStyle } from '@/lib/gacha/store';
import { BffRequestError } from '@/lib/api-client';
import { getAssignments, getCurrentUser, hydrateFromBackend } from '@/lib/local-store';
import { pvpApi, type CreateRoomRequest } from '@/lib/pvp/api';
import { messageFor } from '@/lib/pvp/error-text';
import type { Assignment } from '@/lib/types';
import { resultHoldMs } from '@/lib/pvp/arena-props';
import { playCountdownSfx } from '@/lib/game-sfx';
import { usePvpMatch } from '@/lib/pvp/usePvpMatch';
import { pickRandomHero, RANDOM_HERO } from '@/lib/pvp/room-form';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { stageFor } from '@/lib/pvp/race-stage';
import { seedFor } from '@/lib/pvp/seed';

const LAST_HERO_KEY = 'et-pvp-hero';

export default function PvpRoomPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const gacha = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const { state, setHero, setReady, answer, leave, returnToRoom } = usePvpMatch(code);
  const [copied, setCopied] = useState(false);
  const [holdDone, setHoldDone] = useState(false);
  const [picking, setPicking] = useState(false);
  // Kept on this device, so it survives going back to the waiting room and joining another one.
  const [randomHero, setRandomHero] = useState(() => typeof window !== 'undefined' && window.localStorage.getItem(LAST_HERO_KEY) === RANDOM_HERO);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Assignment[]>([]);
  const [returning, setReturning] = useState(false);
  const [returnError, setReturnError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const me = getCurrentUser()?.studentId ?? null;
  const room = state.room;
  const mine = room?.players.find((p) => p.studentId === me) ?? null;
  const theirs = room?.players.find((p) => p.studentId !== me) ?? null;
  const cards = gacha.cards;
  // On the ranking the game just played counts, not what the host may have set up since.
  const played = state.phase === 'ended' && state.closing ? state.closing : room;
  const isAudition = played?.mode === 'AUDITION';
  const isRacing = played?.mode === 'RACING';
  const isShared = isAudition || isRacing;
  const tracks = useMusicTracks();
  const songTitle = tracks.find((t) => t.id === played?.song?.id)?.title ?? 'Nhạc mẫu';
  // The song plays on through the ranking; it only stops when the player leaves the room page.
  const inSong = isShared && (state.phase === 'question' || state.phase === 'between' || state.phase === 'ended');
  const music = useAuditionMusic(played?.song?.id, (isRacing ? state.race?.startedAt : state.audition?.songStartedAt) ?? null, inSong);

  useEffect(() => { void refreshGachaState(); }, []);

  // Preselect the hero last picked in a room, else the play-style fixed hero, else the first owned one.
  const defaultHero = useMemo(() => {
    const owned = (id: string | null | undefined) => cards.find((c) => c.heroId === id)?.heroId;
    const last = typeof window === 'undefined' ? null : window.localStorage.getItem(LAST_HERO_KEY);
    if (last === RANDOM_HERO) return pickRandomHero(cards.map((c) => c.heroId));
    return owned(last) ?? owned(getPlayStyle().fixedHeroId) ?? cards[0]?.heroId ?? null;
  }, [cards]);
  const pickHero = (heroId: string) => {
    window.localStorage.setItem(LAST_HERO_KEY, heroId);
    setRandomHero(false);
    setHero(heroId);
  };
  const drawHero = () => {
    const heroId = pickRandomHero(cards.map((c) => c.heroId), mine?.heroId ?? null);
    if (heroId) setHero(heroId);
  };
  const pickRandom = () => {
    window.localStorage.setItem(LAST_HERO_KEY, RANDOM_HERO);
    setRandomHero(true);
    drawHero();
  };
  useEffect(() => {
    if (state.connection === 'open' && mine && !mine.heroId && defaultHero) setHero(defaultHero);
  }, [state.connection, mine, defaultHero, setHero]);

  useEffect(() => {
    if (state.phase !== 'countdown') return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [state.phase]);

  // Keep the arena up briefly after the match ends so the final blow and any ultimate close-up are seen.
  useEffect(() => {
    if (state.phase !== 'ended') { setHoldDone(false); return; }
    const t = setTimeout(() => setHoldDone(true), resultHoldMs(state.lastResult));
    return () => clearTimeout(t);
  }, [state.phase, state.lastResult]);

  // The room is gone (expired, or we are not in it): go back to the lobby.
  useEffect(() => {
    if (state.error?.code === 'ROOM_NOT_FOUND' || state.connection === 'closed') {
      void pvpApi.currentRoom().then((r) => { if (!r || r.code !== code) router.replace('/student/pvp'); }).catch(() => router.replace('/student/pvp'));
    }
  }, [state.error, state.connection, code, router]);

  const exit = async () => {
    if (state.phase !== 'lobby' && state.phase !== 'ended' && !window.confirm(isRacing ? 'Rời cuộc đua bây giờ em sẽ bị loại khỏi đường đua. Em chắc chứ?' : isAudition ? 'Rời bài hát bây giờ em sẽ mất điểm còn lại. Em chắc chứ?' : 'Rời trận bây giờ sẽ tính là thua. Em chắc chứ?')) return;
    await leave();
    router.replace('/student/pvp');
  };

  const backToRoom = async () => {
    setReturning(true);
    setReturnError(null);
    try {
      await returnToRoom();
      if (randomHero) drawHero();
    } catch (e) {
      setReturnError(e instanceof BffRequestError && e.code === 'ROOM_NOT_FOUND' ? 'Phòng đã đóng. Em về sảnh để vào phòng khác nhé.' : messageFor(e));
    } finally {
      setReturning(false);
    }
  };

  const openSettings = async () => {
    setSaveError(null);
    try { await hydrateFromBackend(); } catch { /* the lessons on this device are used */ }
    setLessons(getAssignments().filter((a) => a.type === 'vocabulary'));
    setSettingsOpen(true);
  };
  const saveSettings = async (req: CreateRoomRequest) => {
    setSaving(true);
    setSaveError(null);
    try {
      await pvpApi.updateRoom(req); // the server sends the new room to everyone, this player included
      setSettingsOpen(false);
    } catch (e) {
      setSaveError(messageFor(e));
    } finally {
      setSaving(false);
    }
  };
  const inLobby = state.phase === 'idle' || state.phase === 'lobby';
  useEffect(() => { if (!inLobby) setSettingsOpen(false); }, [inLobby]);

  // While a song or race is on, the stage takes the whole width and only a thin margin is left.
  const onStage = isShared && (state.phase === 'question' || state.phase === 'between');
  // The heroes on the ranking keep dancing to the same song the match was played to.
  const resultShow = {
    heroes: state.closing?.heroes ?? {},
    seed: seedFor(room?.code ?? ''),
    bpm: played?.song?.bpm ?? 100,
    durationSec: played?.song?.durationSec ?? 90,
    muted: music.muted,
    onToggleMute: played?.song ? () => music.setMuted(!music.muted) : undefined,
  };
  const ranking = state.audition?.ranking ?? state.race?.ranking;
  const theme = PVP_THEMES.find((t) => t.id === played?.themeId) ?? PVP_THEMES[0];
  const seconds = state.countdownEndsAt ? Math.max(1, Math.ceil((state.countdownEndsAt - now) / 1000)) : 0;

  useEffect(() => {
    if (state.phase === 'countdown') playCountdownSfx(seconds === 1);
  }, [state.phase, seconds]);

  const headerEl = (
  <header className="flex items-center justify-between gap-2 text-white">
      <button type="button" onClick={exit} aria-label="Rời phòng" title="Rời phòng" className="inline-grid h-11 w-11 place-items-center rounded-md border"><LogOut size={20} aria-hidden="true" /></button>
      <button type="button" className="inline-flex min-h-[44px] items-center rounded-md border px-3 font-mono text-lg tracking-widest"
        onClick={() => { void navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
        {code}
        {copied ? <Check size={18} aria-hidden="true" className="ml-2 inline" /> : <Copy size={18} aria-hidden="true" className="ml-2 inline" />}
        <span className="sr-only">{copied ? 'Đã sao chép mã phòng' : 'Sao chép mã phòng'}</span>
      </button>
    </header>
  );

  return (
    <div className={`mx-auto grid min-h-[calc(100dvh-40px)] w-full content-start ${onStage ? 'gap-2 rounded-lg p-1.5 sm:p-2' : 'max-w-md gap-4 rounded-lg p-4 lg:max-w-[1600px] lg:gap-6 lg:rounded-2xl lg:p-8'}`} style={{ background: theme.css }}>
      {headerEl}

      {state.connection === 'closed' ? (
        <div role="alert" className="grid gap-2 rounded-md bg-red-500/20 p-3 text-center text-sm text-white">
          <p className="font-bold">Chưa vào được phòng</p>
          {state.connectionNote && <p className="text-white/80">{state.connectionNote}</p>}
          <button type="button" onClick={() => window.location.reload()} className="min-h-[44px] rounded-md border px-3 font-bold">Thử lại</button>
        </div>
      ) : state.connection !== 'open' && (
        <p role="status" className="text-center text-sm text-white/80">Đang kết nối…{state.connectionNote ? ` ${state.connectionNote}` : ''}</p>
      )}
      {state.error && <p role="alert" className="rounded-md bg-red-500/20 p-2 text-sm text-white">{state.error.message}</p>}

      {state.phase === 'countdown' && <p role="status" className="py-10 text-center text-7xl font-black text-white">{seconds}</p>}

      {(state.phase === 'idle' || state.phase === 'lobby') && room && isAudition && (
        <>
          <AuditionLobby room={room} selfId={me} randomHero={randomHero} subtitle={`Bài hát: ${room.randomSong ? 'Ngẫu nhiên · ' : ''}${songTitle}`} onPickHero={() => setPicking(true)} onToggleReady={() => setReady(!mine?.ready)} onSettings={() => void openSettings()} />
          {picking && <HeroPicker cards={cards} selected={mine?.heroId ?? null} random={randomHero} onPick={pickHero} onRandom={pickRandom} onClose={() => setPicking(false)} />}
        </>
      )}

      {(state.phase === 'idle' || state.phase === 'lobby') && room && isRacing && (
        <>
          <AuditionLobby room={room} selfId={me} randomHero={randomHero} subtitle={`Ải: ${room.randomTheme ? 'Ngẫu nhiên · ' : ''}${stageFor(room?.themeId, seedFor(room?.code ?? '')).label} · mỗi từ một khúc cua, gõ đúng để drift qua`} seatCount={4} onPickHero={() => setPicking(true)} onToggleReady={() => setReady(!mine?.ready)} onSettings={() => void openSettings()} />
          {picking && <HeroPicker cards={cards} selected={mine?.heroId ?? null} random={randomHero} onPick={pickHero} onRandom={pickRandom} onClose={() => setPicking(false)} />}
        </>
      )}

      {inLobby && settingsOpen && room && isShared && room.hostId === me && (
        <CreateRoomSheet room={room} lessons={lessons} busy={saving} error={saveError} onCreate={(req) => void saveSettings(req)} onClose={() => setSettingsOpen(false)} />
      )}

      {(state.phase === 'idle' || state.phase === 'lobby') && room && !isShared && (
        <section className="mx-auto grid w-full gap-4 text-white lg:max-w-2xl">
          <div className="grid grid-cols-2 gap-3">
            {[mine, theirs].map((p, i) => (
              <div key={i} className="flex min-w-0 flex-col items-center gap-1 rounded-md border border-white/20 bg-black/30 p-3 text-center">
                <div className="flex h-[100px] w-full items-end justify-center overflow-hidden">
                  {p?.heroId ? <HeroSprite heroId={p.heroId} form={1} scale={2} label="" /> : null}
                </div>
                <p className="w-full truncate text-sm font-bold">{p ? p.name : 'Đang chờ đối thủ…'}</p>
                <p className="w-full truncate text-xs text-white/80">{p?.heroId ? heroName(p.heroId) : p ? 'Chưa chọn hero' : ''}</p>
                <p className="text-xs text-white/80">{p ? (p.ready ? 'Đã sẵn sàng' : 'Chưa sẵn sàng') : ''}</p>
                {i === 0 && (
                  <button type="button" onClick={() => setPicking(true)} className="mt-1 min-h-[44px] w-full rounded-md border border-white/40 px-2 text-sm font-bold">
                    {mine?.heroId ? `Đổi hero${randomHero ? ' (ngẫu nhiên)' : ''}` : 'Chọn hero'}
                  </button>
                )}
              </div>
            ))}
          </div>
          {picking && <HeroPicker cards={cards} selected={mine?.heroId ?? null} random={randomHero} onPick={pickHero} onRandom={pickRandom} onClose={() => setPicking(false)} />}
          <button type="button" disabled={!mine?.heroId || !theirs} onClick={() => setReady(!mine?.ready)}
            className="tower-cta min-h-[48px] rounded-md border text-base font-bold disabled:opacity-50">
            {mine?.ready ? 'Huỷ sẵn sàng' : 'Sẵn sàng'}
          </button>
        </section>
      )}

      {state.phase === 'ended' && me && ranking && (
        <AuditionResult ranking={ranking} selfId={me} showScore={Boolean(state.audition)} startedAt={state.audition?.songStartedAt ?? state.race?.startedAt ?? 0} {...resultShow}
          onLobby={() => void exit()} onRoom={() => void backToRoom()} returning={returning} error={returnError} />
      )}

      {!isShared && state.phase === 'ended' && holdDone && state.ended && me && <PvpResult ended={state.ended} selfId={me} room={room} />}

      {isAudition && (state.phase === 'question' || state.phase === 'between') && me && (
        <AuditionStage header={headerEl} view={state} selfId={me} onAnswer={answer} playClip={music.playClip} muted={music.muted} onToggleMute={() => music.setMuted(!music.muted)} />
      )}

      {isRacing && (state.phase === 'question' || state.phase === 'between') && me && <RaceTrack header={headerEl} view={state} selfId={me} onAnswer={answer} playClip={music.playClip} muted={music.muted} onToggleMute={room?.song ? () => music.setMuted(!music.muted) : undefined} />}

      {!isShared && (state.phase === 'question' || state.phase === 'between' || (state.phase === 'ended' && !holdDone)) && me && <PvpArena view={state} selfId={me} onAnswer={answer} />}
    </div>
  );
}
