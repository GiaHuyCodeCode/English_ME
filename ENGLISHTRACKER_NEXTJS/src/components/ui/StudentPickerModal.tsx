'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { getStudentNames } from '@/lib/local-store';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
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
            const active = chosen === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setChosen(name)}
                className={cn(
                  'flex items-center gap-2.5 p-2.5 rounded-md border text-left text-sm font-medium transition-colors cursor-pointer min-h-[56px]',
                  active
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-rail text-secondary-foreground hover:border-border-strong hover:text-foreground'
                )}
              >
                <span className="h-11 w-9 rounded-md bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0 overflow-hidden">
                  <PixelCharacter studentName={name} direction="down" scale={1.4} />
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
      <Card padding="lg" className="tower-paper w-full max-w-md space-y-5">
        <div>
          <h1 className="tower-heading text-xl text-foreground">Chọn học viên</h1>
          <p className="text-sm text-muted-foreground mt-1">Chọn nhân vật của bạn để xem danh sách bài tập.</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {getStudentNames().map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => onSelect(name)}
              className="flex items-center gap-3 p-3 rounded-md border border-border bg-rail hover:border-primary/60 text-left transition-colors cursor-pointer min-h-[56px]"
            >
              <span className="h-11 w-9 rounded-md bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0 overflow-hidden">
                <PixelCharacter studentName={name} direction="down" scale={1.4} />
              </span>
              <span className="text-sm font-medium text-foreground truncate">{name}</span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
