'use client';

import { useEffect, useState } from 'react';
import { Route } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { getCatchupSummary, getGhostPaceConfig, getStudents, isPersonalStudent, saveSrsSettings, setStudentSrsMode } from '@/lib/local-store';
import { StudentNameLink } from '@/components/teacher/student/StudentNameLink';
import type { CatchupSummaryRow } from '@/lib/types';
import { validateCatchupLimits } from '@/lib/srs-settings';

type Status = 'idle' | 'saving' | 'saved' | 'error';
type Mode = 'class' | 'personal';

/** Teacher setting: each student follows the class calendar or their own path (chosen per student), plus the catch-up caps. */
export default function SrsModeCard({ refreshKey }: { refreshKey?: unknown }) {
  const [students, setStudents] = useState(() => getStudents());
  const [savingId, setSavingId] = useState<string | null>(null);
  const mode: Mode = students.some((st) => isPersonalStudent(st)) ? 'personal' : 'class';
  const [maxAssignments, setMaxAssignments] = useState('3');
  const [maxWords, setMaxWords] = useState('24');
  const [status, setStatus] = useState<Status>('idle');
  const [rows, setRows] = useState<CatchupSummaryRow[]>([]);

  useEffect(() => {
    const cfg = getGhostPaceConfig();
    setStudents(getStudents());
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

  const save = async () => {
    if (!limits.ok) return;
    setStatus('saving');
    try {
      await saveSrsSettings({ catchupMaxAssignments: Number(maxAssignments), catchupMaxWords: Number(maxWords) });
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  const changeStudent = async (id: string, next: Mode) => {
    setSavingId(id);
    try {
      await setStudentSrsMode(id, next);
      setStudents(getStudents());
      setStatus('idle');
    } catch {
      setStatus('error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Card>
      <CardHeader><div>
        <CardTitle className="flex items-center gap-2"><Route className="h-4 w-4" aria-hidden="true" /> Chế độ ôn tập SRS</CardTitle>
        <CardDescription>Chọn cách ôn từ vựng cho từng học viên. Đổi chế độ không làm mất tiến độ đã có của học viên.</CardDescription>
      </div></CardHeader>

      <ul className="space-y-2">
        {students.map((st) => {
          const personal = isPersonalStudent(st);
          return (
            <li key={st.id} className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
              <span className="text-sm font-semibold">{st.name}</span>
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only">Chế độ SRS của {st.name}</span>
                <select
                  className="min-h-[36px] rounded-md border border-border bg-background px-2"
                  value={personal ? 'personal' : 'class'}
                  disabled={savingId === st.id}
                  onChange={(e) => void changeStudent(st.id, e.target.value as Mode)}
                >
                  <option value="class">Theo lớp</option>
                  <option value="personal">Lộ trình cá nhân</option>
                </select>
              </label>
            </li>
          );
        })}
        {students.length === 0 && <li className="text-sm text-muted-foreground">Chưa có học viên.</li>}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        Theo lớp: ôn theo lịch chung của lớp, nhận mọi bài như thường. Lộ trình cá nhân: dùng được cho cả học viên cũ và mới. Bài ôn SR tính theo ngày em thật sự nộp: ôn trễ thì các lần ôn sau của những từ đó lùi theo. Bài giao trước ngày em vào lớp được giao dần dạng bài bù.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field htmlFor="catchup-max-assignments" label="Số bài bù tối đa" hint="Bài bù em có cùng lúc (1 đến 10).">
          <Input id="catchup-max-assignments" type="number" inputMode="numeric" min={1} max={10} value={maxAssignments}
            onChange={(e) => setMaxAssignments(e.target.value)} />
        </Field>
        <Field htmlFor="catchup-max-words" label="Số từ bù tối đa" hint="Tổng từ của các bài từ vựng bù đang mở (1 đến 200, 24 từ ≈ 1 bài).">
          <Input id="catchup-max-words" type="number" inputMode="numeric" min={1} max={200} value={maxWords}
            onChange={(e) => setMaxWords(e.target.value)} />
        </Field>
      </div>
      {(
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="button" disabled={!limits.ok || status === 'saving'} onClick={() => void save()}>Lưu giới hạn</Button>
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
