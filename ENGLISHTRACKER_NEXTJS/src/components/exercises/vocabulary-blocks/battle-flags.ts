// Switches read from the page URL, remembered for the tab so they survive moving between exercises.

/** `?classic=1` brings back the old boss art and attacks; `?classic=0` returns to the new ones. */
export function classicBattle(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const asked = new URLSearchParams(window.location.search).get('classic');
    if (asked === '1' || asked === '0') window.sessionStorage.setItem('battle-classic', asked);
    return window.sessionStorage.getItem('battle-classic') === '1';
  } catch {
    return false;
  }
}
