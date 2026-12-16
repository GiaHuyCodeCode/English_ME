import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { SANDBOX_CARDS } from '../lib/onboarding/sandbox-deck.ts';

const sandboxSource = readFileSync(
  new URL('../components/onboarding/SandboxBattleTrainer.tsx', import.meta.url),
  'utf8',
);
const chestGuideSource = readFileSync(
  new URL('../components/gacha/ChestGuideDialog.tsx', import.meta.url),
  'utf8',
);
const chestGuideCompiled = ts.transpileModule(chestGuideSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function collectText(node) {
  if (typeof node === 'string' || typeof node === 'number') return [String(node)];
  if (Array.isArray(node)) return node.flatMap(collectText);
  if (!node || typeof node !== 'object') return [];
  const props = node.props ?? {};
  return [
    ...collectText(props.children),
    ...collectText(props.footer),
    ...collectText(props.title),
    ...collectText(props.description),
  ];
}

function mountChestGuide(gachaState) {
  const slots = [];
  const effects = [];
  let cursor = 0;
  const storage = new Map();
  const exported = {};

  runInNewContext(`${chestGuideCompiled}\nexports.ChestGuideDialog = ChestGuideDialog;`, {
    exports: exported,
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
          useSyncExternalStore: () => gachaState,
        };
      }
      if (name === 'next/link') return { default: 'Link' };
      if (name === '@/components/ui/dialog') return { Dialog: 'Dialog' };
      if (name === '@/components/ui/button') return { Button: 'Button' };
      if (name === '@/lib/local-store') {
        return {
          getCurrentUser: () => ({ role: 'student', studentId: 's-1', username: 'an' }),
          safeLocalStorageGet: (k) => storage.get(k) ?? null,
          safeLocalStorageSet: (k, v) => void storage.set(k, v),
        };
      }
      if (name === '@/lib/gacha/store') {
        return {
          getGachaState: () => gachaState,
          refreshGachaState: async () => gachaState,
          subscribeGacha: () => () => {},
        };
      }
      return {};
    },
  });

  const render = () => {
    cursor = 0;
    const tree = exported.ChestGuideDialog({ context: 'lobby' });
    effects.splice(0).forEach((fn) => fn());
    return tree;
  };
  render();
  return render();
}

test('SANDBOX_CARDS contains the dedicated 2-word deck (apple, brave)', () => {
  assert.equal(SANDBOX_CARDS.length, 2);
  assert.deepEqual(
    SANDBOX_CARDS.map((c) => c.word),
    ['apple', 'brave'],
  );
  for (const card of SANDBOX_CARDS) {
    assert.ok(card.id.startsWith('sandbox-'));
    assert.ok(card.phonetic.length > 0);
    assert.ok(card.meaning.length > 0);
    assert.ok(card.example.length > 0);
  }
});

test('SandboxBattleTrainer is strictly isolated from submission, vocab progress, and reward APIs and provides skip controls', () => {
  const forbiddenPatterns = [
    '/api/v1/submissions',
    '/api/v1/vocab-progress',
    'awardBattle',
    'submitAssignment',
    'submitVocabularyAssignment',
    'submitVocab',
    'submitQuiz',
    'submitRewrite',
    'submitPdfAssignment',
    'finishVocabularySession',
  ];
  for (const pattern of forbiddenPatterns) {
    assert.equal(
      sandboxSource.includes(pattern),
      false,
      `SandboxBattleTrainer must never call or reference "${pattern}"`,
    );
  }

  assert.match(sandboxSource, /Bỏ qua Sân Tập/);
  assert.match(sandboxSource, /Không nhắc lại hướng dẫn/);
  assert.match(sandboxSource, /updateOnboarding\(\{\s*sandboxDismissed:\s*true\s*\}\)/);
  assert.match(sandboxSource, /updateOnboarding\(\{\s*sandboxCompleted:\s*true\s*\}\)/);
  assert.match(sandboxSource, /lobbyTourCompleted:\s*true[\s\S]*sandboxDismissed:\s*true/);
});

test('ChestGuideDialog hides "Để sau" when starterLeft > 0 or cards.length === 0, and shows it once starter chests are complete', () => {
  const withStarterLeft = mountChestGuide({ starterLeft: 2, freeThuong: 0, freeKhamPha: 0, cards: [{ heroId: 'a', star: 1, mp: 0 }] });
  assert.equal(withStarterLeft.props.open, true);
  assert.equal(collectText(withStarterLeft).includes('Để sau'), false);

  const withZeroHeroes = mountChestGuide({ starterLeft: 0, freeThuong: 1, freeKhamPha: 0, cards: [] });
  assert.equal(withZeroHeroes.props.open, true);
  assert.equal(collectText(withZeroHeroes).includes('Để sau'), false);

  const unlockedWithFreeChest = mountChestGuide({ starterLeft: 0, freeThuong: 1, freeKhamPha: 0, cards: [{ heroId: 'a', star: 1, mp: 0 }] });
  assert.equal(unlockedWithFreeChest.props.open, true);
  assert.equal(collectText(unlockedWithFreeChest).includes('Để sau'), true);
});
