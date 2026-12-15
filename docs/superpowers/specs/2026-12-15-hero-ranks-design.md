# Hero ranks: Huyền Thoại on top, every other rank equal

Status: approved by the product owner ("Approve", after the brainstorm of 2026-12-15). Names below are the agreed direction 1; the school-to-rank mapping and the mechanics marked *(my call)* are proposals to check.

## Intent
The 5 fame tiers (Thường 40% … Huyền thoại 2%, `lib/gacha/rarity.ts`) make heroes look weaker or stronger than each other. Replace them with **ranks that describe how a hero fights**, where no rank is above another. Only **Huyền Thoại** stands above (the ten heroes of `LEGENDARY_WARRIORS`, the streak-20 slot).

## Goals
- Ranks: **Công Phá, Đại Ma Vương, Chúa Tể, Kiếm Thánh, Linh Vương, Hiền Giả, Hiệp Sĩ Đoàn** (equal), and **Huyền Thoại** (top).
- Every non-legendary hero has the same pull chance. *(my call)*
- Every non-legendary rank uses the same card frame and the same opening-scene effects; a rank differs only by its colour set and icon.
- A rank has its own look for its moves: `hero-schools.ts` tempo/entry/slash and the techniques stay per school, and a rank groups schools of the same feel.

## Non-goals
- No change to hero strength, MP or stars.
- No new heroes or new effects.

## Anti-goals
- Any wording, colour or effect that makes one non-legendary rank read as better than another.

## Mapping of the 24 schools *(my call, one school per rank)*
| Rank | Schools |
|---|---|
| Công Phá | onepunch, brawler, berserker, ki |
| Đại Ma Vương | devil, shadow, exorcist |
| Chúa Tể | domain, archmage, tower |
| Kiếm Thánh | breathing, bankai, blades, murim |
| Linh Vương | clan, chakra, nen |
| Hiền Giả | alchemy, machina, academy |
| Hiệp Sĩ Đoàn | knight, pirate, stage, stars |
| Huyền Thoại | the ten `LEGENDARY_WARRIORS`, whatever their school |

## Approaches considered
1. **Ranks by combat role, equal rates (chosen).** Names read as titles; nothing is lower.
2. Ranks by fighting style in plain words (Cận Chiến, Pháp Thuật …): clear but less evocative.
3. Ranks by element: no fit for heroes without an element.

## Parts to change
- `lib/gacha/rarity.ts` and its callers (`catalog.ts`, `facts.ts`, `BagShop.tsx`, `CollectionGrid.tsx`, `OpeningStage.tsx`): tier → rank.
- Backend `GachaCatalog.TIER_RATE_PERCENT` and draw (`GachaService`): equal chance across non-legendary heroes; legendary rate stays low and public.
- The rates table printed in `BagShop` follows the new rule.

## Left to the builder
Colours and icons per rank; the legendary rate (keep today's 2%); migration of any stored tier data.
