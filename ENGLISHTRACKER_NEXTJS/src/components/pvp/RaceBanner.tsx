'use client';

import styles from './RaceTrack.module.css';

/** A short line over the track ("Sát nút!", "Vượt An!"); the key restarts its animation for each new message. */
export function RaceBanner({ text, bannerKey }: { text: string | null; bannerKey: string }) {
  return (
    <div role="status" aria-live="polite" className={styles.bannerSlot}>
      {text && <span key={bannerKey} className={styles.banner}>{text}</span>}
    </div>
  );
}
