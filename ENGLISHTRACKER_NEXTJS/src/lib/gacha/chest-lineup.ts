import {
  LEGENDARY_WARRIORS,
  type MatchWarriors,
  type WarriorArchetypeId,
} from '../../components/exercises/vocabulary-blocks/combat-engine';

export interface OwnedHero {
  id: WarriorArchetypeId;
  star: number;
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The five heroes a "Random from chest" match swaps between (streak 5/10/15/20), drawn only from the chest.
 * A legendary the student owns takes the last slot; with fewer than five heroes, repeats are allowed.
 */
export function chestLineup(owned: readonly OwnedHero[], rng: () => number = Math.random): MatchWarriors {
  if (owned.length === 0) throw new Error('chestLineup needs at least one owned hero');
  const legends = owned.filter((h) => LEGENDARY_WARRIORS.includes(h.id));
  const last = legends.length ? shuffled(legends, rng)[0].id : null;
  const rest = shuffled(owned.filter((h) => h.id !== last), rng).map((h) => h.id);
  const pool: WarriorArchetypeId[] = rest.length ? rest : [last as WarriorArchetypeId];
  const take = (n: number): WarriorArchetypeId[] => Array.from({ length: n }, (_, i) => pool[i % pool.length]);
  const slots = last ? [...take(4), last] : take(5);
  return slots as unknown as MatchWarriors;
}
