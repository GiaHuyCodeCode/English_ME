// A boss's intro plays the first time it appears each day, then gets out of the way. Any storage trouble reads as
// "already seen": a blocked localStorage must never put the intro (or an error) in front of the lesson.
const KEY = 'me_boss_intro_seen';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

const defaultStore = (): Store | null => {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
};

function read(store: Store): Record<string, string> | null {
  try {
    const raw = store.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, string>) : null;
  } catch {
    return null;
  }
}

export function shouldPlayBossIntro(bossId: string, today: string, store: Store | null = defaultStore()): boolean {
  if (!store) return false;
  const seen = read(store);
  return seen !== null && seen[bossId] !== today;
}

export function markBossIntro(bossId: string, today: string, store: Store | null = defaultStore()): void {
  if (!store) return;
  try {
    store.setItem(KEY, JSON.stringify({ ...(read(store) ?? {}), [bossId]: today }));
  } catch {
    /* blocked or full: the intro may repeat, nothing else */
  }
}
