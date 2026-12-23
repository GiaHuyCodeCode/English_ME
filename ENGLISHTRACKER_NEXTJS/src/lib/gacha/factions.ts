// Each fighting school is a faction with its own two colours; the emblem lives in components/gacha/FactionCrest.
import type { SchoolId } from '../../components/exercises/vocabulary-blocks/hero-schools';

export const FACTION_COLORS: Readonly<Record<SchoolId, readonly [main: string, sub: string]>> = {
  breathing: ['#14b8a6', '#f97316'],
  chakra: ['#f97316', '#4f46e5'],
  clan: ['#65a30d', '#92400e'],
  ki: ['#2563eb', '#bef264'],
  stage: ['#ec4899', '#22d3ee'],
  knight: ['#1d4ed8', '#cbd5e1'],
  archmage: ['#7c3aed', '#38bdf8'],
  domain: ['#312e81', '#e11dbd'],
  exorcist: ['#3b82f6', '#be123c'],
  bankai: ['#111111', '#f5f5f5'],
  pirate: ['#1e3a8a', '#dc2626'],
  alchemy: ['#f59e0b', '#0d9488'],
  machina: ['#64748b', '#39ff88'],
  academy: ['#16a34a', '#f8fafc'],
  onepunch: ['#facc15', '#dc2626'],
  brawler: ['#ea580c', '#18181b'],
  nen: ['#4ade80', '#047857'],
  devil: ['#b91c1c', '#0a0a0a'],
  shadow: ['#3b0764', '#c4b5fd'],
  tower: ['#67e8f9', '#172554'],
  murim: ['#fb7185', '#1c1917'],
  blades: ['#cbd5e1', '#60a5fa'],
  berserker: ['#9a3412', '#6b7280'],
  stars: ['#1e1b4b', '#e0e7ff'],
};

/** Card frame colours: legendary heroes keep their gold, everyone else wears the faction. */
export function frameColors(school: SchoolId, legendary: boolean): readonly [string, string] {
  return legendary ? ['#ffd24a', '#fff3b0'] : FACTION_COLORS[school];
}
