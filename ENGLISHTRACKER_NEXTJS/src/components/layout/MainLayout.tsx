'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Sidebar } from './Sidebar';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useSearchParams();

  const isTeacherLogin = pathname === '/teacher/login';
  const isTeacherRoute = pathname?.startsWith('/teacher') && !isTeacherLogin;
  const isFullBleedPage =
    pathname === '/' ||
    pathname === '/student' ||
    pathname === '/login' ||
    isTeacherLogin;

  // Pink Guava applies to the outer student pages only; the battle/exercise pages keep their own palette.
  const isOuterStudentZone =
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/student' ||
    pathname === '/student/lessons' ||
    pathname === '/student/library' ||
    pathname === '/student/assignments';
  const studentZone = isOuterStudentZone ? 'outer' : 'game';

  if (isTeacherLogin) {
    return (
      <div data-portal="teacher" className="flex-1 min-h-[100dvh] w-full bg-background text-foreground">
        <main id="main-content" className="w-full min-h-[100dvh]">
          {children}
        </main>
      </div>
    );
  }

  if (isTeacherRoute) {
    return (
      <div data-portal="teacher" className="flex-1 min-h-[100dvh] w-full bg-background text-foreground">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-[100dvh] min-w-0 w-full md:pl-60 overflow-x-clip pt-[calc(3.5rem+env(safe-area-inset-top,0px))] md:pt-0">
          <main
            id="main-content"
            className="flex-1 px-4 py-5 md:px-8 md:py-7 min-w-0 w-full max-w-[1280px] mx-auto pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-8"
          >
            {children}
          </main>
        </div>
      </div>
    );
  }

  if (isFullBleedPage) {
    return (
      <div data-portal="student" data-zone={studentZone} className="tower-learning flex-1 min-h-[100dvh] w-full">
        <main id="main-content" className="w-full min-h-[100dvh]">
          {children}
        </main>
      </div>
    );
  }

  // The PvP arena uses the whole screen on a computer; other student pages keep the reading width.
  const wide = pathname?.startsWith('/student/pvp');
  return (
    <div data-portal="student" data-zone={studentZone} className="tower-learning flex-1 min-h-[100dvh] w-full">
      <main id="main-content" className={`w-full min-h-[100dvh] px-3.5 py-5 md:px-8 md:py-7 mx-auto ${wide ? 'max-w-[1760px]' : 'max-w-[1200px]'}`}>
        {children}
      </main>
    </div>
  );
}
