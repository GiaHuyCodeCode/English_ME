'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  ClipboardList,
  PlusSquare,
  BarChart3,
  BookOpen,
  Swords,
  Table2,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { getCurrentUser, logoutUser, UserSession } from '@/lib/local-store';
import { BrandMark } from '@/components/ui/BrandMark';
import { cn } from '@/lib/utils';

interface NavLinkItem {
  href: string;
  label: string;
  mobileLabel?: string;
  Icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const teacherLinks: NavLinkItem[] = [
  { href: '/teacher', label: 'Tổng quan', mobileLabel: 'Tổng quan', Icon: LayoutDashboard, exact: true },
  { href: '/teacher/assignments', label: 'Quản lý bài tập', mobileLabel: 'Bài tập', Icon: ClipboardList },
  { href: '/teacher/assignments/new', label: 'Tạo bài tập', mobileLabel: 'Tạo bài', Icon: PlusSquare, exact: true },
  { href: '/teacher/vocabulary#cong-dau', label: 'Cổng đấu từ vựng', mobileLabel: 'Cổng đấu', Icon: Swords },
  { href: '/teacher/analytics', label: 'Phân tích lớp', mobileLabel: 'Phân tích', Icon: BarChart3 },
  { href: '/teacher/vocabulary', label: 'Kho từ vựng', Icon: BookOpen },
  { href: '/teacher/scores', label: 'Bảng điểm', Icon: Table2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [hash, setHash] = useState('');
  const [user, setUser] = useState<UserSession | null>(null);

  const isTeacherRoute = pathname?.startsWith('/teacher') && pathname !== '/teacher/login';
  const showBottomNav = isTeacherRoute;

  useEffect(() => {
    setIsOpen(false);
    setUser(getCurrentUser());
    if (typeof window !== 'undefined') setHash(window.location.hash);
  }, [pathname]);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (!isTeacherRoute) {
    return null;
  }

  const isActive = (item: NavLinkItem) => {
    if (!pathname) return false;
    const [baseHref, itemHash] = item.href.split('#');
    if (itemHash) {
      return pathname === baseHref && hash === `#${itemHash}`;
    }
    if (baseHref === '/teacher/vocabulary') {
      return pathname === baseHref && hash !== '#cong-dau';
    }
    if (item.exact) return pathname === baseHref;
    if (baseHref === '/teacher/assignments' && pathname === '/teacher/assignments/new') {
      return false;
    }
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  };

  const bottomNavItems = teacherLinks.slice(0, 4);

  return (
    <>
      {/* Mobile Topbar */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 bg-rail border-b border-border"
        style={{
          height: 'calc(3.5rem + env(safe-area-inset-top, 0px))',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <Link href="/teacher" className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="font-semibold text-sm tracking-tight text-foreground">ME ENGLISH · ADMIN</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="h-11 w-11 -mr-1.5 flex items-center justify-center rounded-md text-secondary-foreground hover:text-foreground hover:bg-surface-elevated transition-colors cursor-pointer"
          aria-label={isOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Bottom Navigation */}
      {showBottomNav && (
        <nav
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-rail border-t border-border"
          aria-label="Điều hướng quản trị trên di động"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex h-16">
            {bottomNavItems.map((item) => {
              const active = isActive(item);
              const Icon = item.Icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setHash(item.href.includes('#') ? `#${item.href.split('#')[1]}` : '')}
                  className={cn(
                    'flex-1 flex flex-col items-center justify-center gap-1 min-h-[44px] relative select-none transition-colors',
                    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-primary rounded-full"
                    />
                  )}
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-medium leading-none">
                    {item.mobileLabel || item.label}
                  </span>
                </Link>
              );
            })}
            <button
              type='button'
              onClick={() => setIsOpen(true)}
              aria-label='Mở menu thêm'
              className='flex-1 flex flex-col items-center justify-center gap-1 min-h-[44px] text-muted-foreground hover:text-foreground cursor-pointer'
            >
              <Menu className='h-5 w-5' />
              <span className='text-xs font-medium leading-none'>Thêm</span>
            </button>
          </div>
        </nav>
      )}

      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/65"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Desktop & Drawer Sidebar */}
      <aside
        aria-label="Điều hướng quản trị"
        className={cn(
          'fixed left-0 top-0 h-[100dvh] w-60 z-50 flex flex-col bg-rail border-r border-border transition-transform duration-200',
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-border shrink-0">
          <Link href="/teacher" className="flex items-center gap-2.5 min-w-0">
            <BrandMark size={30} />
            <div className="min-w-0">
              <p className="font-semibold text-sm tracking-tight text-foreground leading-tight">
                ME ENGLISH
              </p>
              <p className="text-xs text-muted-foreground leading-tight">Hệ thống Giáo viên</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng menu"
            className="md:hidden h-10 w-10 -mr-1 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-surface-elevated cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Lists */}
        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          <div>
            <p className="px-2.5 mb-1.5 text-xs font-medium text-muted-foreground">
              Quản trị lớp
            </p>
            <div className="space-y-0.5">
              {teacherLinks.map((item) => {
                const active = isActive(item);
                const Icon = item.Icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setIsOpen(false);
                      setHash(item.href.includes('#') ? `#${item.href.split('#')[1]}` : '');
                    }}
                    className={cn(
                      'flex items-center gap-2.5 px-2.5 min-h-[44px] rounded-md text-sm font-medium transition-colors duration-150',
                      active
                        ? 'bg-primary/12 text-primary'
                        : 'text-secondary-foreground hover:bg-surface-elevated hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-border shrink-0">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 px-1.5 py-1">
                <div className="h-8 w-8 rounded-md bg-surface-elevated border border-border-strong flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                  GV
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {user.displayName || user.username}
                  </p>
                  <p className="text-xs text-muted-foreground">Quản trị viên</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  window.location.href = '/teacher/login';
                }}
                className="w-full flex items-center justify-center gap-2 min-h-[40px] px-3 rounded-md text-xs font-medium text-secondary-foreground bg-surface border border-border hover:bg-destructive/12 hover:text-destructive hover:border-destructive/30 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất Admin</span>
              </button>
            </div>
          ) : (
            <div className="px-2.5 py-2 rounded-md bg-surface border border-border text-xs text-muted-foreground">
              Chưa đăng nhập
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
