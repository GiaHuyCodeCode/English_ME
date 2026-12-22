export const KOKORO_RATE = 24000;

export type Kokoro = {
  /** Downloads the model on first use; onProgress reports 0..1 while downloading. */
  ready: () => Promise<void>;
  generate: (text: string, voice: string, speed: number) => Promise<Float32Array>;
  /** How many sentences are made at the same time. */
  readonly parallel: number;
  dispose: () => void;
};

type Job = { text: string; voice: string; speed: number; resolve: (pcm: Float32Array) => void; reject: (err: Error) => void };
type Slot = { worker: Worker; job: Job | null };

export function createKokoro(
  onProgress: (fraction: number) => void,
  makeWorker: () => Worker = () => new Worker('/tts/kokoro-worker.mjs', { type: 'module' }),
  cores: number = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 2 : 2,
): Kokoro {
  const parallel = cores >= 4 ? 2 : 1;
  const slots: Slot[] = [];
  const queue: Job[] = [];
  /** Stops workers that are still downloading. */
  const opening = new Set<() => void>();
  let loading: Promise<void> | null = null;
  let disposed = false;

  const pump = () => {
    for (const slot of slots) {
      if (slot.job || !queue.length) continue;
      slot.job = queue.shift() as Job;
      const { text, voice, speed } = slot.job;
      slot.worker.postMessage({ type: 'say', id: 0, text, voice, speed });
    }
  };

  const openSlot = () =>
    new Promise<void>((resolve, reject) => {
      const slot: Slot = { worker: makeWorker(), job: null };
      let isReady = false;
      const abandon = () => {
        opening.delete(abandon);
        slot.worker.terminate();
        reject(new Error('Đã dừng tạo giọng.'));
      };
      opening.add(abandon);
      const fail = (message: string) => {
        const err = new Error(message);
        if (!isReady) {
          opening.delete(abandon);
          slot.worker.terminate();
          reject(err);
          return;
        }
        const job = slot.job;
        slot.job = null;
        job?.reject(err);
        pump();
      };
      slot.worker.onmessage = ({ data }) => {
        if (data.type === 'progress') onProgress(data.total ? data.loaded / data.total : 0);
        else if (data.type === 'ready') {
          isReady = true;
          opening.delete(abandon);
          slots.push(slot);
          resolve();
          pump();
        } else if (data.type === 'clip') {
          const job = slot.job;
          slot.job = null;
          job?.resolve(data.pcm);
          pump();
        } else if (data.type === 'error') fail(data.message);
      };
      slot.worker.onerror = () => fail('Trình duyệt này không chạy được bộ tạo giọng. Hãy thử Chrome hoặc Edge bản mới.');
      slot.worker.postMessage({ type: 'load' });
    });

  const ready = () => {
    if (!loading) {
      // The second worker starts after the first, so it finds the model in the browser cache.
      loading = openSlot().then(() => {
        if (parallel > 1 && !disposed) void openSlot().catch(() => {});
      });
      loading.catch(() => {
        loading = null;
      });
    }
    return loading;
  };

  return {
    parallel,
    ready,
    generate: async (text, voice, speed) => {
      await ready();
      if (disposed) throw new Error('Đã dừng tạo giọng.');
      return new Promise((resolve, reject) => {
        queue.push({ text, voice, speed, resolve, reject });
        pump();
      });
    },
    dispose: () => {
      disposed = true;
      const err = new Error('Đã dừng tạo giọng.');
      Array.from(opening).forEach((abandon) => abandon());
      for (const slot of slots) {
        slot.worker.terminate();
        slot.job?.reject(err);
      }
      queue.splice(0).forEach((j) => j.reject(err));
      slots.length = 0;
    },
  };
}
