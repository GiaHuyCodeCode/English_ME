'use client';

import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { is3DHeroId } from '@/lib/hero-3d/registry';
import { useAuditionMusic } from '@/lib/audio/useAuditionMusic';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { getGachaState, getPlayStyle } from '@/lib/gacha/store';
import { initialPvpState, pvpReducer } from '@/lib/pvp/reducer';
import type { ServerMessage } from '@/lib/pvp/protocol';
import { seedFor } from '@/lib/pvp/seed';
import { createSoloGame, SOLO_ID, type SoloMode } from '@/lib/pvp/solo';
import { SOLO_SONG } from '@/lib/pvp/solo-assets';
import type { VocabCard } from '@/lib/types';
import { AuditionResult } from './AuditionResult';
import { AuditionStage } from './AuditionStage';
import { RaceTrack } from './RaceTrack';

const DEFAULT_HERO = 'azure_blade';

/** The hero last used in a room, else the fixed or first owned one, else a default: offline there may be no card data. */
function soloHero(): string {
  let last: string | null = null;
  try {
    last = window.localStorage.getItem('et-pvp-hero');
  } catch {
    // storage blocked
  }
  return [last, getPlayStyle().fixedHeroId, getGachaState().cards[0]?.heroId].find((id) => is3DHeroId(id)) ?? DEFAULT_HERO;
}

interface Props {
  mode: SoloMode;
  cards: VocabCard[];
  studentName: string;
  onExit: () => void;
}

/** A vocabulary lesson played as a dance or a race with no network. Nothing is saved. */
export function OfflineGame(props: Props) {
  // Each run is a fresh mount: the words of the next one are the ones missed in this one.
  const [run, setRun] = useState({ n: 0, cards: props.cards });
  return <Run key={run.n} {...props} cards={run.cards} onReplay={(cards) => setRun((r) => ({ n: r.n + 1, cards }))} />;
}

function Run({ mode, cards, studentName, onExit, onReplay }: Props & { onReplay: (cards: VocabCard[]) => void }) {
  const [view, dispatch] = useReducer(pvpReducer, initialPvpState);
  const game = useRef<ReturnType<typeof createSoloGame> | null>(null);
  const [hero] = useState(soloHero);
  // The cards of this run stay the same even if the lesson is reloaded underneath.
  const [deck] = useState(cards);

  useEffect(() => {
    dispatch({ type: 'reset' });
    const g = createSoloGame({
      mode, cards: deck, heroId: hero, name: studentName || 'Em',
      songId: SOLO_SONG.id, bpm: SOLO_SONG.bpm, durationSec: SOLO_SONG.durationSec,
      emit: (msg: ServerMessage) => dispatch({ type: 'server', msg, now: Date.now() }),
      now: () => Date.now(),
      schedule: (fn, ms) => { const t = setTimeout(fn, ms); return () => clearTimeout(t); },
      rng: Math.random,
    });
    game.current = g;
    g.start();
    return () => g.stop();
  }, [mode, deck, hero, studentName]);

  const startedAt = (mode === 'RACING' ? view.race?.startedAt : view.audition?.songStartedAt) ?? null;
  const { playClip, muted, setMuted } = useAuditionMusic(SOLO_SONG.id, startedAt, startedAt !== null);
  const answer = useCallback((text: string) => game.current?.answer(text), []);
  const toggleMute = () => setMuted(!muted);
  const online = useOnlineStatus();

  const header = (
    // The offline banner is fixed over the top of the screen: the button sits below it.
    <button type="button" onClick={onExit} className={`${online ? '' : 'mt-6 '}inline-flex min-h-11 items-center gap-2 rounded-md border border-white/40 bg-black/40 px-3 text-sm font-bold text-white`}>
      <ArrowLeft size={16} aria-hidden="true" /> Thoát
    </button>
  );

  const ranking = mode === 'RACING' ? view.race?.ranking : view.audition?.ranking;
  if (view.phase === 'ended' && ranking) {
    const missed = game.current?.missed() ?? [];
    return (
      <div className="mx-auto max-w-2xl">
        <AuditionResult
          ranking={ranking} selfId={SOLO_ID} showScore={mode === 'AUDITION'} muted={muted} onToggleMute={toggleMute}
          heroes={Object.fromEntries((view.room?.players ?? []).map((p) => [p.studentId, p.heroId]))}
          startedAt={startedAt ?? 0} bpm={SOLO_SONG.bpm} durationSec={SOLO_SONG.durationSec} seed={seedFor(view.room?.code ?? '')}
          returning={false}
          roomLabel={missed.length ? `Luyện lại ${missed.length} từ sai` : 'Chơi lại'}
          lobbyLabel="Về bài học"
          onRoom={() => onReplay(missed.length ? missed : cards)}
          onLobby={onExit}
          note={(
            <div className="rounded-md bg-white/10 p-3 text-sm">
              {missed.length > 0 && <ul aria-label="Từ sai" className="mb-2">{missed.map((c) => <li key={c.id}><b>{c.word}</b> · {c.meaning}</li>)}</ul>}
              <p className="opacity-80">Đang offline, kết quả không được lưu.</p>
            </div>
          )}
        />
      </div>
    );
  }

  if (mode === 'RACING' && view.race) {
    return <RaceTrack header={header} view={view} selfId={SOLO_ID} onAnswer={answer} playClip={playClip} muted={muted} onToggleMute={toggleMute} />;
  }
  if (mode === 'AUDITION' && view.audition) {
    return <AuditionStage header={header} view={view} selfId={SOLO_ID} onAnswer={answer} playClip={playClip} muted={muted} onToggleMute={toggleMute} />;
  }
  return (
    <div className="space-y-3 py-10 text-center">
      <p role="status" className="text-lg font-bold">Chuẩn bị…</p>
      {header}
    </div>
  );
}
