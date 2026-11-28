'use client';

import { useState } from 'react';
import { Lock, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { verifyTeacherPasswordAsync, setTeacherAuthenticated } from '@/lib/local-store';

interface TeacherLockScreenProps {
  onUnlock: () => void;
  title?: string;
  subtitle?: string;
}

export function TeacherLockScreen({
  onUnlock,
  title = 'Dashboard Giáo Viên Bị Khóa',
  subtitle = 'Vui lòng nhập mật khẩu Giáo viên để truy cập quyền quản trị'
}: TeacherLockScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMsg('Vui lòng nhập mật khẩu Giáo viên');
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
    <div className="min-h-[75vh] flex items-center justify-center p-4 fade-in">
      <div className="glass-strong rounded-3xl p-8 max-w-md w-full border border-amber-500/20 shadow-2xl relative overflow-hidden text-center">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3 pointer-events-none"></div>

        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center mb-4 shadow-lg glow-primary">
          <Lock className="h-8 w-8" />
        </div>

        <h2 className="text-2xl font-bold font-heading text-foreground">{title}</h2>
        <p className="text-muted-foreground text-xs mt-1.5 mb-6">{subtitle}</p>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-center justify-center gap-2 fade-in">
            <ShieldAlert className="h-4 w-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
              <KeyRound className="h-4 w-4" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrorMsg(''); }}
              placeholder="Nhập mật khẩu Giáo viên..."
              autoFocus
              className="w-full pl-10 pr-10 py-3 rounded-xl bg-background/60 border border-border focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none text-base md:text-sm text-foreground transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer text-sm shadow-md active:scale-[0.98]"
          >
            {isVerifying ? 'Đang xác thực...' : 'Mở Khóa Quản Trị'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default TeacherLockScreen;
