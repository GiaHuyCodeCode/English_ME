/**
 * Idempotency keys for one screen. Sending the same answers again keeps the key, so a lost reply does not count as another
 * attempt. Changed answers need a new key, because the server answers a known key with the submission it already has.
 */
export function createSubmitKey(newKey: () => string) {
  let last: { content: string; key: string } | null = null;
  return {
    keyFor: (answers: unknown): string => {
      const content = JSON.stringify(answers);
      if (last?.content !== content) last = { content, key: newKey() };
      return last.key;
    },
    /** After a save, or when the learner starts again. */
    reset: () => {
      last = null;
    },
  };
}
