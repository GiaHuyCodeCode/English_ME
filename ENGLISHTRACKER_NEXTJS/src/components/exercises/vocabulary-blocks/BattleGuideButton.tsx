'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { CircleHelp, Swords } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { HelpDialog } from '@/components/onboarding/HelpDialog';
import { MODES } from './BattleModeSwitch';
import { HERO_FORM_MILESTONES } from './combat-engine';

const REPLAY_ITEMS = [
  { title: 'Nghe lại (Ctrl)', text: 'Bấm nút "Nghe lại" hoặc phím Ctrl trên máy tính để nghe lại phát âm từ hiện tại.' },
  { title: 'Gợi ý không trừ điểm', text: 'Nút bóng đèn hiện chữ cái đầu, nghĩa tiếng Việt và từ đồng nghĩa khi bạn cần thêm manh mối.' },
  { title: 'Nộp đáp án & Parry (Enter)', text: 'Phím Enter để kiểm tra đáp án, kích hoạt Parry khi Boss nổi giận, bỏ qua diễn hoạt hoặc sang từ tiếp theo.' },
];

const HERO_ITEMS = [
  {
    title: 'Các mốc biến hình Hero',
    text: `Trả lời đúng liên tiếp để hero tiến hóa qua các dạng tại mốc ${HERO_FORM_MILESTONES.join(' / ')} từ đúng liên tiếp. Trả lời sai sẽ đưa chuỗi hiện tại về 0.`,
  },
  {
    title: 'Tim Hero & Nộ Boss',
    text: 'Tim Hero và thanh Nộ Boss chỉ tạo kịch tính nhập vai — dù hết tim bạn vẫn làm tiếp bình thường, bài nộp vẫn chấm chính xác theo đáp án và giữ kỷ lục cao nhất (KEPT_BEST).',
  },
  {
    title: 'Chiêu thức & Kết chặng',
    text: 'Mỗi dạng hero có bộ chiêu riêng; khi qua chặng, hero tung một chiêu kết thúc riêng ứng với dạng hiện tại.',
  },
];

export function BattleGuideButton() {
  const [open, setOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Hướng dẫn trận đấu và các tính năng"
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-border bg-rail px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-elevated"
      >
        <CircleHelp className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>Hướng dẫn trận đấu</span>
      </button>

      <Dialog
        open={open}
        onClose={close}
        title="Hướng dẫn trận đấu"
        description="Các khu vực, phím tắt và quy tắc tính điểm trên màn hình luyện từ vựng."
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  close();
                  setHelpOpen(true);
                }}
                className="min-h-[44px]"
              >
                <CircleHelp className="h-4 w-4" aria-hidden="true" />
                Mở sổ tay đầy đủ (?)
              </Button>
              <Link
                href="/student/sandbox"
                onClick={close}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-border bg-rail px-3 text-xs font-semibold text-foreground hover:bg-surface-elevated"
              >
                <Swords className="h-4 w-4 text-primary" aria-hidden="true" />
                Tập trận Sân Tập (2 từ)
              </Link>
            </div>
            <Button type="button" onClick={close} className="min-h-[44px]">
              Đóng
            </Button>
          </div>
        }
      >
        <div className="max-h-[65dvh] space-y-5 overflow-y-auto text-sm">
          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Nghe, Gợi ý và Parry</h3>
            <ul className="space-y-2">
              {REPLAY_ITEMS.map((item) => (
                <li key={item.title} className="rounded-md border border-border bg-rail p-3">
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="text-secondary-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Hero, Biến hình &amp; Tim Hero</h3>
            <ul className="space-y-2">
              {HERO_ITEMS.map((item) => (
                <li key={item.title} className="rounded-md border border-border bg-rail p-3">
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="text-secondary-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Chế độ khung chiến đấu</h3>
            <ul className="space-y-2">
              {MODES.map(({ id, label, hint, Icon }) => (
                <li key={id} className="flex items-start gap-3 rounded-md border border-border bg-rail p-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-foreground">{label}</p>
                    <p className="text-secondary-foreground">{hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Dialog>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} defaultTopic="arena" />
    </>
  );
}
