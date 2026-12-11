# Offline Practice Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Students can open Practice and do exercises with no network or while the backend wakes, without saving or syncing anything.

**Architecture:** A hand-written service worker caches static assets and student page navigations. The existing IndexedDB bootstrap cache feeds data when the network fails. A small offline policy module decides which exercises need a network and which writes are skipped silently.

**Tech Stack:** Next.js 14 (standalone), React 18, TypeScript, `node --test` (tests in `ENGLISHTRACKER_NEXTJS/src/tests/*.test.mjs`, run with `npm test` from `ENGLISHTRACKER_NEXTJS`).

**Spec:** `docs/superpowers/specs/2026-12-11-offline-practice-design.md`

## Global Constraints

- No new dependencies (no Serwist / next-pwa).
- No offline queue, no background sync, no persistence of offline results.
- Never cache `/api/*` in the service worker.
- Offline banner copy exactly: `Đang offline, kết quả sẽ không được lưu`.
- Network-only exercises show label exactly: `Cần mạng`.
- Service worker registers in production only.
- UI copy is Vietnamese; follow existing code style (no comments restating code).

## Review Focus

- Offline with an expired/never-visited cache: the app must show a clear "cần kết nối lần đầu" message, not a blank page.
- Student is offline and the server returns 401 online later: offline fallback must never log the user out or clear the session mirror.
- Network flaps (online event fires mid-exercise): banner disappears, no duplicate writes, no crash.
- Server cold start (request pending ~55s, `navigator.onLine` true): the practice list must appear from cache after a short timeout, not after 58s.
- Offline write skip must not hide real server errors (HTTP 4xx/5xx while online still throw).

---

### Task 1: Offline policy module

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/lib/offline.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/offline-policy.test.mjs`

**Interfaces:**
- Produces:
  - `requiresNetwork(type: AssignmentType): boolean` — true only for `'grammar'` (PDF via `/api/proxy-pdf`).
  - `isNetworkFailure(err: unknown): boolean` — true for fetch `TypeError`, `AbortError`/`TimeoutError` DOMException-like errors (by `name`), false for `BffRequestError` (any HTTP status).
  - `isOffline(): boolean` — `typeof navigator !== 'undefined' && navigator.onLine === false`.
  - `const OFFLINE_BANNER_TEXT`, `const NEEDS_NETWORK_LABEL` with the exact copy from Global Constraints.

- [ ] **Step 1: Write failing tests** in `offline-policy.test.mjs`: `requiresNetwork('grammar') === true`; all other `AssignmentType` values false; `isNetworkFailure(new TypeError('Failed to fetch')) === true`; `isNetworkFailure({name:'TimeoutError'}) === true`; `isNetworkFailure(new BffRequestError('x', 500)) === false` (import from `../lib/api-client.ts`); `isNetworkFailure(new BffRequestError('x', 401)) === false`; constants equal the exact copy.
- [ ] **Step 2: Run** `npm test -- --test-name-pattern offline` expecting FAIL (module missing).
- [ ] **Step 3: Implement** `src/lib/offline.ts` per Interfaces.
- [ ] **Step 4: Run** the test file; expect PASS.
- [ ] **Step 5: Commit** `feat(offline): add offline policy helpers`.

### Task 2: Offline-aware writes and reads in the data layer

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/lib/api-client.ts` (`bffFetch`)
- Modify: `ENGLISHTRACKER_NEXTJS/src/lib/local-store.ts` (`fetchSessionUser` ~L283-312, `hydrateFromBackend` ~L536)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/offline-data.test.mjs`

**Interfaces:**
- Consumes: `isNetworkFailure`, `isOffline` from Task 1.
- Produces:
  - `bffFetch(path, init & { skipWhenOffline?: boolean })`: when `skipWhenOffline` is true and the call fails with `isNetworkFailure` (or `isOffline()` is true up front), resolve `undefined as T` instead of throwing. Without the flag behavior is unchanged. HTTP error statuses always throw.
  - `fetchSessionUser`: on `isNetworkFailure(error)` return the existing cached session (`cachedSessionUser ?? getCurrentUser()`) instead of throwing, and do NOT clear the session mirror. Only a real 401 clears it.
  - `hydrateFromBackend`: when the request fails with a network failure, call `restoreFromBootstrapCache(cachedSessionUser || getCurrentUser())` and return its result.

- [ ] **Step 1: Write failing tests** (stub `globalThis.fetch`): flagged POST rejecting with `TypeError` resolves `undefined`; unflagged POST rejects; flagged POST answered with HTTP 500 still rejects with `BffRequestError`; `fetchSessionUser()` with fetch rejecting `TypeError` and a seeded cached user returns that user; with 401 returns `null` and clears the mirror.
- [ ] **Step 2: Run** the file; expect FAIL.
- [ ] **Step 3: Implement** the three changes above. Transient retry delays must not delay the offline fallback when `isOffline()` is true: skip retries in that case.
- [ ] **Step 4: Apply `skipWhenOffline: true`** to the write call sites in `local-store.ts` only: submissions create/update, `/api/vocabulary/sync`, `/api/vocab-progress/*`, `/api/sr/publish`, `/api/gamification/*`. Do not touch auth, teacher or assignment-management calls.
- [ ] **Step 5: Run** `npm test`; expect all PASS.
- [ ] **Step 6: Commit** `feat(offline): skip writes and fall back to cached session/data when offline`.

### Task 3: Cold-start fallback timeout

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/layout/AuthGuard.tsx`
- Modify: `ENGLISHTRACKER_NEXTJS/src/lib/local-store.ts` (export a helper)
- Test: extend `offline-data.test.mjs`

**Interfaces:**
- Produces: `const COLD_START_CACHE_FALLBACK_MS = 4000` exported from `local-store.ts`.
- Behavior: in `AuthGuard`, when a cached user exists and the session/hydrate request is still pending after `COLD_START_CACHE_FALLBACK_MS`, mark `mounted` true using the bootstrap cache (the existing `restoreFromBootstrapCache` path already exists; ensure it is also triggered by this timer, not only at effect start). Fresh data still replaces cache when it lands. Show the banner from Task 4 as "Đang kết nối máy chủ…" is NOT required; keep the page silent.

- [ ] **Step 1: Failing test:** with fake timers, a never-resolving `fetch` and a seeded bootstrap cache, `restoreFromBootstrapCache` data is applied by `COLD_START_CACHE_FALLBACK_MS` (assert store getter returns cached assignments).
- [ ] **Step 2: Run, expect FAIL. Step 3: Implement. Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** `feat(offline): show cached practice while the server wakes`.

### Task 4: Online status hook and banner

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/hooks/useOnlineStatus.ts`
- Create: `ENGLISHTRACKER_NEXTJS/src/components/layout/OfflineBanner.tsx`
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/layout/MainLayout.tsx` (render `<OfflineBanner />` above content)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/online-status.test.mjs`

**Interfaces:**
- Produces: `useOnlineStatus(): boolean` (true when online; subscribes to window `online`/`offline`; initial value from `navigator.onLine`, `true` on server). `OfflineBanner` renders `role="status"` with `OFFLINE_BANNER_TEXT` only when offline.

- [ ] **Step 1: Failing test** following the hook-stub style in `tests/` (transpile + fake React hooks): initial offline value false; dispatching `offline` then `online` events toggles the value; listeners are removed on cleanup.
- [ ] **Step 2: Run, expect FAIL. Step 3: Implement. Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** `feat(offline): offline banner`.

### Task 5: Gate network-only exercises

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/components/map/QuestLobby.tsx` (practice station list)
- Modify: `ENGLISHTRACKER_NEXTJS/src/app/student/assignments/[id]/page.tsx` (guard on direct visit)
- Test: extend `ENGLISHTRACKER_NEXTJS/src/tests/practice-href.test.mjs` is NOT used; add `offline-gating.test.mjs`

**Interfaces:**
- Consumes: `requiresNetwork`, `NEEDS_NETWORK_LABEL`, `useOnlineStatus`.
- Behavior: when offline, a practice item with `requiresNetwork(a.type)` is rendered disabled with the label `Cần mạng` and is not a link. On a direct visit to such an assignment while offline, render a short message with the same label and a link back to the lobby instead of the exercise.

- [ ] **Step 1: Failing test:** a pure helper `getPracticeAvailability(type, online): 'ready' | 'needs-network'` in `offline.ts` returns `'needs-network'` only for `('grammar', false)`; add this export to Task 1's module and test it here.
- [ ] **Step 2: Run, expect FAIL. Step 3: Implement helper and wire the two components. Step 4: Run `npm test`, expect PASS.**
- [ ] **Step 5: Commit** `feat(offline): lock network-only exercises when offline`.

### Task 6: Service worker and registration

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/public/sw.js`
- Create: `ENGLISHTRACKER_NEXTJS/src/components/layout/ServiceWorkerRegister.tsx`
- Modify: `ENGLISHTRACKER_NEXTJS/src/app/layout.tsx` (render `<ServiceWorkerRegister />` inside `<body>`)
- Modify: `ENGLISHTRACKER_NEXTJS/next.config.mjs` (header `Cache-Control: no-cache` and `Service-Worker-Allowed: /` for `/sw.js`)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/sw-routing.test.mjs`

**Interfaces:**
- Produces in `sw.js`, also exported via `if (typeof module !== 'undefined') module.exports = { chooseStrategy, CACHE_NAME }`:
  - `CACHE_NAME = 'et-offline-v1'`
  - `chooseStrategy(request: { method: string, mode: string, url: string }): 'cache-first' | 'network-first' | 'bypass'`
    - non-GET → `bypass`; same-origin `/api/` → `bypass`; `/_next/static/`, `/fonts/`, images, audio, `.woff2` → `cache-first`; `mode === 'navigate'` for `/student`, `/`, `/login` paths → `network-first`; everything else `bypass`.
- `activate` deletes caches whose name starts with `et-offline-` but differs from `CACHE_NAME`. Network-first uses a 4000 ms timeout before falling back to cache (matches `COLD_START_CACHE_FALLBACK_MS`). Navigations with no cache entry and no network respond with a minimal HTML page saying `Cần kết nối mạng lần đầu để dùng chế độ offline`.
- `ServiceWorkerRegister`: client component, registers `/sw.js` when `process.env.NODE_ENV === 'production'` and `'serviceWorker' in navigator`; renders `null`.

- [ ] **Step 1: Failing test** `chooseStrategy`: `/api/bootstrap` GET → `bypass`; POST anything → `bypass`; `/_next/static/chunks/a.js` → `cache-first`; navigation to `/student/assignments/1` → `network-first`; navigation to `/teacher` → `bypass`.
- [ ] **Step 2: Run, expect FAIL. Step 3: Implement `sw.js` and registration. Step 4: Run `npm test`, expect PASS.**
- [ ] **Step 5: Manual check** (Playwright, production build): `npm run build && npm start`, log in as a student online, open Practice, go offline via `context.setOffline(true)`, reload `/student/...`; expected: page loads, banner shows, an exercise can be completed, no error screen.
- [ ] **Step 6: Commit** `feat(offline): service worker for static assets and student pages`.

### Task 7: Verification

- [ ] Run `npm test` and `npm run lint` and `npm run build` from `ENGLISHTRACKER_NEXTJS`; all must pass.
- [ ] Repeat the Task 6 Playwright scenario for: offline from cold cache (shows the first-time message), grammar exercise (shows `Cần mạng`), online → offline → online flip mid-exercise (banner toggles, no crash).
- [ ] Commit any fixes, push `feat/offline-practice`.
