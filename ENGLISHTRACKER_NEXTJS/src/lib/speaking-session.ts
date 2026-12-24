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
