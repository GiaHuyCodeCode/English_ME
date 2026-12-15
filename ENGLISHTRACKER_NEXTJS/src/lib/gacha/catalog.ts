import { WARRIOR_ROSTER, LEGENDARY_WARRIORS, type WarriorArchetypeId } from '../../components/exercises/vocabulary-blocks/combat-engine';
import { HERO_IDENTITY } from '../../components/exercises/vocabulary-blocks/hero-identity/index';
import type { SchoolId } from '../../components/exercises/vocabulary-blocks/hero-schools';
import { WARRIOR_WEAPON, type WeaponKind } from '../warrior-weapons';
import { HERO_WEAPON_FORGE } from '../weapon-forge';
import { TEASER_BY_HERO, type TeaserWord } from './teasers';
import { rankOf, type RankId } from './rank';

export interface HeroCatalogEntry {
  id: WarriorArchetypeId;
  /** Hero display name, kept in English. */
  name: string;
  school: SchoolId;
  /** Anime / manhwa the hero comes from, kept as written. */
  work: string;
  /** Original character the hero is modelled on. */
  character: string;
  legendary: boolean;
  /** How the hero fights (see rank.ts): seven equal ranks, and Huyền Thoại above them. */
  rank: RankId;
  weapon: WeaponKind;
  /** Fights with the body rather than a weapon; shown as "Martial Arts / Nhu thuật". */
  unarmed: boolean;
  ultiName: string;
  firstTechnique: string;
  teaser: TeaserWord;
}

/**
 * Weapon kinds that are the body itself. `seal` (ninja hand signs) and `cards` (a magician's deck) are left out:
 * those heroes do wield something. Forge archetype `flame_kick_gear` (Sanji's kicks) is unarmed too.
 */
const UNARMED_KINDS: ReadonlySet<WeaponKind> = new Set<WeaponKind>([
  'fist', 'ki', 'claw', 'glove', 'frostfire', 'starfist', 'beastclaw', 'gauntlet', 'paw', 'wraps',
]);

function isUnarmed(id: WarriorArchetypeId): boolean {
  const kind = (WARRIOR_WEAPON as Record<string, WeaponKind>)[id] ?? 'sword';
  return UNARMED_KINDS.has(kind) || HERO_WEAPON_FORGE[id]?.archetype === 'flame_kick_gear';
}

const LEGENDARY = new Set<string>(LEGENDARY_WARRIORS);

export const HERO_CATALOG: readonly HeroCatalogEntry[] = WARRIOR_ROSTER.map((def) => {
  const identity = HERO_IDENTITY[def.id];
  return {
    id: def.id,
    name: def.name,
    school: identity.school,
    work: identity.source.work,
    character: identity.source.character,
    legendary: LEGENDARY.has(def.id),
    rank: rankOf({ school: identity.school, legendary: LEGENDARY.has(def.id) }),
    weapon: (WARRIOR_WEAPON as Record<string, WeaponKind>)[def.id] ?? 'sword',
    unarmed: isUnarmed(def.id),
    ultiName: identity.ulti.name,
    firstTechnique: identity.techniques[0].name,
    teaser: TEASER_BY_HERO[def.id],
  };
});

export function heroesBySchool(school: SchoolId): HeroCatalogEntry[] {
  return HERO_CATALOG.filter((h) => h.school === school);
}

export function heroesByWork(work: string): HeroCatalogEntry[] {
  return HERO_CATALOG.filter((h) => h.work === work);
}

/** 1 = five or more heroes, 2 = three or four, 3 = one or two. Drives bag prices. */
export function poolPriceTier(size: number): 1 | 2 | 3 {
  if (size >= 5) return 1;
  if (size >= 3) return 2;
  return 3;
}
