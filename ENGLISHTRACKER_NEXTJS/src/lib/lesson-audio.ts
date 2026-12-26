import { IS_ENGLISH } from './language';
import type { DictationSentence } from './types';

export type Clip = { url: string; start: number; end: number; videoId?: string };
/** blocked: the browser wants a tap first. failed: the file cannot be loaded or decoded. */
export type ClipEnd = 'ended' | 'stopped' | 'blocked' | 'failed';
export type ClipEvents = { onStart?: () => void; onEnd?: (reason: ClipEnd) => void };

/** Lesson sentences arrive as an array, as JSON, or (old lessons) as JSON inside JSON or as `{ sentences: [...] }`. */
export function parseSentences(raw: unknown): DictationSentence[] {
  let value = raw;
  for (let i = 0; i < 2 && typeof value === 'string'; i++) {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) value = (value as { sentences?: unknown } | null | undefined)?.sentences;
  return Array.isArray(value) ? (value as DictationSentence[]) : [];
}

export function isStoredAudio(url?: string): boolean {
  return Boolean(url?.startsWith('/api/media/'));
}

/** The part of the lesson file that holds this sentence, or null when the device voice has to read it. */
export function sentenceClip(s?: DictationSentence): Clip | null {
  if (!s) return null;
  const start = Number(s.startTime) || 0;
  const end = Number(s.endTime);
  if (s.videoId && /^[\w-]{11}$/.test(s.videoId)) return end > start ? { url: `youtube:${s.videoId}`, start, end, videoId: s.videoId } : null;
  if (!isStoredAudio(s.audioUrl)) return null;
  // The AI voices only speak English: on another server the device voice reads instead.
  if (!IS_ENGLISH && s.voice) return null;
  return end > start ? { url: s.audioUrl as string, start, end } : null;
}

export function wholeClip(sentences: DictationSentence[]): Clip | null {
  const clips = sentences.map(sentenceClip);
  const first = clips[0];
  // In a generated file a removed or reordered sentence leaves a hole, and playing straight through would no longer match the text.
  // A video has natural pauses and overlaps between sentences, so there only the order matters.
  const continuous = clips.every((c, i) => {
    const prev = clips[i - 1];
    return c && c.url === first?.url && (!prev || (c.videoId ? c.start >= prev.start : c.start >= prev.end - 0.01 && c.start - prev.end < 1));
  });
  if (!first || !continuous) return null;
  return { url: first.url, start: first.start, end: Math.max(...clips.map((c) => (c as Clip).end)), ...(first.videoId ? { videoId: first.videoId } : {}) };
}

/** Whether the whole passage can be heard. Without AI voices the device voice reads a lesson that has no video. */
export function canPlayWhole(sentences: DictationSentence[]): boolean {
  return wholeClip(sentences) !== null || (!IS_ENGLISH && sentences.length > 0 && sentences.every((s) => !s.videoId));
}

type MediaElement = Pick<HTMLAudioElement, 'play' | 'pause' | 'src' | 'currentTime' | 'playbackRate'>;

export function createClipPlayer(env: {
  element: () => MediaElement;
  load: (url: string) => Promise<string>;
  every: (fn: () => void) => () => void;
}) {
  let turn = 0;
  let finish: ((reason: ClipEnd) => void) | null = null;

  const stop = () => {
    turn++;
    finish?.('stopped');
  };

  const play = async (clip: Clip, rate: number, events: ClipEvents = {}) => {
    stop();
    const mine = turn;
    let cancelTick: (() => void) | null = null;
    const done = (reason: ClipEnd) => {
      if (finish !== done) return;
      finish = null;
      cancelTick?.();
      env.element().pause();
      events.onEnd?.(reason);
    };
    finish = done;
    try {
      const src = await env.load(clip.url);
      if (mine !== turn) return;
      const el = env.element();
      if (el.src !== src) el.src = src;
      el.currentTime = clip.start;
      el.playbackRate = rate;
      await el.play();
      if (mine !== turn) return;
      events.onStart?.();
      cancelTick = env.every(() => {
        if (el.currentTime >= clip.end || (el as HTMLAudioElement).ended) done('ended');
      });
    } catch (err) {
      if (mine === turn) done((err as Error)?.name === 'NotAllowedError' ? 'blocked' : 'failed');
    }
  };

  return { play, stop };
}

let shared: ReturnType<typeof createClipPlayer> | null = null;

/** One player for the page. The file is downloaded once, so replays are instant and survive a lost connection. */
export function getClipPlayer() {
  if (shared) return shared;
  let el: HTMLAudioElement | null = null;
  let current: { url: string; src: Promise<string> } | null = null;
  shared = createClipPlayer({
    element: () => {
      if (!el) {
        el = new Audio();
        el.preload = 'auto';
        el.preservesPitch = true;
        (el as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
      }
      return el;
    },
    load: (url) => {
      if (current?.url === url) return current.src;
      const old = current;
      const src = fetch(url, { credentials: 'same-origin' }).then(async (res) => {
        if (!res.ok) throw new Error(`Audio ${res.status}`);
        return URL.createObjectURL(await res.blob());
      });
      const entry = { url, src };
      current = entry;
      src.catch(() => {
        if (current === entry) current = null;
      });
      void old?.src.then((s) => URL.revokeObjectURL(s)).catch(() => {});
      return src;
    },
    every: (fn) => {
      const id = setInterval(fn, 20);
      return () => clearInterval(id);
    },
  });
  return shared;
}
