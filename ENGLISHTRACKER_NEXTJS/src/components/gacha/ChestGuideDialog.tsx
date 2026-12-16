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

  const parts: string[] = [];
  if (state.starterLeft > 0) parts.push(`${state.starterLeft} rương khởi đầu`);
  if (state.freeThuong > 0) parts.push(`${state.freeThuong} Rương Lữ Hành (thưởng bảng nhiệm vụ)`);
  if (state.freeKhamPha > 0) parts.push(`${state.freeKhamPha} rương Khám phá`);

  return (
    <Dialog
      open={open && total > 0}
      onClose={handleDialogClose}
      hideCloseButton={nonDismissible}
      title={context === 'lobby' ? 'Bạn có rương miễn phí!' : 'Cách mở rương miễn phí'}
      description={`Đang chờ bạn: ${parts.join(', ')}.`}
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
          <li>Vào <b>Túi Mê</b> (nút rương ở sảnh), tab <b>Cửa hàng</b>.</li>
          {state.starterLeft > 0 && (
            <li>
              <b>Rương khởi đầu ({state.starterLeft} rương)</b>: cần mở đủ 4/4 rương miễn phí trước khi bắt đầu làm bài tập. Mỗi rương cho một hero mới, không trùng nhau.
            </li>
          )}
          {(state.freeThuong > 0 || state.freeKhamPha > 0) && (
            <li>
              Rương miễn phí nằm trong thẻ <b>Rương Lữ Hành</b>: nút ghi <b>“Mở · x{state.freeThuong + state.freeKhamPha || 1}”</b> (số sau chữ x là số rương còn lại), không tốn coin.
              {state.freeKhamPha > 0 && <> Lượt Khám phá miễn phí cũng được cộng vào số này (luôn ra hero chưa có).</>}
            </li>
          )}
          <li>Chạm vào hình rương để thử cạy khoá: rương sẽ rung và toé tia lửa.</li>
          <li>Hero nhận được nằm ở tab <b>Rương</b>, dùng để chiến đấu khi làm bài.</li>
        </ol>

        <div className="space-y-1.5 rounded-lg border border-border bg-rail p-3 text-xs text-secondary-foreground">
          <p className="font-semibold text-foreground">Mốc hình thái Tướng</p>
          <p>
            <b>Nâng hình thái bằng MP:</b> trùng Tướng hoặc mở Rương Nâng sao cộng ngay <b>+60 MP</b> (luyện từ đúng cũng tích thêm MP). Mốc: <b>100 MP → II</b>, <b>400 MP → III</b>, <b>1.000 MP → IV</b>.
          </p>
        </div>
      </div>
    </Dialog>
  );
}
