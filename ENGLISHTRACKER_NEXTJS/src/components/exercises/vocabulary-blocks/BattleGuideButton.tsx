'use client';

import { useCallback, useState } from 'react';
import { CircleHelp } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { MODES } from './BattleModeSwitch';
import { HERO_FORM_MILESTONES } from './combat-engine';

const REPLAY_ITEMS = [
  { title: 'Nghe lại', text: 'Bấm nút "Nghe lại" hoặc phím Ctrl (máy tính) để nghe phát âm từ hiện tại.' },
  { title: 'Gợi ý', text: 'Nút bóng đèn hiện phiên âm khi bạn cần thêm manh mối. Dùng gợi ý làm giảm điểm hạng trận.' },
  { title: 'Nghe mù', text: 'Ở chế độ Nghe mù (hoặc với từ bạn đã thuộc ở chế độ Thích nghi), nghĩa tiếng Việt được ẩn: chỉ nghe rồi gõ. Gõ đúng ngay lần đầu mà không mở nghĩa hay gợi ý sẽ nhận bonus NGHE MÙ. Bấm "xem nghĩa" bất cứ lúc nào, chỉ mất bonus.' },
  { title: 'Luật boss', text: 'Mỗi boss làm nhiễu một giác quan: giọng đọc nhanh hơn, nghĩa nhòe hoặc bị che, chỉ nghe được một lần, hoặc gợi ý bị phong ấn. Tắt bằng ô "Luật boss" nếu bạn thấy khó.' },
  { title: 'Chặn đòn', text: 'Khi boss gồng đòn lớn, chọn đúng nghĩa của từ vừa nghe trong 5 giây để chặn. Chọn sai thì đòn rơi xuống. Gõ đúng nhanh vẫn tránh được đòn nhưng không nhận bonus chặn.' },
  { title: 'Nộp / Qua từ', text: 'Phím Enter để nộp đáp án, bỏ qua trận hoặc sang từ tiếp theo.' },
];

const HERO_ITEMS = [
  {
    title: 'Chuỗi đúng liên tiếp',
    text: `Trả lời đúng liên tiếp để hero lên dạng mới. Các mốc: ${HERO_FORM_MILESTONES.join(' / ')} từ đúng liên tiếp. Trả lời sai là chuỗi bị reset.`,
  },
  {
    title: 'Chiêu thức',
    text: 'Mỗi dạng hero có bộ chiêu riêng. Mỗi lần tấn công, hero chọn ngẫu nhiên một chiêu trong bộ đó, và chiêu vừa dùng sẽ hạn chế lặp lại ngay.',
  },
  {
    title: 'Chiêu khi qua chặng',
    text: 'Khi qua chặng, hero tung một chiêu kết thúc riêng ứng với dạng hiện tại.',
  },
];

export function BattleGuideButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Hướng dẫn các khu vực và tính năng"
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-rail px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Hướng dẫn</span>
      </button>

      <Dialog
        open={open}
        onClose={close}
        title="Hướng dẫn trận đấu"
        description="Các khu vực và tính năng trên màn hình luyện từ vựng."
        maxWidthClass="max-w-xl"
      >
        <div className="max-h-[70vh] space-y-5 overflow-y-auto text-sm">
          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Nghe và trả lời</h3>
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
            <h3 className="font-semibold text-foreground">Hero và combo</h3>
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
    </>
  );
}
