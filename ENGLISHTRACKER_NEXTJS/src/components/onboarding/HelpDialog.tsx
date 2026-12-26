'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpenCheck,
  CheckCircle2,
  Coins,
  Compass,
  Keyboard,
  Map as MapIcon,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Swords,
  type LucideIcon,
} from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/local-store';
import { sanitizeReturnTo } from '@/lib/hero-gate';
import { isOfflineGuest } from '@/lib/offline';
import { getHelpTopic, HELP_TOPICS } from '@/lib/onboarding/help-topics';
import { updateOnboarding } from '@/lib/onboarding/store';
import type { HelpTopicId } from '@/lib/onboarding/types';
import { cn } from '@/lib/utils';
import { IS_ENGLISH, LANGUAGE } from '@/lib/language';

const TOPIC_META: Record<HelpTopicId, { shortLabel: string; Icon: LucideIcon }> = {
  coins: { shortLabel: 'Xu & Mục tiêu', Icon: Coins },
  heroes: { shortLabel: 'Hero & Túi Mê', Icon: Shield },
  lobby: { shortLabel: IS_ENGLISH ? 'Sảnh & Tra từ' : 'Sảnh', Icon: MapIcon },
  submit: { shortLabel: 'Nộp bài & Kỷ lục', Icon: Send },
  arena: { shortLabel: 'Đấu trường', Icon: Swords },
  srs: { shortLabel: 'Lịch ôn từ', Icon: BookOpenCheck },
  shortcuts: { shortLabel: 'Phím tắt', Icon: Keyboard },
};

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
  defaultTopic?: HelpTopicId;
}

export function HelpDialog({ open, onClose, defaultTopic = 'lobby' }: HelpDialogProps) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [activeId, setActiveId] = useState<HelpTopicId>(defaultTopic);
  const [busyAction, setBusyAction] = useState<'tour' | 'reset' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setActiveId(defaultTopic);
      setStatusMessage(null);
    }
  }, [open, defaultTopic]);

  const user = getCurrentUser();
  const isOnlineStudent = Boolean(user?.role === 'student' && !isOfflineGuest(user));
  const topic = getHelpTopic(activeId);

  const handleReplayTour = async () => {
    setBusyAction('tour');
    setStatusMessage(null);
    try {
      await updateOnboarding({ lobbyTourCompleted: false, lobbyTourDismissed: false });
    } catch {
      // Optimistic local state is already updated by updateOnboarding.
    } finally {
      setBusyAction(null);
    }
    onClose();
    if (pathname !== '/') {
      router.push('/');
    }
  };

  const handleOpenSandbox = () => {
    onClose();
    if (pathname === '/student/sandbox') {
      const existingReturnTo =
        typeof window !== 'undefined'
          ? sanitizeReturnTo(new URLSearchParams(window.location.search).get('returnTo'), '/')
          : '/';
      router.push(`/student/sandbox?returnTo=${encodeURIComponent(existingReturnTo)}`);
      return;
    }
    router.push(`/student/sandbox?returnTo=${encodeURIComponent(pathname || '/')}`);
  };

  const handleResetAll = async () => {
    setBusyAction('reset');
    setStatusMessage(null);
    try {
      await updateOnboarding({ resetAll: true });
      setStatusMessage('Đã khôi phục hướng dẫn mặc định.');
    } catch {
      setStatusMessage('Đã khôi phục trên máy. Kết nối mạng để đồng bộ tài khoản.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Hướng dẫn học tập ${LANGUAGE.brand}`}
      description="Tra cứu luật chơi, cách tính xu/sao, quy tắc nộp bài và phím tắt."
      maxWidthClass="max-w-3xl"
      footer={
        isOnlineStudent ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={busyAction === 'tour'}
                disabled={busyAction !== null}
                onClick={() => void handleReplayTour()}
                className="min-h-[44px]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Xem lại Tour Sảnh
              </Button>
              {IS_ENGLISH && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={handleOpenSandbox}
                  className="min-h-[44px]"
                >
                  <Swords className="h-4 w-4" aria-hidden="true" />
                  Tập trận Sân Tập (2 từ)
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                loading={busyAction === 'reset'}
                disabled={busyAction !== null}
                onClick={() => void handleResetAll()}
                className="min-h-[44px]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Khôi phục hướng dẫn mặc định
              </Button>
            </div>
            <Button type="button" onClick={onClose} className="min-h-[44px]">
              Đóng
            </Button>
          </div>
        ) : (
          <Button type="button" onClick={onClose} className="min-h-[44px]">
            Đã hiểu
          </Button>
        )
      }
    >
      <div className="space-y-4">
        <nav aria-label="Chủ đề hướng dẫn" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {HELP_TOPICS.map((item) => {
            const meta = TOPIC_META[item.id];
            const Icon = meta.Icon;
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setActiveId(item.id);
                  setStatusMessage(null);
                }}
                className={cn(
                  'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors',
                  selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-rail text-foreground hover:bg-surface-elevated',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {statusMessage && (
          <p
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-md border border-success/40 bg-success/10 px-3 py-2 text-xs font-semibold text-success"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </p>
        )}

        <section aria-live="polite" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
            <div className="min-w-0 space-y-1">
              <h3 className="text-base font-bold text-foreground">{topic.title}</h3>
              <p className="text-sm text-secondary-foreground">{topic.summary}</p>
            </div>
            {topic.badge && (
              <span className="inline-flex shrink-0 items-center rounded-md border border-border-strong bg-rail px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
                {topic.badge}
              </span>
            )}
          </div>

          {topic.shortcuts && topic.shortcuts.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-sm font-semibold text-foreground">Bảng phím tắt chuẩn</h4>
              <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-rail">
                {topic.shortcuts.map((sc) => (
                  <div
                    key={sc.keys}
                    className="grid grid-cols-1 gap-1.5 px-3.5 py-2.5 text-sm sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center sm:gap-3"
                  >
                    <div>
                      <kbd className="inline-flex min-h-[28px] items-center justify-center rounded border border-border-strong bg-surface px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                        {sc.keys}
                      </kbd>
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-medium text-foreground">{sc.action}</p>
                      <p className="text-xs text-muted-foreground">{sc.context}</p>
                    </div>
                  </div>
                ))}
              </div>
              {IS_ENGLISH && (
                <div className="flex items-start gap-2 rounded-lg border border-border bg-surface-elevated px-3.5 py-2.5 text-xs text-foreground">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Bôi đen bất kỳ từ tiếng Anh nào trên màn hình bài tập hoặc tài liệu để mở từ điển nhanh kèm phiên âm và phát âm.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            {topic.sections.map((section) => (
              <div key={section.heading} className="space-y-2 rounded-lg border border-border bg-rail p-3.5">
                <h4 className="text-sm font-semibold text-foreground">{section.heading}</h4>
                <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-secondary-foreground">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Dialog>
  );
}
