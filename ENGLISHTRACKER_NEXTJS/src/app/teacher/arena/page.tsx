'use client';

import { useEffect, useState } from 'react';
import { Gauge, Swords } from 'lucide-react';
import {
  getGhostPaceConfig,
  parseBoolean,
  type Assignment,
} from '@/lib/local-store';
import { parseCustomDate, toLocalDateString } from '@/lib/utils';
import {
  getVocabularyRaceSettings,
  publishVocabularyRaceDeck,
  setVocabularyAssignmentRace,
} from '@/lib/vocab-review';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { GhostPaceModal } from '@/components/modals/GhostPaceModal';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Select } from '@/components/ui/input';

function getRaceWordCount(assignment?: Assignment): number {
  return new Set(
    assignment?.vocabCards
      ?.map((card) => card.word?.trim().toLowerCase())
      .filter((word): word is string => Boolean(word && !word.includes(',')))
  ).size;
}

function isFutureDatedAssignment(assignment?: Assignment): boolean {
  if (!assignment?.createdAt) return false;
  return toLocalDateString(assignment.createdAt) > toLocalDateString(new Date());
}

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
      if (!controller.signal.aborted) setError('Không tải được cấu hình thi đấu.');
    });
    return () => controller.abort();
  }, [revision]);

  const published = settings?.publishedAssignmentId;
  const publishedTitle = assignments.find((assignment) => assignment.id === published)?.title;
  const selected = assignments.find((assignment) => assignment.id === (assignmentId || published));
  const wordCount = getRaceWordCount(selected);
  const selectedHidden = selected ? parseBoolean(selected.isHidden) : false;
  const selectedFuture = isFutureDatedAssignment(selected);
  const enabled = Boolean(selected && settings?.enabledAssignmentIds.includes(selected.id));

  const publishDisabledReason = !selected
    ? 'Chưa chọn bài'
    : selectedHidden || selectedFuture
      ? 'Bài đang ẩn hoặc lịch tương lai'
      : wordCount < 8
        ? `Cần ít nhất 8 từ hợp lệ (hiện có ${wordCount}/8)`
        : published === selected.id
          ? 'Bài này đang mở làm Cổng đấu'
          : '';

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
      setError('Không lưu được cấu hình thi đấu. Kiểm tra bài đã mở và có đủ từ hợp lệ.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card id="cong-dau">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 text-primary">
            <Swords className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <CardTitle>Cổng đấu toàn lớp &amp; bài giao</CardTitle>
            <CardDescription>Quản lý đấu trường chung toàn lớp và chế độ thi đấu trong từng bài từ vựng.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <div className="space-y-4">
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-secondary-foreground">
          <li className="rounded-md border border-border bg-rail p-3">
            <strong className="text-foreground block mb-0.5">Bước 1: Chọn bộ từ</strong>
            Chọn bài từ vựng đang mở và có từ 8 từ hợp lệ trở lên.
          </li>
          <li className="rounded-md border border-border bg-rail p-3">
            <strong className="text-foreground block mb-0.5">Bước 2: Mở cổng / Bật đấu</strong>
            Mở Cổng đấu toàn lớp tại Sảnh, hoặc bật thi đấu riêng trong bài giao.
          </li>
          <li className="rounded-md border border-border bg-rail p-3">
            <strong className="text-foreground block mb-0.5">Bước 3: Học viên thi đấu</strong>
            Học viên vào Sảnh Chiến Đấu hoặc Nhiệm vụ để thi đấu từ vựng.
          </li>
        </ol>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {!settings ? (
          error ? (
            <Button variant="outline" className="min-h-[44px]" onClick={() => { setError(''); setRevision(revision + 1); }}>
              Tải lại
            </Button>
          ) : (
            <p role="status" className="text-sm text-muted-foreground">Đang tải cấu hình thi đấu…</p>
          )
        ) : (
          <>
            <p role="status" className="text-sm text-secondary-foreground">
              {published ? `Cổng đấu toàn lớp đang mở: ${publishedTitle || 'Đang tải tên bài…'}` : 'Chưa mở Cổng đấu toàn lớp.'}
            </p>
            <Field label="Chọn bài từ vựng" htmlFor="race-assignment" className="max-w-xl">
              <Select
                id="race-assignment"
                value={selected?.id || ''}
                onChange={(event) => setAssignmentId(event.target.value)}
                disabled={busy || assignments.length === 0}
                className="min-h-[44px]"
              >
                <option value="" disabled>{assignments.length ? 'Chọn bài từ vựng' : 'Chưa có bài từ vựng nào'}</option>
                {assignments.map((assignment) => {
                  const count = getRaceWordCount(assignment);
                  const tags: string[] = [];
                  if (parseBoolean(assignment.isHidden)) tags.push('[Đang ẩn]');
                  if (isFutureDatedAssignment(assignment)) tags.push('[Lịch tương lai]');
                  if (count < 8) tags.push(`[${count}/8 từ]`);
                  return (
                    <option key={assignment.id} value={assignment.id}>
                      {assignment.title}{tags.length ? ` · ${tags.join(' ')}` : ''}
                    </option>
                  );
                })}
              </Select>
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-rail p-3.5 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button
                    className="min-h-[44px]"
                    disabled={busy || Boolean(publishDisabledReason)}
                    onClick={() => { if (selected) void save(() => publishVocabularyRaceDeck(selected.id)); }}
                  >
                    Mở Cổng đấu toàn lớp
                  </Button>
                  {published && (
                    <Button
                      variant="outline"
                      className="min-h-[44px]"
                      disabled={busy}
                      onClick={() => void save(() => publishVocabularyRaceDeck(null))}
                    >
                      Đóng Cổng đấu
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Công bố bộ 8–10 từ lên Cổng đấu tại Sảnh học viên (bắt buộc bài đang mở và &ge; 8 từ hợp lệ).
                </p>
                {publishDisabledReason && (
                  <p role="status" className="text-xs font-medium text-warning">
                    Chưa thể mở: {publishDisabledReason}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border bg-rail p-3.5 space-y-2">
                <Button
                  variant="outline"
                  className="min-h-[44px]"
                  disabled={busy || !selected || (!enabled && wordCount === 0)}
                  onClick={() => { if (selected) void save(() => setVocabularyAssignmentRace(selected.id, !enabled)); }}
                >
                  {enabled ? 'Tắt thi đấu trong bài giao này' : 'Bật thi đấu trong bài giao này'}
                </Button>
                <p className="text-xs text-muted-foreground">
                  {selected
                    ? enabled
                      ? 'Đang bật chế độ thi đấu khi học viên làm bài này trong mục Nhiệm vụ.'
                      : 'Bài giao này hiện học ở chế độ thường (chưa bật thi đấu).'
                    : 'Chọn một bài ở trên để bật/tắt chế độ thi đấu riêng cho bài giao đó.'}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

export default function TeacherArenaPage() {
  const {
    isUnlocked,
    setIsUnlocked,
    assignments,
    isSyncing,
    setIsSyncing,
    isRefreshing,
    refreshData,
  } = useTeacherData();

  const [paceModalOpen, setPaceModalOpen] = useState(false);
  const [pace, setPace] = useState(() => getGhostPaceConfig());

  useEffect(() => {
    setPace(getGhostPaceConfig());
  }, [isRefreshing, assignments]);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const vocabAssignments = assignments
    .filter((a) => a.type === 'vocabulary')
    .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime());

  return (
    <div className="space-y-6">
      <TeacherHeader
        title="Cổng đấu từ vựng"
        description="Mở Cổng đấu toàn lớp, bật chế độ thi đấu theo bài và cấu hình tốc độ đối thủ."
        isSyncing={isSyncing}
        isRefreshing={isRefreshing}
        setIsSyncing={setIsSyncing}
        refreshData={refreshData}
        onLock={() => setIsUnlocked(false)}
        extraActions={
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            onClick={() => setPaceModalOpen(true)}
          >
            <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
            Tốc độ đối thủ
          </Button>
        }
      />

      <VocabularyRaceSettings assignments={vocabAssignments} />

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-surface-elevated border border-border flex items-center justify-center shrink-0 text-primary">
              <Gauge className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">Tốc độ đối thủ hiện tại</h2>
              <p className="text-sm text-secondary-foreground">
                Nhịp hoàn thành mỗi từ:{' '}
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {pace.minSecPerWord}–{pace.maxSecPerWord} giây/từ
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Áp dụng khi mở Cổng đấu chưa có lượt đấu ghi nhận trước đó hoặc dùng mốc huấn luyện viên.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="min-h-[44px] shrink-0"
            onClick={() => setPaceModalOpen(true)}
          >
            <Gauge className="h-4 w-4" aria-hidden="true" />
            Chỉnh tốc độ đối thủ
          </Button>
        </div>
      </Card>

      <GhostPaceModal
        isOpen={paceModalOpen}
        onClose={() => setPaceModalOpen(false)}
        onUpdated={() => setPace(getGhostPaceConfig())}
      />
    </div>
  );
}
