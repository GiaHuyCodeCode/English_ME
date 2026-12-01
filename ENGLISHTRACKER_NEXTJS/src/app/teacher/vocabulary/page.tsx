'use client';

import { useEffect, useState } from 'react';
import { BookOpen, RefreshCw, Calendar, Edit2 } from 'lucide-react';
import {
  getStudentNames,
  getVocabularyCards,
  getVocabProgressList,
  getGamificationProfiles,
  findVocabProgress,
  syncVocabProgressFromAssignments,
  syncPhaseAsync,
  Assignment,
  VocabCard,
} from '@/lib/local-store';
import { formatDDMMYYYY, parseCustomDate } from '@/lib/utils';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { getVocabularyRaceSettings, publishVocabularyRaceDeck, setVocabularyAssignmentRace } from '@/lib/vocab-review';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader, StudentAvatar } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field, Select } from '@/components/ui/input';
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

function VocabularyRaceSettings({ assignments }: { assignments: Assignment[] }) {
  const [settings, setSettings] = useState<Awaited<ReturnType<typeof getVocabularyRaceSettings>>>();
  const [assignmentId, setAssignmentId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getVocabularyRaceSettings(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setSettings(result);
        setError('');
      }
    }).catch(() => {
      if (!controller.signal.aborted) setError('Không tải được cấu hình đua.');
    });
    return () => controller.abort();
  }, [revision]);

  const published = settings?.publishedAssignmentId;
  const eligible = assignments.filter(isAssignmentVisibleToStudent);
  const publishedTitle = assignments.find((assignment) => assignment.id === published)?.title;
  const selected = eligible.find((assignment) => assignment.id === (assignmentId || published));
  const words = new Set(selected?.vocabCards
    ?.map((card) => card.word?.trim().toLowerCase())
    .filter((word) => word && !word.includes(',')));
  const enabled = selected && settings?.enabledAssignmentIds.includes(selected.id);

  const save = async (update: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await update();
      try {
        setSettings(await getVocabularyRaceSettings());
      } catch {
        setSettings(undefined);
        setError('Đã lưu thay đổi. Tải lại để xem cấu hình mới.');
      }
    } catch {
      setError('Không lưu được cấu hình đua. Kiểm tra bài đã mở và có đủ từ hợp lệ.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Đua Vocabulary</CardTitle>
          <CardDescription>Bộ đua chung dùng 8–10 từ hợp lệ đầu tiên, mỗi từ chỉ xuất hiện một lần.</CardDescription>
        </div>
      </CardHeader>
      <div className="space-y-3">
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {!settings ? (
          error ? <Button variant="outline" onClick={() => { setError(''); setRevision(revision + 1); }}>Tải lại</Button>
            : <p role="status" className="text-sm text-muted-foreground">Đang tải cấu hình đua…</p>
        ) : <>
          <p role="status" className="text-sm text-secondary-foreground">
            {published ? `Bộ đua chung đang mở: ${publishedTitle || 'Đang tải tên bài…'}` : 'Chưa mở bộ đua chung.'}
          </p>
          <Field label="Bài từ vựng" htmlFor="race-assignment" className="max-w-xl">
            <Select id="race-assignment" value={selected?.id || ''} onChange={(event) => setAssignmentId(event.target.value)}
              disabled={busy || eligible.length === 0}>
              <option value="" disabled>{eligible.length ? 'Chọn bài đã giao' : 'Chưa có bài từ vựng đã mở'}</option>
              {eligible.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.title}</option>)}
            </Select>
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy || !selected || words.size < 8 || published === selected.id}
              onClick={() => { if (selected) void save(() => publishVocabularyRaceDeck(selected.id)); }}>
              Mở bộ đua chung
            </Button>
            {published && <Button variant="outline" disabled={busy} onClick={() => void save(() => publishVocabularyRaceDeck(null))}>
              Đóng bộ đua chung
            </Button>}
            {selected && <Button variant="outline" disabled={busy || (!enabled && words.size === 0)}
              onClick={() => void save(() => setVocabularyAssignmentRace(selected.id, !enabled))}>
              {enabled ? 'Tắt đua trong bài này' : 'Bật đua trong bài này'}
            </Button>}
          </div>
          {selected && <p role="status" className="text-sm text-muted-foreground">
            {enabled ? 'Đã bật đua trong bài đã giao.' : 'Bài đã giao hiện học theo chế độ thường.'}
            {words.size < 8 && ` Bài này có ${words.size} từ hợp lệ và cần tối thiểu 8 từ để mở đua chung.`}
          </p>}
        </>}
      </div>
    </Card>
  );
}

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

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const baseCards = getVocabularyCards();
  const assignCards = assignments.filter((a) => a.type === 'vocabulary').flatMap((a) => a.vocabCards || []);
  const totalCardsMap = new Map<string, VocabCard>();
  baseCards.forEach((c) => {
    const k = c.word.trim().toLowerCase();
    if (k) totalCardsMap.set(k, c);
  });
  assignCards.forEach((c) => {
    const k = c.word.trim().toLowerCase();
    if (k && !totalCardsMap.has(k)) totalCardsMap.set(k, c);
  });
  const totalCards = Array.from(totalCardsMap.values());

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
        extraActions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              syncVocabProgressFromAssignments();
              refreshData();
              alert('Đã đồng bộ tiến độ từ vựng.');
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Đồng bộ tiến độ
          </Button>
        }
      />

      <VocabularyRaceSettings assignments={vocabAssignments} />

      {/* Student SR Table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Tiến độ theo học viên</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tổng số từ vựng trong kho hiện tại: <span className="font-mono text-foreground">{totalCards.length}</span> từ.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-rail/60">
                <th className="px-5 py-2.5 text-left font-medium">Học viên</th>
                <th className="px-5 py-2.5 text-center font-medium">Đang học</th>
                <th className="px-5 py-2.5 text-center font-medium">Đã thuộc (Stage 5)</th>
                <th className="px-5 py-2.5 text-center font-medium">Cần ôn hôm nay</th>
                <th className="px-5 py-2.5 text-center font-medium">Chuỗi ngày</th>
                <th className="px-5 py-2.5 text-right font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {getStudentNames().map((name) => {
                const progress = allProgress.filter((p) => p.studentName === name);
                const learnedCount = totalCards.filter((card) => {
                  const prog = findVocabProgress(progress, card);
                  return prog && prog.stage > 0;
                }).length;
                const masterCount = totalCards.filter((card) => {
                  const prog = findVocabProgress(progress, card);
                  return prog && prog.stage >= 5;
                }).length;
                const dueCount = totalCards.filter((card) => {
                  const prog = findVocabProgress(progress, card);
                  if (!prog) return false;
                  return new Date(prog.nextReviewDate) <= now;
                }).length;
                const profile = profiles.find((p) => p.studentName === name);

                return (
                  <tr key={name} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar name={name} size="sm" />
                        <span className="font-medium text-foreground">{name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono tabular-nums text-foreground">
                      {learnedCount} / {totalCards.length}
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono tabular-nums text-success font-medium">
                      {masterCount}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge variant={dueCount > 0 ? 'warning' : 'success'}>{dueCount} từ</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono tabular-nums text-secondary-foreground">
                      {profile?.streakCount || 0} ngày
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {dueCount === 0 ? (
                        <span className="text-xs text-success font-medium">Đã ôn đủ</span>
                      ) : (
                        <span className="text-xs text-warning font-medium">Còn {dueCount} từ đến hạn</span>
                      )}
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
