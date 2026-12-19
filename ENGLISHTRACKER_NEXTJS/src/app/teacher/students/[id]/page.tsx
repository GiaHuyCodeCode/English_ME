'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { getStudents, getStudentInsights, getVocabularyCards } from '@/lib/local-store';
import type { StudentInsights } from '@/lib/types';
import { toLocalDateString } from '@/lib/utils';
import { visibleLibraryCards } from '@/lib/vocab-library';
import {
  buildStudentAlerts, completionRate, engagement, minutesPerWeek, scoreByDay, skillAverages, studentReasons, studentSubmissions, vsClass,
} from '@/lib/student-insights';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader, StudentAvatar } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { EngagementCard } from '@/components/teacher/student/EngagementCard';
import { ResultsCard } from '@/components/teacher/student/ResultsCard';
import { MemoryCard } from '@/components/teacher/student/MemoryCard';
import { CatchupCard } from '@/components/teacher/student/CatchupCard';
import { AlertsCard } from '@/components/teacher/student/AlertsCard';

const shiftDay = (ymd: string, delta: number) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return toLocalDateString(new Date(y, m - 1, d + delta));
};

export default function TeacherStudentPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const {
    isUnlocked, setIsUnlocked, assignments, submissions, isSyncing, setIsSyncing, isRefreshing, refreshData,
  } = useTeacherData();
  // undefined = loading, null = failed
  const [insights, setInsights] = useState<StudentInsights | null | undefined>(undefined);

  useEffect(() => {
    if (!isUnlocked || !id) return;
    let cancelled = false;
    setInsights(undefined);
    getStudentInsights(id).then((res) => {
      if (!cancelled) setInsights(res);
    });
    return () => {
      cancelled = true;
    };
  }, [isUnlocked, id]);

  if (!isUnlocked) return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;

  const header = (name: string, description: string) => (
    <TeacherHeader
      title={name}
      description={description}
      isSyncing={isSyncing}
      isRefreshing={isRefreshing}
      setIsSyncing={setIsSyncing}
      refreshData={refreshData}
      onLock={() => setIsUnlocked(false)}
    />
  );

  const allStudents = getStudents();
  const who = allStudents.find((s) => s.id === id);
  if (!who && allStudents.length === 0) {
    // The class list fills in after the first sync, so a reload on this URL starts out empty.
    return (
      <div className="space-y-6">
        {header('Học viên', 'Dashboard học viên')}
        <p className="text-sm text-muted-foreground">Đang tải danh sách học viên… Nếu quá lâu, bấm đồng bộ dữ liệu ở góc trên.</p>
      </div>
    );
  }
  if (!who) {
    return (
      <div className="space-y-6">
        {header('Học viên', 'Dashboard học viên')}
        <EmptyState
          title="Không tìm thấy học viên"
          description="Học viên này không còn trong danh sách lớp."
          action={<Link href="/teacher" className="text-primary text-sm">Về tổng quan</Link>}
        />
      </div>
    );
  }

  const today = toLocalDateString();
  const mine = studentSubmissions(submissions, who);
  const days14 = Array.from({ length: 14 }, (_, i) => shiftDay(today, i - 13));
  const weekStarts = (() => {
    const [y, m, d] = today.split('-').map(Number);
    const dow = new Date(y, m - 1, d).getDay();
    const monday = shiftDay(today, dow === 0 ? -6 : 1 - dow);
    return Array.from({ length: 6 }, (_, i) => shiftDay(monday, (i - 5) * 7));
  })();
  const grantedIds = insights?.catchup?.history.map((h) => h.assignmentId) ?? [];
  const alerts = insights
    ? buildStudentAlerts({
        reasons: studentReasons({
          activeDays: insights.activeDays, assignments, submissions, who, joinedAt: insights.joinedAt,
          today, toDay: toLocalDateString, grantedIds,
        }),
        overdue: insights.srs.overdue,
      })
    : [];
  const libraryTotal = visibleLibraryCards(getVocabularyCards(), assignments).length;
  const joinedLabel = insights?.joinedAt ? `Vào lớp ${toLocalDateString(insights.joinedAt).split('-').reverse().join('/')}` : 'Dashboard học viên';

  return (
    <div className="space-y-6">
      {header(who.name, joinedLabel)}
      <div className="flex items-center gap-3">
        <Link href="/teacher" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Tổng quan lớp
        </Link>
        <StudentAvatar name={who.name} size="sm" />
        {insights?.catchup && insights.catchup.open > 0 && (
          <Badge variant="accent">Học viên bù · còn {insights.catchup.remaining} bài</Badge>
        )}
      </div>

      {insights === undefined && <p className="text-sm text-muted-foreground">Đang tải số liệu…</p>}
      {insights === null && (
        <EmptyState title="Không tải được số liệu" description="Thử bấm đồng bộ dữ liệu hoặc tải lại trang." />
      )}
      {insights && (
        <>
          <AlertsCard alerts={alerts} />
          <EngagementCard
            {...engagement(insights.activeDays, today)}
            completion={completionRate({
              assignments, submissions, who, joinedAt: insights.joinedAt, today, toDay: toLocalDateString,
              grantedIds,
            })}
          />
          <ResultsCard
            scores={scoreByDay(mine, days14, toLocalDateString)}
            skills={skillAverages(mine, assignments)}
            weekly={minutesPerWeek(mine, weekStarts, toLocalDateString)}
            vsClass={vsClass(mine, submissions, who)}
          />
          <MemoryCard srs={insights.srs} libraryTotal={libraryTotal} />
          {insights.catchup && <CatchupCard catchup={insights.catchup} />}
        </>
      )}
    </div>
  );
}
