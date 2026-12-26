// Lists the blows that still share a picture within one hero.
//   node --loader ./src/tests/ts-loader.mjs scripts/audit-fx.mjs [--json]
import { heroKitAt } from '../src/components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { WARRIOR_ROSTER } from '../src/components/exercises/vocabulary-blocks/combat-engine.ts';
import { PFX_COST_MS } from '../src/components/exercises/vocabulary-blocks/pixel-fx-cost.ts';

const picture = (cues) => cues.filter((c) => !/Mark$/.test(c.fx)).map((c) => `${c.fx}:${c.opts?.dance ?? c.opts?.g ?? ''}${c.opts?.v ?? ''}`).sort().join('+');
const out = {};
WARRIOR_ROSTER.forEach((w, i) => {
  const id = w.id, seen = new Map(), twins = new Set(), issues = [];
  for (let form = 1; form <= 4; form++) {
    const kit = heroKitAt(id, form - 1);
    if (!kit) continue;
    for (const [kind, blows] of [['attack', kit.techniques], ['finisher', [kit.finisher]]]) {
      for (const b of blows) {
        const key = picture(b.cues), was = seen.get(key);
        if (!was) seen.set(key, { name: b.name, kind, form });
        else if (was.name !== b.name && !twins.has(b.name)) { twins.add(b.name); issues.push(`${kind} ★${form} "${b.name}" = ${was.kind} ★${was.form} "${was.name}"`); }
        for (const c of b.cues) if (PFX_COST_MS[c.fx] > 5) issues.push(`cost ${c.fx} ${PFX_COST_MS[c.fx]}ms`);
      }
    }
  }
  if (issues.length) out[id] = { batch: Math.floor(i / 15) + 1, issues: [...new Set(issues)] };
});
if (process.argv.includes('--json')) console.log(JSON.stringify(out));
else {
  for (const [id, r] of Object.entries(out)) console.log(`${r.batch} ${id}: ${r.issues.join(' | ')}`);
  const all = Object.values(out).flatMap((r) => r.issues);
  console.log('heroes', Object.keys(out).length, 'duplicate pictures', all.filter((x) => !x.startsWith('cost')).length, 'heavy', all.filter((x) => x.startsWith('cost')).length);
}
