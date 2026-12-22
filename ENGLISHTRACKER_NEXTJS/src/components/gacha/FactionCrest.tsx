import {
  Anchor, Aperture, Axe, BicepsFlexed, BookOpen, Castle, Cog, Crown, Eye, Flower2, FlaskConical, HandFist, Music,
  PawPrint, ScrollText, Shell, ShieldCheck, Skull, Slice, Sparkles, Sun, Sword, Unlink, Waves, type LucideIcon,
} from 'lucide-react';
import { SCHOOLS, type SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';
import { FACTION_COLORS } from '@/lib/gacha/factions';

export const FACTION_ICON: Readonly<Record<SchoolId, LucideIcon>> = {
  breathing: Waves, chakra: Shell, clan: PawPrint, ki: Sun, stage: Music, knight: BookOpen, archmage: Aperture,
  domain: Unlink, exorcist: ScrollText, bankai: Sword, pirate: Anchor, alchemy: FlaskConical, machina: Cog,
  academy: ShieldCheck, onepunch: HandFist, brawler: BicepsFlexed, nen: Eye, devil: Skull, shadow: Crown,
  tower: Castle, murim: Flower2, blades: Slice, berserker: Axe, stars: Sparkles,
};

/** The faction's round emblem in its two colours. */
export function FactionCrest({ school, size = 22 }: { school: SchoolId; size?: number }) {
  const [main, sub] = FACTION_COLORS[school];
  const Icon = FACTION_ICON[school];
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-full border-2 text-white"
      style={{ width: size, height: size, background: `color-mix(in srgb, ${main} 70%, #000)`, borderColor: sub }}
    >
      <Icon size={Math.round(size * 0.55)} strokeWidth={2.25} />
    </span>
  );
}

/** Crest and name, for dark surfaces. Callers add a backing when it sits on artwork. */
export function FactionTag({ school, className = '' }: { school: SchoolId; className?: string }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-1.5 text-left text-xs font-bold leading-[1.1] text-white [text-shadow:0_1px_3px_#000] ${className}`}>
      <FactionCrest school={school} size={20} />
      <span className="min-w-0">{SCHOOLS[school].name}</span>
    </span>
  );
}
