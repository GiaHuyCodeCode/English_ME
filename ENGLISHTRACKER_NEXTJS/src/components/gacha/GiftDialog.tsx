'use client';

import { useMemo, useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getCurrentUser, getStudents } from '@/lib/local-store';
import { giftCard } from '@/lib/gacha/store';
import { heroEntry } from './HeroCard';

interface Props {
  heroId: string | null;
  onClose: () => void;
  onSent: () => void;
}

/** Send a form-IV hero's gift card to a classmate: new owner gets form I, an existing owner gets +60 MP. Max 3 a day. */
export function GiftDialog({ heroId, onClose, onSent }: Props) {
  const me = getCurrentUser()?.studentId;
  const classmates = useMemo(() => getStudents().filter((s) => s.id && s.id !== me), [me]);
  const [to, setTo] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const hero = heroId ? heroEntry(heroId) : undefined;

  const send = async () => {
    if (!heroId || !to) return;
    setBusy(true);
    setMessage('');
    try {
      const r = await giftCard(to, heroId);
      setMessage(r.recipientIsNew ? 'Bạn ấy nhận được hero mới (Hình thái I).' : 'Bạn ấy nhận được +60 MP.');
      onSent();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Không gửi được quà.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={Boolean(heroId)} onClose={onClose} title={`Gửi Thẻ quà: ${hero?.name ?? ''}`}
      description="Tối đa 3 lần gửi mỗi ngày." footer={<Button onClick={send} disabled={!to || busy}>Gửi</Button>}>
      <ul className="grid grid-cols-2 gap-2" aria-label="Bạn cùng lớp">
        {classmates.map((s) => (
          <li key={s.id}>
            <button type="button" aria-pressed={to === s.id} onClick={() => setTo(s.id as string)}
              className={`w-full cursor-pointer rounded-md border px-3 py-2 text-left text-sm ${to === s.id ? 'border-primary bg-primary/10' : 'border-border'}`}>
              {s.name}
            </button>
          </li>
        ))}
      </ul>
      {message && <p role="status" className="mt-3 text-sm text-foreground">{message}</p>}
    </Dialog>
  );
}
