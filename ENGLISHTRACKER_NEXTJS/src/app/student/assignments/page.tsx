'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  ListChecks,
  ChevronRight,
  CheckCircle2,
  Clock,
  LogOut,
  PenTool,
  RefreshCw,
  Headphones,
  FileJson,
  Mic,
  Brain,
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
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { formatDDMMYYYY, getAssignmentTypeLabel, getAssignmentBadgeStyle, toLocalDateString, cn } from '@/lib/utils';
import { formatDurationCompact } from '@/lib/copy';
import { catchupHeadline, catchupLabel, isLessonOwed, orderTodo } from '@/lib/catchup';
import { getGameTemplate, isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { FilePdf } from '@/components/ui/FilePdf';
import { StudentPickerScreen } from '@/components/ui/StudentPickerModal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatTile } from '@/components/ui/stat-tile';
import { EmptyState } from '@/components/ui/empty-state';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';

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

  const todoVocab = todo.filter((a) => a.type === 'vocabulary' || a.type === 'vocab_context');
  const todoAudio = todo.filter((a) => a.type === 'dictation' || a.type === 'shadowing');
  const todoQuizGrammar = todo.filter(
    (a) => a.type !== 'vocabulary' && a.type !== 'vocab_context' && a.type !== 'dictation' && a.type !== 'shadowing'
  );

  const renderTypeIcon = (type: Assignment['type']) => {
    switch (type) {
      case 'vocab_context':
        return <BookOpen className="h-4 w-4" />;
      case 'multiple_choice':
        return <ListChecks className="h-4 w-4" />;
      case 'dictation':
        return <Headphones className="h-4 w-4" />;
      case 'vocabulary':
      case 'repetition':
        return <FileJson className="h-4 w-4" />;
      case 'shadowing':
        return <Mic className="h-4 w-4" />;
      case 'grammar':
        return <FilePdf className="h-4 w-4" />;
      default:
        return <PenTool className="h-4 w-4" />;
    }
  };

  const renderCard = (a: Assignment) => {
    const href =
      a.type === 'shadowing'
        ? `/student/shadowing/${a.id}`
        : a.type === 'dictation'
          ? `/student/dictation/${a.id}`
          : `/student/assignments/${a.id}`;

    const meta =
      a.type === 'vocab_context'
        ? `${a.keywords?.length || 0} từ khóa`
        : a.type === 'multiple_choice'
          ? `${a.questions?.length || 0} câu hỏi`
          : a.type === 'dictation'
            ? `${getDictationCount(a)} câu nghe chép`
            : a.type === 'vocabulary' || a.type === 'repetition'
              ? `${a.vocabCards?.length || 0} từ vựng`
              : a.type === 'shadowing'
                ? `${getDictationCount(a)} câu luyện nói`
                : a.type === 'grammar'
                  ? a.linkedAssignmentId
                    ? 'Tài liệu PDF + Quiz'
                    : 'Tài liệu PDF'
                  : `${a.keywords?.length || 0} từ khóa`;

    return (
      <Link key={a.id} href={href} className="block group">
        <Card variant="interactive" className="h-full flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="h-9 w-9 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-primary shrink-0">
                {renderTypeIcon(a.type)}
              </div>
              <span className="flex flex-wrap justify-end gap-1">
                {catchupById.has(a.id) && (
                  <span className="px-2 py-0.5 rounded-sm border border-primary text-xs font-medium text-primary">
                    {catchupLabel(catchupById.get(a.id)!.originalDate)}
                  </span>
                )}
                <span className={cn('px-2 py-0.5 rounded-sm border text-xs font-medium', getAssignmentBadgeStyle(a.type))}>
                  {getAssignmentTypeLabel(a.type)}
                </span>
              </span>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {a.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                {meta}
                {a.createdAt && ` · Giao ngày ${formatDDMMYYYY(a.createdAt)}`}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border text-sm font-semibold text-primary">
            <span>{getGameTemplate(a.type).label}</span>
            <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Card>
      </Link>
    );
  };

  const pendingTotal = todo.length + pendingRepetitions.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="tower-room-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Link href="/" className="tower-back inline-flex shrink-0" aria-label="Về sảnh">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="h-12 w-10 rounded-[7px] bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0 overflow-hidden">
            <PixelCharacter studentName={studentName} direction="down" scale={1.5} />
          </div>
          <div className="min-w-0">
            <p className="tower-kicker mb-0.5">
              <span className="tower-kicker-gem" aria-hidden="true" /> Bảng nhiệm vụ
            </p>
            <h1 className="tower-heading">Bài tập của {studentName}</h1>
            <p className="tower-info text-sm mt-0.5">
              {pendingTotal > 0 ? `${pendingTotal} bài tập đang chờ hoàn thành` : 'Bạn đã hoàn thành tất cả bài tập.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={refreshData} disabled={isSyncing} className="tower-back inline-flex cursor-pointer">
            <RefreshCw className={cn('h-3.5 w-3.5', isSyncing && 'animate-spin')} />
            {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ'}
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
              Đổi học viên
            </button>
          )}
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-6">

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatTile label="Đã hoàn thành" value={done.length} tone="success" icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatTile
          label="Điểm trung bình"
          value={myAvgScore !== null ? `${myAvgScore}đ` : '—'}
          tone="accent"
          icon={<BookOpen className="h-4 w-4" />}
        />
        <StatTile
          label="Đang chờ làm"
          value={pendingTotal}
          tone={pendingTotal > 0 ? 'warning' : 'default'}
          icon={<Clock className="h-4 w-4" />}
        />
      </div>

      {/* Pending Sections */}
      {headline && (
        <p role="status" className="mb-3 rounded-lg border border-primary bg-surface-elevated px-3 py-2 text-sm font-semibold text-primary">
          {headline}
        </p>
      )}
      {pendingTotal > 0 ? (
        <div className="space-y-6">
          {pendingRepetitions.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Ôn tập Spaced Repetition</h2>
                <Badge variant="accent">{pendingRepetitions.length}</Badge>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {pendingRepetitions.map(renderCard)}
              </div>
            </section>
          )}

          {todoVocab.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Từ vựng & Ngữ cảnh</h2>
                <Badge variant="neutral">{todoVocab.length}</Badge>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">{todoVocab.map(renderCard)}</div>
            </section>
          )}

          {todoAudio.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Nghe chép & Luyện nói</h2>
                <Badge variant="neutral">{todoAudio.length}</Badge>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">{todoAudio.map(renderCard)}</div>
            </section>
          )}

          {todoQuizGrammar.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Trắc nghiệm, Viết & Tài liệu</h2>
                <Badge variant="neutral">{todoQuizGrammar.length}</Badge>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">{todoQuizGrammar.map(renderCard)}</div>
            </section>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5 text-success" />}
          title="Không còn bài tập chờ làm"
          description="Bạn đã hoàn thành toàn bộ bài tập hiện có. Có thể vào Thư mục bài học để tự ôn tập thêm."
          action={
            <Link href="/student/lessons">
              <Button variant="outline" size="sm">
                Mở thư mục bài học
              </Button>
            </Link>
          }
        />
      )}

      {/* Completed List */}
      {done.length > 0 && (
        <Card padding="none">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Bài tập đã hoàn thành</h2>
            <Badge variant="success">{done.length} bài</Badge>
          </div>
          <div className="divide-y divide-border">
            {done.map((a) => {
              const sub = getSubmission(a)!;
              const href =
                a.type === 'shadowing'
                  ? `/student/shadowing/${a.id}`
                  : sub
                    ? `/student/review/${sub.id}`
                    : `/student/assignments/${a.id}`;
              return (
                <Link
                  key={a.id}
                  href={href}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-surface-elevated/40 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-secondary-foreground shrink-0">
                      {renderTypeIcon(a.type)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {a.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 font-mono tabular-nums">
                        {getAssignmentTypeLabel(a.type)} ·{' '}
                        {new Date(sub.submittedAt).toLocaleString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })}
                        {sub.durationMs ? ` · ${formatDurationCompact(sub.durationMs)}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <Badge variant={sub.score >= 80 ? 'success' : sub.score >= 50 ? 'warning' : 'danger'}>
                      {sub.score}/100
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      )}
      </div>
    </div>
  );
}
