'use client';

import { useState } from 'react';
import { SCHOOLS, type SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';
import { Button } from '@/components/ui/button';
import { gachaApi, type OpenResult, type ShopEntry } from '@/lib/gacha/api';
import { SCHOOL_EN } from '@/lib/gacha/facts';

interface Props {
  left: number;
  shop: readonly ShopEntry[];
  onDone: () => void;
  onResult: (result: OpenResult) => void;
}

/** The four free starter bags: the student picks a school for each, then they open one after another. */
export function StarterPicker({ left, shop, onDone, onResult }: Props) {
  const schools = shop.filter((e) => e.scopeType === 'SCHOOL');
  const [picks, setPicks] = useState<string[]>(() => Array(left).fill(''));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ready = picks.every(Boolean);
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const results = await gachaApi.starter(picks);
      if (results?.length) onResult(results[0]);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không mở được túi khởi đầu.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Túi khởi đầu" className="space-y-3 rounded-lg border-2 border-amber-400 bg-amber-50 p-4">
      <h2 className="text-base font-bold text-foreground">{left} túi khởi đầu miễn phí</h2>
      <p className="text-sm text-muted-foreground">Chọn trường phái cho từng túi. Mỗi túi cho bạn một hero mới.</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {picks.map((pick, i) => (
          <label key={i} className="flex flex-col gap-1 text-xs font-medium text-foreground">
            Túi {i + 1}
            <select value={pick} onChange={(e) => setPicks((p) => p.map((v, j) => (j === i ? e.target.value : v)))}
              className="h-10 rounded-md border border-border bg-surface px-2 text-sm">
              <option value="">Chọn trường phái…</option>
              {schools.map((s) => (
                <option key={s.scopeId} value={s.scopeId}>{SCHOOL_EN[s.scopeId as SchoolId]} · {SCHOOLS[s.scopeId as SchoolId]?.name}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button onClick={submit} disabled={!ready || busy}>Mở {left} túi</Button>
    </section>
  );
}
