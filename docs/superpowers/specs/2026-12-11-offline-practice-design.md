# Offline practice mode (short design)

## Intent
Students can open the Practice area and do exercises with no network, or while the backend is waking
(the proxy waits up to 55s). Nothing is saved or synced while offline.

## Goals
- App shell and practice assets load offline after one prior online visit.
- Practice list/exercises render from the existing IndexedDB bootstrap cache when `/api/bootstrap` fails or is slow.
- Writes (submissions, scores, XP, gamification) are skipped silently offline: no queue, no error toast.
- A banner says "Đang offline, kết quả sẽ không được lưu".
- Exercises needing the server (grammar PDF, AI feedback, speech transcription) are disabled with a "Cần mạng" label.

## Non-goals / anti-goals
- No background sync, no offline queue, no conflict handling.
- No new dependencies (no Serwist/next-pwa).
- Must never show a stale or fake result as if it were saved.

## Approaches
A. Hand-written service worker + existing IndexedDB cache (chosen). Least risk, no build changes.
B. Serwist/next-pwa: extra dependency and webpack config with Next 14 standalone; rejected.
C. Only tolerate slow server, no real offline: does not cover no-network; rejected.

## Design
- `public/sw.js`: precache nothing at install; runtime cache-first for `/_next/static`, fonts, sprites, audio;
  network-first with cache fallback for student page navigations; never cache `/api/*`.
- `src/lib/sw-register.ts` + a small client component in `layout.tsx` registers it (production only).
- `src/hooks/useOnlineStatus.ts` (navigator.onLine + online/offline events) and an offline banner.
- `bffFetch`: on network failure while offline, mutations resolve as no-ops via an `offlineSkippable` option
  used by the write call sites; reads still throw so callers fall back to cache.
- `local-store` bootstrap: on failure/timeout use `readBootstrapCache`.
- Exercise gating: a `requiresNetwork` flag per exercise type drives the disabled/"Cần mạng" state.

## Left to the builder
Exact cache names/versioning, timeout before falling back to cache, banner styling, tests for the hook and bffFetch skip.
