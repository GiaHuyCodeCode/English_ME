'use client';

import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { OpenResult } from '@/lib/gacha/api';
import type { FactMode } from '@/lib/gacha/facts';
import { HeroCard, heroEntry } from './HeroCard';

/** Shows the hero that came out of a bag. The cinematic opening scene replaces this body (Tasks 20 to 22). */
export function OpeningHost({ result, factMode, onDone }: { result: OpenResult | null; factMode: FactMode; onDone: () => void }) {
  const hero = result ? heroEntry(result.heroId) : undefined;
  return (
    <Dialog open={Boolean(result && hero)} onClose={onDone} title={result?.isNew ? 'Hero mới!' : 'Thẻ trùng: +60 MP'}
      footer={<Button onClick={onDone}>Tuyệt!</Button>}>
      {result && hero && (
        <HeroCard card={{ heroId: result.heroId, star: result.starAfter, mp: 0 }} factMode={factMode} />
      )}
    </Dialog>
  );
}
