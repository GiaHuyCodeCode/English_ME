import { Flame } from 'lucide-react';
import type { GachaState } from '@/lib/gacha/api';
import styles from './QuestLobby.module.css';

/** Today's correct words against the daily goal, and the goal days in a row (seven bring a free bag). */
export function DailyGoalBar({ goal }: { goal: GachaState['goal'] }) {
  const words = goal.claimed ? goal.target : Math.min(goal.words, goal.target);
  // The server restarts the count the moment the seventh day pays its bag.
  const streak = goal.claimed && goal.streak === 0 ? 7 : goal.streak;
  return (
    <section className={styles.goalBar} aria-label="Mục tiêu ngày">
      <span className={styles.goalText}>
        {goal.claimed ? 'Đã đạt mục tiêu hôm nay' : 'Mục tiêu hôm nay'}
        <strong>{words}/{goal.target} từ đúng</strong>
      </span>
      <progress className={styles.goalProgress} max={goal.target} value={words} aria-label="Số từ đúng hôm nay" />
      <span className={styles.goalStreak}>
        <Flame size={14} aria-hidden="true" /> Chuỗi {streak}/7 ngày
      </span>
    </section>
  );
}
