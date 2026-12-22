// Every hero's every move, in one arena. Each arena has its own small test file so that they run side by side.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ARENAS, heroMoves, measure, verdict } from './contact-probe.mjs';

export function everyMoveLands(index) {
  const arena = ARENAS[index];
  test(`every technique, finisher and ultimate lands on the boss (${arena.name})`, () => {
    const seen = new Map();
    const bad = [];
    for (const [id, kind, name, cues, play] of heroMoves()) {
      // Colours do not move pixels: heroes sharing the same cues share the measurement.
      const key = kind[0] + JSON.stringify(cues.map(({ palette, ...cue }) => cue)) + (cues.length ? '' : id);
      if (!seen.has(key)) seen.set(key, verdict(measure(arena, play), cues));
      const why = seen.get(key);
      if (why) bad.push(`${id} ${kind} "${name}" ${why} [${cues.map((c) => c.fx).join(' + ')}]`);
    }
    assert.deepEqual(bad, []);
  });
}
