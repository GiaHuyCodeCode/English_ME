# Hero evolution forms (pilot: Luffy, Sung Jinwoo, Naruto)

## Intent
"Hero chỉ định" should be worth choosing over Random. Each star (★2/★3/★4, later Awakening) must look like a different
form of the hero, as in a manhwa/anime power-up arc: different hair colour/style, outfit, weapon, aura/eyes, skill colours
and mood. Not a recolour of the same sprite.

## Goals / non-goals
- Goals: per-hero, per-star look overrides; new attachable parts; per-star skill colour palette; tiered transformation scene
  (done in the first pilot: `hero-evolution.ts`, `EvolutionFx`); 3 pilot heroes reviewed by screenshots before rollout.
- Non-goals (this round): the other ~97 heroes, hand-drawn sprite sheets, Awakening (streak 20) gameplay state,
  lobby ladder preview, engine pause timing for ★4.
- Anti-goal: heavy effects that break the fx budget or Safari (no filters on the hero canvas).

## Approaches
A. Data overrides on the existing procedural sprite (fast, limited to what is drawn). B. Hand-drawn sheets per form
(best fidelity, ~400 sprites, rejected). C. A plus a small parts library (spiky/flaming hair, halo, cape, body scale,
shadow-army silhouettes) and per-star skill palette. **Chosen: C**; flagship heroes hand-specified, others later by
per-school templates.

## Design (pilot)
- `FORM_LOOKS[heroId][star]`: partial `WarriorLook` overrides (+ optional weapon kind, extras list, skill palette).
- Luffy: ★2 red-tinged hair, pink steam, red fists; ★3 inflated body, black-Haki arms, spiked hair; ★4 white hair,
  smiling eyes, white-gold palette. Jinwoo: ★2 hunter coat, blue daggers; ★3 black-violet cloak, violet eyes, twin daggers;
  ★4 shadow crown + shadow-army silhouettes, violet-black skills. Naruto: ★2 orange chakra cloak; ★3 white sage robe + Six
  Paths spheres; ★4 burning gold cloak and gold skills.
- Skills of that star use the form's palette for technique/ultimate cues.

## Left to the builder
Exact pixel layouts of the new parts; where in `hero-chibi.ts` each extra is drawn.

## Rollout (approved: "draw all other heroes per canon; each level's ultimate differs")
- All 100 heroes get a ★2/★3/★4 arc following their manga/manhwa/anime canon (`hero-arcs.ts`: name, flavour line, ultimate
  name, ultimate theme, hair/outfit/aura colours, optional parts). Pilot heroes keep their hand-tuned entries.
- Ultimates differ per star: name (canon move for that form) and cast (`ulti-evolution.ts`): each theme (fire, ice, volt,
  wind, water, earth, light, dark, blood, arcane, cosmic, nature, time, tech) escalates its backdrop/transition/payoff
  effects and palette from ★2 to ★4 using existing PixelFX ids; ★4 also takes a heavier director.
- UI (Impeccable/Taste): game colour stays inside the arena; no label above the form name (stars sit in the sub line);
  one authored moment per scene.
