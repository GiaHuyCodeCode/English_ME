'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  ListChecks,
  ChevronRight,
  CheckCircle2,
  LogOut,
  PenTool,
  RefreshCw,
  Headphones,
  FileJson,
  Mic,
} from 'lucide-react';
import {
  getAssignments,
  getCatchup,
  isRepetitionDueForStudent,
  findStudent,
  isPersonalStudent,
  getStudents,
  getSubmissions,
  seedIfEmpty,
  hydrateFromBackend,
  Assignment,
  Submission,
  getStudentNames,
  safeLocalStorageGet,
  safeLocalStorageSet,
  safeLocalStorageRemove,
  getCurrentUser,
} from '@/lib/local-store';
import { formatDDMMYYYY, getAssignmentTypeLabel, toLocalDateString, cn } from '@/lib/utils';
import { formatDurationCompact } from '@/lib/copy';
import { lessonKind } from '@/lib/writing-grade';
import { catchupHeadline, catchupLabel, isLessonOwed, orderTodo } from '@/lib/catchup';
import { countAssignmentItems, getQuestHref, isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { hasAssignmentDraft, listDraftAssignmentIds } from '@/lib/draft-store';
import { dueText, groupMissions, nextMission } from '@/lib/mission-groups';
import { FilePdf } from '@/components/ui/FilePdf';
import { StudentPickerScreen } from '@/components/ui/StudentPickerModal';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';

const ROW = 'flex min-h-[64px] items-center gap-3 px-1 py-3 transition-colors hover:bg-surface-elevated/70';
const DONE_SHOWN = 5;

function getDictationCount(a: Assignment): number {
  if (a.sentences && Array.isArray(a.sentences) && a.sentences.length > 0) {
    return a.sentences.length;
  }
  if (!a.passage) return 0;
  let parsed: unknown = a.passage;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return 0;
    }
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        return 0;
      }
    }
  }
  return Array.isArray(parsed) ? parsed.length : 0;
}

export default function StudentAssignmentsPage() {
  return (
    <HeroGateGuard>
      <StudentAssignmentsPageContent />
    </HeroGateGuard>
  );
}

function StudentAssignmentsPageContent() {
  const [studentName, setStudentName] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showAllDone, setShowAllDone] = useState(false);
  const user = mounted ? getCurrentUser() : null;

  const loadSubmissionsState = (targetName?: string | null) => {
    const currentName = targetName || studentName || safeLocalStorageGet('et_current_student');
    if (currentName) {
      const normName = String(currentName).trim().toLowerCase();
      setSubmissions(
        getSubmissions().filter((s) => {
          const stName = s ? s.studentName || (s as unknown as { student?: string }).student : '';
          return stName && String(stName).trim().toLowerCase() === normName;
        })
      );
    } else {
      setSubmissions(getSubmissions());
    }
  };

  const refreshData = async () => {
    setAssignments(getAssignments());
    loadSubmissionsState();
    setMounted(true);

    setIsSyncing(true);
    try {
      await hydrateFromBackend();
    } catch {
      // Local cache fallback
    } finally {
      setAssignments(getAssignments());
      loadSubmissionsState();
      const saved = safeLocalStorageGet('et_current_student');
      const studentList = getStudentNames();
      if (saved && studentList.some((s) => s.trim().toLowerCase() === saved.trim().toLowerCase())) {
        setStudentName(saved);
      } else if (studentList.length > 0) {
        setStudentName((curr) => curr || studentList[0]);
      }
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    seedIfEmpty();
    const session = getCurrentUser();
    const saved = session?.role === 'student' ? (session.displayName || session.username) : safeLocalStorageGet('et_current_student');
    const studentList = getStudentNames();
    if (saved && studentList.some((s) => s.trim().toLowerCase() === saved.trim().toLowerCase())) {
      setStudentName(saved);
    } else if (studentList.length > 0) {
      setStudentName(studentList[0]);
    }
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!studentName) return;
    safeLocalStorageSet('et_current_student', studentName);
    loadSubmissionsState(studentName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentName]);

  if (!mounted) return null;
  if (!studentName) return <StudentPickerScreen onSelect={setStudentName} />;

  const validSubs = submissions.filter((s) => s.id && Number(s.durationMs) > 0);
  const myAvgScore = validSubs.length
    ? Math.round(validSubs.reduce((s, x) => s + x.score, 0) / validSubs.length)
    : null;

  const getSubmission = (a: Assignment) => {
    const targetId = String(a.id || '').trim();
    const targetTitle = String(a.title || '').trim().toLowerCase();
    return submissions.find((s) => {
      if (!s?.id) return false;
      if (targetId && String(s.assignmentId || '').trim() === targetId) return true;
      if (targetTitle && String(s.assignmentTitle || '').trim().toLowerCase() === targetTitle) return true;
      return false;
    });
  };

  const todayLocalStr = toLocalDateString(new Date());
  const visibleAssignments = assignments.filter((a) => isAssignmentVisibleToStudent(a));

  const done = visibleAssignments
    .filter((a) => Boolean(getSubmission(a)))
    .sort((a, b) => {
      const subA = getSubmission(a);
      const subB = getSubmission(b);
      if (!subA || !subB) return 0;
      return new Date(subB.submittedAt).getTime() - new Date(subA.submittedAt).getTime();
    });

  const catchup = getCatchup();
  const catchupById = new Map(catchup.open.map((c) => [c.assignmentId, c]));
  const owedOpts = {
    personal: isPersonalStudent(findStudent(undefined, studentName)),
    joinedAt: findStudent(undefined, studentName)?.createdAt,
    catchupIds: new Set(catchupById.keys()),
  };
  const todo = orderTodo(
    visibleAssignments
      .filter((a) => a.type !== 'repetition' && !getSubmission(a) && isLessonOwed(a, owedOpts, toLocalDateString))
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()),
    new Set(catchupById.keys()),
    todayLocalStr,
    toLocalDateString,
  );
  const headline = catchupHeadline(catchup.remaining);

  const pendingRepetitions = visibleAssignments
    .filter((a) => a.type === 'repetition' && !getSubmission(a) && !(owedOpts.personal && /^daily-review-\d{4}-\d{2}-\d{2}$/.test(a.id)) && isRepetitionDueForStudent(a.id, studentName))
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const pendingAll = [...pendingRepetitions, ...todo];
  const next = nextMission(pendingAll, new Set(listDraftAssignmentIds(studentName)), new Set(catchupById.keys()));
  const groups = groupMissions(pendingAll.filter((a) => a.id !== next?.id));
  const isStarted = Boolean(next && hasAssignmentDraft(next.id, studentName));

  const renderTypeIcon = (type: Assignment['type']) => {
    switch (type) {
      case 'vocab_context':
        return <BookOpen className="h-5 w-5" />;
      case 'multiple_choice':
        return <ListChecks className="h-5 w-5" />;
      case 'dictation':
        return <Headphones className="h-5 w-5" />;
      case 'vocabulary':
      case 'repetition':
        return <FileJson className="h-5 w-5" />;
      case 'shadowing':
        return <Mic className="h-5 w-5" />;
      case 'grammar':
        return <FilePdf className="h-5 w-5" />;
      default:
        return <PenTool className="h-5 w-5" />;
    }
  };

  const itemCount = (a: Assignment) => {
    if (a.type === 'grammar') return a.linkedAssignmentId ? 'tài liệu và câu hỏi' : 'tài liệu';
    const count = a.type === 'dictation' || a.type === 'shadowing' ? getDictationCount(a) : 0;
    return count ? `${count} câu` : countAssignmentItems(a).label;
  };
  const metaOf = (a: Assignment) => [
    getAssignmentTypeLabel(lessonKind(a)),
    itemCount(a),
    catchupById.has(a.id) ? catchupLabel(catchupById.get(a.id)!.originalDate) : '',
  ].filter(Boolean).join(' · ');

  const renderRow = (a: Assignment) => {
    const due = dueText(a);
    return (
      <li key={a.id} className="border-b border-border">
        <Link href={getQuestHref(a)} className={ROW}>
          <span className="shrink-0 text-primary" aria-hidden="true">{renderTypeIcon(a.type)}</span>
          <span className="min-w-0 flex-1">
            <span className="block break-words text-base font-semibold">{a.title}</span>
            <span className="block text-sm tabular-nums text-secondary-foreground">{metaOf(a)}</span>
          </span>
          {due && <span className={cn('shrink-0 text-sm tabular-nums', due.late ? 'font-semibold text-destructive' : 'text-secondary-foreground')}>{due.text}</span>}
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </li>
    );
  };

  const nextDue = next ? dueText(next) : null;
  const shownDone = showAllDone ? done : done.slice(0, DONE_SHOWN);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="tower-room-header flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <Link href="/" className="tower-back inline-flex shrink-0" aria-label="Về sảnh">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <h1 className="tower-heading">Bảng nhiệm vụ</h1>
            <p className="tower-info text-sm tabular-nums">
              {[
                studentName,
                pendingAll.length > 0 ? `${pendingAll.length} bài đang chờ` : 'không còn bài chờ',
                `đã xong ${done.length}`,
                myAvgScore !== null ? `trung bình ${myAvgScore} điểm` : '',
              ].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={refreshData} disabled={isSyncing} className="tower-back inline-flex cursor-pointer">
            <RefreshCw className={cn('h-3.5 w-3.5', isSyncing && 'animate-spin')} />
            <span className="max-sm:sr-only">{isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ'}</span>
          </button>
          {user?.role !== 'student' && (
            <button
              type="button"
              onClick={() => {
                setStudentName(null);
                safeLocalStorageRemove('et_current_student');
              }}
              className="tower-back inline-flex cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="max-sm:sr-only">Đổi học viên</span>
            </button>
          )}
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-6">

      {headline && <p role="status" className="text-sm font-semibold text-primary">{headline}</p>}

      {next ? (
        <section aria-labelledby="mission-next" className="flex flex-col gap-4 rounded-lg border-2 border-[#c99754] bg-[#fdf3df] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#754925]">
              {isStarted ? 'Bạn đang làm dở' : 'Nên làm trước'}
              {nextDue && <span className={nextDue.late ? 'text-destructive' : undefined}>{` · ${nextDue.text.toLowerCase()}`}</span>}
            </p>
            <h2 id="mission-next" className="mt-0.5 break-words text-xl font-bold">{next.title}</h2>
            <p className="mt-0.5 text-sm tabular-nums text-secondary-foreground">{metaOf(next)}</p>
          </div>
          <Link href={getQuestHref(next)} className="tower-back tower-cta shrink-0 !px-5 !text-base">{isStarted ? 'Làm tiếp' : 'Vào bài'}</Link>
        </section>
      ) : (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5 text-success" />}
          title="Không còn bài nào đang chờ"
          description="Bạn đã làm hết bài được giao. Muốn luyện thêm thì mở thư viện bài học."
          action={<Link href="/student/lessons" className="tower-back tower-cta">Mở thư viện bài học</Link>}
        />
      )}

      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`mission-${group.id}`}>
          <h2 id={`mission-${group.id}`} className={cn('text-lg font-bold', group.id === 'overdue' && 'text-destructive')}>{group.title}</h2>
          <ul className="mt-2 border-t border-border">{group.items.map(renderRow)}</ul>
        </section>
      ))}

      {done.length > 0 && (
        <section aria-labelledby="mission-done">
          <h2 id="mission-done" className="text-lg font-bold">Đã hoàn thành</h2>
          <ul className="mt-2 border-t border-border">
            {shownDone.map((a) => {
              const sub = getSubmission(a)!;
              return (
                <li key={a.id} className="border-b border-border">
                  <Link href={a.type === 'shadowing' ? getQuestHref(a) : `/student/review/${sub.id}`} className={ROW}>
                    <span className="shrink-0 text-muted-foreground" aria-hidden="true">{renderTypeIcon(a.type)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-base font-medium">{a.title}</span>
                      <span className="block text-sm tabular-nums text-secondary-foreground">
                        {formatDDMMYYYY(sub.submittedAt)}{sub.durationMs ? ` · ${formatDurationCompact(sub.durationMs)}` : ''}
                      </span>
                    </span>
                    <span className={cn('shrink-0 text-base font-bold tabular-nums', sub.score >= 80 ? 'text-success' : sub.score >= 50 ? 'text-warning' : 'text-destructive')}>{sub.score} điểm</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
          {done.length > DONE_SHOWN && (
            <Button variant="outline" className="mt-4 min-h-[44px] w-full" aria-expanded={showAllDone} onClick={() => setShowAllDone((v) => !v)}>
              {showAllDone ? 'Thu gọn' : `Xem cả ${done.length} bài đã làm`}
            </Button>
          )}
        </section>
      )}
      </div>
    </div>
  );
}
