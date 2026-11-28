'use client';

import { useState, useEffect } from 'react';
import { getStudentAvatar, getStudentColors, sendPeerEncouragement } from '@/lib/local-store';
import { Sparkles, ThumbsUp, Flame, CheckCircle2, Heart } from 'lucide-react';

interface ToastItem {
  id: string;
  studentName: string;
  score: number;
  submittedAt: string;
  assignmentTitle: string;
}

interface Props {
  toasts: ToastItem[];
  currentStudentName: string;
}

export function SocialActivityToast({ toasts, currentStudentName }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [encouragedMap, setEncouragedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (toasts.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx(prev => (prev + 1) % toasts.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [toasts.length]);

  if (!toasts || toasts.length === 0) return null;

  const currentToast = toasts[currentIdx];
  if (!currentToast || currentToast.studentName === currentStudentName) return null;

  const colors = getStudentColors(currentToast.studentName);
  const avatar = getStudentAvatar(currentToast.studentName);
  const isReacted = encouragedMap[currentToast.id];

  const handleEncourage = (type: 'clap' | 'fire') => {
    sendPeerEncouragement(currentStudentName, currentToast.studentName, type);
    setEncouragedMap(prev => ({ ...prev, [currentToast.id]: true }));
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 shadow-2xl text-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center border font-bold text-xs shadow-md ${colors.bg} ${colors.text} ${colors.border}`}>
            {avatar}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-indigo-300">{currentToast.studentName}</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                {currentToast.score}/100 Đ
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
              Đã hoàn thành <span className="text-slate-100 font-medium">{currentToast.assignmentTitle}</span>!
            </p>
          </div>
        </div>

        {/* Reaction Buttons */}
        <div className="flex items-center gap-1">
          {isReacted ? (
            <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Đã khen!
            </span>
          ) : (
            <>
              <button
                onClick={() => handleEncourage('clap')}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-amber-400 transition-colors flex items-center gap-1 text-xs border border-slate-700/60"
                title="Vỗ tay động viên"
              >
                👏
              </button>
              <button
                onClick={() => handleEncourage('fire')}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-orange-400 transition-colors flex items-center gap-1 text-xs border border-slate-700/60"
                title="Thả tim quẩy lửa"
              >
                🔥
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
