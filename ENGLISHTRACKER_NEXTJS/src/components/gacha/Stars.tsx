import { Coins, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Filled stars for a hero's level, optionally followed by empty ones up to `of`. */
export function Stars({ count, of, size = 14, className }: { count: number; of?: number; size?: number; className?: string }) {
  const total = of ?? count;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-amber-500', className)} role="img" aria-label={`${count} sao`}>
      {Array.from({ length: total }, (_, i) => (
        <Star key={i} size={size} strokeWidth={1.75} aria-hidden="true" className={i < count ? 'fill-current' : 'text-border'} />
      ))}
    </span>
  );
}

/** A coin amount with the wallet icon. */
export function CoinAmount({ value, className, size = 14 }: { value: number | string; className?: string; size?: number }) {
  return (
    <span className={cn('inline-flex items-center gap-1 tabular-nums', className)}>
      <Coins size={size} strokeWidth={1.75} aria-hidden="true" />
      {value}
    </span>
  );
}
