import { HeroSprite } from '../HeroSprite';
import styles from './OpeningStage.module.css';

/** The hero's weapon morphs into the next Form, on the podium where the hero already stands: the old sprite gives way to the new one under a flash. */
export function StarUpCeremony({ heroId, from, to, name, scale }: { heroId: string; from: number; to: number; name: string; scale: number }) {
  return (
    <div className={styles.heroSlot}>
      <div className={styles.morphOld}><HeroSprite heroId={heroId} form={Math.min(4, from)} scale={scale} className={styles.hero} label={name} eager /></div>
      <div className={styles.morphNew}><HeroSprite heroId={heroId} form={Math.min(4, to)} scale={scale} className={styles.hero} label={name} eager /></div>
    </div>
  );
}
