import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { cn } from '@/lib/utils';
import styles from './ranking.module.css';

export interface PodiumEntry {
  id: string;
  name: string;
  rank: number;
  /** The figure this board ranks by, already formatted. */
  value: string;
  detail?: string;
  isSelf?: boolean;
}

/** Pixel crown, drawn on the same grid as the mascots so it reads as part of them. */
function PixelCrown() {
  return (
    <svg className={styles.crown} viewBox="0 0 11 7" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#30283a" d="M0 0h1v1H0zM5 0h1v1H5zM10 0h1v1h-1zM0 1h2v1H0zM4 1h3v1H4zM9 1h2v1H9zM0 2h11v5H0z" />
      <path fill="#f1c583" d="M1 2h1v1H1zM5 1h1v2H5zM9 2h1v1H9zM1 3h2v1H1zM4 3h3v1H4zM8 3h2v1H8zM1 4h9v2H1z" />
      <path fill="#cc3349" d="M5 4h1v1H5z" />
    </svg>
  );
}

/**
 * The top three on the lobby's podium. Read order is 1, 2, 3 for screen readers; the steps are placed 2-1-3 on screen,
 * and height carries the rank before the numbers are read.
 */
export function RankPodium({ entries, label }: { entries: readonly PodiumEntry[]; label: string }) {
  const top = entries.slice(0, 3);
  return (
    <ol className={styles.podium} aria-label={label}>
      {top.map((e, i) => (
        <li key={e.id} data-place={i + 1} className={cn(styles.place, e.isSelf && styles.placeSelf)}>
          <span className={styles.figure} aria-hidden="true">
            {i === 0 && <PixelCrown />}
            <PixelCharacter studentName={e.name} scale={i === 0 ? 4 : 3} />
          </span>
          <span className={styles.step}>
            <span className={styles.stepRank}><span className="sr-only">Hạng </span>{e.rank}</span>
            <span className={styles.stepName} title={e.name}>{e.name}</span>
            {e.isSelf && <span className={styles.you}>bạn</span>}
            <span className={styles.stepValue}>{e.value}</span>
            {e.detail && <span className={styles.stepDetail}>{e.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A small metal plate with the place on it; gold, silver and bronze for the first three. */
export function RankPlate({ rank, className }: { rank: number; className?: string }) {
  return (
    <span className={cn(styles.plate, className)} data-place={rank <= 3 ? rank : undefined}>
      <span className="sr-only">Hạng </span>{rank}
    </span>
  );
}
