import assert from 'node:assert/strict';
import test from 'node:test';
import { isIosDevice, shouldShowIosInstallHint } from '../lib/pwa-install.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15';

test('shows the tip to an iPhone in the browser that has not dismissed it', () => {
  assert.equal(shouldShowIosInstallHint({ userAgent: IPHONE, standalone: false, dismissed: false }), true);
});

test('hides the tip once installed or dismissed', () => {
  assert.equal(shouldShowIosInstallHint({ userAgent: IPHONE, standalone: true, dismissed: false }), false);
  assert.equal(shouldShowIosInstallHint({ userAgent: IPHONE, standalone: false, dismissed: true }), false);
});

test('never shows on Android or a desktop Mac', () => {
  assert.equal(shouldShowIosInstallHint({ userAgent: ANDROID, standalone: false, dismissed: false }), false);
  assert.equal(isIosDevice({ userAgent: MAC, platform: 'MacIntel', maxTouchPoints: 0 }), false);
});

test('recognises an iPad that reports itself as a Mac', () => {
  assert.equal(isIosDevice({ userAgent: MAC, platform: 'MacIntel', maxTouchPoints: 5 }), true);
});
