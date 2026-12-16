import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import {
  buildHeroGateRedirect,
  ENABLE_RACE,
  isHeroGateBlocked,
  sanitizeReturnTo,
} from '../lib/hero-gate.ts';

const guardSource = readFileSync(
  new URL('../components/onboarding/HeroGateGuard.tsx', import.meta.url),
  'utf8',
);
const guardCompiled = ts.transpileModule(guardSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

const flush = () => new Promise((resolve) => setImmediate(resolve));

function mountHeroGateGuard({
  user,
  heroGate,
  gachaState = { cards: [], starterLeft: 4 },
  gachaActive = true,
  offline = false,
  pathname = '/student/assignments/a1',
  search = '?mode=dictation',
}) {
  const slots = [];
  const effects = [];
  const replacements = [];
  let cursor = 0;
  const exported = {};

  runInNewContext(`${guardCompiled}\nexports.HeroGateGuard = HeroGateGuard;`, {
    exports: exported,
    window: { location: { search } },
    require: (name) => {
      if (name === 'react/jsx-runtime') return { Fragment, jsx, jsxs };
      if (name === 'react') {
        return {
          useState: (initial) => {
            const index = cursor++;
            slots[index] ??= { value: initial };
            return [
              slots[index].value,
              (val) => {
                slots[index].value = typeof val === 'function' ? val(slots[index].value) : val;
              },
            ];
          },
          useEffect: (fn, deps) => {
            const index = cursor++;
            if (!slots[index] || deps.some((v, i) => v !== slots[index].deps[i])) {
              slots[index]?.cleanup?.();
              slots[index] = { deps };
              effects.push(() => {
                slots[index].cleanup = fn();
              });
            }
          },
          useSyncExternalStore: (_sub, getSnapshot) => getSnapshot(),
        };
      }
      if (name === 'next/navigation') {
        return {
          useRouter: () => ({ replace: (url) => replacements.push(url) }),
          usePathname: () => pathname,
        };
      }
      if (name === '@/lib/hero-gate') {
        return { buildHeroGateRedirect, isHeroGateBlocked };
      }
      if (name === '@/lib/gacha/rollout') {
        return { gachaEnabled: () => gachaActive };
      }
      if (name === '@/lib/gacha/store') {
        return {
          getGachaState: () => gachaState,
          getHeroGate: () => heroGate,
          refreshGachaState: async () => gachaState,
          subscribeGacha: () => () => {},
        };
      }
      if (name === '@/lib/local-store') {
        return {
          fetchSessionUser: async () => user,
          getCurrentUser: () => user,
          hydrateFromBackend: async () => true,
        };
      }
      if (name === '@/lib/offline') {
        return {
          isOffline: () => offline,
          isOfflineGuest: (u) => u?.username === 'offline-guest',
        };
      }
      if (name === 'lucide-react') {
        return { PackageOpen: 'PackageOpen' };
      }
      return {};
    },
  });

  const render = () => {
    cursor = 0;
    const tree = exported.HeroGateGuard({ children: jsx('main', { id: 'exercise-child', children: 'OK' }) });
    effects.splice(0).forEach((fn) => fn());
    return tree;
  };

  return { render, replacements };
}

test('ENABLE_RACE is disabled by default for this release', () => {
  assert.equal(ENABLE_RACE, false);
});

test('isHeroGateBlocked blocks when heroCount is 0 or starterLeft > 0 or gateRequired is true', () => {
  assert.equal(isHeroGateBlocked(null), false);
  assert.equal(isHeroGateBlocked(undefined), false);

  assert.equal(isHeroGateBlocked({ heroCount: 0, starterLeft: 4, gateRequired: true }), true);
  assert.equal(isHeroGateBlocked({ heroCount: 2, starterLeft: 2, gateRequired: true }), true);
  assert.equal(isHeroGateBlocked({ heroCount: 0, starterLeft: 0, gateRequired: false }), true);
  assert.equal(isHeroGateBlocked({ heroCount: 1, starterLeft: 1, gateRequired: false }), true);

  assert.equal(isHeroGateBlocked({ heroCount: 1, starterLeft: 0, gateRequired: false }), false);
  assert.equal(isHeroGateBlocked({ heroCount: 4, starterLeft: 0, gateRequired: false }), false);
});

test('HeroGateGuard blocks online students without 4 starter heroes (even legacy users with existing submissions) and exempts admin, offline guest, and disabled gacha', async () => {
  const blockedStudent = mountHeroGateGuard({
    user: { role: 'student', username: 'legacy-an', studentId: 's-1', submissionsCount: 12 },
    heroGate: { heroCount: 0, starterLeft: 4, gateRequired: true },
  });
  blockedStudent.render();
  await flush();
  const blockedTree = blockedStudent.render();
  assert.equal(blockedTree.type, 'div');
  assert.ok(blockedStudent.replacements.length >= 1);
  assert.ok(
    blockedStudent.replacements.every(
      (url) => url === '/student/tui-me?need=hero&returnTo=%2Fstudent%2Fassignments%2Fa1%3Fmode%3Ddictation',
    ),
  );

  const unlockedStudent = mountHeroGateGuard({
    user: { role: 'student', username: 'an', studentId: 's-1' },
    heroGate: { heroCount: 1, starterLeft: 0, gateRequired: false },
  });
  unlockedStudent.render();
  await flush();
  const allowedTree = unlockedStudent.render();
  assert.equal(allowedTree.props.children.props.id, 'exercise-child');
  assert.equal(unlockedStudent.replacements.length, 0);

  const admin = mountHeroGateGuard({
    user: { role: 'admin', username: 'teacher' },
    heroGate: { heroCount: 0, starterLeft: 4, gateRequired: true },
  });
  admin.render();
  await flush();
  assert.equal(admin.render().props.children.props.id, 'exercise-child');
  assert.equal(admin.replacements.length, 0);

  const guest = mountHeroGateGuard({
    user: { role: 'student', username: 'offline-guest' },
    heroGate: { heroCount: 0, starterLeft: 4, gateRequired: true },
  });
  guest.render();
  await flush();
  assert.equal(guest.render().props.children.props.id, 'exercise-child');
  assert.equal(guest.replacements.length, 0);

  const gachaOff = mountHeroGateGuard({
    user: { role: 'student', username: 'an', studentId: 's-1' },
    heroGate: { heroCount: 0, starterLeft: 4, gateRequired: true },
    gachaActive: false,
  });
  gachaOff.render();
  await flush();
  assert.equal(gachaOff.render().props.children.props.id, 'exercise-child');
  assert.equal(gachaOff.replacements.length, 0);
});

test('sanitizeReturnTo preserves internal paths and rejects open-redirect or control-char payloads', () => {
  assert.equal(sanitizeReturnTo('/student/assignments/a1?mode=dictation', '/'), '/student/assignments/a1?mode=dictation');
  assert.equal(sanitizeReturnTo('/student/vocabulary', '/'), '/student/vocabulary');
  assert.equal(sanitizeReturnTo('/', '/'), '/');

  const malicious = [
    '//evil.com',
    'https://evil.com',
    'http://evil.com/student',
    'javascript:alert(1)',
    '\\evil',
    '\\\\evil.com',
    '%2f%2fevil.com',
    '/%2f/evil.com',
    '/student\nLocation: https://evil.com',
    '/student\u0000evil',
    '/student\u007fevil',
    '',
    null,
    undefined,
  ];
  for (const payload of malicious) {
    assert.equal(sanitizeReturnTo(payload, '/'), '/', `Expected '/' fallback for payload: ${String(payload)}`);
  }
});

test('buildHeroGateRedirect creates /student/tui-me redirect with sanitized returnTo', () => {
  assert.equal(
    buildHeroGateRedirect('/student/assignments/a1?mode=dictation'),
    '/student/tui-me?need=hero&returnTo=%2Fstudent%2Fassignments%2Fa1%3Fmode%3Ddictation',
  );
  assert.equal(
    buildHeroGateRedirect('https://evil.com'),
    '/student/tui-me?need=hero&returnTo=%2F',
  );
  assert.equal(
    buildHeroGateRedirect('//evil.com'),
    '/student/tui-me?need=hero&returnTo=%2F',
  );
});
