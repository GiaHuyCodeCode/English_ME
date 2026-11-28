'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Flame,
  Lock,
  Trophy,
  BookOpen,
  CalendarCheck,
  Compass,
  Volume2,
  VolumeX,
  RefreshCw,
  LogOut,
  Swords,
  Headphones,
  ScrollText,
  Crown,
  Play,
  RotateCcw,
  Sparkles,
  X,
  MapPin,
} from 'lucide-react';
import {
  Assignment,
  GamificationProfile,
  Submission,
  getAssignments,
  getCurrentUser,
  getGamificationProfiles,
  getStudentAvatar,
  getStudentColors,
  getSubmissions,
  logoutUser,
  safeLocalStorageGet,
  safeLocalStorageSet,
  seedIfEmpty,
  syncAllFromCloud,
} from '@/lib/local-store';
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
import { cn } from '@/lib/utils';

// Horizontal percentage offsets creating an S-curve path across each biome
const NODE_X_OFFSETS = [50, 26, 52, 74, 48];

function getNodeOffsetX(idx: number): number {
  return NODE_X_OFFSETS[idx % NODE_X_OFFSETS.length];
}

function getTemplateIcon(template: QuestNode['template'], isBoss: boolean) {
  if (isBoss) return Crown;
  if (template === 'sound') return Headphones;
  if (template === 'chest') return ScrollText;
  return Swords;
}

export function QuestWorldMap() {
  const router = useRouter();
  const [studentName, setStudentName] = useState<string>('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [selectedNode, setSelectedNode] = useState<QuestNode | null>(null);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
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
    async (activeName: string) => {
      setIsSyncing(true);
      try {
        const res = await fetch('/api/assignments', { cache: 'no-store' });
        if (res.ok) {
          const cloudData = await res.json();
          syncAllFromCloud(cloudData);
        }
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
    }
    setMounted(true);
  }, [loadLocalState, refreshCloud]);

  useEffect(() => {
    if (!selectedNode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedNode(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedNode]);

  const mapData = useMemo(
    () => buildQuestMap(assignments, submissions, studentName),
    [assignments, submissions, studentName]
  );

  // Keep selectedNode synced if assignments/submissions refresh in the background
  useEffect(() => {
    if (!selectedNode) return;
    const fresh = mapData.nodes.find((n) => n.assignment.id === selectedNode.assignment.id) || null;
    if (!fresh) {
      setSelectedNode(null);
    } else if (
      fresh.status !== selectedNode.status ||
      fresh.bestScore !== selectedNode.bestScore ||
      fresh.stars !== selectedNode.stars
    ) {
      setSelectedNode(fresh);
    }
  }, [mapData.nodes, selectedNode]);

  const avatarInitials = studentName ? getStudentAvatar(studentName) : 'HV';
  const avatarColors = studentName
    ? getStudentColors(studentName)
    : { bg: 'bg-sky-500/20', text: 'text-sky-600', border: 'border-sky-400' };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (!next) playClickSfx();
  };

  const handleNodeClick = (node: QuestNode) => {
    if (node.status === 'locked') {
      playDamageSfx();
      setLockedToast(`Hãy hoàn thành ải #${node.globalOrder - 1} đạt ≥ ${node.passThreshold}% để mở khóa "${node.assignment.title}"!`);
      setTimeout(() => setLockedToast(null), 3200);
      return;
    }
    playStepSfx();
    setSelectedNode(node);
  };

  const handleLogout = () => {
    playClickSfx();
    logoutUser();
    window.location.href = '/login';
  };

  if (!mounted) return null;

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#0ea5e9] via-[#38bdf8] to-[#ecfdf5] text-slate-900 pb-20">
      {/* Top Floating 2D Game HUD */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3">
        <div className="max-w-5xl mx-auto rounded-2xl bg-[#fffbeb]/95 backdrop-blur-md border-4 border-amber-400 shadow-[0_6px_0_#d97706,0_12px_25px_rgba(15,23,42,0.2)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Explorer Avatar & Name */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={cn(
                'h-11 w-11 rounded-xl border-2 flex items-center justify-center font-extrabold text-sm shrink-0 shadow-sm',
                avatarColors.bg,
                avatarColors.text,
                avatarColors.border
              )}
            >
              {avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 leading-none">
                Nhà thám hiểm
              </p>
              <p className="text-sm sm:text-base font-extrabold text-slate-800 truncate mt-0.5">
                {studentName || 'Học viên'}
              </p>
            </div>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-extrabold text-xs sm:text-sm tabular-nums"
              title="Tổng số sao đạt được"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>
                {mapData.totalStars}/{mapData.maxStars}
              </span>
            </div>

            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-100 border-2 border-orange-300 text-orange-900 font-extrabold text-xs sm:text-sm tabular-nums"
              title="Chuỗi ngày học liên tiếp"
            >
              <Flame className="h-4 w-4 fill-orange-500 text-orange-600" />
              <span>{profile?.streakCount || 0}</span>
            </div>

            <div
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-extrabold text-xs sm:text-sm tabular-nums"
              title="Tiến độ bản đồ"
            >
              <MapPin className="h-4 w-4 text-emerald-600" />
              <span>
                {mapData.clearedCount}/{mapData.nodes.length} ải
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                if (studentName) void refreshCloud(studentName);
              }}
              disabled={isSyncing}
              aria-label="Đồng bộ tiến độ"
              title="Đồng bộ bài mới"
              className="h-9 w-9 rounded-xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 flex items-center justify-center text-sky-800 cursor-pointer transition-colors"
            >
              <RefreshCw className={cn('h-4 w-4', isSyncing && 'animate-spin')} />
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Bật âm thanh game' : 'Tắt âm thanh game'}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 flex items-center justify-center text-slate-700 cursor-pointer transition-colors"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Đăng xuất"
              title="Đổi học viên / Đăng xuất"
              className="h-9 px-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 border-2 border-rose-300 flex items-center gap-1.5 text-rose-800 text-xs font-extrabold cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Thoát</span>
            </button>
          </div>
        </div>
      </header>

      {/* Locked Node Toast */}
      <AnimatePresence>
        {lockedToast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] rounded-2xl bg-slate-900 text-white border-2 border-amber-400 px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-bold"
          >
            <Lock className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{lockedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-3 sm:px-6 pt-6 space-y-8">
        {/* 2D Village Buildings / NPC Dock (Replaces Sidebar) */}
        <section aria-label="Công trình trên bản đồ">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setLeaderboardOpen(true);
              }}
              className="group relative flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-50 border-[3px] border-amber-400 shadow-[0_5px_0_#d97706] hover:-translate-y-0.5 active:translate-y-0.5 text-left transition-all cursor-pointer"
            >
              <div className="h-11 w-11 rounded-xl bg-amber-400 text-white flex items-center justify-center shrink-0 shadow-inner">
                <Trophy className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-amber-950 truncate">Tháp Vinh Quang</p>
                <p className="text-[11px] font-semibold text-amber-700 truncate">Bảng xếp hạng</p>
              </div>
            </button>

            <Link
              href="/student/library"
              onClick={() => playClickSfx()}
              className="group relative flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-br from-sky-100 to-cyan-50 border-[3px] border-sky-400 shadow-[0_5px_0_#0284c7] hover:-translate-y-0.5 active:translate-y-0.5 text-left transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <BookOpen className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-sky-950 truncate">Thư Viện Phép</p>
                <p className="text-[11px] font-semibold text-sky-700 truncate">Kho từ vựng</p>
              </div>
            </Link>

            <Link
              href="/student/tracking"
              onClick={() => playClickSfx()}
              className="group relative flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 border-[3px] border-emerald-400 shadow-[0_5px_0_#059669] hover:-translate-y-0.5 active:translate-y-0.5 text-left transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-emerald-950 truncate">Trạm Lửa Trại</p>
                <p className="text-[11px] font-semibold text-emerald-700 truncate">Điểm danh ngày</p>
              </div>
            </Link>

            <Link
              href="/student/lessons"
              onClick={() => playClickSfx()}
              className="group relative flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-br from-purple-100 to-fuchsia-50 border-[3px] border-purple-400 shadow-[0_5px_0_#7e22ce] hover:-translate-y-0.5 active:translate-y-0.5 text-left transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-purple-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <Compass className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-purple-950 truncate">Đảo Tự Luyện</p>
                <p className="text-[11px] font-semibold text-purple-700 truncate">
                  {mapData.sideQuests.length > 0 ? `${mapData.sideQuests.length} thẻ ôn tập` : 'Kho tài liệu'}
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* 2D Quest Worlds */}
        {mapData.worlds.length === 0 ? (
          <div className="rounded-3xl bg-white/95 border-4 border-amber-300 shadow-[0_8px_0_#d97706] p-10 text-center space-y-3">
            <div className="h-16 w-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Compass className="h-9 w-9" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-800">Bản đồ đang chờ nhiệm vụ mới!</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Khi giáo viên thêm bài học mới, các điểm thử thách sẽ tự động xuất hiện trên bản đồ hành trình của bạn.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {mapData.worlds.map((world) => {
              const rowHeight = 132;
              const mapHeight = world.nodes.length * rowHeight + 48;

              return (
                <section
                  key={world.index}
                  aria-label={`Chặng ${world.index + 1}: ${world.theme.name}`}
                  className="relative rounded-[2rem] overflow-hidden border-4 border-white/80 shadow-[0_12px_0_rgba(15,23,42,0.18),0_20px_35px_rgba(15,23,42,0.2)]"
                  style={{
                    background: `linear-gradient(180deg, ${world.theme.skyFrom} 0%, ${world.theme.skyTo} 55%, ${world.theme.groundColor} 100%)`,
                  }}
                >
                  {/* Decorative 2D Vector Clouds & Scenery */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <div className="absolute top-6 left-[6%] w-28 h-9 rounded-full bg-white/25" />
                    <div className="absolute top-14 right-[10%] w-36 h-10 rounded-full bg-white/20" />
                    <div className="absolute bottom-0 inset-x-0 h-28 bg-black/10 rounded-t-[50%]" />
                  </div>

                  {/* World Banner Header */}
                  <div className="relative z-10 px-5 py-4 bg-white/90 backdrop-blur-sm border-b-4 border-black/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'px-3 py-1 rounded-xl text-xs font-extrabold uppercase tracking-wide shadow-sm',
                          world.theme.badgeBg,
                          world.theme.badgeText
                        )}
                      >
                        Chặng {world.index + 1}
                      </span>
                      <div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 leading-tight">
                          {world.theme.name}
                        </h2>
                        <p className="text-xs font-semibold text-slate-500">{world.theme.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="px-3 py-1 rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-extrabold flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        <span>
                          {world.starsEarned}/{world.maxStars}
                        </span>
                      </div>
                      <div className="px-3 py-1 rounded-xl bg-emerald-100 border-2 border-emerald-300 text-emerald-900 text-xs font-extrabold">
                        {world.clearedCount}/{world.nodes.length} ải
                      </div>
                    </div>
                  </div>

                  {/* 2D Winding Path & Interactive Nodes */}
                  <div className="relative z-10 w-full max-w-xl mx-auto px-4" style={{ height: `${mapHeight}px` }}>
                    {/* SVG Connecting Curved Road */}
                    <svg
                      viewBox={`0 0 100 ${mapHeight}`}
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      aria-hidden="true"
                    >
                      {world.nodes.map((node, i) => {
                        if (i === world.nodes.length - 1) return null;
                        const next = world.nodes[i + 1];
                        const x1 = getNodeOffsetX(i);
                        const y1 = i * rowHeight + 66;
                        const x2 = getNodeOffsetX(i + 1);
                        const y2 = (i + 1) * rowHeight + 66;
                        const midY = (y1 + y2) / 2;
                        const isLit = node.status === 'cleared';
                        return (
                          <g key={`path-${node.assignment.id}`}>
                            {/* Road outline */}
                            <path
                              d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                              fill="none"
                              stroke="rgba(15, 23, 42, 0.25)"
                              strokeWidth="4.2"
                              strokeLinecap="round"
                            />
                            {/* Road inner */}
                            <path
                              d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                              fill="none"
                              stroke={isLit ? '#fde047' : world.theme.pathColor}
                              strokeWidth="2.6"
                              strokeDasharray={isLit ? undefined : '3.5 3.5'}
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      })}
                    </svg>

                    {/* Quest Nodes */}
                    {world.nodes.map((node, i) => {
                      const xPercent = getNodeOffsetX(i);
                      const topPx = i * rowHeight + 28;
                      const Icon = getTemplateIcon(node.template, node.isBoss);
                      const isCurrent = node.assignment.id === mapData.currentNodeId && node.status !== 'locked';
                      const isCleared = node.status === 'cleared';
                      const isLocked = node.status === 'locked';

                      return (
                        <div
                          key={node.assignment.id}
                          style={{ left: `${xPercent}%`, top: `${topPx}px` }}
                          className="absolute -translate-x-1/2 flex flex-col items-center"
                        >
                          {/* Floating 2D Avatar on Current Frontier Node */}
                          {isCurrent && (
                            <motion.div
                              animate={{ y: [0, -7, 0] }}
                              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                              className="absolute -top-11 z-20 flex flex-col items-center pointer-events-none"
                            >
                              <div className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 font-extrabold text-[10px] uppercase tracking-wider border-2 border-white shadow-md whitespace-nowrap mb-1">
                                Mục tiêu!
                              </div>
                              <div
                                className={cn(
                                  'h-8 w-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[11px] font-extrabold',
                                  avatarColors.bg,
                                  avatarColors.text
                                )}
                                style={{ backgroundColor: '#ffffff' }}
                              >
                                {avatarInitials}
                              </div>
                            </motion.div>
                          )}

                          {/* 2D Medallion Node Button */}
                          <motion.button
                            type="button"
                            whileHover={!isLocked ? { scale: 1.08 } : undefined}
                            whileTap={!isLocked ? { scale: 0.94 } : { x: [-3, 3, -3, 0] }}
                            onClick={() => handleNodeClick(node)}
                            aria-label={`Ải ${node.globalOrder}: ${node.assignment.title}`}
                            className={cn(
                              'relative flex items-center justify-center rounded-full border-4 transition-all cursor-pointer select-none',
                              node.isBoss ? 'h-20 w-20' : 'h-16 w-16',
                              isCleared
                                ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-white text-amber-950 shadow-[0_7px_0_#b45309,0_12px_20px_rgba(0,0,0,0.28)]'
                                : isCurrent
                                  ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-white text-white shadow-[0_7px_0_#047857,0_0_24px_rgba(52,211,153,0.85)] ring-4 ring-white/50'
                                  : !isLocked
                                    ? 'bg-gradient-to-b from-sky-400 to-blue-600 border-white text-white shadow-[0_7px_0_#1d4ed8]'
                                    : 'bg-slate-400/90 border-slate-200 text-slate-700 shadow-[0_6px_0_#475569] opacity-85'
                            )}
                          >
                            {isLocked ? (
                              <Lock className="h-6 w-6" />
                            ) : (
                              <Icon className={cn(node.isBoss ? 'h-8 w-8' : 'h-6 w-6')} />
                            )}

                            {/* Stage Number Pill */}
                            <span className="absolute -top-2 -left-2 h-6 min-w-6 px-1.5 rounded-full bg-slate-900 text-white border-2 border-white text-[11px] font-extrabold flex items-center justify-center shadow">
                              {node.isBoss ? 'BOSS' : node.globalOrder}
                            </span>
                          </motion.button>

                          {/* Stars + Label */}
                          <div className="mt-2 flex flex-col items-center">
                            {!isLocked && (
                              <div className="flex items-center gap-0.5 mb-1">
                                {[1, 2, 3].map((s) => (
                                  <Star
                                    key={s}
                                    className={cn(
                                      'h-4 w-4 drop-shadow',
                                      node.stars >= s
                                        ? 'fill-amber-300 text-amber-600'
                                        : 'fill-slate-900/25 text-white/60'
                                    )}
                                  />
                                ))}
                              </div>
                            )}
                            <span className="max-w-[165px] px-2.5 py-0.5 rounded-lg bg-white/92 border border-black/10 text-slate-800 text-[11px] font-extrabold text-center truncate shadow-sm">
                              {node.assignment.title}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Stage Preview Modal (when clicking an unlocked/cleared node) */}
      <AnimatePresence>
        {selectedNode && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                playClickSfx();
                setSelectedNode(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl bg-[#fefce8] text-slate-900 border-4 border-amber-400 shadow-[0_12px_0_#b45309,0_25px_50px_rgba(0,0,0,0.45)] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-200/80 text-amber-900 text-xs font-extrabold">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {selectedNode.isBoss ? `BOSS CHẶNG ${selectedNode.worldIndex + 1}` : `ẢI #${selectedNode.globalOrder}`} · {selectedNode.templateLabel}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                    {selectedNode.assignment.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setSelectedNode(null);
                  }}
                  aria-label="Đóng bảng chọn ải"
                  className="h-9 w-9 rounded-xl bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Stars & Best Score Box */}
              <div className="rounded-2xl bg-white border-2 border-amber-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500">Kỷ lục cao nhất</p>
                  <p className="text-2xl font-extrabold text-slate-800 tabular-nums mt-0.5">
                    {selectedNode.bestScore !== null ? `${selectedNode.bestScore}/100` : 'Chưa thử sức'}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                    Mốc mở ải tiếp theo: ≥ {selectedNode.passThreshold}%
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={cn(
                        'h-7 w-7',
                        selectedNode.stars >= s
                          ? 'fill-amber-400 text-amber-500'
                          : 'fill-slate-200 text-slate-300'
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    router.push(selectedNode.href);
                  }}
                  className="w-full h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-base border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
                >
                  {selectedNode.status === 'cleared' ? (
                    <>
                      <RotateCcw className="h-5 w-5" />
                      <span>Chơi lại cày 3 Sao!</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 fill-white" />
                      <span>Bắt đầu vượt ải!</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    router.push(`${selectedNode.href}?practice=true`);
                  }}
                  className="w-full h-10 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs border-2 border-sky-300 cursor-pointer transition-colors"
                >
                  Luyện tập tự do (không tính vào bảng điểm)
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
    </div>
  );
}
