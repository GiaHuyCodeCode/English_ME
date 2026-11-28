'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { getStudentNames, getStudentColors, getStudentAvatar } from '@/lib/local-store';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function StudentPickerModal({
  open = true,
  title = 'Chọn tài khoản học viên',
  description = 'Chọn tên của bạn để lưu kết quả làm bài.',
  onConfirm,
}: {
  open?: boolean;
  title?: string;
  description?: string;
  onConfirm: (name: string) => void;
}) {
  const [chosen, setChosen] = useState('');

  return (
    <Dialog open={open} onClose={() => {}} title={title} description={description} maxWidthClass="max-w-sm">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          {getStudentNames().map((name) => {
            const c = getStudentColors(name);
            const active = chosen === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setChosen(name)}
                className={cn(
                  'flex items-center gap-2.5 p-3 rounded-md border text-left text-sm font-medium transition-colors cursor-pointer min-h-[48px]',
                  active
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-rail text-secondary-foreground hover:border-border-strong hover:text-foreground'
                )}
              >
                <span
                  className={cn(
                    'h-8 w-8 rounded-md flex items-center justify-center text-xs font-semibold border shrink-0',
                    c.bg,
                    c.text,
                    c.border
                  )}
                >
                  {getStudentAvatar(name)}
                </span>
                <span className="truncate">{name}</span>
              </button>
            );
          })}
        </div>
        <Button className="w-full" disabled={!chosen} onClick={() => chosen && onConfirm(chosen)}>
          Xác nhận
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </Dialog>
  );
}

export function StudentPickerScreen({ onSelect }: { onSelect: (name: string) => void }) {
  return (
    <div className="min-h-[70dvh] flex items-center justify-center p-4">
      <Card padding="lg" className="w-full max-w-md space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Chọn học viên</h1>
          <p className="text-sm text-muted-foreground mt-1">Chọn tên của bạn để xem danh sách bài tập.</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {getStudentNames().map((name) => {
            const c = getStudentColors(name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => onSelect(name)}
                className="flex items-center gap-3 p-3.5 rounded-md border border-border bg-rail hover:border-primary/60 text-left transition-colors cursor-pointer min-h-[56px]"
              >
                <span
                  className={cn(
                    'h-9 w-9 rounded-md flex items-center justify-center text-xs font-semibold border shrink-0',
                    c.bg,
                    c.text,
                    c.border
                  )}
                >
                  {getStudentAvatar(name)}
                </span>
                <span className="text-sm font-medium text-foreground truncate">{name}</span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
