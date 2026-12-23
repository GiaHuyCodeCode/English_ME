// Diagnostic switches for finding what stalls a phone: `?kill=px` (or fx, vec, boss, hero, duel) turns that part of the
// battle off for this tab, `?kill=0` turns them all back on. Several can be listed: `?kill=px,fx`. Never set by the app.
let cached: Set<string> | null = null;

export function killed(part: 'px' | 'fx' | 'vec' | 'boss' | 'hero' | 'glow' | 'flip' | 'tts' | 'music' | 'sfx' | 'duel'): boolean {
  if (typeof window === 'undefined') return false;
  if (!cached) {
    let raw = new URLSearchParams(window.location.search).get('kill');
    try {
      if (raw !== null) window.sessionStorage.setItem('me_kill', raw);
      else raw = window.sessionStorage.getItem('me_kill');
    } catch {
      // storage blocked: the query alone is used
    }
    cached = new Set(raw && raw !== '0' ? raw.split(',') : []);
  }
  return cached.has(part);
}
