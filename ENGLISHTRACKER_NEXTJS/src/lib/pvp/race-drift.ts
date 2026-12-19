import { heroPaletteFor } from '@/components/exercises/vocabulary-blocks/hero-palettes';

const FALLBACK: [string, string, string, string] = ['#1e1b4b', '#38bdf8', '#ffffff', '#ffffff'];

/** The four colours of a hero's drift: its own effect palette (dark, main, hot) plus white. */
export function driftColors(heroId: string): [string, string, string, string] {
  const pal = heroPaletteFor(heroId, 1);
  return pal ? [pal[0], pal[1], pal[2], '#ffffff'] : FALLBACK;
}
