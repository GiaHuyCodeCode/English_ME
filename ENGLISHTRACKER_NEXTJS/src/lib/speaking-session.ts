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
    void recorder?.stop();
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
      if (mine !== turn) return;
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
