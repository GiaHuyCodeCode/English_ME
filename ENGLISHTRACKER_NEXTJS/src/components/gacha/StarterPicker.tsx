'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { gachaApi, type OpenResult } from '@/lib/gacha/api';
import { BagArt } from './BagArt';

interface Props {
  left: number;
  onDone: () => void;
  onResult: (result: OpenResult) => void;
}

/** The free starter bags: no choices to make, they open one after another. */
export function StarterPicker({ left, onDone, onResult }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const results = await gachaApi.starter();
      if (results?.length) onResult(results[0]);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không mở được túi khởi đầu.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Túi khởi đầu" className="flex flex-col gap-4 rounded-lg border border-amber-400 bg-amber-50 p-4 sm:flex-row sm:items-center">
      <div className="flex shrink-0 -space-x-3" aria-hidden="true">
        {Array.from({ length: left }, (_, i) => (
          <BagArt key={i} kind="THUONG" className="h-16 w-14 rounded-sm" />
        ))}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <h2 className="text-base font-bold text-foreground">{left} túi khởi đầu miễn phí</h2>
        <p className="text-sm text-muted-foreground">Mỗi túi cho bạn một hero mới, không trùng nhau.</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
      <Button onClick={submit} disabled={busy}>Mở {left} túi</Button>
    </section>
  );
}
