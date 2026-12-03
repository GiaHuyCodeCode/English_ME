'use client';

import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { getGhostPaceConfig, saveAutoAdvanceTiming } from '@/lib/local-store';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';

const toSeconds = (ms: number) => String(ms / 1000);

export default function TeacherSettingsPage() {
  const { isUnlocked, setIsUnlocked, isSyncing, setIsSyncing, isRefreshing, refreshData } = useTeacherData();
  const [wrongSec, setWrongSec] = useState(() => toSeconds(getGhostPaceConfig().wrongReadMs));
  const [correctSec, setCorrectSec] = useState(() => toSeconds(getGhostPaceConfig().correctAdvanceMs));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Show the server values once the data has loaded.
  useEffect(() => {
    const cfg = getGhostPaceConfig();
    setWrongSec(toSeconds(cfg.wrongReadMs));
    setCorrectSec(toSeconds(cfg.correctAdvanceMs));
  }, [isRefreshing]);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const wrong = Number(wrongSec);
  const correct = Number(correctSec);
  const valid = (v: number) => Number.isFinite(v) && v >= 0.3 && v <= 10;
  const rangeError = 'Nhập từ 0.3 đến 10 giây.';

  const save = async () => {
    setStatus('saving');
    try {
      const cfg = await saveAutoAdvanceTiming({ wrongReadMs: wrong * 1000, correctAdvanceMs: correct * 1000 });
      setWrongSec(toSeconds(cfg.wrongReadMs));
      setCorrectSec(toSeconds(cfg.correctAdvanceMs));
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="space-y-6">
      <TeacherHeader
        title="Cài đặt"
        description="Điều chỉnh nhịp tự động chuyển câu trong bài luyện của học viên."
        isSyncing={isSyncing}
        isRefreshing={isRefreshing}
        setIsSyncing={setIsSyncing}
        refreshData={refreshData}
        onLock={() => setIsUnlocked(false)}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-4 w-4" aria-hidden="true" />
            Tự động chuyển câu
          </CardTitle>
          <CardDescription>
            Học viên không cần bấm “Tiếp”. Khi trả lời đúng ở chế độ có chiến đấu, câu mới hiện ra ngay sau khi chibi đánh xong.
          </CardDescription>
        </CardHeader>

        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (valid(wrong) && valid(correct)) void save();
          }}
        >
          <Field
            label="Chờ sau khi trả lời sai (giây)"
            htmlFor="wrong-read"
            hint="Thời gian để học viên đọc đáp án đúng. Áp dụng cho Trắc nghiệm từ vựng."
            error={valid(wrong) ? undefined : rangeError}
          >
            <Input
              id="wrong-read"
              type="number"
              inputMode="decimal"
              min={0.3}
              max={10}
              step={0.1}
              value={wrongSec}
              error={!valid(wrong)}
              onChange={(event) => { setWrongSec(event.target.value); setStatus('idle'); }}
            />
          </Field>
          <Field
            label="Chờ sau khi trả lời đúng (giây)"
            htmlFor="correct-advance"
            hint="Áp dụng cho chế độ không có chiến đấu, như Đồng nghĩa."
            error={valid(correct) ? undefined : rangeError}
          >
            <Input
              id="correct-advance"
              type="number"
              inputMode="decimal"
              min={0.3}
              max={10}
              step={0.1}
              value={correctSec}
              error={!valid(correct)}
              onChange={(event) => { setCorrectSec(event.target.value); setStatus('idle'); }}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" className="min-h-[44px]" disabled={status === 'saving' || !valid(wrong) || !valid(correct)}>
              {status === 'saving' ? 'Đang lưu…' : 'Lưu cài đặt'}
            </Button>
            <p role="status" className="text-sm">
              {status === 'saved' && <span className="text-success">Đã lưu. Học viên nhận cài đặt mới ở lần tải trang kế tiếp.</span>}
              {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
            </p>
          </div>
        </form>
      </Card>
    </div>
  );
}
