'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, Timer } from 'lucide-react';
import { getGhostPaceConfig, saveAutoAdvanceTiming, saveAutoSrSetting } from '@/lib/local-store';
import {
  TYPING_ADVANCE_MAX_MS,
  TYPING_ADVANCE_MIN_MS,
  TYPING_ADVANCE_OPTIONS,
  clampTypingAdvanceMs,
  normalizeTypingAdvance,
} from '@/lib/typing-advance';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import BattleTuningCard from '@/components/teacher/BattleTuningCard';
import SrsModeCard from '@/components/teacher/SrsModeCard';
import GachaSettingsCard from '@/components/teacher/GachaSettingsCard';
import GachaTestToolsCard from '@/components/teacher/GachaTestToolsCard';

const toSeconds = (ms: number) => String(ms / 1000);

export default function TeacherSettingsPage() {
  const { isUnlocked, setIsUnlocked, isSyncing, setIsSyncing, isRefreshing, refreshData } = useTeacherData();
  const [wrongSec, setWrongSec] = useState(() => toSeconds(getGhostPaceConfig().wrongReadMs));
  const [correctSec, setCorrectSec] = useState(() => toSeconds(getGhostPaceConfig().correctAdvanceMs));
  const [typingLevel, setTypingLevel] = useState(() => normalizeTypingAdvance(getGhostPaceConfig().typingAdvance));
  const [typingSec, setTypingSec] = useState(() => toSeconds(clampTypingAdvanceMs(getGhostPaceConfig().typingAdvanceMs)));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [autoSr, setAutoSr] = useState(() => Boolean(getGhostPaceConfig().autoSrEnabled));
  const [autoSrSince, setAutoSrSince] = useState(() => getGhostPaceConfig().autoSrSince ?? null);
  const [autoSrStatus, setAutoSrStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Show the server values once the data has loaded.
  useEffect(() => {
    const cfg = getGhostPaceConfig();
    setWrongSec(toSeconds(cfg.wrongReadMs));
    setCorrectSec(toSeconds(cfg.correctAdvanceMs));
    setTypingLevel(normalizeTypingAdvance(cfg.typingAdvance));
    setTypingSec(toSeconds(clampTypingAdvanceMs(cfg.typingAdvanceMs)));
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

  const typing = Number(typingSec);
  const typingMin = TYPING_ADVANCE_MIN_MS / 1000;
  const typingMax = TYPING_ADVANCE_MAX_MS / 1000;
  const typingValid = Number.isFinite(typing) && typing >= typingMin && typing <= typingMax;
  // A bad number only matters while its field is on screen.
  const allValid = valid(wrong) && valid(correct) && (typingLevel !== 'custom' || typingValid);

  const save = async () => {
    setStatus('saving');
    try {
      const cfg = await saveAutoAdvanceTiming({
        wrongReadMs: wrong * 1000,
        correctAdvanceMs: correct * 1000,
        typingAdvance: typingLevel,
        typingAdvanceMs: typingValid ? typing * 1000 : undefined,
      });
      setWrongSec(toSeconds(cfg.wrongReadMs));
      setCorrectSec(toSeconds(cfg.correctAdvanceMs));
      setTypingSec(toSeconds(clampTypingAdvanceMs(cfg.typingAdvanceMs)));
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
        <CardHeader><div>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-4 w-4" aria-hidden="true" />
            Tự động chuyển câu
          </CardTitle>
          <CardDescription>
            Chọn nhịp sang từ mới của màn Gõ từ và thời gian chờ của các chế độ khác. Bấm Enter luôn sang ngay.
          </CardDescription>
        </div></CardHeader>

        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (allValid) void save();
          }}
        >
          <div className="space-y-2 sm:col-span-2">
            <span className="block text-sm font-semibold">Gõ từ: sang từ mới sau khi gõ đúng</span>
            <div role="radiogroup" aria-label="Gõ từ: sang từ mới sau khi gõ đúng" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {TYPING_ADVANCE_OPTIONS.map((option) => {
                const active = typingLevel === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => { setTypingLevel(option.value); setStatus('idle'); }}
                    className={`flex min-h-[44px] cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary'
                        : 'border-border bg-surface text-muted-foreground hover:bg-rail hover:text-foreground'
                    }`}
                  >
                    <span className="text-sm font-semibold">{option.label}</span>
                    <span className="mt-0.5 text-xs opacity-80">{option.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {typingLevel === 'custom' && (
            <div className="sm:col-span-2">
              <Field
                label="Thời gian từ lúc gõ đúng đến từ mới (giây)"
                htmlFor="typing-advance"
                hint="Ngắn hơn trận đánh thì phần hoạt cảnh còn lại được bỏ qua. Dưới 2 giây có thể chưa nghe hết từ."
                error={typingValid ? undefined : `Nhập từ ${typingMin} đến ${typingMax} giây.`}
              >
                <Input
                  id="typing-advance"
                  type="number"
                  inputMode="decimal"
                  min={typingMin}
                  max={typingMax}
                  step={0.5}
                  value={typingSec}
                  error={!typingValid}
                  onChange={(event) => { setTypingSec(event.target.value); setStatus('idle'); }}
                />
              </Field>
            </div>
          )}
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
            <Button type="submit" className="min-h-[44px]" disabled={status === 'saving' || !allValid}>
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
        <CardHeader><div>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            Tự động xuất bài Spaced Repetition
          </CardTitle>
          <CardDescription>
            Khi bật, bài ôn SR tự xuất hiện cho học viên đúng ngày trong kế hoạch, không cần bạn bấm duyệt ở trang Bài tập.
            Khi tắt, bài SR chỉ xuất hiện sau khi bạn duyệt như hiện nay.
          </CardDescription>
        </div></CardHeader>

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

      <GachaSettingsCard refreshKey={isRefreshing} />

      <GachaTestToolsCard refreshKey={isRefreshing} />

      <BattleTuningCard refreshKey={isRefreshing} />
    </div>
  );
}
