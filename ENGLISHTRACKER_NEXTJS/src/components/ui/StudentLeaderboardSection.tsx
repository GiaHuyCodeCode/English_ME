'use client';

import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getSubmissions,
  getStudentNames,
  getStudentAvatar,
  getStudentColors,
} from '@/lib/local-store';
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

interface LeaderboardItem {
  studentName: string;
  submissionCount: number;
  avgScore: number;
  initialScore: number;
  latestScore: number;
  improvement: number;
}

export function StudentLeaderboardSection({ currentStudentName }: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('hardworking');
  const [timeRange, setTimeRange] = useState<TimeRangeType>('week');
  const [currentRefDate, setCurrentRefDate] = useState<Date>(new Date());
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setRefreshKey((prev) => prev + 1);
  }, [currentStudentName]);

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

  const leaderboardData = useMemo(() => {
    const allSubs = getSubmissions();
    const studentNames = getStudentNames();

    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (timeRange === 'week') {
      const d = new Date(currentRefDate);
      const dayOfWeek = d.getDay();
      const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      startDate = new Date(d.setDate(diff));
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (timeRange === 'month') {
      startDate = new Date(currentRefDate.getFullYear(), currentRefDate.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(currentRefDate.getFullYear(), currentRefDate.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const filteredSubs = allSubs.filter((s) => {
      if (!s.id || Number(s.durationMs) === 0 || !s.submittedAt) return false;
      const subTime = new Date(s.submittedAt).getTime();
      if (isNaN(subTime)) return false;
      if (startDate && subTime < startDate.getTime()) return false;
      if (endDate && subTime > endDate.getTime()) return false;
      return true;
    });

    const items: LeaderboardItem[] = studentNames.map((sName) => {
      const normSName = String(sName).trim().toLowerCase();
      const studentSubs = filteredSubs
        .filter(
          (s) =>
            String(s?.studentName || (s as unknown as { student?: string })?.student || '')
              .trim()
              .toLowerCase() === normSName
        )
        .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());

      const count = studentSubs.length;
      const sumScore = studentSubs.reduce((acc, curr) => acc + (curr.score || 0), 0);
      const avgScore = count > 0 ? Math.round(sumScore / count) : 0;
      const initialScore = count > 0 ? studentSubs[0].score : 0;
      const latestScore = count > 0 ? studentSubs[count - 1].score : 0;
      return {
        studentName: sName,
        submissionCount: count,
        avgScore,
        initialScore,
        latestScore,
        improvement: latestScore - initialScore,
      };
    });

    return items;
  }, [currentRefDate, timeRange, refreshKey]);

  const sortedList = useMemo(() => {
    const list = [...leaderboardData];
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
  }, [leaderboardData, activeTab]);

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

      {sortedList.length === 0 ? (
        <EmptyState
          title="Chưa có dữ liệu xếp hạng"
          description={`Chưa có bài nộp hợp lệ trong ${rangeLabel.toLowerCase()}.`}
        />
      ) : (
        <div className="divide-y divide-border rounded-md border border-border overflow-hidden">
          {sortedList.map((item, index) => {
            const colors = getStudentColors(item.studentName);
            const avatar = getStudentAvatar(item.studentName);
            const isSelf = item.studentName === currentStudentName;
            const hasActivity = item.submissionCount > 0;

            return (
              <div
                key={item.studentName}
                className={cn(
                  'flex items-center justify-between gap-3 px-4 py-3',
                  isSelf ? 'bg-primary/8' : 'bg-rail/40'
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

                  <div
                    className={cn(
                      'h-8 w-8 rounded-md flex items-center justify-center border text-xs font-semibold shrink-0',
                      colors.bg,
                      colors.text,
                      colors.border
                    )}
                  >
                    {avatar}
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
