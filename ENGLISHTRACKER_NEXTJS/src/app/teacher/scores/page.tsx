'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit2, Check, X, Trash2, ArrowLeft, Clock, RefreshCw } from 'lucide-react';
import {
  getAssignment,
  getSubmissions,
  getDailyTrackings,
  updateSubmissionScore,
  updateTrackingScore,
  updateSubmissionDate,
  updateTrackingDate,
  deleteSubmission,
  deleteTracking,
  Submission,
  DailyTracking,
  getStudentNames,
  seedIfEmpty,
  hydrateFromBackend,
  isTeacherAuthenticated,
} from '@/lib/local-store';
import { formatDurationCompact } from '@/lib/copy';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { WritingMarkDialog } from '@/components/teacher/WritingMarkDialog';
import { isSpeakingLesson } from '@/lib/writing-grade';
import { essaysToMark, isEssayAnswer } from '@/lib/writing-marks';
import { StudentNameLink } from '@/components/teacher/student/StudentNameLink';
import { ScoreBadge, StudentAvatar } from '@/components/teacher/TeacherShell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

const markLabel = (s: Submission) => {
  const lesson = getAssignment(s.assignmentId, true);
  const skill = lesson && isSpeakingLesson(lesson) ? 'nói' : 'viết';
  return essaysToMark(s) ? `Chấm bài ${skill}` : `Xem điểm ${skill}`;
};

export default function ScoreManagementPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [trackings, setTrackings] = useState<DailyTracking[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>(getStudentNames()[0] || '');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editScore, setEditScore] = useState<string>('');
  const [editDate, setEditDate] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [marking, setMarking] = useState<Submission | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    action: () => Promise<void>;
    title: string;
    message: string;
  } | null>(null);

  const refreshData = () => {
    setSubmissions(
      getSubmissions().filter((s) => {
        if (!s.id) return false;
        if (Number(s.durationMs) > 0) return true;
        const detailsStr = typeof s.details === 'string' ? s.details : JSON.stringify(s.details || {});
        return (
          detailsStr.includes('isTeacherSynced') ||
          detailsStr.includes('manual_selected_students') ||
          detailsStr.includes('auto_submit') ||
          detailsStr.includes('Đồng bộ')
        );
      })
    );
    setTrackings(getDailyTrackings());
  };

  useEffect(() => {
    setIsUnlocked(isTeacherAuthenticated());
    seedIfEmpty();
    refreshData();
  }, []);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const normSelected = String(selectedStudent).trim().toLowerCase();
  const studentSubmissions = submissions.filter(
    (s) => String(s?.studentName || (s as unknown as { student?: string })?.student || '').trim().toLowerCase() === normSelected
  );
  const studentTrackings = trackings.filter(
    (t) => String(t?.studentName || '').trim().toLowerCase() === normSelected
  );

  const allRecords = [
    ...studentSubmissions.map((s) => ({ ...s, isTracking: false as const, date: new Date(s.submittedAt).getTime() })),
    ...studentTrackings.map((t) => ({ ...t, isTracking: true as const, date: new Date(t.submittedAt).getTime() })),
  ].sort((a, b) => b.date - a.date);

  const formatTotalTime = (ms: number) => {
    if (!ms) return '0 phút';
    const totalMins = Math.floor(ms / 60000);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return h > 0 ? `${h} giờ ${m} phút` : `${m} phút`;
  };

  const totalStudentDuration = studentSubmissions.reduce((sum, s) => sum + (s.durationMs || 0), 0);

  const studentStats = getStudentNames()
    .map((name) => {
      const normName = String(name).trim().toLowerCase();
      const subs = submissions.filter(
        (s) => String(s?.studentName || (s as unknown as { student?: string })?.student || '').trim().toLowerCase() === normName
      );
      const totalMs = subs.reduce((sum, s) => sum + (s.durationMs || 0), 0);
      return { name, totalMs, count: subs.length, toMark: subs.reduce((sum, s) => sum + essaysToMark(s), 0) };
    })
    .sort((a, b) => b.totalMs - a.totalMs);

  const handleSave = async (id: string, isTracking: boolean) => {
    const num = parseInt(editScore, 10);
    if (isNaN(num) || num < 0 || num > 100) {
      alert('Điểm phải nằm trong khoảng 0 đến 100.');
      return;
    }
    try {
      if (isTracking) {
        await updateTrackingScore(id, num);
        if (editDate) await updateTrackingDate(id, editDate);
      } else {
        await updateSubmissionScore(id, num);
        if (editDate) await updateSubmissionDate(id, editDate);
      }
      setEditingId(null);
      refreshData();
    } catch (err: any) {
      alert(err?.message || 'Không thể cập nhật điểm.');
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const ok = await hydrateFromBackend(true);
      if (ok) refreshData();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="flex items-center gap-3">
          <Link href="/teacher">
            <Button variant="outline" size="icon" aria-label="Quay lại tổng quan">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Bảng điểm học viên</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Chỉnh sửa hoặc xóa bản ghi điểm nộp bài và báo cáo ngày.</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" loading={isSyncing} onClick={handleSync}>
          <RefreshCw className="h-3.5 w-3.5" />
          Đồng bộ dữ liệu
        </Button>
      </header>

      {/* Student Selector Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {studentStats.map((stat, idx) => {
          const active = stat.name === selectedStudent;
          return (
            <button
              key={stat.name}
              type="button"
              onClick={() => setSelectedStudent(stat.name)}
              className={cn(
                'p-4 rounded-lg border text-left transition-colors cursor-pointer space-y-2',
                active
                  ? 'bg-primary/10 border-primary'
                  : 'bg-surface border-border hover:border-border-strong'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <StudentAvatar name={stat.name} size="sm" />
                {idx === 0 && stat.totalMs > 0 && <Badge variant="accent">Nhiều nhất</Badge>}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{stat.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                  {stat.count} bài · {formatTotalTime(stat.totalMs)}
                </p>
                {stat.toMark > 0 && <Badge variant="warning" className="mt-1.5">{stat.toMark} bài chờ chấm</Badge>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Records List */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <StudentAvatar name={selectedStudent} size="sm" />
            <Select
              aria-label="Chọn học viên"
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-auto min-w-[180px] h-9"
            >
              {getStudentNames().map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Select>
            <StudentNameLink name={selectedStudent} label="Xem dashboard" className="text-xs text-primary whitespace-nowrap" />
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono tabular-nums">
            <span>Tổng: {allRecords.length} bản ghi</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatTotalTime(totalStudentDuration)}
            </span>
          </div>
        </div>

        {allRecords.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Chưa có bản ghi điểm"
              description={`Học viên ${selectedStudent} chưa có bài nộp hoặc báo cáo ngày nào.`}
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {allRecords.map((r) => (
              <div
                key={r.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-elevated/35 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={r.isTracking ? 'accent' : 'neutral'}>
                      {r.isTracking ? 'Báo cáo ngày' : 'Bài tập'}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground tabular-nums">
                      {new Date(r.submittedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">
                    {r.isTracking ? (r as DailyTracking).category : (r as Submission).assignmentTitle}
                  </p>
                  {!r.isTracking && (r as Submission).durationMs ? (
                    <p className="text-xs text-muted-foreground font-mono tabular-nums">
                      Thời lượng: {formatDurationCompact((r as Submission).durationMs)}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {editingId === r.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        type="number"
                        value={editScore}
                        onChange={(e) => setEditScore(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSave(r.id, r.isTracking)}
                        className="w-20 h-9 text-center font-mono font-semibold"
                        aria-label="Điểm mới"
                        autoFocus
                      />
                      <Input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-auto h-9 text-xs font-mono"
                        aria-label="Ngày nộp mới (tùy chọn)"
                      />
                      <Button
                        variant="success"
                        size="icon-sm"
                        onClick={() => handleSave(r.id, r.isTracking)}
                        aria-label="Lưu thay đổi"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setEditingId(null)}
                        aria-label="Hủy chỉnh sửa"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      {!r.isTracking && (r as Submission).quizAnswers?.some((a) => isEssayAnswer(a) && a.studentAnswer) && (
                        <Button variant={essaysToMark(r as Submission) ? 'primary' : 'secondary'} size="sm" className="min-h-11" onClick={() => setMarking(r as Submission)}>
                          {markLabel(r as Submission)}
                        </Button>
                      )}
                      <ScoreBadge score={r.score} />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setEditingId(r.id);
                          setEditScore(r.score.toString());
                          setEditDate('');
                        }}
                        aria-label="Sửa điểm"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setConfirmDialog({
                            title: 'Xóa bản ghi điểm',
                            message: 'Bạn có chắc muốn xóa bản ghi điểm này?',
                            action: async () => {
                              try {
                                if (r.isTracking) await deleteTracking(r.id);
                                else await deleteSubmission(r.id);
                                refreshData();
                              } catch (err: any) {
                                alert(err?.message || 'Không thể xóa bản ghi.');
                              } finally {
                                setConfirmDialog(null);
                              }
                            },
                          })
                        }
                        aria-label="Xóa bản ghi"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {marking && (
        <WritingMarkDialog
          key={marking.id}
          submission={marking}
          assignment={getAssignment(marking.assignmentId, true)}
          onClose={() => setMarking(null)}
          onSaved={() => {
            setMarking(null);
            refreshData();
          }}
        />
      )}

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
              <Button variant="destructive" size="sm" onClick={confirmDialog.action}>
                Xóa
              </Button>
            </>
          )
        }
      >
        <p className="text-sm text-secondary-foreground">{confirmDialog?.message}</p>
      </Dialog>
    </div>
  );
}
