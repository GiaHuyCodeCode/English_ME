import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { ENABLE_RACE, buildHeroGateRedirect } from '../lib/hero-gate.ts';

const vocabPageSource = readFileSync(new URL('../app/student/vocabulary/page.tsx', import.meta.url), 'utf8');
const questLobbySource = readFileSync(new URL('../components/map/QuestLobby.tsx', import.meta.url), 'utf8');
const assignmentPageSource = readFileSync(new URL('../app/student/assignments/[id]/page.tsx', import.meta.url), 'utf8');

const compiled = ts.transpileModule(vocabPageSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const flush = () => new Promise((resolve) => setImmediate(resolve));

function mount(params, preview = { mode: 'dictation', deckVersion: 'deck-1', cards: [], opponents: [] }) {
  const slots = [];
  const effects = [];
  const starts = [];
  const finishes = [];
  const previewCalls = [];
  const pushes = [];
  let cursor = 0;
  const exported = {};
  const api = {
    getVocabularyRacePreview: async (...args) => {
      previewCalls.push(args);
      return preview;
    },
    startVocabularySession: async (...args) => {
      starts.push(args);
      return {
        id: 'session-1',
        mode: args[0],
        ranked: Boolean(args[3]?.ranked),
        cards: [{ id: 'word-1' }],
        opponents: preview.opponents,
      };
    },
    finishVocabularySession: async (...args) => {
      finishes.push(args);
      return { score: 100, answers: [], durationMs: 5000 };
    },
  };
  runInNewContext(`${compiled}\nexports.Content = StudentVocabularyPageContent;`, {
    exports: exported,
    AbortController,
    require: (name) => {
      if (name === 'react/jsx-runtime') return { Fragment, jsx, jsxs };
      if (name === 'react') {
        return {
          useState: (initial) => {
            const index = cursor++;
            slots[index] ??= { value: initial };
            return [
              slots[index].value,
              (value) => {
                slots[index].value = typeof value === 'function' ? value(slots[index].value) : value;
              },
            ];
          },
          useRef: (initial) => (slots[cursor++] ??= { current: initial }),
          useEffect: (fn, deps) => {
            const index = cursor++;
            if (!slots[index] || deps.some((value, i) => value !== slots[index].deps[i])) {
              slots[index]?.cleanup?.();
              slots[index] = { deps };
              effects.push(() => {
                slots[index].cleanup = fn();
              });
            }
          },
        };
      }
      if (name === 'next/navigation') {
        return {
          useSearchParams: () => new URLSearchParams(params),
          useRouter: () => ({ push: (href) => pushes.push(href), replace: (href) => pushes.push(href) }),
        };
      }
      if (name === '@/lib/local-store') {
        return {
          seedIfEmpty() {},
          getCurrentUser: () => ({ role: 'student', displayName: 'An' }),
          hydrateFromBackend: async () => true,
        };
      }
      if (name === '@/lib/vocab-review') return api;
      if (name === '@/lib/hero-gate') return { ENABLE_RACE, buildHeroGateRedirect };
      if (name === '@/lib/api-client') return { BffRequestError: class BffRequestError extends Error {} };
      return new Proxy({}, { get: (_, key) => key });
    },
  });
  return {
    starts,
    finishes,
    previewCalls,
    pushes,
    api,
    render() {
      cursor = 0;
      const tree = exported.Content();
      effects.splice(0).forEach((fn) => fn());
      return tree;
    },
  };
}

function elements(tree, type) {
  if (Array.isArray(tree)) return tree.flatMap((child) => elements(child, type));
  if (!tree?.props) return [];
  return [...(tree.type === type ? [tree] : []), ...elements(tree.props.children, type)];
}

function textContent(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textContent).join(' ');
  if (!node?.props) return '';
  return textContent(node.props.children);
}

test('Race feature is disabled across QuestLobby, assignments/[id], and hero-gate', () => {
  assert.equal(ENABLE_RACE, false);
  assert.equal(questLobbySource.includes('?race=1'), false, 'QuestLobby must not link to ?race=1');
  assert.equal(/\bvocabulary:\s*\{/.test(questLobbySource), false, 'QuestLobby must not register a vocabulary race station');
  assert.match(assignmentPageSource, /import\s+\{[^}]*ENABLE_RACE[^}]*\}\s+from\s+'@\/lib\/hero-gate'/);
  assert.match(assignmentPageSource, /enableAssignedRace=\{ENABLE_RACE\}/);
});

test('?race=1 on /student/vocabulary shows disabled-race notice without fetching race preview or starting a race', async () => {
  const page = mount({ race: '1', mode: 'test', opponentId: 'rival-1' });
  page.render();
  await flush();
  const tree = page.render();

  assert.equal(elements(tree, 'VocabularyRacePreview').length, 0);
  assert.equal(page.previewCalls.length, 0);
  assert.equal(page.starts.length, 0);

  const renderedText = textContent(tree);
  assert.match(renderedText, /Đấu trường tốc độ tạm tắt/);

  const srsBtn = elements(tree, 'Button').find((b) => textContent(b).includes('Sang Ôn từ đến hạn (SRS)'));
  assert.ok(srsBtn, 'Expected button redirecting to normal SRS review');
  srsBtn.props.onClick();
  assert.deepEqual(page.pushes, ['/student/vocabulary']);
});

test('due-word SRS review on /student/vocabulary continues to start an unranked dictation session', async () => {
  const page = mount({});
  const tree = page.render();
  const startBtn = elements(tree, 'Button').find((button) => textContent(button).includes('Bắt đầu ôn tập'));
  assert.ok(startBtn, 'Expected Bắt đầu ôn tập button');
  startBtn.props.onClick();
  await flush();

  assert.equal(page.starts[0][0], 'dictation');
  assert.equal(page.starts[0][3], undefined);

  const exercise = elements(page.render(), 'VocabularyExercise')[0];
  assert.equal(exercise.props.isPracticeOnly, true);
  assert.equal(exercise.props.initialMode, 'dictation');

  const answers = [{ cardId: 'word-1', attempts: ['hello'] }];
  exercise.props.onSubmit(null, null, null, { answers, milestonesMs: [5000] });
  await flush();
  assert.equal(page.finishes[0][0], 'session-1');
  assert.equal(page.finishes[0][1], answers);
  assert.equal(elements(page.render(), 'VocabularyExercise')[0].props.score, 100);
});
