'use client';

import { Crown } from 'lucide-react';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import type { HonorBoard } from '@/lib/types';
import styles from './HonorBoards.module.css';

const MEDALS = ['🥇', '🥈', '🥉'];

/** Titles of the boards where this student is on the top 3 (used for lobby perks). */
export function myHonorTitles(honors: HonorBoard[] | undefined): string[] {
  return (honors ?? []).filter((b) => b.top.some((e) => e.me)).map((b) => b.title);
}

export interface MyHonor {
  /** Best place (1..3) across all boards. */
  rank: number;
  /** Short label for the board of that best place, e.g. "Điểm số". */
  boardTitle: string;
}

/** The student's best place across the boards, or null when not on any top 3. */
export function myBestHonor(honors: HonorBoard[] | undefined): MyHonor | null {
  let best: MyHonor | null = null;
  for (const b of honors ?? []) {
    const mine = b.top.find((e) => e.me);
    if (mine && (!best || mine.rank < best.rank)) best = { rank: mine.rank, boardTitle: b.title };
  }
  return best;
}

/** Medals each student holds this week: studentId -> "🥇🥈" in board order. */
export function honorMedalsById(honors: HonorBoard[] | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const b of honors ?? []) {
    for (const e of b.top) out[e.studentId] = (out[e.studentId] ?? '') + MEDALS[e.rank - 1];
  }
  return out;
}

/** Hall of fame: one card per category, top 3 only. */
export function HonorBoards({ honors }: { honors: HonorBoard[] | undefined }) {
  if (!honors || honors.length === 0) return null;
  return (
    <section className={styles.grid} aria-label="Bảng vinh danh Top 3">
      {honors.map((board) => (
        <article key={board.key} className={styles.card}>
          <h3 className={styles.title}>{board.title}</h3>
          <p className={styles.subtitle}>{board.subtitle}</p>
          {board.top.length === 0 ? (
            <p className={styles.empty}>Chưa ai đạt mốc này. Ghế vinh danh đang chờ bạn!</p>
          ) : (
            <ol className={styles.list}>
              {board.top.map((e) => (
                <li key={e.studentId} className={e.me ? styles.me : undefined}>
                  <span aria-label={`Hạng ${e.rank}`}>{MEDALS[e.rank - 1]}</span>
                  <PixelCharacter studentName={e.studentName} scale={1.25} />
                  <span className={styles.name}>
                    {e.studentName}
                    {e.rank === 1 && <Crown size={13} aria-hidden="true" className={styles.crown} />}
                    {e.me && ' (bạn)'}
                  </span>
                  <strong>{e.display}</strong>
                </li>
              ))}
            </ol>
          )}
        </article>
      ))}
    </section>
  );
}
