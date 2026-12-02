'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  fetchSessionUser,
  getCurrentUser,
  hydrateFromBackend,
  restoreFromBootstrapCache,
  UserSession,
} from '@/lib/local-store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserSession | null>(null);
  const [mounted, setMounted] = useState(false);
  const hydratedRef = useRef(false);

  const isTeacherLogin = pathname === '/teacher/login';
  const isStudentLogin = pathname === '/login';
  const isLobbyRoot = pathname === '/';
  const isTeacherArea = pathname?.startsWith('/teacher') && !isTeacherLogin;
  const isPublicAuthPage = isTeacherLogin || isStudentLogin || isLobbyRoot;

  useEffect(() => {
    let active = true;
    const cached = getCurrentUser();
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
        if (!hydratedRef.current) {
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
          if (!hydratedRef.current) {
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

      if (!hydratedRef.current) {
        hydratedRef.current = true;
        await hydrateFromBackend();
      } else {
        void hydrateFromBackend();
      }
      if (!active) return;
      setMounted(true);
    })();

    return () => {
      active = false;
    };
  }, [pathname, router, isTeacherArea, isTeacherLogin, isStudentLogin, isLobbyRoot]);

  if (!mounted) return null;

  if (isTeacherArea && user?.role !== 'admin') return null;
  if (!isTeacherArea && !isPublicAuthPage && user?.role !== 'student') return null;

  return <>{children}</>;
}
