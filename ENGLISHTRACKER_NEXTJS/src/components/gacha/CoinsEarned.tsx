'use client';

import Link from 'next/link';
import { Coins } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { coinsEarnedSince, getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { coinsBreakdown, coinsMessage, type CoinsReward } from '@/lib/gacha/coins-message';
import { Dialog } from '@/components/ui/dialog';
import { readyToUpgrade } from '@/lib/gacha/mastery';
import { heroEntry } from './HeroCard';

/**
 * "+N coin" for the battle that just finished. Uses what the server paid when it told us (practice, which pays less
 * each time), otherwise the wallet change since the battle started.
 */
export function CoinsEarned({ reward, answers }: { reward?: CoinsReward | null; answers?: readonly { isCorrect: boolean }[] }) {
  const [open, setOpen] = useState(false);
  const gacha = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const ready = gacha.cards.filter(readyToUpgrade);
  useEffect(() => {
    void refreshGachaState().catch(() => {});
  }, []);
  const message = coinsMessage(reward, coinsEarnedSince());
  const breakdown = coinsBreakdown(reward, answers, gacha.config.coins);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border-2 border-warning/60 bg-warning/10 px-4 py-3 text-sm">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          <p role="status" className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <Coins size={36} className="shrink-0 text-warning" aria-hidden="true" />
            <strong className="text-3xl font-extrabold leading-none tabular-nums text-warning">{message.title}</strong>
            {message.detail && <span className="text-secondary-foreground">{message.detail}</span>}
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="min-h-[44px] cursor-pointer font-semibold text-primary underline underline-offset-4"
          >
            Xem chi tiết
          </button>
        </div>
        {ready.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-3">
            {ready.length === 1 ? `${heroEntry(ready[0].heroId)?.name ?? 'Một hero'} đã đủ MP để nâng cấp.` : `${ready.length} hero đã đủ MP để nâng cấp.`}
            <Link href={`/student/tui-me?hero=${encodeURIComponent(ready[0].heroId)}`} className="inline-flex min-h-[44px] items-center font-semibold text-primary underline underline-offset-4">
              Đến rương
            </Link>
          </p>
        )}
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Coin của bài này">
        {breakdown.exact ? (
          <table className="w-full text-sm">
            <tbody>
              {breakdown.lines.map((line) => (
                <tr key={line.label} className="border-b border-border last:border-0">
                  <td className="py-2 pr-3">
                    {line.label}
                    {line.note && <span className="block text-xs text-muted-foreground">{line.note}</span>}
                  </td>
                  <td className="py-2 text-right font-semibold tabular-nums">{line.amount >= 0 ? '+' : ''}{line.amount}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-3 font-bold">Tổng nhận</td>
                <td className="pt-3 text-right text-base font-bold tabular-nums">+{breakdown.total} coin</td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <p className="text-sm">Tổng nhận: <b>+{breakdown.total} coin</b>. Bài này chưa có số liệu để tách từng mục.</p>
        )}
      </Dialog>
    </>
  );
}
