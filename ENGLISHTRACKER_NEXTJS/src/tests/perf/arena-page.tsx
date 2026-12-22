'use client';
// Perf harness only: perf.sh copies this to src/app/zz-arena-preview/page.tsx in a throwaway build.
import { useEffect, useState } from 'react';
import VocabularyScene from '@/components/exercises/vocabulary-blocks/VocabularyScene';
import { buildHeroSkillSpec } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { prepareCutawayArt } from '@/components/exercises/vocabulary-blocks/cutaway-art';
import type { CinematicScript } from '@/components/exercises/vocabulary-blocks/cinematic-director';

// A hand-made script so the renderer can be seen before the per-hero builders exist.
const TEST_SCRIPT: CinematicScript = {
  id: 'harness', skippable: true,
  shots: [
    { kind: 'cutaway', ms: 350, costMs: 0, layers: [{ type: 'sunwheel', spin: 0.15, color: '#38bdf8' }, { type: 'prop', weapon: 'nodachi' }] },
    { kind: 'cutaway', ms: 450, costMs: 0, layers: [{ type: 'sunwheel', spin: 0.15, color: '#38bdf8' }, { type: 'hero', scale: 3, eyes: 'closed' }] },
    { kind: 'cutaway', ms: 600, costMs: 0, layers: [{ type: 'sunwheel', spin: 0.3, color: '#fde047' }, { type: 'hero', scale: 3, eyes: 'glow' }, { type: 'marquee', text: 'TEST' }], particles: { fx: 'sparkArc', count: 12 } },
    { kind: 'transition', ms: 250, costMs: 0, enter: 'whiteout', exit: 'whiteout' },
  ],
};

const SEALS = ['broken', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending'] as const;

export default function Page() {
  const [shot, setShot] = useState<Record<string, unknown> & { n: number }>({ n: 0 });
  useEffect(() => {
    (window as unknown as { __play: unknown }).__play = (s: Record<string, unknown>) => setShot((c) => ({ ...s, n: c.n + 1 }));
  }, []);
  const hero = (shot.hero as string | undefined) ?? 'thunder_ronin';
  // evolve: [from, to] plays that star's transformation (the form prop changes after a beat). form: a fixed star.
  const evolve = shot.evolve as [number, number] | undefined;
  const [evoTo, setEvoTo] = useState(false);
  useEffect(() => {
    setEvoTo(false);
    if (!evolve) return;
    const t = setTimeout(() => setEvoTo(true), 400);
    return () => clearTimeout(t);
  }, [shot.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const form = (evolve ? (evoTo ? evolve[1] : evolve[0]) : (shot.form as number | undefined) ?? 3) as 0 | 1 | 2 | 3 | 4;
  const kind = shot.kind as string | undefined;
  const boss = (shot.boss as string | undefined) ?? 'spectral_lich';
  const spec = kind === 'combo' || kind === 'ulti'
    ? buildHeroSkillSpec({ form, skillId: 'slash', streak: (shot.streak as number | undefined) ?? 6, warriorId: hero as never, isStageClear: (shot.clear as boolean | undefined) ?? kind === 'ulti', seed: (shot.seed as number | undefined) ?? 7 })
    : undefined;
  const cut = shot.cutaway ? { script: TEST_SCRIPT, art: prepareCutawayArt(TEST_SCRIPT, { warriorId: hero as never, form: 3, studentName: 'An' }) } : null;
  return (
    <div className="tower-learning" data-portal="student" style={{ padding: 8, background: '#101424', width: '100%' }}>
      <VocabularyScene eventKey={'p' + shot.n} completed={shot.hurt ? 2 : 1} total={9} streak={(shot.streak as number | undefined) ?? 6} hearts={4}
        phase={spec ? 'first-correct' : kind?.startsWith('boss') ? 'wrong' : 'typing'}
        rage={kind === 'bossUlt' ? 3 : 1} rageUltimate={kind === 'bossUlt'} isStageClear={(shot.clear as boolean | undefined) ?? kind === 'ulti'}
        seals={SEALS.map((s, i) => (shot.hurt && i === 1 ? 'broken' : s))} studentName="An" warriorId={hero as never} heroForm={form} heroSkillSpec={spec}
        bossOrder={[boss as never]} keyboardOpen={Boolean(shot.keyboard)} ultiCutaway={cut}>
        <input aria-label="answer" style={{ width: '100%', minHeight: 44 }} placeholder="Gõ từ..." />
      </VocabularyScene>
    </div>
  );
}
