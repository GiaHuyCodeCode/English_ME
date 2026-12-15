/** Rollout switches. NEXT_PUBLIC_GACHA_ENABLED=false hides Túi Mê without a deploy of code. */
export function gachaEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_GACHA_ENABLED): boolean {
  return !(flag === 'false' || flag === '0');
}

export const LEGACY_DECK_KEYS = ['et-recent-warriors', 'et-recent-legendary-warriors'] as const;

/** The chest replaced the old per-browser deck, so its leftovers are dropped. */
export function clearLegacyDeck(storage: Pick<Storage, 'removeItem'> | null | undefined): void {
  if (!storage) return;
  for (const k of LEGACY_DECK_KEYS) {
    try { storage.removeItem(k); } catch { /* storage blocked */ }
  }
}
