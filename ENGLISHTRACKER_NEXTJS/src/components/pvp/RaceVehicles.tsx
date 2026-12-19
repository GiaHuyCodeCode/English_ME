import type { Vehicle } from '@/lib/pvp/race';

/** Flat side-view vehicles drawn from simple shapes; `color` is the racer's lane colour. */
export function VehicleArt({ vehicle, color }: { vehicle: Vehicle; color: string }) {
  if (vehicle === 'kart') {
    return (
      <svg viewBox="0 0 72 34" width="100%" aria-hidden="true">
        <rect x="6" y="14" width="60" height="12" rx="5" fill={color} />
        <rect x="40" y="8" width="22" height="9" rx="3" fill={color} />
        <rect x="4" y="10" width="8" height="5" rx="2" fill="#1f2433" />
        <circle cx="19" cy="27" r="7" fill="#161a26" /><circle cx="19" cy="27" r="3" fill="#8b92a8" />
        <circle cx="53" cy="27" r="7" fill="#161a26" /><circle cx="53" cy="27" r="3" fill="#8b92a8" />
      </svg>
    );
  }
  if (vehicle === 'boat') {
    return (
      <svg viewBox="0 0 72 34" width="100%" aria-hidden="true">
        <path d="M4 17 H68 L58 29 H14 Z" fill={color} />
        <rect x="30" y="9" width="18" height="9" rx="3" fill="#e8ecf5" />
        <rect x="6" y="15" width="62" height="3" fill="#161a26" opacity=".35" />
        <path d="M2 31 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#e8f4ff" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 34" width="100%" aria-hidden="true">
      <path d="M6 18 Q8 12 24 12 H56 Q68 13 68 19 Q68 24 56 24 H18 Q6 24 6 18 Z" fill={color} />
      <path d="M30 17 L18 5 H30 L42 17 Z" fill={color} opacity=".85" />
      <path d="M30 20 L16 31 H28 L40 20 Z" fill={color} opacity=".85" />
      <rect x="6" y="9" width="4" height="12" rx="1.5" fill="#161a26" />
      <rect x="64" y="14" width="3" height="8" rx="1.5" fill="#161a26" />
      <path d="M52 14 h8 l-3 4 h-5 z" fill="#bfe3ff" />
    </svg>
  );
}
