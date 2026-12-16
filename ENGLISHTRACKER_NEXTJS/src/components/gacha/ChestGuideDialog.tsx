'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getCurrentUser, safeLocalStorageGet, safeLocalStorageSet } from '@/lib/local-store';
import { getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { useSyncExternalStore } from 'react';

/**
 * Tells the student they have chests and how to open them. Shown once per "new chests arrived":
 * it reappears only when the number of chests waiting is higher than the last time it was dismissed.
 */
export function ChestGuideDialog({ context }: { context: 'lobby' | 'bag' }) {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const [open, setOpen] = useState(false);
  const total = state.starterLeft + state.freeThuong + state.freeKhamPha;
  const user = getCurrentUser();
  const key = `et-chest-guide:${context}:${user?.studentId || user?.username || 'anon'}`;

  useEffect(() => {
    if (context === 'lobby') void refreshGachaState().catch(() => {});
  }, [context]);

  useEffect(() => {
    if (total <= 0) { setOpen(false); return; }
    const seen = Number(safeLocalStorageGet(key) ?? 0);
    if (total > seen) setOpen(true);
  }, [total, key]);

  const close = () => {
    safeLocalStorageSet(key, String(total));
    setOpen(false);
  };

  const parts: string[] = [];
  if (state.starterLeft > 0) parts.push(`${state.starterLeft} rương khởi đầu`);
  if (state.freeThuong > 0) parts.push(`${state.freeThuong} rương Thường (thưởng bảng nhiệm vụ)`);
  if (state.freeKhamPha > 0) parts.push(`${state.freeKhamPha} rương Khám phá`);

  return (
    <Dialog
      open={open && total > 0}
      onClose={close}
      title={context === 'lobby' ? 'Bạn có rương miễn phí!' : 'Cách mở rương miễn phí'}
      description={`Đang chờ bạn: ${parts.join(', ')}.`}
      footer={context === 'lobby' ? (
        <>
          <Button variant="ghost" onClick={close}>Để sau</Button>
          <Link href="/student/tui-me" onClick={close} className="inline-flex min-h-[40px] items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">Đến Túi Mê</Link>
        </>
      ) : <Button onClick={close}>Đã hiểu</Button>}
    >
      <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">
        <li>Vào <b>Túi Mê</b> (nút rương ở sảnh), tab <b>Cửa hàng</b>.</li>
        {state.starterLeft > 0 && <li><b>Rương khởi đầu</b>: chạm vào từng rương để mở. Mỗi rương cho một hero mới, không trùng nhau.</li>}
        {(state.freeThuong > 0 || state.freeKhamPha > 0) && <li>Rương có nhãn <b>“Mở miễn phí”</b> không tốn coin. Bấm nút đó để mở.</li>}
        <li>Chạm vào hình rương để thử cạy khoá: rương sẽ rung và toé tia lửa.</li>
        <li>Hero nhận được nằm ở tab <b>Rương</b>, dùng để chiến đấu khi làm bài.</li>
      </ol>
    </Dialog>
  );
}
