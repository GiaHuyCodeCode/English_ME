'use client';

import { useEffect, useState } from 'react';
import { Route } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { getCatchupSummary, getGhostPaceConfig, saveSrsSettings } from '@/lib/local-store';
import { StudentNameLink } from '@/components/teacher/student/StudentNameLink';
import type { CatchupSummaryRow } from '@/lib/types';
import { validateCatchupLimits } from '@/lib/srs-settings';

type Status = 'idle' | 'saving' | 'saved' | 'error';
type Mode = 'class' | 'personal';

const MODES: { value: Mode; label: string; hint: string }[] = [
  { value: 'class', label: 'Theo lớp', hint: 'Cả lớp ôn cùng ngày theo lịch chung. Học viên vào muộn theo lịch đó như hiện nay.' },
  {
    value: 'personal',
    label: 'Theo lộ trình cá nhân',
    hint: 'Mỗi em ôn theo ngày em nộp bài thật (làm trễ thì các mốc sau dịch theo). Học viên vào muộn được giao dần bài cũ để theo kịp.',
  },
];

/** Teacher setting: SRS by the class calendar or by each student's own path, plus the catch-up lesson caps. */
export default function SrsModeCard({ refreshKey }: { refreshKey?: unknown }) {
  const [mode, setMode] = useState<Mode>('class');
  const [maxAssignments, setMaxAssignments] = useState('3');
  const [maxWords, setMaxWords] = useState('24');
  const [status, setStatus] = useState<Status>('idle');
  const [rows, setRows] = useState<CatchupSummaryRow[]>([]);

  useEffect(() => {
    const cfg = getGhostPaceConfig();
    setMode(cfg.srsMode === 'personal' ? 'personal' : 'class');
    setMaxAssignments(String(cfg.catchupMaxAssignments ?? 3));
    setMaxWords(String(cfg.catchupMaxWords ?? 24));
  }, [refreshKey]);

  useEffect(() => {
    if (mode !== 'personal') { setRows([]); return; }
    let alive = true;
    getCatchupSummary().then((r) => { if (alive) setRows(r); }).catch(() => { if (alive) setRows([]); });
    return () => { alive = false; };
  }, [mode, status, refreshKey]);

  const limits = validateCatchupLimits(Number(maxAssignments), Number(maxWords));

  const save = async (nextMode: Mode) => {
    if (nextMode === 'personal' && !limits.ok) return;
    const previous = mode;
    setMode(nextMode);
    setStatus('saving');
    try {
      const cfg = await saveSrsSettings({
        srsMode: nextMode,
        ...(limits.ok ? { catchupMaxAssignments: Number(maxAssignments), catchupMaxWords: Number(maxWords) } : {}),
      });
      setMode(cfg.srsMode === 'personal' ? 'personal' : 'class');
      setStatus('saved');
    } catch {
      setMode(previous);
      setStatus('error');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Route className="h-4 w-4" aria-hidden="true" /> Chế độ ôn tập SRS</CardTitle>
        <CardDescription>Chọn cách cả lớp ôn từ vựng. Đổi chế độ không làm mất tiến độ đã có của học viên.</CardDescription>
      </CardHeader>

      <fieldset className="space-y-2">
        <legend className="sr-only">Chế độ SRS</legend>
        {MODES.map((m) => (
          <label key={m.value} className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
            <input
              type="radio"
              name="srs-mode"
              className="mt-1"
              checked={mode === m.value}
              disabled={status === 'saving' || (m.value === 'personal' && !limits.ok)}
              onChange={() => void save(m.value)}
            />
            <span>
              <span className="block text-sm font-semibold">{m.label}</span>
              <span className="block text-xs text-muted-foreground">{m.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field htmlFor="catchup-max-assignments" label="Số bài bù tối đa" hint="Bài bù em có cùng lúc (1 đến 10).">
          <Input id="catchup-max-assignments" type="number" inputMode="numeric" min={1} max={10} value={maxAssignments}
            disabled={mode !== 'personal'} onChange={(e) => setMaxAssignments(e.target.value)} />
        </Field>
        <Field htmlFor="catchup-max-words" label="Số từ bù tối đa" hint="Tổng từ của các bài từ vựng bù đang mở (1 đến 200, 24 từ ≈ 1 bài).">
          <Input id="catchup-max-words" type="number" inputMode="numeric" min={1} max={200} value={maxWords}
            disabled={mode !== 'personal'} onChange={(e) => setMaxWords(e.target.value)} />
        </Field>
      </div>
      {mode === 'personal' && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="button" disabled={!limits.ok || status === 'saving'} onClick={() => void save('personal')}>Lưu giới hạn</Button>
          <p role="status" className="text-sm">
            {!limits.ok && <span className="text-destructive">{limits.error}</span>}
            {limits.ok && status === 'saving' && <span className="text-muted-foreground">Đang lưu…</span>}
            {limits.ok && status === 'saved' && <span className="text-success">Đã lưu.</span>}
            {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
          </p>
        </div>
      )}

      {mode === 'personal' && rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="mb-1 text-left text-xs text-muted-foreground">Tiến độ bắt kịp của từng học viên</caption>
            <thead><tr className="text-xs text-muted-foreground">
              <th className="py-1 pr-3 font-medium">Học viên</th>
              <th className="py-1 pr-3 font-medium">Bài bù đang mở</th>
              <th className="py-1 pr-3 font-medium">Còn lại</th>
              <th className="py-1 font-medium">Thẻ ôn trễ</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.studentId} className="border-t border-border">
                  <td className="py-1 pr-3"><StudentNameLink name={r.studentName} id={r.studentId} /></td>
                  <td className="py-1 pr-3">{r.open}</td>
                  <td className="py-1 pr-3">{r.remaining}</td>
                  <td className="py-1">{r.overdueReviews}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
