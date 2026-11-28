'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getAssignment, updateAssignmentAsync, saveAssignmentAsync, isTeacherAuthenticated, parseBoolean } from '@/lib/local-store';
import { parseCustomDate, toLocalDateString } from '@/lib/utils';
import { ArrowLeft, CheckCircle2, Clock, BookOpen, AlertCircle, Loader2 } from 'lucide-react';
import { VocabForm, QuizForm, RewriteVocabForm, DictationForm, VocabularyForm, ShadowingForm, GrammarPdfForm } from '@/components/forms/AssignmentForms';
import TeacherLockScreen from '@/components/TeacherLockScreen';

export default function EditAssignmentPage() {
  const router = useRouter();
  const params = useParams();
  const assignmentId = params?.id as string;
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [assignment, setAssignment] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [skill, setSkill] = useState<'Vocab' | 'Grammar' | 'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Repetition'>('Vocab');
  const [createdAtDate, setCreatedAtDate] = useState('');

  useEffect(() => {
    setIsUnlocked(isTeacherAuthenticated());
  }, []);

  useEffect(() => {
    const a = getAssignment(assignmentId, true);
    if (!a) {
      router.push('/');
    } else {
      setAssignment(a);
      setSkill(a.skill || 'Vocab');
      if (a.createdAt) {
        setCreatedAtDate(toLocalDateString(a.createdAt));
      } else {
        setCreatedAtDate(toLocalDateString(new Date()));
      }
    }
  }, [assignmentId, router]);

  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      setShowExitConfirm(true);
      window.history.pushState(null, '', window.location.href);
    };
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }


  const handleSave = async (data: any) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const createdAtISO = parseCustomDate(createdAtDate).toISOString();
      const todayStr = toLocalDateString(new Date());
      let isHidden = assignment?.isHidden !== undefined 
        ? parseBoolean(assignment.isHidden) 
        : (createdAtDate > todayStr);
      let isScheduled = assignment?.isScheduled !== undefined 
        ? parseBoolean(assignment.isScheduled) 
        : isHidden;

      // Nếu giáo viên chủ động đổi ngày tạo sang tương lai khác ngày cũ
      if (createdAtDate > todayStr && assignment?.createdAt && toLocalDateString(assignment.createdAt) !== createdAtDate) {
        isHidden = true;
        isScheduled = true;
      }

      const { createShadowing, ...assignmentData } = data;
      await updateAssignmentAsync(assignmentId, { ...assignmentData, skill, createdAt: createdAtISO, isHidden, isScheduled });
      
      if (assignment.type === 'dictation' && createShadowing) {
        const shadowingSentences = assignmentData.sentences || assignment.sentences || [];
        const shadowingPassage = JSON.stringify(shadowingSentences);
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
          sentences: shadowingSentences,
          passage: shadowingPassage,
          sourceDictationId: assignmentId,
        } as any);
      }

      setSuccess(true); 
      setTimeout(() => router.push('/?tab=assignments_mgmt'), 1000);
    } catch (err: any) {
      console.error('Lỗi khi cập nhật bài tập trên DB:', err);
      setSaveError(err?.message || 'Không thể cập nhật bài tập vào Database backend. Vui lòng kiểm tra lại đường truyền mạng.');
    } finally {
      setIsSaving(false);
    }
  };

  const triggerFormSave = () => {
    const btn = document.querySelector('.assignment-form-submit-btn') as HTMLButtonElement | null;
    if (btn) {
      btn.click();
    } else {
      router.push('/?tab=assignments_mgmt');
    }
  };

  if (!assignment) return <div className="p-8 text-center text-muted-foreground">Đang tải...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => setShowExitConfirm(true)}
          className="p-2 rounded-xl border border-border hover:border-primary/40 hover:bg-slate-800/50 transition-all text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold font-heading gradient-text">Chỉnh Sửa Bài Tập</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Sửa nội dung cho bài &quot;{assignment.title}&quot;</p>
        </div>
      </div>

      {/* Saving / Error / Success banners */}
      {isSaving && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 font-medium slide-up">
          <Loader2 className="h-5 w-5 animate-spin flex-shrink-0" />
          Đang cập nhật trực tiếp vào Cơ sở dữ liệu (Database backend)... Vui lòng chờ trong giây lát.
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-medium slide-up">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
          <span>{saveError}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-medium slide-up">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          Đã cập nhật trên Database thành công! Đang về trang quản lý bài tập...
        </div>
      )}

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Date & Skill Scheduler */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass rounded-2xl border border-border p-6 space-y-3">
            <label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Ngày giao bài tập (Scheduled Date)
            </label>
            <input
              type="date"
              value={createdAtDate}
              onChange={e => setCreatedAtDate(e.target.value)}
              className="input-field w-full"
            />
            <p className="text-xs text-muted-foreground">
              Bài tập sẽ chỉ hiển thị ở phía học sinh kể từ ngày được chọn này.
            </p>
          </div>

          <div className="glass rounded-2xl border border-border p-6 space-y-3">
            <label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              Kĩ năng (Skill Area)
            </label>
            <select
              value={skill}
              onChange={e => setSkill(e.target.value as any)}
              className="input-field w-full bg-slate-900 border-border text-foreground"
            >
              <option value="Vocab">Từ vựng (Vocabulary)</option>
              <option value="Grammar">Ngữ pháp (Grammar)</option>
              <option value="Listening">Nghe chép (Listening)</option>
              <option value="Reading">Đọc hiểu (Reading)</option>
              <option value="Writing">Viết (Writing)</option>
              <option value="Speaking">Nói (Speaking)</option>
            </select>
            <p className="text-xs text-muted-foreground">
              Chọn nhóm kĩ năng để phân tích điểm số và biểu đồ radar cho học sinh.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="glass rounded-2xl border border-border p-6">
          {assignment.type === 'vocab_context' && <VocabForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
          {assignment.type === 'multiple_choice' && <QuizForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
          {assignment.type === 'rewrite_vocab' && <RewriteVocabForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
          {assignment.type === 'dictation' && <DictationForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
          {assignment.type === 'vocabulary' && <VocabularyForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
          {assignment.type === 'shadowing' && <ShadowingForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
          {assignment.type === 'grammar' && <GrammarPdfForm onSave={handleSave} isSaving={isSaving} initialData={assignment} />}
        </div>
      </div>

      {/* Exit Confirm Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-strong rounded-3xl p-6 max-w-md w-full border border-primary/20 space-y-4 slide-up">
            <h3 className="text-xl font-bold font-heading gradient-text">Lưu thay đổi trước khi quay lại?</h3>
            <p className="text-sm text-muted-foreground">
              Bạn đang chỉnh sửa bài tập &quot;{assignment.title}&quot;. Bạn có muốn lưu các thay đổi này không?
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  triggerFormSave();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                Có, Lưu &amp; Quay lại
              </button>
              <button
                type="button"
                onClick={() => router.push('/?tab=assignments_mgmt')}
                className="py-3 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-medium text-sm transition-all"
              >
                Không lưu
              </button>
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-muted-foreground font-medium text-sm transition-all"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
