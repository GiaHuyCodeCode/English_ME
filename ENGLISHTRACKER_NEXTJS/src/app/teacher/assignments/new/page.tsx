'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveAssignmentAsync, VocabKeyword, QuizQuestion, getVocabularyCards, DictationSentence, getStudentNames, importExternalVocabWithProgress, isTeacherAuthenticated } from '@/lib/local-store';
import { parseCustomDate, toLocalDateString } from '@/lib/utils';
import {
  BookOpen, ListChecks, Plus, Trash2, Upload,
  CheckCircle2, AlertCircle, ArrowLeft, Eye, FileJson, PenTool,
  Headphones, Play, Clock, ChevronDown, Volume2, Mic, FileText, Loader2
} from 'lucide-react';

type Tab = 'vocab_context' | 'multiple_choice' | 'rewrite_vocab' | 'dictation' | 'vocabulary' | 'shadowing' | 'grammar';

import { VocabForm, QuizForm, RewriteVocabForm, DictationForm, VocabularyForm, ShadowingForm, GrammarPdfForm } from '@/components/forms/AssignmentForms';
import { FilePdf } from '@/components/ui/FilePdf';
import TeacherLockScreen from '@/components/TeacherLockScreen';

export default function NewAssignmentPage() {
  const router = useRouter();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('vocabulary');
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [skill, setSkill] = useState<'Vocab' | 'Grammar' | 'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Repetition'>('Vocab');
  const [createdAtDate, setCreatedAtDate] = useState(() => toLocalDateString(new Date()));

  useEffect(() => {
    setIsUnlocked(isTeacherAuthenticated());
  }, []);

  useEffect(() => {
    if (tab === 'vocab_context' || tab === 'vocabulary') {
      setSkill('Vocab');
    } else if (tab === 'multiple_choice' || tab === 'grammar') {
      setSkill('Grammar');
    } else if (tab === 'dictation') {
      setSkill('Listening');
    } else if (tab === 'rewrite_vocab') {
      setSkill('Writing');
    } else if (tab === 'shadowing') {
      setSkill('Speaking');
    }
  }, [tab]);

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


  const handleSave = async (data: any, type: Tab) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const createdAtISO = parseCustomDate(createdAtDate).toISOString();
      const todayStr = toLocalDateString(new Date());
      const isHidden = createdAtDate > todayStr;
      const isScheduled = isHidden;
      
      const { createShadowing, ...assignmentData } = data;
      
      // Chờ Database xác nhận lưu thành công dòng mới
      await saveAssignmentAsync({ ...assignmentData, createShadowing, type, skill, createdAt: createdAtISO, isHidden, isScheduled } as any);
      
      setSuccess(true);
      setTimeout(() => router.push('/?tab=assignments_mgmt'), 1000);
    } catch (err: any) {
      console.error('Lỗi khi lưu bài tập vào DB:', err);
      setSaveError(err?.message || 'Không thể lưu bài tập vào Database backend. Vui lòng kiểm tra lại kết nối mạng!');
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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => setShowExitConfirm(true)}
          className="p-2 rounded-xl border border-border hover:border-primary/40 hover:bg-slate-800/50 transition-all text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold font-heading gradient-text">Tạo Bài Tập Mới</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Lưu trực tiếp vào Cơ sở dữ liệu (Database)</p>
        </div>
      </div>

      {/* Saving / Error / Success banners */}
      {isSaving && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 font-medium slide-up">
          <Loader2 className="h-5 w-5 animate-spin flex-shrink-0" />
          Đang lưu trực tiếp vào Cơ sở dữ liệu (Database backend)... Vui lòng chờ trong giây lát.
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-medium slide-up">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
          <span>{saveError}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium slide-up">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          Đã lưu vào Database thành công! Đang về trang quản lý bài tập...
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Type tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {([
            { key: 'vocab_context' as Tab, icon: BookOpen,   label: 'Điền Chuyện Chêm (C)', desc: 'Mã C[STT] (Ví dụ: C1)', color: 'violet'  },
            { key: 'multiple_choice' as Tab, icon: ListChecks, label: 'Trắc Nghiệm (G)',   desc: 'Mã G[STT] (Ví dụ: G1)', color: 'teal'    },
            { key: 'rewrite_vocab' as Tab,   icon: PenTool,    label: 'Viết Chuyện Chêm (W)', desc: 'Mã W[STT] (Ví dụ: W1)', color: 'amber'   },
            { key: 'dictation' as Tab,       icon: Headphones, label: 'Dictation (D)',         desc: 'Mã D[STT] (Ví dụ: D1)', color: 'sky'     },
            { key: 'vocabulary' as Tab,      icon: FileJson,   label: 'Học Từ Vựng',       desc: 'Flashcard, Quiz, Chính tả',      color: 'indigo'  },
            { key: 'shadowing' as Tab,       icon: Mic,        label: 'Shadowing (S)',          desc: 'Mã S[STT] (Ví dụ: S1)', color: 'emerald' },
            { key: 'grammar' as Tab,     icon: FilePdf,    label: 'Tài Liệu PDF (G)',  desc: 'Mã G[STT] (Ví dụ: G1)', color: 'fuchsia' },
          ]).map(({ key, icon: Icon, label, desc, color }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`group glass hover-lift rounded-2xl p-5 text-left border-2 transition-all ${
                tab === key
                  ? color === 'violet'  ? 'border-violet-500/50 bg-violet-500/10'
                  : color === 'teal'    ? 'border-teal-500/50 bg-teal-500/10'
                  : color === 'amber'   ? 'border-amber-500/50 bg-amber-500/10'
                  : color === 'indigo'  ? 'border-indigo-500/50 bg-indigo-500/10'
                  : color === 'emerald' ? 'border-emerald-500/50 bg-emerald-500/10'
                  : color === 'fuchsia' ? 'border-fuchsia-500/50 bg-fuchsia-500/10'
                  : 'border-sky-500/50 bg-sky-500/10'
                  : 'border-border hover:border-border/80'
              }`}>
              <Icon className={`h-6 w-6 mb-3 transition-colors ${
                tab === key
                  ? color === 'violet'  ? 'text-violet-400'
                  : color === 'teal'    ? 'text-teal-400'
                  : color === 'amber'   ? 'text-amber-400'
                  : color === 'indigo'  ? 'text-indigo-400'
                  : color === 'emerald' ? 'text-emerald-400'
                  : color === 'fuchsia' ? 'text-fuchsia-400'
                  : 'text-sky-400'
                  : 'text-muted-foreground group-hover:text-foreground'
              }`} />
              <p className={`font-semibold text-sm ${tab === key ? (
                color === 'violet'  ? 'text-violet-300'
                : color === 'teal'    ? 'text-teal-300'
                : color === 'amber'   ? 'text-amber-300'
                : color === 'indigo'  ? 'text-indigo-300'
                : color === 'emerald' ? 'text-emerald-300'
                : color === 'fuchsia' ? 'text-fuchsia-300'
                : 'text-sky-300'
              ) : ''}`}>{label}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-tight">{desc}</p>
            </button>
          ))}
        </div>
 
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
          {tab === 'vocab_context' && <VocabForm onSave={d => handleSave(d, 'vocab_context')} isSaving={isSaving} />}
          {tab === 'multiple_choice' && <QuizForm onSave={d => handleSave(d, 'multiple_choice')} isSaving={isSaving} />}
          {tab === 'rewrite_vocab' && <RewriteVocabForm onSave={d => handleSave(d, 'rewrite_vocab')} isSaving={isSaving} />}
          {tab === 'dictation' && <DictationForm onSave={d => handleSave(d as any, 'dictation')} isSaving={isSaving} />}
          {tab === 'vocabulary' && <VocabularyForm onSave={d => handleSave(d, 'vocabulary')} isSaving={isSaving} />}
          {tab === 'shadowing' && <ShadowingForm onSave={d => handleSave(d as any, 'shadowing')} isSaving={isSaving} />}
          {tab === 'grammar' && <GrammarPdfForm onSave={d => handleSave(d as any, 'grammar')} isSaving={isSaving} />}
        </div>
      </div>

      {/* Exit Confirm Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-strong rounded-3xl p-6 max-w-md w-full border border-primary/20 space-y-4 slide-up">
            <h3 className="text-xl font-bold font-heading gradient-text">Lưu bài tập trước khi quay lại?</h3>
            <p className="text-sm text-muted-foreground">
              Bạn đang tạo bài tập mới. Bạn có muốn lưu bài tập này trước khi thoát không?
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
