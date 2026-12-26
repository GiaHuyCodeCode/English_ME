'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, KeyRound, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { loginWithBackend } from '@/lib/local-store';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { LANGUAGE } from '@/lib/language';

export default function TeacherLoginPage() {
  const router = useRouter();
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherPassword.trim()) {
      setErrorMsg('Vui lòng nhập mật khẩu Quản trị viên / Giáo viên.');
      return;
    }
    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await loginWithBackend({ role: 'admin', passwordOrPin: teacherPassword });
      router.push('/teacher');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Mật khẩu Giáo viên không chính xác.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 cosmos-sky">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <BrandMark size={88} />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{LANGUAGE.brand} · ADMIN</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Cổng quản trị dành riêng cho Giáo viên.
            </p>
          </div>
        </div>

        <Card variant="surface" padding="lg">
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-border">
              <div className="h-10 w-10 rounded-md bg-primary/12 border border-primary/25 text-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Đăng nhập Giáo viên</h2>
                <p className="text-xs text-muted-foreground">Quản lý bài tập, kho từ vựng và điểm lớp học</p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-3 py-2.5 rounded-md bg-destructive/12 border border-destructive/30 text-destructive text-xs font-medium flex items-center gap-2"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-secondary-foreground">
                Mật khẩu quản trị
              </label>
              <div className="relative">
                <KeyRound className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={teacherPassword}
                  onChange={(e) => {
                    setTeacherPassword(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Nhập mật khẩu Giáo viên..."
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

            <Button type="submit" loading={isSubmitting} className="w-full">
              {isSubmitting ? 'Đang xác thực...' : 'Vào hệ thống quản trị'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
