'use client';

import { getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { AlertTriangle } from 'lucide-react';

interface Props {
  word: string;
  wrongStudentNames: string[];
  totalAttemptsCount?: number;
}

export function CommunityTrapBadge({ word, wrongStudentNames }: Props) {
  if (!wrongStudentNames || wrongStudentNames.length === 0) return null;

  return (
    <div className="w-full bg-gradient-to-r from-amber-950/50 via-amber-900/40 to-red-950/50 border border-amber-500/30 rounded-2xl p-3.5 sm:p-4 shadow-xl my-3 transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/40 flex-shrink-0 animate-pulse">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-300">
                ⚠️ Bẫy Từ Vựng Phổ Biến!
              </span>
              <span className="bg-red-500/20 text-red-300 text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border border-red-500/30">
                {wrongStudentNames.length} bạn đã sai từ này
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-amber-200/80 mt-0.5">
              Lắng nghe kỹ &amp; gõ chính xác từ này để nhận điểm thưởng Phá Bẫy!
            </p>
          </div>
        </div>

        {/* List of Student Avatars who made a mistake on this word */}
        <div className="flex items-center justify-between sm:justify-start gap-2 bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex-shrink-0">
          <span className="text-[11px] text-slate-400 font-medium">
            Các bạn từng sai:
          </span>
          <div className="flex items-center -space-x-2">
            {wrongStudentNames.map((studentName, idx) => {
              const colors = getStudentColors(studentName);
              const avatar = getStudentAvatar(studentName);
              return (
                <div
                  key={`${studentName}-${idx}`}
                  title={`${studentName} đã từng làm sai từ này`}
                  className={`w-7 h-7 rounded-full flex items-center justify-center border text-[10px] font-bold shadow-md transition-transform hover:scale-125 hover:z-20 ${colors.bg} ${colors.text} ${colors.border}`}
                >
                  {avatar}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
