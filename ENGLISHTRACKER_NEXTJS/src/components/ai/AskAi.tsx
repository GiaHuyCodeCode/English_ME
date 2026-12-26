'use client';

import { useEffect, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { AiFeedbackView } from '@/components/ai/AiFeedbackView';
import { FormError } from '@/components/forms/FormError';
import { Button } from '@/components/ui/button';
import { getAiStatus, type AiFeedback, type AiStatus } from '@/lib/ai';

export function useAiStatus(): AiStatus {
  const [status, setStatus] = useState<AiStatus>({ ready: false, audio: false });
  useEffect(() => {
    let active = true;
    void getAiStatus().then((s) => { if (active) setStatus(s); });
    return () => { active = false; };
  }, []);
  return status;
}

export const AI_NOTICE = 'Nội dung được gửi cho dịch vụ AI bản miễn phí, bên đó có thể dùng nó để cải thiện sản phẩm. Đừng đưa thông tin cá nhân.';

/** One button that sends the work and shows the answer in place. Hidden while the server has no AI key. */
export function AskAi({ label, ask, saved, notice = AI_NOTICE, nextLabel, caveat, onFeedback }: {
  label: string;
  ask: () => Promise<AiFeedback>;
  /** Feedback already kept with the work. */
  saved?: AiFeedback;
  notice?: string;
  nextLabel?: string;
  caveat?: string;
  onFeedback?: (feedback: AiFeedback) => void;
}) {
  const { ready } = useAiStatus();
  const [feedback, setFeedback] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (feedback) return <AiFeedbackView feedback={feedback} nextLabel={nextLabel} caveat={caveat} />;
  if (!ready) return null;

  const send = () => {
    setBusy(true);
    setError('');
    ask()
      .then((f) => { setFeedback(f); onFeedback?.(f); })
      .catch((e: unknown) => setError(e instanceof Error && e.message ? e.message : 'Chưa gọi được AI. Bạn thử lại sau.'))
      .finally(() => setBusy(false));
  };

  return (
    <div className="space-y-2">
      <Button variant="secondary" className="min-h-11 w-full" loading={busy} disabled={busy} onClick={send}>
        {!busy && <MessageSquareText className="h-4 w-4" aria-hidden="true" />}
        {busy ? 'AI đang đọc bài...' : label}
      </Button>
      <p className="text-xs text-muted-foreground">{notice}</p>
      <FormError message={error} />
    </div>
  );
}
