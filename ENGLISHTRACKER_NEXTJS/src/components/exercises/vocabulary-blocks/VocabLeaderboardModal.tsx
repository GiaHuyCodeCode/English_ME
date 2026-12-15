'use client';

import { useEffect, useState } from 'react';
import { gachaApi } from '@/lib/gacha/api';
import { frameRing, profileByName, type FeedProfile } from '@/lib/gacha/feed-view';
import { getStudentColors } from '@/lib/local-store';
import { Dumbbell, TrendingUp } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Tabs } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { MascotBadge } from '@/components/ui/MascotBadge';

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

type TabType = 'hardworking' | 'improvement';

export function VocabLeaderboardModal({
  isOpen,
  onClose,
  leaderboard,
  currentStudentName,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('hardworking');
  const [profiles, setProfiles] = useState<Map<string, FeedProfile>>(new Map());
  useEffect(() => {
    if (!isOpen) return;
    let alive = true;
    gachaApi.feed().then((f) => { if (alive) setProfiles(profileByName(f.profiles)); }).catch(() => {});
    return () => { alive = false; };
  }, [isOpen]);

  const sortedList = [...leaderboard].sort((a, b) =>
    activeTab === 'hardworking'
      ? b.submissionCount - a.submissionCount
      : b.improvement - a.improvement
  );

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Bảng xếp hạng rèn luyện"
      description={
        activeTab === 'hardworking'
          ? 'Thống kê số lượt hoàn thành bài luyện tập'
          : 'Mức độ tiến bộ từ lần đầu đến lần gần nhất'
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <Tabs
          value={activeTab}
          onChange={(v) => setActiveTab(v as TabType)}
          items={[
            { id: 'hardworking', label: 'Chăm chỉ', icon: <Dumbbell className="w-3.5 h-3.5" /> },
            { id: 'improvement', label: 'Tiến bộ', icon: <TrendingUp className="w-3.5 h-3.5" /> },
          ]}
        />

        {sortedList.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-xs">
            Chưa có dữ liệu xếp hạng cho bài tập này.
          </div>
        ) : (
          <div className="space-y-2">
            {sortedList.map((item, index) => {
              const colors = getStudentColors(item.studentName);
              const prof = profiles.get(item.studentName);
              const isSelf = item.studentName === currentStudentName;

              return (
                <div
                  key={item.studentName}
                  className={`flex items-center justify-between p-3 rounded-md border transition-colors ${isSelf
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-rail border-border'
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 text-center font-mono font-bold text-xs tabular-nums ${index === 0 ? 'text-warning' : index <= 2 ? 'text-primary' : 'text-muted-foreground'
                        }`}
                    >
                      #{index + 1}
                    </span>

                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border font-bold text-xs shrink-0 ${colors.bg} ${colors.text} ${colors.border} ${prof ? frameRing(prof.frame) : ''}`}
                    >
                      <MascotBadge name={item.studentName} size={28} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-foreground">{item.studentName}</span>
                        {isSelf && <Badge variant="accent">Bạn</Badge>}
                        {prof?.title && <Badge variant="success">{prof.title}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {activeTab === 'hardworking'
                          ? `Đã hoàn thành ${item.submissionCount} lượt bài`
                          : `Đầu tiên: ${item.initialScore}đ → Mới nhất: ${item.latestScore}đ`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0 pl-3">
                    {activeTab === 'hardworking' ? (
                      <div className="text-sm font-bold text-success">
                        {item.submissionCount} <span className="text-xs text-muted-foreground font-sans font-normal">lượt</span>
                      </div>
                    ) : (
                      <div
                        className={`text-sm font-bold ${item.improvement >= 0 ? 'text-success' : 'text-destructive'
                          }`}
                      >
                        {item.improvement >= 0 ? `+${item.improvement}` : item.improvement}
                        <span className="text-xs text-muted-foreground font-sans font-normal ml-0.5">đ</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Dialog>
  );
}
