/** Opens the microphone. A stream that arrives after `close` (the learner left, or stopped before allowing it) is released at once. */
export function createMic(request: () => Promise<MediaStream>) {
  let turn = 0;
  let stream: MediaStream | null = null;
  const release = (s: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());
  const close = () => {
    turn++;
    release(stream);
    stream = null;
  };
  const open = async (): Promise<MediaStream | null> => {
    close();
    const mine = turn;
    const opened = await request();
    if (mine !== turn) {
      release(opened);
      return null;
    }
    stream = opened;
    return opened;
  };
  return { open, close };
}

export type Tries<T> = { best: T; last: T; count: number };

/** The best try counts; the last one is what the learner sees. */
export function addTry<T extends { accuracy: number }>(tries: Tries<T> | undefined, last: T): Tries<T> {
  if (!tries) return { best: last, last, count: 1 };
  return { best: last.accuracy > tries.best.accuracy ? last : tries.best, last, count: tries.count + 1 };
}

/** What a key does on the speaking screen. The sample must stay silent while the microphone is open. */
export function speakingKey(
  key: string,
  { recording, repeat, tag = '' }: { recording: boolean; repeat?: boolean; tag?: string },
): 'sample' | 'record' | 'next' | 'prev' | null {
  const field = ['INPUT', 'SELECT', 'TEXTAREA', 'AUDIO'].includes(tag);
  const pressable = field || tag === 'BUTTON' || tag === 'A';
  if (key === ' ') return pressable || repeat ? null : 'record';
  if (recording) return null;
  if (key === 'Control') return repeat ? null : 'sample';
  if (key === 'Enter') return pressable ? null : 'next';
  if (key === 'ArrowRight') return field ? null : 'next';
  if (key === 'ArrowLeft') return field ? null : 'prev';
  return null;
}

export type VoiceRecorder = { stop: () => Promise<string | undefined> };

/** One spoken try: speech recognition and the voice recorder run together, and the microphone is always let go at the end. */
export function createRecording(env: {
  mic: ReturnType<typeof createMic>;
  listen: (onHeard: (transcript: string) => void, maxMs: number) => void;
  stopListening: () => void;
  /** null when this browser cannot record; the words still count. */
  record: (stream: MediaStream) => VoiceRecorder | null;
  later: (fn: () => void, ms: number) => () => void;
  onActive: (active: boolean) => void;
  onStream: (stream: MediaStream | null) => void;
  /** Frees a recording nobody will hear. */
  drop: (audioUrl: string) => void;
}) {
  let turn = 0;
  let active = false;
  let recorder: VoiceRecorder | null = null;
  let cancelTimer: (() => void) | null = null;

  const end = () => {
    cancelTimer?.();
    cancelTimer = null;
    active = false;
    env.onActive(false);
    env.onStream(null);
  };
  const cancel = () => {
    turn++;
    if (active) env.stopListening();
    end();
    void recorder?.stop().then((url) => url && env.drop(url));
    recorder = null;
    env.mic.close();
  };
  const stop = () => {
    if (!active) return;
    env.stopListening();
    end();
    if (!recorder) env.mic.close(); // the permission question may still be open
  };
  const start = async (seconds: number, onDone: (transcript: string, audioUrl?: string) => void) => {
    cancel();
    const mine = turn;
    active = true;
    env.onActive(true);
    env.listen(async (transcript) => {
      if (mine !== turn) return;
      end();
      const voice = recorder;
      recorder = null;
      const audioUrl = await voice?.stop();
      if (mine !== turn) return audioUrl && env.drop(audioUrl);
      env.mic.close();
      onDone(transcript, audioUrl);
    }, (seconds + 3) * 1000);
    if (!active) return; // recognition could not start
    cancelTimer = env.later(stop, seconds * 1000);
    try {
      const stream = await env.mic.open();
      if (!stream) return;
      env.onStream(stream);
      recorder = env.record(stream);
    } catch (err) {
      console.warn('[Speaking] no recording, words only:', err);
    }
  };

  return { start, stop, cancel, isActive: () => active };
}

/** The part of the browser's SpeechRecognition that is used here. */
export type Recognizer = {
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type Later = (fn: () => void, ms: number) => () => void;

/** Joins pieces of one answer. Some phones send the sentence again each time it grows; only its longest form stays. */
export function joinHeard(pieces: string[]): string {
  const kept: string[] = [];
  for (const piece of pieces.map((p) => p.trim()).filter(Boolean)) {
    const last = kept[kept.length - 1];
    if (last && `${piece.toLowerCase()} `.startsWith(`${last.toLowerCase()} `)) kept.pop();
    kept.push(piece);
  }
  return kept.join(' ');
}

const NEVER_LISTENS = ['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'];

/** Listens to a long answer. The browser stops itself after a silence, so it is started again and the pieces are joined. */
export function listenLong(make: () => Recognizer, later: Later) {
  const pieces: string[] = [];
  let current: Recognizer | null = null;
  let heard: string[] = [];
  let done: ((text: string) => void) | null = null;
  let over = false;
  let cancelTimer: (() => void) | null = null;

  const keep = () => {
    pieces.push(...heard);
    heard = [];
  };
  const detach = () => {
    if (current) current.onresult = current.onerror = current.onend = null;
    current = null;
  };
  const listen = () => {
    let wait = 150; // starting again at once fails on some phones
    let refused = false;
    const recognizer = make();
    current = recognizer;
    recognizer.onresult = (event) => {
      heard = Array.from(event.results, (r) => r[0]?.transcript ?? '');
    };
    recognizer.onerror = (event) => {
      refused = NEVER_LISTENS.includes(event.error);
      if (event.error === 'network') wait = 2000;
    };
    recognizer.onend = () => {
      keep();
      detach();
      if (over) done?.(joinHeard(pieces));
      else if (!refused) cancelTimer = later(listen, wait);
    };
    try {
      recognizer.start();
    } catch {
      detach();
    }
  };
  listen();

  return {
    /** The words heard. A browser that never says it ended is not waited for. */
    finish: () =>
      new Promise<string>((resolve) => {
        over = true;
        cancelTimer?.();
        if (!current) return resolve(joinHeard(pieces));
        done = (text) => {
          cancelTimer?.();
          resolve(text);
        };
        cancelTimer = later(() => {
          const frozen = current;
          keep();
          detach();
          frozen?.abort();
          resolve(joinHeard(pieces));
        }, 1500);
        current.stop();
      }),
    cancel: () => {
      over = true;
      cancelTimer?.();
      const left = current;
      detach();
      left?.abort();
    },
  };
}

export type Talk = { transcript: string; audioUrl?: string; seconds: number };

/** One long spoken answer. Its time starts when the microphone opens, and counts even if nothing is recognised or recorded. */
export function createTalk(env: {
  mic: ReturnType<typeof createMic>;
  /** null when this browser cannot recognise speech. */
  listen: () => ReturnType<typeof listenLong> | null;
  record: (stream: MediaStream) => VoiceRecorder | null;
  later: Later;
  now: () => number;
  /** The open microphone, or null once the learner stops. */
  onStream: (stream: MediaStream | null) => void;
  /** Frees a recording nobody will hear. */
  drop: (audioUrl: string) => void;
}) {
  let turn = 0;
  let stopNow: (() => void) | null = null;
  let cancelNow: (() => void) | null = null;

  const cancel = () => {
    turn++;
    cancelNow?.();
    cancelNow = stopNow = null;
    env.mic.close();
  };

  /** False when the learner left before the microphone opened. Rejects when the microphone is refused. */
  const start = async (maxSeconds: number, onDone: (talk: Talk) => void): Promise<boolean> => {
    cancel();
    const mine = turn;
    const stream = await env.mic.open();
    if (!stream || mine !== turn) return false;
    const recorder = env.record(stream);
    const listener = env.listen();
    const from = env.now();
    env.onStream(stream);

    const end = () => {
      cancelTimer();
      stopNow = null;
      env.onStream(null);
      return recorder?.stop();
    };
    stopNow = () => {
      const seconds = Math.min(maxSeconds, Math.max(1, Math.round((env.now() - from) / 1000)));
      const voice = end();
      const text = listener?.finish();
      cancelNow = () => {
        listener?.cancel();
        void voice?.then((url) => url && env.drop(url));
      };
      void (async () => {
        const audioUrl = await voice;
        if (mine !== turn) return;
        env.mic.close();
        const transcript = (await text) ?? '';
        if (mine !== turn) return;
        cancelNow = null;
        onDone({ transcript, audioUrl, seconds });
      })();
    };
    cancelNow = () => {
      listener?.cancel();
      void end()?.then((url) => url && env.drop(url));
    };
    const cancelTimer = env.later(() => stopNow?.(), maxSeconds * 1000);
    return true;
  };

  return { start, stop: () => stopNow?.(), cancel };
}
