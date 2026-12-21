/** How a vehicle is dressed for each hero form (1 Thức tỉnh .. 4 Tối thượng): plain, striped, finned and glowing, golden. */
export const VEHICLE_TRIM: Record<number, string> = { 1: '#ffffff', 2: '#e2e8f0', 3: '#38bdf8', 4: '#fbbf24' };

export const trimFor = (form: number): string => VEHICLE_TRIM[Math.min(4, Math.max(1, form))];
export const flameFor = (form: number): string => (form >= 4 ? '#fde68a' : '#fb923c');
