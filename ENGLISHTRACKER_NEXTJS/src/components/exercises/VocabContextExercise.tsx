'use client';

import { useState, useEffect, useRef } from 'react';
import { VocabKeyword, VocabAnswerResult, isFuzzyMatch, Submission, getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { CheckCircle2, XCircle, Lightbulb, Send, Eye, Check } from 'lucide-react';

interface Props {
  passage: string;
  keywords: VocabKeyword[];
  onSubmit: (answers: { word: string; studentAnswer: string }[], overriddenWords?: string[]) => void;
  isSubmitting?: boolean;
  result?: VocabAnswerResult[];
  score?: number;
  durationMs?: number;
  allSubmissions?: Submission[];
  hideStudentAnswer?: boolean;
}

export function VocabContextExercise({ passage, keywords, onSubmit, isSubmitting, result, score, durationMs, allSubmissions, hideStudentAnswer }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>(
    Object.fromEntries(keywords.map(k => [k.word, ''])),
  );
  const [step, setStep] = useState<'filling' | 'reviewing' | 'finished'>(result ? 'finished' : 'filling');
  const [overrides, setOverrides] = useState<Set<string>>(new Set());

  const isSubmitted = step === 'finished';
  const parts = passage.split(/(\[[^\]]+\])/g);

  const getResult = (word: string) =>
    result?.find(r => r.word.toLowerCase() === word.toLowerCase());

  const handleCheck = () => {
    setStep('reviewing');
  };

  const handleOverride = (word: string) => {
    setOverrides(prev => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
  };

  const hasSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!result) {
      hasSubmittedRef.current = false;
    }
  }, [result]);

  const handleSubmit = () => {
    if (hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    onSubmit(
      keywords.map(k => ({ word: k.word, studentAnswer: answers[k.word] || '' })),
      Array.from(overrides)
    );
    setStep('finished');
  };

  const filledCount = Object.values(answers).filter(v => v.trim()).length;
  // Calculate preview correct count during reviewing
  const previewCorrectCount = keywords.filter(k => 
    overrides.has(k.word) || isFuzzyMatch(answers[k.word] || '', k.answer)
  ).length;
  const previewScore = keywords.length > 0 ? Math.round((previewCorrectCount / keywords.length) * 100) : 0;

  const correctCount = isSubmitted ? (result?.filter(r => r.isCorrect).length ?? 0) : previewCorrectCount;
  const displayScore = isSubmitted ? score : previewScore;

  const formatDuration = (ms?: number) => {
    if (!ms) return null;
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return m > 0 ? `${m} phút ${s} giây` : `${s} giây`;
  };

  return (
    <div className="space-y-6">
      {/* Instruction Banner */}
      <div className="p-4.5 rounded-2xl bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-indigo-500/10 border border-violet-500/25 space-y-2.5">
        <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 font-bold text-sm font-heading">
          <Lightbulb className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
          <span>Hướng dẫn 3 bước làm bài & Tự chấm thủ công:</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="flex items-start gap-2 p-2 rounded-xl bg-background/50 border border-violet-500/15">
            <span className="w-5 h-5 rounded-full bg-violet-500 text-white font-bold flex items-center justify-center text-[11px] shrink-0">1</span>
            <span className="text-foreground/80 leading-relaxed">Đọc đoạn văn, điền <strong>nghĩa tiếng Việt</strong> cho từ highlight.</span>
          </div>
          <div className="flex items-start gap-2 p-2 rounded-xl bg-background/50 border border-violet-500/15">
            <span className="w-5 h-5 rounded-full bg-amber-500 text-white font-bold flex items-center justify-center text-[11px] shrink-0">2</span>
            <span className="text-foreground/80 leading-relaxed">Bấm <strong>"Kiểm tra đáp án"</strong> & tự chấm thủ công bằng nút <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold text-[10px]">✔️ Chấm đúng</span> nếu sát nghĩa.</span>
          </div>
          <div className="flex items-start gap-2 p-2 rounded-xl bg-background/50 border border-violet-500/15">
            <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center text-[11px] shrink-0">3</span>
            <span className="text-foreground/80 leading-relaxed">Bấm <strong>"Hoàn tất & Nộp bài"</strong> để hệ thống ghi nhận điểm chính thức.</span>
          </div>
        </div>
      </div>

      {/* Passage */}
      <div className="glass-strong rounded-2xl p-6">
        <p className="leading-10 text-sm">
          {parts.map((part, i) => {
            const match = part.match(/^\[(.+)\]$/);
            if (!match) return <span key={i} className="text-foreground/90">{part}</span>;

            const word = match[1];
            const wordResult = getResult(word);
            const matchKeyword = keywords.find(k => k.word.toLowerCase() === word.toLowerCase());

            const failedPeers = allSubmissions?.filter(sub => {
              let answersArray: any = sub.vocabAnswers || (sub as any).details;
              if (typeof answersArray === 'string') {
                try { answersArray = JSON.parse(answersArray); } catch { answersArray = null; }
              }
              if (!Array.isArray(answersArray)) return false;
              const ans = answersArray.find((a: any) => a && a.word && a.word.toLowerCase() === word.toLowerCase());
              return ans && !ans.isCorrect;
            }).map(sub => sub.studentName) || [];
            const uniqueFailedPeers = Array.from(new Set(failedPeers));

            return (
              <span key={i} id={`ctx-word-${word.toLowerCase()}`} className="inline-flex items-center gap-1.5 mx-1 my-1">
                {/* Keyword badge */}
                <span className="inline-flex items-center gap-1 bg-violet-500/20 border border-violet-500/40 text-violet-700 dark:text-violet-300 font-bold px-2.5 py-1 rounded-lg text-xs">
                  {word}
                </span>

                {/* Input or result */}
                {step === 'filling' ? (
                  <input
                    type="text"
                    value={answers[word] || ''}
                    onChange={e => setAnswers(prev => ({ ...prev, [word]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleCheck()}
                    placeholder="nghĩa..."
                    className="input-inline w-24"
                    autoComplete="off"
                  />
                ) : hideStudentAnswer ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                    <CheckCircle2 className="h-3 w-3" />
                    <strong>{matchKeyword?.answer}</strong>
                  </span>
                ) : (
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    (isSubmitted ? wordResult?.isCorrect : (overrides.has(word) || isFuzzyMatch(answers[word] || '', matchKeyword?.answer || '')))
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                  }`}>
                    {(isSubmitted ? wordResult?.isCorrect : (overrides.has(word) || isFuzzyMatch(answers[word] || '', matchKeyword?.answer || '')))
                      ? <CheckCircle2 className="h-3 w-3" />
                      : <XCircle className="h-3 w-3" />}
                    
                    <span>{isSubmitted ? (wordResult?.studentAnswer || '(trống)') : (answers[word] || '(trống)')}</span>
                    
                    {!(isSubmitted ? wordResult?.isCorrect : (overrides.has(word) || isFuzzyMatch(answers[word] || '', matchKeyword?.answer || ''))) && (
                      <span className="text-muted-foreground ml-1 flex items-center gap-1 flex-wrap">
                        → <strong className="text-emerald-600 dark:text-emerald-400">{isSubmitted ? wordResult?.correctAnswer : matchKeyword?.answer}</strong>
                        
                        {!isSubmitted && (
                          <button
                            onClick={() => handleOverride(word)}
                            className={`ml-1.5 px-2 py-0.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-all shadow-sm ${
                              overrides.has(word)
                                ? 'bg-emerald-500 text-white border border-emerald-600 shadow-emerald-500/20'
                                : 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                            }`}
                            title={overrides.has(word) ? 'Click để bỏ tự chấm' : 'Nghĩa của bạn tương đương? Bấm vào đây để tự công nhận đáp án đúng!'}
                          >
                            <Check className="h-3 w-3" />
                            {overrides.has(word) ? 'Đã tự nhận đúng' : 'Chấm đúng ✔️'}
                          </button>
                        )}
                      </span>
                    )}
                  </span>
                )}

                {uniqueFailedPeers.length > 0 && (
                  <span className="inline-flex gap-1.5 items-center ml-1">
                    {uniqueFailedPeers.map(peer => {
                      const colors = getStudentColors(peer);
                      return (
                        <span key={peer} title={`${peer} đã làm sai từ này`} className={`relative w-8 h-8 rounded-full border-2 border-red-500 flex items-center justify-center text-[10px] font-bold shadow-md z-10 hover:z-20 transition-all hover:scale-110 ${colors.bg} ${colors.text}`}>
                          {getStudentAvatar(peer)}
                        </span>
                      );
                    })}
                  </span>
                )}
              </span>
            );
          })}
        </p>
      </div>

      {/* Score */}
      {(step === 'reviewing' || isSubmitted) && displayScore !== undefined && (
        <div className={`rounded-2xl p-6 text-center border-2 score-pop ${
          displayScore >= 80 ? 'border-emerald-500/40 bg-emerald-500/8 glow-success' :
          displayScore >= 50 ? 'border-amber-500/40 bg-amber-500/8' :
          'border-red-500/40 bg-red-500/8 glow-error'
        }`}>
          <div className={`text-6xl font-bold font-heading ${
            displayScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' : displayScore >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {displayScore}
            <span className="text-2xl text-muted-foreground">/100</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            ✅ {correctCount}/{keywords.length} từ đúng
            {displayScore >= 80 && ' — Xuất sắc! 🎉'}
            {displayScore >= 50 && displayScore < 80 && ' — Khá tốt! 💪'}
            {displayScore < 50 && ' — Cần cố gắng thêm! 📚'}
          </p>
          {isSubmitted && durationMs && (
            <p className="text-sm font-medium text-foreground/80 mt-1">
              ⏱ Thời gian: {formatDuration(durationMs)}
            </p>
          )}
          {isSubmitted && (
            <p className="text-xs text-muted-foreground/80 mt-2 font-medium">
              ✨ Điểm số được tính dựa trên đối soát hệ thống tự động + các đáp án bạn đã tự kiểm tra/chấm đúng đáp án sát nghĩa.
            </p>
          )}
        </div>
      )}

      {/* Submit / Check */}
      {step === 'filling' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Đã điền: {filledCount}/{keywords.length} từ</span>
            {filledCount < keywords.length && <span>Bạn có thể kiểm tra khi chưa điền hết</span>}
          </div>
          <button
            onClick={handleCheck}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-violet-500 text-white font-semibold text-sm hover:bg-violet-600 transition-all glow-primary"
          >
            <Eye className="h-4 w-4" />
            Kiểm tra đáp án
          </button>
        </div>
      )}

      {step === 'reviewing' && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 text-sm text-amber-900 dark:text-amber-200 shadow-lg shadow-amber-500/5">
            <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-800 dark:text-amber-300 text-sm flex items-center gap-1.5">
                📌 QÚA TRÌNH TỰ CHẤM THỦ CÔNG (SELF-GRADING)
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300/90 leading-relaxed">
                Máy chấm tự động có thể chưa nhận diện hết từ đồng nghĩa tiếng Việt. Vui lòng rà soát các ô bị đánh dấu đỏ <span className="inline-flex items-center px-1 rounded bg-red-500/20 text-red-600 font-bold">❌</span>. 
                Nếu nghĩa của bạn <strong>đã đúng hoặc sát nghĩa</strong>, hãy bấm nút <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-500/30 text-amber-800 dark:text-amber-200 font-bold border border-amber-500/40">Chấm đúng ✔️</span> ngay bên cạnh để tự công nhận điểm trước khi nộp bài!
              </p>
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 transition-all glow-primary"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Đang cập nhật...' : 'Hoàn tất & Nộp bài'}
          </button>
        </div>
      )}
    </div>
  );
}
