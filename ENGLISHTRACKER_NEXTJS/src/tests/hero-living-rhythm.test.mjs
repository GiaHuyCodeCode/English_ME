import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIVING_PHASE_SLOTS,
  computeLivingJoints,
  isBlinkFrame,
  resolveHeroLivingState,
  shouldRunLivingLoop,
  toLivingPhaseSlot,
} from '../components/exercises/vocabulary-blocks/hero-living-rhythm.ts';

const ALL_MODES = [
  'static',
  'victory-groove',
  'parry-guard',
  'boss-laugh',
  'listening',
  'low-hearts',
  'final-blow',
  'flourish',
  'streak-hype',
  'streak-groove',
  'idle-breathe',
];

const baseInput = (overrides = {}) => ({
  driving: false,
  reducedMotion: false,
  hidden: false,
  battleMode: 'normal',
  victoryGroove: false,
  charging: false,
  bossLaughing: false,
  listening: false,
  lowHearts: false,
  knockedDown: false,
  finalBlow: false,
  flourishActive: false,
  streak: 0,
  ...overrides,
});

const flatJoints = (j) => [
  j.rootYaw,
  j.hipsY,
  ...j.spine,
  ...j.head,
  ...j.armL,
  ...j.armR,
  ...j.legL,
  ...j.legR,
  ...j.cape,
];

test('shouldRunLivingLoop turns off for driving, reducedMotion, hidden, or simple battleMode', () => {
  assert.equal(
    shouldRunLivingLoop({ driving: false, reducedMotion: false, hidden: false, battleMode: 'normal' }),
    true,
  );
  assert.equal(
    shouldRunLivingLoop({ driving: false, reducedMotion: false, hidden: false, battleMode: 'cinematic' }),
    true,
  );
  assert.equal(
    shouldRunLivingLoop({ driving: true, reducedMotion: false, hidden: false, battleMode: 'normal' }),
    false,
  );
  assert.equal(
    shouldRunLivingLoop({ driving: false, reducedMotion: true, hidden: false, battleMode: 'normal' }),
    false,
  );
  assert.equal(
    shouldRunLivingLoop({ driving: false, reducedMotion: false, hidden: true, battleMode: 'normal' }),
    false,
  );
  assert.equal(
    shouldRunLivingLoop({ driving: false, reducedMotion: false, hidden: false, battleMode: 'simple' }),
    false,
  );
});

test('resolveHeroLivingState follows strict priority order', () => {
  const allActive = baseInput({
    victoryGroove: true,
    charging: true,
    bossLaughing: true,
    listening: true,
    lowHearts: true,
    finalBlow: true,
    flourishActive: true,
    streak: 12,
  });

  // static overrides everything (loop paused or knockedDown)
  assert.equal(resolveHeroLivingState({ ...allActive, driving: true }), 'static');
  assert.equal(resolveHeroLivingState({ ...allActive, reducedMotion: true }), 'static');
  assert.equal(resolveHeroLivingState({ ...allActive, hidden: true }), 'static');
  assert.equal(resolveHeroLivingState({ ...allActive, battleMode: 'simple' }), 'static');
  assert.equal(resolveHeroLivingState({ ...allActive, knockedDown: true }), 'static');

  // Remove flags one by one from highest to lowest priority
  assert.equal(resolveHeroLivingState(allActive), 'victory-groove');
  assert.equal(resolveHeroLivingState({ ...allActive, victoryGroove: false }), 'parry-guard');
  assert.equal(
    resolveHeroLivingState({ ...allActive, victoryGroove: false, charging: false }),
    'boss-laugh',
  );
  assert.equal(
    resolveHeroLivingState({ ...allActive, victoryGroove: false, charging: false, bossLaughing: false }),
    'listening',
  );
  assert.equal(
    resolveHeroLivingState({
      ...allActive,
      victoryGroove: false,
      charging: false,
      bossLaughing: false,
      listening: false,
    }),
    'low-hearts',
  );
  assert.equal(
    resolveHeroLivingState({
      ...allActive,
      victoryGroove: false,
      charging: false,
      bossLaughing: false,
      listening: false,
      lowHearts: false,
    }),
    'final-blow',
  );
  assert.equal(
    resolveHeroLivingState({
      ...allActive,
      victoryGroove: false,
      charging: false,
      bossLaughing: false,
      listening: false,
      lowHearts: false,
      finalBlow: false,
    }),
    'flourish',
  );
  assert.equal(resolveHeroLivingState(baseInput({ streak: 10 })), 'streak-hype');
  assert.equal(resolveHeroLivingState(baseInput({ streak: 9 })), 'streak-groove');
  assert.equal(resolveHeroLivingState(baseInput({ streak: 3 })), 'streak-groove');
  assert.equal(resolveHeroLivingState(baseInput({ streak: 2 })), 'idle-breathe');
  assert.equal(resolveHeroLivingState(baseInput()), 'idle-breathe');
});

test('computeLivingJoints returns finite values for every mode and phase01', () => {
  const phases = [0, 0.25, 0.5, 0.75, 1];
  for (const mode of ALL_MODES) {
    for (const phase of phases) {
      for (const seed of [0, 1, 2]) {
        const j = computeLivingJoints(mode, phase, seed);
        const values = flatJoints(j);
        assert.equal(values.length, 23, `mode=${mode}`);
        for (const v of values) {
          assert.ok(Number.isFinite(v), `non-finite value for mode=${mode}, phase=${phase}, seed=${seed}: ${v}`);
        }
        if (mode === 'streak-groove' || mode === 'streak-hype' || mode === 'flourish') {
          assert.ok(Math.abs(j.rootYaw) <= 0.26 + 1e-9, `rootYaw out of clamp for mode=${mode}: ${j.rootYaw}`);
        }
      }
    }
  }
});

test('boss-laugh and victory-groove poses differ distinctly from idle-breathe', () => {
  const idle = flatJoints(computeLivingJoints('idle-breathe', 0.25));
  const bossLaugh = flatJoints(computeLivingJoints('boss-laugh', 0.25));
  const victory = flatJoints(computeLivingJoints('victory-groove', 0.25));

  assert.notDeepEqual(bossLaugh, idle);
  assert.notDeepEqual(victory, idle);
  assert.notDeepEqual(bossLaugh, victory);
});

test('isBlinkFrame is deterministic and produces both true and false values', () => {
  assert.equal(isBlinkFrame(-10, 0), false);
  assert.equal(isBlinkFrame(NaN, 0), false);
  assert.equal(isBlinkFrame(1234, 7), isBlinkFrame(1234, 7));

  let sawTrue = false;
  let sawFalse = false;
  for (let ms = 0; ms <= 6000; ms += 50) {
    const b = isBlinkFrame(ms, 0);
    assert.equal(typeof b, 'boolean');
    if (b) sawTrue = true;
    else sawFalse = true;
  }
  assert.equal(sawTrue, true, 'expected at least one blink frame in 0..6000ms');
  assert.equal(sawFalse, true, 'expected at least one open-eye frame in 0..6000ms');
});

test('toLivingPhaseSlot always stays within [0, frameCount - 1]', () => {
  for (const frameCount of [LIVING_PHASE_SLOTS, 4, 8, 12]) {
    for (const phase of [-2.3, -0.01, 0, 0.2, 0.5, 0.9999, 1, 1.75]) {
      const slot = toLivingPhaseSlot(phase, frameCount);
      assert.ok(Number.isInteger(slot), `slot must be integer: ${slot}`);
      assert.ok(slot >= 0 && slot <= frameCount - 1, `slot=${slot} out of [0, ${frameCount - 1}]`);
    }
  }
});
