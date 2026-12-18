'use client';

import { Coins } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { coinsEarnedSince, getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { coinsBreakdown, coinsMessage, type CoinsReward } from '@/lib/gacha/coins-message';
import { Dialog } from '@/components/ui/dialog';

/**
 * "+N coin" for the battle that just finished. Uses what the server paid when it told us (practice, which pays less
 * each time), otherwise the wallet change since the battle started.
 */
export function CoinsEarned({ reward, answers }: { reward?: CoinsReward | null; answers?: readonly { isCorrect: boolean }[] }) {
  const [open, setOpen] = useState(false);
  useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  useEffect(() => {
    void refreshGachaState().catch(() => {});
  }, []);
  const message = coinsMessage(reward, coinsEarnedSince());
  const breakdown = coinsBreakdown(reward, answers);
  return (
    <>
      <div className="sticky top-2 z-30 flex justify-center">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="flex min-h-[44px] w-fit max-w-full cursor-pointer flex-col items-center gap-0.5 rounded-md border border-amber-400/60 bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-900 shadow-sm hover:bg-amber-200"
        >
          <span role="status" className="flex items-center gap-2">
            <Coins size={16} strokeWidth={1.75} aria-hidden="true" />
            {message.title}
            <span className="text-xs font-normal underline">Xem chi tiết</span>
          </span>
          {message.detail && <span className="text-xs font-normal">{message.detail}</span>}
        </button>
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
