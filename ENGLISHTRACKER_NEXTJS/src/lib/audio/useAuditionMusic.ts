'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { speakClip } from '@/lib/pvp/speak-clip';
import { createMusicDirector, playVoiceClip, type MusicDirector } from './music-duck';
import { SharedClip, armMusicUnlock, musicElement, startSong, volumeTarget } from './music-player';
import { parseMusicManifest, withDemoTrack, type MusicTrack } from './music-manifest';

/** Loads the song list: everything in public/music/manifest.json plus the silent demo track. */
export function useMusicTracks(): MusicTrack[] {
  const [tracks, setTracks] = useState<MusicTrack[]>(() => withDemoTrack([]));
  useEffect(() => {
    let alive = true;
    fetch('/music/manifest.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => { if (alive) setTracks(withDemoTrack(parseMusicManifest(raw))); })
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);
  return tracks;
}

/**
 * Plays the room's song from `startedAt` (a Date.now() moment) and quietens it while a spoken clip plays.
 * A song with no audio file (the demo track, or a missing file) simply stays silent.
 */
export function useAuditionMusic(songId: string | undefined, startedAt: number | null, active: boolean) {
  const tracks = useMusicTracks();
  const director = useRef<MusicDirector | null>(null);
  const [muted, setMutedState] = useState(false);
  const mutedRef = useRef(false);

  useEffect(() => { armMusicUnlock(); }, []);

  useEffect(() => {
    const track = tracks.find((t) => t.id === songId);
    if (!active || startedAt === null || !track || !track.url) return;
    const audio = musicElement();
    if (!audio) return;
    audio.muted = false;
    const d = createMusicDirector(volumeTarget(audio), { base: 0.55, ducked: 0 });
    d.setMuted(mutedRef.current);
    director.current = d;
    // The song was due to start at `startedAt`; join it where it is now.
    void startSong(audio, track.url, startedAt);
    let last = performance.now();
    const timer = setInterval(() => {
      const t = performance.now();
      d.tick(t - last);
      last = t;
    }, 50);
    return () => {
      clearInterval(timer);
      audio.pause();
      audio.loop = false;
      director.current = null;
    };
  }, [tracks, songId, startedAt, active]);

  const playClip = useCallback((url: string, id: string) => {
    const d = director.current;
    d?.beginVoice(id);
    if (speakClip(url, () => d?.endVoice(id))) return;
    d?.endVoice(id);
    if (d) void playVoiceClip(d, id, url, SharedClip as unknown as new (u: string) => HTMLAudioElement);
    else void SharedClip(url).play().catch(() => undefined);
  }, []);

  const setMuted = useCallback((m: boolean) => {
    mutedRef.current = m;
    setMutedState(m);
    director.current?.setMuted(m);
  }, []);

  return { playClip, muted, setMuted };
}
