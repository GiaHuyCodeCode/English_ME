// Which effects one match can ask for, so the worker draws only those once ahead of time: warming the whole
// catalogue kept a slow phone's effect thread busy well into the first exchanges.
import { heroUltiAt } from './hero-identity/ulti-evolution';
import { bossSkillsFor, bossUltimateFor, getWarriorKit, type WarriorArchetypeId } from './combat-engine';
import { bossFxNames } from './boss-identity/index';
import { SCHOOLS } from './hero-schools';
import { HERO_IDENTITY, heroKitAt, schoolOf } from './hero-identity/index';
import { BOSS_FX, PFX, SKILL_BURST, SKILL_SLASH, STRUCK_BY, elementOf, type PixelFxModule } from './pixel-fx-catalog';
import type { PfxName } from './pixel-fx-protocol';
import type { BossArchetypeId } from './boss-stages';

/** What is really drawn for a hero's cue (see STRUCK_BY). */
export const shownFor = (cue: { fx: PfxName; at?: string }): PfxName => (['boss', 'floor'].includes(cue.at ?? 'boss') && STRUCK_BY[cue.fx]) || cue.fx;

const NAME_OF = new Map<PixelFxModule, PfxName>(Object.entries(PFX).map(([name, mod]) => [mod, name as PfxName]));

export function warmListFor(warriorId?: string, bossId?: BossArchetypeId): PfxName[] {
  // Every ultimate and finisher can ask for these; impactFrame's first build is the costliest, so it goes first.
  const names = new Set<PfxName>(['impactFrame', 'implosion', 'hitSpark', 'critHit']);
  const add = (mod?: PixelFxModule) => {
    const name = mod && NAME_OF.get(mod);
    if (name) names.add(name);
  };
  const hero = warriorId ? HERO_IDENTITY[warriorId] : undefined;
  if (hero) {
    for (const cue of [...hero.techniques.flatMap((t) => t.cues), ...hero.finisher.cues, ...hero.ulti.phases]) names.add(shownFor(cue));
  }
  const school = schoolOf(warriorId);
  if (school) {
    const { hitFx, slash, entry } = SCHOOLS[school];
    for (const name of [hitFx, slash, entry]) if (name) names.add(name);
  }
  if (!hero && warriorId) {
    Object.values(SKILL_SLASH).forEach(add);
    add(SKILL_BURST[elementOf(getWarriorKit(warriorId as WarriorArchetypeId)?.finisherFx)]);
  }
  // The hero's effects come first: they are needed on the first answer, the boss's on the first mistake.
  if (bossId) {
    Object.values(BOSS_FX[bossId] ?? {}).forEach(add);
    for (const name of bossFxNames(bossId, bossSkillsFor(bossId), bossUltimateFor(bossId))) names.add(name);
  }
  return Array.from(names);
}

/** The effects of the hero's ★2-★4 techniques and ultimates that the base warm-up does not already cover (warmed later, once the match is under way). */
export function warmEvolvedFor(warriorId?: string): PfxName[] {
  if (!warriorId) return [];
  const have = new Set<string>(warmListFor(warriorId));
  const out = new Set<PfxName>();
  for (const form of [2, 3, 4]) {
    const kit = heroKitAt(warriorId, form);
    const cues = [...(kit?.techniques.flatMap((t) => t.cues) ?? []), ...(kit?.finisher.cues ?? []), ...(heroUltiAt(warriorId, form)?.phases ?? [])];
    for (const cue of cues) if (!have.has(shownFor(cue))) out.add(shownFor(cue));
  }
  return Array.from(out);
}
