'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Calendar, Edit2, Search } from 'lucide-react';
import {
  getStudentNames,
  getVocabularyCards,
  getVocabProgressList,
  getGamificationProfiles,
  findVocabProgress,
  syncPhaseAsync,
  Assignment,
} from '@/lib/local-store';
import { formatDDMMYYYY, parseCustomDate } from '@/lib/utils';
import { summarizeVocabProgress, visibleLibraryCards } from '@/lib/vocab-library';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader, StudentAvatar } from '@/components/teacher/TeacherShell';
import { StudentNameLink } from '@/components/teacher/student/StudentNameLink';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field, Input, Select } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';

const STAGE_LABEL: Record<number, string> = {
  0: 'Chưa học',
  1: 'Stage 1 · 1 ngày',
  2: 'Stage 2 · 3 ngày',
  3: 'Stage 3 · 7 ngày',
  4: 'Stage 4 · 14 ngày',
  5: 'Stage 5 · 30 ngày',
};

export default function TeacherVocabularyPage() {
  const {
    isUnlocked,
    setIsUnlocked,
    assignments,
    isSyncing,
    setIsSyncing,
    isRefreshing,
    refreshData,
  } = useTeacherData();

  const [syncPhaseDialog, setSyncPhaseDialog] = useState<{
    assignment: Assignment;
    studentName: string;
    phase: number;
  } | null>(null);
  const [wordQuery, setWordQuery] = useState('');

  // Monitoring needs current numbers, not the copy cached earlier in this session.
  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  // Same word set and total as the students' /library.
  const libraryCards = visibleLibraryCards(getVocabularyCards(), assignments);
  const query = wordQuery.trim().toLowerCase();
  const shownCards = query
    ? libraryCards.filter((c) => c.word.toLowerCase().includes(query) || (c.meaning || '').toLowerCase().includes(query))
    : libraryCards;

  const submitManualPhaseEdit = async () => {
    if (!syncPhaseDialog || !syncPhaseDialog.studentName) {
      alert('Vui lòng chọn học viên.');
      return;
    }
    try {
      await syncPhaseAsync(
        syncPhaseDialog.assignment.id,
        'MANUAL',
        syncPhaseDialog.studentName,
        Math.max(1, Math.min(5, syncPhaseDialog.phase || 1))
      );
      setSyncPhaseDialog(null);
      await refreshData();
      alert('Đã cập nhật Phase thành công.');
    } catch {
      alert('Không thể cập nhật Phase.');
    }
  };

  const vocabAssignments = assignments
    .filter((a) => a.type === 'vocabulary')
    .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime());

  const profiles = getGamificationProfiles();
  const allProgress = getVocabProgressList();
  const now = new Date();

  return (
    <div className="space-y-6">
      <TeacherHeader
        title="Kho từ vựng & Spaced Repetition"
        description="Theo dõi tiến độ ghi nhớ 5 mốc (1–3–7–14–30 ngày) của từng học viên."
        isSyncing={isSyncing}
        isRefreshing={isRefreshing}
        setIsSyncing={setIsSyncing}
        refreshData={refreshData}
        onLock={() => setIsUnlocked(false)}
      />

      {/* Shared vocabulary library */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Kho từ vựng</CardTitle>
            <CardDescription>
              Tổng cộng <span className="font-mono text-foreground">{libraryCards.length}</span> từ vựng theo lịch Spaced Repetition.
            </CardDescription>
          </div>
        </CardHeader>
        {libraryCards.length === 0 ? (
          <EmptyState icon={<BookOpen className="h-5 w-5" />} title="Kho từ vựng đang trống" description="Chưa có từ nào được mở cho học viên." />
        ) : (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                className="pl-9"
                placeholder="Tìm từ vựng hoặc nghĩa tiếng Việt..."
                aria-label="Tìm kiếm từ vựng"
                value={wordQuery}
                onChange={(e) => setWordQuery(e.target.value)}
              />
            </div>
            {shownCards.length === 0 ? (
              <p className="text-sm text-muted-foreground">Không tìm thấy từ phù hợp.</p>
            ) : (
              <ul className="grid max-h-80 grid-cols-1 gap-x-4 overflow-y-auto rounded-md border border-border bg-rail p-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {shownCards.map((card) => (
                  <li key={card.id} className="flex min-w-0 gap-2 py-1">
                    <span className="font-medium text-foreground whitespace-nowrap">{card.word}</span>
                    <span className="truncate text-muted-foreground" title={card.meaning}>{card.meaning}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Card>

      {/* Student SR Table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Tiến độ theo học viên</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tính trên {libraryCards.length} từ trong kho. &quot;Cần ôn&quot; chỉ gồm từ đã học và đã đến hạn.
          </p>
        </div>

        <div className="xl:overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="max-xl:sr-only">
              <tr className="border-b border-border text-xs text-muted-foreground bg-rail/60">
                <th className="px-5 py-2.5 text-left font-medium">Học viên</th>
                <th className="px-5 py-2.5 whitespace-nowrap text-center font-medium">Đã học</th>
                <th className="px-5 py-2.5 whitespace-nowrap text-center font-medium">Đã thuộc</th>
                <th className="px-5 py-2.5 whitespace-nowrap text-center font-medium">Phân bổ chặng 1–5</th>
                <th className="px-5 py-2.5 whitespace-nowrap text-center font-medium">Cần ôn hôm nay</th>
                <th className="px-5 py-2.5 whitespace-nowrap text-center font-medium">Ôn gần nhất</th>
                <th className="px-5 py-2.5 whitespace-nowrap text-center font-medium">Chuỗi ngày</th>
              </tr>
            </thead>
            <tbody className="max-xl:block divide-y divide-border">
              {getStudentNames().map((name) => {
                const summary = summarizeVocabProgress(
                  libraryCards,
                  allProgress.filter((p) => p.studentName === name),
                  findVocabProgress,
                  now,
                );
                const profile = profiles.find((p) => p.studentName === name);

                return (
                  <tr key={name} className="transition-colors hover:bg-surface-elevated/40 max-xl:grid max-xl:grid-cols-2 max-xl:gap-x-4 max-xl:gap-y-2 max-xl:px-3 xl:first:pl-5 max-xl:py-4 sm:max-xl:grid-cols-5">
                    <td className="whitespace-nowrap max-xl:col-span-full xl:px-3 xl:first:pl-5 xl:py-3.5">
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar name={name} size="sm" />
                        <StudentNameLink name={name} className="font-medium text-foreground" />
                      </div>
                    </td>
                    <td className="whitespace-nowrap max-xl:flex max-xl:flex-col max-xl:items-start max-xl:gap-1 xl:px-3 xl:first:pl-5 xl:py-3.5 xl:text-center font-mono tabular-nums text-foreground"><span className="font-sans text-xs font-normal text-muted-foreground xl:hidden">Đã học</span>
                      {summary.learned} / {libraryCards.length}
                    </td>
                    <td className="whitespace-nowrap max-xl:flex max-xl:flex-col max-xl:items-start max-xl:gap-1 xl:px-3 xl:first:pl-5 xl:py-3.5 xl:text-center font-mono tabular-nums text-success font-medium"><span className="font-sans text-xs font-normal text-muted-foreground xl:hidden">Đã thuộc</span>
                      {summary.mastered}
                    </td>
                    <td className="whitespace-nowrap max-xl:flex max-xl:flex-col max-xl:items-start max-xl:gap-1 xl:px-3 xl:first:pl-5 xl:py-3.5 xl:text-center text-xs font-mono tabular-nums text-secondary-foreground whitespace-nowrap max-xl:col-span-full"><span className="font-sans text-xs font-normal text-muted-foreground xl:hidden">Chặng 1–5</span>
                      {summary.stageCounts.slice(1).map((count, i) => `S${i + 1}: ${count}`).join(' · ')}
                    </td>
                    <td className="whitespace-nowrap max-xl:flex max-xl:flex-col max-xl:items-start max-xl:gap-1 xl:px-3 xl:first:pl-5 xl:py-3.5 xl:text-center whitespace-nowrap"><span className="font-sans text-xs font-normal text-muted-foreground xl:hidden">Cần ôn hôm nay</span>
                      {summary.learned === 0 ? (
                        <Badge variant="neutral">Chưa bắt đầu</Badge>
                      ) : (
                        <Badge variant={summary.due > 0 ? 'warning' : 'success'}>{summary.due} từ</Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap max-xl:flex max-xl:flex-col max-xl:items-start max-xl:gap-1 xl:px-3 xl:first:pl-5 xl:py-3.5 xl:text-center font-mono tabular-nums text-secondary-foreground whitespace-nowrap"><span className="font-sans text-xs font-normal text-muted-foreground xl:hidden">Ôn gần nhất</span>
                      {summary.lastReviewed ? formatDDMMYYYY(summary.lastReviewed) : '—'}
                    </td>
                    <td className="whitespace-nowrap max-xl:flex max-xl:flex-col max-xl:items-start max-xl:gap-1 xl:px-3 xl:first:pl-5 xl:py-3.5 xl:text-center font-mono tabular-nums text-secondary-foreground"><span className="font-sans text-xs font-normal text-muted-foreground xl:hidden">Chuỗi ngày</span>
                      {profile?.streakCount || 0} ngày
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Vocabulary Assignments Phase List */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Các bộ từ vựng đã giao</CardTitle>
            <CardDescription>Kiểm tra và điều chỉnh thủ công Phase ghi nhớ cho từng bài từ vựng.</CardDescription>
          </div>
        </CardHeader>

        {vocabAssignments.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="Chưa có bài tập từ vựng"
            description="Tạo một bài học từ vựng để bắt đầu theo dõi chu kỳ Spaced Repetition."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {vocabAssignments.map((a) => {
              const created = parseCustomDate(a.createdAt).getTime();
              const daysDiff = Math.max(0, Math.floor((Date.now() - created) / (1000 * 3600 * 24)));
              let stage = 1;
              let cumulativeDays = 0;
              const intervals = [1, 3, 7, 14, 30];
              if (daysDiff === 0) stage = 0;
              else {
                for (let i = 0; i < intervals.length; i++) {
                  if (daysDiff > cumulativeDays + intervals[i]) {
                    cumulativeDays += intervals[i];
                    stage = i + 2;
                  } else break;
                }
                stage = Math.min(stage, 5);
              }

              return (
                <div
                  key={a.id}
                  className="p-4 rounded-md border border-border bg-rail flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-foreground line-clamp-2">{a.title}</h3>
                      <Badge variant="accent">{STAGE_LABEL[stage] || 'Stage 1'}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground font-mono tabular-nums">
                      <span>{a.vocabCards?.length || 0} từ</span>
                      {a.createdAt && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDDMMYYYY(a.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                    <span className="text-xs text-muted-foreground tabular-nums">{daysDiff} ngày đã trôi qua</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSyncPhaseDialog({ assignment: a, studentName: '', phase: stage || 1 })}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Chỉnh Phase
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(syncPhaseDialog)}
        onClose={() => setSyncPhaseDialog(null)}
        title="Chỉnh sửa Phase thủ công"
        description={syncPhaseDialog?.assignment.title}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setSyncPhaseDialog(null)}>
              Hủy
            </Button>
            <Button size="sm" onClick={submitManualPhaseEdit}>
              Lưu thay đổi
            </Button>
          </>
        }
      >
        {syncPhaseDialog && (
          <div className="space-y-4">
            <Field label="Chọn học viên" htmlFor="phase-student-select">
              <Select
                id="phase-student-select"
                value={syncPhaseDialog.studentName}
                onChange={(e) => setSyncPhaseDialog((s) => (s ? { ...s, studentName: e.target.value } : null))}
              >
                <option value="">-- Chọn học viên --</option>
                <option value="ALL_STUDENTS">Tất cả học viên</option>
                {getStudentNames().map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Mốc Phase (1–5)" htmlFor="phase-number-select">
              <Select
                id="phase-number-select"
                value={syncPhaseDialog.phase}
                onChange={(e) => setSyncPhaseDialog((s) => (s ? { ...s, phase: Number(e.target.value) } : null))}
              >
                <option value={1}>Phase 1 (1 ngày)</option>
                <option value={2}>Phase 2 (3 ngày)</option>
                <option value={3}>Phase 3 (7 ngày)</option>
                <option value={4}>Phase 4 (14 ngày)</option>
                <option value={5}>Phase 5 (30 ngày)</option>
              </Select>
            </Field>
          </div>
        )}
      </Dialog>
    </div>
  );
}
