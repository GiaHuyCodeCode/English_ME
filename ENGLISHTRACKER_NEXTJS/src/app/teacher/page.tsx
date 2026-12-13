'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Users, BookOpen, Trophy, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { getStudentNames } from '@/lib/local-store';
import { toLocalDateString } from '@/lib/utils';
import { getTypeLabel, formatDurationCompact } from '@/lib/copy';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader, ScoreBadge, StudentAvatar } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { StudentPerformanceChart } from '@/components/ui/StudentPerformanceChart';
import { StudentTimeChart } from '@/components/ui/StudentTimeChart';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatTile } from '@/components/ui/stat-tile';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

function TeacherOverviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get('tab');

  const {
    isUnlocked,
    setIsUnlocked,
    assignments,
    submissions,
    trackings,
    selectedDate,
    setSelectedDate,
    isSyncing,
    setIsSyncing,
    isRefreshing,
    refreshData,
  } = useTeacherData();

  useEffect(() => {
    if (tabParam === 'assignments_mgmt') router.replace('/teacher/assignments');
    else if (tabParam === 'analytics') router.replace('/teacher/analytics');
    else if (tabParam === 'vocabulary') router.replace('/teacher/vocabulary');
    else if (tabParam === 'arena') router.replace('/teacher/arena');
  }, [tabParam, router]);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const [_edy, _edm, _edd] = selectedDate.split('-').map(Number);
  const endOfDay = new Date(_edy, _edm - 1, _edd, 23, 59, 59, 999).toISOString();
  const filteredSubmissions = submissions.filter(
    (s) => s.id && s.submittedAt <= endOfDay && Number(s.durationMs) > 0
  );
  const filteredTrackings = trackings.filter((t) => t.submittedAt <= endOfDay);
  const filteredAssignments = assignments.filter((a) => (a.createdAt ? a.createdAt <= endOfDay : true));

  const totalStudents = getStudentNames().length;
  const totalAssignments = filteredAssignments.length;
  const avgScore = filteredSubmissions.length
    ? Math.round(filteredSubmissions.reduce((s, x) => s + x.score, 0) / filteredSubmissions.length)
    : 0;
  const completedToday = filteredSubmissions.filter(
    (s) => toLocalDateString(s.submittedAt) === selectedDate
  ).length;

  const todaySubmissions = filteredSubmissions.filter(
    (s) => toLocalDateString(s.submittedAt) === selectedDate
  );
  const studentTodayScores: Record<string, { total: number; count: number }> = {};
  todaySubmissions.forEach((act) => {
    if (!studentTodayScores[act.studentName]) {
      studentTodayScores[act.studentName] = { total: 0, count: 0 };
    }
    studentTodayScores[act.studentName].total += act.score;
    studentTodayScores[act.studentName].count += 1;
  });

  let starOfTheDay: { name: string; avg: number; count: number } | null = null;
  let maxScore = -1;
  for (const [name, data] of Object.entries(studentTodayScores)) {
    const avg = Math.round(data.total / data.count);
    if (avg > maxScore) {
      maxScore = avg;
      starOfTheDay = { name, avg, count: data.count };
    }
  }

  // Assignments each student finished on the selected day, against the assignments created that day.
  const assignmentsOfDay = assignments.filter((a) => a.createdAt && toLocalDateString(a.createdAt) === selectedDate);
  const doneByStudent = new Map<string, Set<string>>();
  todaySubmissions.forEach((s) => {
    if (s.isTeacherSynced) return;
    if (!doneByStudent.has(s.studentName)) doneByStudent.set(s.studentName, new Set());
    doneByStudent.get(s.studentName)!.add(s.assignmentId);
  });
  getStudentNames().forEach((name) => {
    if (!doneByStudent.has(name)) doneByStudent.set(name, new Set());
  });
  const dailyProgress = Array.from(doneByStudent.entries())
    .map(([name, set]) => ({ name, done: set.size }))
    .sort((a, b) => b.done - a.done || a.name.localeCompare(b.name));
  const totalDoneToday = dailyProgress.reduce((sum, row) => sum + row.done, 0);
  const dailyTarget = assignmentsOfDay.length;

  const recentActivities = [
    ...filteredSubmissions
      .filter((s) => !(s.assignmentType === 'repetition' && (!s.durationMs || Number(s.durationMs) === 0)))
      .map((s) => ({ ...s, isTracking: false as const })),
    ...filteredTrackings.map((t) => ({ ...t, isTracking: true as const })),
  ]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 8);

  const monday = (() => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    const dayOfWeek = d.getDay();
    const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  })();

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });

  const assignmentMap = new Map(assignments.map((a) => [a.id, a]));
  const classTrendData = last7Days.map((date) => {
    const dSubs = submissions.filter(
      (s) => s.id && toLocalDateString(s.submittedAt) === date && Number(s.durationMs) > 0
    );
    const dTrks = trackings.filter((t) => toLocalDateString(t.submittedAt) === date);
    const allScores = [...dSubs.map((s) => s.score), ...dTrks.map((t) => t.score)];
    const listeningScores: number[] = [];
    const vocabScores: number[] = [];

    dSubs.forEach((s) => {
      const skill = assignmentMap.get(s.assignmentId)?.skill || 'Vocab';
      if (skill === 'Listening') listeningScores.push(s.score);
      if (skill === 'Vocab' || skill === 'Repetition') vocabScores.push(s.score);
    });

    const avg = (arr: number[]) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null);
    const [, m, d] = date.split('-');
    return {
      date: `${d}/${m}`,
      Score: avg(allScores),
      Vocab: avg(vocabScores),
      Listening: avg(listeningScores),
    };
  });

  const formatSubmissionTime = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <TeacherHeader
        title="Tổng quan lớp học"
        description="Theo dõi tiến độ làm bài, thời gian học và điểm số hàng ngày của lớp."
        isSyncing={isSyncing}
        isRefreshing={isRefreshing}
        setIsSyncing={setIsSyncing}
        refreshData={refreshData}
        onLock={() => setIsUnlocked(false)}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        extraActions={
          <Link href="/teacher/assignments/new">
            <Button size="sm">Tạo bài tập</Button>
          </Link>
        }
      />

      {/* KPI Summary Strip */}
      <section aria-label="Số liệu tổng quan" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatTile
          label="Học viên đang học"
          value={totalStudents}
          context="Danh sách lớp hiện tại"
          icon={<Users className="h-4 w-4" />}
        />
        <StatTile
          label="Tổng bài tập"
          value={totalAssignments}
          context="Tính đến ngày đã chọn"
          icon={<BookOpen className="h-4 w-4" />}
        />
        <StatTile
          label="Điểm trung bình"
          value={avgScore > 0 ? `${avgScore}đ` : '—'}
          context={`${filteredSubmissions.length} lượt nộp hợp lệ`}
          tone={avgScore >= 80 ? 'success' : avgScore >= 50 ? 'accent' : 'default'}
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Nộp trong ngày"
          value={completedToday}
          context={starOfTheDay ? `Cao nhất: ${starOfTheDay.name} (${starOfTheDay.avg}đ)` : 'Chưa có bài nộp hôm nay'}
          tone={completedToday > 0 ? 'accent' : 'default'}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </section>

      {/* Daily assignment progress */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Bài tập đã làm trong ngày</CardTitle>
            <CardDescription>
              {dailyTarget > 0
                ? `${dailyTarget} bài tập được giao ngày ${selectedDate.split('-').reverse().join('/')}. Bài nộp tính vào ngày bài được tạo.`
                : 'Không có bài tập nào được tạo trong ngày này.'}
            </CardDescription>
          </div>
          <Badge variant={totalDoneToday > 0 ? 'success' : 'neutral'}>{totalDoneToday} lượt hoàn thành</Badge>
        </CardHeader>
        {dailyProgress.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="Chưa có học viên"
            description="Thêm học viên để theo dõi số bài tập hoàn thành mỗi ngày."
          />
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 px-5 pb-5">
            {dailyProgress.map((row) => {
              const pct = dailyTarget > 0 ? Math.min(100, Math.round((row.done / dailyTarget) * 100)) : 0;
              return (
                <li key={row.name} className="rounded-lg border border-border bg-rail/40 px-3.5 py-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <StudentAvatar name={row.name} size="sm" />
                      <span className="text-sm font-medium text-foreground truncate">{row.name}</span>
                    </div>
                    <span className="font-mono text-sm tabular-nums text-foreground">
                      {row.done}
                      {dailyTarget > 0 && <span className="text-muted-foreground">/{dailyTarget}</span>}
                    </span>
                  </div>
                  {dailyTarget > 0 && (
                    <div className="h-1.5 rounded-full bg-border overflow-hidden" role="presentation">
                      <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-12">
          <CardHeader>
            <div>
              <CardTitle>Biểu đồ điểm theo học viên</CardTitle>
              <CardDescription>Tổng hợp điểm nộp bài theo từng ngày trong tuần hoặc tháng.</CardDescription>
            </div>
            <Link href="/teacher/analytics">
              <Button variant="ghost" size="sm">
                Xem phân tích chi tiết
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <StudentPerformanceChart submissions={filteredSubmissions} referenceDate={selectedDate} />
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Thời lượng luyện tập</CardTitle>
              <CardDescription>Số phút làm bài thực tế của từng học viên.</CardDescription>
            </div>
          </CardHeader>
          <StudentTimeChart submissions={filteredSubmissions} referenceDate={selectedDate} />
        </Card>

        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Xu hướng tuần hiện tại</CardTitle>
              <CardDescription>Điểm trung bình chung, Từ vựng và Nghe chép.</CardDescription>
            </div>
          </CardHeader>
          <div className="h-72 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={classTrendData} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232B3B" vertical={false} />
                <XAxis dataKey="date" stroke="#7A8599" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#7A8599" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#131823',
                    borderColor: '#323D54',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Score" name="Điểm TB" stroke="#5AB9FC" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
                <Line type="monotone" dataKey="Vocab" name="Từ vựng" stroke="#34D399" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line type="monotone" dataKey="Listening" name="Nghe chép" stroke="#FBBF24" strokeWidth={2} dot={{ r: 2 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Hoạt động gần đây</h2>
            <p className="text-xs text-muted-foreground mt-0.5">8 lượt nộp bài hoặc báo cáo ngày mới nhất.</p>
          </div>
          <Link href="/teacher/scores">
            <Button variant="outline" size="sm">
              Quản lý điểm
            </Button>
          </Link>
        </div>

        {recentActivities.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<Clock className="h-5 w-5" />}
              title="Chưa có hoạt động nào"
              description="Khi học viên nộp bài tập hoặc gửi báo cáo hàng ngày, kết quả sẽ hiển thị tại đây."
            />
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground bg-rail/60">
                    <th className="px-5 py-2.5 text-left font-medium">Học viên</th>
                    <th className="px-5 py-2.5 text-left font-medium">Bài tập / Báo cáo</th>
                    <th className="px-5 py-2.5 text-left font-medium">Dạng</th>
                    <th className="px-5 py-2.5 text-right font-medium">Điểm</th>
                    <th className="px-5 py-2.5 text-right font-medium">Thời gian làm</th>
                    <th className="px-5 py-2.5 text-right font-medium">Nộp lúc</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentActivities.map((act) => (
                    <tr key={act.id} className="hover:bg-surface-elevated/40 transition-colors">
                      <td className="px-5 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <StudentAvatar name={act.studentName} size="sm" />
                          <span className="font-medium text-foreground">{act.studentName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-secondary-foreground max-w-[240px] truncate">
                        {'assignmentTitle' in act ? act.assignmentTitle : `Báo cáo: ${act.category}`}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <Badge variant="neutral">
                          {'assignmentType' in act ? getTypeLabel(act.assignmentType) : act.category}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <ScoreBadge score={act.score} />
                      </td>
                      <td className="px-5 py-3 text-right text-xs font-mono text-secondary-foreground whitespace-nowrap tabular-nums">
                        {'durationMs' in act ? formatDurationCompact(act.durationMs) : '—'}
                      </td>
                      <td className="px-5 py-3 text-right text-xs font-mono text-muted-foreground whitespace-nowrap tabular-nums">
                        {formatSubmissionTime(act.submittedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-border">
              {recentActivities.map((act) => (
                <div key={act.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <StudentAvatar name={act.studentName} size="sm" />
                      <span className="font-medium text-sm text-foreground truncate">{act.studentName}</span>
                    </div>
                    <ScoreBadge score={act.score} />
                  </div>
                  <p className="text-xs text-secondary-foreground line-clamp-1">
                    {'assignmentTitle' in act ? act.assignmentTitle : `Báo cáo: ${act.category}`}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{'assignmentType' in act ? getTypeLabel(act.assignmentType) : act.category}</span>
                    <span className="font-mono tabular-nums">{formatSubmissionTime(act.submittedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function TeacherDashboard() {
  return (
    <Suspense fallback={null}>
      <TeacherOverviewContent />
    </Suspense>
  );
}
