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
  const [sessionError, setSessionError] = useState('');
  const [request, setRequest] = useState(0);
  const hydratedRef = useRef(false);

  const isTeacherLogin = pathname === '/teacher/login';
  const isStudentLogin = pathname === '/login';
  const isLobbyRoot = pathname === '/';
  const isTeacherArea = pathname?.startsWith('/teacher') && !isTeacherLogin;
  const isPublicAuthPage = isTeacherLogin || isStudentLogin || isLobbyRoot;

  useEffect(() => {
    let active = true;
    setSessionError('');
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
    })().catch((error: unknown) => {
      if (!active) return;
      setSessionError(error instanceof Error && error.name === 'TypeError'
        ? 'Không có kết nối mạng. Hãy kết nối mạng một lần để dùng chế độ offline.'
        : error instanceof Error && error.name !== 'TimeoutError'
          ? error.message : 'Máy chủ chưa phản hồi. Vui lòng thử lại.');
      setMounted(true);
    });

    return () => {
      active = false;
    };
  }, [pathname, router, isTeacherArea, isTeacherLogin, isStudentLogin, isLobbyRoot, request]);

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

  return <>{children}</>;
}

/** Waiting screen that explains a slow start instead of looking frozen. */
function SessionWait() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div role="status" className="mx-auto max-w-md space-y-3 p-6 text-center">
      <p>Đang xác nhận phiên đăng nhập với máy chủ…</p>
      <progress className="block h-2 w-full accent-[#754925]" aria-label="Đang chờ máy chủ" />
      {seconds >= 8 && (
        <p className="text-xs">Máy chủ đang khởi động ({seconds} giây). Thường mất 30–90 giây sau khi cập nhật phiên bản mới, trang sẽ tự vào.</p>
      )}
    </div>
  );
}
