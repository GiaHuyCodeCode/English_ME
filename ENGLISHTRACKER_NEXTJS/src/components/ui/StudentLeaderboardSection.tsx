'use client';

import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Swords } from 'lucide-react';
import { fetchClassLeaderboard } from '@/lib/local-store';
import type { ClassLeaderboardResponse } from '@/lib/types';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

interface Props {
  currentStudentName: string;
}

type TabType = 'hardworking' | 'improvement';
type TimeRangeType = 'week' | 'month' | 'all';

export function StudentLeaderboardSection({ currentStudentName }: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('hardworking');
  const [timeRange, setTimeRange] = useState<TimeRangeType>('week');
  const [currentRefDate, setCurrentRefDate] = useState<Date>(new Date());
  const [data, setData] = useState<ClassLeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    const d = currentRefDate;
    const ref = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    fetchClassLeaderboard(timeRange, ref)
      .then((res) => alive && setData(res))
      .catch(() => alive && setError(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [timeRange, currentRefDate, currentStudentName]);

  const handlePrev = () => {
    const nextD = new Date(currentRefDate);
    if (timeRange === 'week') nextD.setDate(nextD.getDate() - 7);
    else if (timeRange === 'month') nextD.setMonth(nextD.getMonth() - 1);
    setCurrentRefDate(nextD);
  };

  const handleNext = () => {
    const nextD = new Date(currentRefDate);
    if (timeRange === 'week') nextD.setDate(nextD.getDate() + 7);
    else if (timeRange === 'month') nextD.setMonth(nextD.getMonth() + 1);
    setCurrentRefDate(nextD);
  };

  const rangeLabel = useMemo(() => {
    if (timeRange === 'week') {
      const d = new Date(currentRefDate);
      const dayOfWeek = d.getDay();
      const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      const fmt = (dt: Date) => `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
      return `${fmt(monday)} – ${fmt(sunday)}`;
    }
    if (timeRange === 'month') {
      return `Tháng ${String(currentRefDate.getMonth() + 1).padStart(2, '0')}/${currentRefDate.getFullYear()}`;
    }
    return 'Toàn thời gian';
  }, [currentRefDate, timeRange]);

  const sortedList = useMemo(() => {
    const list = [...(data?.players ?? [])];
    if (activeTab === 'hardworking') {
      return list.sort((a, b) =>
        b.submissionCount !== a.submissionCount ? b.submissionCount - a.submissionCount : b.avgScore - a.avgScore
      );
    }
    return list.sort((a, b) =>
      b.avgScore !== a.avgScore
        ? b.avgScore - a.avgScore
        : b.submissionCount !== a.submissionCount
          ? b.submissionCount - a.submissionCount
          : b.improvement - a.improvement
    );
  }, [data, activeTab]);

  const podium = data?.podium ?? [];
  const podiumOrder = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;
  const bars = data?.weeklyDailyBars ?? [];
  const maxBar = Math.max(1, ...bars.map((b) => b.submissionCount));
  const ov = data?.overview;
  const challenge = data?.challenge;

  return (
    <Card>
      <CardHeader className="flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <CardTitle>Xếp hạng lớp học</CardTitle>
          <CardDescription>So sánh số lượt hoàn thành và điểm trung bình trong kỳ.</CardDescription>
        </div>

        <Tabs
          variant="segmented"
          ariaLabel="Tiêu chí xếp hạng"
          value={activeTab}
          onChange={(v) => setActiveTab(v as TabType)}
          items={[
            { id: 'hardworking', label: 'Số bài nộp' },
            { id: 'improvement', label: 'Điểm trung bình' },
          ]}
        />
      </CardHeader>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <Tabs
          variant="segmented"
          ariaLabel="Kỳ xếp hạng"
          value={timeRange}
          onChange={(v) => setTimeRange(v as TimeRangeType)}
          items={[
            { id: 'week', label: 'Tuần' },
            { id: 'month', label: 'Tháng' },
            { id: 'all', label: 'Tất cả' },
          ]}
        />

        {timeRange !== 'all' && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-sm" onClick={handlePrev} aria-label="Kỳ trước">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-mono font-medium px-3 py-1.5 min-w-[130px] text-center bg-rail rounded-md border border-border text-secondary-foreground tabular-nums">
              {rangeLabel}
            </span>
            <Button variant="outline" size="icon-sm" onClick={handleNext} aria-label="Kỳ sau">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {challenge && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-warning/50 bg-warning/10 px-4 py-3">
          <p className="text-sm">
            <Swords className="inline h-4 w-4 mr-1.5" aria-hidden="true" />
            <strong>{challenge.title}</strong> · cần thêm{' '}
            <strong className="tabular-nums">{challenge.pointsNeeded}</strong> {challenge.metric} để vượt{' '}
            {challenge.targetStudentName}.
          </p>
        </div>
      )}

      {ov && (
        <div className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          {[
            ['Hoạt động', `${ov.activeThisWeekCount}/${ov.totalStudents}`],
            ['Điểm TB lớp', `${Math.round(ov.classAvgScore)}`],
            ['Hoàn thành', `${Math.round(ov.completionRate)}%`],
            ['Lượt nộp', `${ov.totalSubmissions}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md border border-border bg-rail/40 px-2 py-2">
              <div className="text-base font-mono font-semibold tabular-nums">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      )}

      {podiumOrder.length > 0 && (
        <div className="mb-4 flex items-end justify-center gap-3" aria-label="Podium Top 3">
          {podiumOrder.map((p) => {
            const h = p.rank === 1 ? 'h-24' : p.rank === 2 ? 'h-16' : 'h-12';
            return (
              <div key={p.studentId} className="flex flex-col items-center w-24">
                <div className="h-11 w-9 rounded-md bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center overflow-hidden">
                  <PixelCharacter studentName={p.studentName} direction="down" scale={1.4} />
                </div>
                <span className="text-xs font-medium truncate max-w-full mt-1">{p.studentName}</span>
                <div className={cn('w-full mt-1 rounded-t-md bg-primary/20 border border-border flex items-center justify-center font-mono font-semibold', h)}>
                  #{p.rank}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {timeRange === 'week' && bars.length > 0 && (
        <div className="mb-4 flex items-end gap-1.5 h-20" aria-label="Lượt nộp theo ngày trong tuần">
          {bars.map((b) => (
            <div key={b.date} className="flex-1 flex flex-col items-center justify-end h-full">
              <div
                className="w-full rounded-t bg-primary/60"
                style={{ height: `${(b.submissionCount / maxBar) * 100}%`, minHeight: b.submissionCount ? 4 : 0 }}
                title={`${b.submissionCount} bài · TB ${Math.round(b.avgScore)}đ`}
              />
              <span className="text-[10px] text-muted-foreground mt-1">{b.label}</span>
            </div>
          ))}
        </div>
      )}

      {loading && !data ? (
        <EmptyState title="Đang tải bảng xếp hạng…" description="" />
      ) : error ? (
        <EmptyState title="Không tải được bảng xếp hạng" description="Vui lòng thử lại sau." />
      ) : sortedList.length === 0 ? (
        <EmptyState
          title="Chưa có dữ liệu xếp hạng"
          description={`Chưa có bài nộp hợp lệ trong ${rangeLabel.toLowerCase()}.`}
        />
      ) : (
        <div className="divide-y divide-border rounded-md border border-border overflow-hidden">
          {sortedList.map((item, index) => {
            const isSelf = item.isCurrentPlayer || item.studentName === currentStudentName;
            const hasActivity = item.submissionCount > 0;

            return (
              <div
                key={item.studentId}
                className={cn(
                  'flex items-center justify-between gap-3 px-4 py-3',
                  isSelf ? 'bg-primary/10' : 'bg-rail/40'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      'w-7 text-center font-mono text-xs font-semibold tabular-nums shrink-0',
                      index === 0 ? 'text-warning' : 'text-muted-foreground'
                    )}
                  >
                    #{index + 1}
                  </span>

                  <div className="h-11 w-9 rounded-md bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0 overflow-hidden">
                    <PixelCharacter studentName={item.studentName} direction="down" scale={1.4} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">{item.studentName}</span>
                      {isSelf && <Badge variant="accent">Bạn</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {hasActivity
                        ? `${item.submissionCount} bài nộp · Điểm TB ${item.avgScore}đ`
                        : 'Chưa có bài nộp trong kỳ này'}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {activeTab === 'hardworking' ? (
                    <span className="text-sm font-mono font-semibold text-foreground tabular-nums">
                      {item.submissionCount} <span className="text-xs font-normal text-muted-foreground">bài</span>
                    </span>
                  ) : (
                    <span className="text-sm font-mono font-semibold text-foreground tabular-nums">
                      {item.avgScore} <span className="text-xs font-normal text-muted-foreground">điểm</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
