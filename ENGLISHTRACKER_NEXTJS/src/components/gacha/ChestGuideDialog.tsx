'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getCurrentUser, safeLocalStorageGet, safeLocalStorageSet } from '@/lib/local-store';
import { getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';

/**
 * Tells the student they have chests and how to open them. In the shop it opens by itself exactly once; in the lobby
 * it reappears when the number of chests waiting is higher than the last time it was dismissed.
 */
export function ChestGuideDialog({ context }: { context: 'lobby' | 'bag' }) {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const [open, setOpen] = useState(false);
  const total = state.starterLeft + state.freeThuong + state.freeKhamPha;
  const starterIncomplete = state.starterLeft > 0 || state.cards.length === 0;
  const user = getCurrentUser();
  const who = user?.studentId || user?.username || 'anon';
  const key = `et-chest-guide:${context}:${who}`;
  // Shop only: the guide opens by itself exactly once per student. After that the Hướng dẫn button is the way back.
  const onceKey = `et-chest-guide-once:${context}:${who}`;

  useEffect(() => {
    if (context === 'lobby') void refreshGachaState().catch(() => {});
  }, [context]);

  useEffect(() => {
    if (total <= 0) {
      setOpen(false);
      return;
    }
    if (context === 'bag') {
      if (safeLocalStorageGet(onceKey) === '1') return;
      safeLocalStorageSet(onceKey, '1');
      setOpen(true);
      return;
    }
    const seen = Number(safeLocalStorageGet(key) ?? 0);
    if (total > seen) setOpen(true);
  }, [total, key, onceKey, context]);

  const close = () => {
    safeLocalStorageSet(key, String(total));
    setOpen(false);
  };

  const nonDismissible = context === 'lobby' && starterIncomplete;

  const handleDialogClose = () => {
    if (nonDismissible) {
      return;
    }
    close();
  };

  return (
    <Dialog
      open={open && total > 0}
      onClose={handleDialogClose}
      hideCloseButton={nonDismissible}
      title={context === 'lobby' ? 'Bạn có rương miễn phí!' : 'Cách mở rương miễn phí'}
      description={`Bạn có ${total} rương miễn phí đang chờ.`}
      footer={context === 'lobby' ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {!starterIncomplete && (
            <Button variant="ghost" onClick={close} className="min-h-[44px]">
              Để sau
            </Button>
          )}
          <Link
            href={starterIncomplete ? '/student/tui-me?need=hero' : '/student/tui-me'}
            onClick={close}
            className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Đến Túi Mê
          </Link>
        </div>
      ) : (
        <Button onClick={close} className="min-h-[44px]">
          {starterIncomplete ? 'Mở rương ngay' : 'Đã hiểu'}
        </Button>
      )}
    >
      <div className="space-y-4">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">
          <li>Vào tab <b>Cửa hàng</b>, thẻ <b>Rương Lữ Hành</b>.</li>
          <li>Nút <b>“Mở · x{total}”</b>: số rương miễn phí còn lại, không tốn coin.</li>
          {state.starterLeft > 0 && <li>Mở đủ <b>{state.starterLeft} rương khởi đầu</b> để vào làm bài. Mỗi rương một hero mới.</li>}
          {state.freeKhamPha > 0 && <li>Lượt Khám phá luôn ra hero chưa có.</li>}
          <li>Hero nằm ở tab <b>Rương</b>.</li>
        </ol>
        <p className="rounded-lg border border-border bg-rail px-3 py-2 text-xs text-secondary-foreground">
          <b className="text-foreground">Hình thái:</b> 100 MP → II · 400 → III · 1.000 → IV. Trùng hero: +60 MP.
        </p>
      </div>
    </Dialog>
  );
}
