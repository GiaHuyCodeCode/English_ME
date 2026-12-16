import { useEffect, useState, type CSSProperties } from 'react';
import { EVOLUTION_MS, type EvoStage, type EvoTier } from './hero-evolution';
import styles from './EvolutionFx.module.css';

const RINGS: Readonly<Record<EvoTier, number>> = { 2: 1, 3: 2, 4: 3, 5: 4 };
// Fewer, and mounted a couple of frames after the scene opens: every spark is its own compositor layer, and creating
// ~30 of them in the frame the burst, pillar, bars and banner also appear in is what made Safari drop frames there.
const SPARKS: Readonly<Record<EvoTier, number>> = { 2: 6, 3: 9, 4: 12, 5: 16 };

/**
 * The scene played over the arena when a hero evolves. It grows with the tier: ★2 a burst and a ring, ★3 a pillar of
 * light, shockwaves and a flash, ★4 and Awakening letterbox bars, a dimmed arena and a rain of sparks.
 * Everything animates opacity/transform only, and the hero stands at the same spot as the old reveal (left 22%).
 */
export default function EvolutionFx({ stage, tier, starLabel }: { stage: EvoStage; tier: EvoTier; starLabel: string }) {
  const [late, setLate] = useState(false);
  useEffect(() => {
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setLate(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, []);
  const style = { '--c1': stage.c1, '--c2': stage.c2, '--ms': EVOLUTION_MS[tier] + 'ms' } as CSSProperties;
  return (
    <div className={styles.fx} data-tier={tier} style={style} aria-hidden="true">
      {tier >= 3 && <span className={styles.dim} />}
      {tier >= 4 && <><span className={styles.barTop} /><span className={styles.barBottom} /></>}
      {tier >= 3 && <span className={styles.pillar} />}
      <span className={styles.burst} />
      {Array.from({ length: RINGS[tier] }, (_, i) => (
        <span key={i} className={styles.ring} style={{ '--i': i } as CSSProperties} />
      ))}
      {late && Array.from({ length: SPARKS[tier] }, (_, i) => (
        <span key={i} className={styles.spark}
          style={{ '--x': ((i * 37) % 100) / 100, '--d': 0.55 + ((i * 53) % 45) / 100, '--w': ((i * 29) % 70) / 100 } as CSSProperties} />
      ))}
      {tier >= 3 && <span className={styles.flash} />}
      <div className={styles.banner}>
        <strong className={styles.name}>{stage.name}</strong>
        <span className={styles.sub}><b className={styles.star}>{starLabel}</b></span>
      </div>
    </div>
  );
}
