import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';

const source = readFileSync(new URL('../app/student/vocabulary/page.tsx', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const flush = () => new Promise(resolve => setImmediate(resolve));

function mount(params, preview = { mode: 'dictation', deckVersion: 'deck-1', cards: [], opponents: [] }) {
  const slots = [];
  const effects = [];
  const starts = [];
  const finishes = [];
  let cursor = 0;
  const exported = {};
  const api = {
    getVocabularyRacePreview: async () => preview,
    startVocabularySession: async (...args) => {
      starts.push(args);
      return { id: 'session-1', mode: args[0], ranked: Boolean(args[3]?.ranked), cards: [{ id: 'word-1' }], opponents: preview.opponents };
    },
    finishVocabularySession: async (...args) => { finishes.push(args); return { score: 100, answers: [], durationMs: 5000 }; },
  };
  runInNewContext(compiled + '\nexports.Content = StudentVocabularyPageContent;', {
    exports: exported, AbortController,
    require: name => {
      if (name === 'react/jsx-runtime') return { Fragment, jsx, jsxs };
      if (name === 'react') return {
        useState: initial => {
          const index = cursor++;
          slots[index] ??= { value: initial };
          return [slots[index].value, value => { slots[index].value = typeof value === 'function' ? value(slots[index].value) : value; }];
        },
        useRef: initial => slots[cursor++] ??= { current: initial },
        useEffect: (fn, deps) => {
          const index = cursor++;
          if (!slots[index] || deps.some((value, i) => value !== slots[index].deps[i])) {
            slots[index]?.cleanup?.();
            slots[index] = { deps };
            effects.push(() => { slots[index].cleanup = fn(); });
          }
        },
      };
      if (name === 'next/navigation') return { useSearchParams: () => new URLSearchParams(params), useRouter: () => ({}) };
      if (name === '@/lib/local-store') return { seedIfEmpty() {}, getCurrentUser: () => ({ role: 'student', displayName: 'An' }), hydrateFromBackend: async () => true };
      if (name === '@/lib/vocab-review') return api;
      return new Proxy({}, { get: (_, key) => key });
    },
  });
  return {
    starts, finishes, api,
    render() {
      cursor = 0;
      const tree = exported.Content();
      effects.splice(0).forEach(fn => fn());
      return tree;
    },
  };
}

function elements(tree, type) {
  if (Array.isArray(tree)) return tree.flatMap(child => elements(child, type));
  if (!tree?.props) return [];
  return [...(tree.type === type ? [tree] : []), ...elements(tree.props.children, type)];
}

test('arena entry starts a ranked dictation session with the selected opponent and published deck, then saves results', async () => {
  const page = mount({ race: '1', mode: 'test', opponentId: 'rival-1' }) // arena has a single mode: a stray ?mode= is ignored;
  page.render();
  await flush();
  elements(page.render(), 'VocabularyRacePreview')[0].props.onStart();
  await flush();
  assert.equal(page.starts[0][0], 'dictation');
  assert.deepEqual({ ...page.starts[0][3] }, { ranked: true, opponentId: 'rival-1', deckVersion: 'deck-1' });
  const exercise = elements(page.render(), 'VocabularyExercise')[0];
  assert.equal(exercise.props.isPracticeOnly, false);
  assert.equal(exercise.props.initialMode, 'dictation');
  const answers = [{ cardId: 'word-1', attempts: ['hello'] }];
  exercise.props.onSubmit(null, null, null, { answers, milestonesMs: [5000] });
  await flush();
  assert.equal(page.finishes[0][0], 'session-1');
  assert.equal(page.finishes[0][1], answers);
  assert.deepEqual(page.finishes[0][2], [5000]);
  assert.equal(elements(page.render(), 'VocabularyExercise')[0].props.score, 100);
});

test('arena with no published deck offers no start action or due-word fallback', async () => {
  const page = mount({ race: '1' }, { deckVersion: null, opponents: [] });
  page.render();
  await flush();
  const tree = page.render();
  assert.equal(elements(tree, 'VocabularyRacePreview').length, 0);
  assert.equal(elements(tree, 'Button').length, 0);
  assert.equal(page.starts.length, 0);
});

test('due-word review still starts an unranked dictation session', async () => {
  const page = mount({});
  const tree = page.render();
  elements(tree, 'Button').find(button => button.props.children === 'Bắt đầu ôn tập').props.onClick();
  await flush();
  assert.equal(page.starts[0][0], 'dictation');
  assert.equal(page.starts[0][3], undefined);
  assert.equal(elements(page.render(), 'VocabularyExercise')[0].props.isPracticeOnly, true);
});
