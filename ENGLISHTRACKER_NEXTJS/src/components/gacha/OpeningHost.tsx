'use client';

import type { BagKind, OpenResult } from '@/lib/gacha/api';
import type { FactMode } from '@/lib/gacha/facts';
import { heroEntry } from './HeroCard';
import { OpeningStage } from './opening/OpeningStage';

/** Plays the opening scene for a hero that just came out of a bag. The scene has no skip: it ends on its own. */
export function OpeningHost({ result, factMode, pityBefore, bagKind, onDone }: { result: OpenResult | null; factMode: FactMode; pityBefore?: number; bagKind?: BagKind; onDone: () => void }) {
  if (!result || !heroEntry(result.heroId)) return null;
  return <OpeningStage key={result.openingId} result={result} factMode={factMode} pityBefore={pityBefore} bagKind={bagKind} onDone={onDone} />;
}
