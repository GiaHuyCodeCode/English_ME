'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  getSubmissions,
  getStudentNames,
  getStudentAvatar,
  getStudentColors,
} from '@/lib/local-store';
import { Trophy, Dumbbell, TrendingUp, Flame, Star, ChevronLeft, ChevronRight, Calendar, CalendarDays, Globe } from 'lucide-react';

interface Props {
  currentStudentName: string;
}

type TabType = 'hardworking' | 'improvement';
type TimeRangeType = 'week' | 'month' | 'all';

interface LeaderboardItem {
  studentName: string;
  submissionCount: number;
  avgScore: number;
  initialScore: number;
  latestScore: number;
  improvement: number;
}

export function StudentLeaderboardSection({ currentStudentName }: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('hardworking');
  const [timeRange, setTimeRange] = useState<TimeRangeType>('week');
  const [currentRefDate, setCurrentRefDate] = useState<Date>(new Date());
  const [refreshKey, setRefreshKey] = useState(0);

  // Re-fetch submissions on mount or window focus
  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [currentStudentName]);

  // Điều hướng Prev/Next cho Tuần / Tháng
  const handlePrev = () => {
    const nextD = new Date(currentRefDate);
    if (timeRange === 'week') {
      nextD.setDate(nextD.getDate() - 7);
    } else if (timeRange === 'month') {
      nextD.setMonth(nextD.getMonth() - 1);
    }
    setCurrentRefDate(nextD);
  };

  const handleNext = () => {
    const nextD = new Date(currentRefDate);
    if (timeRange === 'week') {
      nextD.setDate(nextD.getDate() + 7);
    } else if (timeRange === 'month') {
      nextD.setMonth(nextD.getMonth() + 1);
    }
    setCurrentRefDate(nextD);
  };

  // Label hiển thị khung thời gian
  const rangeLabel = useMemo(() => {
    if (timeRange === 'week') {
      const d = new Date(currentRefDate);
      const dayOfWeek = d.getDay();
      const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      const format = (date: Date) =>
        `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
      return `Tuần ${format(monday)} – ${format(sunday)}`;
    } else if (timeRange === 'month') {
      return `Tháng ${String(currentRefDate.getMonth() + 1).padStart(2, '0')}/${currentRefDate.getFullYear()}`;
    } else {
      return 'Tất Cả Thời Gian';
    }
  }, [currentRefDate, timeRange]);

  // Tính toán dữ liệu Leaderboard theo Tuần / Tháng
  const leaderboardData = useMemo(() => {
    const allSubs = getSubmissions();
    const studentNames = getStudentNames();

    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (timeRange === 'week') {
      const d = new Date(currentRefDate);
      const dayOfWeek = d.getDay();
      const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      startDate = new Date(d.setDate(diff));
      startDate.setHours(0, 0, 0, 0);

      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (timeRange === 'month') {
      startDate = new Date(currentRefDate.getFullYear(), currentRefDate.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(currentRefDate.getFullYear(), currentRefDate.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    // Lọc bài nộp theo thời gian
      const filteredSubs = allSubs.filter(s => {
      if (!s.id || Number(s.durationMs) === 0) return false; 
      if (!s.submittedAt) return false;
      const subTime = new Date(s.submittedAt).getTime();
      if (isNaN(subTime)) return false;
      if (startDate && subTime < startDate.getTime()) return false;
      if (endDate && subTime > endDate.getTime()) return false;
      return true;
    });

    // Gom nhóm theo học viên
    const items: LeaderboardItem[] = studentNames.map(sName => {
      const normSName = String(sName).trim().toLowerCase();
      const studentSubs = filteredSubs
        .filter(s => {
          const stName = s ? (s.studentName || (s as any).student) : '';
          return String(stName).trim().toLowerCase() === normSName;
        })
        .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());

      const count = studentSubs.length;
      const sumScore = studentSubs.reduce((acc, curr) => acc + (curr.score || 0), 0);
      const avgScore = count > 0 ? Math.round(sumScore / count) : 0;
      const initialScore = count > 0 ? studentSubs[0].score : 0;
      const latestScore = count > 0 ? studentSubs[count - 1].score : 0;
      const improvement = latestScore - initialScore;

      return {
        studentName: sName,
        submissionCount: count,
        avgScore,
        initialScore,
        latestScore,
        improvement,
      };
    });

    return items;
  }, [currentRefDate, timeRange, refreshKey]);

  // Sắp xếp danh sách theo tab được chọn
  const sortedList = useMemo(() => {
    const list = [...leaderboardData];
    if (activeTab === 'hardworking') {
      return list.sort((a, b) => {
        if (b.submissionCount !== a.submissionCount) {
          return b.submissionCount - a.submissionCount;
        }
        return b.avgScore - a.avgScore;
      });
    } else {
      // Tab Bứt Phá / Đột Phá: Tính trung bình theo tuần/tháng
      return list.sort((a, b) => {
        if (b.avgScore !== a.avgScore) {
          return b.avgScore - a.avgScore;
        }
        if (b.submissionCount !== a.submissionCount) {
          return b.submissionCount - a.submissionCount;
        }
        return b.improvement - a.improvement;
      });
    }
  }, [leaderboardData, activeTab]);

  return (
    <div className="w-full glass rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-xl dark:shadow-2xl space-y-5 bg-white/90 dark:bg-gradient-to-b dark:from-slate-900/60 dark:via-slate-900/40 dark:to-slate-950/80 backdrop-blur-xl transition-all">
      
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-500/20 dark:border-amber-500/30 shadow-lg shadow-amber-500/10">
            <Trophy className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight text-foreground font-heading">
                Bảng Xếp Hạng Đa Chiều Lớp Học
              </h3>
              <span className="bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
                Vinh Danh 🏆
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tuyên dương Nỗ lực &amp; Sự Tiến bộ xuất sắc của các học viên
            </p>
          </div>
        </div>

        {/* Tab Selection (Chăm chỉ / Bứt phá) */}
        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/10 rounded-2xl gap-1 shrink-0 self-start lg:self-auto">
          <button
            onClick={() => setActiveTab('hardworking')}
            className={`py-2 px-3 sm:px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 ${
              activeTab === 'hardworking'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 scale-[1.02]'
                : 'text-muted-foreground hover:text-foreground hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Chăm Chỉ</span>
          </button>
          <button
            onClick={() => setActiveTab('improvement')}
            className={`py-2 px-3 sm:px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 ${
              activeTab === 'improvement'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 scale-[1.02]'
                : 'text-muted-foreground hover:text-foreground hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Bứt Phá (ĐTB)</span>
          </button>
        </div>
      </div>

      {/* Time Period Filter Bar (Tuần / Tháng / Tất Cả & Prev/Next) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-white/10">
        
        {/* Tuần / Tháng Switch Buttons */}
        <div className="flex items-center gap-1">
          {[
            { id: 'week', label: 'Tuần', icon: Calendar },
            { id: 'month', label: 'Tháng', icon: CalendarDays },
            { id: 'all', label: 'Tất Cả', icon: Globe },
          ].map(opt => {
            const Icon = opt.icon;
            const isActive = timeRange === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setTimeRange(opt.id as TimeRangeType)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Prev / Next Date Navigation Controls */}
        {timeRange !== 'all' && (
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
              title="Mốc thời gian trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-xl">
              {rangeLabel}
            </span>

            <button
              onClick={handleNext}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
              title="Mốc thời gian tiếp theo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {timeRange === 'all' && (
          <div className="text-xs font-semibold text-muted-foreground italic px-2">
            Hiển thị tổng thể toàn bộ quá trình học
          </div>
        )}
      </div>

      {/* Leaderboard List */}
      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
        {sortedList.length === 0 ? (
          <div className="text-center py-10 text-xs text-muted-foreground bg-slate-100/50 dark:bg-white/5 rounded-2xl border border-dashed border-border/40">
            Chưa có dữ liệu nộp bài trong {rangeLabel.toLowerCase()}. Hãy hoàn thành các bài tập để ghi danh!
          </div>
        ) : (
          sortedList.map((item, index) => {
            const colors = getStudentColors(item.studentName);
            const avatar = getStudentAvatar(item.studentName);
            const isSelf = item.studentName === currentStudentName;
            const hasActivity = item.submissionCount > 0;

            return (
              <div
                key={item.studentName}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 ${
                  isSelf
                    ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-500/60 shadow-md ring-1 ring-indigo-400/40 dark:ring-indigo-500/30 scale-[1.01]'
                    : 'bg-slate-50/80 dark:bg-slate-950/40 border-slate-200/70 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/20 hover:bg-slate-100/90 dark:hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {/* Rank Badge */}
                  <div className="w-8 text-center font-extrabold text-sm flex items-center justify-center shrink-0">
                    {index === 0 && (
                      <span className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center text-xs font-black shadow-sm shadow-amber-500/20">
                        🥇 1
                      </span>
                    )}
                    {index === 1 && (
                      <span className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-400/20 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-400/40 flex items-center justify-center text-xs font-black">
                        🥈 2
                      </span>
                    )}
                    {index === 2 && (
                      <span className="w-8 h-8 rounded-full bg-amber-200/60 dark:bg-amber-700/20 text-amber-800 dark:text-amber-500 border border-amber-300 dark:border-amber-700/40 flex items-center justify-center text-xs font-black">
                        🥉 3
                      </span>
                    )}
                    {index > 2 && (
                      <span className="text-xs text-muted-foreground font-semibold">
                        #{index + 1}
                      </span>
                    )}
                  </div>

                  {/* Student Avatar & Name */}
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border font-bold text-xs shadow-md shrink-0 ${colors.bg} ${colors.text} ${colors.border}`}
                    >
                      {avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-foreground">
                          {item.studentName}
                        </span>
                        {isSelf && (
                          <span className="bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/30">
                            Bạn
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-muted-foreground block mt-0.5">
                        {activeTab === 'hardworking' && (
                          hasActivity
                            ? `Đã nộp ${item.submissionCount} lượt bài tập (ĐTB: ${item.avgScore}Đ)`
                            : 'Chưa có bài nộp trong kỳ này'
                        )}
                        {activeTab === 'improvement' && (
                          hasActivity
                            ? `Điểm trung bình: ${item.avgScore}Đ · Đã nộp ${item.submissionCount} bài`
                            : 'Chưa có bài nộp trong kỳ này'
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Score / Highlight Badge */}
                <div className="text-right shrink-0">
                  {activeTab === 'hardworking' && (
                    <div className="flex flex-col items-end">
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-heading">
                        {item.submissionCount} <span className="text-[10px] text-muted-foreground font-normal">lượt</span>
                      </span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <Flame className="w-3 h-3" /> Chăm chỉ
                      </span>
                    </div>
                  )}
                  {activeTab === 'improvement' && (
                    <div className="flex flex-col items-end">
                      <span className="text-sm font-black text-amber-600 dark:text-amber-400 font-heading">
                        {item.avgScore} <span className="text-[10px] text-muted-foreground font-normal">ĐTB</span>
                      </span>
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500/20" /> Đột phá
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}