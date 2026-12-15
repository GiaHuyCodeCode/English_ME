import styles from './OpeningStage.module.css';

/** A duplicate turns into mastery points: the bar fills and the gain is stated. */
export function MpSurge({ gained }: { gained: number }) {
  return (
    <div className={styles.mp} role="status">
      <div className={styles.mpBar}><i /></div>
      <div className={styles.hint}>Thẻ trùng · +{gained} MP</div>
    </div>
  );
}
