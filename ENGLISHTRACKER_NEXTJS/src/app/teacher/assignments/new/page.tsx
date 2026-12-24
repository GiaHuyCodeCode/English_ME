'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveAssignmentAsync, isTeacherAuthenticated } from '@/lib/local-store';
import { parseCustomDate, toLocalDateString } from '@/lib/utils';
import {
  BookOpen,
  ListChecks,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  FileJson,
  PenTool,
  Headphones,
  Clock,
  Mic,
  MessageCircle,
  NotebookText,
  Loader2,
} from 'lucide-react';
import { VocabForm } from '@/components/forms/VocabForm';
import { QuizForm } from '@/components/forms/QuizForm';
import { RewriteVocabForm } from '@/components/forms/RewriteVocabForm';
import { VocabularyForm } from '@/components/forms/VocabularyForm';
import { GrammarForm } from '@/components/forms/GrammarForm';
import { GrammarPdfForm } from '@/components/forms/GrammarPdfForm';
import { LessonForm } from '@/components/forms/LessonForm';
import { FilePdf } from '@/components/ui/FilePdf';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Field } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';

import type { ComponentType } from 'react';
import type { AssignmentType } from '@/lib/types';

type Tab = 'vocab_context' | 'multiple_choice' | 'rewrite_vocab' | 'free_speaking' | 'dictation' | 'vocabulary' | 'shadowing' | 'grammar_lesson' | 'grammar';

const TYPE_OPTIONS: { key: Tab; icon: ComponentType<{ className?: string }>; label: string; desc: string }[] = [
  { key: 'vocabulary', icon: FileJson, label: 'Học từ vựng', desc: 'Flashcard, Quiz, Chính tả' },
  { key: 'vocab_context', icon: BookOpen, label: 'Điền ngữ cảnh (C)', desc: 'Mã C[STT]' },
  { key: 'multiple_choice', icon: ListChecks, label: 'Trắc nghiệm (G)', desc: 'Mã G[STT]' },
  { key: 'rewrite_vocab', icon: PenTool, label: 'Luyện viết (W)', desc: 'Mã W[STT]' },
  { key: 'free_speaking', icon: MessageCircle, label: 'Nói tự do (S)', desc: 'Mã S[STT]' },
  { key: 'dictation', icon: Headphones, label: 'Nghe chép (D)', desc: 'Mã D[STT]' },
  { key: 'shadowing', icon: Mic, label: 'Shadowing (S)', desc: 'Mã S[STT]' },
  { key: 'grammar_lesson', icon: NotebookText, label: 'Ngữ pháp (G)', desc: 'Quy tắc và bài tập' },
  { key: 'grammar', icon: FilePdf, label: 'Tài liệu PDF (G)', desc: 'Mã G[STT]' },
];

export default function NewAssignmentPage() {
  const router = useRouter();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('vocabulary');
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [skill, setSkill] = useState<'Vocab' | 'Grammar' | 'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Repetition'>('Vocab');
  const [createdAtDate, setCreatedAtDate] = useState(() => toLocalDateString(new Date()));
  const [dueDate, setDueDate] = useState('');
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    setIsUnlocked(isTeacherAuthenticated());
  }, []);

  useEffect(() => {
    if (tab === 'vocab_context' || tab === 'vocabulary') {
      setSkill('Vocab');
    } else if (tab === 'multiple_choice' || tab === 'grammar_lesson' || tab === 'grammar') {
      setSkill('Grammar');
    } else if (tab === 'dictation') {
      setSkill('Listening');
    } else if (tab === 'rewrite_vocab') {
      setSkill('Writing');
    } else if (tab === 'shadowing' || tab === 'free_speaking') {
      setSkill('Speaking');
    }
  }, [tab]);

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
  const handleSave = async (data: any, type: AssignmentType) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const createdAtISO = parseCustomDate(createdAtDate).toISOString();
      const todayStr = toLocalDateString(new Date());
      const isHidden = createdAtDate > todayStr;
      const isScheduled = isHidden;

      const { createShadowing, ...assignmentData } = data;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await saveAssignmentAsync({
        ...assignmentData,
        createShadowing,
        type,
        skill,
        createdAt: createdAtISO,
        dueDate: dueDate || undefined,
        isHidden,
        isScheduled,
      } as any);

      setSuccess(true);
      setTimeout(() => router.push('/teacher/assignments'), 900);
    } catch (err: unknown) {
      console.error('Lỗi khi lưu bài tập vào DB:', err);
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Không thể lưu bài tập vào máy chủ. Vui lòng kiểm tra kết nối.'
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

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="icon"
          onClick={() => setShowExitConfirm(true)}
          aria-label="Quay lại quản lý bài tập"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Tạo bài tập mới
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Chọn dạng bài tập, cấu hình ngày giao và lưu trực tiếp lên hệ thống
          </p>
        </div>
      </div>

      {isSaving && (
        <Card className="border-primary/35 bg-primary/10 text-primary" padding="sm">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            Đang lưu bài tập lên hệ thống...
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
            Đã lưu thành công. Đang quay về danh sách bài tập...
          </div>
        </Card>
      )}

      {/* Assignment Type Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {TYPE_OPTIONS.map(({ key, icon: Icon, label, desc }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg p-3.5 text-left border transition-colors cursor-pointer ${active
                ? 'border-primary bg-primary/15 text-foreground'
                : 'border-border bg-surface text-secondary-foreground hover:border-border-strong hover:text-foreground'
                }`}
            >
              <Icon className={`h-5 w-5 mb-2.5 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
              <p className="font-semibold text-xs leading-snug">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{desc}</p>
            </button>
          );
        })}
      </div>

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
          <Field
            label="Kỹ năng đánh giá"
            hint="Dùng để tổng hợp biểu đồ năng lực theo kỹ năng"
          >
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

      {/* Main Form */}
      <Card padding="lg">
        {tab === 'vocab_context' && <VocabForm onSave={(d) => handleSave(d, 'vocab_context')} isSaving={isSaving} />}
        {tab === 'multiple_choice' && <QuizForm onSave={(d) => handleSave(d, 'multiple_choice')} isSaving={isSaving} onReadingChange={(reading) => setSkill(reading ? 'Reading' : 'Grammar')} />}
        {tab === 'rewrite_vocab' && <RewriteVocabForm onSave={(d) => handleSave(d, 'rewrite_vocab')} isSaving={isSaving} />}
        {tab === 'free_speaking' && <RewriteVocabForm speaking onSave={(d) => handleSave(d, 'rewrite_vocab')} isSaving={isSaving} />}
        {tab === 'dictation' && <LessonForm key="dictation" kind="dictation" onSave={(d) => handleSave(d, 'dictation')} isSaving={isSaving} />}
        {tab === 'vocabulary' && <VocabularyForm onSave={(d) => handleSave(d, 'vocabulary')} isSaving={isSaving} />}
        {tab === 'shadowing' && <LessonForm key="shadowing" kind="shadowing" onSave={(d) => handleSave(d, 'shadowing')} isSaving={isSaving} />}
        {tab === 'grammar_lesson' && <GrammarForm onSave={(d) => handleSave(d, 'multiple_choice')} isSaving={isSaving} />}
        {tab === 'grammar' && <GrammarPdfForm onSave={(d) => handleSave(d, 'grammar')} isSaving={isSaving} />}
      </Card>

      <Dialog
        open={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        title="Lưu bài tập trước khi thoát?"
        description="Bạn đang tạo bài tập mới. Chọn hành động bên dưới trước khi rời trang."
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowExitConfirm(false)}>
              Tiếp tục soạn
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
          Các dữ liệu bạn vừa nhập sẽ bị mất nếu thoát mà không lưu.
        </p>
      </Dialog>
    </div>
  );
}
