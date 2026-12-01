export const BOSS_STAGES = [
  { name: 'Vệ Binh Rêu', area: 'Cổng Phế Tích', armor: 'Giáp Chân', color: '#87b874', glow: '#c8e89d' },
  { name: 'Lính Gác Lôi', area: 'Hành Lang Sấm', armor: 'Giáp Thân', color: '#dfc45d', glow: '#f5e795' },
  { name: 'Hộ Thuẫn Băng', area: 'Sân Trong Băng Giá', armor: 'Giáp Tay', color: '#82c9db', glow: '#b7edfa' },
  { name: 'Chúa Tể Phế Tích', area: 'Lõi Tháp Phế Tích', armor: 'Giáp Vàng', color: '#df777a', glow: '#ffc5a8' },
] as const;

export function bossStageSizes(total: number): number[] {
  if (total <= 0) return [];
  if (total < 4) return Array(total).fill(1);
  const base = Math.floor(total / 4);
  return [base, base, base, total - base * 3];
}

export function currentBossIndex(completed: number, sizes: number[]): number {
  let end = 0;
  for (let index = 0; index < sizes.length; index++) {
    end += sizes[index];
    if (completed < end) return index;
  }
  return Math.max(0, sizes.length - 1);
}
