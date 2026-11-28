'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { fetchSessionUser, getCurrentUser, hydrateFromBackend, UserSession } from '@/lib/local-store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserSession | null>(null);
  const [mounted, setMounted] = useState(false);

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

      if (!session) {
        setMounted(true);
        if (pathname !== '/login') {
          router.push('/login');
        }
        return;
      }

      if (pathname !== '/login') {
        if (!mounted) {
          await hydrateFromBackend();
        } else {
          void hydrateFromBackend();
        }
      }
      if (!active) return;
      setMounted(true);

      if (pathname === '/login') {
        router.push(session.role === 'admin' ? '/' : '/student');
      } else if (session.role === 'student' && (pathname === '/' || pathname.startsWith('/teacher'))) {
        router.push('/student');
      }
    })();

    return () => {
      active = false;
    };
  }, [pathname, router, mounted]);

  if (!mounted) return null;

  if (!user && pathname !== '/login') return null;

  return <>{children}</>;
}
