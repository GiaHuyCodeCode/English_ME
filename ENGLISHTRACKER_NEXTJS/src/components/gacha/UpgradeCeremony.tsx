'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { HeroSprite } from './HeroSprite';
import { FormCrest } from './FormMark';
import { formLabel, formOf } from '@/lib/gacha/forms';
import styles from './UpgradeCeremony.module.css';

type Phase = 'charge' | 'smash' | 'reveal';

/** Where each shard of the smashed card ends up (percent of the card, then degrees of spin). */
const SHARDS = [
  { clip: 'polygon(0 0, 52% 0, 38% 46%, 0 38%)', dx: -150, dy: -120, rot: -38 },
  { clip: 'polygon(52% 0, 100% 0, 100% 34%, 38% 46%)', dx: 170, dy: -110, rot: 30 },
  { clip: 'polygon(0 38%, 38% 46%, 30% 100%, 0 100%)', dx: -190, dy: 60, rot: -52 },
  { clip: 'polygon(38% 46%, 100% 34%, 100% 70%, 60% 64%)', dx: 210, dy: 30, rot: 44 },
  { clip: 'polygon(38% 46%, 60% 64%, 52% 100%, 30% 100%)', dx: -60, dy: 190, rot: -24 },
  { clip: 'polygon(60% 64%, 100% 70%, 100% 100%, 52% 100%)', dx: 130, dy: 180, rot: 36 },
] as const;

/**
 * The card is charged with MP, smashed into shards, and the hero comes out in its next Form under a flash.
 * The upgrade has already been made on the server when this plays; the scene only tells it.
 */
export function UpgradeCeremony({ heroId, name, from, to, onClose }: { heroId: string; name: string; from: number; to: number; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>('charge');
  const reduced = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
  const fromForm = formOf(Math.min(4, from));
  const toForm = formOf(Math.min(4, to));

  useEffect(() => {
    if (reduced) { setPhase('reveal'); return; }
    const a = window.setTimeout(() => setPhase('smash'), 1300);
    const b = window.setTimeout(() => setPhase('reveal'), 2100);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [reduced]);

  const vars = { '--from': fromForm.main, '--from-hi': fromForm.hi, '--to': toForm.main, '--to-hi': toForm.hi } as CSSProperties;

  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className={styles.root} style={vars} data-phase={phase} role="dialog" aria-modal="true" aria-label={`${name} lên ${formLabel(to)}`}>
      {phase === 'charge' && (
        <div className={styles.stage}>
          <div className={styles.card}>
            <HeroSprite heroId={heroId} form={Math.min(4, from)} scale={4} label={name} />
            <span className={styles.chargeBar}><i /></span>
          </div>
          <p className={styles.line}>Đủ MP. Đang nén sức mạnh…</p>
        </div>
      )}
      {phase === 'smash' && (
        <div className={styles.stage}>
          <div className={styles.shards} aria-hidden="true">
            {SHARDS.map((s, i) => (
              <i key={i} className={styles.shard} style={{ clipPath: s.clip, '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, '--rot': `${s.rot}deg` } as CSSProperties} />
            ))}
          </div>
          <div className={styles.flash} aria-hidden="true" />
        </div>
      )}
      {phase === 'reveal' && (
        <div className={styles.stage}>
          <div className={styles.born}>
            <div className={styles.rays} aria-hidden="true" />
            <HeroSprite className={styles.sprite} heroId={heroId} form={Math.min(4, to)} scale={4} label={name} />
          </div>
          <p className={styles.formName}>
            <FormCrest star={Math.min(4, to)} size={36} />
            <span>Hình thái {toForm.roman}</span>
          </p>
          <p className={styles.formSub}>{formLabel(to).replace(/^Hình thái [IVX]+\s*·\s*/, '')}</p>
          <p className={styles.heroName}>{name}</p>
          <button type="button" className={styles.done} onClick={onClose} autoFocus>Tuyệt vời</button>
        </div>
      )}
    </div>,
    document.body,
  );
}
