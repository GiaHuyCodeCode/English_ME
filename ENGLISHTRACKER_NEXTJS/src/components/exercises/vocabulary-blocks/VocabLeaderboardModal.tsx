'use client';

import { useState } from 'react';
import { getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { Trophy, Zap, Dumbbell, TrendingUp, X, Award, Medal } from 'lucide-react';

interface LeaderboardStudent {
  studentName: string;
  topScore: number;
  bestDurationMs: number;
  submissionCount: number;
  initialScore: number;
  latestScore: number;
  improvement: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  leaderboard: LeaderboardStudent[];
  currentStudentName: string;
}

type TabType = /* 'speed' | */ 'hardworking' | 'improvement';

export function VocabLeaderboardModal({
  isOpen,
  onClose,
  leaderboard,
  currentStudentName
}: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('hardworking');

  if (!isOpen) return null;

  // Sorting logics based on tab (Speed tab removed)
  const getSortedList = () => {
    const list = [...leaderboard];
    if (activeTab === 'hardworking') {
      return list.sort((a, b) => b.submissionCount - a.submissionCount);
    } else {
      return list.sort((a, b) => b.improvement - a.improvement);
    }
  };


  const sortedList = getSortedList();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden text-foreground dark:text-slate-100 flex flex-col max-h-[85dvh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-500/20 dark:border-amber-500/30">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground dark:text-slate-100">Bảng Xếp Hạng Đa Chiều</h3>
              <p className="text-xs text-muted-foreground dark:text-slate-400">
                {activeTab === 'hardworking' ? 'Tuyên dương Chăm Chỉ (Bỏ qua bài tập PDF)' : 'Tuyên dương Nỗ lực, Tốc độ & Sự Tiến bộ'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-full text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 p-2 bg-slate-100 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 gap-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('hardworking')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'hardworking'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-muted-foreground dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-900'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Chăm Chỉ</span>
          </button>
          <button
            onClick={() => setActiveTab('improvement')}
            className={`py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'improvement'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'text-muted-foreground dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Bứt Phá</span>
          </button>
        </div>

        {/* List Content */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {sortedList.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground dark:text-slate-400 text-xs">
              Chưa có dữ liệu xếp hạng cho bài tập này.
            </div>
          ) : (
            sortedList.map((item, index) => {
              const colors = getStudentColors(item.studentName);
              const avatar = getStudentAvatar(item.studentName);
              const isSelf = item.studentName === currentStudentName;

              return (
                <div
                  key={item.studentName}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                    isSelf
                      ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-500/50 shadow-sm ring-1 ring-indigo-400/30 dark:ring-indigo-500/30'
                      : 'bg-slate-50/80 dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className="w-7 text-center font-extrabold text-sm">
                      {index === 0 && <span className="text-amber-600 dark:text-amber-400 text-base">🥇 1</span>}
                      {index === 1 && <span className="text-slate-600 dark:text-slate-300 text-base">🥈 2</span>}
                      {index === 2 && <span className="text-amber-700 dark:text-amber-500 text-base">🥉 3</span>}
                      {index > 2 && <span className="text-muted-foreground dark:text-slate-500">#{index + 1}</span>}
                    </div>

                    {/* Student Avatar & Name */}
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center border font-bold text-xs shadow-sm ${colors.bg} ${colors.text} ${colors.border}`}>
                        {avatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-foreground dark:text-slate-100">{item.studentName}</span>
                          {isSelf && (
                            <span className="bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] px-1.5 py-0.2 rounded border border-indigo-500/30">Bạn</span>
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground dark:text-slate-400">
                          {activeTab === 'hardworking' && `Đã hoàn thành ${item.submissionCount} lượt bài`}
                          {activeTab === 'improvement' && `Đầu tiên: ${item.initialScore}Đ ➔ Mới nhất: ${item.latestScore}Đ`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Highlight Stat */}
                  <div className="text-right">
                    {activeTab === 'hardworking' && (
                      <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {item.submissionCount} <span className="text-[10px] text-muted-foreground dark:text-slate-400 font-normal">lượt</span>
                      </div>
                    )}
                    {activeTab === 'improvement' && (
                      <div className={`text-sm font-black ${item.improvement >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {item.improvement >= 0 ? `+${item.improvement}` : item.improvement} <span className="text-[10px] text-muted-foreground dark:text-slate-400 font-normal">Đ</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
