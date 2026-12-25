'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  getAssignment,
  updateAssignmentAsync,
  saveAssignmentAsync,
  isTeacherAuthenticated,
  parseBoolean,
  Assignment,
} from '@/lib/local-store';
import { parseCustomDate, toLocalDateString } from '@/lib/utils';
import { lessonKind } from '@/lib/writing-grade';
import { ArrowLeft, CheckCircle2, Clock, BookOpen, AlertCircle, Loader2 } from 'lucide-react';
import { VocabForm } from '@/components/forms/VocabForm';
import { QuizForm } from '@/components/forms/QuizForm';
import { RewriteVocabForm } from '@/components/forms/RewriteVocabForm';
import { VocabularyForm } from '@/components/forms/VocabularyForm';
import { GrammarForm } from '@/components/forms/GrammarForm';
import { GrammarPdfForm } from '@/components/forms/GrammarPdfForm';
import { LessonForm } from '@/components/forms/LessonForm';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Field } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditAssignmentPage() {
  const router = useRouter();
  const params = useParams();
  const assignmentId = params?.id as string;
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [skill, setSkill] = useState<'Vocab' | 'Grammar' | 'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Repetition'>('Vocab');
  const [createdAtDate, setCreatedAtDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    setIsUnlocked(isTeacherAuthenticated());
  }, []);

  useEffect(() => {
    const a = getAssignment(assignmentId, true);
    if (!a) {
      router.push('/teacher/assignments');
    } else {
      setAssignment(a);
      setSkill(a.skill || 'Vocab');
      if (a.createdAt) {
        setCreatedAtDate(toLocalDateString(a.createdAt));
      } else {
        setCreatedAtDate(toLocalDateString(new Date()));
      }
      setDueDate(a.dueDate ? toLocalDateString(a.dueDate) : '');
    }
  }, [assignmentId, router]);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      setShowExitConfirm(true);
      window.history.pushState(null, '', window.location.href);
    };
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSave = async (data: any) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const createdAtISO = parseCustomDate(createdAtDate).toISOString();
      const todayStr = toLocalDateString(new Date());
      let isHidden =
        assignment?.isHidden !== undefined ? parseBoolean(assignment.isHidden) : createdAtDate > todayStr;
      let isScheduled =
        assignment?.isScheduled !== undefined ? parseBoolean(assignment.isScheduled) : isHidden;

      if (createdAtDate > todayStr) {
        isHidden = true;
        isScheduled = true;
      }

      const { createShadowing, ...assignmentData } = data;
      await updateAssignmentAsync(assignmentId, {
        ...assignmentData,
        skill,
        createdAt: createdAtISO,
        dueDate: dueDate || null,
        isHidden,
        isScheduled,
      });

      if (assignment?.type === 'dictation' && createShadowing) {
        const shadowingSentences = assignmentData.sentences || assignment.sentences || [];
        let shadowingTitle = assignmentData.title;
        if (shadowingTitle.startsWith('D')) {
          shadowingTitle = 'S' + shadowingTitle.substring(1);
        } else {
          shadowingTitle = `Shadowing: ${assignmentData.title}`;
        }
        await saveAssignmentAsync({
          title: shadowingTitle,
          type: 'shadowing',
          skill: 'Speaking',
          createdAt: createdAtISO,
          dueDate: dueDate || undefined,
          isHidden,
          isScheduled,
          sentences: shadowingSentences,
          passage: assignmentData.passage,
          sourceDictationId: assignmentId,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any);
      }

      setSuccess(true);
      setTimeout(() => router.push('/teacher/assignments'), 900);
    } catch (err: unknown) {
      console.error('Lỗi khi cập nhật bài tập trên DB:', err);
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật bài tập lên máy chủ. Vui lòng kiểm tra kết nối.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const triggerFormSave = () => {
    const btn = document.querySelector('.assignment-form-submit-btn') as HTMLButtonElement | null;
    if (btn) {
      btn.click();
    } else {
      router.push('/teacher/assignments');
    }
  };

  if (!assignment) {
    return (
      <div className="max-w-5xl mx-auto space-y-4 py-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="icon"
          onClick={() => setShowExitConfirm(true)}
          aria-label="Quay lại danh sách bài tập"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Chỉnh sửa bài tập
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Đang sửa: &quot;{assignment.title}&quot;
          </p>
        </div>
      </div>

      {isSaving && (
        <Card className="border-primary/35 bg-primary/10 text-primary" padding="sm">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            Đang cập nhật dữ liệu lên hệ thống...
          </div>
        </Card>
      )}

      {saveError && (
        <Card className="border-destructive/35 bg-destructive/10 text-destructive" padding="sm">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        </Card>
      )}

      {success && (
        <Card className="border-success/35 bg-success/10 text-success" padding="sm">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Đã cập nhật thành công. Đang quay về danh sách bài tập...
          </div>
        </Card>
      )}

      {/* Date & Skill Scheduler */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <Field
            label="Ngày mở bài cho học viên (chọn tương lai để hẹn ngày mở)"
            hint="Bài tập chỉ hiển thị với học viên kể từ ngày này"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary shrink-0" />
              <Input
                type="date"
                className="text-base md:text-sm"
                value={createdAtDate}
                onChange={(e) => setCreatedAtDate(e.target.value)}
              />
            </div>
          </Field>
        </Card>

        <Card>
          <Field
            label="Hạn nộp (tùy chọn)"
            hint="Để trống nếu không giới hạn hạn nộp"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-warning shrink-0" />
              <Input
                type="date"
                className="text-base md:text-sm"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </Field>
        </Card>

        <Card>
          <Field label="Kỹ năng đánh giá" hint="Dùng để phân tích theo nhóm kỹ năng">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary shrink-0" />
              <Select
                value={skill}
                onChange={(e) => setSkill(e.target.value as typeof skill)}
              >
                <option value="Vocab">Từ vựng (Vocabulary)</option>
                <option value="Grammar">Ngữ pháp (Grammar)</option>
                <option value="Listening">Nghe chép (Listening)</option>
                <option value="Reading">Đọc hiểu (Reading)</option>
                <option value="Writing">Viết (Writing)</option>
                <option value="Speaking">Nói (Speaking)</option>
              </Select>
            </div>
          </Field>
        </Card>
      </div>

      {/* Form */}
      <Card padding="lg">
        {assignment.type === 'vocab_context' && <VocabForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        {lessonKind(assignment) === 'grammar_lesson' && <GrammarForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        {lessonKind(assignment) === 'multiple_choice' && <QuizForm onSave={handleSave} isSaving={isSaving} initialData={assignment} onReadingChange={(reading) => setSkill(reading ? 'Reading' : 'Grammar')} />}
        {assignment.type === 'rewrite_vocab' && <RewriteVocabForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        {assignment.type === 'dictation' && <LessonForm key="dictation" kind="dictation" onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        {assignment.type === 'vocabulary' && <VocabularyForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        {assignment.type === 'shadowing' && <LessonForm key="shadowing" kind="shadowing" onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        {assignment.type === 'grammar' && <GrammarPdfForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
      </Card>

      <Dialog
        open={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        title="Lưu thay đổi trước khi thoát?"
        description={`Bạn đang chỉnh sửa "${assignment.title}".`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowExitConfirm(false)}>
              Tiếp tục sửa
            </Button>
            <Button variant="destructive" onClick={() => router.push('/teacher/assignments')}>
              Không lưu
            </Button>
            <Button
              onClick={() => {
                setShowExitConfirm(false);
                triggerFormSave();
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              Lưu &amp; Thoát
            </Button>
          </>
        }
      >
        <p className="text-sm text-secondary-foreground">
          Các chỉnh sửa chưa lưu sẽ bị hủy nếu bạn rời trang ngay bây giờ.
        </p>
      </Dialog>
    </div>
  );
}
