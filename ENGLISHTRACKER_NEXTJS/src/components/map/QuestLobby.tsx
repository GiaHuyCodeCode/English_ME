'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Crown, FolderOpen, LogOut, Map, Pin, ScrollText, Swords, Trophy, ChartNoAxesCombined } from 'lucide-react';
import { StudentCharacterPicker } from '@/components/auth/StudentCharacterPicker';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { PlayerScoreRadar } from '@/components/ui/PlayerScoreRadar';
import { MissionCard } from './MissionCard';
import { NextMissionHeroCard } from './NextMissionHeroCard';
import { formatOpponentName } from '@/components/exercises/vocabulary-blocks/opponent-display';
import { formatDurationCompact } from '@/lib/copy';
import { listDraftAssignmentIds } from '@/lib/draft-store';
import { playStepSfx } from '@/lib/game-sfx';
import {
  fetchClassAssignmentProgress,
  fetchSessionUser,
  getAssignments,
  getCurrentUser,
  getStudentNames,
  getStudentVocabProgress,
  getSubmissions,
  getVocabularyCards,
  hydrateFromBackend,
  logoutUser,
  type Assignment,
  type ClassAssignmentProgressResponse,
  type Submission,
} from '@/lib/local-store';
import type { SpriteDirection } from '@/lib/pixel-sprites';
import { getQuestHref, isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { formatDDMMYYYY, parseCustomDate, toLocalDateString } from '@/lib/utils';
import {
  getVocabularyLeaderboard,
  getVocabularyRacePreview,
  type VocabularyLeaderboard,
  type VocabularyRacePreview,
  type VocabularyReviewMode,
} from '@/lib/vocab-review';
import styles from './QuestLobby.module.css';

const stations = {
  information: { label: 'Bảng thông tin', icon: Pin },
  missions: { label: 'Bảng nhiệm vụ', icon: ScrollText },
  leaderboard: { label: 'Tiến độ & xếp hạng', icon: Trophy },
  lessons: { label: 'Thư viện bài học', icon: FolderOpen },
  vocabulary: { label: 'Đấu & ôn từ vựng', icon: Swords },
} as const;

type Station = keyof typeof stations;
const stationIds = Object.keys(stations) as Station[];

const quickDoors = [
  { href: '/student/lessons', label: 'Thư mục bài học', hint: 'Bài giảng & tài liệu', icon: FolderOpen, object: 'bookshelf' },
  { href: '/student/assignments', label: 'Bài được giao', hint: 'Vào bài ngay', icon: ScrollText, object: 'scroll' },
  { href: '/student', label: 'Tháp luyện tập', hint: 'Chọn ải & tự luyện', icon: Map, object: 'tower' },
  { href: '/student/vocabulary', label: 'Luyện từ vựng', hint: 'Chiến đấu & ôn tập', icon: Swords, object: 'portal' },
  { href: '/student/library', label: 'Kho từ vựng', hint: 'Xem tất cả thẻ từ', icon: BookOpen, object: 'book' },
  { href: '/student/tracking', label: 'Tiến độ của tôi', hint: 'Xem kết quả học', icon: ChartNoAxesCombined, object: 'crystal' },
] as const;

const LOBBY_SPAWN = { x: 50, y: 92, facing: 'up' as SpriteDirection };

function readLobbySchedule(studentName: string, studentId?: string) {
  const now = new Date();
  const today = toLocalDateString(now);
  const visible = getAssignments()
    .filter(isAssignmentVisibleToStudent)
    .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime());
  const normName = studentName.trim().toLowerCase();
  const submitted = new Set<string>();
  const bestScoreById: Record<string, number> = {};
  getSubmissions().forEach((submission) => {
    const matchesStudent =
      submission.studentId && studentId
        ? submission.studentId === studentId
        : (submission.studentName || '').trim().toLowerCase() === normName;
    if (!matchesStudent) return;
    if (
      submission.assignmentType === 'repetition' &&
      !submission.isTeacherSynced &&
      Number(submission.durationMs || 0) === 0
    ) {
      return;
    }
    submitted.add(submission.assignmentId);
    const sc = Number(submission.score);
    if (Number.isFinite(sc)) {
      const prev = bestScoreById[submission.assignmentId];
      if (prev === undefined || sc > prev) bestScoreById[submission.assignmentId] = Math.round(sc);
    }
  });
  const future = new Set(
    getStudentVocabProgress(studentName)
      .filter((progress) => parseCustomDate(progress.nextReviewDate) > now)
      .map((progress) => progress.wordId)
  );
  return {
    visible,
    submittedIds: submitted,
    bestScoreById,
    pending: visible.filter((a) => a.type !== 'repetition' && !submitted.has(a.id)),
    pendingAll: visible.filter((a) => !submitted.has(a.id)),
    done: visible.filter((a) => submitted.has(a.id)),
    today: visible.filter((a) => a.createdAt && toLocalDateString(a.createdAt) === today),
    due: getVocabularyCards().filter((card) => !future.has(card.id)).length,
  };
}

function raceHref(mode: VocabularyReviewMode = 'dictation', opponentId?: string) {
  const params = new URLSearchParams({ race: '1', mode });
  if (opponentId) params.set('opponentId', opponentId);
  return `/student/vocabulary?${params}`;
}

export function QuestLobby() {
  const [authState, setAuthState] = useState<'checking' | 'needs_student' | 'ready' | 'error'>('checking');
  const [active, setActive] = useState<Station | null>('missions');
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
  const detailsRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState<string>();
  const [schedule, setSchedule] = useState<ReturnType<typeof readLobbySchedule>>();
  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
  const [studentNames, setStudentNames] = useState<string[]>([]);
  const [scheduleError, setScheduleError] = useState(false);
  const [classProgress, setClassProgress] = useState<ClassAssignmentProgressResponse | null>(null);
  const [missionFilter, setMissionFilter] = useState<'pending' | 'done' | 'all'>('pending');
  const [draftIds, setDraftIds] = useState<Set<string>>(() => new Set());
  const [board, setBoard] = useState<VocabularyLeaderboard>();
  const [boardError, setBoardError] = useState(false);
  const [race, setRace] = useState<VocabularyRacePreview>();
  const [raceError, setRaceError] = useState(false);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    const { signal } = controller;

    const init = async () => {
      let user = getCurrentUser();
      if (user?.role !== 'student') {
        let fetched;
        try {
          fetched = await fetchSessionUser();
        } catch {
          if (mounted) setAuthState('error');
          return;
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
      setStudentId(sid);
      setDraftIds(new Set(listDraftAssignmentIds(studentName)));
      setAuthState('ready');

      void hydrateFromBackend().then((loaded) => {
        if (signal.aborted || !mounted) return;
        setScheduleError(!loaded);
        if (loaded) {
          setSchedule(readLobbySchedule(studentName, sid));
          setAllAssignments(getAssignments());
          setAllSubmissions(getSubmissions());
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

      getVocabularyLeaderboard(signal)
        .then((result) => {
          if (!signal.aborted && mounted) {
            setBoard(result);
            setBoardError(false);
          }
        })
        .catch(() => {
          if (!signal.aborted && mounted) setBoardError(true);
        });

      getVocabularyRacePreview('dictation', undefined, signal)
        .then((result) => {
          if (!signal.aborted && mounted) {
            setRace(result);
            setRaceError(false);
          }
        })
        .catch(() => {
          if (!signal.aborted && mounted) setRaceError(true);
        });
    };

    void init();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [request]);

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

  const handleStationClick = useCallback(
    (id: Station, element: HTMLButtonElement) => {
      if (active === id && !walkingTo) {
        setActive(null);
        return;
      }

      if (walkRafRef.current) {
        cancelAnimationFrame(walkRafRef.current);
        walkRafRef.current = 0;
      }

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
        setActive(id);
        return;
      }

      // The board opens immediately; walking never blocks a learning action.
      setActive(id);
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
          setActive(id);
          playStepSfx();
          walkRafRef.current = 0;
          requestAnimationFrame(() => {
            if (typeof window !== 'undefined' && window.innerWidth < 768) {
              detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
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
    [active, walkingTo]
  );

  if (authState === 'checking') {
    return null;
  }

  if (authState === 'error') {
    return (
      <section className={`${styles.lobby} tower-paper ${styles.panel}`} role="alert">
        <h1 className="tower-heading">Chưa kết nối được máy chủ</h1>
        <p>Chưa xác minh được phiên học. Hãy thử kết nối lại.</p>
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
          setStudentId(user.studentId || user.id);
          setActive('missions');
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

  const myIndex = board?.entries.findIndex((entry) => entry.studentId === studentId) ?? -1;
  const myEntry = board?.entries[myIndex];
  const king = board?.entries[0];
  const above = myIndex === 0 ? undefined : board?.entries.at(myIndex === -1 ? -1 : myIndex - 1);
  const challenge = board?.challenge;
  const pendingMissions = schedule?.pendingAll ?? [];
  const heroMission =
    pendingMissions.find((a) => draftIds.has(a.id)) ?? pendingMissions[0];
  const displayedMissions = !schedule
    ? []
    : missionFilter === 'pending'
      ? schedule.pendingAll
      : missionFilter === 'done'
        ? schedule.done
        : schedule.visible;
  const fallbackTotalStudents = classProgress?.totalStudents ?? studentNames.length;
  const raceOpponent = race?.opponents[0];
  const raceLabel = raceOpponent ? 'Vào đấu' : 'Lập thành tích đầu tiên';

  const summary = {
    information: schedule ? `${schedule.today.length} bài trong lịch hôm nay` : 'Lịch hôm nay',
    missions: schedule
      ? `${schedule.pendingAll.length} bài chưa làm${heroMission ? ` · ${heroMission.title}` : ''}`
      : 'Bài được giao',
    leaderboard: king
      ? `${king.name} · ${king.score}đ${myEntry ? ` · Hạng ${myEntry.rank}` : ''}`
      : 'Kết quả học & bảng vàng',
    lessons: 'Bài giảng, tài liệu & tự luyện',
    vocabulary: schedule ? `${schedule.due} từ đến hạn · Kho từ & đấu luyện` : 'Kho từ, ôn tập & thách đấu',
  };

  const retry = (message: string) => (
    <p role="status" className={styles.actions}>
      {message}
      <button type="button" className={styles.link} onClick={() => setRequest((attempt) => attempt + 1)}>
        Tải lại
      </button>
    </p>
  );

  return (
    <div className={styles.lobby}>
      <header className={styles.header}>
        <div>
          <h1 className="tower-heading">Sảnh học tập ME English</h1>
          <p className={styles.intro}>Chọn một bảng trên bản đồ để bắt đầu.</p>
          {king && (
            <p className="text-xs font-semibold text-[#f1c583] flex items-center gap-1.5 mt-0.5">
              <Crown size={14} aria-hidden="true" />
              King tuần này: <strong>{king.name}</strong> ({king.score} điểm)
            </p>
          )}
        </div>
        <button
          type="button"
          className="tower-back inline-flex cursor-pointer"
          onClick={() => {
            if (walkRafRef.current) {
              cancelAnimationFrame(walkRafRef.current);
              walkRafRef.current = 0;
            }
            logoutUser();
            setName('');
            setStudentId(undefined);
            setActive(null);
            setWalkingTo(null);
            setAuthState('needs_student');
          }}
        >
          <LogOut size={16} aria-hidden="true" /> Đổi học viên
        </button>
      </header>

      <div className={styles.map} ref={mapRef} aria-label="Bản đồ sảnh học tập">
        <div className={styles.room} aria-hidden="true">
          <div className={styles.wall} />
          <div className={styles.rug} />
          <div className={styles.door} />
          {stationIds.map((id) => {
            const Icon = stations[id].icon;
            return (
              <div key={id} className={`${styles.prop} ${styles[id]}`}>
                {id === 'leaderboard' && king ? (
                  <>
                    <Crown className={styles.crown} size={22} />
                    <PixelCharacter studentName={king.name} scale={2} />
                  </>
                ) : (
                  <Icon className={styles.propIcon} />
                )}
              </div>
            );
          })}

          <div
            className={styles.avatar}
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
            {name && <span>{name}</span>}
          </div>
        </div>

        <div className={styles.stations}>
          {stationIds.map((id) => {
            const { icon: Icon, label } = stations[id];
            const isMovingHere = walkingTo === id;
            return (
              <button
                key={id}
                type="button"
                className={`${styles.station} ${styles[id]}`}
                aria-expanded={active === id}
                aria-controls="lobby-details"
                onClick={(event) => handleStationClick(id, event.currentTarget)}
              >
                <span className={styles.stationLabel}>
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </span>
                <span className={styles.summary}>
                  {isMovingHere ? 'Đang chạy tới...' : summary[id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <nav className={styles.quickDoors} aria-label="Vào nhanh các khu học tập">
        {quickDoors.map(({ href, label, hint, icon: Icon, object }) => (
          <Link key={href} href={href} className={styles.quickDoor}>
            <span className={`${styles.quickObject} ${styles[object]}`} aria-hidden="true"><Icon size={30} strokeWidth={2.4} /></span>
            <strong>{label}</strong>
            <small>{hint}</small>
          </Link>
        ))}
        {heroMission && (
          <Link href={getQuestHref(heroMission)} className={`${styles.quickDoor} ${styles.nextQuest}`}>
            <span className={`${styles.quickObject} ${styles.quest}`} aria-hidden="true"><ArrowRight size={30} strokeWidth={2.6} /></span>
            <strong>Tiếp tục bài</strong>
            <small>{heroMission.title}</small>
          </Link>
        )}
      </nav>

      <section
        ref={detailsRef}
        id="lobby-details"
        className={`tower-paper ${styles.panel}`}
        hidden={!active}
        aria-labelledby="lobby-detail-title"
      >
        <h2 id="lobby-detail-title" className="tower-heading">
          {active && stations[active].label}
        </h2>

        {active === 'missions' && (
          <div className={styles.missionBoard}>
            {scheduleError ? (
              retry('Không tải được danh sách bài.')
            ) : !schedule ? (
              <p role="status">Đang tải nhiệm vụ…</p>
            ) : (
              <>
                {heroMission && (
                  <NextMissionHeroCard
                    assignment={heroMission}
                    hasDraft={draftIds.has(heroMission.id)}
                    classProgress={classProgress?.progressByAssignment[heroMission.id]}
                    totalStudents={fallbackTotalStudents}
                  />
                )}

                <div className={styles.missionFilters} role="group" aria-label="Lọc nhiệm vụ">
                  {([
                    ['pending', `Chưa xong (${schedule.pendingAll.length})`],
                    ['done', `Đã xong (${schedule.done.length})`],
                    ['all', `Tất cả (${schedule.visible.length})`],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={styles.missionFilterBtn}
                      aria-pressed={missionFilter === key}
                      onClick={() => setMissionFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {displayedMissions.length === 0 ? (
                  missionFilter === 'pending' ? (
                    <div className={styles.missionCongrats} role="status">
                      <p className={styles.missionCongratsTitle}>
                        <CheckCircle2 size={18} aria-hidden="true" />
                        Chúc mừng! Bạn đã hoàn thành toàn bộ nhiệm vụ hiện có.
                      </p>
                      <p>Mở lại bài đã xong, tự luyện trong Thư viện bài học hoặc ôn từ ở bảng Đấu &amp; ôn từ vựng.</p>
                    </div>
                  ) : (
                    <p>Chưa có bài tập nào trong mục này.</p>
                  )
                ) : (
                  <div className={styles.missionGrid}>
                    {displayedMissions.map((a) => (
                      <MissionCard
                        key={a.id}
                        assignment={a}
                        hasSubmission={schedule.submittedIds.has(a.id)}
                        hasDraft={draftIds.has(a.id)}
                        score={schedule.bestScoreById[a.id] ?? null}
                        classProgress={classProgress?.progressByAssignment[a.id]}
                        totalStudents={fallbackTotalStudents}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <div className={styles.actions}>
              <Link href="/student/assignments" className={styles.link}>
                Tất cả bài được giao
              </Link>
            </div>
          </div>
        )}

        {active === 'information' && (
          <>
            <h3 className={styles.subheading}>Lịch hôm nay</h3>
            {scheduleError ? (
              retry('Không tải được lịch ôn.')
            ) : !schedule ? (
              <p role="status">Đang tải lịch…</p>
            ) : (
              <>
                {schedule.today.length > 0 ? (
                  <ul className={styles.list}>
                    {schedule.today.map((a) => (
                      <li key={a.id}>
                        <Link href={getQuestHref(a)}>{a.title}</Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Hôm nay chưa có bài mới trong lịch lớp.</p>
                )}
                <p>{schedule.due} từ đến hạn ôn.</p>
              </>
            )}
            <div className={styles.actions}>
              <Link href="/student/vocabulary" className={`${styles.link} tower-cta`}>
                <BookOpen size={16} aria-hidden="true" /> Ôn từ đến hạn
              </Link>
            </div>
          </>
        )}

        {active === 'lessons' && (
          <>
            <p>Bài giảng, tài liệu ngữ pháp, nghe nói và các bài tự luyện nằm cùng một nơi.</p>
            <div className={styles.actions}>
              <Link href="/student/lessons" className={`${styles.link} tower-cta`}>
                <FolderOpen size={16} aria-hidden="true" /> Mở thư viện bài học
              </Link>
            </div>
          </>
        )}

        {active === 'leaderboard' && (
          <div className={styles.actions}>
            <Link href="/student/tracking" className={styles.link}>Nhật ký học của tôi</Link>
          </div>
        )}

        {active === 'leaderboard' &&
          (boardError ? (
            retry('Không tải được Bảng Vàng.')
          ) : !board ? (
            <p role="status">Đang tải Bảng Vàng &amp; Radar…</p>
          ) : (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#655b67]">
                Tuần bắt đầu ngày {formatDDMMYYYY(board.weekStart)}
              </p>

              <PlayerScoreRadar
                leaderboard={board}
                submissions={allSubmissions}
                assignments={allAssignments}
                studentNames={studentNames}
                currentStudentName={name}
                currentStudentId={studentId}
                raceMode={race?.mode ?? 'dictation'}
                tone="parchment"
              />

              {king ? (
                <>
                  {challenge ? (
                    <div className={styles.challenge}>
                      <p>
                        Cần thêm <strong>{challenge.pointsNeeded} điểm</strong> để vượt {challenge.name}.
                      </p>
                      <Link href={raceHref(challenge.mode, challenge.studentId)} className={`${styles.link} tower-cta`}>
                        Thách đấu {challenge.name} · {challenge.title}
                      </Link>
                    </div>
                  ) : (
                    above &&
                    race?.deckVersion && (
                      <div className={styles.actions}>
                        <Link href={raceHref(race.mode, above.studentId)} className={`${styles.link} tower-cta`}>
                          Thách đấu {above.name} · {race.title}
                        </Link>
                      </div>
                    )
                  )}
                  <ol className={styles.ranks} aria-label="Xếp hạng tuần">
                    {board.entries.map((entry) => (
                      <li
                        key={entry.studentId}
                        className={entry.studentId === studentId ? styles.ownRank : undefined}
                      >
                        <span className={styles.rankNumber}>#{entry.rank}</span>
                        <PixelCharacter studentName={entry.name} scale={1.5} />
                        <span>
                          {entry.name}
                          {entry.rank === 1 && <Crown size={14} aria-label="Dẫn đầu" className="inline ml-1" />}
                          {entry.studentId === studentId && ' (bạn)'}
                        </span>
                        <strong>{entry.score} điểm</strong>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <>
                  <p>Tuần này chưa có thành tích xếp hạng.</p>
                  {race?.deckVersion && (
                    <div className={styles.actions}>
                      <Link href={raceHref(race.mode)} className={`${styles.link} tower-cta`}>
                        Lập thành tích đầu tiên
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}

        {active === 'vocabulary' && (
          <div className={styles.actions}>
            <Link href="/student/vocabulary" className={`${styles.link} tower-cta`}>
              <BookOpen size={16} aria-hidden="true" /> Ôn từ đến hạn
            </Link>
            <Link href="/student/library" className={styles.link}>Mở kho từ vựng</Link>
          </div>
        )}

        {active === 'vocabulary' &&
          (raceError ? (
            retry('Không tải được bộ đua.')
          ) : !race ? (
            <p role="status">Đang tải bộ đua…</p>
          ) : !race.deckVersion ? (
            <>
              <p>Giáo viên chưa mở bộ thách đấu. Bạn vẫn có thể ôn tập và xem kho từ.</p>
            </>
          ) : (
            <>
              <h3 className={styles.subheading}>{race.title}</h3>
              <p>
                {race.wordCount} từ · {race.opponents.length} đối thủ
              </p>
              {raceOpponent && (
                <p>
                  {formatOpponentName(raceOpponent.name)}
                  {raceOpponent.score != null ? ` · ${raceOpponent.score} điểm` : ''}
                  {' · '}
                  {formatDurationCompact(raceOpponent.durationMs)}
                </p>
              )}
              <div className={styles.actions}>
                <Link href={raceHref(race.mode, raceOpponent?.studentId)} className={`${styles.link} tower-cta`}>
                  <Swords size={16} aria-hidden="true" /> {raceLabel}
                </Link>
              </div>
            </>
          ))}
      </section>
    </div>
  );
}
