/** How a vehicle is dressed for each hero form (1 Thức tỉnh .. 4 Tối thượng): plain, striped, finned and glowing, golden. */
export const VEHICLE_TRIM: Record<number, string> = { 1: '#ffffff', 2: '#e2e8f0', 3: '#38bdf8', 4: '#fbbf24' };

export const trimFor = (form: number): string => VEHICLE_TRIM[Math.min(4, Math.max(1, form))];
export const flameFor = (form: number): string => (form >= 4 ? '#fde68a' : '#fb923c');

/** The three bodies a kart, a boat or a plane comes in. Each hero always drives the same one, on every screen. */
export type BodyStyle = 0 | 1 | 2;
export function bodyStyleFor(heroId: string): BodyStyle {
  let h = 5;
  for (let i = 0; i < heroId.length; i++) h = (h * 31 + heroId.charCodeAt(i)) >>> 0;
  return (((h ^ (h >>> 9)) >>> 0) % 3) as BodyStyle;
}
