'use client';

import { useId, useState } from 'react';
import { fromClassLeaderboardResponse, RADAR_AXIS_META, type PlayerRadarAxes } from '@/lib/player-radar';
import type { ClassLeaderboardResponse } from '@/lib/types';
import styles from './ranking.module.css';

const CX = 150;
const CY = 112;
const R = 78;

function point(index: number, value: number): [number, number] {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / RADAR_AXIS_META.length;
  const dist = (Math.max(0, Math.min(100, value)) / 100) * R;
  return [CX + Math.cos(angle) * dist, CY + Math.sin(angle) * dist];
}

const polygon = (value: (key: keyof PlayerRadarAxes) => number) =>
  RADAR_AXIS_META.map((axis, i) => point(i, value(axis.key)).map((n) => n.toFixed(1)).join(',')).join(' ');

/** The student beside one classmate: the shape shows where they differ, the table gives the numbers. */
export function PlayerCompare({ board }: { board: ClassLeaderboardResponse }) {
  const { players, currentPlayer: me } = fromClassLeaderboardResponse(board);
  const others = players.filter((p) => p.submissionCount > 0 && p.studentId !== me?.studentId);
  const [picked, setPicked] = useState('');
  const selectId = useId();
  const rival = others.find((p) => p.studentId === picked) ?? others[0];
  if (!me || !rival) return null;

  return (
    <div className={styles.compare}>
      <svg viewBox="0 0 300 224" className={styles.radar} aria-hidden="true">
        {[50, 100].map((level) => (
          <polygon key={level} points={polygon(() => level)} fill="none" stroke="#454c6b" />
        ))}
        {RADAR_AXIS_META.map((axis, i) => {
          const [x, y] = point(i, 100);
          const right = x > CX + 1;
          const left = x < CX - 1;
          return (
            <g key={axis.key}>
              <line x1={CX} y1={CY} x2={x} y2={y} stroke="#333951" />
              <text
                x={x + (right ? 8 : left ? -8 : 0)}
                y={i === 0 ? y - 10 : y + (y > CY + 20 ? 14 : 4)}
                textAnchor={right ? 'start' : left ? 'end' : 'middle'}
                fontSize={13}
                fontWeight={600}
                fill="#d9d4e4"
              >
                {axis.shortLabel}
              </text>
            </g>
          );
        })}
        <polygon points={polygon((k) => rival.axes[k])} fill="none" stroke="#a9b4c2" strokeWidth={2} strokeDasharray="5 4" />
        <polygon points={polygon((k) => me.axes[k])} fill="#f1c58333" stroke="#f1c583" strokeWidth={2.5} />
      </svg>

      <div className={styles.compareData}>
        <label htmlFor={selectId} className={styles.compareLabel}>So với</label>
        <select id={selectId} value={rival.studentId} onChange={(e) => setPicked(e.target.value)} className={styles.select}>
          {others.map((p) => <option key={p.studentId} value={p.studentId}>{p.studentName} (hạng {p.rank})</option>)}
        </select>
        <table className={styles.compareTable}>
          <caption className="sr-only">Chỉ số trên thang 100</caption>
          <thead>
            <tr>
              <td />
              <th scope="col"><span className={styles.keyMe} aria-hidden="true" />Bạn</th>
              <th scope="col"><span className={styles.keyRival} aria-hidden="true" />{rival.studentName}</th>
            </tr>
          </thead>
          <tbody>
            {RADAR_AXIS_META.map((axis) => (
              <tr key={axis.key}>
                <th scope="row">{axis.shortLabel}</th>
                <td data-lead={me.axes[axis.key] > rival.axes[axis.key] || undefined}>{me.axes[axis.key]}</td>
                <td data-lead={rival.axes[axis.key] > me.axes[axis.key] || undefined}>{rival.axes[axis.key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
