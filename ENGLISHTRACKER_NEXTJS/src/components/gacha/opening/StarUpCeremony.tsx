import { HeroSprite } from '../HeroSprite';
import styles from './OpeningStage.module.css';

/** The hero's weapon morphs into the next Form: the old sprite gives way to the new one under a flash. */
export function StarUpCeremony({ heroId, from, to, name }: { heroId: string; from: number; to: number; name: string }) {
  return (
    <div className={styles.starUp} role="status">
      <div className={styles.flash} />
      <div className={styles.morphOld}><HeroSprite heroId={heroId} form={Math.min(4, from)} scale={7} className={styles.hero} label={name} /></div>
      <div className={styles.morphNew}><HeroSprite heroId={heroId} form={Math.min(4, to)} scale={7} className={styles.hero} label={name} /></div>
      <div className={styles.stars} aria-label={`Lên ${to} sao`}>{'★'.repeat(to)}</div>
      <div className={styles.hint}>Lên {to} sao</div>
    </div>
  );
}
