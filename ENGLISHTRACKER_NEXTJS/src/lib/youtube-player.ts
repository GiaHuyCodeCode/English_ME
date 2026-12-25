import type { Clip, ClipEnd, ClipEvents } from './lesson-audio';

/** The few IFrame Player methods we use, so the logic can be tested with a stand-in. */
export type YtLike = {
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  setPlaybackRate: (rate: number) => void;
  getAvailablePlaybackRates: () => number[];
};

export const YT_PLAYING = 1;
export const YT_ENDED = 0;

export type YtController = {
  play: (clip: Clip, rate: number, events?: ClipEvents) => void;
  stop: () => void;
  /** The video cannot be played (removed, private, embedding off). */
  fail: () => void;
};

/** The player offers fixed speeds; use the closest one. */
export function nearestRate(rates: number[], wanted: number): number {
  return rates.length ? rates.reduce((best, r) => (Math.abs(r - wanted) < Math.abs(best - wanted) ? r : best)) : 1;
}

/**
 * Plays a part of the video and stops at its end. If the browser does not start the video within `startWaitMs`
 * (iPhones want a tap), it reports `blocked` so the learner can press play, instead of reading the text aloud.
 */
export function createYoutubeController(
  player: YtLike,
  env: { every: (fn: () => void) => () => void; later: (fn: () => void, ms: number) => () => void; startWaitMs?: number },
): YtController {
  let finish: ((reason: ClipEnd) => void) | null = null;
  let broken = false;

  const stop = () => {
    if (finish) return finish('stopped');
    // No clip of ours is running, but the learner may have pressed play on the video.
    try {
      player.pauseVideo();
    } catch {
      /* player already gone */
    }
  };

  const play = (clip: Clip, rate: number, events: ClipEvents = {}) => {
    finish?.('stopped');
    if (broken) return void events.onEnd?.('failed');
    let cancelTick: (() => void) | null = null;
    let cancelWait: (() => void) | null = null;
    let started = false;
    const done = (reason: ClipEnd) => {
      if (finish !== done) return;
      finish = null;
      cancelTick?.();
      cancelWait?.();
      try {
        player.pauseVideo();
      } catch {
        /* player already gone */
      }
      events.onEnd?.(reason);
    };
    finish = done;
    try {
      player.setPlaybackRate(nearestRate(player.getAvailablePlaybackRates(), rate));
      player.seekTo(clip.start, true);
      player.playVideo();
    } catch {
      return done('failed');
    }
    cancelWait = env.later(() => {
      if (!started) done('blocked');
    }, env.startWaitMs ?? 2500);
    cancelTick = env.every(() => {
      let time: number;
      let state: number;
      try {
        time = player.getCurrentTime();
        state = player.getPlayerState();
      } catch {
        return done('failed');
      }
      if (!started && state === YT_PLAYING && time >= clip.start - 0.5) {
        started = true;
        events.onStart?.();
      }
      if (started && (time >= clip.end || state === YT_ENDED)) done('ended');
    });
  };

  return {
    play,
    stop,
    fail: () => {
      broken = true;
      finish?.('failed');
    },
  };
}

let current: YtController | 'loading' | null = null;
let waiting: ((c: YtController | null) => void)[] = [];

/** The embed on the page registers itself here: 'loading' until its player is ready, null when there is none. */
export function setYoutubeController(c: YtController | 'loading' | null) {
  current = c;
  if (c === 'loading') return;
  waiting.forEach((done) => done(c));
  waiting = [];
}
export const getYoutubeController = () => (current === 'loading' ? null : current);

/** Waits up to `ms` for a player that is still loading; null means the device voice has to read. */
export function youtubeReady(ms = 3000): Promise<YtController | null> {
  if (current !== 'loading') return Promise.resolve(current);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    waiting.push((c) => {
      clearTimeout(timer);
      resolve(c);
    });
  });
}

type YtGlobal = { Player: new (el: HTMLElement, opts: unknown) => YtLike & { destroy: () => void } };
let apiPromise: Promise<YtGlobal> | null = null;

export function loadYoutubeApi(): Promise<YtGlobal> {
  const w = window as unknown as { YT?: YtGlobal & { loaded?: number }; onYouTubeIframeAPIReady?: () => void };
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<YtGlobal>((resolve, reject) => {
    const previous = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(w.YT as YtGlobal);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = () => {
      apiPromise = null;
      reject(new Error('YouTube API'));
    };
    document.head.appendChild(tag);
  });
  return apiPromise;
}
