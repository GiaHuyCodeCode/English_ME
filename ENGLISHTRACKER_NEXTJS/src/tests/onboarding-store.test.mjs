import assert from 'node:assert/strict';
import test from 'node:test';

const mem = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });

const calls = [];
let nextPutResponse = null;
let resolvePendingPut = null;

globalThis.fetch = (url, init = {}) => {
  const method = (init.method || 'GET').toUpperCase();
  const body = init.body ? JSON.parse(init.body) : null;
  calls.push({ url: String(url), method, body });
  if (resolvePendingPut) {
    return new Promise((resolve) => {
      const done = resolvePendingPut;
      resolvePendingPut = null;
      done((resp) => resolve(new Response(JSON.stringify(resp), { status: 200 })));
    });
  }
  return Promise.resolve(new Response(JSON.stringify(nextPutResponse ?? {}), { status: 200 }));
};

const onboardingStore = await import('../lib/onboarding/store.ts');
const { HELP_TOPICS, getHelpTopic } = await import('../lib/onboarding/help-topics.ts');
const { HERO_FORM_MILESTONES } = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
const { REVIEW_INTERVALS } = await import('../lib/domain-utils.ts');

function clearAll() {
  mem.clear();
  calls.length = 0;
  nextPutResponse = null;
  resolvePendingPut = null;
  onboardingStore.resetLocalOnboarding();
}

test('applyBootstrapOnboarding, hydrateOnboardingFromLocal, and resetLocalOnboarding manage student state & localStorage', () => {
  clearAll();
  const events = [];
  const unsub = onboardingStore.subscribeOnboarding(() => events.push(onboardingStore.getOnboardingState()));

  onboardingStore.applyBootstrapOnboarding('stu-1', {
    onboardingVersion: 2,
    lobbyTourCompleted: true,
    lobbyTourDismissed: false,
    sandboxCompleted: false,
    sandboxDismissed: false,
    dismissedGuides: ['coins', 'coins', 'BAD_UPPER'],
    updatedAt: '2026-12-16T03:00:00Z',
  });

  assert.equal(onboardingStore.getActiveOnboardingStudentId(), 'stu-1');
  const applied = onboardingStore.getOnboardingState();
  assert.equal(applied.onboardingVersion, 2);
  assert.equal(applied.lobbyTourCompleted, true);
  assert.deepEqual(applied.dismissedGuides, ['coins']);
  assert.equal(onboardingStore.isGuideDismissed('coins'), true);

  const stored = JSON.parse(mem.get('et-onboarding:v1:stu-1'));
  assert.equal(stored.lobbyTourCompleted, true);
  assert.deepEqual(stored.dismissedGuides, ['coins']);

  onboardingStore.resetLocalOnboarding();
  assert.equal(onboardingStore.getActiveOnboardingStudentId(), null);
  assert.deepEqual(onboardingStore.getOnboardingState(), onboardingStore.DEFAULT_ONBOARDING_STATE);

  const hydrated = onboardingStore.hydrateOnboardingFromLocal('stu-1');
  assert.equal(onboardingStore.getActiveOnboardingStudentId(), 'stu-1');
  assert.equal(hydrated.lobbyTourCompleted, true);
  assert.deepEqual(hydrated.dismissedGuides, ['coins']);

  // Missing localStorage for another student resets cleanly to defaults
  const fresh = onboardingStore.hydrateOnboardingFromLocal('stu-2');
  assert.deepEqual(fresh, onboardingStore.DEFAULT_ONBOARDING_STATE);
  assert.ok(events.length >= 3);
  unsub();
});

test('updateOnboarding applies optimistic update immediately, PUTs /api/students/me/onboarding, and syncs localStorage', async () => {
  clearAll();
  onboardingStore.applyBootstrapOnboarding('stu-1', {
    onboardingVersion: 1,
    lobbyTourCompleted: false,
    lobbyTourDismissed: false,
    sandboxCompleted: false,
    sandboxDismissed: false,
    dismissedGuides: [],
    updatedAt: null,
  });

  let completePut;
  resolvePendingPut = (finish) => {
    completePut = finish;
  };

  const pendingPromise = onboardingStore.updateOnboarding(
    { lobbyTourCompleted: true, dismissGuide: 'heroes' },
    { studentId: 'stu-1' },
  );

  // Optimistic update visible before server responds
  assert.equal(onboardingStore.getOnboardingState().lobbyTourCompleted, true);
  assert.deepEqual(onboardingStore.getOnboardingState().dismissedGuides, ['heroes']);
  assert.equal(JSON.parse(mem.get('et-onboarding:v1:stu-1')).lobbyTourCompleted, true);

  completePut({
    onboardingVersion: 1,
    lobbyTourCompleted: true,
    lobbyTourDismissed: false,
    sandboxCompleted: false,
    sandboxDismissed: false,
    dismissedGuides: ['heroes'],
    updatedAt: '2026-12-16T03:05:00Z',
  });
  const saved = await pendingPromise;

  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'PUT');
  assert.equal(calls[0].url, '/api/students/me/onboarding');
  assert.deepEqual(calls[0].body, { lobbyTourCompleted: true, dismissGuide: 'heroes' });
  assert.equal(saved.updatedAt, '2026-12-16T03:05:00Z');
  assert.equal(JSON.parse(mem.get('et-onboarding:v1:stu-1')).updatedAt, '2026-12-16T03:05:00Z');
});

test('HELP_TOPICS exposes all 7 topics aligned with game constants and rules', () => {
  const ids = HELP_TOPICS.map((t) => t.id);
  assert.deepEqual(ids, ['coins', 'heroes', 'lobby', 'submit', 'arena', 'srs', 'shortcuts']);

  const heroes = getHelpTopic('heroes');
  const heroesText = heroes.sections.flatMap((s) => s.items).join(' ');
  assert.match(heroesText, /100 MP/);
  assert.match(heroesText, /400 MP/);
  assert.match(heroesText, /1\.000 MP/);

  const submit = getHelpTopic('submit');
  const submitText = [submit.summary, ...submit.sections.flatMap((s) => [s.heading, ...s.items])].join(' ');
  assert.match(submitText, /giữ điểm cao nhất/);
  assert.match(submitText, /Giáo viên có thể đánh dấu xong/);
  const allText = JSON.stringify(HELP_TOPICS);
  assert.doesNotMatch(allText, /KEPT_BEST|Auto-submit|attemptCount|Stage \d/, 'students must not read internal names');

  const arena = getHelpTopic('arena');
  const arenaText = arena.sections.flatMap((s) => s.items).join(' ');
  assert.ok(arenaText.includes(HERO_FORM_MILESTONES.join(' / ')), 'arena help must match HERO_FORM_MILESTONES [5,10,15,20]');
  assert.match(arenaText, /tạm tắt/i);

  const srs = getHelpTopic('srs');
  const srsText = srs.sections.flatMap((s) => s.items).join(' ');
  assert.ok(srsText.includes(REVIEW_INTERVALS.join(', ')), 'srs help must match REVIEW_INTERVALS [1,3,7,14,30]');

  const shortcuts = getHelpTopic('shortcuts');
  const shortcutKeys = (shortcuts.shortcuts ?? []).map((item) => item.keys);
  for (const expectedKey of ['Ctrl', 'Enter', 'Space', 'R', 'Esc']) {
    assert.ok(
      shortcutKeys.some((k) => k.includes(expectedKey)),
      `shortcuts help must include key ${expectedKey}`,
    );
  }
});
