'use client';

import type { BagKind, OpenResult } from '@/lib/gacha/api';
import type { FactMode } from '@/lib/gacha/facts';
import { heroEntry } from './HeroCard';
import { OpeningStage } from './opening/OpeningStage';

/** Plays the opening scene for a hero that just came out of a bag. It ends on its own, or the student can skip straight to the stage. */
export function OpeningHost({ result, factMode, pityBefore, bagKind, onDone, queueLeft, autoSkip, onSkipAll, ownedIds }: { result: OpenResult | null; factMode: FactMode; pityBefore?: number; bagKind?: BagKind; onDone: () => void; queueLeft?: number; autoSkip?: boolean; onSkipAll?: () => void; ownedIds?: ReadonlySet<string> }) {
  if (!result || !heroEntry(result.heroId)) return null;
  return <OpeningStage key={result.openingId} result={result} factMode={factMode} pityBefore={pityBefore} bagKind={bagKind} onDone={onDone} queueLeft={queueLeft} autoSkip={autoSkip} onSkipAll={onSkipAll} ownedIds={ownedIds} />;
}
