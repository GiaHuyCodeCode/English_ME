import type { Vehicle } from '@/lib/pvp/race';
import styles from './RaceCorner.module.css';

const SKIN = '#e9b98f';
const HAIR = '#1b1f2e';

/** The seated hero seen from above: shoulders and a blocky head. */
function Rider({ y = 17, shirt = '#2b3145' }: { y?: number; shirt?: string }) {
  return (
    <g>
      <rect x="8" y={y + 8} width="14" height="6" rx="2" fill={shirt} />
      <rect x="11" y={y} width="8" height="9" rx="2" fill={SKIN} />
      <rect x="10.5" y={y - 1} width="9" height="6" rx="2" fill={HAIR} />
    </g>
  );
}

/** Top-down vehicles, nose up, used in the vertical bend of each corner. */
export function TopVehicle({ vehicle, color }: { vehicle: Vehicle; color: string }) {
  if (vehicle === 'kart') {
    return (
      <svg viewBox="0 0 30 48" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
        {[[1, 8], [24, 8], [1, 31], [24, 31]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="5" height="11" rx="2" fill="#161a26" />)}
        <rect x="5" y="4" width="20" height="40" rx="7" fill={color} />
        <rect x="9" y="5" width="12" height="9" rx="3" fill="#fff" opacity=".28" />
        <Rider y={18} />
        <path d="M10 17 H20" stroke="#161a26" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (vehicle === 'boat') {
    return (
      <svg viewBox="0 0 30 48" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
        <g className={styles.oarL}><line x1="7" y1="25" x2="-5" y2="31" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" /><ellipse cx="-6" cy="32" rx="2" ry="4" fill="#a9733a" /></g>
        <g className={styles.oarR}><line x1="23" y1="25" x2="35" y2="31" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" /><ellipse cx="36" cy="32" rx="2" ry="4" fill="#a9733a" /></g>
        <path d="M15 1 Q28 14 26 40 Q15 47 4 40 Q2 14 15 1 Z" fill={color} />
        <path d="M15 6 Q23 16 22 38 Q15 42 8 38 Q7 16 15 6 Z" fill="#fff" opacity=".18" />
        <Rider y={20} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 30 48" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
      <rect x="-6" y="22" width="42" height="8" rx="4" fill={color} opacity=".9" />
      <rect x="7" y="39" width="16" height="5" rx="2.5" fill={color} opacity=".9" />
      <ellipse cx="15" cy="24" rx="6" ry="21" fill={color} />
      <g className={styles.propTop}><rect x="6" y="1" width="18" height="2.4" rx="1.2" fill="#161a26" opacity=".75" /></g>
      <Rider y={15} />
      <ellipse cx="15" cy="20" rx="6" ry="9" fill="#bfe3ff" opacity=".38" stroke="#fff" strokeWidth="1" />
    </svg>
  );
}
