'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { fetchSessionUser, getCurrentUser, hydrateFromBackend, UserSession } from '@/lib/local-store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserSession | null>(null);
  const [mounted, setMounted] = useState(false);

  const isTeacherLogin = pathname === '/teacher/login';
  const isStudentLogin = pathname === '/login';
  const isTeacherArea = pathname?.startsWith('/teacher') && !isTeacherLogin;
  const isPublicAuthPage = isTeacherLogin || isStudentLogin;

  useEffect(() => {
    let active = true;
    const cached = getCurrentUser();
    if (cached) {
      setUser(cached);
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
        if (!mounted) await hydrateFromBackend();
        else void hydrateFromBackend();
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

      // Student routes (/, /student/*): NEVER auto-redirect to /teacher even if an admin cookie exists
      if (!session || session.role !== 'student') {
        setMounted(true);
        router.push('/login');
        return;
      }

      if (!mounted) {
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
  }, [pathname, router, mounted, isTeacherArea, isTeacherLogin, isStudentLogin]);

  if (!mounted) return null;

  if (isTeacherArea && user?.role !== 'admin') return null;
  if (!isTeacherArea && !isPublicAuthPage && user?.role !== 'student') return null;

  return <>{children}</>;
}
