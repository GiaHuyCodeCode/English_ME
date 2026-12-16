import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { formLabel, formOf } from '@/lib/gacha/forms';

const SHIELD = 'polygon(50% 0,100% 18%,100% 62%,50% 100%,0 62%,0 18%)';

/** The shield badge with the form's roman numeral. */
export function FormCrest({ star, size = 38, className }: { star: number; size?: number; className?: string }) {
  const f = formOf(star);
  const w = size;
  const h = Math.round(size * 1.16);
  return (
    <span
      role="img"
      aria-label={formLabel(star)}
      className={cn('inline-flex items-center justify-center drop-shadow-[0_2px_3px_rgba(0,0,0,.7)]', className)}
      style={{ width: w, height: h, background: `linear-gradient(160deg, ${f.hi}, ${f.main})`, clipPath: SHIELD } as CSSProperties}
    >
      <span
        className="inline-flex items-center justify-center font-extrabold leading-none"
        style={{ width: w - 6, height: h - 6, background: '#15101c', clipPath: SHIELD, color: f.hi, fontSize: Math.round(size * 0.34) }}
      >
        {f.roman}
      </span>
    </span>
  );
}

/** Four gem sockets: the ones up to the hero's form are lit. */
export function FormGems({ star, className }: { star: number; className?: string }) {
  const f = formOf(star);
  return (
    <span className={cn('inline-flex items-center gap-[5px]', className)} role="img" aria-label={formLabel(star)}>
      {[1, 2, 3, 4].map((i) => (
        <i
          key={i}
          aria-hidden="true"
          className="block h-[6px] w-[15px] rounded-[3px]"
          style={i <= f.n ? { background: f.hi, boxShadow: `0 0 8px ${f.main}` } : { background: 'rgba(255,255,255,.22)' }}
        />
      ))}
    </span>
  );
}
