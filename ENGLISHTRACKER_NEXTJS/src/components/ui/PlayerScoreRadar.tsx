'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Crown, Swords, Target } from 'lucide-react';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import {
  buildCompetitiveRadarSummary,
  fromClassLeaderboardResponse,
  RADAR_AXIS_META,
  type PlayerRadarAxes,
  type PlayerRadarProfile,
} from '@/lib/player-radar';
import type { Assignment, ClassLeaderboardResponse, Submission } from '@/lib/types';
import type { VocabularyLeaderboard, VocabularyReviewMode } from '@/lib/vocab-review';

interface PlayerScoreRadarProps {
  leaderboard?: VocabularyLeaderboard | null;
  submissions: readonly Submission[];
  assignments: readonly Assignment[];
  studentNames?: readonly string[];
  currentStudentName?: string | null;
  currentStudentId?: string | null;
  raceMode?: VocabularyReviewMode;
  tone?: 'parchment' | 'night';
  /** Server-aggregated board (ADR-01); when set it replaces the client-side summary. */
  classBoard?: ClassLeaderboardResponse | null;
}

const CX = 120;
const CY = 112;
const R = 74;

function polarPoint(axisIndex: number, totalAxes: number, value0to100: number): [number, number] {
  const angle = -Math.PI / 2 + (axisIndex * 2 * Math.PI) / totalAxes;
  const dist = (Math.max(0, Math.min(100, value0to100)) / 100) * R;
  return [CX + Math.cos(angle) * dist, CY + Math.sin(angle) * dist];
}

function toPolygonPoints(profile: { axes: PlayerRadarAxes }): string {
  return RADAR_AXIS_META.map((axis, idx) => {
    const [x, y] = polarPoint(idx, RADAR_AXIS_META.length, profile.axes[axis.key]);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

export function PlayerScoreRadar({
  leaderboard,
  submissions,
  assignments,
  studentNames = [],
  currentStudentName,
  currentStudentId,
  raceMode = 'dictation',
  tone = 'parchment',
  classBoard,
}: PlayerScoreRadarProps) {
  const summary = useMemo(
    () =>
      classBoard
        ? fromClassLeaderboardResponse(classBoard)
        : buildCompetitiveRadarSummary({
        leaderboard,
        submissions,
        assignments,
        studentNames,
        currentStudentName,
        currentStudentId,
      }),
    [classBoard, leaderboard, submissions, assignments, studentNames, currentStudentName, currentStudentId]
  );

  const defaultOpponent = useMemo(() => {
    if (!summary.players.length) return '';
    if (summary.king && summary.king.studentName !== summary.currentPlayer?.studentName) {
      return summary.king.studentName;
    }
    const runnerUp = summary.players.find(
      (p) => p.studentName !== summary.currentPlayer?.studentName
    );
    return runnerUp?.studentName ?? summary.players[0].studentName;
  }, [summary]);

  const [selectedOpponentName, setSelectedOpponentName] = useState<string>('');
  const opponentName = selectedOpponentName || defaultOpponent;

  const opponent = useMemo(
    () => summary.players.find((p) => p.studentName === opponentName) ?? summary.king,
    [summary, opponentName]
  );

  const me = summary.currentPlayer;
  const king = summary.king;
  const isNight = tone === 'night';

  const cardSurface = isNight
    ? 'bg-[#171c30] border-[#333951] text-[#f6efe4]'
    : 'bg-[#f3e5cd] border-[#d4b692] text-[#30283a]';
  const subText = isNight ? 'text-[#b9bdd2]' : 'text-[#655b67]';
  const gridStroke = isNight ? '#333951' : '#d4b896';
  const labelFill = isNight ? '#e6decb' : '#4a3846';
  const myStroke = isNight ? '#22d3ee' : '#1b4fa7';
  const myFill = isNight ? 'rgba(34, 211, 238, 0.24)' : 'rgba(27, 79, 167, 0.22)';
  const kingStroke = isNight ? '#facc15' : '#b45309';
  const avgStroke = isNight ? '#a3e635' : '#4d7c0f';
  const kingFill = isNight ? 'rgba(250, 204, 21, 0.2)' : 'rgba(217, 119, 6, 0.18)';

  if (summary.players.length === 0) {
    return (
      <div className={`rounded-[10px] border p-4 text-sm ${cardSurface}`}>
        Chưa có dữ liệu tỉ số giữa các học viên. Hãy hoàn thành 1 lượt đấu từ vựng để mở bảng Radar!
      </div>
    );
  }

  const gapToKing =
    king && me && !me.isKing ? Math.max(0, king.weeklyScore - me.weeklyScore) : 0;

  return (
    <div className="space-y-4">
      {/* King Spotlight */}
      {king && (
        <div
          className={`rounded-[10px] border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
            isNight
              ? 'bg-gradient-to-r from-[#282138] via-[#1f1c32] to-[#171c30] border-[#f1c583]/60 text-[#f6efe4]'
              : 'bg-gradient-to-r from-[#f9ecd6] to-[#f2dec0] border-[#c98b44] text-[#30283a]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-14 w-12 rounded-[8px] bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0">
              <Crown
                className="h-4 w-4 text-[#d97706] fill-[#facc15] absolute -top-2 left-1/2 -translate-x-1/2"
                aria-hidden="true"
              />
              <PixelCharacter studentName={king.studentName} direction="down" scale={1.75} />
            </div>
            <div className="min-w-0">
              <p className={`text-[11px] font-bold uppercase tracking-wider ${isNight ? 'text-[#facc15]' : 'text-[#92400e]'}`}>
                NGÔI VUA HIỆN TẠI (KING)
              </p>
              <p className="text-base font-bold truncate">
                {king.studentName}
                {me?.studentName === king.studentName ? ' (Chính là bạn!)' : ''}
              </p>
              <p className={`text-xs tabular-nums ${subText}`}>
                {king.weeklyScore} điểm tuần · TB {king.avgScore}đ · {king.completedAssignments} bài
              </p>
            </div>
          </div>

          {me && !me.isKing && king.studentId && (
            <div className="flex flex-col items-end gap-1">
              <span className={`text-xs font-semibold tabular-nums ${isNight ? 'text-[#fca5a5]' : 'text-[#9a3412]'}`}>
                {gapToKing > 0 ? `Cần +${gapToKing}đ để soán ngôi` : 'Đang bám sát Ngôi Vua!'}
              </span>
              <Link
                href={`/student/vocabulary?race=1&mode=${raceMode}&opponentId=${encodeURIComponent(king.studentId)}`}
                className="tower-cta inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-bold"
              >
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                Thách đấu King
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Radar Chart + Comparison Table */}
      <div className={`rounded-[10px] border p-4 grid grid-cols-1 md:grid-cols-[250px_minmax(0,1fr)] gap-4 items-center ${cardSurface}`}>
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 240 224"
            className="w-full max-w-[240px] h-auto"
            role="img"
            aria-label="Biểu đồ Radar tỉ số giữa các học viên"
          >
            {/* Concentric pentagon rings */}
            {[25, 50, 75, 100].map((level) => {
              const pts = RADAR_AXIS_META.map((_, idx) => {
                const [x, y] = polarPoint(idx, RADAR_AXIS_META.length, level);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              }).join(' ');
              return (
                <polygon
                  key={level}
                  points={pts}
                  fill="none"
                  stroke={gridStroke}
                  strokeWidth={level === 100 ? 1.4 : 0.9}
                  strokeDasharray={level === 100 ? undefined : '2 2'}
                />
              );
            })}

            {/* Axis spokes & labels */}
            {RADAR_AXIS_META.map((axis, idx) => {
              const [ex, ey] = polarPoint(idx, RADAR_AXIS_META.length, 100);
              const [lx, ly] = polarPoint(idx, RADAR_AXIS_META.length, 122);
              return (
                <g key={axis.key}>
                  <line x1={CX} y1={CY} x2={ex} y2={ey} stroke={gridStroke} strokeWidth={0.9} />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={10}
                    fontWeight={700}
                    fill={labelFill}
                  >
                    {axis.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Class average polygon (layer 3, bottom) */}
            <polygon
              points={toPolygonPoints({ axes: summary.classAverage })}
              fill="none"
              stroke={avgStroke}
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />

            {/* Opponent / King Polygon */}
            {opponent && (
              <polygon
                points={toPolygonPoints(opponent)}
                fill={kingFill}
                stroke={kingStroke}
                strokeWidth={2}
              />
            )}

            {/* Current Player Polygon */}
            {me && (
              <polygon
                points={toPolygonPoints(me)}
                fill={myFill}
                stroke={myStroke}
                strokeWidth={2.2}
              />
            )}
          </svg>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold mt-1">
            {me && (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: myStroke }} />
                {me.studentName} (Bạn)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: avgStroke }} />
              TB lớp
            </span>
            {opponent && opponent.studentName !== me?.studentName && (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: kingStroke }} />
                {opponent.studentName} {opponent.isKing ? '(King)' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Comparison Controls & Axis Breakdown */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              Radar So Kè Chỉ Số
            </span>

            {summary.players.length > 1 && (
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className={subText}>So với:</span>
                <select
                  value={opponentName}
                  onChange={(e) => setSelectedOpponentName(e.target.value)}
                  className={`rounded-[6px] border px-2.5 py-1.5 text-base sm:text-xs font-semibold min-h-[44px] sm:min-h-[32px] ${
                    isNight
                      ? 'bg-[#121626] border-[#3a415e] text-[#f6efe4]'
                      : 'bg-[#fcf7ee] border-[#d4b692] text-[#30283a]'
                  }`}
                >
                  {summary.players.map((p) => (
                    <option key={p.studentName} value={p.studentName}>
                      #{p.rank} {p.studentName} {p.isKing ? '👑' : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="space-y-2">
            {RADAR_AXIS_META.map((axis) => {
              const myVal = me?.axes[axis.key] ?? 0;
              const oppVal = opponent?.axes[axis.key] ?? 0;
              return (
                <div key={axis.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold">{axis.label}</span>
                    <span>
                      <strong style={{ color: myStroke }}>{myVal}</strong>
                      <span className={subText}> · TB lớp <strong style={{ color: avgStroke }}>{summary.classAverage[axis.key]}</strong></span>
                      {opponent && opponent.studentName !== me?.studentName && (
                        <span className={subText}> vs <strong style={{ color: kingStroke }}>{oppVal}</strong></span>
                      )}
                    </span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden relative ${isNight ? 'bg-[#0f1322]' : 'bg-[#e6d5bc]'}`}>
                    {opponent && opponent.studentName !== me?.studentName && (
                      <div
                        className="absolute inset-y-0 left-0 rounded-full opacity-55"
                        style={{ width: `${oppVal}%`, background: kingStroke }}
                      />
                    )}
                    <div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ width: `${myVal}%`, background: myStroke }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
