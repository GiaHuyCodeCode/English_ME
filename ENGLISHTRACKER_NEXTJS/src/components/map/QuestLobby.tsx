'use client';

import { ServerWakeLoader } from '@/components/brand/ServerWakeLoader';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Crown, Dumbbell, FolderOpen, LogOut, PackageOpen, ScrollText, Swords, Store, Trophy, X, Zap } from 'lucide-react';
import { StudentCharacterPicker } from '@/components/auth/StudentCharacterPicker';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { ClassRanking } from '@/components/ranking/ClassRanking';
import { myBestHonor, myHonorTitles } from '@/lib/class-ranking';
import { MissionCard } from './MissionCard';
import { PlayStyleToggle } from '@/components/gacha/PlayStyleToggle';
import { gachaEnabled } from '@/lib/gacha/rollout';
import { GachaFeedToast } from '@/components/gacha/GachaFeedToast';
import { PixelChest } from '@/components/gacha/PixelChest';
import { ChestGuideDialog } from '@/components/gacha/ChestGuideDialog';
import { CoinTips } from '@/components/gacha/CoinTips';
import { getGachaState, getHeroGate, subscribeGacha } from '@/lib/gacha/store';
import { HelpButton } from '@/components/onboarding/HelpButton';
import { LobbyTour } from '@/components/onboarding/LobbyTour';
import { buildHeroGateRedirect, isHeroGateBlocked } from '@/lib/hero-gate';
import { getActiveOnboardingStudentId, hydrateOnboardingFromLocal } from '@/lib/onboarding/store';
import { StationArt } from './LobbyProps';
import { DailyGoalBar } from './DailyGoalBar';
import { NextMissionHeroCard } from './NextMissionHeroCard';
import { orderMissions, readLobbySchedule } from '@/lib/lobby-schedule';
import { listDraftAssignmentIds } from '@/lib/draft-store';
import { playStepSfx } from '@/lib/game-sfx';
import {
  DATA_HYDRATED_EVENT,
  fetchClassAssignmentProgress,
  fetchClassLeaderboard,
  fetchSessionUser,
  getAssignments,
  getCurrentUser,
  enterOfflineGuest,
  getStudentNames,
  hydrateFromBackend,
  logoutUser,
  type ClassAssignmentProgressResponse,
  type ClassLeaderboardResponse,
} from '@/lib/local-store';
import type { SpriteDirection } from '@/lib/pixel-sprites';
import { getPracticeHref, getQuestHref, PERSONAL_SR_PREFIX } from '@/lib/quest-map';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { isNetworkFailure, isOffline, isOfflineGuest, isServerWaking, NEEDS_NETWORK_LABEL, requiresNetwork } from '@/lib/offline';
import { warmOfflinePractice } from '@/lib/offline-warm';
import { warmSoloAssets } from '@/lib/pvp/solo-assets';
import { useScrollLock } from '@/lib/use-scroll-lock';
import styles from './QuestLobby.module.css';
import { IS_ENGLISH, LANGUAGE } from '@/lib/language';
import { townLessons } from '@/lib/town/lessons';

const stations = {
  practice: { label: 'Luyện tập', icon: Dumbbell },
  missions: { label: 'Bảng nhiệm vụ', icon: ScrollText },
  leaderboard: { label: 'Tiến độ & xếp hạng', icon: Trophy },
  lessons: { label: 'Thư viện bài học', icon: FolderOpen },
  quickstudy: { label: 'Học nhanh', icon: Zap },
  town: { label: 'Thị trấn', icon: Store },
} as const;

type Station = keyof typeof stations;
// The town speaks English, so only the English server has its station.
const stationIds = (Object.keys(stations) as Station[]).filter((id) => id !== 'town' || IS_ENGLISH);
/** Stations that open a page of their own instead of a panel. */
const PAGES: Partial<Record<Station, string>> = { lessons: '/student/lessons', town: '/student/town' };
const LOBBY_SPAWN = { x: 50, y: 92, facing: 'up' as SpriteDirection };

export function QuestLobby() {
  const wallet = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const router = useRouter();
  const online = useOnlineStatus();
  const [authState, setAuthState] = useState<'checking' | 'needs_student' | 'ready' | 'error'>('checking');
  const [active, setActive] = useState<Station | null>(null);
  const [contentPage, setContentPage] = useState(0);
  const [practiceTab, setPracticeTab] = useState<'vocab' | 'sr'>('vocab');
  const [walkingTo, setWalkingTo] = useState<Station | null>(null);
  const [walkerPos, setWalkerPos] = useState<{ x: number; y: number }>({
    x: LOBBY_SPAWN.x,
    y: LOBBY_SPAWN.y,
  });
  const [walkerDir, setWalkerDir] = useState<SpriteDirection>(LOBBY_SPAWN.facing);
  const [walkerStep, setWalkerStep] = useState<number>(0);

  const walkerPosRef = useRef(walkerPos);
  walkerPosRef.current = walkerPos;
  const walkRafRef = useRef<number>(0);
  const detailsRef = useRef<HTMLDialogElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [schedule, setSchedule] = useState<ReturnType<typeof readLobbySchedule>>();
  const [studentNames, setStudentNames] = useState<string[]>([]);
  const [scheduleError, setScheduleError] = useState(false);
  useEffect(() => {
    if (!schedule) return;
    const done = schedule.done.filter((a) => !requiresNetwork(a.type)).map(getPracticeHref);
    const pending = schedule.pending.filter((a) => !requiresNetwork(a.type)).map(getQuestHref);
    // Every lesson is offered for practice on the first page when offline, so warm those pages too.
    const rest = schedule.visible
      .filter((a) => a.type !== 'repetition' && !requiresNetwork(a.type))
      .map(getPracticeHref);
    void warmOfflinePractice(['/', ...done, ...pending, ...rest]);
    void warmSoloAssets();
  }, [schedule]);
  const [classProgress, setClassProgress] = useState<ClassAssignmentProgressResponse | null>(null);
  const [classBoard, setClassBoard] = useState<ClassLeaderboardResponse | null>(null);
  const [draftIds, setDraftIds] = useState<Set<string>>(() => new Set());
  const [request, setRequest] = useState(0);
  const [gateNotice, setGateNotice] = useState<string | null>(null);
  const [auraTone, setAuraTone] = useState<'gold' | 'rose' | 'sky'>('gold');
  useEffect(() => {
    const saved = localStorage.getItem('lobby-aura');
    if (saved === 'gold' || saved === 'rose' || saved === 'sky') setAuraTone(saved);
  }, []);
  const chooseAura = (tone: 'gold' | 'rose' | 'sky') => {
    setAuraTone(tone);
    localStorage.setItem('lobby-aura', tone);
  };

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    const { signal } = controller;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const init = async () => {
      let user = getCurrentUser();
      // An offline-only guest is not a real session: back online it is re-checked (and dropped) here.
      if (user?.role !== 'student' || isOfflineGuest(user)) {
        let fetched;
        try {
          fetched = await fetchSessionUser();
        } catch (error) {
          // No network and no signed-in student: practice the lessons already on this device, no student pick.
          const unreachable = isNetworkFailure(error) || isServerWaking(error) || isOffline();
          // A server that is only waking up is not "no network": the guest has no submissions, so its board would list
          // every lesson as undone. Keep the loader until the server answers.
          const waking = isServerWaking(error) && !isOffline();
          const guest = unreachable && !waking ? await enterOfflineGuest() : null;
          if (!mounted) return;
          if (!guest) {
            // Server still starting (or briefly unreachable) while the device is online: keep the loader up and
            // quietly try again instead of showing an error page.
            if (unreachable && !isOffline()) {
              retryTimer = setTimeout(() => {
                if (mounted) setRequest((attempt) => attempt + 1);
              }, 3000);
              return;
            }
            setAuthState('error');
            return;
          }
          fetched = guest;
        }
        if (!mounted) return;
        user = fetched;
      }
      if (user?.role !== 'student') {
        setAuthState('needs_student');
        return;
      }

      const studentName = user.displayName || user.username;
      const sid = user.studentId || user.id;
      setName(studentName);
      const cachedAssignments = getAssignments();
      if (cachedAssignments.length) {
        setSchedule(readLobbySchedule(studentName, sid));
        setStudentNames(getStudentNames());
      }
      setDraftIds(new Set(listDraftAssignmentIds(studentName)));
      if (!isOfflineGuest(user) && getActiveOnboardingStudentId() === null && sid) {
        hydrateOnboardingFromLocal(sid);
      }
      setAuthState('ready');

      void hydrateFromBackend().then((loaded) => {
        if (signal.aborted || !mounted) return;
        setScheduleError(!loaded);
        if (loaded) {
          setSchedule(readLobbySchedule(studentName, sid));
          setStudentNames(getStudentNames());
        }
      });

      fetchClassAssignmentProgress()
        .then((res) => {
          if (!signal.aborted && mounted) setClassProgress(res);
        })
        .catch(() => {
          if (!signal.aborted && mounted) setClassProgress(null);
        });

      fetchClassLeaderboard()
        .then((res) => {
          if (!signal.aborted && mounted) setClassBoard(res);
        })
        .catch(() => {
          if (!signal.aborted && mounted) setClassBoard(null);
        });
    };

    void init();
    return () => {
      mounted = false;
      if (retryTimer) clearTimeout(retryTimer);
      controller.abort();
    };
  }, [request]);

  // Fresh data can land after the board was read (coming back right after an SR review, whose refresh is still on its
  // way): read the board again, or the finished review stays on it.
  useEffect(() => {
    if (!name) return;
    const refreshSchedule = () => {
      const user = getCurrentUser();
      if (user?.role !== 'student') return;
      setSchedule(readLobbySchedule(name, user.studentId || user.id));
      setStudentNames(getStudentNames());
    };
    window.addEventListener(DATA_HYDRATED_EVENT, refreshSchedule);
    return () => window.removeEventListener(DATA_HYDRATED_EVENT, refreshSchedule);
  }, [name]);

  useEffect(() => {
    // Went offline (or logged out offline) on the student picker: skip it and offer practice instead.
    if (authState === 'needs_student' && !online) {
      setAuthState('checking');
      setRequest((attempt) => attempt + 1);
    }
  }, [authState, online]);

  useEffect(() => {
    if (!name) return;
    const refreshDrafts = () => setDraftIds(new Set(listDraftAssignmentIds(name)));
    refreshDrafts();
    window.addEventListener('focus', refreshDrafts);
    return () => window.removeEventListener('focus', refreshDrafts);
  }, [name]);

  useEffect(() => {
    return () => {
      if (walkRafRef.current) cancelAnimationFrame(walkRafRef.current);
    };
  }, []);

  // The lobby behind an open station panel must not scroll.
  useScrollLock(active !== null);
  useEffect(() => {
    const dialog = detailsRef.current;
    if (!dialog) return;
    if (active && !dialog.open) dialog.showModal();
    if (!active && dialog.open) dialog.close();
  }, [active]);

  const currentUser = getCurrentUser();
  const isOnlineStudent = Boolean(currentUser?.role === 'student' && !isOfflineGuest(currentUser) && online);
  const heroGateBlocked = isOnlineStudent && gachaEnabled() && isHeroGateBlocked(getHeroGate());

  const handleMissionStart = useCallback(
    (event: React.MouseEvent<HTMLElement>, href: string) => {
      if (!heroGateBlocked) return;
      event.preventDefault();
      setActive(null);
      setGateNotice('Bạn cần mở đủ 4/4 rương khởi đầu tại Túi Mê trước khi bắt đầu làm bài.');
      router.push(buildHeroGateRedirect(href));
    },
    [heroGateBlocked, router],
  );

  const handleStationClick = useCallback(
    (id: Station, element: HTMLButtonElement) => {
      if (heroGateBlocked && (id === 'missions' || id === 'quickstudy' || PAGES[id])) {
        setGateNotice('Bạn cần mở đủ 4/4 rương khởi đầu tại Túi Mê trước khi mở khu vực bài tập. Đang chuyển tới Túi Mê…');
        router.push(buildHeroGateRedirect(PAGES[id] ?? '/'));
        return;
      }

      if (active === id && !walkingTo) {
        setActive(null);
        return;
      }

      if (walkRafRef.current) {
        cancelAnimationFrame(walkRafRef.current);
        walkRafRef.current = 0;
      }

      setActive(null);
      setContentPage(0);

      const mapBounds = mapRef.current?.getBoundingClientRect();
      if (!mapBounds) return;
      const bounds = element.getBoundingClientRect();
      const target = {
        x: ((bounds.left + bounds.width / 2 - mapBounds.left) / mapBounds.width) * 100,
        y: Math.min(93, ((bounds.bottom + 28 - mapBounds.top) / mapBounds.height) * 100),
        facing: 'up' as SpriteDirection,
      };
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        setWalkerPos({ x: target.x, y: target.y });
        setWalkerDir(target.facing);
        setWalkerStep(0);
        setWalkingTo(null);
        const page = PAGES[id];
        if (page) {
          router.push(page);
          return;
        }
        setActive(id);
        return;
      }

      setWalkingTo(id);

      let lastTime = performance.now();
      let stepClock = 0;
      const speedPctPerSec = 52;

      const stepWalk = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        stepClock += dt * 1000;

        const cur = walkerPosRef.current;
        const dx = target.x - cur.x;
        const dy = target.y - cur.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 0.9) {
          setWalkerPos({ x: target.x, y: target.y });
          setWalkerDir(target.facing);
          setWalkerStep(0);
          setWalkingTo(null);
          const page = PAGES[id];
          if (page) router.push(page);
          else setActive(id);
          playStepSfx();
          walkRafRef.current = 0;
          return;
        }

        const moveDist = Math.min(dist, speedPctPerSec * dt);
        const nx = cur.x + (dx / dist) * moveDist;
        const ny = cur.y + (dy / dist) * moveDist;

        const dir: SpriteDirection =
          Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';

        setWalkerPos({ x: nx, y: ny });
        setWalkerDir(dir);
        setWalkerStep(Math.floor(stepClock / 110) % 4);
        walkRafRef.current = requestAnimationFrame(stepWalk);
      };

      walkRafRef.current = requestAnimationFrame(stepWalk);
    },
    [active, walkingTo, router, heroGateBlocked]
  );

  // Until the server (or the on-device copy of its last answer) has delivered the lobby data, show the ME loader
  // instead of an empty lobby.
  if (authState === 'checking' || (authState === 'ready' && !schedule && !scheduleError)) {
    return <ServerWakeLoader title="Đang mở Vũ trụ nhà Mê…" />;
  }

  if (authState === 'error') {
    return (
      <section className={`${styles.lobby} tower-paper ${styles.panel}`} role="alert">
        <h1 className="tower-heading">Chưa kết nối được máy chủ</h1>
        <p>{online ? 'Chưa xác minh được phiên học. Hãy thử kết nối lại.' : 'Thiết bị chưa có bài học nào để luyện offline. Hãy kết nối mạng một lần để tải bài.'}</p>
        <button type="button" className={styles.link} onClick={() => {
          setAuthState('checking');
          setRequest((attempt) => attempt + 1);
        }}>Kết nối lại</button>
      </section>
    );
  }

  if (authState === 'needs_student') {
    return (
      <StudentCharacterPicker
        onAuthenticated={(user) => {
          setName(user.displayName || user.username);
          setActive(null);
          setWalkingTo(null);
          setWalkerPos({ x: LOBBY_SPAWN.x, y: LOBBY_SPAWN.y });
          setWalkerDir(LOBBY_SPAWN.facing);
          setWalkerStep(0);
          setAuthState('ready');
          setRequest((r) => r + 1);
        }}
      />
    );
  }

  // Ranked by the work students hand in, the same board the ranking panel shows.
  const king = classBoard?.king ?? null;
  const me = classBoard?.currentPlayer;
  const honors = classBoard?.honors;
  const myHonors = myHonorTitles(honors);
  const bestHonor = myBestHonor(honors);
  // Perk: the aura around the walker follows the best place (gold, silver, bronze); champions pick its colour.
  const auraClass = bestHonor
    ? bestHonor.rank === 1
      ? styles[`aura_${auraTone}`]
      : bestHonor.rank === 2 ? styles.aura_silver : styles.aura_bronze
    : undefined;
  const honorChampions = (honors ?? []).filter((b) => b.top.length > 0).map((b) => ({ title: b.title, who: b.top[0] }));
  const orderedMissions = orderMissions(schedule?.pendingAll ?? [], draftIds);
  const heroMission = orderedMissions[0];
  // 3 per page so students see every pending mission.
  const pageMissions = orderedMissions.slice(contentPage * 3, contentPage * 3 + 3);
  const missionPageCount = Math.ceil(orderedMissions.length / 3);
  const quickLessons = (schedule?.visible ?? [])
    .filter((a) => a.type === 'vocabulary' && a.vocabCards?.length);
  const offlineLessons = (schedule?.visible ?? []).filter((a) => a.type !== 'repetition');
  const quickPageCount = Math.ceil(quickLessons.length / 3);
  const practiceList = (practiceTab === 'sr' ? schedule?.srPractice : schedule?.done) ?? [];
  const practicePageCount = Math.ceil(practiceList.length / 3);
  const fallbackTotalStudents = classProgress?.totalStudents ?? studentNames.length;

  const summary = {
    practice: schedule ? `${schedule.done.length} bài từ vựng · ${schedule.srPractice.length} bài SR` : 'Luyện lại bài đã xong',
    missions: schedule
      ? `${schedule.pendingAll.length} bài chưa làm${heroMission ? ` · ${heroMission.title}` : ''}`
      : 'Bài được giao',
    leaderboard: king
      ? `${king.studentName} dẫn đầu${me && me.submissionCount > 0 ? `, bạn hạng ${me.rank}` : ''}`
      : 'Kết quả học & bảng vàng',
    lessons: 'Các thể loại tự luyện, tài liệu & kho từ vựng',
    quickstudy: 'Chọn bài → Flashcard → Trắc nghiệm',
    town: 'Tập nghe và nói theo tình huống',
  };

  const stationCount: Record<Station, number> = {
    practice: 0,
    missions: schedule?.pendingAll.length ?? 0,
    leaderboard: 0,
    lessons: 0,
    quickstudy: 0,
    town: schedule ? Object.values(townLessons(schedule.visible, schedule.submittedIds)).flat().filter((l) => !l.done).length : 0,
  };

  const retry = (message: string) => (
    <p role="status" className={styles.actions}>
      {message}
      <button type="button" className={styles.link} onClick={() => setRequest((attempt) => attempt + 1)}>
        Tải lại
      </button>
    </p>
  );

  const pageControls = (count: number) => count > 1 && (
    <nav className={styles.pageControls} aria-label="Chuyển nội dung">
      <button type="button" onClick={() => setContentPage((page) => Math.max(0, page - 1))} disabled={contentPage === 0}>Trước</button>
      <span aria-live="polite">{contentPage + 1}/{count}</span>
      <button type="button" onClick={() => setContentPage((page) => Math.min(count - 1, page + 1))} disabled={contentPage >= count - 1}>Tiếp</button>
    </nav>
  );

  return (
    <div className={styles.lobby}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h1 className="tower-heading">Sảnh học tập {LANGUAGE.brand}</h1>
          <p className={styles.intro}>Chọn một khu trong sảnh để bắt đầu.</p>
          {king && (
            <p className={styles.kingLine}>
              <Crown size={14} aria-hidden="true" />
              <span>Dẫn đầu tuần này: <strong>{king.studentName}</strong> ({king.weeklyScore} điểm)</span>
            </p>
          )}
          {honorChampions.length > 0 && (
            <ul className={styles.honorStrip} aria-label="Quán quân từng bảng vinh danh">
              {honorChampions.map((c) => (
                <li key={c.title}>
                  <Crown size={12} aria-hidden="true" /> {c.title}: <strong>{c.who.studentName}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={styles.tools}>
          {gachaEnabled() && <CoinTips coins={wallet.coins} className={styles.coinPill} />}
          <PlayStyleToggle className={styles.hudButton} />
          {gachaEnabled() && <ChestGuideDialog context="lobby" />}
          {gachaEnabled() && <GachaFeedToast currentStudentName={(getCurrentUser()?.displayName ?? getCurrentUser()?.username ?? "")} />}
          {gachaEnabled() && (
            <Link href={heroGateBlocked ? buildHeroGateRedirect('/') : '/student/tui-me'} data-tour="tools-bag" className={styles.bagButton}>
              <PixelChest kind="WAIFU" className={styles.bagChest} />
              Túi Mê
              {wallet.freeKhamPha + wallet.freeThuong > 0 && <span className={styles.bagBadge}>{wallet.freeKhamPha + wallet.freeThuong} miễn phí</span>}
            </Link>
          )}
          {isOnlineStudent && (
            <Link href="/student/pvp" className={styles.bagButton}>
              <Swords size={16} aria-hidden="true" />
              Đấu PvP
            </Link>
          )}
          <HelpButton defaultTopic="lobby" variant="tower" dataTour="help-button" compact className={styles.cornerTool} />
          {!isOffline() || !isOfflineGuest(getCurrentUser()) ? <button
            type="button"
            className={`${styles.hudButton} ${styles.cornerTool}`}
            aria-label="Đổi học viên"
            onClick={() => {
              if (walkRafRef.current) {
                cancelAnimationFrame(walkRafRef.current);
                walkRafRef.current = 0;
              }
              logoutUser();
              setName('');
              setSchedule(undefined);
              setActive(null);
              setWalkingTo(null);
              setAuthState('needs_student');
            }}
          >
            <LogOut size={16} aria-hidden="true" /> <span className={styles.toolText}>Đổi học viên</span>
          </button> : null}
        </div>
      </header>

      {heroGateBlocked && (
        <section
          role="status"
          aria-live="polite"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[13px] border border-[#c99754] bg-[#f8f1e5] px-4 py-3 text-[#30283a]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <PackageOpen className="h-5 w-5 shrink-0 text-[#754925]" aria-hidden="true" />
            <p className="text-sm font-semibold">
              {gateNotice ?? 'Bạn cần mở đủ 4/4 rương khởi đầu tại Túi Mê trước khi vào làm bài.'}
            </p>
          </div>
          <Link href={buildHeroGateRedirect('/')} className="tower-cta inline-flex min-h-[44px] items-center rounded-md border px-4 text-sm font-bold">
            Mở rương khởi đầu ngay
          </Link>
        </section>
      )}

      {!online && (
        <section className={`tower-paper ${styles.offlinePractice}`} aria-labelledby="offline-practice-title">
          <h2 id="offline-practice-title" className="tower-heading">Luyện tập offline</h2>
          <p>Không có mạng. Chọn một bài đã có trong hệ thống để luyện, kết quả sẽ không được lưu.</p>
          {!schedule ? (
            <p role="status">Đang tải danh sách bài…</p>
          ) : offlineLessons.length === 0 ? (
            <p>Thiết bị chưa có bài nào. Hãy kết nối mạng một lần để tải bài.</p>
          ) : (
            <ul className={styles.offlineList}>
              {offlineLessons.map((a) => (
                <li key={a.id}>
                  {requiresNetwork(a.type) ? (
                    <span className={styles.link} aria-disabled="true" style={{ opacity: 0.6, cursor: 'not-allowed' }}>
                      {a.title} · {NEEDS_NETWORK_LABEL}
                    </span>
                  ) : (
                    <Link href={getPracticeHref(a)} className={`${styles.link} tower-cta`}>
                      <Dumbbell size={16} aria-hidden="true" /> {a.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* An empty shop list means the wallet has not arrived yet: show nothing rather than a false 0. */}
      {gachaEnabled() && isOnlineStudent && wallet.shop.length > 0 && <DailyGoalBar goal={wallet.goal} />}

      {online && heroMission && !heroGateBlocked && !isOfflineGuest(currentUser) && (
        <div className={styles.nowCard}>
          <NextMissionHeroCard
            kicker="Làm ngay"
            assignment={heroMission}
            hasDraft={draftIds.has(heroMission.id)}
            classProgress={classProgress?.progressByAssignment[heroMission.id]}
            totalStudents={fallbackTotalStudents}
            onStart={handleMissionStart}
          />
        </div>
      )}

      <div className={styles.map} ref={mapRef} aria-label="Bản đồ sảnh học tập">
        <div className={styles.room} aria-hidden="true">
          <div className={styles.wall} />
          <div className={styles.rug} />
          <div className={styles.door} />
          {stationIds.map((id) => {
            return (
              <div key={id} className={`${styles.prop} ${styles[id]}`}>
                <StationArt id={id} className={styles.propArt} />
                {id === 'leaderboard' && king && (
                  <span className={styles.propKing}>
                    <Crown className={styles.crown} size={20} />
                    <PixelCharacter studentName={king.studentName} scale={2} />
                  </span>
                )}
              </div>
            );
          })}

          <div
            className={`${styles.avatar} ${auraClass ?? ''}`}
            style={{
              left: `${walkerPos.x.toFixed(2)}%`,
              top: `${walkerPos.y.toFixed(2)}%`,
            }}
          >
            <PixelCharacter
              studentName={name}
              direction={walkerDir}
              step={walkerStep}
              scale={3}
            />
            {name && (
              <span>
                {myHonors.length > 0 && <Crown size={12} aria-label={`Vinh danh: ${myHonors.join(', ')}`} className={styles.walkerCrown} />}
                {name}
              </span>
            )}
            {bestHonor && (
              <span className={styles.walkerTitle}>
                {bestHonor.rank === 1 ? 'Quán quân' : `Hạng ${bestHonor.rank}`} {bestHonor.boardTitle}
              </span>
            )}
          </div>
        </div>

        <div className={styles.stations}>
          {stationIds.map((id) => {
            const { icon: Icon, label } = stations[id];
            const isMovingHere = walkingTo === id;
            const tourId =
              id === 'missions'
                ? 'station-missions'
                : id === 'quickstudy'
                  ? 'station-quickstudy'
                  : id === 'lessons'
                    ? 'station-lessons'
                    : undefined;
            return (
              <button
                key={id}
                type="button"
                data-tour={tourId}
                className={`${styles.station} ${styles[id]}`}
                aria-expanded={PAGES[id] ? undefined : active === id}
                aria-controls={PAGES[id] ? undefined : 'lobby-details'}
                data-moving={isMovingHere}
                onClick={(event) => handleStationClick(id, event.currentTarget)}
              >
                <span className={styles.stationLabel}>
                  <Icon size={17} aria-hidden="true" />
                  {label}
                  {stationCount[id] > 0 && <span className={styles.stationCount} aria-label={`${stationCount[id]} bài`}>{stationCount[id]}</span>}
                </span>
                <span className={styles.summary}>
                  {isMovingHere ? 'Đang chạy tới...' : summary[id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>


      <dialog
        ref={detailsRef}
        id="lobby-details"
        className={`${active === 'leaderboard' ? styles.nightPanel : 'tower-paper'} ${styles.panel}`}
        aria-labelledby="lobby-detail-title"
        onClose={() => setActive(null)}
      >
        <div className={styles.panelHeader}>
          <h2 id="lobby-detail-title" className="tower-heading">
            {active && stations[active].label}
          </h2>
          <button type="button" className={styles.closeButton} aria-label="Đóng nội dung" onClick={() => detailsRef.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {active === 'missions' && (
          <div className={styles.missionBoard}>
            {scheduleError ? (
              retry('Không tải được danh sách bài.')
            ) : !schedule ? (
              <p role="status">Đang tải nhiệm vụ…</p>
            ) : (
              <>
                {isOfflineGuest(getCurrentUser()) ? (
                  <p role="status">Đang offline nên chưa biết bạn đã làm bài nào. Chọn bài trong mục Luyện tập offline để luyện trước.</p>
                ) : !heroMission ? (
                  <div className={styles.missionCongrats} role="status">
                    <p className={styles.missionCongratsTitle}>
                      <CheckCircle2 size={18} aria-hidden="true" />
                      Chúc mừng! Bạn đã hoàn thành toàn bộ nhiệm vụ hiện có.
                    </p>
                    <p>Luyện lại bài đã xong ở khu Luyện tập hoặc ôn từ tại khu Học nhanh.</p>
                  </div>
                ) : pageMissions.map((m) =>
                  m.id === heroMission.id ? (
                    <NextMissionHeroCard
                      key={m.id}
                      assignment={m}
                      hasDraft={draftIds.has(m.id)}
                      classProgress={classProgress?.progressByAssignment[m.id]}
                      totalStudents={fallbackTotalStudents}
                      onStart={handleMissionStart}
                    />
                  ) : (
                    <MissionCard
                      key={m.id}
                      assignment={m}
                      hasSubmission={false}
                      hasDraft={draftIds.has(m.id)}
                      score={null}
                      classProgress={classProgress?.progressByAssignment[m.id]}
                      totalStudents={fallbackTotalStudents}
                      onStart={handleMissionStart}
                    />
                  )
                )}
                {pageControls(missionPageCount)}
              </>
            )}
          </div>
        )}

        {active === 'practice' && (
          <div className={styles.missionBoard}>
            {scheduleError ? (
              retry('Không tải được danh sách bài.')
            ) : !schedule ? (
              <p role="status">Đang tải bài đã xong…</p>
            ) : (
              <>
                <div className={styles.practiceTabs} role="group" aria-label="Loại bài luyện tập">
                  {([['vocab', 'Từ vựng', schedule.done.length], ['sr', 'SR', schedule.srPractice.length]] as const).map(([tab, label, count]) => (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={practiceTab === tab}
                      onClick={() => {
                        setPracticeTab(tab);
                        setContentPage(0);
                      }}
                    >
                      {label} ({count})
                    </button>
                  ))}
                </div>
                {practiceList.length === 0 && (
                  <p>{practiceTab === 'sr'
                    ? 'Chưa có bài SR để luyện. Bài SR đến hạn hoặc đã làm sẽ hiện ở đây.'
                    : 'Chưa có bài nào hoàn thành. Làm xong một nhiệm vụ để luyện lại ở đây.'}</p>
                )}
                {practiceList.slice(contentPage * 3, contentPage * 3 + 3).map((a) => {
                  // The due personal review is the real review, not a replay of a handed-in deck.
                  const dueReview = a.id.startsWith(PERSONAL_SR_PREFIX);
                  return (
                    <MissionCard
                      key={a.id}
                      assignment={a}
                      hasSubmission={!dueReview}
                      hasDraft={false}
                      score={schedule.bestScoreById[a.id] ?? null}
                      classProgress={classProgress?.progressByAssignment[a.id]}
                      totalStudents={fallbackTotalStudents}
                      practice={!dueReview}
                      onStart={handleMissionStart}
                    />
                  );
                })}
                {pageControls(practicePageCount)}
              </>
            )}
          </div>
        )}

        {active === 'leaderboard' && (
          <ClassRanking
            weekBoard={classBoard}
            onGoMissions={() => {
              setContentPage(0);
              setActive('missions');
            }}
            auraPicker={bestHonor?.rank === 1 && (
              <div className={styles.auraPicker} role="group" aria-label="Màu hào quang quán quân">
                <span>Quà quán quân: chọn màu hào quang ở sảnh</span>
                {([['gold', 'Vàng'], ['rose', 'Hồng'], ['sky', 'Xanh']] as const).map(([tone, label]) => (
                  <button
                    key={tone}
                    type="button"
                    aria-pressed={auraTone === tone}
                    className={`${styles.auraSwatch} ${styles[`swatch_${tone}`]}`}
                    onClick={() => chooseAura(tone)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          />
        )}

        {active === 'quickstudy' && (
          <div className={styles.missionBoard}>
            {scheduleError ? (
              retry('Không tải được danh sách bài.')
            ) : !schedule ? (
              <p role="status">Đang tải bài học…</p>
            ) : quickLessons.length === 0 ? (
              <p>Chưa có bài từ vựng nào để học.</p>
            ) : (
              <>
                <p className="text-xs font-semibold text-[#655b67]">Chọn bài → học Flashcard → làm Trắc nghiệm</p>
                {quickLessons.slice(contentPage * 3, contentPage * 3 + 3).map((a) => (
                  <Link key={a.id} href={`/student/lessons/${a.id}`} className={`${styles.link} tower-cta`}>
                    <Zap size={16} aria-hidden="true" /> {a.title}
                  </Link>
                ))}
                {pageControls(quickPageCount)}
              </>
            )}
          </div>
        )}

      </dialog>

      <LobbyTour
        ready={authState === 'ready' && Boolean(schedule)}
        heroGateBlocked={heroGateBlocked}
      />
    </div>
  );
}
