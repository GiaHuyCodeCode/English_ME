'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Crown,
  Flame,
  Lock,
  LogOut,
  MapPin,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  Assignment,
  ClassLeaderboardResponse,
  GamificationProfile,
  Submission,
  fetchClassLeaderboard,
  getAssignments,
  getCurrentUser,
  getGamificationProfiles,
  getStudentNames,
  getSubmissions,
  logoutUser,
  safeLocalStorageGet,
  safeLocalStorageSet,
  seedIfEmpty,
  hydrateFromBackend,
  DATA_HYDRATED_EVENT,
} from '@/lib/local-store';
import { getVocabularyLeaderboard, type VocabularyLeaderboard } from '@/lib/vocab-review';
import { PlayerScoreRadar } from '@/components/ui/PlayerScoreRadar';
import { buildQuestMap, QuestNode } from '@/lib/quest-map';
import {
  isSfxMuted,
  playClickSfx,
  playDamageSfx,
  playStepSfx,
  setSfxMuted,
} from '@/lib/game-sfx';
import { StudentLeaderboardSection } from '@/components/ui/StudentLeaderboardSection';
import { Dialog } from '@/components/ui/dialog';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { PixelTowerMap } from '@/components/pixel/PixelTowerMap';
import { cn } from '@/lib/utils';

function PixelCrest({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M6 3h2v2h1V3h2v2h1V3h2v4h-1v8h2v2H5v-2h2V7H6zm3 6v2h2V9z" />
      <path d="M2 6h1V5h1v1h1v1H4v1H3V7H2zm13 4h1V9h1v1h1v1h-1v1h-1v-1h-1z" opacity=".65" />
    </svg>
  );
}

export function QuestWorldMap() {
  const router = useRouter();
  const [studentName, setStudentName] = useState<string>('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [radarOpen, setRadarOpen] = useState(false);
  const [classBoard, setClassBoard] = useState<ClassLeaderboardResponse | null>(null);
  useEffect(() => {
    if (!radarOpen) return;
    // Falls back to client-side summary when the request fails.
    fetchClassLeaderboard('week').then(setClassBoard).catch(() => setClassBoard(null));
  }, [radarOpen]);
  const [vocabBoard, setVocabBoard] = useState<VocabularyLeaderboard | null>(null);
  const [muted, setMuted] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [mounted, setMounted] = useState(false);

  const loadLocalState = useCallback((name: string) => {
    setAssignments(getAssignments());
    setSubmissions(getSubmissions());
    const norm = name.trim().toLowerCase();
    const prof =
      getGamificationProfiles().find(
        (p) => p.studentName && p.studentName.trim().toLowerCase() === norm
      ) || null;
    setProfile(prof);
  }, []);

  const refreshCloud = useCallback(
    async (activeName: string, force: boolean = false) => {
      setIsSyncing(true);
      try {
        await hydrateFromBackend(force);
      } catch {
        // Offline / cache fallback
      } finally {
        loadLocalState(activeName);
        setIsSyncing(false);
      }
    },
    [loadLocalState]
  );

  useEffect(() => {
    seedIfEmpty();
    setMuted(isSfxMuted());
    const user = getCurrentUser();
    const storedName = safeLocalStorageGet('et_current_student');
    const resolvedName = user?.displayName || user?.username || storedName || '';
    if (resolvedName) {
      safeLocalStorageSet('et_current_student', resolvedName);
      setStudentName(resolvedName);
      loadLocalState(resolvedName);
      void refreshCloud(resolvedName);
      void getVocabularyLeaderboard().then(setVocabBoard).catch(() => {});
    }
    setMounted(true);
  }, [loadLocalState, refreshCloud]);

  // Cached data renders first; re-read when the background network refresh lands.
  useEffect(() => {
    if (!studentName) return;
    const onHydrated = () => loadLocalState(studentName);
    window.addEventListener(DATA_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(DATA_HYDRATED_EVENT, onHydrated);
  }, [studentName, loadLocalState]);

  const mapData = useMemo(
    () => buildQuestMap(assignments, submissions, studentName),
    [assignments, submissions, studentName]
  );

  const activeNode: QuestNode | null = useMemo(() => {
    if (selectedNodeId) {
      const found = mapData.nodes.find((n) => n.assignment.id === selectedNodeId);
      if (found) return found;
    }
    if (mapData.currentNodeId) {
      const current = mapData.nodes.find((n) => n.assignment.id === mapData.currentNodeId);
      if (current) return current;
    }
    return mapData.nodes[0] || null;
  }, [mapData.nodes, mapData.currentNodeId, selectedNodeId]);

  const frontierNode: QuestNode | null = useMemo(() => {
    if (!mapData.currentNodeId) return null;
    return mapData.nodes.find((n) => n.assignment.id === mapData.currentNodeId) || null;
  }, [mapData.nodes, mapData.currentNodeId]);

  useEffect(() => {
    if (!mobileDetailOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDetailOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileDetailOpen]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (!next) playClickSfx();
  };

  const handleSelectNode = (node: QuestNode) => {
    if (node.status === 'locked') {
      playDamageSfx();
      setLockedToast(
        `Hãy hoàn thành ải #${node.globalOrder - 1} đạt ≥ ${node.passThreshold}% để mở khóa "${node.assignment.title}"!`
      );
      setTimeout(() => setLockedToast(null), 3200);
      return;
    }
    playStepSfx();
    setSelectedNodeId(node.assignment.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  };

  const handleLogout = () => {
    playClickSfx();
    logoutUser();
    window.location.href = '/login';
  };

  if (!mounted) return null;

  const renderNodeDetailBody = (node: QuestNode) => (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] bg-[#f9ecd6] border border-[#e5cbab] text-[#754925] text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {node.isBoss ? `BOSS CHẶNG ${node.worldIndex + 1}` : `ẢI #${node.globalOrder}`} · {node.templateLabel}
          </span>
        </span>
        <h3 className="tower-heading text-xl text-[var(--tower-ink)] leading-snug">
          {node.assignment.title}
        </h3>
      </div>

      <div className="rounded-[9px] bg-[#f0e6d8] border border-[#e4d5c3] p-3.5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#655b67]">Kỷ lục cao nhất</p>
          <p className="text-2xl font-bold font-mono text-[var(--tower-ink)] tabular-nums mt-0.5">
            {node.bestScore !== null ? `${node.bestScore}/100` : 'Chưa thử sức'}
          </p>
          <p className="text-xs font-medium text-[#416149] mt-0.5">
            Mốc mở ải tiếp theo: ≥ {node.passThreshold}%
          </p>
        </div>
        <div className="flex items-center gap-1" aria-label={`${node.stars} trên 3 sao`} role="img">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={cn(
                'h-6 w-6',
                node.stars >= s
                  ? 'fill-[#d98d34] text-[#9b5b16]'
                  : 'fill-[#e4d5c3] text-[#c7b69f]'
              )}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            router.push(node.href);
          }}
          className="tower-stage-action tower-cta w-full font-bold cursor-pointer"
        >
          {node.status === 'cleared' ? (
            <>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Chơi lại cày 3 Sao</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Bắt đầu vượt ải</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSfx();
            router.push(`${node.href}?practice=true`);
          }}
          className="tower-stage-action w-full text-xs text-[#49384b] bg-[#f3e8d8] border-[#d8c5ac] hover:bg-[#eadbc7] cursor-pointer"
        >
          Luyện tập tự do (không tính điểm)
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] pb-16">
      {/* Topbar Application Shell */}
      <header className="sticky top-0 z-30 bg-[#121626]/95 border-b border-[#2c3147] backdrop-blur-sm">
        <div className="max-w-[1240px] mx-auto px-3.5 sm:px-6 min-h-[64px] py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid place-items-center w-9 h-9 rounded-[8px] bg-[#2a2531] border border-[#655040] text-[#f1c583] shrink-0">
              <PixelCrest size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#f1c583] leading-tight">
                ME ENGLISH · THÁP HỌC TẬP
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-semibold text-[#f6efe4] truncate">
                  {studentName || 'Học viên'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link href="/" className="tower-back">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Về sảnh
            </Link>
            <div
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-[#1e2236] border border-[#3a415e] text-[#f1c583] font-mono font-bold text-xs tabular-nums"
              title="Tổng số sao đạt được"
            >
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>
                {mapData.totalStars}/{mapData.maxStars}
              </span>
            </div>

            <div
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-[#1e2236] border border-[#3a415e] text-[#ffd593] font-mono font-bold text-xs tabular-nums"
              title="Chuỗi ngày học liên tiếp"
            >
              <Flame className="h-3.5 w-3.5 text-[#f19b50]" aria-hidden="true" />
              <span>{profile?.streakCount || 0}</span>
            </div>

            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-[#1e2236] border border-[#3a415e] text-[#b9dbc1] font-mono font-bold text-xs tabular-nums"
              title="Tiến độ bản đồ"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {mapData.clearedCount}/{mapData.nodes.length} ải
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                if (studentName) void refreshCloud(studentName, true);
              }}
              disabled={isSyncing}
              aria-label="Đồng bộ tiến độ"
              title="Đồng bộ bài mới"
              className="tower-back h-10 w-10 p-0 inline-flex cursor-pointer"
            >
              <RefreshCw className={cn('h-4 w-4', isSyncing && 'animate-spin')} />
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="tower-back h-10 w-10 p-0 inline-flex cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Đổi học viên hoặc đăng xuất"
              title="Đổi học viên / Đăng xuất"
              className="tower-back min-h-[40px] px-3 inline-flex cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Thoát</span>
            </button>
          </div>
        </div>
      </header>

      {/* Locked Node Toast */}
      {lockedToast && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] rounded-[9px] bg-[#171c30] text-[#f6efe4] border border-[#f1c583] px-4 py-3 shadow-[0_12px_32px_#080b16aa] flex items-center gap-2.5 text-xs sm:text-sm font-medium"
        >
          <Lock className="h-4 w-4 text-[#f1c583] shrink-0" aria-hidden="true" />
          <span>{lockedToast}</span>
        </div>
      )}

      {/* Main Content Container */}
      <div className="max-w-[1240px] mx-auto px-3.5 sm:px-6 pt-6 space-y-6">
        {/* Intro & Current Task Summary */}
        <section className="tower-room-header flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <p className="tower-kicker">
              <span className="tower-kicker-gem" aria-hidden="true" /> Hành trình học tập 2D
            </p>
            <h1 className="tower-heading text-2xl sm:text-3xl text-[var(--tower-text)]">
              Tháp Luyện Tập ME English
            </h1>
            <p className="tower-info text-sm">
              {frontierNode
                ? `Mục tiêu tiếp theo: ${
                    frontierNode.isBoss ? 'Boss' : `Ải #${frontierNode.globalOrder}`
                  } · ${frontierNode.assignment.title}`
                : mapData.nodes.length > 0
                  ? 'Bạn đã hoàn thành toàn bộ các ải đang mở trong tháp!'
                  : 'Đang chờ giáo viên giao nhiệm vụ mới.'}
            </p>
          </div>

          {frontierNode && (
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                router.push(frontierNode.href);
              }}
              className="tower-stage-action tower-cta shrink-0 font-bold cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Tiếp tục thử thách</span>
            </button>
          )}
        </section>

        {/* Quick-Access Building Stations */}
        <section aria-label="Công trình trên bản đồ">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setLeaderboardOpen(true);
              }}
              className="flex items-center gap-3 p-3 rounded-[10px] bg-[#171c30] border border-[#333951] hover:border-[#f1c583] text-left transition-colors cursor-pointer min-h-[60px]"
            >
              <span className="h-10 w-10 rounded-[7px] bg-[#2e293a] border border-[#55463f] text-[#f1c583] flex items-center justify-center shrink-0">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[#f6efe4] truncate">Tháp Vinh Quang</span>
                <span className="block text-xs text-[#b9bdd2] truncate">Bảng xếp hạng</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setRadarOpen(true);
              }}
              className="flex items-center gap-3 p-3 rounded-[10px] bg-[#171c30] border border-[#4a423a] hover:border-[#f1c583] text-left transition-colors cursor-pointer min-h-[60px]"
            >
              <span className="h-10 w-10 rounded-[7px] bg-[#2a2232] border border-[#6e523c] text-[#facc15] flex items-center justify-center shrink-0">
                <Crown className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[#f6efe4] truncate">Radar &amp; Ngôi Vua</span>
                <span className="block text-xs text-[#f1c583]/85 truncate">
                  {vocabBoard?.entries[0] ? `King: ${vocabBoard.entries[0].name}` : 'So kè tỉ số lớp'}
                </span>
              </span>
            </button>

            <Link
              href="/student/library"
              onClick={() => playClickSfx()}
              className="flex items-center gap-3 p-3 rounded-[10px] bg-[#171c30] border border-[#333951] hover:border-[#f1c583] text-left transition-colors min-h-[60px]"
            >
              <span className="h-10 w-10 rounded-[7px] bg-[#1e2b38] border border-[#3f5966] text-[#8fd1ca] flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[#f6efe4] truncate">Thư Viện Phép</span>
                <span className="block text-xs text-[#b9bdd2] truncate">Kho từ vựng</span>
              </span>
            </Link>

            <Link
              href="/student/lessons"
              onClick={() => playClickSfx()}
              className="flex items-center gap-3 p-3 rounded-[10px] bg-[#171c30] border border-[#333951] hover:border-[#f1c583] text-left transition-colors min-h-[60px]"
            >
              <span className="h-10 w-10 rounded-[7px] bg-[#28243a] border border-[#52496d] text-[#c7b7ec] flex items-center justify-center shrink-0">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[#f6efe4] truncate">Đảo Tự Luyện</span>
                <span className="block text-xs text-[#b9bdd2] truncate">
                  {mapData.sideQuests.length > 0 ? `${mapData.sideQuests.length} thẻ ôn tập` : 'Kho tài liệu'}
                </span>
              </span>
            </Link>
          </div>
        </section>

        {/* Main 2-Column Workspace: Pixel Maps + Sticky Station Detail Profile */}
        {mapData.worlds.length === 0 ? (
          <div className="tower-paper p-10 text-center space-y-3">
            <div className="h-14 w-14 mx-auto rounded-[9px] bg-[#eee3d4] border border-[#d4b896] text-[#88582f] flex items-center justify-center">
              <Compass className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="tower-heading text-xl text-[var(--tower-ink)]">Bản đồ đang chờ nhiệm vụ mới!</h2>
            <p className="text-sm text-[#655b67] max-w-md mx-auto">
              Khi giáo viên thêm bài học mới, các trạm thử thách sẽ tự động xuất hiện trên bản đồ Tháp học tập.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.95fr)_minmax(310px,1fr)] items-start gap-5">
            {/* Left: Orthogonal 2D Pixel Art Floors */}
            <div className="space-y-6 min-w-0">
              {mapData.worlds.map((world) => (
                <PixelTowerMap
                  key={world.index}
                  world={world}
                  studentName={studentName}
                  currentNodeId={mapData.currentNodeId}
                  selectedNodeId={activeNode?.assignment.id ?? null}
                  onSelectNode={handleSelectNode}
                />
              ))}
            </div>

            {/* Right: Sticky Student Profile & Selected Station Detail */}
            <aside className="tower-paper p-5 space-y-5 lg:sticky lg:top-20" aria-label="Hồ sơ và chi tiết trạm">
              {/* Student Identity Box with Chibi Sprite */}
              <div className="flex items-center gap-3 p-3 rounded-[9px] bg-[#f0e6d8] border border-[#e4d5c3]">
                <div className="h-16 w-14 rounded-[7px] bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0 overflow-hidden">
                  <PixelCharacter studentName={studentName} direction="down" scale={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#815332]">Nhà thám hiểm</p>
                  <p className="text-base font-bold text-[var(--tower-ink)] truncate">
                    {studentName || 'Học viên'}
                  </p>
                  <p className="text-xs text-[#655b67] font-mono tabular-nums mt-0.5">
                    {mapData.clearedCount}/{mapData.nodes.length} ải · {mapData.totalStars} sao
                  </p>
                </div>
              </div>

              {/* Station Details */}
              <div className="border-t border-[#e0d3c1] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#815332] mb-2">
                  Trạm đang chọn
                </p>
                {activeNode ? (
                  renderNodeDetailBody(activeNode)
                ) : (
                  <p className="text-sm text-[#655b67]">Chọn một trạm trên bản đồ để xem chi tiết.</p>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Mobile Station Detail Modal (on < lg screens when tapping a station) */}
      {mobileDetailOpen && activeNode && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-black/70"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              playClickSfx();
              setMobileDetailOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Chi tiết trạm ${activeNode.assignment.title}`}
            className="tower-paper w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e0d3c1]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#815332]">
                Chi tiết trạm học tập
              </span>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMobileDetailOpen(false);
                }}
                aria-label="Đóng bảng chọn ải"
                className="h-9 w-9 rounded-[6px] bg-[#eee3d4] hover:bg-[#e2d1bc] text-[#30283a] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNodeDetailBody(activeNode)}
          </div>
        </div>
      )}

      {/* Tower of Glory (Leaderboard) Dialog */}
      <Dialog
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        title="Tháp Vinh Quang · Bảng Xếp Hạng Lớp"
        maxWidthClass="max-w-3xl"
      >
        <div className="max-h-[75dvh] overflow-y-auto pr-1">
          <StudentLeaderboardSection currentStudentName={studentName} />
        </div>
      </Dialog>

      {/* Competitive Radar & King Dialog */}
      <Dialog
        open={radarOpen}
        onClose={() => setRadarOpen(false)}
        title="Radar Tỉ Số & Vinh Danh Ngôi Vua"
        maxWidthClass="max-w-3xl"
      >
        <div className="max-h-[75dvh] overflow-y-auto pr-1">
          <PlayerScoreRadar
            leaderboard={vocabBoard}
            submissions={submissions}
            assignments={assignments}
            studentNames={getStudentNames()}
            currentStudentName={studentName}
            tone="night"
            classBoard={classBoard}
          />
        </div>
      </Dialog>
    </div>
  );
}
