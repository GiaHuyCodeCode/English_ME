'use client';

import { useState } from 'react';
import { getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { Target, Swords, Trophy, ChevronDown, CheckCircle2 } from 'lucide-react';

interface GhostStudent {
  studentName: string;
  score: number;
  durationMs: number;
  submittedAt: string;
}

interface Props {
  ghosts: GhostStudent[];
  selectedRival: GhostStudent | null;
  onSelectRival: (rival: GhostStudent | null) => void;
  userScore?: number | null;
}

export function RivalTargetCard({
  ghosts,
  selectedRival,
  onSelectRival,
  userScore
}: Props) {
  const [isOpenSelect, setIsOpenSelect] = useState(false);

  if (!ghosts || ghosts.length === 0) return null;

  const isBeaten = userScore !== undefined && userScore !== null && selectedRival && userScore > selectedRival.score;

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-lg mb-3 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/30">
            <Swords className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Thách Thức Đối Thủ Mục Tiêu (1v1 Target)
            </span>
            {selectedRival ? (
              <p className="text-[11px] text-slate-300">
                Mục tiêu: Đánh bại <span className="font-bold text-amber-300">{selectedRival.score}/100 Đ</span> của{' '}
                <span className="font-bold text-indigo-300">{selectedRival.studentName}</span>
              </p>
            ) : (
              <p className="text-[11px] text-slate-400">Chọn 1 bạn nộp bài trước để làm mốc thi đấu</p>
            )}
          </div>
        </div>

        {/* Rival Dropdown Selector */}
        <div className="relative">
          <button
            onClick={() => setIsOpenSelect(!isOpenSelect)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs font-medium hover:border-slate-600 transition-colors"
          >
            {selectedRival ? (
              <div className="flex items-center gap-1.5">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${getStudentColors(selectedRival.studentName).bg} ${getStudentColors(selectedRival.studentName).text}`}>
                  {getStudentAvatar(selectedRival.studentName)}
                </div>
                <span>{selectedRival.studentName}</span>
              </div>
            ) : (
              <span>Chọn đối thủ</span>
            )}
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isOpenSelect && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1 z-30 max-h-48 overflow-y-auto">
              <button
                onClick={() => {
                  onSelectRival(null);
                  setIsOpenSelect(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-800"
              >
                Không chọn đối thủ
              </button>
              {ghosts.map((ghost) => {
                const colors = getStudentColors(ghost.studentName);
                const avatar = getStudentAvatar(ghost.studentName);
                return (
                  <button
                    key={ghost.studentName}
                    onClick={() => {
                      onSelectRival(ghost);
                      setIsOpenSelect(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${colors.bg} ${colors.text}`}>
                        {avatar}
                      </div>
                      <span className="font-semibold text-slate-200">{ghost.studentName}</span>
                    </div>
                    <span className="text-[10px] text-amber-400 font-bold">{ghost.score}Đ</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {isBeaten && (
        <div className="mt-2 bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-2 flex items-center gap-2 text-xs text-emerald-300 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="font-bold">Xuất sắc! Bạn đã đánh bại điểm số của {selectedRival.studentName}! 🎉</span>
        </div>
      )}
    </div>
  );
}
