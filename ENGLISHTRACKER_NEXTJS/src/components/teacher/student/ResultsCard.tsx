'use client';

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatTile } from '@/components/ui/stat-tile';
import { BAR_CURSOR, CHART_TOOLTIP } from '@/lib/chart-tooltip';

interface Props {
  scores: { day: string; score: number | null }[];
  skills: { skill: string; avg: number; count: number }[];
  weekly: { week: string; minutes: number }[];
  vsClass: { scoreDelta: number | null; timeDeltaPct: number | null };
}

const ddmm = (ymd: string) => ymd.split('-').reverse().slice(0, 2).join('/');
const signed = (n: number, unit = '') => `${n > 0 ? '+' : ''}${n}${unit}`;

export function ResultsCard({ scores, skills, weekly, vsClass }: Props) {
  const hasScores = scores.some((s) => s.score !== null);
  const scoreData = scores.map((s) => ({ ...s, label: ddmm(s.day) }));
  const weeklyData = weekly.map((w) => ({ ...w, label: ddmm(w.week) }));
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Kết quả</CardTitle>
          <CardDescription>Điểm theo ngày, điểm theo kỹ năng, số phút học mỗi tuần và so với lớp.</CardDescription>
        </div>
      </CardHeader>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatTile label="Điểm so với lớp" value={vsClass.scoreDelta === null ? '—' : signed(vsClass.scoreDelta)} context="điểm trung bình" />
        <StatTile label="Thời gian so với lớp" value={vsClass.timeDeltaPct === null ? '—' : signed(vsClass.timeDeltaPct, '%')} context="tổng phút học" />
      </div>
      {!hasScores ? (
        <p className="text-sm text-muted-foreground py-6 text-center">Chưa có dữ liệu điểm.</p>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={scoreData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis domain={[0, 100]} />
              <Tooltip {...CHART_TOOLTIP} />
              <Line type="monotone" dataKey="score" name="Điểm" stroke="currentColor" connectNulls dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div>
          <p className="text-xs text-muted-foreground mb-2">Điểm trung bình theo kỹ năng</p>
          {skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có dữ liệu.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {skills.map((s) => (
                <li key={s.skill} className="flex justify-between">
                  <span>{s.skill}</span>
                  <span className="font-mono tabular-nums">{s.avg} · {s.count} bài</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="h-40">
          <p className="text-xs text-muted-foreground mb-2">Số phút học mỗi tuần (bắt đầu từ thứ Hai)</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip {...CHART_TOOLTIP} cursor={BAR_CURSOR} />
              <Bar dataKey="minutes" name="Phút" fill="currentColor" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
