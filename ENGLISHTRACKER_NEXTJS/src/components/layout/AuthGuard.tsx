'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ServerWakeLoader } from '@/components/brand/ServerWakeLoader';
import { probeBackend, waitForBackend } from '@/lib/backend-wake';
import { isServerWaking } from '@/lib/offline';
import {
  fetchSessionUser,
  getCurrentUser,
  hydrateFromBackend,
  getAssignments,
  restoreFromBootstrapCache,
  UserSession,
} from '@/lib/local-store';

/** Away from the app for this long, the backend may have fallen asleep. */
const RESUME_AFTER_MS = 4 * 60_000;

// Runs before the first paint in the browser, so a returning student never sees the lobby flash before the loader.
const useBeforePaint = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserSession | null>(null);
  const [mounted, setMounted] = useState(false);
  const [sessionError, setSessionError] = useState('');
  const [request, setRequest] = useState(0);
  const hydratedRef = useRef(false);
  // The backend sleeps when nobody uses it. A returning student (one with a saved session) waits behind the loading
  // screen until it answers; nothing on the lobby or in a lesson can work before that.
  const awakeRef = useRef(false);
  const [waking, setWaking] = useState(false);
  const [resuming, setResuming] = useState(false);

  const isTeacherLogin = pathname === '/teacher/login';
  const isStudentLogin = pathname === '/login';
  const isLobbyRoot = pathname === '/' || pathname === '/dev-race';
  const isTeacherArea = pathname?.startsWith('/teacher') && !isTeacherLogin;
  const isPublicAuthPage = isTeacherLogin || isStudentLogin || isLobbyRoot;
  const isOfflinePracticeRoute = /^\/student\/(?:lessons|dictation)\/[^/]+\/?$/.test(pathname || '');

  useBeforePaint(() => {
    if (getCurrentUser() && !awakeRef.current && pathname !== '/teacher/login' && pathname !== '/login') setWaking(true);
    // Someone not signed in yet gets the backend warming up while they type their name.
    else if (!getCurrentUser()) void probeBackend();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    setSessionError('');
    const cached = getCurrentUser();
    const needsWake = !!cached && !awakeRef.current && !isTeacherLogin && !isStudentLogin;
    const waitThenRetry = () => {
      setWaking(true);
      void waitForBackend({ isCancelled: () => !active }).then((state) => {
        if (!active || state === 'cancelled') return;
        awakeRef.current = true;
        setWaking(false);
        setRequest((n) => n + 1);
      });
    };
    if (needsWake) {
      waitThenRetry();
      return () => { active = false; };
    }
    setWaking(false);
    if (cached) {
      setUser(cached);
    }

    const routeNeedsData =
      !!cached &&
      ((isTeacherArea && cached.role === 'admin') ||
        (!isTeacherArea && !isTeacherLogin && !isStudentLogin && cached.role === 'student'));
    if (!hydratedRef.current && routeNeedsData) {
      // Load data in parallel with the session check instead of after it (the cookie authorizes both).
      void hydrateFromBackend();
      // Paint right away from the on-device copy of the last load; fresh data replaces it when it lands.
      void restoreFromBootstrapCache(cached).then((ok) => {
        if (ok && active) {
          hydratedRef.current = true;
          setMounted(true);
        }
      });
    }

    (async () => {
      const session = await fetchSessionUser();
      if (!active) return;
      setUser(session);

      // Separate Teacher Admin Portal (/teacher/*) from Student Quest World (/, /login, /student/*)
      if (isTeacherArea) {
        if (!session || session.role !== 'admin') {
          setMounted(true);
          router.push('/teacher/login');
          return;
        }
        if (!hydratedRef.current || getAssignments(true).length === 0) {
          hydratedRef.current = true;
          await hydrateFromBackend();
        } else {
          void hydrateFromBackend();
        }
        if (!active) return;
        setMounted(true);
        return;
      }

      if (isTeacherLogin) {
        setMounted(true);
        if (session?.role === 'admin') {
          router.push('/teacher');
        }
        return;
      }

      if (isStudentLogin) {
        setMounted(true);
        if (session?.role === 'student') {
          router.push('/');
        }
        return;
      }

      if (isLobbyRoot) {
        if (session?.role === 'student') {
          if (!hydratedRef.current || getAssignments(true).length === 0) {
            hydratedRef.current = true;
            await hydrateFromBackend();
          } else {
            void hydrateFromBackend();
          }
        }
        if (!active) return;
        setMounted(true);
        return;
      }

      // Student sub-routes (/student/*): NEVER auto-redirect to /teacher even if an admin cookie exists
      if (!session || session.role !== 'student') {
        setMounted(true);
        router.push('/');
        return;
      }

      if (!hydratedRef.current || getAssignments(true).length === 0) {
        hydratedRef.current = true;
        await hydrateFromBackend();
      } else {
        void hydrateFromBackend();
      }
      if (!active) return;
      setMounted(true);
    })().catch((error: unknown) => {
      if (!active) return;
      if (isOfflinePracticeRoute && cached?.role === 'student') {
        setUser(cached);
        setSessionError('');
        setMounted(true);
        return;
      }
      // The server is only busy or starting: wait and reconnect by itself instead of asking the user to press retry.
      if (isServerWaking(error) && !isPublicAuthPage) {
        waitThenRetry();
        return;
      }
      setSessionError(error instanceof Error && error.name === 'TypeError'
        ? 'Không có kết nối mạng. Hãy kết nối mạng một lần để dùng chế độ offline.'
        : error instanceof Error && error.name !== 'TimeoutError'
          ? error.message : 'Máy chủ chưa phản hồi. Vui lòng thử lại.');
      setMounted(true);
    });

    return () => {
      active = false;
    };
  }, [pathname, router, isTeacherArea, isTeacherLogin, isStudentLogin, isLobbyRoot, isPublicAuthPage, isOfflinePracticeRoute, request]);

  // Coming back to the app after a while (the phone was locked, the tab was in the background) the backend may have
  // gone to sleep again: check it, and cover the screen with the loader only if it does not answer quickly.
  useEffect(() => {
    let hiddenAt = 0;
    let busy = false;
    const check = async () => {
      if (busy || !getCurrentUser() || isTeacherLogin || isStudentLogin) return;
      busy = true;
      const slow = setTimeout(() => setResuming(true), 1200);
      try {
        const state = await probeBackend();
        if (state !== 'up') await waitForBackend();
        void fetchSessionUser(true).catch(() => undefined);
        void hydrateFromBackend();
      } finally {
        clearTimeout(slow);
        setResuming(false);
        busy = false;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
      if (hiddenAt && Date.now() - hiddenAt > RESUME_AFTER_MS) void check();
      hiddenAt = 0;
    };
    const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) void check(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [isTeacherLogin, isStudentLogin]);

  if (waking) return <ServerWakeLoader title="Nhà Mê đang thức dậy…" />;

  if (sessionError && !isPublicAuthPage) return (
    <div role="alert" className="tower-paper mx-auto my-12 max-w-lg space-y-4 p-6 text-[var(--tower-ink)]">
      <h1 className="text-lg font-bold">Chưa xác nhận được phiên đăng nhập</h1>
      <p className="text-sm">{sessionError}</p>
      <p className="text-sm">Phiên đăng nhập của bạn chưa bị xóa. Kết nối lại để tiếp tục.</p>
      <button type="button" className="tower-cta px-4 py-2" onClick={() => { setMounted(false); setRequest(value => value + 1); }}>Thử lại kết nối</button>
    </div>
  );

  if (!mounted && !isPublicAuthPage) return <SessionWait />;

  if (isTeacherArea && user?.role !== 'admin') return null;
  if (!isTeacherArea && !isPublicAuthPage && user?.role !== 'student') return null;

  return (
    <>
      {children}
      {resuming && <div className="fixed inset-0 z-[200]"><ServerWakeLoader title="Nhà Mê đang thức dậy…" /></div>}
    </>
  );
}

/** Waiting screen that explains a slow start instead of looking frozen. */
function SessionWait() {
  return <ServerWakeLoader title="Đang xác nhận phiên đăng nhập…" />;
}
