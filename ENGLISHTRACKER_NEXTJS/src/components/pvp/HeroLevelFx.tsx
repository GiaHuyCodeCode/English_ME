'use client';

import { useEffect, useRef, useState } from 'react';
import { formForStreak } from '@/lib/pvp/hero-level';
import styles from './HeroLevelFx.module.css';

export const FORM_NAMES = ['', 'Thức tỉnh', 'Bùng phát', 'Giác ngộ', 'Tối thượng'] as const;

export interface FormChange {
  key: number;
  dir: 'up' | 'down';
  form: number;
}

/** Notices when a player's hero moves to another form and says which way, so the stage can celebrate or sulk once. */
export function useFormChanges(streaks: Record<string, number> | undefined): Record<string, FormChange> {
  const prev = useRef<Record<string, number>>({});
  const seq = useRef(0);
  const [changes, setChanges] = useState<Record<string, FormChange>>({});
  useEffect(() => {
    const next: Record<string, FormChange> = {};
    for (const [id, streak] of Object.entries(streaks ?? {})) {
      const form = formForStreak(streak);
      const before = prev.current[id] ?? 1;
      if (form !== before) next[id] = { key: ++seq.current, dir: form > before ? 'up' : 'down', form };
      prev.current[id] = form;
    }
    // A new match starts from nothing: forget the old forms so the first word is not read as a drop.
    for (const id of Object.keys(prev.current)) if (!(streaks && id in streaks)) delete prev.current[id];
    if (Object.keys(next).length) setChanges((c) => ({ ...c, ...next }));
  }, [streaks]);
  return changes;
}

/** The burst over one hero: a ring and a banner naming the new form. Remount by `change.key` to replay. */
export function FormBurst({ change }: { change: FormChange | undefined }) {
  if (!change) return null;
  const up = change.dir === 'up';
  return (
    <span key={change.key} className={`${styles.fx} ${up ? styles.up : styles.down}`} aria-hidden="true">
      <i className={styles.ring} />
      {up && <><i className={styles.spark} style={{ ['--a' as string]: '-40px' }} /><i className={styles.spark} style={{ ['--a' as string]: '0px' }} /><i className={styles.spark} style={{ ['--a' as string]: '40px' }} /></>}
      <b className={styles.label}>{up ? '▲ LÊN CẤP' : '▼ TỤT CẤP'}<em>{FORM_NAMES[change.form]}</em></b>
    </span>
  );
}
