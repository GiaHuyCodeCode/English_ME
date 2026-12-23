'use client';

import { useMemo, useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Submission, getStudentNames, getStudentColors, DailyTracking } from '@/lib/local-store';
import { toLocalDateString } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tabs } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  submissions: Submission[];
  trackings?: DailyTracking[];
  referenceDate?: string;
}


export function StudentTimeChart({ submissions, referenceDate }: Props) {
  const [isMounted, setIsMounted] = useState(false);
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week');

  const getPropRefDate = () => {
    if (referenceDate) {
      const [y, m, d] = referenceDate.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    return new Date();
  };

  const [currentRefDate, setCurrentRefDate] = useState<Date>(getPropRefDate());
  const students = getStudentNames();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setCurrentRefDate(getPropRefDate());
  }, [referenceDate]);

  const handlePrev = () => {
    const nextD = new Date(currentRefDate);
    if (timeRange === 'week') nextD.setDate(nextD.getDate() - 7);
    else nextD.setMonth(nextD.getMonth() - 1);
    setCurrentRefDate(nextD);
  };

  const handleNext = () => {
    const nextD = new Date(currentRefDate);
    if (timeRange === 'week') nextD.setDate(nextD.getDate() + 7);
    else nextD.setMonth(nextD.getMonth() + 1);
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
    return `Tháng ${String(currentRefDate.getMonth() + 1).padStart(2, '0')}/${currentRefDate.getFullYear()}`;
  }, [currentRefDate, timeRange]);

  const data = useMemo(() => {
    const dateObjs: Date[] = [];

    if (timeRange === 'week') {
      const d = new Date(currentRefDate);
      const dayOfWeek = d.getDay();
      const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      monday.setHours(0, 0, 0, 0);
      for (let i = 0; i < 7; i++) {
        const current = new Date(monday);
        current.setDate(monday.getDate() + i);
        dateObjs.push(current);
      }
    } else {
      const year = currentRefDate.getFullYear();
      const month = currentRefDate.getMonth();
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      const current = new Date(startDate);
      while (current <= endDate) {
        dateObjs.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }
    }

    return dateObjs.map((targetDate) => {
      const targetDateString = toLocalDateString(targetDate);
      const dayName = targetDate.toLocaleDateString('vi-VN', { weekday: 'short' });
      const shortDate = `${targetDate.getDate()}/${targetDate.getMonth() + 1}`;
      const record: Record<string, string | number> = {
        date: shortDate,
        fullDate: `${dayName} (${shortDate})`,
      };

      // A day that has not come yet has no line; a past day without work is a real 0 minutes.
      if (targetDateString > toLocalDateString(new Date())) return record;

      students.forEach((s) => {
        record[s] = 0;
      });

      submissions.forEach((sub) => {
        if (!sub.submittedAt || !sub.durationMs) return;
        const subDateString = toLocalDateString(sub.submittedAt);
        const subStName = String(sub.studentName || (sub as unknown as { student?: string }).student || '')
          .trim()
          .toLowerCase();
        const matchedStudent = students.find((s) => s.trim().toLowerCase() === subStName);
        if (subDateString === targetDateString && matchedStudent) {
          record[matchedStudent] = Number(record[matchedStudent]) + sub.durationMs / 60000;
        }
      });

      students.forEach((s) => {
        if (Number(record[s]) > 0) {
          record[s] = Math.round(Number(record[s]) * 10) / 10;
        }
      });

      return record;
    });
  }, [submissions, students, currentRefDate, timeRange]);

  if (!isMounted) return <Skeleton className="h-80 w-full" />;

  // Same colour as the student's pig, so a line and an avatar always match (and no two share a hue).
  const colorMap = students.reduce((acc, name) => {
    acc[name] = getStudentColors(name).hex;
    return acc;
  }, {} as Record<string, string>);

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={handlePrev}
            aria-label={timeRange === 'week' ? 'Tuần trước' : 'Tháng trước'}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs font-mono font-medium px-3 py-1.5 min-w-[140px] text-center bg-rail rounded-md border border-border text-secondary-foreground tabular-nums">
            {rangeLabel}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={handleNext}
            aria-label={timeRange === 'week' ? 'Tuần sau' : 'Tháng sau'}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <Tabs
          variant="segmented"
          ariaLabel="Khoảng thời gian biểu đồ thời lượng"
          value={timeRange}
          onChange={(v) => {
            setTimeRange(v);
            setCurrentRefDate(getPropRefDate());
          }}
          items={[
            { id: 'week', label: 'Theo tuần' },
            { id: 'month', label: 'Theo tháng' },
          ]}
        />
      </div>

      {submissions && submissions.length > 0 ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232B3B" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#7A8599"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={8}
                tickFormatter={(value, index) => {
                  if (data.length <= 10) return value;
                  if (index === 0 || index === data.length - 1 || index % 5 === 0) return value;
                  return '';
                }}
              />
              <YAxis
                width={52}
                stroke="#7A8599"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}p`}
              />
              <Tooltip
                shared={false}
                labelFormatter={(label, items) => items?.[0]?.payload?.fullDate || label}
                contentStyle={{
                  backgroundColor: '#131823',
                  color: '#EFF2F7',
                  border: '1px solid #323D54',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                cursor={{ stroke: '#323D54', strokeWidth: 1 }}
                formatter={(value, name) => [`${value} phút`, String(name)]}
              />
              <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '12px' }} iconType="circle" />
              {students.map((studentName) => (
                <Line
                  key={studentName}
                  type="linear"
                  dataKey={studentName}
                  name={studentName}
                  stroke={colorMap[studentName]}
                  strokeWidth={2.75}
                  dot={{ r: 3, strokeWidth: 1.5, fill: '#0B0E14' }}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-56 flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border rounded-md">
          Chưa có dữ liệu thời gian học trong khoảng thời gian này.
        </div>
      )}
    </div>
  );
}
