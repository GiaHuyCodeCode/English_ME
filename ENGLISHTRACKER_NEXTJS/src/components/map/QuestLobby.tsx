'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Crown, LogOut, Map, Pin, ScrollText, Swords, Trophy } from 'lucide-react';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { formatDurationCompact } from '@/lib/copy';
import {
  getAssignments, getCurrentUser, getStudentVocabProgress, getSubmissions, getVocabularyCards,
  hydrateFromBackend, logoutUser,
} from '@/lib/local-store';
import { getQuestHref, isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { formatDDMMYYYY, parseCustomDate, toLocalDateString } from '@/lib/utils';
import {
  getVocabularyLeaderboard, getVocabularyRacePreview,
  type VocabularyLeaderboard, type VocabularyRacePreview, type VocabularyReviewMode,
} from '@/lib/vocab-review';
import styles from './QuestLobby.module.css';

const stations = {
  information: { label: 'Bảng thông tin', icon: Pin, direction: 'left' },
  missions: { label: 'Nhiệm vụ', icon: ScrollText, direction: 'up' },
  leaderboard: { label: 'Bảng Vàng', icon: Trophy, direction: 'right' },
  vocabulary: { label: 'Vocabulary', icon: Swords, direction: 'right' },
} as const;

type Station = keyof typeof stations;
const stationIds = Object.keys(stations) as Station[];

function readLobbySchedule(studentName: string, studentId?: string) {
  const now = new Date();
  const today = toLocalDateString(now);
  const visible = getAssignments().filter(isAssignmentVisibleToStudent)
    .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime());
  const submitted = new Set(getSubmissions().filter((submission) =>
    submission.studentId && studentId ? submission.studentId === studentId : submission.studentName === studentName,
  ).map((submission) => submission.assignmentId));
  const future = new Set(getStudentVocabProgress(studentName)
    .filter((progress) => parseCustomDate(progress.nextReviewDate) > now)
    .map((progress) => progress.wordId));
  return {
    pending: visible.filter((a) => a.type !== 'repetition' && !submitted.has(a.id)),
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
  const [active, setActive] = useState<Station | null>(null);
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState<string>();
  const [schedule, setSchedule] = useState<ReturnType<typeof readLobbySchedule>>();
  const [scheduleError, setScheduleError] = useState(false);
  const [board, setBoard] = useState<VocabularyLeaderboard>();
  const [boardError, setBoardError] = useState(false);
  const [race, setRace] = useState<VocabularyRacePreview>();
  const [raceError, setRaceError] = useState(false);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const user = getCurrentUser();
    if (user?.role !== 'student') return;
    const studentName = user.displayName || user.username;
    setName(studentName);
    setStudentId(user.studentId || user.id);
    void hydrateFromBackend().then((loaded) => {
      if (signal.aborted) return;
      setScheduleError(!loaded);
      if (loaded) setSchedule(readLobbySchedule(studentName, user.studentId || user.id));
    });
    getVocabularyLeaderboard(signal).then((result) => {
      if (!signal.aborted) {
        setBoard(result);
        setBoardError(false);
      }
    }).catch(() => { if (!signal.aborted) setBoardError(true); });
    getVocabularyRacePreview('dictation', undefined, signal).then((result) => {
      if (!signal.aborted) {
        setRace(result);
        setRaceError(false);
      }
    }).catch(() => { if (!signal.aborted) setRaceError(true); });
    return () => controller.abort();
  }, [request]);

  const myIndex = board?.entries.findIndex((entry) => entry.studentId === studentId) ?? -1;
  const myEntry = board?.entries[myIndex];
  const king = board?.entries[0];
  const above = myIndex === 0 ? undefined : board?.entries.at(myIndex === -1 ? -1 : myIndex - 1);
  const challenge = board?.challenge;
  const nextAssignment = schedule?.pending[0];
  const raceOpponent = race?.opponents[0];
  const raceLabel = race?.opponents.some((opponent) => opponent.kind === 'recorded')
    ? 'Vào đấu' : raceOpponent ? 'Vượt mốc mô phỏng' : 'Lập thành tích đầu tiên';

  const summary = {
    information: schedule ? `${schedule.today.length} bài trong lịch hôm nay` : 'Lịch hôm nay',
    missions: schedule ? `${schedule.pending.length} bài chưa làm${nextAssignment ? ` · ${nextAssignment.title}` : ''}` : 'Bài được giao',
    leaderboard: king ? `${king.name} · ${king.score} điểm tuần${myEntry ? ` · Hạng ${myEntry.rank}` : ''}` : 'Ngôi Vua tuần này',
    vocabulary: race?.deckVersion ? `${race.title} · ${race.opponents.length} đối thủ` : 'Cổng đấu từ vựng',
  };

  const retry = (message: string) => (
    <p role="status" className={styles.actions}>
      {message}
      <button type="button" className={styles.link} onClick={() => setRequest((attempt) => attempt + 1)}>Tải lại</button>
    </p>
  );

  return (
    <div className={styles.lobby}>
      <header className={styles.header}>
        <h1 className="tower-heading">Sảnh Tháp IELTS</h1>
        <button type="button" className="tower-back inline-flex cursor-pointer" onClick={() => {
          logoutUser();
          window.location.assign('/login');
        }}>
          <LogOut size={16} aria-hidden="true" /> Thoát
        </button>
      </header>

      <div className={styles.map}>
        <div className={styles.room} aria-hidden="true">
          <div className={styles.wall} />
          <div className={styles.rug} />
          <div className={styles.door} />
          {stationIds.map((id) => {
            const Icon = stations[id].icon;
            return (
              <div key={id} className={`${styles.prop} ${styles[id]}`}>
                {id === 'leaderboard' && king ? (
                  <><Crown className={styles.crown} size={22} /><PixelCharacter studentName={king.name} scale={2} /></>
                ) : <Icon className={styles.propIcon} />}
              </div>
            );
          })}
        </div>
        <div className={styles.avatar} aria-hidden="true">
          <PixelCharacter studentName={name} direction={active ? stations[active].direction : 'up'} scale={3} />
          {name && <span>{name}</span>}
        </div>
        <div className={styles.stations}>
          {stationIds.map((id) => {
            const { icon: Icon, label } = stations[id];
            return (
              <button key={id} type="button" className={`${styles.station} ${styles[id]}`} aria-expanded={active === id}
                aria-controls="lobby-details" onClick={() => setActive(active === id ? null : id)}>
                <span className={styles.stationLabel}><Icon size={17} aria-hidden="true" />{label}</span>
                <span className={styles.summary}>{summary[id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section id="lobby-details" className={`tower-paper ${styles.panel}`} hidden={!active} aria-labelledby="lobby-detail-title">
        <h2 id="lobby-detail-title" className="tower-heading">{active && stations[active].label}</h2>

        {active === 'missions' && <>
          {scheduleError ? retry('Không tải được danh sách bài.') : !schedule ? <p role="status">Đang tải nhiệm vụ…</p> :
            nextAssignment ? (
              <ul className={styles.list}>
                {schedule.pending.map((a) => <li key={a.id}><Link href={getQuestHref(a)}>{a.title}</Link></li>)}
              </ul>
            ) : <p>Bạn đã làm hết các bài được giao.</p>}
          <div className={styles.actions}>
            {nextAssignment && <Link href={getQuestHref(nextAssignment)} className={`${styles.link} tower-cta`}>
              Tiếp tục bài <ArrowRight size={16} aria-hidden="true" />
            </Link>}
            <Link href="/student/assignments" className={styles.link}>Tất cả bài được giao</Link>
            <Link href="/student" className={styles.link}><Map size={16} aria-hidden="true" /> Bản đồ Tháp</Link>
          </div>
        </>}

        {active === 'information' && <>
          <h3 className={styles.subheading}>Lịch hôm nay</h3>
          {scheduleError ? retry('Không tải được lịch ôn.') : !schedule ? <p role="status">Đang tải lịch…</p> : <>
            {schedule.today.length > 0 ? (
              <ul className={styles.list}>
                {schedule.today.map((a) => <li key={a.id}><Link href={getQuestHref(a)}>{a.title}</Link></li>)}
              </ul>
            ) : <p>Hôm nay chưa có bài mới trong lịch lớp.</p>}
            <p>{schedule.due} từ đến hạn ôn.</p>
          </>}
          <div className={styles.actions}><Link href="/student/vocabulary" className={`${styles.link} tower-cta`}>
            <BookOpen size={16} aria-hidden="true" /> Ôn từ đến hạn
          </Link></div>
        </>}

        {active === 'leaderboard' && (
          boardError ? retry('Không tải được Bảng Vàng.') : !board ? <p role="status">Đang tải Bảng Vàng…</p> : <>
            <p>Tuần bắt đầu ngày {formatDDMMYYYY(board.weekStart)}</p>
            {king ? <>
              <p className={styles.king}><Crown size={20} aria-hidden="true" /><strong>Ngôi Vua</strong> {king.name} · {king.score} điểm</p>
              <p>{myEntry ? `Hạng của bạn: ${myEntry.rank} · ${myEntry.score} điểm` : 'Bạn chưa có hạng tuần này.'}</p>
              {above && <p>{myEntry ? 'Ngay trên bạn' : 'Hạng gần nhất'}: {above.name} · {above.score} điểm</p>}
              {challenge ? (
                <div className={styles.challenge}>
                  <p>Cần thêm <strong>{challenge.pointsNeeded} điểm</strong> để vượt {challenge.name}.</p>
                  <Link href={raceHref(challenge.mode, challenge.studentId)} className={`${styles.link} tower-cta`}>
                    Thách đấu {challenge.name} · {challenge.title}
                  </Link>
                </div>
              ) : above && race?.deckVersion && (
                <div className={styles.actions}>
                  <Link href={raceHref(race.mode, above.studentId)} className={`${styles.link} tower-cta`}>
                    Thách đấu {above.name} · {race.title}
                  </Link>
                </div>
              )}
              <ol className={styles.ranks} aria-label="Xếp hạng tuần">
                {board.entries.map((entry) => <li key={entry.studentId} className={entry.studentId === studentId ? styles.ownRank : undefined}>
                  <span className={styles.rankNumber}>#{entry.rank}</span>
                  <PixelCharacter studentName={entry.name} scale={1.5} />
                  <span>{entry.name}{entry.studentId === studentId && ' (bạn)'}</span>
                  <strong>{entry.score} điểm</strong>
                </li>)}
              </ol>
            </> : <>
              <p>Tuần này chưa có thành tích xếp hạng.</p>
              {race?.deckVersion && <div className={styles.actions}>
                <Link href={raceHref(race.mode)} className={`${styles.link} tower-cta`}>Lập thành tích đầu tiên</Link>
              </div>}
            </>}
          </>
        )}

        {active === 'vocabulary' && (
          raceError ? retry('Không tải được bộ đua.') : !race ? <p role="status">Đang tải bộ đua…</p> : !race.deckVersion ? (
            <p>Chưa có bộ đua chung được mở.</p>
          ) : <>
            <h3 className={styles.subheading}>{race.title}</h3>
            <p>{race.wordCount} từ · {race.opponents.length} đối thủ</p>
            {raceOpponent && <p>
              {raceOpponent.name} · {raceOpponent.kind === 'recorded' ? `Lượt đã chơi · ${raceOpponent.score} điểm` : 'Mốc mô phỏng'}
              {' · '}{formatDurationCompact(raceOpponent.durationMs)}
            </p>}
            <div className={styles.actions}>
              <Link href={raceHref(race.mode, raceOpponent?.studentId)} className={`${styles.link} tower-cta`}>
                <Swords size={16} aria-hidden="true" /> {raceLabel}
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
