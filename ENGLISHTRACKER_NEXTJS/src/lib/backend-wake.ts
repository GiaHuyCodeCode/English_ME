/**
 * The backend runs on a host that falls asleep when nobody uses it. Until it answers, anything the app asks of it
 * fails, so the app waits for it behind the loading screen instead of showing screens that cannot work.
 */
export type ProbeState = 'up' | 'waking';

/** A reply below 500 (even 401 or 404) shows a live backend; 5xx gateway answers and failed requests mean it is still starting. */
export function classifyProbe(result: { status?: number; error?: unknown }): ProbeState {
  if (result.error !== undefined || result.status === undefined) return 'waking';
  return result.status >= 500 ? 'waking' : 'up';
}

/** One real request through the app's own proxy, the same path every screen uses. */
export async function probeBackend(): Promise<ProbeState> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(58_000) });
    return classifyProbe({ status: res.status });
  } catch (error) {
    return classifyProbe({ error });
  }
}

export interface WaitOptions {
  probe?: () => Promise<ProbeState>;
  sleep?: (ms: number) => Promise<void>;
  delayMs?: number;
  isCancelled?: () => boolean;
  isOffline?: () => boolean;
}

/** Probes until the backend answers. Resolves 'offline' without probing when the device has no network. */
export async function waitForBackend(opts: WaitOptions = {}): Promise<'up' | 'cancelled' | 'offline'> {
  const probe = opts.probe ?? probeBackend;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const offline = opts.isOffline ?? (() => typeof navigator !== 'undefined' && navigator.onLine === false);
  if (offline()) return 'offline';
  for (;;) {
    const state = await probe();
    if (opts.isCancelled?.()) return 'cancelled';
    if (state === 'up') return 'up';
    await sleep(opts.delayMs ?? 2000);
    if (opts.isCancelled?.()) return 'cancelled';
  }
}
