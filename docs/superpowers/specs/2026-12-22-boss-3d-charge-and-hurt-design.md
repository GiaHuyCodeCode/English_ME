# Boss 3D: charging and being hit

Approved by the user 2026-12-22, with two changes to the first proposal: every boss gets its own body language
(not three groups), and the boss cut-ins go away.

## Intent
A boss should read as a heavy body gathering power and taking blows.

## Why it looked stiff
- Charging borrowed the overhead slash, looping every 0.9 s. Winding up and dashing showed the idle stance.
- Being hit was one frozen pose; between blows the boss snapped back to idle. A knockdown only bent its knees.
- The 3D boss was drawn facing away from the hero.

## Approaches
- Shake and tilt the sprite: cheap, the body stays stiff. Rejected.
- Three shared styles: less work, less character. Rejected by the user.
- **Eight bodies on one timeline (chosen):** per-boss keys for charge, flinch and stagger; shared fall and get-up.

## Design
- `lib/hero-3d/boss-poses-3d.ts` holds the keys and the clock. Charge: coil, press (trembling), release, hold (breathing).
  Hit: three blows in turn mixed with the boss's own flinch, then a stagger, then a recovery. Fall: thrown, lands, lies,
  sits up, kneels, stands, on the timing of `FALL` in `boss-art.ts`.
- Trunk moves first; head, arms and cloth arrive late. The lowest point of the body is always put on the floor.
- Frames are baked into a cache of their own (`MAX_BODY_FRAMES`) and warmed while the arena is idle.
- Removed: the boss intro and the phase-two cut-away. The hero's ultimate cut-away stays.

## Non-goals
Damage, exchange timing, attack effects, the classic pixel boss, the boss's laugh.

## Heroes (asked for on 2026-12-22, after the bosses)
The heroes take blows on the same body motion (`body-motion-3d.ts`). `hero-hurt-3d.ts` sorts the 100 heroes by the weapon
they hold into six ways of being hurt: blade, brawler, mage, agile, heavy, polearm.
- Each blow snaps the body (three kinds in turn); between blows it hangs in the air where the engine throws it.
- An ordinary attack ends in a skidding landing, an ultimate on its back; it gets up after the exchange, without holding
  back the next word. Out of hearts, it stays on one knee, breathing, until it is revived.

## Gathering at streak 4 (asked for on 2026-12-22)
The fifth right answer in a row always fires the ultimate, so at streak 4 (and 9, 14, 19...) the hero shows it coming.
- When the exchange ends it spins its weapon (1.5 s), settles into its style's gathering stance and holds it; it whirls again
  every few seconds until the next word is in. The fifth answer's wind-up goes on from the stance.
- `hero-gather-3d.ts`: blade, brawler, mage, agile, heavy, polearm. Bare hands sweep the arms and gather energy instead.
- It never delays input. Off in the simple battle mode; a still stance with reduced motion.
- Approaches: (a) spin during the fourth attack itself, which would lengthen the exchange and hide behind its effects;
  (b) gather while waiting for the fifth word: chosen, since the hero is otherwise idle then and the player can watch it.
