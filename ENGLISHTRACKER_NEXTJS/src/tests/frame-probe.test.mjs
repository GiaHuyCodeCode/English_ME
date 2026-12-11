import assert from 'node:assert/strict';
import { probePhase } from '../components/exercises/vocabulary-blocks/frame-probe.ts';

const at = (ms) => probePhase(ms, 2144, 2485, 3550);
assert.deepEqual([at(0), at(2200), at(3000), at(3600)], ['tung chieu', 'LON VE', 'quay lung', 'ket thuc']);
