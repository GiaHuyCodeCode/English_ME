/**
 * A hero grows through four forms. The student sees them as "Hình thái I–IV" (never as a star rating, so form I does not
 * read as "weak"). `star` in the data is still the form number 1..4.
 */
export interface FormLook {
  n: 1 | 2 | 3 | 4;
  roman: 'I' | 'II' | 'III' | 'IV';
  name: string;
  /** Frame / badge colour and its light tint: platinum, gold, rose gold, diamond. */
  main: string;
  hi: string;
}

export const FORMS: readonly FormLook[] = [
  { n: 1, roman: 'I', name: 'Thức tỉnh', main: '#c9d3e0', hi: '#f3f7fc' },
  { n: 2, roman: 'II', name: 'Bùng phát', main: '#f5b942', hi: '#ffe29a' },
  { n: 3, roman: 'III', name: 'Giác ngộ', main: '#f08c7a', hi: '#ffd2c8' },
  { n: 4, roman: 'IV', name: 'Tối thượng', main: '#5eead4', hi: '#e0fffb' },
];

export function formOf(star: number): FormLook {
  return FORMS[Math.min(4, Math.max(1, Math.round(star))) - 1];
}

/** "Hình thái II · Bùng phát" */
export function formLabel(star: number): string {
  const f = formOf(star);
  return `Hình thái ${f.roman} · ${f.name}`;
}
