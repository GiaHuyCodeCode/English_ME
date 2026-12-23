'use client';

import { useEffect, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { bffFetch } from '@/lib/api-client';
import { gachaApi } from '@/lib/gacha/api';
import type { Student } from '@/lib/types';

const PRESETS = [100, 500, 1000, 5000];

/** Teacher test tools for Túi Mê: give coins to a student and wipe their heroes so the gacha can be rolled again. */
export default function GachaTestToolsCard({ refreshKey }: { refreshKey?: unknown }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState('');
  const [amount, setAmount] = useState(500);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let alive = true;
    bffFetch<Student[]>('/api/students')
      .then((list) => {
        if (!alive) return;
        setStudents(list);
        setStudentId((cur) => cur || list[0]?.id || '');
      })
      .catch(() => alive && setMessage({ kind: 'error', text: 'Không tải được danh sách học viên.' }));
    return () => { alive = false; };
  }, [refreshKey]);

  const name = students.find((s) => s.id === studentId)?.name ?? '';

  const run = async (task: () => Promise<string>) => {
    setBusy(true);
    setMessage(null);
    try {
      setMessage({ kind: 'ok', text: await task() });
    } catch {
      setMessage({ kind: 'error', text: 'Chưa thực hiện được. Kiểm tra kết nối rồi thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  const grant = () => run(async () => {
    const { coins } = await gachaApi.adminGrantCoins(studentId, amount);
    return `${name} hiện có ${coins} coin.`;
  });

  const reset = () => {
    if (!window.confirm(`Xoá toàn bộ nhân vật của ${name} và cho mở lại túi khởi đầu? Coin được giữ nguyên.`)) return;
    void run(async () => {
      await gachaApi.adminResetHeroes(studentId);
      return `Đã reset nhân vật của ${name}.`;
    });
  };

  const disabled = busy || !studentId;

  return (
    <Card>
      <CardHeader><div>
        <CardTitle className="flex items-center gap-2"><FlaskConical className="h-4 w-4" aria-hidden="true" /> Công cụ test Gacha</CardTitle>
        <CardDescription>
          Cho coin hoặc xoá hết nhân vật của một học viên để quay thử lại từ đầu. Số âm sẽ trừ coin.
        </CardDescription>
      </div></CardHeader>

      <div className="space-y-4">
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Học viên</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Học viên">
            {students.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={s.id === studentId}
                onClick={() => setStudentId(s.id)}
                className={`min-h-[44px] rounded-md border px-4 text-sm font-semibold ${s.id === studentId ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-rail'}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <label htmlFor="gacha-test-amount" className="text-sm font-semibold">Số coin</label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="gacha-test-amount"
              type="number"
              step={1}
              value={amount}
              onChange={(e) => setAmount(Math.trunc(Number(e.target.value)) || 0)}
              className="h-10 w-28 rounded-md border border-border bg-surface px-3 text-sm"
            />
            {PRESETS.map((p) => (
              <button key={p} type="button" onClick={() => setAmount(p)} className="h-10 rounded-md border border-border px-3 text-sm hover:bg-rail">
                +{p}
              </button>
            ))}
            <button
              type="button"
              disabled={disabled || amount === 0}
              onClick={() => void grant()}
              className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {amount < 0 ? 'Trừ coin' : 'Cho coin'}
            </button>
          </div>
        </div>

        <div>
          <button
            type="button"
            disabled={disabled}
            onClick={reset}
            className="h-10 rounded-md border border-destructive px-4 text-sm font-semibold text-destructive disabled:opacity-60"
          >
            Reset nhân vật
          </button>
          <p className="mt-1 text-xs text-muted-foreground">Xoá hero, lịch sử mở túi, pity và cho chọn lại túi khởi đầu. Coin giữ nguyên.</p>
        </div>

        <p role="status" className="text-sm">
          {message?.kind === 'ok' && <span className="text-success">{message.text}</span>}
          {message?.kind === 'error' && <span className="text-destructive">{message.text}</span>}
        </p>
      </div>
    </Card>
  );
}
