'use client';
// Perf harness only: perf.sh copies this to src/app/zz-arena-preview/page.tsx in a throwaway build.
import { useEffect, useState } from 'react';
import VocabularyScene from '@/components/exercises/vocabulary-blocks/VocabularyScene';
import { buildHeroSkillSpec } from '@/components/exercises/vocabulary-blocks/combat-engine';

const SEALS = ['broken', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending'] as const;

export default function Page() {
  const [shot, setShot] = useState<Record<string, unknown> & { n: number }>({ n: 0 });
  useEffect(() => {
    (window as unknown as { __play: unknown }).__play = (s: Record<string, unknown>) => setShot((c) => ({ ...s, n: c.n + 1 }));
  }, []);
  const hero = (shot.hero as string | undefined) ?? 'thunder_ronin';
  const kind = shot.kind as string | undefined;
  const boss = (shot.boss as string | undefined) ?? 'spectral_lich';
  const spec = kind === 'combo' || kind === 'ulti'
    ? buildHeroSkillSpec({ form: 3, skillId: 'slash', streak: 6, warriorId: hero as never, isStageClear: kind === 'ulti', seed: 7 })
    : undefined;
  return (
    <div className="tower-learning" data-portal="student" style={{ padding: 8, background: '#101424', width: '100%' }}>
      <VocabularyScene eventKey={'p' + shot.n} completed={shot.hurt ? 2 : 1} total={9} streak={6} hearts={4}
        phase={spec ? 'first-correct' : kind?.startsWith('boss') ? 'wrong' : 'typing'}
        rage={kind === 'bossUlt' ? 3 : 1} rageUltimate={kind === 'bossUlt'} isStageClear={kind === 'ulti'}
        seals={SEALS.map((s, i) => (shot.hurt && i === 1 ? 'broken' : s))} studentName="An" warriorId={hero as never} heroSkillSpec={spec}
        bossOrder={[boss as never]}>
        <input aria-label="answer" style={{ width: '100%', minHeight: 44 }} placeholder="Gõ từ..." />
      </VocabularyScene>
    </div>
  );
}
