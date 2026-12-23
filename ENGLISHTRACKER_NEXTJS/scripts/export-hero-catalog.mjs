// Writes the hero catalog the backend rolls bags from. Run with:
//   node --loader ./src/tests/ts-loader.mjs scripts/export-hero-catalog.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { HERO_CATALOG } from '../src/lib/gacha/catalog.ts';

const out = new URL('../../ENGLISHTRACKER_BACKEND/src/main/resources/gacha/hero-catalog.json', import.meta.url);
mkdirSync(new URL('./', out), { recursive: true });
const rows = HERO_CATALOG.map((h) => ({ id: h.id, school: h.school, work: h.work, legendary: h.legendary, female: h.female }));
writeFileSync(out, JSON.stringify(rows, null, 2) + '\n');
console.log(`wrote ${rows.length} heroes`);
