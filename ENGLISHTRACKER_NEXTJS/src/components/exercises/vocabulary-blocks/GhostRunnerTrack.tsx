'use client';

import { getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { Users, Zap, Trophy, Flag, PlayCircle } from 'lucide-react';

interface GhostStudent {
  studentName: string;
  score: number;
  durationMs: number;
  submittedAt: string;
}

interface Props {
  ghosts: GhostStudent[];
  totalQuestions: number;
  currentQuestionIdx: number;
  elapsedTimeMs: number;
  currentStudentName: string;
}

export function GhostRunnerTrack({
  ghosts,
  totalQuestions,
  currentQuestionIdx,
  elapsedTimeMs,
  currentStudentName
}: Props) {
  // User progress percentage bounded between 2% (START line) and 96% (FINISH line)
  const rawProgress = totalQuestions > 0 ? (currentQuestionIdx / totalQuestions) * 100 : 0;
  const userProgress = Math.min(96, Math.max(2, rawProgress));
  const userAvatar = getStudentAvatar(currentStudentName);

  return (
    <div className="w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 shadow-md dark:shadow-xl text-foreground dark:text-slate-100 transition-all duration-300">
      {/* Header Info */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-lg border border-indigo-500/20 dark:border-indigo-500/30 flex-shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold tracking-wide uppercase text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
              Đường đua Dictation GhostRace
              <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50 text-[10px] px-1.5 py-0.5 rounded-full font-semibold">
                {ghosts.length} Đối thủ
              </span>
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[10px] sm:text-xs text-amber-400 font-semibold bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg">
          <Trophy className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
          <span>Vượt Ghost để tăng tốc!</span>
        </div>
      </div>

      {/* Sleek Racing Track */}
      <div className="relative w-full">
        {/* Track Label Indicators above track */}
        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-1">
          <span className="flex items-center gap-1 text-cyan-400">
            <PlayCircle className="w-3 h-3 text-cyan-400" />
            Vạch Xuất Phát (START 0%)
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <Flag className="w-3 h-3 text-emerald-400" />
            Vạch Đích (FINISH 100%) 🏁
          </span>
        </div>

        {/* Track Container */}
        <div className="relative w-full h-11 sm:h-12 bg-slate-950 rounded-xl border border-slate-800 p-0.5 flex items-center overflow-visible shadow-inner">
          {/* Start Line Graphic (Checkered Accent + Cyan Glow Line) */}
          <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-r from-cyan-500/40 to-transparent border-r-2 border-cyan-400 z-10 flex flex-col justify-around opacity-80">
            <div className="w-full h-1 bg-cyan-300/60" />
            <div className="w-full h-1 bg-cyan-300/60" />
          </div>

          {/* Finish Line Graphic (F1 Checkered Flag Strip + Gold/Emerald Glow) */}
          <div className="absolute right-0 top-0 bottom-0 w-3 bg-gradient-to-l from-emerald-500/40 to-transparent border-l-2 border-emerald-400 z-10 flex flex-col justify-around opacity-90 overflow-hidden">
            <div className="w-full h-full bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:4px_4px] opacity-70" />
          </div>

          {/* Track Grid Lines */}
          <div className="absolute inset-x-3 inset-y-0 grid grid-cols-4 pointer-events-none opacity-25 border-t border-b border-dashed border-slate-700" />

          {/* Ghosts Markers */}
          {ghosts.map((ghost, idx) => {
            const rawDur = Number(ghost.durationMs || 0);
            const ghostPaceMs = rawDur > 0 ? (rawDur < 10000 ? rawDur * 1000 : rawDur) : 45000;
            const rawPct = (elapsedTimeMs / ghostPaceMs) * 100;
            // Bound position between 2% (Start Line) and 96% (Finish Line)
            const ghostPct = Math.min(96, Math.max(2, rawPct));

            const colors = getStudentColors(ghost.studentName);
            const avatar = getStudentAvatar(ghost.studentName);
            const isOvertaken = rawProgress > rawPct;
            const displaySecs = Math.max(1, Math.round(ghostPaceMs / 1000));
            const pacePerWord = totalQuestions > 0 ? Math.round(displaySecs / totalQuestions) : 0;

            // Status label for tooltip
            let statusText = "🚀 Sẵn sàng xuất phát";
            if (rawPct >= 100) {
              statusText = "🏁 Đã về đích";
            } else if (elapsedTimeMs > 0) {
              statusText = `⚡ Đang đua (${Math.round(rawPct)}%)`;
            }

            return (
              <div
                key={`${ghost.studentName}-${idx}`}
                className="absolute top-1/2 -translate-y-1/2 transition-all duration-700 ease-out z-20 group"
                style={{ left: `${ghostPct}%` }}
              >
                <div
                  className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border text-[10px] sm:text-xs font-bold shadow-lg transition-transform group-hover:scale-125 group-hover:z-40 ${
                    isOvertaken
                      ? 'bg-slate-800/90 text-slate-500 border-slate-700 opacity-60 scale-90'
                      : `${colors.bg} ${colors.text} ${colors.border} ring-1 ring-indigo-500/30`
                  }`}
                >
                  {avatar}

                  {/* Enhanced Tooltip on Hover */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center bg-slate-900 text-slate-100 text-[10px] sm:text-xs py-1.5 px-2.5 rounded-xl border border-slate-700 whitespace-nowrap shadow-2xl z-50 pointer-events-none">
                    <span className="font-bold text-indigo-300">{ghost.studentName}</span>
                    <div className="flex items-center gap-1.5 text-slate-300 text-[10px] mt-0.5">
                      <span className="text-amber-400 font-semibold">{ghost.score}/100Đ</span>
                      <span>•</span>
                      <span className="text-slate-400">{displaySecs}s ({pacePerWord}s/từ)</span>
                    </div>
                    <span className="text-[9px] text-cyan-400 font-medium mt-0.5">{statusText}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* User Marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-300 z-30"
            style={{ left: `${userProgress}%` }}
          >
            <div
              className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 bg-indigo-600 text-white font-black text-xs sm:text-sm shadow-xl shadow-indigo-500/50 animate-pulse ring-2 ring-indigo-400/40"
            >
              {userAvatar}
              <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border border-slate-950 flex items-center justify-center">
                <Zap className="w-2 h-2 text-slate-950 fill-slate-950" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
