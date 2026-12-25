'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  ListChecks,
  Headphones,
  FileJson,
  Mic,
  MessageCircle,
  PenTool,
  Calendar,
  Lightbulb,
  Eye,
  EyeOff,
  RefreshCw,
  Trash2,
  Plus,
  Sparkles,
  CheckCircle2,
  Info,
  Loader2,
} from 'lucide-react';
import {
  getAssignments,
  getSubmissions,
  getStudents,
  getStudentNames,
  deleteAssignment,
  updateAssignment,
  updateAssignmentAsync,
  saveSubmissions,
  clearAllFakeSubmissions,
  fetchSrPreviewAsync,
  publishSrAsync,
  syncSelectedStudentsToBackend,
  syncAllPastAssignmentsToBackend,
  generateTeacherSyncAnswers,
  parseBoolean,
  Assignment,
  Submission,
  SRPreviewResult,
  getGhostPaceConfig,
} from '@/lib/local-store';
import { toLocalDateString, toLocal2359ISOString, formatDDMMYYYY, parseCustomDate, getAssignmentTypeLabel, getAssignmentBadgeStyle, cn } from '@/lib/utils';
import { countAssignmentItems, getDueDateBadge, isFutureAssignment } from '@/lib/quest-map';
import { lessonKind } from '@/lib/writing-grade';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader, ScoreBadge } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { FilePdf } from '@/components/ui/FilePdf';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';

const SKILL_FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'Vocab', label: 'Từ vựng' },
  { value: 'Repetition', label: 'Spaced Repetition' },
  { value: 'Grammar', label: 'Ngữ pháp' },
  { value: 'Reading', label: 'Đọc hiểu' },
  { value: 'Listening', label: 'Nghe chép' },
  { value: 'Writing', label: 'Viết' },
  { value: 'Speaking', label: 'Nói' },
];

export default function TeacherAssignmentsPage() {
  const {
    isUnlocked,
    setIsUnlocked,
    assignments,
    setAssignments,
    submissions,
    isSyncing,
    setIsSyncing,
    isRefreshing,
    refreshData,
  } = useTeacherData();

  const [skillFilter, setSkillFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteStatus, setDeleteStatus] = useState('');

  const [srPreviewDialog, setSrPreviewDialog] = useState<SRPreviewResult | null>(null);
  const [srPreviewLoading, setSrPreviewLoading] = useState(false);
  const [selectedSrIds, setSelectedSrIds] = useState<string[]>([]);

  const [syncDialog, setSyncDialog] = useState<{
    assignment: Assignment;
    selectedStudentIds: string[];
  } | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmText?: string;
    destructive?: boolean;
    action: () => void | Promise<void>;
  } | null>(null);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const getDictationCount = (a: Assignment) => {
    if (a.sentences && Array.isArray(a.sentences)) return a.sentences.length;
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
  };

  const handleOpenSRPreview = async () => {
    setSrPreviewLoading(true);
    try {
      const preview = await fetchSrPreviewAsync();
      setSrPreviewDialog(preview);
      const writableItems = preview.items.filter((item) => item.status !== 'delete');
      const visibleIds = writableItems.filter((item) => !item.isHidden).map((item) => item.id);
      setSelectedSrIds(visibleIds.length > 0 ? visibleIds : writableItems.map((item) => item.id));
    } catch {
      alert('Không thể tải xem trước bài ôn tập SR.');
    } finally {
      setSrPreviewLoading(false);
    }
  };

  const handleConfirmSRGeneration = async () => {
    setIsSyncing(true);
    try {
      await publishSrAsync(selectedSrIds);
      setSrPreviewDialog(null);
      await refreshData();
    } catch {
      alert('Không thể xuất bản bài ôn tập SR.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncAllPast = () => {
    setConfirmDialog({
      title: 'Đồng bộ tất cả bài tập cũ',
      message:
        'Hệ thống sẽ tự động tạo bài nộp (100 điểm, 0 giây) cho tất cả bài tập trước hôm nay mà học viên chưa làm.',
      confirmText: 'Xác nhận đồng bộ',
      action: async () => {
        setConfirmDialog(null);
        setIsSyncing(true);
        try {
          const activeStudents = getStudentNames();
          const allSubs = getSubmissions();
          const startOfToday = new Date();
          startOfToday.setHours(0, 0, 0, 0);
          const allAssigns = getAssignments().filter((a) => {
            if (parseBoolean(a.isHidden)) return false;
            if (!a.createdAt) return true;
            return parseCustomDate(a.createdAt).getTime() < startOfToday.getTime();
          });
          const newSubs: Submission[] = [];

          allAssigns.forEach((a) => {
            const dummyAnswers = generateTeacherSyncAnswers(a);
            activeStudents.forEach((student) => {
              const normStName = String(student).trim().toLowerCase();
              const idx = allSubs.findIndex(
                (s) =>
                  String(s.assignmentId).trim() === String(a.id).trim() &&
                  String(s.studentName).trim().toLowerCase() === normStName
              );
              const subDataObj: Submission = {
                id: idx !== -1 ? allSubs[idx].id : Math.random().toString(36).substring(7),
                assignmentId: a.id,
                assignmentTitle: a.title,
                assignmentType: a.type,
                studentName: student,
                score: 100,
                ...dummyAnswers,
                details: JSON.stringify({
                  auto_submit: true,
                  isTeacherSynced: true,
                  note: 'Đồng bộ bài tập cũ',
                  syncedAt: new Date().toISOString(),
                  ...dummyAnswers,
                }),
                submittedAt: a.createdAt ? toLocal2359ISOString(a.createdAt) : toLocal2359ISOString(),
                durationMs: 0,
              };
              if (idx !== -1) {
                const oldSub = allSubs[idx];
                const oldDetails = typeof oldSub.details === 'string' ? oldSub.details : JSON.stringify(oldSub.details || {});
                if (Number(oldSub.durationMs || 0) === 0 || oldDetails.includes('auto_submit')) {
                  allSubs[idx] = subDataObj;
                }
              } else {
                newSubs.push(subDataObj);
              }
            });
          });

          saveSubmissions([...allSubs, ...newSubs]);
          await syncAllPastAssignmentsToBackend();
          await refreshData();
          alert('Đã đồng bộ tất cả bài tập thành công.');
        } catch {
          alert('Có lỗi xảy ra khi đồng bộ.');
        } finally {
          setIsSyncing(false);
        }
      },
    });
  };

  const handleClearFake = () => {
    setConfirmDialog({
      title: 'Xóa tất cả bài nộp giả (100đ · 0s)',
      message:
        'Loại bỏ toàn bộ bài nộp đồng bộ tự động để các bài chưa làm của học viên quay về trạng thái Chưa nộp.',
      confirmText: 'Xóa bài nộp giả',
      destructive: true,
      action: async () => {
        setConfirmDialog(null);
        setIsSyncing(true);
        try {
          const result = await clearAllFakeSubmissions();
          await refreshData();
          alert(`Đã xóa ${result.count} bài nộp đồng bộ tự động.`);
        } catch {
          alert('Không thể xóa bài nộp giả.');
        } finally {
          setIsSyncing(false);
        }
      },
    });
  };

  const handleToggleHidden = async (a: Assignment) => {
    if (isFutureAssignment(a)) return;
    const targetId = String(a.id || '').trim();
    const newHidden = !parseBoolean(a.isHidden);
    updateAssignment(targetId, { isHidden: newHidden, isScheduled: false });
    setAssignments(getAssignments(true));
    setTogglingId(targetId);
    try {
      await updateAssignmentAsync(targetId, { isHidden: newHidden, isScheduled: false });
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleHint = (a: Assignment) => {
    updateAssignment(a.id, { allowHints: !a.allowHints });
    refreshData();
  };

  const handleDelete = (assignment: Assignment) => {
    setConfirmDialog({
      title: 'Xóa bài tập',
      message: 'Bạn có chắc chắn muốn xóa bài tập này? Thao tác không thể hoàn tác.',
      confirmText: 'Xóa bài tập',
      destructive: true,
      action: async () => {
        setDeleteStatus('');
        try {
          const cleanup = await deleteAssignment(assignment.id);
          setDeleteStatus(cleanup && (assignment.type === 'vocabulary' || assignment.type === 'repetition')
            ? `Đã xóa bài. Xóa ${cleanup.deletedCards} thẻ, giữ ${cleanup.retainedCards} thẻ có nguồn khác và điều chỉnh ${cleanup.changedReviews} bài ôn.`
            : 'Đã xóa bài tập.');
          await refreshData();
        } catch (err: any) {
          alert(err?.message || 'Không thể xóa bài tập.');
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleOpenSyncDialog = (a: Assignment) => {
    const students = getStudents();
    const existingSubs = getSubmissions().filter((s) => s.assignmentId === a.id);
    const existingNames = new Set(existingSubs.map((s) => String(s.studentName).trim().toLowerCase()));
    const uncompletedIds = students
      .filter((st) => !existingNames.has(String(st.name).trim().toLowerCase()))
      .map((st) => st.id);

    setSyncDialog({
      assignment: a,
      selectedStudentIds: uncompletedIds.length > 0 ? uncompletedIds : students.map((st) => st.id),
    });
  };

  const handleConfirmSyncAssignment = async () => {
    if (!syncDialog || syncDialog.selectedStudentIds.length === 0) return;
    const { assignment: a, selectedStudentIds } = syncDialog;
    const selectedStudents = getStudents().filter((st) => selectedStudentIds.includes(st.id));
    setSyncDialog(null);
    setIsSyncing(true);
    try {
      const allSubs = getSubmissions();
      const newSubs: Submission[] = [];
      const dummyAnswers = generateTeacherSyncAnswers(a);

      selectedStudents.forEach((st) => {
        const normStName = String(st.name).trim().toLowerCase();
        const idx = allSubs.findIndex(
          (s) =>
            String(s.assignmentId).trim() === String(a.id).trim() &&
            String(s.studentName).trim().toLowerCase() === normStName
        );
        const subObj: Submission = {
          id: idx !== -1 ? allSubs[idx].id : Math.random().toString(36).substring(7),
          assignmentId: a.id,
          assignmentTitle: a.title,
          assignmentType: a.type,
          studentName: st.name,
          score: 100,
          ...dummyAnswers,
          details: JSON.stringify({
            auto_submit: true,
            isTeacherSynced: true,
            syncType: 'manual_selected_students',
            syncedAt: new Date().toISOString(),
            ...dummyAnswers,
          }),
          submittedAt: a.createdAt ? toLocal2359ISOString(a.createdAt) : toLocal2359ISOString(),
          durationMs: 0,
        };
        if (idx !== -1) {
          const oldSub = allSubs[idx];
          const oldDetails = typeof oldSub.details === 'string' ? oldSub.details : JSON.stringify(oldSub.details || {});
          if (Number(oldSub.durationMs || 0) === 0 || oldDetails.includes('auto_submit')) {
            allSubs[idx] = subObj;
          }
        } else {
          newSubs.push(subObj);
        }
      });

      saveSubmissions([...allSubs, ...newSubs]);
      await syncSelectedStudentsToBackend(
        a.id,
        selectedStudentIds,
        selectedStudents.map((s) => s.name)
      );
      await refreshData();
      alert(`Đã đồng bộ bài tập cho ${selectedStudents.length} học viên.`);
    } catch {
      alert('Có lỗi xảy ra khi đồng bộ.');
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredAssignments = assignments
    .filter((a) => {
      const isRepetition =
        a.type?.toLowerCase() === 'repetition' ||
        a.skill?.toLowerCase() === 'repetition' ||
        a.id?.startsWith('daily-review-') ||
        a.id?.startsWith('rep-');

      if (isRepetition) {
        const todayStr = toLocalDateString(new Date());
        const targetDateStr = a.id?.startsWith('daily-review-')
          ? a.id.replace('daily-review-', '')
          : a.createdAt
            ? toLocalDateString(a.createdAt)
            : '';
        if (targetDateStr && targetDateStr > todayStr && parseBoolean(a.isHidden)) {
          return false;
        }
      }

      if (skillFilter !== 'all') {
        if (skillFilter.toLowerCase() === 'repetition') {
          if (!isRepetition) return false;
        } else {
          if (isRepetition) return false;
          const skill = a.skill || 'Vocab';
          if (skill.toLowerCase() !== skillFilter.toLowerCase()) return false;
        }
      }

      if (dateFilter) {
        if (!a.createdAt) return false;
        if (toLocalDateString(a.createdAt) !== dateFilter) return false;
      }

      return true;
    })
    .sort((a, b) => parseCustomDate(b.createdAt || '').getTime() - parseCustomDate(a.createdAt || '').getTime());

  return (
    <div className="space-y-6">
      <TeacherHeader
        title="Quản lý bài tập"
        description="Giao bài mới, ẩn/hiện, đồng bộ bài nộp và xuất bản lịch Spaced Repetition."
        isSyncing={isSyncing}
        isRefreshing={isRefreshing}
        setIsSyncing={setIsSyncing}
        refreshData={refreshData}
        onLock={() => setIsUnlocked(false)}
        extraActions={
          <Link href="/teacher/assignments/new">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" />
              Thêm bài tập
            </Button>
          </Link>
        }
      />

      <div role="status" className={deleteStatus ? 'text-sm text-foreground' : 'sr-only'}>{deleteStatus}</div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          loading={srPreviewLoading}
          disabled={isSyncing}
          title="Bài ôn chung chỉ dành cho học viên theo lớp; học viên lộ trình cá nhân tự ôn theo lịch riêng."
          onClick={handleOpenSRPreview}
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Tạo bài ôn tập SR
        </Button>
        <Button variant="outline" size="sm" disabled={isSyncing} onClick={handleSyncAllPast}>
          <RefreshCw className="h-3.5 w-3.5" />
          Đồng bộ bài quá hạn
        </Button>
        <Button variant="outline" size="sm" disabled={isSyncing} onClick={handleClearFake}>
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
          Xóa bài nộp giả
        </Button>
      </div>

      {/* Filters */}
      <Card padding="sm" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {SKILL_FILTERS.map((opt) => {
            const active = skillFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSkillFilter(opt.value)}
                className={cn(
                  'min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer',
                  active
                    ? 'bg-primary text-primary-foreground border-primary font-semibold'
                    : 'bg-transparent border-border text-secondary-foreground hover:text-foreground hover:border-border-strong'
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="mgmt-date-filter" className="text-xs text-muted-foreground whitespace-nowrap">
            Ngày tạo:
          </label>
          <Input
            id="mgmt-date-filter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-auto h-9 text-xs font-mono"
          />
          {dateFilter && (
            <Button variant="ghost" size="sm" onClick={() => setDateFilter('')}>
              Xóa lọc
            </Button>
          )}
        </div>
      </Card>

      {/* List */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="Không tìm thấy bài tập phù hợp"
          description="Thử xóa bộ lọc ngày hoặc chuyển sang kỹ năng khác, hoặc tạo một bài tập mới."
          action={
            <Link href="/teacher/assignments/new">
              <Button size="sm">Tạo bài tập mới</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredAssignments.map((a) => {
            const isRepetition =
              a.type?.toLowerCase() === 'repetition' ||
              a.skill?.toLowerCase() === 'repetition' ||
              a.id?.startsWith('daily-review-') ||
              a.id?.startsWith('rep-');
            const subs = submissions.filter(
              (s) =>
                (s.assignmentId && a.id && String(s.assignmentId).trim() === String(a.id).trim()) ||
                (s.assignmentTitle && a.title && String(s.assignmentTitle).trim().toLowerCase() === String(a.title).trim().toLowerCase())
            );
            const realSubs = subs.filter((s) => s.id && Number(s.durationMs) > 0);
            const avg = realSubs.length ? Math.round(realSubs.reduce((s, x) => s + x.score, 0) / realSubs.length) : null;
            const isHidden = parseBoolean(a.isHidden);
            const isFuture = isFutureAssignment(a);
            const openDdmm = a.createdAt ? formatDDMMYYYY(a.createdAt).slice(0, 5) : '';
            const dueBadge = a.dueDate ? getDueDateBadge(a) : null;

            const countText =
              a.type === 'rewrite_vocab' && a.questions?.length
                ? countAssignmentItems(a).label
                : a.type === 'vocab_context' || a.type === 'rewrite_vocab'
                ? `${a.keywords?.length || 0} từ khóa`
                : a.type === 'multiple_choice'
                  ? `${a.questions?.length || 0} câu hỏi`
                  : a.type === 'dictation' || a.type === 'shadowing'
                    ? `${getDictationCount(a)} câu`
                    : a.type === 'grammar'
                      ? 'Tài liệu PDF'
                      : `${a.vocabCards?.length || 0} từ vựng`;

            const TypeIcon =
              a.type === 'vocab_context'
                ? BookOpen
                : a.type === 'multiple_choice'
                  ? ListChecks
                  : a.type === 'dictation'
                    ? Headphones
                    : a.type === 'vocabulary' || isRepetition
                      ? FileJson
                      : a.type === 'shadowing'
                        ? Mic
                        : a.type === 'grammar'
                          ? FilePdf
                          : lessonKind(a) === 'free_speaking'
                            ? MessageCircle
                            : PenTool;

            const infoBody = (
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="h-9 w-9 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-secondary-foreground shrink-0">
                  <TypeIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {a.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className={cn('px-2 py-0.5 rounded-sm border text-xs font-medium', getAssignmentBadgeStyle(lessonKind(a)))}>
                      {getAssignmentTypeLabel(lessonKind(a))}
                    </span>
                    <span className="tabular-nums">{countText}</span>
                    {a.createdAt && (
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {formatDDMMYYYY(a.createdAt)}
                      </span>
                    )}
                    {isFuture && openDdmm && (
                      <Badge variant="warning">Hẹn mở {openDdmm}</Badge>
                    )}
                    {dueBadge && (
                      <Badge variant={dueBadge.tone === 'overdue' ? 'danger' : dueBadge.tone === 'today' ? 'warning' : 'accent'}>
                        {dueBadge.label}
                      </Badge>
                    )}
                  </div>
                  {subs.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                      {avg !== null ? (
                        <>
                          <span className="text-xs text-muted-foreground">TB lớp:</span>
                          <ScoreBadge score={avg} />
                          <span className="text-xs text-muted-foreground tabular-nums">({subs.length} lượt)</span>
                        </>
                      ) : (
                        <Badge variant="accent">Đã đồng bộ ({subs.length} học viên)</Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );

            return (
              <Card
                key={a.id}
                variant="interactive"
                padding="md"
                className={cn(
                  'flex flex-col justify-between gap-3 group',
                  isHidden && 'opacity-75 border-dashed border-border-strong'
                )}
              >
                {isRepetition ? (
                  infoBody
                ) : (
                  <Link href={`/teacher/assignments/${a.id}/edit`} className="block min-w-0">
                    {infoBody}
                  </Link>
                )}

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                  <span
                    className="text-xs text-muted-foreground min-w-0 truncate"
                    title={
                      isFuture
                        ? 'Bài hẹn ngày tương lai chỉ tự mở khi đến ngày hoặc vào Sửa để đổi ngày mở'
                        : undefined
                    }
                  >
                    {isFuture
                      ? `Hẹn mở ${openDdmm} · Chỉ tự mở khi đến ngày`
                      : isHidden
                        ? 'Đang ẩn với học viên'
                        : 'Đang hiển thị'}
                  </span>
                  <div className="flex items-center gap-1">
                    {a.type === 'multiple_choice' && (
                      <Button
                        variant={a.allowHints ? 'secondary' : 'ghost'}
                        size="icon-sm"
                        onClick={() => handleToggleHint(a)}
                        aria-label={a.allowHints ? 'Tắt gợi ý' : 'Bật gợi ý'}
                        title={a.allowHints ? 'Tắt gợi ý' : 'Bật gợi ý'}
                      >
                        <Lightbulb className={cn('h-4 w-4', a.allowHints && 'text-warning')} />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={isFuture || togglingId === String(a.id || '').trim()}
                      onClick={() => handleToggleHidden(a)}
                      aria-label={
                        isFuture
                          ? 'Bài hẹn ngày tương lai chỉ tự mở khi đến ngày hoặc vào Sửa để đổi ngày mở'
                          : isHidden
                            ? 'Hiện bài tập'
                            : 'Ẩn bài tập'
                      }
                      title={
                        isFuture
                          ? 'Bài hẹn ngày tương lai chỉ tự mở khi đến ngày hoặc vào Sửa để đổi ngày mở'
                          : isHidden
                            ? 'Hiện bài tập'
                            : 'Ẩn bài tập'
                      }
                    >
                      {togglingId === String(a.id || '').trim() ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isHidden ? (
                        <EyeOff className="h-4 w-4 text-destructive" />
                      ) : (
                        <Eye className="h-4 w-4 text-success" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleOpenSyncDialog(a)}
                      aria-label="Đồng bộ bài nộp cho học viên"
                      title="Đồng bộ bài nộp cho học viên"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(a)}
                      aria-label="Xóa bài tập"
                      title="Xóa bài tập"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* SR Preview Dialog */}
      <Dialog
        open={Boolean(srPreviewDialog)}
        onClose={() => setSrPreviewDialog(null)}
        title="Xem trước bài ôn tập Spaced Repetition"
        description="Kiểm tra danh sách các mốc ôn tập sẽ được tạo hoặc cập nhật."
        maxWidthClass="max-w-2xl"
        footer={
          srPreviewDialog && (
            <div className="w-full flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground tabular-nums">
                Đã chọn <strong className="text-foreground">{selectedSrIds.length}</strong> bài
              </span>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSrPreviewDialog(null)}>
                  Hủy
                </Button>
                <Button
                  size="sm"
                  loading={isSyncing}
                  disabled={srPreviewDialog.items.length === 0}
                  onClick={handleConfirmSRGeneration}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Xác nhận xuất ({selectedSrIds.length})
                </Button>
              </div>
            </div>
          )
        }
      >
        {srPreviewDialog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Tạo mới', value: srPreviewDialog.newCount, tone: 'text-success' },
                { label: 'Cập nhật', value: srPreviewDialog.updateCount, tone: 'text-warning' },
                { label: 'Xóa', value: srPreviewDialog.deleteCount, tone: 'text-destructive' },
                { label: 'Không đổi', value: srPreviewDialog.unchangedCount, tone: 'text-secondary-foreground' },
              ].map((s) => (
                <div key={s.label} className="rounded-md border border-border bg-rail p-3 text-center">
                  <p className={cn('text-lg font-semibold tabular-nums', s.tone)}>{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {getGhostPaceConfig().autoSrEnabled && (
              <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-md bg-success/10 border border-success/30 text-xs text-foreground">
                <Info className="h-4 w-4 text-success shrink-0 mt-0.5" />
                <span>
                  Đang bật <strong>Tự động xuất bài SR</strong> (trong Cài đặt): bài ôn đến ngày trong kế hoạch sẽ tự xuất hiện
                  cho học viên mà không cần duyệt. Bạn vẫn có thể xuất bản sớm tại đây.
                </span>
              </div>
            )}

            {srPreviewDialog.items.some((i) => i.scheduledFor) && (
              <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-md bg-primary/10 border border-primary/25 text-xs text-foreground">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Các bài được chọn sẽ tự động xuất bản theo lịch lúc 5:00 sáng.</span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                Đang chọn {selectedSrIds.length}/{srPreviewDialog.items.length}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSrIds(srPreviewDialog.items.filter((item) => item.status !== 'delete').map((item) => item.id))}
                >
                  Chọn các bài xuất bản
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedSrIds([])}>
                  Bỏ chọn
                </Button>
              </div>
            </div>

            {srPreviewDialog.items.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5 text-success" />}
                title="Không còn bài ôn tập chờ xuất bản"
                description="Tất cả bài SR hiện có đã được xuất ra danh sách."
              />
            ) : (
              <div className="space-y-2">
                {[...srPreviewDialog.items]
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((item) => {
                    const isSelected = selectedSrIds.includes(item.id);
                    const statusMap = {
                      new: { label: 'Tạo mới', variant: 'success' as const },
                      update: { label: 'Cập nhật', variant: 'warning' as const },
                      delete: { label: 'Xóa', variant: 'danger' as const },
                      unchanged: { label: 'Không đổi', variant: 'neutral' as const },
                    }[item.status];
                    return (
                      <label
                        key={item.id}
                        className={cn(
                          'flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors',
                          isSelected
                            ? 'border-primary/40 bg-primary/8'
                            : 'border-border bg-rail opacity-70 hover:opacity-100'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            setSelectedSrIds((prev) =>
                              prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                            )
                          }
                          className="mt-1 h-4 w-4 rounded border-border accent-primary"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {item.scheduledFor ? `${formatDDMMYYYY(item.scheduledFor)} · 05:00` : item.dateLabel}
                            </span>
                            <Badge variant={statusMap.variant}>{statusMap.label}</Badge>
                            <Badge variant={isSelected ? 'accent' : 'neutral'}>
                              {item.status === 'delete'
                                ? (isSelected ? 'Sẽ xóa' : 'Giữ lại')
                                : (isSelected ? 'Xuất bản' : 'Giữ nguyên')}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {item.cardCount} từ · {item.sources.map((s) => `${s.title} (lần ${s.round})`).join(', ')}
                          </p>
                        </div>
                      </label>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* Sync Specific Assignment Dialog */}
      <Dialog
        open={Boolean(syncDialog)}
        onClose={() => setSyncDialog(null)}
        title="Đồng bộ bài tập"
        description={syncDialog?.assignment.title}
        maxWidthClass="max-w-md"
        footer={
          syncDialog && (
            <>
              <Button variant="ghost" size="sm" onClick={() => setSyncDialog(null)}>
                Hủy
              </Button>
              <Button
                size="sm"
                loading={isSyncing}
                disabled={syncDialog.selectedStudentIds.length === 0}
                onClick={handleConfirmSyncAssignment}
              >
                Đồng bộ ({syncDialog.selectedStudentIds.length})
              </Button>
            </>
          )
        }
      >
        {syncDialog && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Chọn học viên cần đánh dấu hoàn thành (100đ):</span>
              <button
                type="button"
                onClick={() => {
                  const allIds = getStudents().map((st) => st.id);
                  setSyncDialog((s) =>
                    s ? { ...s, selectedStudentIds: s.selectedStudentIds.length === allIds.length ? [] : allIds } : null
                  );
                }}
                className="text-primary hover:underline cursor-pointer font-medium"
              >
                {syncDialog.selectedStudentIds.length === getStudents().length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </button>
            </div>
            <div className="space-y-1.5">
              {getStudents().map((st) => {
                const checked = syncDialog.selectedStudentIds.includes(st.id);
                const submitted = getSubmissions().some(
                  (s) =>
                    s.assignmentId === syncDialog.assignment.id &&
                    String(s.studentName).trim().toLowerCase() === String(st.name).trim().toLowerCase()
                );
                return (
                  <label
                    key={st.id}
                    className={cn(
                      'flex items-center justify-between px-3 py-2.5 rounded-md border cursor-pointer transition-colors',
                      checked ? 'border-primary/40 bg-primary/8' : 'border-border bg-rail'
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          setSyncDialog((s) =>
                            s
                              ? {
                                  ...s,
                                  selectedStudentIds: isChecked
                                    ? [...s.selectedStudentIds, st.id]
                                    : s.selectedStudentIds.filter((x) => x !== st.id),
                                }
                              : null
                          );
                        }}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span className="text-sm font-medium text-foreground">{st.name}</span>
                    </div>
                    <Badge variant={submitted ? 'success' : 'warning'}>
                      {submitted ? 'Đã làm' : 'Chưa nộp'}
                    </Badge>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog
        open={Boolean(confirmDialog)}
        onClose={() => setConfirmDialog(null)}
        title={confirmDialog?.title || 'Xác nhận'}
        maxWidthClass="max-w-sm"
        footer={
          confirmDialog && (
            <>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDialog(null)}>
                Hủy
              </Button>
              <Button
                variant={confirmDialog.destructive ? 'destructive' : 'primary'}
                size="sm"
                onClick={confirmDialog.action}
              >
                {confirmDialog.confirmText || 'Xác nhận'}
              </Button>
            </>
          )
        }
      >
        <p className="text-sm text-secondary-foreground leading-relaxed">{confirmDialog?.message}</p>
      </Dialog>
    </div>
  );
}
