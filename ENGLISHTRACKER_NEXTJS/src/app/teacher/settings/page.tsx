'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, Timer } from 'lucide-react';
import { getGhostPaceConfig, saveAutoAdvanceTiming, saveAutoSrSetting } from '@/lib/local-store';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import BattleTuningCard from '@/components/teacher/BattleTuningCard';
import SrsModeCard from '@/components/teacher/SrsModeCard';
import PixelStyleCard from '@/components/teacher/PixelStyleCard';
import GachaSettingsCard from '@/components/teacher/GachaSettingsCard';
import GachaTestToolsCard from '@/components/teacher/GachaTestToolsCard';

const toSeconds = (ms: number) => String(ms / 1000);

export default function TeacherSettingsPage() {
  const { isUnlocked, setIsUnlocked, isSyncing, setIsSyncing, isRefreshing, refreshData } = useTeacherData();
  const [wrongSec, setWrongSec] = useState(() => toSeconds(getGhostPaceConfig().wrongReadMs));
  const [correctSec, setCorrectSec] = useState(() => toSeconds(getGhostPaceConfig().correctAdvanceMs));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [autoSr, setAutoSr] = useState(() => Boolean(getGhostPaceConfig().autoSrEnabled));
  const [autoSrSince, setAutoSrSince] = useState(() => getGhostPaceConfig().autoSrSince ?? null);
  const [autoSrStatus, setAutoSrStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Show the server values once the data has loaded.
  useEffect(() => {
    const cfg = getGhostPaceConfig();
    setWrongSec(toSeconds(cfg.wrongReadMs));
    setCorrectSec(toSeconds(cfg.correctAdvanceMs));
    setAutoSr(Boolean(cfg.autoSrEnabled));
    setAutoSrSince(cfg.autoSrSince ?? null);
  }, [isRefreshing]);

  const toggleAutoSr = async (next: boolean) => {
    const previous = autoSr;
    setAutoSr(next);
    setAutoSrStatus('saving');
    try {
      const cfg = await saveAutoSrSetting(next);
      setAutoSr(Boolean(cfg.autoSrEnabled));
      setAutoSrSince(cfg.autoSrSince ?? null);
      setAutoSrStatus('saved');
    } catch {
      setAutoSr(previous);
      setAutoSrStatus('error');
    }
  };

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
        description="Điều chỉnh nhịp tự động chuyển câu, cách xuất bài Spaced Repetition và nhịp trận đấu cho học viên."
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            Tự động xuất bài Spaced Repetition
          </CardTitle>
          <CardDescription>
            Khi bật, bài ôn SR tự xuất hiện cho học viên đúng ngày trong kế hoạch, không cần bạn bấm duyệt ở trang Bài tập.
            Khi tắt, bài SR chỉ xuất hiện sau khi bạn duyệt như hiện nay.
          </CardDescription>
        </CardHeader>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={autoSr}
              aria-label="Tự động xuất bài Spaced Repetition"
              disabled={autoSrStatus === 'saving'}
              onClick={() => void toggleAutoSr(!autoSr)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 ${autoSr ? 'border-success bg-success' : 'border-border bg-rail'}`}
            >
              <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${autoSr ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-sm font-semibold">{autoSr ? 'Đang bật' : 'Đang tắt'}</span>
          </label>
          <p role="status" className="text-sm">
            {autoSrStatus === 'saving' && <span className="text-muted-foreground">Đang lưu…</span>}
            {autoSrStatus === 'saved' && (
              <span className="text-success">
                {autoSr ? 'Đã bật. Bài SR của hôm nay sẽ xuất hiện trong vòng 1 phút.' : 'Đã tắt. Bài SR mới sẽ chờ bạn duyệt.'}
              </span>
            )}
            {autoSrStatus === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
          </p>
        </div>
        {autoSr && autoSrSince && (
          <p className="mt-3 text-xs text-muted-foreground">
            Bật từ ngày {autoSrSince.split('-').reverse().join('/')}. Các ngày ôn trước đó mà bạn chưa duyệt sẽ không tự xuất
            (tránh dồn bài cũ cho học viên). Bạn vẫn có thể duyệt chúng thủ công ở trang Bài tập.
          </p>
        )}
      </Card>

      <SrsModeCard refreshKey={isRefreshing} />

      <PixelStyleCard />

      <GachaSettingsCard refreshKey={isRefreshing} />

      <GachaTestToolsCard refreshKey={isRefreshing} />

      <BattleTuningCard refreshKey={isRefreshing} />
    </div>
  );
}
