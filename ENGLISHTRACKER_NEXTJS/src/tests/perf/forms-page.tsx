'use client';
// Preview harness only: the four stars of each hero side by side; ?p=0..4 pages through the 100 heroes.
import { useEffect, useState } from 'react';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { HERO_CATALOG } from '@/lib/gacha/catalog';

const PER_PAGE = 20;
export default function Page() {
  const [p, setP] = useState(0);
  useEffect(() => { setP(Number(new URLSearchParams(window.location.search).get('p') ?? 0)); }, []);
  const heroes = HERO_CATALOG.slice(p * PER_PAGE, (p + 1) * PER_PAGE);
  return (
    <div style={{ background: '#101424', padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: 1500 }}>
      {heroes.map((h) => (
        <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#1b2340', borderRadius: 8, padding: 4, color: '#fff', font: '11px monospace' }}>
          <div style={{ width: 120 }}>{h.character}<br /><span style={{ opacity: .6 }}>{h.work}</span></div>
          {[1, 2, 3, 4].map((form) => <HeroSprite key={form} heroId={h.id} form={form} scale={2} label={`${h.id} ${form}`} />)}
        </div>
      ))}
    </div>
  );
}
