'use client';

import { useState } from 'react';
import { Lock, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { verifyTeacherPasswordAsync, setTeacherAuthenticated } from '@/lib/local-store';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface TeacherLockScreenProps {
  onUnlock: () => void;
  title?: string;
  subtitle?: string;
}

export function TeacherLockScreen({
  onUnlock,
  title = 'Khu vực quản trị Giáo viên',
  subtitle = 'Nhập mật khẩu Giáo viên để truy cập tính năng quản lý lớp học.',
}: TeacherLockScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMsg('Vui lòng nhập mật khẩu Giáo viên.');
      return;
    }
    try {
      setIsVerifying(true);
      const ok = await verifyTeacherPasswordAsync(password);
      if (ok) {
        setTeacherAuthenticated(true);
        setErrorMsg('');
        onUnlock();
      } else {
        setErrorMsg('Mật khẩu Giáo viên không chính xác.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-[70dvh] flex items-center justify-center p-4">
      <Card variant="surface" padding="lg" className="max-w-md w-full">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-primary shrink-0">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">{title}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 px-3 py-2.5 rounded-md bg-destructive/12 border border-destructive/30 text-destructive text-xs font-medium flex items-center gap-2"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="teacher-unlock-password" className="block text-xs font-medium text-secondary-foreground">
              Mật khẩu Giáo viên
            </label>
            <div className="relative">
              <KeyRound className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                id="teacher-unlock-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Nhập mật khẩu..."
                autoFocus
                error={Boolean(errorMsg)}
                className="pl-9 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-sm text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" loading={isVerifying} className="w-full">
            {isVerifying ? 'Đang xác thực...' : 'Mở khóa quản trị'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default TeacherLockScreen;
