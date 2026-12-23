'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Clock, RefreshCw, Target, TrendingUp, Trophy, Zap, type LucideIcon } from 'lucide-react';
import { MascotBadge } from '@/components/ui/MascotBadge';
import { describeStanding, rankedPlayers, RANK_RANGES, type RankRange } from '@/lib/class-ranking';
import { fetchClassLeaderboard, type ClassLeaderboardResponse } from '@/lib/local-store';
import { cn } from '@/lib/utils';
import { PlayerCompare } from './PlayerCompare';
import { RankPlate, RankPodium } from './RankPodium';
import styles from './ranking.module.css';

const HONOR_ICONS: Record<string, LucideIcon> = { score: Target, time: Clock, speed: Zap, progress: TrendingUp };

interface ClassRankingProps {
  /** This week's board when the lobby already has it, so opening the panel shows it at once. */
  weekBoard: ClassLeaderboardResponse | null;
  onGoMissions: () => void;
  /** The champion's aura colours; only passed when the student has earned them. */
  auraPicker?: ReactNode;
}

/** The class hall: podium, the student's own place and next target, the rest of the class, then the four titles. */
export function ClassRanking({ weekBoard, onGoMissions, auraPicker }: ClassRankingProps) {
  const [range, setRange] = useState<RankRange>('week');
  const [boards, setBoards] = useState<Partial<Record<RankRange, ClassLeaderboardResponse>>>(weekBoard ? { week: weekBoard } : {});
  const [failed, setFailed] = useState<RankRange | null>(null);
  const [attempt, setAttempt] = useState(0);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const board = boards[range];
  const missing = !board;
  useEffect(() => {
    if (!missing) return;
    setFailed(null);
    fetchClassLeaderboard(range)
      .then((res) => { if (alive.current) setBoards((prev) => ({ ...prev, [range]: res })); })
      .catch(() => { if (alive.current) setFailed(range); });
  }, [range, missing, attempt]);

  const phrase = RANK_RANGES.find((r) => r.id === range)!.phrase;
  const ranked = rankedPlayers(board?.players ?? []);
  const standing = describeStanding(ranked, phrase);
  const me = ranked.find((p) => p.isCurrentPlayer);
  const rest = ranked.slice(3);
  const top = ranked[0]?.weeklyScore || 1;
  const honors = (board?.honors ?? []).filter((h) => h.top.length > 0);

  return (
    <div className={styles.hall}>
      <div className={styles.ranges} role="group" aria-label="Khoảng thời gian xếp hạng">
        {RANK_RANGES.map((r) => (
          <button key={r.id} type="button" aria-pressed={range === r.id} onClick={() => setRange(r.id)}>{r.label}</button>
        ))}
      </div>

      {!board ? (
        <div className={styles.pending} role={failed === range ? 'alert' : 'status'}>
          {failed === range ? (
            <>
              <p>Chưa tải được bảng xếp hạng {phrase}.</p>
              <button type="button" className={styles.goldButton} onClick={() => setAttempt((n) => n + 1)}>
                <RefreshCw size={16} aria-hidden="true" /> Thử lại
              </button>
            </>
          ) : <p>Đang tải bảng xếp hạng {phrase}…</p>}
        </div>
      ) : (
        <>
          <div className={styles.stage}>
            {ranked.length > 0 ? (
              <RankPodium
                key={range}
                label={`Ba bạn dẫn đầu ${phrase}`}
                entries={ranked.map((p) => ({
                  id: p.studentId, name: p.studentName, rank: p.rank, isSelf: p.isCurrentPlayer,
                  value: `${p.weeklyScore} điểm`, detail: `${p.completedAssignments} bài`,
                }))}
              />
            ) : (
              <p className={styles.emptyStage}><Trophy size={28} aria-hidden="true" />Bục vinh danh {phrase} còn trống.</p>
            )}
          </div>

          <section className={styles.standing} aria-label="Vị trí của bạn">
            <p className={styles.standingRank}>
              {standing.rank ? <>Hạng <strong>{standing.rank}</strong></> : 'Chưa có hạng'}
            </p>
            <div className={styles.standingText}>
              <p>{me && <><strong>{standing.points} điểm.</strong> </>}{standing.message}</p>
              {standing.progress !== null && (
                <span className={styles.meter} aria-hidden="true"><span style={{ width: `${Math.round(standing.progress * 100)}%` }} /></span>
              )}
            </div>
            <button type="button" className={styles.goldButton} onClick={onGoMissions}>Làm bài lấy điểm</button>
          </section>

          {rest.length > 0 && (
            <section aria-labelledby="ranking-rest">
              <h3 id="ranking-rest">Cả lớp</h3>
              <ol className={styles.rows} start={4}>
                {rest.map((p) => (
                  <li key={p.studentId} className={cn(p.isCurrentPlayer && styles.rowSelf)}>
                    <RankPlate rank={p.rank} />
                    <MascotBadge name={p.studentName} size={32} />
                    <span className={styles.rowName}>
                      {p.studentName}{p.isCurrentPlayer && ' (bạn)'}
                      <span className={styles.meter} aria-hidden="true"><span style={{ width: `${Math.round((p.weeklyScore / top) * 100)}%` }} /></span>
                    </span>
                    <span className={styles.rowValue}><strong>{p.weeklyScore}</strong> điểm</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {honors.length > 0 && (
            <section aria-labelledby="ranking-honors">
              <h3 id="ranking-honors">Danh hiệu {phrase}</h3>
              <ul className={styles.honors}>
                {honors.map((h) => {
                  const Icon = HONOR_ICONS[h.key] ?? Trophy;
                  const [first, ...others] = h.top;
                  return (
                    <li key={h.key} className={cn(first.me && styles.rowSelf)}>
                      <Icon size={20} aria-hidden="true" className={styles.honorIcon} />
                      <div>
                        <h4>{h.title}</h4>
                        <p className={styles.honorHint}>{h.subtitle}</p>
                        <p className={styles.honorWinner}>
                          <MascotBadge name={first.studentName} size={24} />
                          <strong>{first.studentName}{first.me && ' (bạn)'}</strong>
                          <span>{first.display}</span>
                        </p>
                        {others.length > 0 && (
                          <p className={styles.honorOthers}>
                            {others.map((e) => (
                              <span key={e.studentId} className={cn(e.me && styles.honorMe)}>{e.rank}. {e.studentName}{e.me && ' (bạn)'}, {e.display}</span>
                            ))}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {range === 'week' && auraPicker}
            </section>
          )}

          {me && ranked.length > 1 && (
            <details className={styles.compareToggle}>
              <summary>So sánh với một bạn trong lớp</summary>
              <PlayerCompare key={range} board={board} />
            </details>
          )}
        </>
      )}
    </div>
  );
}
