/** Expected time to read a word out loud, used when the browser never says speech has ended. */
export function speechWaitMs(text: string, rate: number): number {
  return Math.round((900 + text.length * 90) / rate);
}

/**
 * Fallback for a missing speech end event (seen on Safari): finish after the expected reading time, wait a little
 * longer while the browser still reports speaking, and never more than twice that (at least 3s).
 * Returns a cancel function.
 */
export function watchSpeechEnd(text: string, rate: number, isSpeaking: () => boolean, onDone: () => void): () => void {
  const expected = speechWaitMs(text, rate);
  const limit = Math.max(3000, expected * 2);
  let waited = expected;
  const check = () => {
    if (!isSpeaking() || waited >= limit) return onDone();
    const step = Math.min(200, limit - waited);
    waited += step;
    timer = setTimeout(check, step);
  };
  let timer = setTimeout(check, expected);
  return () => clearTimeout(timer);
}
