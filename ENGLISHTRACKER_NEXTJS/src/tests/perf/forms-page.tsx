'use client';
// Preview harness only: the four stars of each pilot hero side by side.
import { HeroSprite } from '@/components/gacha/HeroSprite';

const HEROES = ['rubber_captain', 'solo_monarch', 'nine_tails'];
export default function Page() {
  return (
    <div style={{ background: '#101424', padding: 16, display: 'grid', gap: 12 }}>
      {HEROES.map((id) => (
        <div key={id} style={{ display: 'flex', gap: 12 }}>
          {[1, 2, 3, 4].map((form) => (
            <div key={form} style={{ background: '#1b2340', padding: 8, borderRadius: 8, color: '#fff', font: '12px monospace', textAlign: 'center' }}>
              <HeroSprite heroId={id} form={form} scale={4} label={`${id} ${form}`} />
              <div>★{form}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
